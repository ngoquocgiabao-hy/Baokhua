/* Ca trực lễ tân (hotel/ca.html) và lối vào của người mới. Cần máy chủ tĩnh http://127.0.0.1:8765
   node tools/test/ca.js <thư mục ảnh> <rộng> <cao>
   1) người mới mở game Khách sạn → 1 nút → đứng quầy → xong ca 1 → về khách sạn đã mở cửa, có xu, có thẻ ôn, chỉ mua món đầu tiên
   2) chơi riêng ca.html: đưa sai, để khách bỏ đi, thua, ca hôm nay, thách bạn, khoá thẻ; xu về hộp thư. Đồng hồ ảo nên chạy nhanh. */
'use strict';
const { chromium } = require('playwright');
const OUT = process.argv[2] || 'tools/test/out', W = +process.argv[3] || 390, H = +process.argv[4] || 844, U = 'http://127.0.0.1:8765/hotel/';
(async () => {
  const b = await chromium.launch(), errs = [], ext = [], res = { size: `${W}x${H}` };
  const trang = async () => { const c = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true }), p = await c.newPage(); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); p.on('pageerror', e => errs.push('PAGE ' + e.message)); c.on('request', r => { if (!/^(http:\/\/127\.0\.0\.1|data:|blob:|about:)/.test(r.url())) ext.push(r.url()); }); return p; };
  const choi = async (f, tick, den, max = 400) => { for (let i = 0; i < max; i++) { await tick(500); const s = await f.evaluate(() => { __ca.dua(true); return __ca.G.chay; }); if (!s) return true; if (den && await den()) return true; } return false; };
  const A = (async () => {   // người mới qua game Khách sạn (đồng hồ thật)
    const p = await trang(); await p.goto(U); await p.waitForSelector('#onb:not([hidden]) #obGo', { timeout: 40000 }); await p.waitForTimeout(500); await p.screenshot({ path: `${OUT}/ca-chao-${W}.png` });
    await p.evaluate(() => document.getElementById('obGo').click()); await p.waitForFunction(() => { const w = document.getElementById('evtFrame').contentWindow; return w && w.__ca && w.__ca.G; }, null, { timeout: 15000 });
    const f = p.frames().find(x => /ca\.html/.test(x.url())); res.vaoNgay = await f.evaluate(() => __ca.G.c.id === 1 && __ca.G.chay);
    res.xong1 = await choi(f, ms => p.waitForTimeout(ms), null, 120); await f.waitForSelector('#veks', { timeout: 6000 }); await p.waitForTimeout(700); await p.screenshot({ path: `${OUT}/ca-xong-${W}.png` });
    await f.evaluate(() => document.getElementById('veks').click()); await p.waitForFunction(() => document.getElementById('ov').classList.contains('on'), null, { timeout: 9000 }); await p.waitForTimeout(500);
    res.moCua = await p.evaluate(() => __hotel.hotelOpen() && __hotel.S.lv === 0 && __hotel.S.coins >= 60 && Object.keys(__hotel.S.cards).length >= 4); await p.screenshot({ path: `${OUT}/ca-mocua-${W}.png` });
    await p.evaluate(() => document.getElementById('ovBtn').click()); await p.waitForTimeout(900); res.chiMua = await p.evaluate(() => __hotel.Tut.step === 'buy'); await p.screenshot({ path: `${OUT}/ca-mua-${W}.png` });
    await p.evaluate(() => { __hotel.Tut.end(true); document.getElementById('drClose').click(); }); await p.waitForTimeout(600);
    res.chip = await p.evaluate(() => { const c = document.getElementById('caChip').getBoundingClientRect(), d = document.querySelector('.dock').getBoundingClientRect(); return c.width > 0 && c.bottom <= d.top + 14 && /Ca 2/.test(document.getElementById('caTxt').textContent); }); await p.screenshot({ path: `${OUT}/ca-chip-${W}.png` });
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
  res.ok = ['vaoNgay', 'xong1', 'moCua', 'chiMua', 'chip', 'sai', 'thua', 'xong2', 'hop', 'ngay', 'khoa', 'tran', 'thach'].every(k => res[k] === true) && res.sao === 3 && res.duCa === 10 && !errs.length && !ext.length;
  console.log(JSON.stringify(res)); await b.close(); process.exit(res.ok ? 0 : 1);
})().catch(e => { console.error(e); process.exit(1); });
