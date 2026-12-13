// quay trang MV (tools/cast/mv2.html) thành chuỗi khung JPG, chia được nhiều tiến trình song song
// node tools/cast/render2.js <thư mục ra> <fps> <rộng> <cao> <khung đầu> <khung cuối (không gồm)> [cues.json] [giây chạy đà]
//   – mỗi tiến trình chạy đà vài giây trước khung đầu (không chụp) để người, pháo hoa, giấy màu vào đúng chỗ;
//     tools/cast/mv2.py chia các đoạn đúng chỗ cắt cảnh nên chỗ nối không lộ.
//   – "only" thay cho khung đầu: node render2.js out 30 720 1280 only 3.2,10.5 [cues.json] → chụp đúng các giây đó.
// Cần máy chủ tĩnh ở gốc repo cổng 8766 (npx http-server -p 8766 -c-1).
const { chromium } = require('playwright');
const fs = require('fs');
const [out, fps, w, h, a, b, cuesPath, preArg] = process.argv.slice(2);
const FPS = +fps || 30, PRE = preArg != null ? +preArg : 2.5;
(async () => {
  const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await br.newPage({ viewport: { width: +w || 720, height: +h || 1280 }, deviceScaleFactor: 1 });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://localhost:8766/tools/cast/' + (process.env.CAST_PAGE || 'mv2.html')); await p.waitForFunction(() => window.__ready, null, { timeout: 180000 });
  if (cuesPath) await p.evaluate(c => window.setCues(c), JSON.parse(fs.readFileSync(cuesPath, 'utf8')));
  const DUR = await p.evaluate(() => window.DUR), N = Math.round(DUR * FPS);
  let frames;
  if (a === 'only') frames = b.split(',').map(Number).map(t => ({ t, name: 't' + t.toFixed(2) }));
  else { const f0 = Math.max(0, +a || 0), f1 = Math.min(N, b != null ? +b : N); frames = []; for (let f = f0; f < f1; f++) frames.push({ t: f / FPS, name: 'f' + String(f).padStart(5, '0') }); }
  fs.mkdirSync(out, { recursive: true });
  let last = -1;
  for (const fr of frames) {
    // chạy đà: từ (giây cần − PRE) hoặc nối tiếp khung trước
    const start = last >= 0 && fr.t - last < .2 ? last + 1 / FPS : Math.max(0, fr.t - PRE);
    for (let t = start; t < fr.t - 1e-6; t += 1 / FPS) await p.evaluate(t => window.frameAt(t, 1 / 30, true), t);
    await p.evaluate(t => window.frameAt(t), fr.t); last = fr.t;
    await p.screenshot({ path: `${out}/${fr.name}.jpg`, type: 'jpeg', quality: 92 });
  }
  const sfx = await p.evaluate(() => window.sfxAll ? window.sfxAll() : []);
  fs.writeFileSync(`${out}/sfx_${a}.json`, JSON.stringify(sfx));
  console.log('xong', frames.length, 'khung', errs.length ? errs.slice(0, 5) : 'không lỗi');
  await br.close();
})();
