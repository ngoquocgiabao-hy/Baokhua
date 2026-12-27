/* Kiểm trang chủ (index.html): không lỗi console, chỉ gọi máy chủ ngoài đã có (Google Fonts), không tràn ngang,
   thẻ Khu trò chơi Suối nóng 温泉电玩城 hiện và bấm vào mở đúng trang khu trò chơi, trang tự tải trước game khi rảnh.
   v5 (09/12): chip tài khoản ở thanh trên không đè nút, mục Đua top tuần 排行榜 (#dua-top) hiện bảng thật hoặc ô "còn trống"
   (không bịa tên), thẻ "Bạn là ai?"; khi máy chủ tài khoản (wrangler dev cổng 8787) chạy: tạo 1 học viên mới, gắn phiên,
   kiểm chip @biệt danh, "+N XP" khi điểm danh, dòng hạng của tôi.
   node tools/test/home.js <thư mục ảnh> <rộng> <cao>        (máy chủ tĩnh ở http://127.0.0.1:8765) */
'use strict';
const { chromium } = require('playwright');
const OUT = process.argv[2] || 'tools/test/out', W = +process.argv[3] || 390, H = +process.argv[4] || 844;
const OK_HOSTS = /^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com)\//;
const API = 'http://127.0.0.1:8787';
const rnd = () => Math.random().toString(36).slice(2, 8).replace(/\d/g, 'x');
const api = async (p, o = {}) => {
  const r = await fetch(API + p, { ...o, body: o.body && JSON.stringify(o.body), headers: { 'content-type': 'application/json', ...(o.headers || {}) } });
  return [r.status, await r.json().catch(() => null)];
};
(async () => {
  let live = false; try { const [, j] = await api('/api/suc-khoe'); live = !!(j && j.tk); } catch (e) {}
  const b = await chromium.launch(), res = { size: `${W}x${H}`, acc_api: live ? 'wrangler dev' : 'không chạy (giả "chưa có tài khoản")' };
  const errs = [], ext = [];
  const mk = async (opt = {}) => {
    const ctx = await b.newContext({ viewport: { width: W, height: H } });
    await ctx.addInitScript(s => { window.BK_ACC_API = 'http://127.0.0.1:8787'; if (s) try { localStorage.setItem('bk_acc_v1', s); } catch (e) {} }, opt.sess || '');
    if (!live || opt.noAcc) await ctx.route(API + '/**', r => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: '{"ok":true,"tk":0}' }));
    const p = await ctx.newPage(), got = new Set();
    p.on('console', m => { if (m.type() === 'error') errs.push((opt.tag || '') + m.text()); }); p.on('pageerror', e => errs.push((opt.tag || '') + 'PAGE ' + e.message));
    ctx.on('request', r => { const u = r.url(); got.add(u.replace('http://127.0.0.1:8765/', '')); if (!/^(http:\/\/127\.0\.0\.1|data:|blob:|about:)/.test(u) && !OK_HOSTS.test(u)) ext.push(u); });
    return { ctx, p, got };
  };
  // nút trên thanh trên: không đè nhau, không ra ngoài màn hình
  const navFit = p => p.evaluate(() => {
    const els = [...document.querySelectorAll('.nav .brand, .nav__act > *')].filter(e => e.getClientRects().length && getComputedStyle(e).display !== 'none');
    const r = els.map(e => e.getBoundingClientRect());
    for (let i = 0; i < r.length; i++) {
      if (r[i].left < -0.5 || r[i].right > innerWidth + .5) return 'ra ngoài: ' + els[i].className;
      for (let j = i + 1; j < r.length; j++) if (r[i].right > r[j].left + .5 && r[j].right > r[i].left + .5 && r[i].bottom > r[j].top && r[j].bottom > r[i].top) return 'đè: ' + els[i].className + ' / ' + els[j].className;
    }
    return 'ok';
  });
  // bảng đã vẽ xong (hết khung xương): trả số hàng thật + có ô "còn trống" không
  const board = async p => {
    await p.locator('#lb').scrollIntoViewIfNeeded();
    await p.waitForFunction(() => !document.querySelector('#lbRows').hasAttribute('aria-busy'), null, { timeout: 15000 });
    await p.waitForTimeout(live ? 6500 : 1200);          // thanh đua chạy theo ngày rồi mới dừng ở kết quả
    return p.evaluate(() => ({
      rows: [...document.querySelectorAll('#lbRows .lb__row:not(.lb__sk):not(.is-out)')].map(li => li.querySelector('.lb__who small').textContent.slice(1)),
      empty: !document.querySelector('#lbEmpty').hidden, me: document.querySelector('#lbMe').hidden ? '' : document.querySelector('#lbMe').textContent
    }));
  };

  /* 1) chưa đăng nhập */
  const A = await mk({ tag: '[khách] ' }), p = A.p;
  await p.goto('http://127.0.0.1:8765/'); await p.waitForTimeout(1500);
  res.chip_out = await p.evaluate(() => { const a = document.querySelector('#accChip'); return a.classList.contains('is-out') && a.getClientRects().length > 0 && /Đăng nhập/.test(a.textContent); });
  res.nav_out = await navFit(p);
  await p.screenshot({ path: `${OUT}/home-chip-out-${W}.png`, clip: { x: 0, y: 0, width: W, height: 96 } });
  for (let y = 0; y < 40; y++) { await p.mouse.wheel(0, H * .8); await p.waitForTimeout(120); }
  await p.waitForTimeout(4500);
  res.hscroll = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
  res.warm = ['hotel/lib/three.module.min.js', 'hotel/xiao.html', 'hotel/arcade.html'].every(u => A.got.has(u));
  const bo = await board(p);
  let real = [];
  if (live) { const [, t] = await api('/api/top?pham_vi=tuan'); real = ((t && t.ds) || []).map(x => x.handle); }
  res.board = bo.empty ? 'trống' : bo.rows.length + ' hàng';
  res.no_fake = bo.rows.every(h => real.includes(h)) && (bo.rows.length > 0 || bo.empty);
  if (live && real.length) res.no_fake = res.no_fake && bo.rows.join() === real.slice(0, 5).join();
  await p.locator('#lb').screenshot({ path: `${OUT}/home-lb-${bo.empty ? 'trong' : 'data'}-${W}.png` });
  await p.locator('.roles').scrollIntoViewIfNeeded(); await p.waitForTimeout(1800);
  res.roles = await p.evaluate(() => [...document.querySelectorAll('.rc')].map(a => a.getAttribute('href')).join(' '));
  res.roles_ok = res.roles === 'tai-khoan/#dang-ky/hv tai-khoan/#dang-ky/gv tai-khoan/#dang-ky/dn';
  await p.locator('.roles').screenshot({ path: `${OUT}/home-roles-${W}.png` });
  const cn = p.locator('a.xcard[href="hotel/noi.html"]'); await cn.scrollIntoViewIfNeeded(); await p.waitForTimeout(900); res.cardNoi = await cn.evaluate(e => { const i = e.querySelector('img'); return i.complete && i.naturalWidth === 264 && e.scrollWidth <= e.clientWidth; }); await cn.screenshot({ path: `${OUT}/home-xcard-noi-${W}.png` }); if (!res.cardNoi) errs.push('thẻ cảnh nói lỗi');
  const card = p.locator('a.xcard[href="hotel/arcade.html"]'); await card.scrollIntoViewIfNeeded(); await p.waitForTimeout(900);
  res.card = await card.isVisible(); await card.screenshot({ path: `${OUT}/home-xcard-${W}.png` });
  await card.click(); await p.waitForURL(/arcade\.html/, { timeout: 10000 }); await p.waitForFunction(() => window.__arcade && document.querySelector('.game.g-x'), null, { timeout: 15000 });
  res.xiao = true; await A.ctx.close();

  /* 2) máy chủ chưa có tài khoản → ô "Bảng tuần này còn trống", không có tên nào */
  const E = await mk({ tag: '[trống] ', noAcc: true });
  await E.p.goto('http://127.0.0.1:8765/#dua-top'); await E.p.waitForTimeout(1200);
  const be = await board(E.p);
  res.empty_state = be.empty && !be.rows.length;
  await E.p.locator('#lb').screenshot({ path: `${OUT}/home-lb-trong-${W}.png` });
  await E.ctx.close();

  /* 3) đã đăng nhập (chỉ khi máy chủ tài khoản chạy): tạo học viên mới, gắn phiên vào máy */
  if (live) {
    const handle = 'home' + rnd();
    const [s, j] = await api('/api/tk', { method: 'POST', body: { handle, ten: 'Thử trang chủ', pin: '482913', vai: 'hv', avatar: 4, du_16: true, dong_y: true } });
    if (s !== 201) { res.signup = s + ' ' + JSON.stringify(j); }
    else {
      const L = await mk({ tag: '[đã đăng nhập] ', sess: JSON.stringify({ token: j.token, tk: j.tk, luc: Date.now() }) }), q = L.p;
      await q.goto('http://127.0.0.1:8765/');
      res.xp_toast = await q.waitForSelector('.xpt.is-on', { timeout: 9000 }).then(async el => (await el.textContent()).replace(/\s+/g, ' ').trim()).catch(() => '');
      await q.waitForTimeout(500);
      res.chip_in = await q.evaluate(h => { const a = document.querySelector('#accChip'); return a.classList.contains('is-in') && a.title.includes('@' + h); }, handle);
      res.nav_in = await navFit(q);
      await q.screenshot({ path: `${OUT}/home-chip-in-${W}.png`, clip: { x: 0, y: 0, width: W, height: 150 } });
      res.menu_acc = await q.evaluate(h => document.querySelector('#mAcc').textContent.includes('@' + h), handle);
      if (await q.isVisible('#menuBtn')) {                 // máy tính không có nút menu
        await q.click('#menuBtn'); await q.waitForTimeout(700);
        await q.screenshot({ path: `${OUT}/home-menu-in-${W}.png` });
        await q.keyboard.press('Escape'); await q.waitForTimeout(500);
      }
      const bi = await board(q);
      res.board_in = bi.rows.length + ' hàng · ' + bi.me.slice(0, 80);
      res.me_line = /hạng #\d+/.test(bi.me) || bi.rows.includes(handle);
      await q.locator('#lb').screenshot({ path: `${OUT}/home-lb-dang-nhap-${W}.png` });
      res.hscroll_in = await q.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
      await L.ctx.close();
    }
  }
  res.errs = errs; res.ext = ext;
  res.ok = !res.hscroll && res.warm && res.card && res.xiao && res.chip_out && res.nav_out === 'ok' && res.no_fake && res.roles_ok && res.empty_state &&
    (!live || (res.chip_in && res.nav_in === 'ok' && !!res.xp_toast && res.menu_acc && res.me_line && !res.hscroll_in)) && !errs.length && !ext.length;
  console.log(JSON.stringify(res)); await b.close(); process.exit(res.ok ? 0 : 1);
})().catch(e => { console.error(e); process.exit(1); });
