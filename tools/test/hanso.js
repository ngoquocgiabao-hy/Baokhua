/* Kiểm game Hán Sở tranh hùng (hanso/) trên khung điện thoại và máy tính:
   khởi động sa bàn châu Á, chơi Hạng Vũ (chọn quân, hành quân, đánh thành + đấu tướng tự động, mở mọi bảng, sáng kiến, mật lệnh, hết 2 tháng),
   thử 3 gia thế của Hào kiệt tự lập, chế độ Phò tá (quân lệnh, quan hàm), một nước ngoài Trung Nguyên (Âu Lạc).
   Đạt khi: không lỗi console, không gọi máy chủ ngoài, không tràn ngang.
   node tools/test/hanso.js <thư mục ảnh> <rộng> <cao>        (máy chủ tĩnh ở http://127.0.0.1:8765) */
'use strict';
const { chromium } = require('playwright');
const OUT = process.argv[2] || 'tools/test/out', W = +process.argv[3] || 390, H = +process.argv[4] || 844;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: W, height: H } }), p = await ctx.newPage();
  const errs = [], ext = [], res = { size: `${W}x${H}` };
  p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); p.on('pageerror', e => errs.push('PAGE ' + e.message));
  ctx.on('request', r => { const u = r.url(); if (!/^(http:\/\/127\.0\.0\.1|data:|blob:|about:)/.test(u)) ext.push(u); });
  const modalOn = () => p.evaluate(() => document.getElementById('modal').classList.contains('on'));
  const duelOn = () => p.evaluate(() => !document.getElementById('duel').hidden);
  async function settle(tag, maxMs = 90000) {   // đóng mọi hộp thoại, tự đấu khi có đấu tướng, chờ lượt máy xong
    const t0 = Date.now(), seen = [];
    while (Date.now() - t0 < maxMs) {
      if (await duelOn()) { await p.evaluate(() => { const R = __hanso.duel._run(); if (R) R.autoA = true; }); if (await p.evaluate(() => !!document.querySelector('.dres.on'))) await p.click('.dres button'); await p.waitForTimeout(400); continue; }
      if (await modalOn()) { const t = await p.evaluate(() => (document.querySelector('#dlg h2') || document.querySelector('#dlg .res-big') || {}).textContent || ''); seen.push(t); const r = await p.evaluate(() => { const b = document.querySelector('#dlg [data-r=fight]') || document.querySelector('#dlg [data-r]'); b.click(); return b.dataset.r; }); void r; await p.waitForTimeout(300); continue; }
      if (!(await p.evaluate(() => __hanso.ui.busy()))) { await p.waitForTimeout(300); if (!(await modalOn()) && !(await duelOn()) && !(await p.evaluate(() => __hanso.ui.busy()))) break; }
      await p.waitForTimeout(250);
    }
    return seen;
  }
  await p.goto('http://127.0.0.1:8765/404.html'); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('bk_hanso_coach', '1'); });
  const t0 = Date.now(); await p.goto('http://127.0.0.1:8765/hanso/');
  await p.waitForFunction(() => window.__hansoReady === true, null, { timeout: 120000 }); res.bootMs = Date.now() - t0;
  res.title = await p.evaluate(() => document.querySelectorAll('#menu [data-go]').length);
  await p.screenshot({ path: `${OUT}/hanso-title-${W}.png` });
  /* chơi Hạng Vũ */
  await p.click('[data-go=so]'); await p.waitForSelector('#modal.on', { timeout: 30000 }); res.intro = await p.evaluate(() => document.querySelector('#dlg h2').textContent);
  await settle('intro');
  const hv = await p.evaluate(() => { const g = __hanso.g, a = g.armyOfGen('hangvu'); __hanso.ui.showArmy(a.id); const r = g.reach(a); return { id: a.id, mv: a.mv, reach: Object.keys(r).length, move: +Object.keys(r).find(k => r[k] === 'move') }; });
  res.heroMoves = hv.mv; res.reach = hv.reach;
  await p.waitForTimeout(900); await p.screenshot({ path: `${OUT}/hanso-army-${W}.png` });
  await p.evaluate(m => __hanso.ui.doMove(m.id, m.move), hv); await settle('move');
  res.moved = await p.evaluate(id => __hanso.g.army(id).p, hv.id) === hv.move;
  /* đánh Lâm Truy bằng Long Thư: hộp giao chiến → đấu tướng tự động → báo cáo */
  await p.evaluate(() => { const g = __hanso.g; g.diplo('te', 'war'); const a = g.armyOfGen('longthu'); __hanso.ui.doMove(a.id, g.W.idx.lamtruy); });
  await p.waitForSelector('#modal.on', { timeout: 20000 }); await p.waitForTimeout(400); await p.screenshot({ path: `${OUT}/hanso-battle-${W}.png` });
  res.battleBtns = await p.evaluate(() => [...document.querySelectorAll('#dlg [data-r]')].map(b => b.dataset.r));
  await p.click('#dlg [data-r=duel]'); await p.waitForTimeout(1500);
  res.duel = await duelOn();
  if (res.duel) { await p.evaluate(() => { __hanso.duel._run().autoA = true; }); await p.waitForTimeout(2000); await p.screenshot({ path: `${OUT}/hanso-duel-${W}.png` }); }
  res.afterBattle = await settle('battle');
  /* các bảng */
  res.panels = [];
  for (const v of ['hero', 'armies', 'cities', 'diplo', 'cards', 'log']) {
    await p.click(`#dock [data-v=${v}]`); await p.waitForTimeout(300);
    const tabs = await p.evaluate(() => [...document.querySelectorAll('#pTabs [data-tab]')].map(t => t.dataset.tab));
    for (const t of tabs.length ? tabs : [null]) { if (t) { await p.click(`#pTabs [data-tab=${t}]`); await p.waitForTimeout(200); } res.panels.push(v + (t ? ':' + t : '') + '=' + (await p.evaluate(() => document.getElementById('pBody').textContent.trim().length > 20))); }
    if (v === 'hero') await p.screenshot({ path: `${OUT}/hanso-hero-${W}.png` });
    if (v === 'diplo') { await p.click('#pBody [data-pa=dip]'); await p.waitForTimeout(200); await p.screenshot({ path: `${OUT}/hanso-diplo-${W}.png` }); }
    res.hscroll = res.hscroll || await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1 || document.getElementById('pBody').scrollWidth > document.getElementById('pBody').clientWidth + 1);
    await p.click('#pClose'); await p.waitForTimeout(150);
  }
  /* chiêu binh + xây ở kinh đô */
  res.recruit = await p.evaluate(() => { const g = __hanso.g, c = g.capital('so'); __hanso.ui.showProv(c); const r = g.recruit(c, 'bo', 2), bb = g.build(c, 'market'); __hanso.ui.sync(); return r.ok && bb.ok; });
  await p.waitForTimeout(500); await p.screenshot({ path: `${OUT}/hanso-city-${W}.png` });
  /* hết 2 tháng */
  res.turns = [];
  for (let k = 0; k < 2; k++) { const ts = Date.now(); await p.evaluate(() => __hanso.ui.endTurn()); await p.waitForTimeout(400); const seen = await settle('turn' + k, 150000); res.turns.push({ ms: Date.now() - ts, date: await p.evaluate(() => __hanso.g.dateVi().s), modals: seen.length }); }
  await p.screenshot({ path: `${OUT}/hanso-turn-${W}.png` });
  res.saved = await p.evaluate(() => { try { return !!JSON.parse(localStorage.getItem('bk_hanso_v2')).turn; } catch (e) { return false; } });
  /* sáng kiến: mở bảng, áp dụng một sáng kiến nếu đủ điểm */
  await p.click('#dock [data-v=cards]'); await p.waitForTimeout(250); await p.click('#pTabs [data-tab=tech]'); await p.waitForTimeout(250);
  const sk0 = await p.evaluate(() => __hanso.g.techCount('so'));
  if (await p.evaluate(() => !!document.querySelector('#pBody [data-pa=adopt]:not([disabled])'))) { await p.click('#pBody [data-pa=adopt]:not([disabled])'); await p.waitForTimeout(250); }
  await p.screenshot({ path: `${OUT}/hanso-tech-${W}.png` });
  res.tech = { before: sk0, after: await p.evaluate(() => __hanso.g.techCount('so')) };
  await p.click('#pClose');
  /* mật lệnh */
  const cheat = async code => { await p.click('#menuBtn'); await p.waitForSelector('#modal.on'); await p.click('#dlg [data-r=cheat]'); await p.waitForSelector('#cheatIn'); await p.fill('#cheatIn', code); await p.click('#cheatOk'); await p.waitForTimeout(250); };
  await cheat('bao2 5000'); await cheat('bao1 80'); await cheat('bao3'); await cheat('bao4 3000');
  res.cheat = await p.evaluate(() => { const g = __hanso.g, S = g.S; return { gold: S.F.so.gold, troops: Math.round(g.troops(g.armyOfGen('hangvu'))), techs: g.techCount('so'), food: S.F.so.food }; });
  await p.click('#zoomOut'); await p.waitForTimeout(1500); await p.screenshot({ path: `${OUT}/hanso-asia-${W}.png` });
  /* hào kiệt tự lập: 3 gia thế */
  res.custom = {};
  for (const fam of ['thuong', 'nho', 'vo']) {
    await p.goto('http://127.0.0.1:8765/404.html'); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('bk_hanso_coach', '1'); });
    await p.goto('http://127.0.0.1:8765/hanso/'); await p.waitForFunction(() => window.__hansoReady === true, null, { timeout: 120000 });
    await p.click('[data-go=custom]'); await p.click(`[data-f=${fam}]`); if (fam === 'thuong') await p.screenshot({ path: `${OUT}/hanso-family-${W}.png` });
    await p.click('[data-b=go]'); await p.waitForSelector('#modal.on', { timeout: 30000 }); await settle('c-' + fam);
    res.custom[fam] = await p.evaluate(() => { const g = __hanso.g; return { me: g.S.player, fam: g.famOf(g.S.player), provs: g.provsOf(g.S.player).length, armies: g.armiesOf(g.S.player).length }; });
  }
  /* phò tá: Nho gia theo Hán vương */
  await p.goto('http://127.0.0.1:8765/404.html'); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('bk_hanso_coach', '1'); });
  await p.goto('http://127.0.0.1:8765/hanso/'); await p.waitForFunction(() => window.__hansoReady === true, null, { timeout: 120000 });
  await p.click('[data-go=officer]'); await p.click('[data-f=nho]'); await p.click('[data-l=han]'); await p.screenshot({ path: `${OUT}/hanso-officer-pick-${W}.png` });
  await p.click('[data-b=go]'); await p.waitForSelector('#modal.on', { timeout: 30000 }); await settle('officer');
  for (let k = 0; k < 2; k++) { await p.evaluate(() => __hanso.ui.endTurn()); await p.waitForTimeout(400); await settle('ot' + k, 150000); }
  await p.evaluate(() => __hanso.ui.openPanel('hero', null, 'rank')); await p.waitForTimeout(300); await p.screenshot({ path: `${OUT}/hanso-officer-${W}.png` });
  res.officer = await p.evaluate(() => { const g = __hanso.g, S = g.S; return { off: !!S.off, lord: S.off?.lord, rank: S.off?.rank, order: S.off?.order?.k || null, armies: g.armiesOf(S.player).length, ribbon: document.getElementById('rbRank').textContent }; });
  await p.evaluate(() => __hanso.ui.closePanel());
  /* một nước ngoài Trung Nguyên */
  await p.goto('http://127.0.0.1:8765/404.html'); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('bk_hanso_coach', '1'); });
  await p.goto('http://127.0.0.1:8765/hanso/'); await p.waitForFunction(() => window.__hansoReady === true, null, { timeout: 120000 });
  await p.click('[data-go=other]'); await p.click('[data-f=aulac]'); await p.waitForSelector('#modal.on', { timeout: 30000 }); await settle('aulac');
  await p.waitForTimeout(600); await p.screenshot({ path: `${OUT}/hanso-aulac-${W}.png` });
  res.aulac = await p.evaluate(() => { const g = __hanso.g; return { me: g.S.player, provs: g.provsOf(g.S.player).length }; });
  res.errs = errs.slice(0, 12); res.ext = ext;
  const c = res.custom;
  res.ok = res.title >= 4 && /Phân phong/.test(res.intro) && res.heroMoves === 2 && res.reach > 0 && res.moved && res.battleBtns.includes('duel') && res.duel && res.panels.every(x => x.endsWith('true')) && !res.hscroll && res.recruit &&
    res.turns.length === 2 && res.saved && ['thuong', 'nho', 'vo'].every(f => c[f] && c[f].fam === f && c[f].provs === 1 && c[f].armies >= 1) &&
    res.cheat.gold >= 4000 && res.cheat.troops === 80 && res.cheat.techs === 24 && res.officer.off && res.officer.lord === 'han' && res.officer.armies >= 1 && res.aulac.me === 'aulac' && res.aulac.provs >= 3 &&
    !errs.length && !ext.length;
  console.log(JSON.stringify(res)); await b.close(); process.exit(res.ok ? 0 : 1);
})().catch(e => { console.error(e); process.exit(1); });
