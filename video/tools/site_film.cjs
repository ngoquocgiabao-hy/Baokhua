// Quay màn hình baokhua.com trên khung điện thoại (390×844 × 2,5) bằng cách cuộn từng khung → phim mượt 30 khung/giây cho video marketing.
//   node tools/site_film.cjs <thư mục ra> [đường dẫn trang=index.html]     (máy chủ tĩnh ở gốc repo: http://127.0.0.1:8765)
// Ra: site-scroll.mp4 (cuộn qua các mục, mốc từng mục in ra màn hình) + ảnh tĩnh từng mục site-<mục>.png
'use strict';
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const OUT = path.resolve(process.argv[2] || 'out/site'), PAGE = process.argv[3] || 'index.html';
const BASE = 'http://127.0.0.1:8765/', FPS = 30;
const STOPS = ['hero', 'pho-3d', 'game', 'hsk', 'khai-giang'];
fs.mkdirSync(OUT, { recursive: true });
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2.5, isMobile: true, hasTouch: true });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto(BASE + PAGE, { waitUntil: 'load' }); await p.waitForTimeout(3000);
  const ys = await p.evaluate(ids => ids.map(id => { const e = document.getElementById(id); return e ? Math.max(0, Math.round(e.getBoundingClientRect().top + scrollY - 70)) : null; }), STOPS);
  const plan = []; let y = 0, t = 0, marks = {};
  const hold = s => { for (let i = 0; i < Math.round(s * FPS); i++) plan.push(y); t += s; };
  const go = (to, s) => { const y0 = y, n = Math.round(s * FPS); for (let i = 1; i <= n; i++) plan.push(Math.round(y0 + (to - y0) * ease(i / n))); y = to; t += s; };
  marks.hero = 0; hold(1.4);
  STOPS.slice(1).forEach((id, k) => { const to = ys[k + 1]; if (to == null) return; go(to, 1.3); marks[id] = +t.toFixed(2); hold(1.4); });
  const dir = path.join(OUT, 'f'); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir);
  for (let i = 0; i < plan.length; i++) {
    await p.evaluate(v => window.scrollTo(0, v), plan[i]);
    await p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
    await p.screenshot({ path: path.join(dir, `f${String(i).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 92 });
  }
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-framerate', String(FPS), '-i', path.join(dir, 'f%04d.jpg'), '-vf', 'scale=976:2112:flags=lanczos,format=yuv420p', '-c:v', 'libx264', '-crf', '16', '-preset', 'fast', '-g', '15', path.join(OUT, 'site-scroll.mp4')]);
  fs.rmSync(dir, { recursive: true, force: true });
  for (let k = 0; k < STOPS.length; k++) { if (ys[k] == null) continue; await p.evaluate(v => window.scrollTo(0, v), ys[k]); await p.waitForTimeout(700); await p.screenshot({ path: path.join(OUT, `site-${STOPS[k]}.png`) }); }
  fs.writeFileSync(path.join(OUT, 'site-marks.json'), JSON.stringify(marks));
  console.log(JSON.stringify({ out: OUT, frames: plan.length, marks, errs }));
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
