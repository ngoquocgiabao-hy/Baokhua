// Kiểm khuôn nạp giáo trình song ngữ (tools/lop-gt/nap.mjs) + nhập vào lop/ trên trình duyệt ở 360×640 và 390×844.
// Chạy: node tools/test/lop-gt.mjs   (cần Playwright; tự mở máy chủ tĩnh cục bộ, không gọi máy chủ ngoài)
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {nap, parseTable, checkCard} from '../lop-gt/nap.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('  ✗', m); } else console.log('  ✓', m); };

console.log('== Lõi nạp');
const mau = path.join(ROOT, 'tools/lop-gt/mau/GIAO_TRINH_mau-kiem-thu_03-12.tsv');
const r = nap(fs.readFileSync(mau, 'utf8'), mau);
ok(r.nhan === 2 && r.set.cau.length === 2, '3 thẻ mẫu (2 ĐẠT, 1 SỬA) → nạp 2');
ok(r.tuChoi.length === 1 && r.tuChoi[0].stt === '3', 'từ chối đúng thẻ STT 3 và liệt kê');
ok(r.set.ten === 'mau-kiem-thu', 'tên bộ lấy từ tên tệp GIAO_TRINH_<tên>_<dd-mm>');
ok(r.set.cau[0].pinyin === 'nǐ hǎo', 'pinyin gõ số đổi ra dấu');
ok(r.set.cau.every(q => q.dung === 0 && q.dap_an.length === 4), 'mỗi câu 4 đáp án, đáp án đúng ở vị trí 0 (trang tự xáo khi chơi)');
const base = {stt: '9', goc: '早上好', py: 'zǎoshang hǎo', nghia: 'Chào buổi sáng', ghi_chu: '', nhieu: ['A', 'B', 'C'], gemini: 'ĐẠT'};
ok(checkCard(base) === '', 'thẻ đủ thì hợp lệ');
ok(checkCard({...base, gemini: ''}) !== '', 'thiếu cờ GEMINI bị từ chối');
ok(checkCard({...base, gemini: 'đạt'}) === '', 'cờ "đạt" viết thường vẫn nhận');
ok(checkCard({...base, py: ''}) !== '', 'câu Trung thiếu pinyin bị từ chối');
ok(checkCard({...base, nhieu: ['A', 'A', 'C']}) !== '', 'đáp án nhiễu trùng bị từ chối');
ok(checkCard({...base, nhieu: ['A', 'B', '']}) !== '', 'thiếu đáp án nhiễu bị từ chối');
ok(checkCard({...base, ghi_chu: 'Luyện HSK5'}) !== '', 'chữ HSK5 bị chặn (luật V7: ghi HSK6)');
ok(checkCard({...base, nhieu: ['Miễn phí', 'B', 'C']}) !== '', 'chữ "miễn phí" bị chặn');
ok(parseTable('a,b\n"x, ""y""",z\n')[1][0] === 'x, "y"', 'CSV có ngoặc kép và dấu phẩy trong ô');
const csv = 'Câu gốc,Nghĩa Việt,Nhiễu 1,Nhiễu 2,Nhiễu 3,GEMINI,Phiên âm\n请坐,Mời ngồi,Mời đi,Mời ăn,Mời uống,DAT,qing3 zuo4\n';
const rc = nap(csv, 'GIAO_TRINH_thu_03-12.csv');
ok(rc.nhan === 1 && rc.set.cau[0].pinyin === 'qǐng zuò', 'CSV, cột đổi thứ tự, cờ DAT không dấu');
const rj = nap(JSON.stringify({ten: 'Bộ JSON', the: [{goc: 'Thank you', nghia: 'Cảm ơn', nhieu: ['Xin chào', 'Tạm biệt', 'Xin lỗi'], gemini: 'ĐẠT'}, {goc: 'Sorry', nghia: 'Xin lỗi', nhieu: ['a', 'b', 'c']}]}), 'x.json');
ok(rj.nhan === 1 && rj.tuChoi.length === 1 && rj.set.ngon_ngu === 'en', 'JSON: nhận 1, từ chối thẻ không cờ, bộ tiếng Anh');

console.log('== Nhập vào lop/ trên trình duyệt (chỉ localStorage của trình duyệt thử, không gửi máy chủ)');
const tmp = fs.mkdtempSync(path.join(fs.realpathSync(process.env.TMPDIR || '/tmp'), 'lopgt-'));
const bo = path.join(tmp, 'bo.json'); fs.writeFileSync(bo, JSON.stringify(r.set));
const srv = http.createServer((q, s) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); } s.writeHead(200, {'content-type': f.endsWith('.html') ? 'text/html; charset=utf-8' : 'application/octet-stream'}); fs.createReadStream(f).pipe(s); }).listen(0, '127.0.0.1');
await new Promise(res => srv.once('listening', res));
const port = srv.address().port;
const {chromium} = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch();
for (const [w, hgt] of [[360, 640], [390, 844]]) {
  const ctx = await browser.newContext({viewport: {width: w, height: hgt}});
  const page = await ctx.newPage(); const errs = [], ext = []; let own = 0;
  // Máy chủ Lớp đua top có sẵn trong trang (SERVER_CF) là link đã có: chặn lại để bài kiểm không chạm máy chủ thật, không tính là gọi ngoài.
  const OWN = 'https://baokhua-lop.lop-server.workers.dev/';
  page.on('pageerror', e => errs.push(String(e)));
  page.on('console', m => { if (m.type() !== 'error') return; if (/Failed to load resource/.test(m.text()) && own > 0) { own--; return; } errs.push(m.text()); });
  await page.route('**/*', rt => { const u = rt.request().url(); if (u.startsWith(`http://127.0.0.1:${port}/`)) rt.continue(); else if (u.startsWith(OWN)) { own++; rt.abort(); } else { ext.push(u); rt.abort(); } });
  await page.goto(`http://127.0.0.1:${port}/lop/index.html#bo`); await page.waitForTimeout(600);
  const input = page.locator('input[type=file][accept*="json"]').first();
  await input.setInputFiles(bo); await page.waitForTimeout(500);
  const res = await page.evaluate(() => { const s = Store.d.sets[0]; return {ten: s && s.ten, n: s && s.cau.length, play: s ? prepQuestions(s).length : 0, scroll: document.documentElement.scrollWidth}; });
  ok(res.ten === 'mau-kiem-thu' && res.n === 2 && res.play === 2, `${w}×${hgt}: nhập được bộ 2 câu, cả 2 chơi được`);
  ok(res.scroll <= w, `${w}×${hgt}: không cuộn ngang`);
  ok(!errs.length, `${w}×${hgt}: không lỗi console ${errs.join(' | ')}`);
  ok(!ext.length, `${w}×${hgt}: không gọi máy chủ ngoài ${ext.slice(0, 3).join(' ')}`);
  fs.mkdirSync(path.join(ROOT, 'tools/test/out'), {recursive: true});
  await page.screenshot({path: path.join(ROOT, `tools/test/out/lop-gt-${w}.png`)});
  await ctx.close();
}
await browser.close(); srv.close(); fs.rmSync(tmp, {recursive: true, force: true});
console.log(bad ? 'LỖI ' + bad : 'LOP-GT OK'); process.exit(bad ? 1 : 0);
