/* Kiểm trang Gói học (membership.html) và mục #goi-hoc của trang chủ theo bảng giá ở máy chủ:
   đúng 4 gói 99.000đ · 299.000đ · trọn đời 990.000đ · lớp 8 buổi 1.600.000đ, không còn gói đã bỏ, không chữ cấm, không tràn ngang,
   luồng "trả tiền là nhận mã": chọn gói → tạo đơn → (giả lập Bảo bấm "Đã nhận tiền") → mã thẻ hiện trên trang.
   Cần: máy chủ tĩnh http://127.0.0.1:8765 và wrangler dev cổng 8787 chạy với --var ADMIN_KEY:thu-nghiem-cuc-bo-khong-dung-that-1234
   node tools/test/goi-hoc.js <thư mục ảnh> <rộng> <cao> */
'use strict';
const { chromium } = require('playwright');
const OUT = process.argv[2] || 'tools/test/out', W = +process.argv[3] || 390, H = +process.argv[4] || 844;
const API = 'http://127.0.0.1:8787', ADM = { 'x-admin-key': 'thu-nghiem-cuc-bo-khong-dung-that-1234' };
const CAM = /miễn phí|không mất phí|không mất tiền|hoàn tiền|S-VIP|đếm ngược|khai giảng|Đồng hành|Chuyên sâu|1\.500\.000|3\.550\.000|1,5 ?tr|3,55 ?tr/i;
const visibleText = p => p.evaluate(() => document.body.innerText);
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true }), p = await ctx.newPage();
  // Trang chủ có chip tài khoản (acc.js): trỏ về máy chủ cục bộ để không gọi máy chủ thật khi thử.
  await ctx.addInitScript(a => { try { localStorage.setItem('bk_acc_api', a); } catch (e) {} }, API);
  const errs = [], res = { size: `${W}x${H}` };
  p.on('console', m => { if (m.type() === 'error' && !/qr-chuyen-khoan/.test(m.text())) errs.push(m.text()); }); p.on('pageerror', e => errs.push('PAGE ' + e.message));
  p.on('requestfailed', r => { if (!/qr-chuyen-khoan|fonts\.g/.test(r.url())) errs.push('REQ ' + r.url()); });
  // 1) Trang chủ: mục gói học
  await p.goto('http://127.0.0.1:8765/#goi-hoc'); await p.waitForTimeout(1200);
  const home = await p.evaluate(() => [...document.querySelectorAll('#goi-hoc .price')].map(a => [a.querySelector('.price__name').textContent, a.querySelector('.price__num').textContent]));
  res.home = home.map(x => x.join(' '));
  const homeTxt = await visibleText(p), homeHtml = await p.content();
  res.homeCam = (homeTxt.match(CAM) || homeHtml.replace(/<style[\s\S]*?<\/style>|<!--[\s\S]*?-->/g, '').match(/Đồng hành|Chuyên sâu|1\.500\.000|3\.550\.000/) || [null])[0];
  await p.locator('#goi-hoc').scrollIntoViewIfNeeded(); await p.waitForTimeout(1500);
  await p.locator('#goi-hoc').screenshot({ path: `${OUT}/goi-hoc-home-${W}.png` });
  res.homeHscroll = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
  // 2) Trang Gói học
  await p.goto(`http://127.0.0.1:8765/membership.html?may_chu=${encodeURIComponent(API)}`); await p.waitForTimeout(1200);
  res.tiers = await p.$$eval('.tier', a => a.map(t => t.querySelector('.tier__name').textContent + ' ' + t.querySelector('.tier__price').textContent));
  res.memCam = ((await visibleText(p)).match(CAM) || [null])[0];
  res.hscroll = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
  await p.screenshot({ path: `${OUT}/goi-hoc-${W}.png`, fullPage: true });
  // 3) Lớp 8 buổi: phải nhập liên hệ → tạo đơn → giả lập xác nhận → mã BK3M hiện trên trang
  await p.click('[data-goi="lop8"]'); await p.waitForSelector('#co input');
  await p.click('#co .btn--main'); res.lienHeBatBuoc = /Zalo hoặc số điện thoại/.test(await p.textContent('#co'));
  await p.fill('#co input', 'Zalo Lan thử'); await p.click('#co .btn--main');
  await p.waitForSelector('#co .co__big'); const ma = (await p.textContent('#co .co__big')).trim();
  res.lopDon = ma; res.lopTien = /1\.600\.000đ/.test(await p.textContent('#co'));
  const r = await fetch(`${API}/api/quan-tri/don/${ma}/xac-nhan`, { method: 'POST', headers: ADM }).then(x => x.json());
  res.xacNhan = r.ket_qua;
  await p.waitForSelector('.co__done', { timeout: 15000 });
  const done = await p.textContent('.co__done'); res.lopMa = (done.match(/BK3M-[A-Z0-9]{4}-[A-Z0-9]{4}/) || [''])[0]; res.lopXepLop = /đủ 3 người/.test(done);
  await p.locator('.co__done').screenshot({ path: `${OUT}/goi-hoc-done-${W}.png` });
  res.hscrollCo = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
  // 4) Thẻ 1 năm: bấm 1 lần là có đơn 299.000đ (không cần liên hệ)
  await p.click('[data-goi="the1y"]'); await p.waitForFunction(() => /299\.000đ/.test(document.getElementById('co').textContent) && !document.querySelector('#co .co__done'), null, { timeout: 8000 });
  res.the1y = true;
  // 5) Thẻ trọn đời: đơn 990.000đ → xác nhận → mã BKTD
  await p.click('[data-goi="trondoi"]'); await p.waitForFunction(() => /990\.000đ/.test(document.getElementById('co').textContent) && document.querySelector('#co .co__big'), null, { timeout: 8000 });
  const mtd = (await p.textContent('#co .co__big')).trim();
  res.tdXacNhan = (await fetch(`${API}/api/quan-tri/don/${mtd}/xac-nhan`, { method: 'POST', headers: ADM }).then(x => x.json())).ket_qua;
  await p.waitForSelector('.co__done', { timeout: 15000 }); res.tdMa = /BKTD-[A-Z0-9]{4}-[A-Z0-9]{4}/.test(await p.textContent('.co__done'));
  res.errs = errs;
  res.ok = home.length === 4 && /99\.000/.test(res.home[0]) && /299\.000/.test(res.home[1]) && /trọn đời.*990\.000/.test(res.home[2]) && /Lớp 8 buổi.*1\.600\.000/.test(res.home[3]) && !res.homeCam && !res.homeHscroll
    && res.tiers.length === 4 && /trọn đời.*990\.000/.test(res.tiers[2]) && /Lớp 8 buổi.*1\.600\.000/.test(res.tiers[3]) && !res.memCam && !res.hscroll && !res.hscrollCo
    && res.lienHeBatBuoc && /^BK[A-HJ-NP-Z2-9]{6}$/.test(ma) && res.lopTien && res.xacNhan === 'da_cap_ma' && res.lopMa && res.lopXepLop && res.the1y && res.tdXacNhan === 'da_cap_ma' && res.tdMa && !errs.length;
  console.log(JSON.stringify(res)); await b.close(); process.exit(res.ok ? 0 : 1);
})().catch(e => { console.error(e); process.exit(1); });
