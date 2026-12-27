/* Chọn lần đọc hay nhất của từng câu rồi ghi hotel/noi/tieng/<mã>.mp3
   Chạy sau tools/noi/giong.py:  node tools/noi/chon-giong.js <thư mục .wav> [mã câu…]   (cần ffmpeg; ORT như tools/noi/mau.js)
   Điểm = độ khớp âm + số âm đúng thanh, trừ lần đọc quá nhanh hoặc quá chậm. Câu mẫu cho người học bị trừ nặng hơn khi lệch thanh hoặc có âm mà thanh không rõ. */
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), { moMay, pcm, HOTEL } = require('./may.js'), D = require(path.join(HOTEL, 'noi-data.js')), CAU = require('./cau.js');
(async () => {
  const [tam, ...chi] = process.argv.slice(2), m = await moMay(), nghi = [];
  for (const { a, zh, ai, c } of CAU) {
    if (chi.length && !chi.includes(a)) continue; const am = D.cauCham(c), ds = [];
    for (const f of fs.readdirSync(tam).filter(f => f.startsWith(a + '.') && f.endsWith('.wav'))) {
      const x = pcm(path.join(tam, f)); let i = 0, j = x.length; while (i < j && Math.abs(x[i]) < .01) i++; while (j > i && Math.abs(x[j - 1]) < .01) j--; const giay = (j - i) / 16000;
      const l = m.luot(); l.day(x); const r = await l.xong(), k = (await m.xet(r.E, r.T, [am])).kq[0], sai = k.am.filter(s => s.loi === 'thanh').length, hut = k.am.filter(s => s.loi && s.loi !== 'thanh').length, yeu = Math.min(1, ...k.am.filter(s => s.t && s.thanh !== null).map(s => s.thanh)), toc = am.length / giay, mau = ai === 'mau';
      const lechToc = Math.max(0, toc - (mau ? 4.6 : 6.5), (mau ? 2 : 2.2) - toc); ds.push({ f, giay, toc, lech: k.lech, sai, hut, yeu, d: k.lech - sai * (mau ? .6 : .2) - hut * .5 - lechToc * .5 - (mau ? 1.5 * Math.max(0, .55 - yeu) : 0) });
    }
    if (!ds.length) { console.log('thiếu tiếng', a); continue; } ds.sort((p, q) => q.d - p.d); const b = ds[0];
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', path.join(tam, b.f), '-af', 'silenceremove=start_periods=1:start_threshold=-46dB,areverse,silenceremove=start_periods=1:start_threshold=-46dB,areverse,adelay=60,apad=pad_dur=0.12,loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '24000', '-ac', '1', '-b:a', '56k', path.join(HOTEL, 'noi/tieng', a + '.mp3')]);
    console.log(a.padEnd(4), zh, '|', ds.map(e => `${e.f.split('.')[1]}: ${e.lech.toFixed(2)} thanh sai ${e.sai} hụt ${e.hut} thanh yếu nhất ${e.yeu.toFixed(2)} ${e.giay.toFixed(1)}s`).join(' · ')); if (b.lech < -1.6 || b.hut || (ai === 'mau' && (b.sai || b.yeu < .42))) nghi.push(`${a} ${zh}`);
  }
  console.log(nghi.length ? 'Nên đọc lại: ' + nghi.join(', ') : 'Mọi câu đạt');
})();
