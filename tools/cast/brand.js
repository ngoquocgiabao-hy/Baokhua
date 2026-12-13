/* Xuất ảnh kênh (bìa YouTube, bìa fanpage, ảnh đại diện) từ tools/cast/brand.html.
   Cần máy chủ tĩnh ở gốc repo (npx http-server -p 8765 -c-1 -s .) và phông trong tools/cast/fonts (xem README).
   node tools/cast/brand.js <thư mục ra> [abao|na]  →  YOUTUBE_BIA_2560x1440.jpg, FACEBOOK_BIA_1640x624.jpg,
   DAI_DIEN_<NHAN_VAT>_800.jpg, DAI_DIEN_CON_DAU_800.jpg  (đặt BASE=... nếu máy chủ ở cổng khác) */
'use strict';
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = process.argv[2] || 'tools/test/out', WHO = process.argv[3] || 'abao';
const BASE = process.env.BASE || 'http://127.0.0.1:8765';
const JOBS = [['yt', 'YOUTUBE_BIA_2560x1440'], ['fb', 'FACEBOOK_BIA_1640x624'], ['av', 'DAI_DIEN_' + (WHO === 'na' ? 'NA' : 'A_BAO') + '_800'], ['avseal', 'DAI_DIEN_CON_DAU_800']];
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const errs = [];
  for (const [k, name] of JOBS) {
    const p = await b.newPage({ viewport: { width: 2600, height: 1500 } });
    p.on('console', m => m.type() === 'error' && errs.push(k + ': ' + m.text())); p.on('pageerror', e => errs.push(k + ': ' + e.message));
    await p.goto(`${BASE}/tools/cast/brand.html?k=${k}&who=${WHO}`);
    await p.waitForFunction(() => window.__ready, null, { timeout: 60000 });
    const file = path.join(OUT, name + '.jpg');
    await (await p.$('#art')).screenshot({ path: file, type: 'jpeg', quality: 92 });
    console.log(file, fs.statSync(file).size);
    await p.close();
  }
  await b.close();
  if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
})();
