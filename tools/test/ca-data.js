/* Soát dữ liệu Ca trực lễ tân (hotel/ca-data.js): món có trong khay, có hình, câu không trùng, chữ Hán khớp số âm pinyin, từ có thẻ, không chữ cấm.
   node tools/test/ca-data.js            (thêm --in để in toàn bộ câu cho người soát) */
'use strict';
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '../..');
globalThis.self = globalThis; require(path.join(R, 'hotel/ca-data.js')); const B = globalThis.BKCa, loi = [], L = m => loi.push(m);
const am = p => { const t = p.toLowerCase().replace(/wifi/g, ' ').normalize('NFD').replace(/[\u0300-\u036f]/g, '').match(/(?:[bpmfdtnlgkhjqxzcsrwy]|zh|ch|sh)?(?:iang|iong|uang|ang|eng|ing|ong|iao|ian|uai|uan|ai|ei|ao|ou|an|en|in|un|ia|ie|iu|ua|uo|ui|ue|er|a|o|e|i|u)(?:ng|n(?![aeiou])|r(?![aeiou]))?/g); return t ? t.length : 0; };
const han = s => (s.replace(/哪儿/g, '哪').match(/[\u4e00-\u9fff]/g) || []).length, TU = new Map(B.TU.map(t => [t[0], t]));
if (TU.size !== B.TU.length) L('trùng mã từ'); if (B.CA.length !== 12) L('phải đủ 12 ca');
const zhSeen = new Set(); B.TU.forEach(t => { if (zhSeen.has(t[1])) L('trùng chữ ' + t[1]); zhSeen.add(t[1]); if (han(t[1]) !== am(t[2])) L(`pinyin lệch: ${t[1]} ${t[2]}`); });
const dung = new Set(); let n = 0;
B.CA.forEach((c, i) => {
  if (c.id !== i + 1) L('sai thứ tự ca ' + c.id); if (new Set(c.khay).size !== c.khay.length) L(`ca ${c.id}: khay trùng món`);
  c.khay.forEach(k => { const g = (B.NHIEU[k] || [k])[0]; if (!B.DO.includes(g)) L(`ca ${c.id}: món ${k} chưa có hình`); if (!B.TEN[k]) L('thiếu tên ' + k); if (!c.cau.some(q => q[3].includes(k))) L(`ca ${c.id}: không câu nào cần ${k}`); });
  c.mo.forEach(m => { if (!c.cau[m]) L(`ca ${c.id}: mo sai`); }); const co = new Set();
  c.cau.forEach(q => { n++; if (q.length !== 5) L('thiếu trường ' + q[0]); if (co.has(q[0])) L('trùng câu ' + q[0]); co.add(q[0]); q[3].forEach(k => { if (!c.khay.includes(k)) L(`ca ${c.id} "${q[0]}": ${k} không có trong khay`); });
    if (!TU.has(q[4])) L('từ chưa có thẻ ' + q[4]); else { dung.add(q[4]); const z = TU.get(q[4])[1]; if (!q[0].includes(z)) L(`"${q[0]}" không chứa ${z}`); }
    if (han(q[0]) !== am(q[1])) L(`số âm lệch ${han(q[0])}/${am(q[1])}: ${q[0]} ${q[1]}`); if (!/[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/i.test(q[1])) L('pinyin không dấu ' + q[1]); });
});
B.TU.forEach(t => { if (!dung.has(t[0])) L('từ không dùng ' + t[1]); });
const all = fs.readFileSync(path.join(R, 'hotel/ca-data.js'), 'utf8') + fs.readFileSync(path.join(R, 'hotel/ca.html'), 'utf8');
['miễn phí', 'hoàn tiền', 'S-VIP', 'Crush'].forEach(w => { if (all.includes(w)) L('chữ cấm: ' + w); });
if (process.argv.includes('--in')) B.CA.forEach(c => { console.log(`\n## Ca ${c.id}: ${c.vi} (${c.zh} ${c.py})`); c.cau.forEach(q => console.log(`${q[0]} | ${q[1]} | ${q[2]} | ${q[3].map(k => B.TEN[k]).join(' + ')}`)); });
console.log(loi.length ? 'LỖI\n' + loi.join('\n') : `ĐẠT · 12 ca, ${n} câu, ${B.TU.length} từ`); process.exit(loi.length ? 1 : 0);
