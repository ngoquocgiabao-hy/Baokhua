// Kiểm cú pháp mọi đoạn <script> viết trong các trang HTML (không cần trình duyệt).
// Lý do: 27/11 một dấu ")" thừa trong lop/index.html làm cả ứng dụng không chạy mà không bài kiểm nào bắt được.
// Dùng: node tools/test/js-syntax.mjs [tệp.html ...]   (không ghi tệp: kiểm các trang chính)
import fs from 'fs'; import os from 'os'; import path from 'path'; import {execFileSync} from 'child_process';
const PAGES = ['index.html', 'membership.html', 'lop/index.html', 'hotel/index.html', 'hotel/xiao.html', 'hotel/arcade.html', 'hotel/chill.html', 'game.html', '404.html', 'tai-khoan/index.html', 'top/index.html', 'live/index.html', 'live/choi.html', 'live/khachsan.html'];
const files = process.argv.slice(2).length ? process.argv.slice(2) : PAGES.filter(f => fs.existsSync(f));
const SKIP = /type\s*=\s*["']?(speculationrules|importmap|application\/(ld\+)?json|text\/(template|plain))/i;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bk-js-'));
let bad = 0, n = 0;
for (const f of files) {
  const h = fs.readFileSync(f, 'utf8'); const re = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi; let m;
  while ((m = re.exec(h))) {
    if (/\bsrc\s*=/.test(m[1]) || SKIP.test(m[1]) || !m[2].trim()) continue;
    n++;
    const line = h.slice(0, m.index).split('\n').length;
    const p = path.join(tmp, 's' + n + (/type\s*=\s*["']?module/i.test(m[1]) ? '.mjs' : '.js'));
    fs.writeFileSync(p, '\n'.repeat(line - 1) + m[2]);   // giữ số dòng như trong tệp HTML
    try { execFileSync(process.execPath, ['--check', p], {stdio: 'pipe'}); }
    catch (e) { bad++; console.log('LỖI', f, String(e.stderr).split('\n').filter(Boolean).slice(0, 4).join('\n    ').replace(p, f)); }
  }
}
// Tệp .js dùng chung giữa các trang
if (!process.argv.slice(2).length) for (const f of ['acc.js', 'hotel/mini.js', 'hotel/bk-audio.js', 'live/troll.js', 'live/abao.js', 'live/fx.js', 'live/core.js', 'live/ks-data.js'].filter(f => fs.existsSync(f))) {
  n++;
  try { execFileSync(process.execPath, ['--check', f], {stdio: 'pipe'}); }
  catch (e) { bad++; console.log('LỖI', f, String(e.stderr).split('\n').filter(Boolean).slice(0, 4).join('\n    ')); }
}
fs.rmSync(tmp, {recursive: true, force: true});
console.log(bad ? `CÚ PHÁP: ${bad} lỗi / ${n} đoạn` : `CÚ PHÁP OK (${n} đoạn script, ${files.length} trang)`);
process.exit(bad ? 1 : 0);
