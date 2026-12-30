/* Danh sách tiếng cần có của từ điển: [{loai:'cau'|'tu', k: khoá tệp, zh, py}] · khoá = băm FNV-1a của "chữ|pinyin", giống khoa() trong hotel/tu-noi.js */
'use strict';
const X = require('../../hotel/tu-dien-data.js'), khoa = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(36); };
const ds = X.CAU.map(c => ({ loai: 'cau', k: 'c' + khoa(c[0] + '|' + c[1]), zh: c[0], py: c[1] }));
for (const t of X.TU) { const k = 't' + khoa(t[2] + '|' + t[3]); if (!ds.some(d => d.k === k)) ds.push({ loai: 'tu', k, zh: t[2], py: t[3] }); }
const kh = new Set(ds.map(d => d.k)); if (kh.size !== ds.length) throw new Error('Trùng khoá tiếng');
if (require.main === module) process.stdout.write(JSON.stringify(ds)); else module.exports = ds;
