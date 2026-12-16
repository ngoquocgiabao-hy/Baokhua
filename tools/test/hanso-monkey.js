/* Thử "bấm loạn" game Hán Sở (hanso/): mỗi thời đại vào chơi nước chính, rồi bấm ngẫu nhiên nút trên bảng, tấm dưới, thanh dock,
   thẻ, hộp thoại, chạm sa bàn, hết tháng… Ghi mọi lỗi console / lỗi trang. Đạt khi không có lỗi nào.
   node tools/test/hanso-monkey.js <thư mục ra> [số bước mỗi thời đại = 160] [hạt giống = 1]     (máy chủ tĩnh ở http://127.0.0.1:8765) */
'use strict';
const { chromium } = require('playwright');
const OUT = process.argv[2] || 'tools/test/out', STEPS = +process.argv[3] || 160, SEED = +process.argv[4] || 1;
let rs = SEED * 9973; const rnd = () => { rs = (rs * 1103515245 + 12345) & 0x7fffffff; return rs / 0x7fffffff; };
const SKIP_R = new Set(['new', 'reset', 'restore', 'res', 'bak', 'cheat', 'quit', 'title', 'endgame']);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const res = { steps: STEPS, seed: SEED, eras: {}, errs: [] };
  for (const sc of ['hanso', 'tamquoc', 'minh', 'canlong']) {
    const ctx = await b.newContext({ viewport: { width: rnd() < .5 ? 390 : 360, height: 760 } }), p = await ctx.newPage(); const errs = [];
    p.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 300)); }); p.on('pageerror', e => errs.push('PAGE ' + (e.stack || e.message).slice(0, 500)));
    await p.goto('http://127.0.0.1:8765/404.html'); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('bk_hanso_coach', '1'); localStorage.setItem('bk_hanso_speed', 'nhanh'); });
    await p.goto('http://127.0.0.1:8765/hanso/'); await p.waitForFunction(() => window.__hansoReady === true, null, { timeout: 120000 });
    if (sc !== 'hanso') { await p.click(`[data-sc=${sc}]`); await p.waitForTimeout(700); await p.click('[data-go^="f:"]'); } else await p.click(rnd() < .5 ? '[data-go=so]' : '[data-go=han]');
    await p.waitForFunction(() => !!(window.__hanso.g && window.__hanso.g.S), null, { timeout: 30000 }); await p.waitForTimeout(2500);
    await p.evaluate(() => { const S = __hanso.S; S.F[S.player].gold += 20000; S.F[S.player].food += 20000; });
    const kinds = { click: 0, turn: 0, modal: 0, map: 0 };
    let duelN = 0;
    for (let i = 0; i < STEPS; i++) {
      try {
        if (await p.evaluate(() => !document.getElementById('duel').hidden)) { duelN++; await p.evaluate(q => { const R = __hanso.duel._run(); if (R) { R.autoA = true; R.ff = 4; } if (q) document.querySelector('.dquit')?.click(); }, duelN > 12); await p.waitForTimeout(400);   /* máy thử vẽ chậm (đồng hồ trận chạy theo khung hình): đấu lâu thì bỏ đấu cho đỡ tốn bước */
          if (await p.evaluate(() => !!document.querySelector('.dres.on'))) await p.click('.dres button', { timeout: 1500 }).catch(() => {}); continue; }
        duelN = 0;
        if (await p.evaluate(() => document.getElementById('modal').classList.contains('on'))) {   /* hộp thoại: điền ô chữ nếu có, bấm một nút ngẫu nhiên an toàn */
          kinds.modal++;
          const ins = await p.$$('#dlg input[type=text], #dlg input:not([type]), #dlg textarea:not([readonly])'); for (const el of ins) { if (rnd() < .7) await el.fill(['Bắc Bình', 'A', '', 'Tỉnh Mới 123'][(rnd() * 4) | 0]).catch(() => {}); }
          const opts = await p.evaluate(skip => [...document.querySelectorAll('#dlg [data-r]')].filter(x => !x.disabled && !skip.includes(x.dataset.r)).map(x => x.dataset.r), [...SKIP_R]);
          const r = opts.length ? opts[(rnd() * opts.length) | 0] : null; if (r != null) await p.evaluate(r => { const x = [...document.querySelectorAll('#dlg [data-r]')].find(e => e.dataset.r === r); x && x.click(); }, r); else await p.evaluate(() => document.querySelector('#dlg [data-r]')?.click());
          await p.waitForTimeout(120); continue; }
        if (await p.evaluate(() => __hanso.ui.busy())) { await p.waitForTimeout(250); continue; }
        const x = rnd();
        if (x < .07) { kinds.turn++; await p.evaluate(() => __hanso.ui.endTurn()); await p.waitForTimeout(300); continue; }
        if (x < .17) { kinds.map++; await p.mouse.click(30 + rnd() * 300, 120 + rnd() * 520); await p.waitForTimeout(150); continue; }
        if (x < .27) { await p.click(`#dock [data-v=${['hero', 'armies', 'court', 'cities', 'diplo', 'cards', 'log'][(rnd() * 7) | 0]}]`, { timeout: 1500 }).catch(() => {}); await p.waitForTimeout(150); continue; }
        /* bấm một phần tử bấm được đang hiện */
        const sel = await p.evaluate(() => { const L = [...document.querySelectorAll('#panel.on [data-tab], #panel.on [data-pa], #sheet.on [data-act], #sheet.on [data-x], #panel.on #pClose, #panel.on details summary')].filter(e => !e.disabled && e.offsetParent !== null);
          document.querySelectorAll('[data-mk]').forEach(e => e.removeAttribute('data-mk')); L.forEach((e, k) => e.setAttribute('data-mk', k)); return L.length; });
        if (!sel) { await p.click(`#dock [data-v=${['court', 'armies', 'cities'][(rnd() * 3) | 0]}]`, { timeout: 1500 }).catch(() => {}); continue; }
        const k = (rnd() * sel) | 0; kinds.click++;
        await p.evaluate(k => { const e = document.querySelector(`[data-mk="${k}"]`); e && e.scrollIntoView({ block: 'center' }); e && e.click(); }, k); await p.waitForTimeout(160);
      } catch (e) { errs.push('TEST ' + e.message.slice(0, 200)); }
      if (i % 40 === 39) process.stderr.write(`${sc} ${i + 1}/${STEPS} lỗi ${errs.length}\n`);
    }
    const st = await p.evaluate(() => { const g = __hanso.g, S = g.S; return { scen: S.scen, turn: S.turn, me: S.player, provs: g.provsOf(S.player).length, tinh: S.gov.tinh?.length || 0, quan: S.gov.quan.length, reg: S.F[S.player].reg, pol: (S.F[S.player].pol || []).length }; }).catch(e => ({ err: e.message }));
    await p.screenshot({ path: `${OUT}/hanso-monkey-${sc}.png` });
    res.eras[sc] = { ...st, kinds, errs: errs.length }; res.errs.push(...errs.map(e => sc + ': ' + e)); await ctx.close();
  }
  res.ok = !res.errs.length; console.log(JSON.stringify(res, null, 1)); await b.close(); process.exit(res.ok ? 0 : 1);
})().catch(e => { console.error(e); process.exit(1); });
