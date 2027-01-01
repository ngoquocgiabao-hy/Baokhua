/* Ca trực lễ tân (hotel/ca.html). Cần máy chủ tĩnh http://127.0.0.1:8765
   node tools/test/ca.js <thư mục ảnh> <rộng> <cao>
   1) người đang chơi mở ca trực từ menu 📍 của game Khách sạn → xong ca 2 → về khách sạn, thêm xu, nút phim vẫn ở đúng chỗ (người mới: phim.js)
   2) chơi riêng ca.html: đưa sai, để khách bỏ đi, thua, ca hôm nay, thách bạn, khoá thẻ; xu về hộp thư. Đồng hồ ảo nên chạy nhanh. */
'use strict';
const { chromium } = require('playwright');
const OUT = process.argv[2] || 'tools/test/out', W = +process.argv[3] || 390, H = +process.argv[4] || 844, U = 'http://127.0.0.1:8765/hotel/';
(async () => {
  const b = await chromium.launch(), errs = [], ext = [], res = { size: `${W}x${H}` };
  const trang = async () => { const c = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true }), p = await c.newPage(); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); p.on('pageerror', e => errs.push('PAGE ' + e.message)); c.on('request', r => { if (!/^(http:\/\/127\.0\.0\.1|data:|blob:|about:)/.test(r.url())) ext.push(r.url()); }); return p; };
  const choi = async (f, tick, den, max = 400) => { for (let i = 0; i < max; i++) { await tick(500); const s = await f.evaluate(() => { __ca.dua(true); return __ca.G.chay; }); if (!s) return true; if (den && await den()) return true; } return false; };
  const A = (async () => {   // mở ca trực từ menu 📍 của game Khách sạn (đồng hồ thật); người mới đi qua phim, xem phim.js
    const p = await trang(); await p.goto('http://127.0.0.1:8765/404.html'); await p.evaluate(() => localStorage.setItem('bk_hotel_v3', JSON.stringify({ lv: 1, tut: 'done', intro: true, coins: 100, pts: 60, star: 2, served: 5, answered: 5, correct: 5, cardV: 1, muted: true, caDat: 1, phim: { xong: { 1: 1 }, thu: { 1: 1 }, t: 0, b: 0 } })));
    await p.goto(U); await p.waitForFunction(() => window.__hotel && document.getElementById('boot') && document.getElementById('boot').classList.contains('done') || !document.getElementById('boot'), null, { timeout: 40000 }); await p.waitForTimeout(900); await p.evaluate(() => { document.querySelectorAll('.ov.on').forEach(o => o.classList.remove('on')); document.getElementById('placeBtn').click(); }); await p.waitForTimeout(300); await p.screenshot({ path: `${OUT}/ca-menu-${W}.png` });
    await p.evaluate(() => document.getElementById('pmCa').click()); await p.waitForFunction(() => { const w = document.getElementById('evtFrame').contentWindow; return w && w.__ca; }, null, { timeout: 15000 }); const f = p.frames().find(x => /ca\.html/.test(x.url())), xu = await p.evaluate(() => __hotel.S.coins); res.vaoCa = true;
    await f.evaluate(() => __ca.vao(2)); res.xong1 = await choi(f, ms => p.waitForTimeout(ms), null, 120); await f.waitForSelector('#veks', { timeout: 6000 }); await p.waitForTimeout(700); await p.screenshot({ path: `${OUT}/ca-xong-${W}.png` });
    await f.evaluate(() => document.getElementById('veks').click()); await p.waitForTimeout(1200); res.themXu = await p.evaluate(xu => document.getElementById('evt').hidden && __hotel.S.coins > xu, xu);
    await p.evaluate(() => document.querySelectorAll('.ov.on').forEach(o => o.classList.remove('on'))); res.chip = await p.evaluate(() => { const c = document.getElementById('caChip').getBoundingClientRect(), d = document.querySelector('.dock').getBoundingClientRect(); return c.width > 0 && c.bottom <= d.top + 14 && ((__hotel.Phim.CHIEU > 1 ? /Tập 2/ : /Ca trực hôm nay/).test(document.getElementById('caTit').textContent) || document.getElementById('caChip').classList.contains('ba')); }); await p.screenshot({ path: `${OUT}/ca-chip-${W}.png` });
  })();
  const B = (async () => {   // chơi riêng (đồng hồ ảo)
    const p = await trang(); await p.addInitScript(require('./ca-dongho.js')); const tick = ms => p.evaluate(ms => __tick(ms), ms); await p.goto(U + 'ca.html'); await tick(2500);
    res.sai = await p.evaluate(() => { __ca.vao(2); return true; }); await tick(2500); const w0 = await p.evaluate(() => { __ca.dua(false); return [__ca.G.sai, __ca.G.ks[0].ho]; }); res.sai = w0[0] === 1 && w0[1] === 0;
    await tick(60000); res.thua = await p.evaluate(() => __ca.G.bo === 3 && !!document.getElementById('lai2'));
    await p.evaluate(() => { __ca.vao(2); }); res.xong2 = await choi(p, tick); await tick(1500); res.sao = await p.evaluate(() => __ca.SV.best[2].sao);
    res.hop = await p.evaluate(() => { const x = JSON.parse(localStorage.getItem('bk_xiao_inbox')); return x && x.coins > 0 && x.learn.length > 5; });
    let du = 0; for (let i = 3; i <= 12; i++) { await p.evaluate(i => __ca.vao(i), i); if (await choi(p, tick)) { await tick(900); du += await p.evaluate(i => __ca.SV.best[i] ? 1 : 0, i); } } res.duCa = du;
    await p.evaluate(() => __ca.vao(0)); await choi(p, tick, () => p.evaluate(() => __ca.G.xong >= 12)); await tick(90000); res.ngay = await p.evaluate(() => __ca.SV.ngay.diem > 1000 && !!document.getElementById('khoe'));
    await p.evaluate(() => __ca.danhSach()); await p.evaluate(() => document.querySelector('[data-c="8"]').click()); res.khoa = await p.evaluate(() => /membership/.test(document.querySelector('#phu a.nut').href));
    res.tran = await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth); await p.goto(U + 'ca.html?dau=900'); await tick(600); res.thach = await p.evaluate(() => /900/.test(document.getElementById('phu').textContent) && !!document.getElementById('nhan'));
  })();
  await Promise.all([A, B]); res.errs = errs; res.ext = ext;
  res.ok = ['vaoCa', 'xong1', 'themXu', 'chip', 'sai', 'thua', 'xong2', 'hop', 'ngay', 'khoa', 'tran', 'thach'].every(k => res[k] === true) && res.sao === 3 && res.duCa === 10 && !errs.length && !ext.length;
  console.log(JSON.stringify(res)); await b.close(); process.exit(res.ok ? 0 : 1);
})().catch(e => { console.error(e); process.exit(1); });
