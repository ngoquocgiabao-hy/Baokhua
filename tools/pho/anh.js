/* Ảnh "cả thành phố" dựng từ chính game (hotel/#pho) cho trang chủ và màn hết tập.
   node tools/pho/anh.js [thư mục nháp]   (cần máy chủ tĩnh ở gốc repo, cổng 8765)
   → v4/home/pho-doc.webp (1080×1260, điện thoại) · v4/home/pho-ngang.webp (1600×900, máy tính) · hotel/phim/pho.webp (720×400, màn hết tập)
   In vị trí các biển theo phần trăm: dán vào mục #pho của index.html (--x, --y dọc · --a, --b ngang). */
const { chromium } = require('playwright'), { execFileSync } = require('child_process'), path = require('path'), R = path.join(__dirname, '../..'), RA = process.argv[2] || '/tmp';
const KHUNG = [['doc', 540, 630, 'v4/home/pho-doc.webp', 1080, { x: -1, z: -4, S: 39.5 }], ['ngang', 800, 450, 'v4/home/pho-ngang.webp', 1600, { x: 0, z: -5, S: 28.5 }], ['tap', 720, 400, 'hotel/phim/pho.webp', 720, { x: 3, z: 0, S: 23 }]];
(async () => {
  const b = await chromium.launch(); await Promise.all(KHUNG.map(async ([n, w, h, ra, rong, v]) => {
    const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2 })).newPage(); p.setDefaultTimeout(60000);
    await p.addInitScript(() => { localStorage.setItem('bk_hotel_v3', JSON.stringify({ lv: 1, tut: 'done', intro: true, coins: 100, pts: 60, star: 2, served: 3, answered: 3, correct: 3, cardV: 1, muted: true, ca: 1, caMo: 1, caDat: 1, phoMo: 1, cards: {}, own: {}, furn: {}, story: { done: {} } })); });
    await p.goto(process.env.GOC || 'http://127.0.0.1:8765/hotel/#pho'); await p.waitForFunction(() => window.__hotel && __hotel.Scene.W);
    await p.evaluate(v => { __hotel.setHour(9.5); __hotel.Scene.setLow(false); __hotel.Scene.W.flyTo(Object.assign({ d: .2 }, v)); }, v); await p.waitForTimeout(3500);
    const g = await p.evaluate(() => [...document.querySelectorAll('.w-cua')].map(e => [e.dataset.cua, +(parseFloat(e.style.left) / innerWidth * 100).toFixed(1), +(parseFloat(e.style.top) / innerHeight * 100).toFixed(1)]));
    await p.addStyleTag({ content: 'body *{visibility:hidden!important}#scene{visibility:visible!important}' }); await p.waitForTimeout(200);
    const t = path.join(RA, `pho-${n}.png`); await p.screenshot({ path: t }); execFileSync('python3', ['-c', 'import sys\nfrom PIL import Image\ni=Image.open(sys.argv[1]).convert("RGB");w=int(sys.argv[3]);i=i.resize((w,round(i.height*w/i.width)),Image.LANCZOS) if w!=i.width else i;i.save(sys.argv[2],quality=80,method=6)', t, path.join(R, ra), rong]);
    console.log(n, JSON.stringify(g));
  })); await b.close();
})();
