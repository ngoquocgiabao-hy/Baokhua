/* Kiểm Lớp đua top (lop/) nối tài khoản baokhua.com: phòng chính thức, ✓@biệt danh, +XP sau trận, bảng đua top, trang quản trị duyệt tài khoản.
   Cần wrangler dev ở http://127.0.0.1:8787 (phục vụ cả trang lop/ ở gốc) chạy với
     --var ADMIN_KEY:thu-nghiem-cuc-bo-khong-dung-that-1234 --var DK_MOI_GIO:200
   node tools/test/lop-tk.js <thư mục ảnh> <rộng> <cao>
   Luôn tạo biệt danh ngẫu nhiên mới (máy chủ thử có thể đang được bài kiểm khác dùng cùng lúc).
   Phiên đăng nhập gắn vào máy bằng localStorage bk_acc_v1 {token, tk, luc} như trang tai-khoan/ lưu. */
'use strict';
const { chromium } = require('playwright');
const OUT = process.argv[2] || 'tools/test/out', W = +process.argv[3] || 390, H = +process.argv[4] || 844;
const B = 'http://127.0.0.1:8787', AK = { 'x-admin-key': 'thu-nghiem-cuc-bo-khong-dung-that-1234' };
const api = async (p, o = {}) => {
  const r = await fetch(B + p, { ...o, body: o.body && JSON.stringify(o.body), headers: { 'content-type': 'application/json', ...(o.headers || {}) } });
  return [r.status, await r.json().catch(() => null)];
};
const rnd = () => Array.from({ length: 6 }, () => 'abcdefghijkmnpqrstuvwxyz'[Math.floor(Math.random() * 24)]).join('');
const wait = ms => new Promise(r => setTimeout(r, ms));
const res = { size: `${W}x${H}` }, fails = [];
const ok = (c, m) => { if (!c) fails.push(m); return c; };

(async () => {
  const [hs, hj] = await api('/api/suc-khoe').catch(() => [0, null]);
  if (hs !== 200 || !hj || !hj.tk) { console.log(JSON.stringify({ ok: false, loi: 'wrangler dev (cổng 8787) chưa chạy hoặc chưa có tài khoản' })); process.exit(1); }

  /* 1) tài khoản thử: giáo viên có mã mời (duyệt ngay), giáo viên chờ duyệt, 3 học viên */
  const tag = rnd(), base = { pin: '482913', du_16: true, dong_y: true };
  const [ms, mj] = await api('/api/quan-tri/ma-moi', { method: 'POST', headers: AK, body: { vai: 'gv', so: 1 } });
  ok(ms === 201 && mj && mj.ma && /^GV/.test(mj.ma[0]), 'quản trị tạo mã mời');
  const mk = async (handle, ten, vai, avatar, extra) => {
    const [s, j] = await api('/api/tk', { method: 'POST', body: { ...base, handle, ten, vai, avatar, ...(extra || {}) } });
    if (s !== 201) throw new Error('tạo @' + handle + ': ' + s + ' ' + JSON.stringify(j));
    return j;
  };
  const gv = await mk('lt' + tag + 'gv', 'Cô Thử', 'gv', 2, { ma_moi: mj.ma[0] });
  const gv2 = await mk('lt' + tag + 'cho', 'Thầy Chờ', 'gv', 6);
  const hv = [await mk('lt' + tag + 'a', 'Học viên A', 'hv', 0), await mk('lt' + tag + 'b', 'Học viên B', 'hv', 4), await mk('lt' + tag + 'c', 'Học viên C', 'hv', 9)];
  ok(gv.tk.trang_thai === 'ok' && gv2.tk.trang_thai === 'cho', 'giáo viên có mã mời được duyệt ngay, không mã thì chờ duyệt');

  const b = await chromium.launch(), errs = [], pages = [];
  const ctxOf = async (sess, label) => {
    const ctx = await b.newContext({ viewport: { width: W, height: H } });
    if (sess) await ctx.addInitScript(s => { try { localStorage.setItem('bk_acc_v1', s); } catch (e) {} }, JSON.stringify({ token: sess.token, tk: sess.tk, luc: Date.now() }));
    const p = await ctx.newPage();
    p.on('console', m => { if (m.type() === 'error') errs.push(label + ': ' + m.text()); }); p.on('pageerror', e => errs.push(label + ': PAGE ' + e.message));
    p.on('dialog', d => d.accept());
    pages.push([label, p]);
    return p;
  };
  /* Hiến chương V7 luật 9 (đã gộp từ game-dev 11/12): lần đầu mở phòng trên máy, giáo viên tích đồng ý 4 điều rồi mới vào phòng. */
  const consent = async p => {
    await p.waitForSelector('#dyp, .sbar', { timeout: 15000 });
    if (await p.locator('#dyp').count()) { res.consent = true; await p.check('#dyp'); await p.getByRole('button', { name: 'Đồng ý và mở phòng' }).click(); }
  };
  const hscroll = async () => { for (const [l, p] of pages) if (!p.isClosed() && await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) fails.push('tràn ngang: ' + l); };

  /* 2) giáo viên chờ duyệt mở phòng → chip "Chờ Bảo duyệt" */
  const pc = await ctxOf(gv2, 'gv chờ');
  await pc.goto(B + '/#phong/mau-le-tan'); await consent(pc);
  res.host_cho = await pc.waitForFunction(() => { const t = document.querySelector('.sbar').textContent; return /Chờ Bảo duyệt/.test(t) && t; }, null, { timeout: 15000 }).then(x => x.jsonValue()).then(() => true).catch(() => false);
  ok(res.host_cho, 'phòng của giáo viên chờ duyệt hiện "Chờ Bảo duyệt · ½ XP"');
  await pc.waitForTimeout(1200); await pc.screenshot({ path: `${OUT}/lop-host-cho-${W}.png`, fullPage: true });
  await pc.evaluate(() => { Host.close(); }); await pc.close();

  /* 3) giáo viên đã duyệt mở phòng → "Phòng chính thức ✓" */
  const ph = await ctxOf(gv, 'gv');
  await ph.goto(B + '/#phong/mau-le-tan'); await consent(ph);
  res.host_ct = await ph.waitForFunction(() => /Phòng chính thức ✓/.test(document.querySelector('.sbar').textContent), null, { timeout: 15000 }).then(() => true).catch(() => false);
  ok(res.host_ct, 'phòng giáo viên đã duyệt hiện "Phòng chính thức ✓"');
  const pin = await ph.evaluate(() => { Host.st.qs = Host.st.qs.slice(0, 3); Host.render(); return Host.st.pin; });

  /* 4) 3 học viên đã đăng nhập + 1 khách + 1 phiên hỏng vào phòng */
  const players = [];
  for (let i = 0; i < 3; i++) players.push({ p: await ctxOf(hv[i], 'hv' + i), acc: hv[i] });
  players.push({ p: await ctxOf(null, 'khách'), guest: true });
  const fakeTk = { token: 'tk_' + '0'.repeat(16) + '.' + 'f'.repeat(48), tk: { handle: 'lt' + tag + 'gia', ten: 'Phiên Hỏng', vai: 'hv', avatar: 1 } };
  players.push({ p: await ctxOf(fakeTk, 'phiên hỏng'), bad: true });
  for (const [i, x] of players.entries()) {
    await x.p.goto(B + '/#vao/' + pin);
    await x.p.waitForSelector('form button[type=submit]');
    const line = await x.p.locator('.accl').first().textContent();
    if (x.acc) ok(line.includes('@' + x.acc.tk.handle) && /XP tuần này/.test(line), 'màn vào phòng hiện "Đua top với @' + x.acc.tk.handle + '"');
    if (x.guest) { ok(/Đăng nhập để trận này được tính vào bảng đua top tuần/.test(line), 'khách thấy lời mời đăng nhập'); await x.p.fill('input[aria-label="Tên gọi"]', 'Khách ' + tag.slice(0, 3)); }
    if (x.acc) ok((await x.p.inputValue('input[aria-label="Tên gọi"]')) === x.acc.tk.ten, 'tên gọi điền sẵn từ tài khoản');
    if (i === 0 || x.guest) await x.p.waitForTimeout(1000);
    if (i === 0) await x.p.screenshot({ path: `${OUT}/lop-join-in-${W}.png` });
    if (x.guest) await x.p.screenshot({ path: `${OUT}/lop-join-khach-${W}.png` });
    await x.p.click('form button[type=submit]');
    await x.p.waitForSelector('text=Bạn đã vào!', { timeout: 15000 });
  }
  await wait(800);
  res.player_tk_ok = await players[0].p.evaluate(() => Player.st.tkOk === true);
  ok(res.player_tk_ok, 'máy chủ xác minh phiên học viên (tk_ok)');
  res.bad_tk = await players[4].p.evaluate(() => { const a = document.querySelector('.accl.bad'); return !!(Player.st.tkBad && a && /hết hạn/.test(a.textContent)); });
  ok(res.bad_tk, 'phiên hỏng → ghi chú "Phiên đăng nhập đã hết hạn" + link đăng nhập lại');
  await ph.waitForFunction(n => Host.st.players.size >= n, players.length, { timeout: 10000 });
  res.host_th = await ph.evaluate(() => [...document.querySelectorAll('.pchip small')].map(s => s.textContent));
  ok(hv.every(a => res.host_th.includes('✓@' + a.tk.handle)) && res.host_th.length === 3, 'phòng chờ của giáo viên hiện ✓@biệt danh đúng 3 học viên đã đăng nhập');
  await hscroll();
  await ph.screenshot({ path: `${OUT}/lop-host-ct-${W}.png`, fullPage: true });

  /* 5) chơi 3 câu: A luôn đúng, B đúng câu 1, C luôn sai, khách luôn đúng, phiên hỏng không trả lời */
  const plan = [q => true, q => q === 0, q => false, q => true, null];
  await ph.evaluate(() => Host.primary());
  for (let qi = 0; qi < 3; qi++) {
    await ph.waitForFunction(i => Host.st.phase === 'q' && Host.st.qi === i, qi, { timeout: 10000 });
    const dung = await ph.evaluate(() => Host.st.qs[Host.st.qi].dung);
    for (const [i, x] of players.entries()) {
      if (!plan[i]) continue;
      await x.p.waitForSelector('.pgrid .opt', { timeout: 10000 });
      const n = await x.p.locator('.pgrid .opt').count(), pick = plan[i](qi) ? dung : (dung + 1) % n;
      await x.p.locator('.pgrid .opt').nth(pick).click();
    }
    await wait(1200);
    if (await ph.evaluate(() => Host.st.phase === 'q')) await ph.evaluate(() => Host.primary());
    await ph.waitForFunction(() => Host.st.phase === 'reveal', null, { timeout: 8000 }); await wait(450);
    await ph.evaluate(() => Host.primary()); await ph.waitForFunction(() => Host.st.phase === 'board', null, { timeout: 8000 }); await wait(450);
    await ph.evaluate(() => Host.primary());
  }
  await ph.waitForFunction(() => Host.st.phase === 'end', null, { timeout: 10000 });

  /* 6) +XP ở màn kết thúc của học viên đã đăng nhập, khách không có */
  const got = [];
  for (let i = 0; i < 3; i++) {
    const p = players[i].p;
    const has = await p.waitForSelector('.xpb', { timeout: 12000 }).then(() => true).catch(() => false);
    await wait(1300);
    got.push(has ? await p.evaluate(() => ({ n: +document.querySelector('.xpb__n').textContent.replace(/\D/g, ''), t: document.querySelector('.xpb').textContent, acc: JSON.parse(localStorage.getItem('bk_acc_v1')).tk.xp_tuan })) : null);
    ok(has && got[i].n > 0 && /hạng tuần #\d+/.test(got[i].t) && /Xem bảng đua top/.test(got[i].t), 'học viên ' + i + ' thấy "+N XP · hạng tuần #M"');
  }
  res.xp = got.map(g => g && g.n);
  await players[0].p.screenshot({ path: `${OUT}/lop-end-xp-${W}.png` });
  res.guest_xp = await players[3].p.evaluate(() => !!document.querySelector('.xpb') || /\+\d+\s*XP/.test(document.body.textContent));
  ok(!res.guest_xp && await players[3].p.evaluate(() => /Kết thúc|Hoàn thành|Lên bục|Vô địch/.test(document.body.textContent)), 'khách tới màn kết thúc, không có +XP');
  await players[3].p.screenshot({ path: `${OUT}/lop-end-khach-${W}.png` });
  ok(!(await players[4].p.evaluate(() => !!document.querySelector('.xpb'))), 'phiên hỏng không được +XP');
  await hscroll();

  /* 7) bảng đua top xếp đúng theo XP; phiên trên máy được cập nhật xp_tuan */
  const toi = [];
  for (const a of hv) { const [, t] = await api('/api/top?pham_vi=tuan', { headers: { Authorization: 'Bearer ' + a.token } }); toi.push(t && t.toi); }
  res.top = toi.map(t => t && { hang: t.hang, xp: t.xp });
  ok(toi.every(t => t && t.hang > 0), 'cả 3 học viên có hạng tuần');
  ok(toi[0].xp > toi[1].xp && toi[1].xp > toi[2].xp && toi[0].hang < toi[1].hang && toi[1].hang < toi[2].hang, 'A > B > C cả XP lẫn hạng');
  ok(toi.every((t, i) => got[i] && got[i].n === t.xp - 20 && got[i].acc === t.xp), '+N trên màn = XP máy chủ cộng (ngoài 20 XP chào mừng), localStorage cập nhật xp_tuan');
  const [, pub] = await api('/api/top?pham_vi=tuan');
  ok(pub && pub.ds && !pub.ds.some(x => x.handle === gv.tk.handle || x.handle === fakeTk.tk.handle), 'bảng công khai không có giáo viên, không có phiên giả');

  /* 8) trang quản trị #kho: mục Tài khoản, duyệt giáo viên đang chờ, tạo mã mời */
  const pa = await ctxOf(null, 'quản trị');
  await pa.goto(B + '/#kho');
  await pa.fill('input[type=password]', AK['x-admin-key']);
  await pa.click('button:has-text("Tài khoản")');
  await pa.waitForSelector(`#tkCho + .tblwrap tr[data-h="${gv2.tk.handle}"]`, { timeout: 10000 });
  res.admin_stats = await pa.evaluate(() => [...document.querySelectorAll('.stat')].map(s => s.textContent.replace(/\s+/g, ' ').trim()));
  ok(res.admin_stats.length === 3, 'quản trị: đếm theo vai');
  await pa.click('button:has-text("Tạo mã mời")');
  await pa.waitForSelector('#maMoi', { timeout: 10000 });
  ok(/^Mã vừa tạo\s*DN|^Mã vừa tạo\s*GV/.test((await pa.textContent('#maMoi')).trim()), 'quản trị: tạo mã mời, hiện kèm nút chép');
  await pa.locator(`#tkCho + .tblwrap tr[data-h="${gv2.tk.handle}"]`).first().scrollIntoViewIfNeeded();
  await pa.screenshot({ path: `${OUT}/lop-admin-tk-${W}.png`, fullPage: true });
  await pa.locator(`#tkCho + .tblwrap tr[data-h="${gv2.tk.handle}"] button:has-text("Duyệt")`).first().click();
  await pa.waitForFunction(h => !document.querySelector(`#tkCho + .tblwrap tr[data-h="${h}"]`) && document.querySelector('#tkCho'), gv2.tk.handle, { timeout: 10000 });
  const [, ad] = await api('/api/quan-tri/tk', { headers: AK });
  const g2 = ad && ad.ds.find(x => x.handle === gv2.tk.handle);
  ok(g2 && g2.trang_thai === 'ok', 'quản trị duyệt giáo viên đang chờ → trạng thái ok');
  await hscroll();

  for (const [, p] of pages) if (!p.isClosed()) await p.evaluate(() => { try { Host.st && Host.close(); } catch (e) {} }).catch(() => {});
  await b.close();
  res.errs = errs; if (errs.length) fails.push('lỗi console');
  res.fails = fails; res.ok = !fails.length;
  console.log(JSON.stringify(res)); process.exit(res.ok ? 0 : 1);
})().catch(e => { console.error(e); console.log(JSON.stringify(Object.assign(res, { fails }))); process.exit(1); });
