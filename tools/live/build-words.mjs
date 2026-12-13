/* Sinh live/words.js (vốn từ cho LIVE tự động) từ game/anki_hsk1.json, anki_hsk2.json, anki_hsk3.json
   (600 từ HSK 2.0 cấp 1–3, mỗi từ có câu ví dụ Trung + pinyin + nghĩa Việt).
   Mỗi từ: {i: mã, h: chữ Hán, p: pinyin, v: nghĩa, l: cấp, t?: thanh điệu "13", q?: pinyin không dấu,
            ex?: [câu Trung, pinyin, nghĩa], b?: [câu có ô trống, pinyin có ô trống], g?: [mảnh câu để ghép]}
   Chạy lại khi sửa các tệp anki: node tools/live/build-words.mjs   (--check: chỉ kiểm, không ghi) */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..');
const CAM = /miễn phí|không mất phí|không mất tiền|hoàn tiền|s-?vip|hsk\s*5/i;
const TONE = { 'ā': 1, 'á': 2, 'ǎ': 3, 'à': 4, 'ē': 1, 'é': 2, 'ě': 3, 'è': 4, 'ī': 1, 'í': 2, 'ǐ': 3, 'ì': 4,
  'ō': 1, 'ó': 2, 'ǒ': 3, 'ò': 4, 'ū': 1, 'ú': 2, 'ǔ': 3, 'ù': 4, 'ǖ': 1, 'ǘ': 2, 'ǚ': 3, 'ǜ': 4, 'ń': 2, 'ň': 3, 'ǹ': 4 };
const strip = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ü/g, 'v').toLowerCase();
const HAN = /^[一-鿿]+$/;

const all = [];
for (const n of [1, 2, 3]) {
  const d = JSON.parse(fs.readFileSync(path.join(root, `game/anki_hsk${n}.json`), 'utf8'));
  for (const c of d.the) all.push({ ...c, lv: n });
}
// từ điển để cắt câu thành mảnh (khớp dài nhất)
const dict = new Set(all.map(c => c.hanzi).filter(h => HAN.test(h)));
for (const w of ['我们', '你们', '他们', '这个', '那个', '什么', '吃饭', '喝茶', '睡觉', '上班', '下班', '朋友', '老师', '学生', '医生', '饭店', '没有', '商店', '零点']) dict.add(w);
const maxLen = Math.max(...[...dict].map(w => w.length));
function cut(s) {
  const out = [];
  for (let i = 0; i < s.length;) {
    let L = Math.min(maxLen, s.length - i);
    for (; L > 1; L--) if (dict.has(s.slice(i, i + L))) break;
    out.push(s.slice(i, i + L)); i += L;
  }
  return out;
}
// cắt câu thành 3–4 mảnh tự nhiên: trợ từ (的 了 吗 …) dính vào mảnh trước, số dính vào lượng từ sau;
// câu nào ra ngoài 3–4 mảnh thì bỏ (không ép gộp, tránh mảnh vô nghĩa như "里人")
const PART = new Set(['的', '了', '吗', '呢', '吧', '过', '着', '里', '上', '们']);
const NUM = new Set(['一', '二', '两', '三', '四', '五', '六', '七', '八', '九', '十', '几', '这', '那', '每']);
function chunks(sent) {
  const m = sent.match(/^(.*?)([。！？!?]?)$/); const body = m[1], end = m[2] || '。';
  if (!HAN.test(body)) return null;
  const raw = cut(body), p = [];
  for (let i = 0; i < raw.length; i++) {
    const c = raw[i];
    if (p.length && PART.has(c)) { p[p.length - 1] += c; continue; }
    if (NUM.has(c) && i + 1 < raw.length && raw[i + 1].length === 1 && !PART.has(raw[i + 1])) { p.push(c + raw[i + 1]); i++; continue; }
    p.push(c);
  }
  if (p.length < 3 || p.length > 4 || new Set(p).size !== p.length) return null;
  return [...p.slice(0, -1), p[p.length - 1] + end];
}

const words = [], seen = new Set();
let nBlank = 0, nTone = 0, nOrder = 0;
for (const c of all) {
  if (!c.hanzi || seen.has(c.hanzi) || !c.pinyin || !c.nghia) continue;
  const text = [c.hanzi, c.pinyin, c.nghia, c.cau_vi_du && c.cau_vi_du.nghia].join(' ');
  if (CAM.test(text)) continue;
  seen.add(c.hanzi);
  const v = c.nghia.split(/[;；]/)[0].trim();
  const w = { i: c.id, h: c.hanzi, p: c.pinyin, v, l: c.lv };
  if (HAN.test(c.hanzi)) {
    // thanh điệu: chỉ lấy từ mà mỗi chữ đều có dấu thanh (không thanh nhẹ) để đáp án rõ ràng
    const tones = [...c.pinyin].map(ch => TONE[ch]).filter(Boolean);
    if (tones.length === c.hanzi.length) { w.t = tones.join(''); nTone++; }
    w.q = strip(c.pinyin).replace(/[^a-z]/g, '');
  }
  const ex = c.cau_vi_du;
  // câu ví dụ của tệp HSK3 phần lớn là khuôn tự sinh ("这是X。", "请看这个字：X。", "我想X。"…) nên nhiều câu sai ngữ pháp: bỏ
  const KHUON = ['这是X。', '请看这个字：X。', '我想X。', '我想要X。', '请问，X在哪儿？'];
  const rac = ex && (/这个字/.test(ex.zh) || (c.lv === 3 && KHUON.includes(ex.zh.replace(c.hanzi, 'X'))));
  if (ex && ex.zh && ex.pinyin && ex.nghia && !rac) {
    w.ex = [ex.zh, ex.pinyin, ex.nghia];
    // câu điền chỗ trống: từ phải nằm trong câu đúng 1 lần, và tìm được pinyin của nó trong pinyin câu
    if (ex.zh.split(c.hanzi).length === 2 && HAN.test(c.hanzi)) {
      const chars = [...c.pinyin.replace(/[\s'’]/g, '')].map(ch => ch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
      const re = new RegExp(chars.join("[\\s'’-]?"), 'iu');
      const mm = ex.pinyin.match(re);
      if (mm && ex.pinyin.split(mm[0]).length === 2) {
        w.b = [ex.zh.replace(c.hanzi, '＿'.repeat(c.hanzi.length)), ex.pinyin.replace(mm[0], '____')];
        nBlank++;
      }
    }
    if (c.lv <= 2) { const g = chunks(ex.zh); if (g) { w.g = g; nOrder++; } }
  }
  words.push(w);
}

const body = `/* TỰ SINH bằng tools/live/build-words.mjs từ game/anki_hsk1-3.json – đừng sửa tay.
   ${words.length} từ HSK 2.0 cấp 1–3: ${nBlank} câu điền chỗ trống, ${nTone} từ luyện thanh điệu, ${nOrder} câu ghép. */
self.LIVE_WORDS = ${JSON.stringify(words).replace(/\},\{/g, '},\n{')};
`;
const file = path.join(root, 'live/words.js');
if (process.argv[2] === '--check') {
  const cur = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  if (cur !== body) { console.log('live/words.js CŨ – chạy node tools/live/build-words.mjs'); process.exit(1); }
  console.log(`live/words.js khớp (${words.length} từ)`);
} else {
  fs.writeFileSync(file, body);
  console.log(`đã ghi live/words.js · ${words.length} từ · điền ${nBlank} · thanh ${nTone} · ghép ${nOrder}`);
}
