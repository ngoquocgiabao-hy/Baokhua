#!/usr/bin/env node
// Khuôn nạp giáo trình song ngữ vào Lớp đua top (LENH_TUAN_30-11 Việc 3).
// Đọc tệp GIAO_TRINH_<tên bộ>_<dd-mm> (.tsv / .csv xuất từ Google Trang tính, hoặc .json),
// chỉ nhận thẻ có cờ GEMINI = ĐẠT, xuất 1 tệp JSON "bộ câu hỏi" để giáo viên bấm "Nhập JSON" ở tab Bộ câu hỏi của lop/.
// KHÔNG gửi gì lên máy chủ, KHÔNG ghi vào kho thật.
//
// Dùng: node tools/lop-gt/nap.mjs <GIAO_TRINH_tên_dd-mm.tsv|.csv|.json> [--out <tệp.json>]
// Mã thoát: 0 khi nạp được ít nhất 1 thẻ, 1 khi không nạp được thẻ nào hoặc tệp sai.
//
// Cột (dòng đầu là tiêu đề, thứ tự tuỳ ý, không phân biệt hoa thường/dấu):
//   STT | câu gốc | phiên âm | nghĩa Việt | ghi chú dạy | nhiễu 1 | nhiễu 2 | nhiễu 3 | GEMINI
// - câu gốc: tiếng Trung (chữ Hán giản thể) hoặc tiếng Anh. Ngôn ngữ tự nhận theo chữ Hán.
// - phiên âm: bắt buộc với tiếng Trung, pinyin có dấu (gõ số kiểu ni3 hao3 cũng được, tự đổi ra dấu);
//   tiếng Anh để trống hoặc ghi phiên âm IPA.
// - nhiễu 1–3: 3 nghĩa Việt sai, khác nhau và khác nghĩa đúng.
// - GEMINI: chỉ "ĐẠT" (hoặc DAT) mới được nạp; "SỬA", trống, chữ khác đều bị từ chối và liệt kê.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const HAN = /\p{Script=Han}/u;
const CAM = /miễn phí|không mất phí|không mất tiền|hoàn tiền|s-?vip|hsk\s*5/i;

// Lấy bộ pinyin của chính lop/index.html để đổi số → dấu và tách âm tiết giống hệt trang.
let PY = null;
function loadPY() {
  if (PY) return PY;
  const src = fs.readFileSync(path.join(ROOT, 'lop/index.html'), 'utf8');
  const a = src.indexOf('const PY = (() => {'), b = src.indexOf('})();', a) + 5;
  if (a < 0 || b < 5) throw new Error('Không tìm thấy bộ PY trong lop/index.html');
  const shuffle = x => { for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
  PY = new Function('HAN', 'shuffle', 'h', src.slice(a, b) + '\nreturn PY;')(HAN, shuffle, () => ({}));
  return PY;
}

const fold = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const COT = {
  stt: ['stt', 'so', 'id', 'ma'],
  goc: ['cau goc', 'goc', 'cau', 'tu', 'han', 'cau trung', 'cau anh'],
  py: ['phien am', 'pinyin', 'phat am', 'ipa'],
  nghia: ['nghia viet', 'nghia', 'nghia tieng viet'],
  ghi_chu: ['ghi chu day', 'ghi chu', 'ghi chu day hoc', 'giai thich'],
  n1: ['nhieu 1', 'dap an nhieu 1', 'sai 1'], n2: ['nhieu 2', 'dap an nhieu 2', 'sai 2'], n3: ['nhieu 3', 'dap an nhieu 3', 'sai 3'],
  gemini: ['gemini', 'co gemini', 'gemini soat', 'ket qua gemini'],
};

// Tách CSV/TSV (có ngoặc kép, xuống dòng trong ô).
export function parseTable(text) {
  text = String(text).replace(/^﻿/, '');
  const first = text.split(/\r?\n/, 1)[0];
  const sep = first.includes('\t') ? '\t' : (first.split(';').length > first.split(',').length ? ';' : ',');
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; continue; }
    if (c === '"' && cell === '') q = true;
    else if (c === sep) { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  return rows.filter(r => r.some(x => String(x).trim()));
}

export function rowsToCards(rows) {
  if (!rows.length) return [];
  const head = rows[0].map(fold), idx = {};
  for (const [k, names] of Object.entries(COT)) { const i = head.findIndex(x => names.includes(x)); if (i >= 0) idx[k] = i; }
  if (idx.goc == null || idx.nghia == null || idx.gemini == null) throw new Error('Dòng tiêu đề phải có ít nhất các cột: câu gốc, nghĩa Việt, GEMINI.');
  const get = (r, k) => idx[k] == null ? '' : String(r[idx[k]] || '').trim();
  return rows.slice(1).map((r, i) => ({stt: get(r, 'stt') || String(i + 1), goc: get(r, 'goc'), py: get(r, 'py'), nghia: get(r, 'nghia'), ghi_chu: get(r, 'ghi_chu'), nhieu: [get(r, 'n1'), get(r, 'n2'), get(r, 'n3')], gemini: get(r, 'gemini')}));
}

const isDat = s => fold(s) === 'dat';

// Kiểm 1 thẻ. Trả '' khi hợp lệ, ngược lại là lý do từ chối.
export function checkCard(c) {
  if (!isDat(c.gemini)) return c.gemini ? `Gemini chấm "${c.gemini}", chưa ĐẠT` : 'Chưa có cờ GEMINI = ĐẠT';
  if (!c.goc) return 'Thiếu câu gốc';
  if (!c.nghia) return 'Thiếu nghĩa Việt';
  const zh = HAN.test(c.goc);
  if (zh) {
    if (!c.py) return 'Câu tiếng Trung thiếu pinyin';
    if (!loadPY().syllables(c.py).length) return 'Pinyin chưa đọc được (ghi có dấu hoặc kiểu ni3 hao3)';
  }
  const nh = c.nhieu.map(x => String(x || '').trim());
  if (nh.filter(Boolean).length < 3) return 'Cần đủ 3 đáp án nhiễu';
  const all = [c.nghia, ...nh].map(fold);
  if (new Set(all).size < 4) return 'Đáp án nhiễu trùng nhau hoặc trùng nghĩa đúng';
  const txt = [c.goc, c.nghia, c.ghi_chu, ...nh].join(' ');
  if (CAM.test(txt)) return 'Có chữ cấm theo luật V7 (miễn phí / hoàn tiền / S-VIP / HSK5…)';
  return '';
}

// Thẻ → câu hỏi theo định dạng bộ câu hỏi của lop/ (normQ).
export function cardToQ(c, i) {
  const zh = HAN.test(c.goc), py = zh ? loadPY().fromNumbers(c.py) : c.py;
  const gt = c.goc + (py ? ' (' + py + ')' : '') + ' – ' + c.nghia + (c.ghi_chu ? '. ' + c.ghi_chu : '');
  return {id: 'gt' + String(c.stt).replace(/[^\w-]/g, '').slice(0, 20) + '-' + i, loai: 'chon', ngon_ngu: zh ? 'zh' : 'en',
    cau_hoi: zh ? 'Câu này nghĩa là gì?' : 'Câu tiếng Anh này nghĩa là gì?', han: c.goc, pinyin: py, doc: c.goc,
    dap_an: [c.nghia, ...c.nhieu.map(x => x.trim())], dung: 0, giai_thich: gt, giay: 20, do_kho: 1};
}

export function tenBo(file) {
  const b = path.basename(file).replace(/\.[^.]+$/, '');
  const m = b.match(/^GIAO_TRINH_(.+?)(?:_(\d{2}-\d{2}))?$/i);
  return m ? m[1].replace(/_/g, ' ') : b;
}

// Nạp: trả {set, nhan, tuChoi:[{stt, goc, ly_do}]}.
export function nap(text, file) {
  let cards, ten = tenBo(file || 'GIAO_TRINH_bo');
  if (/\.json$/i.test(file || '') || /^\s*[[{]/.test(text)) {
    const d = JSON.parse(text), arr = Array.isArray(d) ? d : (d.the || d.cards || []);
    if (d && !Array.isArray(d) && d.ten) ten = String(d.ten);
    cards = arr.map((x, i) => ({stt: String(x.stt || i + 1), goc: String(x.goc || x.cau_goc || '').trim(), py: String(x.phien_am || x.py || x.pinyin || '').trim(), nghia: String(x.nghia || '').trim(), ghi_chu: String(x.ghi_chu || '').trim(), nhieu: (Array.isArray(x.nhieu) ? x.nhieu : []).map(String).concat(['', '', '']).slice(0, 3), gemini: String(x.gemini || '').trim()}));
  } else cards = rowsToCards(parseTable(text));
  const nhan = [], tuChoi = [];
  cards.forEach(c => { const e = checkCard(c); if (e) tuChoi.push({stt: c.stt, goc: c.goc, ly_do: e}); else nhan.push(c); });
  const cau = nhan.map(cardToQ);
  const nn = cau.length && cau.every(q => q.ngon_ngu === 'en') ? 'en' : 'zh';
  return {set: {ten: ten.slice(0, 80), ngon_ngu: nn, nguon: 'GEMINI ĐẠT', cau}, nhan: nhan.length, tuChoi};
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), oi = args.indexOf('--out');
  const out = oi >= 0 ? args.splice(oi, 2)[1] : null, file = args[0];
  if (!file) { console.error('Dùng: node tools/lop-gt/nap.mjs <GIAO_TRINH_tên_dd-mm.tsv|.csv|.json> [--out tệp.json]'); process.exit(1); }
  let r;
  try { r = nap(fs.readFileSync(file, 'utf8'), file); } catch (e) { console.error('Lỗi:', e.message); process.exit(1); }
  console.log(`Bộ "${r.set.ten}": nạp ${r.nhan} thẻ, từ chối ${r.tuChoi.length} thẻ.`);
  r.tuChoi.forEach(t => console.log(`  ✗ STT ${t.stt} (${t.goc || 'trống'}): ${t.ly_do}`));
  const dst = out || file.replace(/\.[^.]+$/, '') + '.bo-cau.json';
  if (r.nhan) { fs.writeFileSync(dst, JSON.stringify(r.set, null, 1)); console.log('→ ' + dst + ' (mở lop/, tab Bộ câu hỏi, bấm "Nhập JSON")'); }
  process.exit(r.nhan ? 0 : 1);
}
