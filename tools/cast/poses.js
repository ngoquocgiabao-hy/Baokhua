/* Xuất dáng Ā Bǎo nền trong suốt (PNG) từ tools/cast/poses.html. Cần máy chủ tĩnh ở gốc repo:
   python3 -m http.server 8765 --bind 127.0.0.1 &   rồi   node tools/cast/poses.js <thư mục ra> [cỡ=720]
   Cắt sát và nén: python3 tools/cast/poses_webp.py <thư mục PNG> lop/abao */
'use strict';
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const out = process.argv[2] || 'out', S = +process.argv[3] || 720;
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: S, height: S } });
  p.on('pageerror', e => { console.error(String(e)); process.exitCode = 1; });
  for (const k of ['chao', 'moi', 'mung', 'buon', 'nghi', 'cup', 'phao']) {
    await p.goto('http://127.0.0.1:8765/tools/cast/poses.html?p=' + k); await p.waitForFunction('window.__ready', null, { timeout: 60000 });
    await p.screenshot({ path: path.join(out, k + '.png'), omitBackground: true }); console.log(k);
  }
  await b.close();
})();
