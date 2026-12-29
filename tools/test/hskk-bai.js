// Kiểm bài học nói HSK 3 (hskk/bai.js): đủ khuôn đề 8/5/2, chữ nào cũng có pinyin và thanh, câu nào cũng có tệp giọng, mốc thời gian đủ chữ.
// Dùng: node tools/test/hskk-bai.js
const fs = require('fs'), path = require('path'), H = path.join(__dirname, '../../hskk'), nap = f => import('data:text/javascript;base64,' + fs.readFileSync(path.join(H, f)).toString('base64'));
(async () => {
  const { NHAC, TRANH, HOI, tach, moiCau } = await nap('bai.js'), { MOC } = await nap('moc.js'), loi = [], ktra = (x, t) => x || loi.push(t);
  ktra(NHAC.length === 8 && TRANH.length === 5 && HOI.length === 2, 'sai khuôn 8/5/2');
  for (const c of NHAC) { const m = tach(c); for (const x of m) ktra(x.p && x.th >= 0 && x.th <= 4, `${c.t}: chữ ${x.z} thiếu pinyin hoặc thanh`); ktra(MOC[c.t] && MOC[c.t].m.length === m.length, `${c.t}: mốc giọng không khớp số chữ, chạy lại tools/hskk/xuat.py`); }
  for (const c of TRANH) { ktra(c.diem.length === 4, c.ten + ': cần 4 điểm chạm'); const noi = c.diem.map(d => d[1]).join(''); ktra([...noi].filter(z => !c.tot.zh.includes(z)).length <= 2, c.ten + ': mảnh câu không ghép ra câu đầy đủ'); }
  for (const h of HOI) ktra(h.nhip.length === 5, h.zh + ': cần 5 nhịp');
  const cau = moiCau(); for (const [t] of Object.entries(cau)) ktra(fs.existsSync(path.join(H, 'tieng', t + '.mp3')), t + ': thiếu tệp giọng');
  console.log(loi.length ? 'HỎNG\n' + loi.join('\n') : `ĐẠT: ${Object.keys(cau).length} câu đủ chữ, pinyin, thanh, giọng`); process.exit(loi.length ? 1 : 0);
})();
