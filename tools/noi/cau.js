/* Liệt kê mọi câu tiếng Trung của cảnh nói: [{ a: mã, zh, ai: 'sep' | 'co' | 'lamgia' | 'nam' | 'namlon' | 'nu' | 'mau' }] (nam, namlon, nu: người đối diện trong cảnh theo nghề) (mau = câu mẫu cho người học) */
'use strict';
const D = require('../../hotel/noi-data.js'), o = [];
for (const q of Object.values(D.CANH)) { const g = q.giong || 'sep'; for (const l of q.luot) { if (l.sep) o.push([l.sep, g]); for (const c of l.chon) { o.push([c, 'mau']); if (c.dap) o.push([c.dap, c.dap.ai || g]); } } for (const c of Object.values(q.ket || {})) o.push([c, g]); for (const c of q.hoi || []) if (!D.HOI_LAI.includes(c) && !o.some(x => x[0].a === c.a)) o.push([c, g]); }
for (const c of D.HOI_LAI) o.push([c, 'sep']);
module.exports = o.map(([c, ai]) => ({ a: c.a || c.id, zh: c.zh, ai, c }));
if (require.main === module) console.log(JSON.stringify(module.exports.map(({ a, zh, ai }) => ({ a, zh, ai }))));
