/* Sinh live/ks-data.js cho màn LIVE "Khách sạn LIVE" (live/khachsan.html) từ chính game Khách sạn (hotel/index.html):
   COURSE (6 bài khách sạn HSK0 → HSK4, mỗi thẻ có câu mẫu Trung + pinyin + nghĩa), ITEMS (công trình mở dần theo sao),
   WORDS (từ cảnh phố cho tour). Một nguồn duy nhất: sửa giáo trình trong game rồi chạy lại
   node tools/live/build-ks.mjs   (--check: chỉ kiểm, không ghi) */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..');
const src = fs.readFileSync(path.join(root, 'hotel/index.html'), 'utf8');
const CAM = /miễn phí|không mất phí|không mất tiền|hoàn tiền|s-?vip/i;
function lit(name, open, close) {
  const i = src.indexOf(`const ${name} = ${open}`); if (i < 0) throw new Error('không thấy ' + name);
  const j = src.indexOf(`\n${close};`, i); if (j < 0) throw new Error('không thấy cuối ' + name);
  return new Function('return ' + src.slice(i + `const ${name} = `.length, j + 1 + close.length))();
}
const COURSE = lit('COURSE', '[', ']'), ITEMS = lit('ITEMS', '[', ']'), WORDS = lit('WORDS', '{', '}');

const course = COURSE.map(u => ({ id: u.id, lv: u.lv, star: u.star, title: u.title, reply: u.reply,
  cards: u.cards.map(c => ({ id: c.id, zh: c.zh, py: c.py, vi: c.vi, ex: c.ex, blank: c.ex[0].includes(c.zh) })) }));
const items = ITEMS.map(t => ({ id: t.id, zh: t.zh, py: t.py, vi: t.vi, ico: t.ico, star: t.star }));
const words = Object.fromEntries(Object.entries(WORDS).map(([k, v]) => [k, v.slice(0, 3)]));

// kiểm: mỗi thẻ đủ chữ Hán + pinyin + nghĩa, câu mẫu đủ 3 phần, không chữ cấm
const bad = [];
for (const u of course) for (const c of u.cards) {
  if (!c.zh || !c.py || !c.vi || !Array.isArray(c.ex) || c.ex.length < 3 || c.ex.some(x => !x)) bad.push(u.id + ':' + c.id + ' thiếu phần');
  if (CAM.test([c.vi, ...c.ex].join(' '))) bad.push(u.id + ':' + c.id + ' chữ cấm');
}
const nCards = course.reduce((a, u) => a + u.cards.length, 0), nBlank = course.reduce((a, u) => a + u.cards.filter(c => c.blank).length, 0);
if (bad.length) { console.error('LỖI DỮ LIỆU:\n' + bad.join('\n')); process.exit(1); }

const out = `/* TỰ SINH bằng node tools/live/build-ks.mjs từ hotel/index.html (COURSE, ITEMS, WORDS) – đừng sửa tay. */\n` +
  `self.KS_DATA = ${JSON.stringify({ course, items, words })};\n`;
const file = path.join(root, 'live/ks-data.js');
if (process.argv.includes('--check')) {
  const cur = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  if (cur !== out) { console.error('live/ks-data.js chưa khớp hotel/index.html: chạy node tools/live/build-ks.mjs'); process.exit(1); }
  console.log(`ks-data khớp (${course.length} bài, ${nCards} thẻ, ${nBlank} thẻ điền chỗ trống, ${items.length} công trình)`);
} else {
  fs.writeFileSync(file, out);
  console.log(`đã ghi live/ks-data.js: ${course.length} bài, ${nCards} thẻ (${nBlank} điền chỗ trống), ${items.length} công trình, ${Object.keys(words).length} từ phố`);
}
