/* Xuất Quản lý Vương thành 1 tấm ghép hotel/noi/sep.webp: 3 hàng (thường, nóng, vui) × 5 cột (miệng đóng, hé, mở, tròn, nhắm mắt).
   python3 -m http.server 8765 --bind 127.0.0.1 &   rồi   node tools/noi/sep.js   (cần Python có Pillow; đặt PY=… nếu không phải python3) */
'use strict';
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const TMP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'sep-')), ROOT = path.resolve(__dirname, '../..');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 330, height: 360 } });
  p.on('pageerror', e => { console.error(String(e)); process.exitCode = 1; });
  await p.goto('http://127.0.0.1:8765/tools/noi/sep.html'); await p.waitForFunction('window.__ready', null, { timeout: 60000 });
  for (const [r, m] of ['thuong', 'nong', 'vui'].entries()) for (let c = 0; c < 5; c++) fs.writeFileSync(path.join(TMP, `${r}_${c}.png`), Buffer.from((await p.evaluate(a => ve(a[0], a[1], a[2]), [m, c === 4 ? 0 : c, c === 4])).split(',')[1], 'base64'));
  await b.close(); fs.mkdirSync(path.join(ROOT, 'hotel/noi'), { recursive: true });
  execFileSync(process.env.PY || 'python3', ['-c', `
import sys
from PIL import Image
t,o=sys.argv[1:]; a=Image.open(f'{t}/0_0.png'); w,h=a.size; S=Image.new('RGBA',(w*5,h*3))
for r in range(3):
    for c in range(5): S.paste(Image.open(f'{t}/{r}_{c}.png'),(c*w,r*h))
S.save(o,quality=84,method=6,alpha_quality=90); print(S.size)`, TMP, path.join(ROOT, 'hotel/noi/sep.webp')], { stdio: 'inherit' });
  console.log(fs.statSync(path.join(ROOT, 'hotel/noi/sep.webp')).size);
})();
