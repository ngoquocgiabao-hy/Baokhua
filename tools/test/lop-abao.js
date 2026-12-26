/* Kiểm giao diện Ā Bǎo và thư viện giáo trình của Lớp đua top: đi hết các màn, chụp ảnh, không tràn ngang, ảnh tải đủ, không lỗi console.
   Cần wrangler dev ở http://127.0.0.1:8787. Chạy: node tools/test/lop-abao.js <thư mục ảnh> <rộng> <cao> [tỉ lệ điểm ảnh] */
'use strict';
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const out = process.argv[2] || 'tools/test/out', W = +process.argv[3] || 390, H = +process.argv[4] || 844, DPR = +process.argv[5] || 1, B = 'http://127.0.0.1:8787';
const fails = [], errs = [], ext = [];
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const br = await chromium.launch();
  const page = async mo => {
    const p = await (await br.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: DPR })).newPage();
    p.on('pageerror', e => errs.push(String(e)));
    p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    p.on('request', r => { const u = r.url(); if (/^(https?|wss?):/.test(u) && !u.includes('127.0.0.1')) ext.push(u); });
    await p.addInitScript(() => { localStorage.setItem('bk_lop_dy_phong', '2026-11-30'); });
    return p;
  };
  const shot = async (p, ten, full) => {
    await p.waitForTimeout(1500);
    const r = await p.evaluate(() => ({ tran: document.documentElement.scrollWidth - innerWidth, hong: [...document.images].filter(i => !i.complete || !i.naturalWidth).map(i => i.src), cao: document.documentElement.scrollHeight, n: document.querySelectorAll('.ab').length }));
    if (r.tran > 0) fails.push(ten + ': tràn ngang ' + r.tran); if (r.hong.length) fails.push(ten + ': ảnh hỏng ' + r.hong);
    await p.screenshot({ path: path.join(out, `lop-${ten}-${W}.png`), fullPage: !!full });
    console.log(ten, 'cao', r.cao, 'Ā Bǎo', r.n);
    return r;
  };
  try {
    const gv = await page(); await gv.goto(B + '/', { waitUntil: 'load' });
    await shot(gv, '1-dau-trang');
    const lib = await gv.evaluate(() => GT_NGHE.map(g => { const n = normGt(JSON.parse(JSON.stringify(g))), c = gtCount(n); return [g.id, g.soat, c.bai, c.tu, c.cau, c.bank]; }));
    console.log(JSON.stringify(lib)); if (lib.length !== 5 || lib.some(x => !x[1])) fails.push('thư viện chưa đủ 5 bộ đã soát');
    if ((lib.find(x => x[0] === 'nghe-le-tan-20') || [])[4] !== 20) fails.push('bộ lễ tân không đủ 20 câu');
    await gv.click('button[aria-label^="Thêm Lễ tân"]'); await gv.waitForTimeout(500); await gv.click('button[aria-label^="Thêm Tết"]');
    await shot(gv, '2-thu-vien', true);
    await gv.evaluate(() => { location.hash = '#giao-vien'; }); await shot(gv, '3-giao-vien', true);
    // Phòng thật: bộ câu 2 câu, 2 học viên (1 đúng, 1 sai)
    await gv.evaluate(() => { const g = Store.d.gts.find(x => x.ten.startsWith('Lễ tân')), qs = gtBank(g).filter(c => c.kieu === 'cau').slice(0, 2).map((c, i) => Object.assign({ id: 'c' + i, giay: 30 }, c.q)); const s = normSet({ ten: g.ten, ngon_ngu: 'zh', cau: qs }); Store.d.sets.unshift(s); Store.save(); location.hash = '#phong/' + s.id; });
    await gv.waitForSelector('.pinbig'); await gv.waitForTimeout(1200);
    const pin = await gv.evaluate(() => Host.st.pin), hs = [];
    for (const ten of ['Mai Lan', 'Tuấn']) {
      const p = await page(); await p.goto(B + '/#vao/' + pin, { waitUntil: 'load' });
      if (!hs.length) { const r = await shot(p, '4-vao-phong'); if (r.cao > H + 2) console.log('  (màn Vào phòng cuộn thêm', r.cao - H, 'px)'); }
      await p.fill('input[aria-label="Tên gọi"]', ten); await p.click('button[type=submit]'); await p.waitForFunction(() => Player.st && Player.st.phase === 'lobby'); hs.push(p);
    }
    await shot(hs[0], '5-cho'); await shot(gv, '6-phong');
    for (let q = 0; q < 2; q++) {
      await gv.evaluate(() => Host.primary()); for (const p of hs) await p.waitForFunction(k => Player.st.phase === 'q' && Player.st.q.qi === k, q);
      const dung = await gv.evaluate(() => Host.st.qs[Host.st.qi].dung);
      if (!q) { await shot(hs[0], '7-cau'); await shot(gv, '8-cau-gv'); }
      await hs[0].evaluate(i => Player.pick(i), dung); await hs[1].evaluate(i => Player.pick(i), (dung + 1) % 4);
      for (const p of hs) await p.waitForFunction(() => Player.st.phase === 'kq');
      if (!q) { await shot(hs[0], '9-dung'); await shot(hs[1], '10-sai'); }
      await gv.waitForTimeout(900);   // đáp án vừa tự hiện: trang bỏ lần bấm trong 0,8 giây đầu (xem lop-gio.js mục B)
      await gv.evaluate(() => Host.primary()); await gv.waitForFunction(() => Host.st.phase === 'board'); await gv.waitForTimeout(400);
    }
    await gv.evaluate(() => Host.primary()); for (const p of hs) await p.waitForFunction(() => Player.st.phase === 'het');
    await gv.waitForTimeout(900); await shot(gv, '11-ket-qua'); await shot(hs[0], '12-ket-qua-hv');
  } catch (e) { fails.push('dừng giữa chừng: ' + e.message.slice(0, 300)); }
  await br.close();
  console.log(JSON.stringify({ ok: !fails.length && !errs.length && !ext.length, size: W + 'x' + H, fails, errs, ext }));
  process.exit(fails.length || errs.length || ext.length ? 1 : 0);
})();
