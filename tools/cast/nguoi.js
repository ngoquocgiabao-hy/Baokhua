/* Chụp bảng nhân vật v10: node tools/cast/nguoi.js <tệp.jpg> <rộng> <cao> <cột> '<JSON ds ô>' (ds ô: xem tools/cast/nguoi.html) */
'use strict';
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const G = path.join(__dirname, '../..'), LOAI = { '.html': 'text/html', '.js': 'text/javascript', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2' };
(async () => {
  const [ra, W, H, cot, ds] = process.argv.slice(2), sv = http.createServer((q, r) => { const f = path.join(G, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': LOAI[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0);
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: +W, height: +H } }); p.on('console', m => { if (['error', 'warning'].includes(m.type()) && !/GL Driver|GPU stall/.test(m.text())) console.log(m.text().slice(0, 1500)); }); p.on('pageerror', e => console.log('LỖI', e.message));
  await p.goto(`http://127.0.0.1:${sv.address().port}/tools/cast/nguoi.html`); await p.waitForFunction(() => window.san, null, { timeout: 15000 }).catch(() => 0);
  console.log('tam giác:', await p.evaluate(([d, c]) => ve(d, c), [JSON.parse(ds), +cot])); fs.writeFileSync(ra, await p.screenshot({ type: 'jpeg', quality: 90 })); await b.close(); sv.close();
})();
