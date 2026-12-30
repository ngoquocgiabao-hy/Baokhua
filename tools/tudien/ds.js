/* Danh sách tiếng cần có của từ điển: [{loai:'cau'|'tu', k: khoá tệp, zh, py}] · khoá = băm FNV-1a của "chữ|pinyin", là khoa() trong hotel/tu-noi.js */
'use strict';
const X = require('../../hotel/tu-dien-data.js'), N = require('../../hotel/tu-dien-nghe.js'), { khoa } = require('../../hotel/tu-noi.js');
const ds = [], co = new Set(), them = (loai, zh, py) => { py = loai === 'tu' ? py.split('/')[0] : py; const s = zh + '|' + py, k = loai[0] + khoa(s); if (co.has(s + loai)) return; if (ds.some(d => d.k === k)) throw new Error('Trùng khoá tiếng ' + s); co.add(s + loai); ds.push({ loai, k, zh, py }); };
X.CAU.concat(N.CAU).forEach(c => them('cau', c[0], c[1])); X.TU.forEach(t => them('tu', t[2], t[3])); N.TU.forEach(t => them('tu', t[1], t[2]));
if (require.main === module) process.stdout.write(JSON.stringify(ds)); else module.exports = ds;
