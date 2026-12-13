/* Nướng sẵn sa bàn châu Á cho game Hán Sở tranh hùng (chạy MỘT LẦN sau khi sửa hanso/geo.js hoặc vị trí/trọng số thành trong hanso/data.js).
   node tools/hanso/bake-run.js [--debug <thư mục>]
   Ra: hanso/v/terrain-3k.webp, terrain-2k.webp, ids-3k.png, ids-2k.png, height.png và hanso/world-data.js
   (--debug: thêm ảnh tô màu từng vùng có tên thành để soát mắt). */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), { pathToFileURL } = require('url');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '../..'), OUT = path.join(ROOT, 'hanso/v');
const dbgAt = process.argv.indexOf('--debug'), DBG = dbgAt > 0 ? path.resolve(process.argv[dbgAt + 1] || 'tools/test/out') : null;
const MIME = { '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.html': 'text/html; charset=utf-8', '.json': 'application/json' };
const PAGE = `<!doctype html><meta charset="utf-8"><body><script type="module">
import { bake } from '/tools/hanso/bake.js';
try { window.__res = await bake(m => console.log('[bake] ' + m), { debug: ${DBG ? 'true' : 'false'}, probe: ${process.env.PROBE ? JSON.stringify(process.env.PROBE.split(',').map(Number)) : 'null'} }); } catch (e) { window.__err = String(e && e.stack || e); }
</script>`;

(async () => {
  const srv = http.createServer((q, r) => {
    const u = decodeURIComponent(q.url.split('?')[0]);
    if (u === '/__bake.html') { r.writeHead(200, { 'content-type': MIME['.html'] }); return r.end(PAGE); }
    const f = path.join(ROOT, u); if (!f.startsWith(ROOT)) { r.writeHead(403); return r.end(); }
    fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
  });
  await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
  const port = srv.address().port, b = await chromium.launch(), p = await b.newPage();
  p.on('console', m => console.log(m.text())); p.on('pageerror', e => console.log('PAGE ' + e.message));
  const t0 = Date.now(); await p.goto(`http://127.0.0.1:${port}/__bake.html`);
  await p.waitForFunction(() => window.__res || window.__err, null, { timeout: 600000, polling: 500 });
  const err = await p.evaluate(() => window.__err); if (err) { console.error(err); process.exit(1); }
  const res = await p.evaluate(() => window.__res); await b.close(); srv.close();
  fs.mkdirSync(OUT, { recursive: true });
  const put = (name, url) => { const buf = Buffer.from(url.slice(url.indexOf(',') + 1), 'base64'); fs.writeFileSync(path.join(OUT, name), buf); console.log(name.padEnd(16), (buf.length / 1024).toFixed(0) + ' KB'); };
  put('terrain-3k.webp', res.terrain3); put('terrain-2k.webp', res.terrain2); put('ids-3k.png', res.ids3); put('ids-2k.png', res.ids2); put('height.png', res.height);
  if (DBG && res.debug) { fs.mkdirSync(DBG, { recursive: true }); fs.writeFileSync(path.join(DBG, 'hanso-ids-debug.png'), Buffer.from(res.debug.slice(res.debug.indexOf(',') + 1), 'base64')); console.log('debug →', path.join(DBG, 'hanso-ids-debug.png')); }
  if (res.probe) { fs.writeFileSync(path.join(DBG || OUT, 'probe.png'), Buffer.from(res.probe.slice(res.probe.indexOf(',') + 1), 'base64')); console.log('probe →', path.join(DBG || OUT, 'probe.png')); }
  const W = res.world;
  fs.writeFileSync(path.join(ROOT, 'hanso/world-data.js'), '/* Sinh tự động bằng tools/hanso/bake-run.js — đừng sửa tay. */\nexport const WD = ' + JSON.stringify(W) + ';\n');
  console.log('world-data.js', (fs.statSync(path.join(ROOT, 'hanso/world-data.js')).size / 1024).toFixed(0) + ' KB', '·', ((Date.now() - t0) / 1000).toFixed(1) + ' s');

  /* ---- soát: diện tích, số vùng kề, tính liên thông (kể cả đường đèo ROUTES và eo biển STRAITS) ---- */
  const D = await import(pathToFileURL(path.join(ROOT, 'hanso/data.js')).href), P = D.PROVS, idx = Object.fromEntries(P.map((q, i) => [q.id, i]));
  const adj = W.adj.map(l => new Set(l));
  for (const [a, c] of D.ROUTES) { adj[idx[a]].add(idx[c]); adj[idx[c]].add(idx[a]); }
  for (const [a, c] of D.STRAITS) { adj[idx[a]].add(idx[c]); adj[idx[c]].add(idx[a]); }
  const small = P.map((q, i) => [q.id, W.area[i]]).filter(x => x[1] < 1500).sort((a, b) => a[1] - b[1]);
  console.log('vùng nhỏ (<1500 điểm ảnh):', small.map(x => x.join(':')).join(' ') || 'không');
  const lone = P.filter((q, i) => !adj[i].size).map(q => q.id); console.log('vùng không kề ai:', lone.join(' ') || 'không');
  const seen = new Set([0]), st = [0]; while (st.length) { const i = st.pop(); for (const j of adj[i]) if (!seen.has(j)) { seen.add(j); st.push(j); } }
  console.log('không tới được từ', P[0].id + ':', P.filter((q, i) => !seen.has(i)).map(q => q.id).join(' ') || 'không');
  const terr = {}; W.terr.forEach(t => terr[t] = (terr[t] || 0) + 1); console.log('địa hình:', JSON.stringify(terr), '· vượt sông:', Object.keys(W.river).length);
  if (process.argv.includes('--adj')) P.forEach((q, i) => console.log(q.id.padEnd(11), W.area[i], W.terr[i], [...adj[i]].map(j => P[j].id).join(',')));
})().catch(e => { console.error(e); process.exit(1); });
