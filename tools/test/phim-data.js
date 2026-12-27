/* Soát kịch bản phim "Bức thư phòng 203" (hotel/phim-data.js): đủ 12 tập, 12 dòng thư, lệnh và diễn viên có thật, chữ Hán khớp số âm pinyin,
   mọi câu tiếng Trung có pinyin và nghĩa, có ảnh bìa, không chữ cấm.
   node tools/test/phim-data.js            (thêm --in để in toàn bộ lời thoại và bức thư cho người soát) */
'use strict';
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '../..'), doc = f => fs.readFileSync(path.join(R, 'hotel', f), 'utf8');
globalThis.window = globalThis; require(path.join(R, 'hotel/phim-data.js')); const { THU, TAP, DEN } = globalThis.BKPhim, loi = [], L = m => loi.push(m), ui = doc('phim.js'), may = doc('w-phim.js');
const am = p => { const t = p.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').match(/(?:zh|ch|sh|[bpmfdtnlgkhjqxzcsrwy])?(?:iang|iong|uang|ang|eng|ing|ong|iao|ian|uai|uan|ai|ei|ao|ou|an|en|in|un|ia|ie|iu|ua|uo|ui|ue|er|a|o|e|i|u)(?:ng|n(?![aeiou])|r(?![aeiou]))?/g); return t ? t.length : 0; };
const han = s => (s.replace(/([哪这那点])儿/g, '$1').match(/[\u4e00-\u9fff]/g) || []).length; let cau = 0;
const trung = (n, z, p, v) => { cau++; if (!z || !p || !v) return L(`tập ${n}: thiếu pinyin hoặc nghĩa "${z}"`); if (han(z) !== am(p)) L(`tập ${n}: lệch số âm ${han(z)}/${am(p)} "${z}" ${p}`); if (/[\u4e00-\u9fff]/.test(v)) L(`tập ${n}: nghĩa còn chữ Hán "${v}"`); };
const khoi = (f, dau) => { const t = doc(f), i = t.indexOf(dau); return i < 0 ? '' : t.slice(i, t.indexOf('\n};', i)); }, ten = t => [...t.matchAll(/(?:^|[\s,{])([a-z][a-z0-9]*): /g)].map(x => x[1]), VAI = new Set([...khoi('w-cast.js', 'export const DIENVIEN = {').matchAll(/(?:^\s*|, )([a-z][a-z0-9]*): p =>/gm)].map(x => x[1])), KIEU = new Set(ten(khoi('w-mat.js', 'const KIEU = {'))), CU = new Set(ten(khoi('w-nguoi.js', 'const CU = {'))),
  dan = (n, o) => { if (!o || typeof o !== 'object') return; if (o.m && !KIEU.has(o.m)) L(`tập ${n}: nét mặt lạ ${o.m}`); if (o.c && !CU.has(o.c)) L(`tập ${n}: cử chỉ lạ ${o.c}`); }, LENH = o => new RegExp(`(?:^|[\\s,{])(?:async )?${o}\\(`).test(ui.slice(ui.indexOf('const L = {')));
if (!VAI.size) L('không đọc được danh sách diễn viên trong w-phim.js'); if (TAP.length !== 12 || THU.length !== 12 || DEN.length !== 12) L('phải đủ 12 tập, 12 dòng thư, 12 đèn');
THU.forEach((t, i) => { trung(i + 1, t.zh, t.py, t.vi); if (t.nhieu.length !== 2) L(`dòng ${i + 1}: cần 2 nghĩa nhiễu`); t.tu.forEach(w => { trung(i + 1, ...w); if (!w[0].split('…').every(k => t.zh.includes(k))) L(`dòng ${i + 1}: từ ${w[0]} không có trong câu`); }); if (![...DEN[i]].every(k => THU.some(x => x.zh.includes(k)))) L('đèn không lấy chữ trong thư: ' + DEN[i]); });
const inRa = [];
TAP.forEach((T, i) => {
  const n = i + 1; trung(n, T.zh, T.py, T.vi); inRa.push(`\n## Tập ${n}. ${T.vi} (${T.zh} ${T.py})`); if (!T.moc) L(`tập ${n}: thiếu câu móc`); if (!fs.existsSync(path.join(R, `hotel/phim/tap${n}.webp`))) L(`tập ${n}: thiếu ảnh bìa`);
  if (T.buoc.filter(b => b.thu).map(b => b.thu).join() !== String(n)) L(`tập ${n}: phải mở đúng dòng thư ${n}`); if (T.buoc.filter(b => b.ca).map(b => b.ca).join() !== String(n)) L(`tập ${n}: phải có đúng ca trực ${n}`);
  T.buoc.forEach(b => { const mat = new Set(); if (b.tro) trung(n, b.zh, b.py, b.vi); (b.phim || []).forEach((o, k) => {
    const [l, ...a] = o; if (!LENH(l)) L(`tập ${n}: lệnh lạ ${l}`); if (l === 'canh') mat.clear();
    if (l === 'dat') { if (!VAI.has(a[0])) L(`tập ${n}: diễn viên lạ ${a[0]}`); mat.add(a[0]); } if (/^(noi|kin|viet|di|quay|lam|mat|cu|nhin|cui|nghieng)$/.test(l) && !mat.has(a[0])) L(`tập ${n}: ${a[0]} chưa vào cảnh mà đã "${l}"`);
    if (l === 'noi') { trung(n, a[1], a[2], a[3]); inRa.push(`${a[0]}: ${a[1]} | ${a[2]} | ${a[3]}`); } if (l === 'viet') { inRa.push(`${a[0]}: ${a[1]}`); dan(n, a[2]); } if (l === 'noi') dan(n, a[4]); if (l === 'mat') dan(n, { m: a[1] }); if (l === 'cu') dan(n, { c: a[1] });
    if (l === 'kin') { inRa.push(`${a[0]} (chưa hiểu): ${a[2]} [tiếng: ${a[1]}]`); dan(n, a[3]); if (!han(a[1]) || han(a[2])) L(`tập ${n}: câu kín "${a[1]}" không được hiện chữ Hán`); } if (l === 'ke') inRa.push(`(${a[0]})`); if (l === 'chu') trung(n, ...a); if (l === 'cham' && a[2]) trung(n, ...a[2]); if (l === 'anh') trung(n, ...a[1]);
    if (l === 'chon') { a[1].forEach(c => trung(n, ...c)); if (a[2].length !== a[1].length - 1) L(`tập ${n}: "${a[0]}" thiếu câu phản ứng khi chọn sai`); inRa.push(`Chọn: ${a[0]} ĐÚNG ${a[1].map(c => c.join(' ')).join(' / SAI ')}`); }
    if (l === 'canh' && !b.phim.slice(k + 1).some(x => x[0] === 'may')) L(`tập ${n}: cảnh không có máy quay`); }); });
});
['miễn phí', 'hoàn tiền', 'S-VIP', '免费'].forEach(w => { if ((doc('phim-data.js') + ui).includes(w)) L('chữ cấm: ' + w); }); ['ket.webp', 'anh.webp', 'ten.webp', 'thu.woff2'].forEach(f => { if (!fs.existsSync(path.join(R, 'hotel/phim', f))) L('thiếu ' + f); });
if (process.argv.includes('--in')) { console.log('## Bức thư'); THU.forEach((t, i) => console.log(`${i + 1}. ${t.zh} | ${t.py} | ${t.vi}`)); console.log(inRa.join('\n')); }
else console.log(loi.length ? 'LỖI\n' + loi.join('\n') : `ĐẠT · 12 tập, 12 dòng thư, ${cau} câu và từ tiếng Trung, ${VAI.size} diễn viên`); process.exit(loi.length ? 1 : 0);
