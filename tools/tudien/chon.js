/* Chọn lần đọc hay nhất của từng câu, từng từ rồi ghi hotel/tu/<khoá>.mp3
   Chạy sau tools/tudien/giong.py:  node tools/tudien/chon.js <thư mục .wav> [--phan i/n] [--loai cau|tu] [--lai]   (cần ffmpeg; ORT như tools/noi/mau.js)
   Mặc định bỏ qua tiếng đã chọn; --lai chọn lại mọi tiếng. Tiếng nào máy chấm chưa ưng thì in khoá ra dòng DOC_LAI để đọc thêm lượt (giong.py … --lan 1 <khoá…>); vẫn ghi lần đọc khá nhất nếu nghe ra.
   Xong hết: node tools/tudien/chon.js --muc-luc  → hotel/tu-dien-tieng.js (danh sách tiếng đã có) */
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), { moMay, pcm, HOTEL } = require('../noi/may.js'), D = require(path.join(HOTEL, 'noi-data.js')), { cauNoi } = require(path.join(HOTEL, 'tu-noi.js')), DS = require('./ds.js');
const A = process.argv.slice(2), co = (n, d) => { const i = A.indexOf(n); return i < 0 ? d : A.splice(i, 2)[1]; }, RA = path.join(HOTEL, 'tu'), DIEM = path.join(HOTEL, '../tools/tudien/diem-tieng.tsv');
fs.mkdirSync(RA, { recursive: true });
if (A.includes('--muc-luc')) {
  const c = DS.map(d => d.k).filter(k => fs.existsSync(path.join(RA, k + '.mp3'))), thua = fs.readdirSync(RA).filter(f => !c.includes(f.replace('.mp3', '')));
  fs.writeFileSync(path.join(HOTEL, 'tu-dien-tieng.js'), `/* TỰ SINH bằng tools/tudien/chon.js --muc-luc: khoá các tiếng đã có trong hotel/tu/ */\n(function (r) { const X = { CO: '${c.join(' ')}'.split(' ') }; if (typeof module !== 'undefined' && module.exports) module.exports = X; else r.BKTuTieng = X; })(typeof self !== 'undefined' ? self : this);\n`);
  console.log(`${c.length}/${DS.length} tiếng, thiếu ${DS.length - c.length}`, DS.filter(d => !c.includes(d.k)).slice(0, 20).map(d => d.zh).join(' '), thua.length ? 'tệp thừa: ' + thua.join(' ') : ''); process.exit();
}
(async () => {
  const [i, n] = co('--phan', '0/1').split('/').map(Number), loai = co('--loai', ''), lai = A.includes('--lai'), tam = A.find(x => !x.startsWith('--')), m = await moMay(), nghi = [], tep = fs.readdirSync(tam), log = [];
  for (const [q, { loai: L, k, zh, py }] of DS.entries()) {
    if (q % n !== i || (loai && L !== loai)) continue; const ra = path.join(RA, k + '.mp3'), fs_ = tep.filter(f => f.startsWith(k + '.') && f.endsWith('.wav')); if (!fs_.length || (!lai && fs.existsSync(ra))) continue;
    const am = D.cauCham(cauNoi(zh, py)), ds = [];
    for (const f of fs_) {
      const x = pcm(path.join(tam, f)); let a = 0, b = x.length; while (a < b && Math.abs(x[a]) < .01) a++; while (b > a && Math.abs(x[b - 1]) < .01) b--; const giay = (b - a) / 16000; if (giay < .12) continue;
      const l = m.luot(); l.day(x); const r = await l.xong(), v = (await m.xet(r.E, r.T, [am])).kq[0], sai = v.am.filter(s => s.loi === 'thanh').length, hut = v.am.filter(s => s.loi && s.loi !== 'thanh').length, yeu = Math.min(1, ...v.am.filter(s => s.t && s.thanh !== null).map(s => s.thanh)), toc = am.length / giay, tran = L === 'cau' ? [2, 4.8] : [1.1, 4.6];
      ds.push({ f, giay, lech: v.lech, sai, hut, yeu, d: v.lech - sai * .6 - hut * .5 - .5 * Math.max(0, toc - tran[1], tran[0] - toc) - Math.max(0, .55 - yeu) });
    }
    if (!ds.length) { nghi.push(k); continue; } ds.sort((p, q) => q.d - p.d); const b = ds[0], kem = b.lech < -1.6 || b.hut > 0 || b.sai > 0 || b.yeu < .35; if (kem) nghi.push(k);
    log.push([k, zh, py, b.f.split('.')[1], b.lech.toFixed(2), b.sai, b.hut, b.yeu.toFixed(2), b.giay.toFixed(2), kem ? 'xem' : ''].join('\t'));
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', path.join(tam, b.f), '-af', 'silenceremove=start_periods=1:start_threshold=-46dB,areverse,silenceremove=start_periods=1:start_threshold=-46dB,areverse,adelay=60,apad=pad_dur=0.12,' + (L === 'tu' ? 'apad=whole_dur=0.7,' : '') + 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '24000', '-ac', '1', '-b:a', '40k', ra]);
  }
  fs.appendFileSync(DIEM.replace('.tsv', `.${i}.tmp`), log.join('\n') + (log.length ? '\n' : '')); console.log(`chọn ${log.length} · cần đọc lại ${nghi.length}\nDOC_LAI ${nghi.join(' ')}`);
})();
