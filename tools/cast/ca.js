/* Xuất khách + đồ vật của Ca trực lễ tân (hotel/ca.html) thành 2 tấm ảnh ghép: hotel/ca/khach.webp (8 khách × 3 mặt) và hotel/ca/do.webp (đồ vật, 6 cột).
   python3 -m http.server 8765 --bind 127.0.0.1 &   rồi   node tools/cast/ca.js
   Thứ tự ô = thứ tự GUESTS / ITEMS trong tools/cast/ca.html, phải khớp KHACH / DO trong hotel/ca-data.js. */
'use strict';
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const TMP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'ca-')), ROOT = path.resolve(__dirname, '../..');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 480, height: 600 } });
  p.on('pageerror', e => { console.error(String(e)); process.exitCode = 1; });
  const save = (n, d) => fs.writeFileSync(path.join(TMP, n + '.png'), Buffer.from(d.split(',')[1], 'base64'));
  await p.goto('http://127.0.0.1:8765/tools/cast/ca.html'); await p.waitForFunction('window.__ready', null, { timeout: 60000 });
  const gs = await p.evaluate('GUESTS'), it = await p.evaluate('ITEMS');
  for (const [r, m] of ['ok', 'vui', 'buc'].entries()) for (const [c, g] of gs.entries()) save(`g_${r}_${c}`, await p.evaluate(a => draw('guest', a[0], a[1]), [g, m]));
  await p.setViewportSize({ width: 400, height: 400 }); await p.reload(); await p.waitForFunction('window.__ready');
  for (const [i, k] of it.entries()) save('i_' + i, await p.evaluate(k => draw('item', k), k));
  await b.close();
  execFileSync('python3', [path.join(__dirname, 'ca_ghep.py'), TMP, String(gs.length), String(it.length), path.join(ROOT, 'hotel/ca')], { stdio: 'inherit' });
  console.log('DO =', JSON.stringify(it));
})();
