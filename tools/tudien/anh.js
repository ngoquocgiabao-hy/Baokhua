/* Ảnh cho từ điển, dựng từ chính trang thật: v4/og-tu-dien.jpg (1200×630, gửi link) và v4/home/tu-dien-card.webp (264×264, trang chủ).
   node tools/tudien/anh.js   (máy chủ tĩnh cổng 8765) */
'use strict';
const { chromium } = require('playwright'), path = require('path'), { execFileSync } = require('child_process'), V = path.join(__dirname, '../../v4');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 390, height: 760 }, deviceScaleFactor: 2 }); await p.goto('http://127.0.0.1:8765/hotel/tu-dien.html#tu=朋友'); await p.waitForSelector('#tViet'); await p.evaluate(() => { document.activeElement.blur(); document.querySelector('#tam').style.background = '#17325c'; }); await p.waitForTimeout(500);
  const du = (await p.screenshot({ type: 'png' })).toString('base64'), q = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await q.setContent(`<style>*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;overflow:hidden;background:#17325c;color:#fff;font-family:Inter,"Be Vietnam Pro",system-ui,sans-serif;position:relative}
    .c{position:absolute;left:62px;top:0;bottom:0;width:640px;display:flex;flex-direction:column;justify-content:center}h1{font-size:84px;line-height:1.05;font-weight:900;letter-spacing:-2px}.z{font:700 40px/1.2 "Noto Sans SC","Noto Sans CJK SC",sans-serif;color:#FFD91F;margin-top:20px}.z i{font:600 27px Inter,system-ui;color:#bcd6f5}.d{font-size:30px;line-height:1.38;font-weight:600;margin-top:24px;max-width:560px}.w{position:absolute;left:62px;bottom:34px;font-size:25px;font-weight:800;color:#FFD91F}
    .m{position:absolute;right:62px;top:46px;width:392px;height:700px;border-radius:44px;border:9px solid #0c1c38;overflow:hidden;box-shadow:0 30px 60px rgba(0,0,0,.4)}.m img{width:374px;display:block}</style>
    <div class="c"><h1>1.000 từ<br>HSK 3.0</h1><div class="z" lang="zh-CN">词典 <i>cídiǎn, từ điển cho người Việt</i></div><div class="d">Gõ tiếng Việt, pinyin hay chữ Hán đều ra. Nghe, viết, rồi nói thử.</div></div><div class="m"><img src="data:image/png;base64,${du}"></div><div class="w">baokhua.com</div>`);
  await q.evaluate(() => Promise.all([document.fonts.ready, document.querySelector('img').decode()])); await q.screenshot({ path: path.join(V, 'og-tu-dien.jpg'), type: 'jpeg', quality: 86 });
  await p.setViewportSize({ width: 390, height: 844 }); const o = await p.locator('#tamN .o').boundingBox(), t = '/tmp/tudien-card.png', cx = o.x + o.width / 2; await p.screenshot({ path: t, clip: { x: cx - 112, y: o.y - 36, width: 224, height: 224 } });
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', t, '-vf', 'scale=264:264:flags=lanczos', '-quality', '86', path.join(V, 'home/tu-dien-card.webp')]); await b.close();
})();
