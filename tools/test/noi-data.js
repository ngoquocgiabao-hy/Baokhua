/* Soát lời thoại cảnh nói: số chữ khớp số âm tiết, đủ nghĩa, đủ tệp tiếng, mỗi lượt có câu khéo, không từ cấm. --in: in mọi câu cho người soát. */
'use strict';
const fs = require('fs'), path = require('path'), H = path.resolve(__dirname, '../../hotel'), D = require(path.join(H, 'noi-data.js')); let loi = 0, n = 0; const sai = t => { loi++; console.log('✗ ' + t); }, ma = new Set();
global.window = {}; const M = new Function(fs.readFileSync(path.join(H, 'noi/mau.js'), 'utf8') + ';return BKNoiMau')(), KY = new Set(fs.readFileSync(path.join(H, 'noi/nghe-bang.txt'), 'utf8').split('\n').map(l => l.split(' ')[0].normalize('NFC')));
/* vần thanh nhẹ (奶奶 nǎinai) không có ký hiệu riêng: máy chấm gộp cả 4 thanh của vần đó, như FAM trong noi-core.js */
const tran = k => k.normalize('NFD').replace(/[\u0300\u0301\u0304\u030c]/g, '').normalize('NFC'), VAN = new Set([...KY].filter(k => tran(k) !== k).map(tran));
function cau(id, c, nguoi) {
  n++; if (ma.has(id)) sai('Trùng mã ' + id); ma.add(id); for (const k of ['zh', 'py', 'vi']) if (!c[k]) sai(`${id} thiếu ${k}`);
  let am = []; try { am = D.cauCham(c); } catch (e) { sai(id + ': ' + e.message); }
  if (nguoi) for (const a of am) for (const [i, k] of a.kh.entries()) if (!KY.has(k.normalize('NFC')) && !(i === a.kh.length - 1 && VAN.has(tran(k)))) sai(`${id}: máy chấm không có ký hiệu "${k}" (${a.zh})`);
  if (!fs.existsSync(path.join(H, 'noi/tieng', id + '.mp3'))) sai(`${id}: thiếu tệp tiếng, chạy tools/noi/tieng.py`); if (!M[id]) sai(`${id}: thiếu trong mau.js, chạy tools/noi/mau.js`); else if (nguoi && M[id].moc.length !== am.length) sai(`${id}: mau.js cũ, chạy lại tools/noi/mau.js`);
  if (/miễn phí|S-VIP|hoàn tiền|Khựa/i.test(c.vi + (c.sao || ''))) sai(`${id}: có từ không được dùng`); if (process.argv.includes('--in')) console.log(`${id}\t${c.zh}\t${c.py}\t${c.vi}${c.y === undefined ? '' : `\t${['hỏng việc', 'tạm được', 'khéo'][c.y]}`}`);
}
for (const k in D.CANH) { const q = D.CANH[k]; q.luot.forEach((l, i) => { if (l.sep) cau(l.sep.a, l.sep); if (!l.chon.some(c => c.y === 2)) sai(`${k} lượt ${i + 1} không có câu khéo`); if (l.chon[0].y !== 2) sai(`${k} lượt ${i + 1}: câu khéo phải đứng đầu`); l.chon.forEach(c => { cau(c.id, c, 1); if (!q.ngan && !c.sao) sai(c.id + ' thiếu lời giải thích'); if (c.dap) cau(c.dap.a, c.dap); }); }); Object.values(q.ket || {}).forEach(c => cau(c.a, c)); }
new Set(Object.values(D.CANH).flatMap(q => q.hoi || [])).forEach(c => cau(c.a, c)); D.HOI_LAI.forEach(c => cau(c.a, c));
/* cảnh theo nghề: đủ phần để giao diện, phim và bảng chọn cảnh dùng */
for (const k of D.NGHE.slice(1)) { const q = D.CANH[k]; if (!q) { sai('NGHE có mã lạ: ' + k); continue; } for (const x of ['ten', 'zh', 'py', 'vi', 'nghe', 'muc', 'gio', 'noi', 'nen', 'giong', 'ai', 'nguoi', 'vaiTen', 'phim', 'ke', 'xong', 'nv', 'hoi', 'mo', 'viec', 'viecLuot', 'ket']) if (!q[x]) sai(`${k} thiếu ${x}`); if (q.luot.some(l => l.phieu) && !q.phieu) sai(k + ' thiếu tên phiếu'); if (!fs.existsSync(path.join(H, q.nen))) sai(`${k} thiếu ảnh ${q.nen}, chạy tools/noi/nen.js`); }
 console.log(loi ? `${loi} lỗi` : `✓ ${n} câu, không lỗi`); process.exit(loi ? 1 : 0);
