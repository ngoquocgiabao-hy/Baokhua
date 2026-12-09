/* Kiểm trang Bảng đua top 排行榜 (top/index.html).
   node tools/test/top.js <thư mục ảnh> <rộng> <cao>
   Cần: máy chủ tĩnh http://127.0.0.1:8765 + `wrangler dev` (tools/lop-server, cổng 8787,
        --var ADMIN_KEY:thu-nghiem-cuc-bo-khong-dung-that-1234 --var DK_MOI_GIO:200). Bảng tuần dùng chung với bài kiểm khác: không giả định bảng trống.
   Chuẩn bị qua API: 1 giáo viên (mã mời) tạo lớp, 4 học viên vào lớp, cộng XP tự học khác nhau.
   A. Chưa đăng nhập: bục top 3, danh sách, dòng tin, bình luận live, phát lại cuộc đua (chạy hết), vua tuần trước/cách kiếm XP, thanh mời tạo tài khoản.
   B. Tab Tất cả, Các nhóm (thấy lớp thử), Lớp/nhóm của tôi khi chưa đăng nhập (mời đăng nhập).
   C. Đăng nhập học viên B → bảng lớp #nhom/MA: đúng thứ tự, thanh "tôi" #2 "còn X XP để vượt @A".
   D. Học viên D được cộng XP → làm mới: D vượt lên #1 (▲, dòng tin "@D vừa vượt @A lên #1", hàng chạy FLIP).
   E. Thẻ khoe hạng 1080×1920 PNG. F. Bảng tuần trống (giả lập phản hồi) → lời mời, không có người giả.
   G. Máy chủ chưa cập nhật → báo "đang cập nhật", không lỗi console.
   Mỗi màn: 0 lỗi console, 0 gọi ra ngoài (trừ Google Fonts), không tràn ngang, chữ Việt không dùng phông Trung, chữ Hán có lang="zh-CN". */
'use strict';
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = process.argv[2] || 'tools/test/out', W = +process.argv[3] || 390, H = +process.argv[4] || 844;
const SITE = 'http://127.0.0.1:8765', PAGE = SITE + '/top/', API = 'http://127.0.0.1:8787';
const AK = { 'x-admin-key': 'thu-nghiem-cuc-bo-khong-dung-that-1234' };
const OK_HOSTS = /^(http:\/\/127\.0\.0\.1[:/]|data:|blob:|about:|https:\/\/fonts\.(googleapis|gstatic)\.com\/)/;
const rnd = () => Array.from({ length: 6 }, () => 'abcdefghijkmnpqrstuvwxyz'[Math.floor(Math.random() * 24)]).join('');
async function api(p, o = {}) {
  const r = await fetch(API + p, { method: o.method || 'GET', headers: { 'content-type': 'application/json', ...(o.headers || {}) }, body: o.body && JSON.stringify(o.body) });
  return [r.status, await r.json().catch(() => null)];
}
const tk = t => ({ Authorization: 'Bearer ' + t });
const audit = p => p.evaluate(() => {
  const bad = [], VI = /[ăâđêôơưàảãáạằẳẵắặầẩẫấậèẻẽéẹềểễếệìỉĩíịòỏõóọồổỗốộờởỡớợùủũúụừửữứựỳỷỹýỵ]/i, HAN = /[㐀-鿿]/;
  const CJK = /Noto Serif SC|Songti|SimSun|PingFang|Hiragino|Noto Sans (CJK|SC)|Source Han|YaHei/i;
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    const t = n.nodeValue, e = n.parentElement; if (!t.trim() || !e || e.closest('script,style,[hidden]')) continue;
    const r = e.getBoundingClientRect(); if (!r.width || !r.height) continue;
    const fam = getComputedStyle(e).fontFamily.split(',')[0].replace(/["']/g, '').trim();
    if (VI.test(t) && CJK.test(fam)) bad.push('vi-in-cjk: ' + t.slice(0, 40));
    if (HAN.test(t) && !e.closest('[lang^="zh"]')) bad.push('han-no-lang: ' + t.slice(0, 40));
  }
  return { bad, hscroll: document.documentElement.scrollWidth > innerWidth + 1 };
});
(async () => {
  const r = { size: `${W}x${H}`, screens: {} }, errs = [], ext = [];
  /* Chuẩn bị */
  const [, mm] = await api('/api/quan-tri/ma-moi', { method: 'POST', headers: AK, body: { vai: 'gv', so: 1 } });
  const [, gv] = await api('/api/tk', { method: 'POST', body: { handle: 'tpgv' + rnd(), ten: 'Cô Lan Thử', pin: '482913', vai: 'gv', avatar: 4, du_16: true, dong_y: true, ma_moi: mm.ma[0] } });
  const [, g] = await api('/api/nhom', { method: 'POST', headers: tk(gv.token), body: { ten: 'Lớp đua thử ' + rnd() } });
  const MA = g.nhom.ma, U = [];
  for (const [i, hotel] of [[0, 30], [1, 20], [2, 10], [3, 0]].map((x, i) => [i, x[1]])) {
    const [, u] = await api('/api/tk', { method: 'POST', body: { handle: 'tp' + 'abcd'[i] + rnd(), ten: 'Thử ' + 'ABCD'[i], pin: '482913', vai: 'hv', avatar: [2, 7, 9, 11][i], du_16: true, dong_y: true } });
    await api('/api/nhom/vao', { method: 'POST', headers: tk(u.token), body: { ma: MA } });
    if (hotel) await api('/api/tk/tu-hoc', { method: 'POST', headers: tk(u.token), body: { hotel } });
    U.push(u);
  }
  r.users = U.map(u => u.tk.handle); r.group = MA;

  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: W, height: H }, acceptDownloads: true });
  await ctx.addInitScript(a => { window.BK_ACC_API = a; }, API);
  ctx.on('request', q => { if (!OK_HOSTS.test(q.url())) ext.push(q.url()); });
  const p = await ctx.newPage();
  p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); p.on('pageerror', e => errs.push('PAGE ' + e.message));
  const vis = (s, t) => p.waitForSelector(s, { state: 'visible', timeout: t || 15000 });
  const shot = async (name, full, sel) => { r.screens[name] = await audit(p); if (sel) await p.locator(sel).screenshot({ path: `${OUT}/${name}-${W}.png` }); else await p.screenshot({ path: `${OUT}/${name}-${W}.png`, fullPage: !!full }); };
  const tabTo = async (id, h) => { await p.click('#t-' + id); await p.waitForFunction(h => location.hash === h || location.hash.startsWith(h + '/'), h); };

  /* A. Bảng tuần, chưa đăng nhập */
  await p.goto(PAGE); await vis('#podium .pl:not(.empty)'); await p.waitForTimeout(2200);
  r.podium = await p.$$eval('#podium .slot', s => s.sort((x, y) => x.dataset.pos - y.dataset.pos).map(x => (x.querySelector('.pl .hd') || {}).textContent || ''));
  r.listN = await p.$$eval('#list .row', a => a.length);
  r.feedN = await p.$$eval('#feedList li', a => a.length);
  r.ticker = await p.textContent('#tickTx');
  r.meCta = await p.$eval('#mebar a.btn', a => a.getAttribute('href'));
  r.rules = await p.textContent('#rules');
  r.meta = await p.textContent('#meta');
  await shot('top-tuan');
  await shot('top-tuan-full', true);
  await p.evaluate(() => { __top.state.raceSpeed = 6; });
  await p.locator('#race').scrollIntoViewIfNeeded();
  await p.waitForFunction(() => __top.race.done, null, { timeout: 15000 }); await p.waitForTimeout(700);
  r.race = await p.evaluate(() => ({ n: document.querySelectorAll('#rtrack .rbar').length, day: document.querySelector('#rDay').textContent, vals: [...document.querySelectorAll('#rtrack .rv')].map(x => x.textContent), btn: document.querySelector('#raceGo').textContent }));
  await shot('top-race', false, '#race');

  /* B. Các tab khác */
  await tabTo('tat_ca', '#tat-ca'); await p.waitForFunction(() => __top.state.data && __top.state.data.pham_vi === 'tat_ca'); await p.waitForTimeout(600);
  r.tatca = { list: await p.$$eval('#list .row', a => a.length), race: await p.isHidden('#race'), meta: await p.textContent('#meta') }; await shot('top-tatca');
  await tabTo('cac_nhom', '#cac-nhom'); await p.waitForFunction(() => __top.state.data && __top.state.data.pham_vi === 'cac_nhom'); await p.waitForTimeout(600);
  r.cacNhom = await p.evaluate(t => document.querySelector('#board').textContent.includes(t), g.nhom.ten); await shot('top-cacnhom');
  await tabTo('nhom', '#nhom'); await vis('#err');
  r.nhomOut = await p.textContent('#err'); await shot('top-nhom-chuadn');

  /* C. Đăng nhập học viên B → bảng lớp */
  const B = U[1];
  await p.evaluate(d => localStorage.setItem('bk_acc_v1', JSON.stringify({ token: d.token, tk: d.tk, luc: Date.now() })), B);
  await p.goto(PAGE + '#nhom/' + MA); await vis('#podium .pl:not(.empty)');
  await p.waitForFunction(() => __top.state.data && __top.state.data.pham_vi === 'nhom' && /#2/.test(document.querySelector('#mebar').textContent), null, { timeout: 15000 });
  await p.waitForTimeout(2600); // điểm danh +10 XP → bảng tự làm mới
  r.nhom = await p.evaluate(() => ({ head: document.querySelector('#ghead').textContent, pod: [...document.querySelectorAll('#podium .slot')].sort((x, y) => x.dataset.pos - y.dataset.pos).map(x => (x.querySelector('.pl .hd') || {}).textContent), list: [...document.querySelectorAll('#list .row .who .s')].map(x => x.textContent), me: document.querySelector('#mebar').textContent, meRow: !!document.querySelector('.pl.me, .row.me') }));
  await shot('top-nhom');

  /* D. D vượt lên #1 */
  await api('/api/tk/tu-hoc', { method: 'POST', headers: tk(U[3].token), body: { hotel: 60 } });
  await p.evaluate(() => { window.__anims = 0; const o = Element.prototype.animate; Element.prototype.animate = function () { window.__anims++; return o.apply(this, arguments); }; });
  await p.evaluate(() => __top.load('auto'));
  await p.waitForFunction(h => (document.querySelector('#podium .slot[data-pos="0"] .hd') || {}).textContent === '@' + h, U[3].tk.handle, { timeout: 10000 });
  await p.waitForTimeout(400);
  r.over = await p.evaluate(() => ({ tick: document.querySelector('#tickTx').textContent, up: (document.querySelector('#podium .slot[data-pos="0"] .mv') || {}).textContent || '', down: [...document.querySelectorAll('.mv.down')].length, anims: window.__anims }));
  await shot('top-vuot');

  /* E. Thẻ khoe hạng */
  await p.click('#shareBtn'); await vis('#shareImg', 20000);
  await p.waitForFunction(() => document.querySelector('#shareImg').complete && document.querySelector('#shareImg').naturalWidth > 0);
  r.share = await p.evaluate(async () => { const i = document.querySelector('#shareImg'); return { w: i.naturalWidth, h: i.naturalHeight, kb: Math.round(__top.state.shareBlob.size / 1024), type: __top.state.shareBlob.type, dl: document.querySelector('#shareDl').getAttribute('download') }; });
  const png = await p.evaluate(async () => { const b = __top.state.shareBlob, a = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 32768) s += String.fromCharCode.apply(null, a.subarray(i, i + 32768)); return btoa(s); });
  fs.writeFileSync(`${OUT}/top-share-card-${W}.png`, Buffer.from(png, 'base64'));
  await shot('top-share');
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#shareDl')]); r.shareFile = dl.suggestedFilename();
  await p.click('#shareX');

  /* Tab tuần khi đã đăng nhập: thanh "tôi" có hạng tuần */
  await tabTo('tuan', '#tuan'); await p.waitForFunction(() => __top.state.data && __top.state.data.pham_vi === 'tuan'); await p.waitForTimeout(800);
  r.meTuan = await p.textContent('#mebar');
  await shot('top-tuan-dn');

  /* F. Bảng tuần trống (giả lập phản hồi máy chủ) */
  const ctx3 = await b.newContext({ viewport: { width: W, height: H } });
  await ctx3.addInitScript(a => { window.BK_ACC_API = a; }, API);
  ctx3.on('request', q => { if (!OK_HOSTS.test(q.url())) ext.push(q.url()); });
  const e3 = await ctx3.newPage(); e3.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); e3.on('pageerror', e => errs.push('PAGE ' + e.message));
  const [, real] = await api('/api/top');
  await e3.route(API + '/api/top*', rt => rt.fulfill({ headers: { 'access-control-allow-origin': SITE, 'content-type': 'application/json' }, body: JSON.stringify({ pham_vi: 'tuan', tuan: real.tuan, ngay: real.ngay, lam_moi: real.lam_moi, xp_luat: real.xp_luat, tong_nguoi: 0, ds: [], race: { ngay: real.race.ngay, ds: [] }, tuan_truoc: { tuan: 'x', ds: [] }, gan_day: [] }) }));
  await e3.goto(PAGE); await e3.waitForSelector('#empty', { state: 'visible', timeout: 10000 }); await e3.waitForTimeout(900);
  r.empty = await e3.evaluate(() => ({ text: document.querySelector('#empty').textContent, pods: document.querySelectorAll('#podium .pl').length, rows: document.querySelectorAll('#list .row').length, race: document.querySelector('#race').hidden }));
  r.screens['top-trong'] = await audit(e3); await e3.screenshot({ path: `${OUT}/top-trong-${W}.png` });
  await ctx3.close();

  /* G. Máy chủ chưa cập nhật */
  const ctx2 = await b.newContext({ viewport: { width: W, height: H } });
  await ctx2.addInitScript(() => { window.BK_ACC_API = 'http://127.0.0.1:8765'; });
  ctx2.on('request', q => { if (!OK_HOSTS.test(q.url())) ext.push(q.url()); });
  const q = await ctx2.newPage(); q.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); q.on('pageerror', e => errs.push('PAGE ' + e.message));
  await q.route('http://127.0.0.1:8765/api/suc-khoe', rt => rt.fulfill({ json: { ok: true, luc: Date.now() } }));
  await q.goto(PAGE); await q.waitForSelector('#offline', { state: 'visible', timeout: 10000 }); await q.waitForTimeout(600);
  r.off = await q.evaluate(() => ({ stage: document.querySelector('#stage').hidden, me: document.querySelector('#mebar').hidden }));
  r.screens['top-off'] = await audit(q); await q.screenshot({ path: `${OUT}/top-off-${W}.png` });
  await ctx2.close();

  // dọn lớp thử
  await api('/api/tk/toi', { method: 'DELETE', headers: tk(gv.token), body: { pin: '482913' } });
  r.errs = errs; r.ext = ext;
  const scr = Object.entries(r.screens).filter(([, a]) => a.bad.length || a.hscroll); r.badScreens = scr;
  const [a, bb, c, d] = U.map(u => '@' + u.tk.handle);
  r.ok = r.podium.filter(Boolean).length >= 3 && r.feedN > 0 && r.ticker.length > 5 && r.meCta === '../tai-khoan/#dang-ky' && /không đổi ra tiền hay quà/.test(r.rules) && /thứ Hai 00:00/.test(r.rules)
    && r.race.n >= 1 && r.race.n <= 6 && /Xem lại/.test(r.race.btn)
    && r.tatca.list >= 0 && r.tatca.race && r.cacNhom && /Đăng nhập/.test(r.nhomOut)
    && r.nhom.pod.join() === [a, bb, c].join() && r.nhom.list.some(x => x.startsWith(d)) && /#2/.test(r.nhom.me) && r.nhom.me.includes('vượt ' + a) && r.nhom.meRow && r.nhom.head.includes(g.nhom.ten)
    && r.over.tick.includes(d + ' vừa vượt ' + a + ' lên #1') && /▲3/.test(r.over.up) && r.over.down >= 1 && r.over.anims > 0
    && r.share.w === 1080 && r.share.h === 1920 && r.share.type === 'image/png' && r.share.kb > 30 && /\.png$/.test(r.shareFile)
    && /#\d+/.test(r.meTuan) && /còn trống/.test(r.empty.text) && r.empty.pods === 0 && r.empty.rows === 0 && r.empty.race
    && r.off.stage && r.off.me && !scr.length && !errs.length && !ext.length;
  console.log(JSON.stringify(r)); await b.close(); process.exit(r.ok ? 0 : 1);
})().catch(e => { console.error(e); process.exit(1); });
