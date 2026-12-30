/* Kiểm dữ liệu từ điển, không cần trình duyệt: node tools/test/tu-dien-data.js
   Đủ 1.000 mục 300/200/500, pinyin khớp số chữ, câu mẫu chứa từ, nói thử được mọi câu, từ nghề đủ trường, tệp tiếng có thật. */
'use strict';
const fs = require('fs'), path = require('path'), H = path.join(__dirname, '../../hotel'), X = require(H + '/tu-dien-data.js'), N = require(H + '/tu-dien-nghe.js'), D = require(H + '/noi-data.js'), T = require(H + '/tu-noi.js');
const loi = [], kt = (d, m) => { if (!d) loi.push(m); }, dem = l => X.TU.filter(t => t[1] === l).length;
kt(dem(1) === 300 && dem(2) === 200 && dem(3) === 500, 'số từ từng cấp'); kt(new Set(X.HOC).size === 1000 && X.HOC.length === 1000, 'thứ tự học đủ 1.000');
const thu = (zh, py, o) => { const c = T.cauNoi(zh, py); try { const a = D.cauCham(c); a.forEach(s => kt(s.kh.length, `ký hiệu ${zh}`)); } catch (e) { loi.push(`${o}: ${e.message}`); } };
for (const [n, lv, zh, py, vi, hv, , cau] of X.TU) {
  kt(vi && hv && py && cau.length, `thiếu trường ${n} ${zh}`); kt(hv.split(' ').length === zh.length, `Hán Việt ${zh}`); kt(cau.every(k => X.CAU[k][0].includes(zh)), `câu mẫu không chứa ${zh}`);
  kt(!/miễn phí|hoàn tiền|S-VIP/i.test(vi), `chữ cấm ${zh}`); thu(zh, py.split('/')[0], 'từ ' + zh);
}
const Q = X.CAU.concat(N.CAU); Q.forEach(([zh, py, vi]) => { kt(vi, 'thiếu nghĩa ' + zh); thu(zh, py, 'câu ' + zh); }); kt(new Set(Q.map(c => c[0])).size >= Q.length - 5, 'câu trùng nhiều');
for (const [b, zh, py, vi] of N.TU) { kt(N.BO[b] && zh && py && vi, 'từ nghề thiếu trường ' + zh); }
const TD = H + '/tu'; if (fs.existsSync(TD)) { const co = new Set(fs.readdirSync(TD)); const { CO } = require(H + '/tu-dien-tieng.js'); kt(CO.every(k => co.has(k + '.mp3')), 'danh sách tiếng có tệp chưa có'); kt(co.size === CO.length, `tệp tiếng ${co.size}, danh sách ${CO.length}`); console.log(`tiếng: ${CO.filter(k => k[0] === 'c').length} câu, ${CO.filter(k => k[0] === 't').length} từ`); }
console.log(loi.length ? 'LỖI\n' + loi.slice(0, 40).join('\n') + `\n${loi.length} lỗi` : `✓ từ điển: ${X.TU.length} từ HSK, ${X.CAU.length} câu, ${N.TU.length} từ nghề, ${N.CAU.length} câu nghề`); process.exit(loi.length ? 1 : 0);
