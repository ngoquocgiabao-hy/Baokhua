/* Từ nghề cho từ điển: lấy từ thư viện giáo trình của Lớp đua top (GT_NGHE trong lop/index.html, bộ soat:true) và từ khách sạn trong game (hotel/xiao-words.js).
   node tools/tudien/nghe.js  → hotel/tu-dien-nghe.js  (chạy lại khi GT_NGHE đổi) */
'use strict';
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '../..');
const s = fs.readFileSync(R + '/lop/index.html', 'utf8'), i = s.indexOf('const GT_NGHE = [') + 16; let j = i, d = 0, q = null;
for (; j < s.length; j++) { const c = s[j]; if (q) { if (c === '\\') j++; else if (c === q) q = null; continue; } if (c === '"' || c === "'" || c === '`') q = c; else if (c === '[') d++; else if (c === ']' && --d === 0) { j++; break; } }
const G = (0, eval)(s.slice(i, j)).filter(g => g.soat), BO = [], TU = [], CAU = [], co = new Map();
const TEN = { 'nghe-le-tan-20': 'Lễ tân', 'nghe-nha-may': 'Nhà máy', 'nghe-doi-ngoai': 'Đón đoàn', 'tet-2027': 'Tết' };
for (const g of G) {
  if (!TEN[g.id]) continue; const b = BO.push(TEN[g.id]) - 1;
  for (const bai of g.bai) {
    const cs = (bai.cau || []).map(c => { let k = CAU.findIndex(x => x[0] === c.han); if (k < 0) k = CAU.push([c.han, c.py, c.nghia]) - 1; return k; });
    for (const t of bai.tu) { const k = t.han + '|' + t.py; if (co.has(k)) continue; co.set(k, 1); TU.push([b, t.han, t.py, t.nghia, t.hv || '', cs.filter(x => CAU[x][0].includes(t.han)).slice(0, 2)]); }
  }
}
global.self = global; require(R + '/hotel/xiao-words.js'); const { TU: HSK } = require(R + '/hotel/tu-dien-data.js'), daCo = new Set(HSK.map(t => t[2]).concat(TU.map(t => t[1])));
const b = BO.push('Khách sạn và vịnh') - 1; for (const w of self.XIAO_WORDS) if (!daCo.has(w[1])) TU.push([b, w[1], w[2], w[3], '', []]);
// địa danh và họ người Việt trong tiếng Trung (chữ|pinyin|nghĩa|Hán Việt)
const RIENG = { 'Địa danh': `越南|Yuènán|Việt Nam|việt nam
中国|Zhōngguó|Trung Quốc|trung quốc
河内|Hénèi|Hà Nội|hà nội
胡志明市|Húzhìmíng Shì|Thành phố Hồ Chí Minh|hồ chí minh thị
岘港|Xiàngǎng|Đà Nẵng|hiện cảng
海防|Hǎifáng|Hải Phòng|hải phòng
下龙湾|Xiàlóng Wān|vịnh Hạ Long|hạ long loan
广宁|Guǎngníng|Quảng Ninh|quảng ninh
芒街|Mángjiē|Móng Cái|mang nhai
北京|Běijīng|Bắc Kinh|bắc kinh
上海|Shànghǎi|Thượng Hải|thượng hải
广州|Guǎngzhōu|Quảng Châu|quảng châu
深圳|Shēnzhèn|Thâm Quyến|thâm quyến
广西|Guǎngxī|Quảng Tây|quảng tây
南宁|Nánníng|Nam Ninh|nam ninh
东兴|Dōngxīng|Đông Hưng|đông hưng
韩国|Hánguó|Hàn Quốc|hàn quốc
日本|Rìběn|Nhật Bản|nhật bản
美国|Měiguó|Mỹ|mỹ quốc`, 'Họ người Việt': `阮|Ruǎn|họ Nguyễn|nguyễn
陈|Chén|họ Trần|trần
黎|Lí|họ Lê|lê
范|Fàn|họ Phạm|phạm
黄|Huáng|họ Hoàng, họ Huỳnh; màu vàng|hoàng
武|Wǔ|họ Vũ, họ Võ|vũ
吴|Wú|họ Ngô|ngô
裴|Péi|họ Bùi|bùi
邓|Dèng|họ Đặng|đặng
杜|Dù|họ Đỗ|đỗ
胡|Hú|họ Hồ|hồ
杨|Yáng|họ Dương|dương
李|Lǐ|họ Lý|lý
潘|Pān|họ Phan|phan
丁|Dīng|họ Đinh|đinh
张|Zhāng|họ Trương|trương
段|Duàn|họ Đoàn|đoàn
郑|Zhèng|họ Trịnh|trịnh
刘|Liú|họ Lưu|lưu
王|Wáng|họ Vương|vương` };
for (const [ten, ds] of Object.entries(RIENG)) { const k = BO.push(ten) - 1; for (const l of ds.split('\n')) { const [z, p, v, h] = l.split('|'); if (!TU.some(t => t[1] === z)) TU.push([k, z, p, v, h, []]); } }
const js = JSON.stringify;
fs.writeFileSync(R + '/hotel/tu-dien-nghe.js', `/* TỰ SINH bằng tools/tudien/nghe.js, đừng sửa tay. Từ nghề: TU [bộ, chữ Hán, pinyin, nghĩa, Hán Việt, [câu]] · CAU [chữ Hán, pinyin, nghĩa] */\n(function (r) {\n'use strict';\nconst BO = ${js(BO)};\nconst TU = [\n${TU.map(js).join(',\n')}\n];\nconst CAU = [\n${CAU.map(js).join(',\n')}\n];\n/** từ bộ này trở đi mở cho mọi người, không cần thẻ */\nconst MO = ${b};\nconst X = { BO, TU, CAU, MO };\nif (typeof module !== 'undefined' && module.exports) module.exports = X; else r.BKTuNghe = X;\n})(typeof self !== 'undefined' ? self : this);\n`);
console.log(BO.map((n, k) => n + ' ' + TU.filter(t => t[0] === k).length).join(' · '), '· câu', CAU.length, '· từ ngoài 1.000:', TU.filter(t => !HSK.some(h => h[2] === t[1])).length);
