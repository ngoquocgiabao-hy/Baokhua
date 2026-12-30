/* Chụp góc máy của cảnh nói: node tools/noi/canh.js <tệp.png> <rộng> <cao> <cột> '<JSON ds>'
   mỗi ô: { may:'sepGan', dien:{ sep:{ mat:'gian', cu:'chong' } }, noi:{ sep:'a' }, muc:2, buoc:30 } (xem canh.html) */
'use strict';
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const G = path.join(__dirname, '../..'), LOAI = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
(async () => {
  const [ra, W, H, cot, ds] = process.argv.slice(2), sv = http.createServer((q, r) => { const f = path.join(G, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': LOAI[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: +W, height: +H } }), tam = fs.mkdtempSync(path.join(os.tmpdir(), 'canh')); p.on('console', m => { if (['error', 'warning'].includes(m.type()) && !/GL Driver|GPU stall/.test(m.text())) console.log(m.text().slice(0, 1200)); }); p.on('pageerror', e => console.log('LỖI', e.message));
  await p.goto(`http://127.0.0.1:${sv.address().port}/tools/noi/canh.html`); await p.waitForFunction(() => window.san, null, { timeout: 20000 }); const D = JSON.parse(ds), fs_ = [];
  for (const [i, d] of D.entries()) { const t = Date.now(), n = await p.evaluate(([w, h, d]) => ve(w, h, d), [+W, +H, d]); const f = path.join(tam, i + '.jpg'); fs.writeFileSync(f, await p.screenshot({ type: 'jpeg', quality: 92 })); fs_.push(f); console.log(d.may, n, 'tam giác', Date.now() - t, 'ms'); }
  await b.close(); sv.close();
  execFileSync('ffmpeg', ['-v', 'error', '-y', ...fs_.flatMap(f => ['-i', f]), '-filter_complex', fs_.length > 1 ? `${fs_.map((_, i) => `[${i}]`).join('')}xstack=inputs=${fs_.length}:layout=${fs_.map((_, i) => `${(i % cot) * W}_${Math.floor(i / cot) * H}`).join('|')}:fill=black` : 'null', '-frames:v', '1', ra]);
})();
