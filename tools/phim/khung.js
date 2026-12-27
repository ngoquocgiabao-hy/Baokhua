/* Chụp ảnh từng góc máy của phim "Bức thư phòng 203" để canh cảnh mà không phải xem hết phim.
   node tools/phim/khung.js <tập, ví dụ 1 hoặc 1,2,3> <thư mục ra> [rộng cao]     (máy chủ tĩnh ở http://127.0.0.1:8765)
   node tools/phim/khung.js bia        dựng lại 12 ảnh bìa tập, ảnh kết và tấm ảnh cũ vào hotel/phim/ (chạy sau khi sửa cảnh)
   Mỗi lệnh "may" là một ảnh: chạy các lệnh trước nó, đi thêm 0,7 giây, vẽ 1 khung. Ra t<tập>-<số>.jpg và t<tập>.json (chữ kèm từng ảnh). */
'use strict';
const { chromium } = require('playwright'), fs = require('fs'), { moSan } = require('./san');
const BIA = process.argv[2] === 'bia', GOC = require('path').join(__dirname, '../../hotel/phim');
const ANH_BIA = [0, 6, 2, 4, 4, 4, 2, 2, 5, 4, 3, 5];   // ảnh thứ mấy của mỗi tập làm bìa
const DS = BIA ? ANH_BIA.map((_, i) => i + 1) : String(process.argv[2] || 1).split(',').map(Number), OUT = process.argv[3] || 'tools/test/out', W = BIA ? 720 : +process.argv[4] || 390, H = BIA ? 480 : +process.argv[5] || 844;
(async () => {
  const b = await chromium.launch(), p = await moSan(b, { W, H });
  if (BIA) { await p.evaluate(() => { window.bia = 1; });   // tấm ảnh cũ: bà hồi trẻ và người khách đeo kính trước cửa nhà nghỉ
    const u = await p.evaluate(() => { chay(['canh', 'pho', { gio: 9, ks: { star: 1, floors: 2, open: true, own: {} } }]); chay(['dat', 'batre', 8.7, 9.7, 8]); chay(['dat', 'lam', 9.75, 9.7, -8]); chay(['may', [9.2, 1.35, 13.6], [9.2, 1.0, 9.6], 34, { vao: [] }]); return chup(); }); fs.writeFileSync(`${GOC}/anh.webp`, Buffer.from(u.split(',')[1], 'base64'));
    /* bìa tập 1, cũng là ảnh chính của phim: cô gái áo mưa vàng nhìn lên ô cửa sáng đèn */
    const v = await p.evaluate(() => { chay(['canh', 'pho', { gio: 20.7, mua: 1, ks: { star: 1, floors: 2, open: true, own: { lantern: 1 } }, den: [5] }]); chay(['dat', 'co', 11.2, 11.6, -165]); chay(['may', [12.9, 1.0, 16.4], [9.6, 3.1, 8.6], 40, { vao: [] }]); return chup(); }); fs.writeFileSync(`${GOC}/tap1.webp`, Buffer.from(v.split(',')[1], 'base64')); }
  for (const n of DS) {
    const t0 = Date.now(), ops = await p.evaluate(n => BKPhim.TAP[n - 1].buoc.flatMap((x, i) => (x.phim || []).map(o => [i, ...o])), n); let cho = false, k = 0; const ghi = [];
    const chup = async (chu, vt) => { const u = await p.evaluate(() => chup()); if (BIA) { k++; cho = false; const ten = k === ANH_BIA[n - 1] ? `tap${n}` : n === 12 && k === 7 ? 'ket' : ''; if (ten) fs.writeFileSync(`${GOC}/${ten}.webp`, Buffer.from(u.split(',')[1], 'base64')); return; } const f = `t${n}-${String(++k).padStart(2, '0')}.jpg`; fs.writeFileSync(`${OUT}/${f}`, Buffer.from(u.split(',')[1], 'base64')); const d = vt ? await p.evaluate(v => P.diem(v), vt) : null; ghi.push({ f, chu, vt, d, nen: await p.evaluate(() => nen) }); cho = false; };
    for (const [i, ...o] of ops) {
      if (/^(noi|viet|ke|chon|cham|chu|nghi|anh|chuyen|toi|docThu)$/.test(o[0])) { if (o[0] === 'docThu') await p.evaluate(o => chay(o), o); if (cho || o[0] === 'docThu') await chup(o[0] === 'noi' ? `${o[1]}: ${o[2]} | ${o[4]}` : `${o[0]}: ${JSON.stringify(o.slice(1)).slice(0, 90)}`, /noi|viet/.test(o[0]) ? o[1] : o[0] === 'cham' ? o[1] : null); }
      else { if ((o[0] === 'may' || o[0] === 'canh') && cho) await chup('(không lời)'); await p.evaluate(o => chay(o), o); if (o[0] === 'may' || o[0] === 'lia' || o[0] === 'fx') cho = true; }
    }
    if (cho) await chup('(cuối)'); if (!BIA) fs.writeFileSync(`${OUT}/t${n}.json`, JSON.stringify(ghi)); console.log('tập', n, k, 'ảnh', ((Date.now() - t0) / 1000).toFixed(1) + 's');
  }
  await b.close();
})();
