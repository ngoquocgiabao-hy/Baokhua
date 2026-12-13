// quay dàn nhân vật trong phố 3D thành chuỗi khung JPG (rồi ghép bằng ffmpeg)
// node tools/cast/render.js <thư mục ra> [fps=30] [rộng=1080] [cao=1920] [chỉ các giây: "0,5.5,11"]
// cần máy chủ tĩnh ở gốc repo cổng 8766 (npx http-server -p 8766)
// CAST_PAGE=lobby.html để quay cảnh sảnh; CAST_CUES=<tệp cues.json> nạp mốc giờ bài hát (tools/cast/mv_lobby.py tạo)
const { chromium } = require('playwright');
const [out, fps, w, h, only] = [process.argv[2], +process.argv[3] || 30, +process.argv[4] || 1080, +process.argv[5] || 1920, process.argv[6]];
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://localhost:8766/tools/cast/' + (process.env.CAST_PAGE || 'world.html')); await p.waitForFunction(() => window.__ready, null, { timeout: 120000 });
  if (process.env.CAST_CUES) await p.evaluate(c => window.setCues(c), JSON.parse(require('fs').readFileSync(process.env.CAST_CUES, 'utf8')));
  const DUR = await p.evaluate(() => window.DUR);
  const times = only ? only.split(',').map(Number) : null;
  const N = times ? times.length : Math.round(DUR * fps);
  for (let f = 0; f < N; f++) {
    const t = times ? times[f] : f / fps;
    await p.evaluate(t => window.frameAt(t), t);
    await p.screenshot({ path: `${out}/f${String(f).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 90 });
    if (f % 60 === 0) console.log('khung', f, '/', N, errs.length ? errs.slice(0, 3) : '');
  }
  console.log('xong', N, 'khung', errs.length ? errs.slice(0, 5) : 'không lỗi');
  await b.close();
})();
