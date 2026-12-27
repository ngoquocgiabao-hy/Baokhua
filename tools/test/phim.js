/* Phim tương tác "Phòng 203" (hotel/phim.js + phim-data.js + w-phim.js) trong game Khách sạn. Cần máy chủ tĩnh http://127.0.0.1:8765
   node tools/test/phim.js <thư mục ảnh> <rộng> <cao> [moi|cu|ket|le]
   moi: người mới mở game → bức thư → Tập 1 → Ca trực 1 → dòng thư đầu → bìa Tập 2 → về khách sạn đã mở cửa
   cu:  người có thẻ xem liền tập 2 → 7 (ca trực coi như đã qua); ket: tập 8 → 12 tới cảnh kết, đọc hết 12 dòng thư
   le:  lối vào lẻ: hết tập 6 chưa có thẻ, máy không vẽ được 3D, rời giữa chừng rồi xem tiếp, trượt ca trực, người đã biết tiếng Trung
   Không ghi gì thì chạy tất cả cùng lúc. Phim chạy nhanh gấp TOC lần. */
'use strict';
const { chromium } = require('playwright');
const OUT = process.argv[2] || 'tools/test/out', W = +process.argv[3] || 390, H = +process.argv[4] || 844, MUC = process.argv[5] || '', U = 'http://127.0.0.1:8765/hotel/', TOC = 14;
const CU = { lv: 1, tut: 'done', intro: true, coins: 300, pts: 60, star: 2, served: 5, answered: 5, correct: 5, cardV: 1, muted: true };
/** người chơi máy: chạm cửa, chọn đúng câu, soi từ, chọn nghĩa đúng; dừng ở màn hết tập */
const MAY = toc => { __hotel.Phim._.toc = toc; clearInterval(window.__may); window.__may = setInterval(() => { const q = s => document.querySelector('.ph:not([hidden]) ' + s); let e;
  if ((e = q('.ph-tam:not([hidden]) .ph-ten .ph-nut'))) e.click(); else if ((e = q('.ph-cham'))) e.click(); else if ((e = q('.ph-chon .o[data-i="0"]:not([disabled])'))) e.click(); else if ((e = q('.ph-tam:not([hidden]) .thu .d.sang.kin')) && /Chạm vào chữ/.test(q('.ph-hoi').textContent)) e.click();
  else if ((e = q('.ph-tam:not([hidden]) .ph-tu [data-w]:not(.soi)'))) e.click(); else if ((e = q('.ph-tam:not([hidden]) .ph-dich [data-i="0"]:not([disabled])'))) e.click(); else if ((e = q('.ph-tam:not([hidden]) #phTiep'))) e.click(); else if ((e = q('.ph-tam:not([hidden]) [data-r="qua"]'))) e.click();
  /* bước nói ra miệng (noi.html): ở đây bấm "Để sau"; nói thật thì tools/test/noi-phim.js */
  const w = document.getElementById('evtFrame').contentWindow, k = w && w.document && w.document.getElementById('boqua'); if (k && k.offsetParent && !document.getElementById('evt').hidden) { window.__quaNoi = (window.__quaNoi || 0) + 1; k.click(); } }, 90); };
(async () => {
  const b = await chromium.launch(), res = { size: `${W}x${H}` }, errs = [], ext = [], can = (k, v) => { res[k] = v; };
  const trang = async (seed, them) => { const c = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true }), p = await c.newPage(); p.setDefaultTimeout(45000); p.on('console', m => { if (m.type() === 'error' && !/WebGL context/.test(m.text())) errs.push(m.text().slice(0, 300)); }); p.on('pageerror', e => errs.push('PAGE ' + e.message)); c.on('request', r => { if (!/^(http:\/\/127\.0\.0\.1|data:|blob:|about:)/.test(r.url())) ext.push(r.url()); });
    if (them) await p.addInitScript(them); if (seed) { await p.goto('http://127.0.0.1:8765/404.html'); await p.evaluate(s => localStorage.setItem('bk_hotel_v3', JSON.stringify(s)), seed); } return p; };
  const anh = (p, n) => p.screenshot({ path: `${OUT}/phim-${n}-${W}.jpg`, type: 'jpeg', quality: 82 }), tran = p => p.evaluate(() => { const t = document.querySelector('.ph-tam'); return document.documentElement.scrollWidth <= innerWidth && t.scrollWidth <= t.clientWidth; });
  const the = { until: Date.now() + 9e9, plan: '3m' };
  const moi = async () => {
    const p = await trang(); await p.goto(U); await p.waitForSelector('.ph:not([hidden]) .ph-ten .ph-nut'); await p.waitForTimeout(500); can('moMan', await tran(p)); await anh(p, 'ten'); await p.evaluate(MAY, TOC); await p.waitForSelector('.ph-tam:not([hidden]) .thu'); await p.evaluate(() => clearInterval(__may)); await p.waitForTimeout(500); can('moThu', await tran(p)); await anh(p, 'mo'); await p.evaluate(MAY, TOC);
    await p.waitForFunction(() => { const w = document.getElementById('evtFrame').contentWindow; return w && w.__ca && w.__ca.G && w.__ca.G.chay; }); const f = p.frames().find(x => /ca\.html/.test(x.url())); can('vaoCa', await f.evaluate(() => __ca.G.c.id === 1));
    for (let i = 0; i < 160 && await f.evaluate(() => { __ca.buoc(.05, 12); __ca.dua(true); return __ca.G.chay; }); i++) await p.waitForTimeout(40);
    await f.waitForSelector('#xemtiep'); await p.waitForTimeout(500); await anh(p, 'ca'); await f.evaluate(() => document.getElementById('xemtiep').click());
    await p.waitForSelector('.ph-tam:not([hidden]) .ph-tu [data-w]'); await p.evaluate(() => { clearInterval(__may); }); await p.waitForTimeout(700); await anh(p, 'thu'); can('thuTran', await tran(p)); await p.evaluate(MAY, TOC);
    await p.waitForSelector('.ph-tam:not([hidden]) [data-r="sau"]'); await p.waitForTimeout(600); await anh(p, 'het'); can('hetTap', await p.evaluate(() => __hotel.S.phim.xong[1] && __hotel.S.phim.thu[1] && /1\/12/.test(document.querySelector('.ph-kq').textContent)) === true); can('hetTran', await tran(p));
    await p.evaluate(() => { clearInterval(__may); document.querySelector('.ph-tam [data-r="ve"]').click(); }); await p.waitForTimeout(1600); await anh(p, 've'); can('moCua', await p.evaluate(() => __hotel.hotelOpen() && __hotel.S.coins >= 60 && Object.keys(__hotel.S.cards).length >= 4)); await p.evaluate(() => document.getElementById('ovBtn').click()); await p.waitForTimeout(900); can('chiMua', await p.evaluate(() => __hotel.Tut.step === 'buy')); await anh(p, 'mua'); can('nutTap2', await p.evaluate(() => /Tập 2/.test(document.getElementById('caChip').textContent)));
  };
  const lien = async (tu, den) => {
    const xong = {}, done = {}; for (let i = 1; i < tu; i++) { xong[i] = 1; done['c' + i] = 2; }
    const p = await trang(Object.assign({}, CU, { card: the, caDat: 12, phim: { xong, thu: Object.assign({}, xong), t: 0, b: 0 }, story: { done } })); await p.evaluate(() => { const best = {}; for (let i = 1; i <= 12; i++) best[i] = { sao: 2, diem: 500 }; localStorage.setItem('bk_ca_v1', JSON.stringify({ best })); });
    await p.goto(`${U}#tap${tu}`); await p.waitForFunction(() => window.__hotel && __hotel.Phim.mo); await p.evaluate(MAY, TOC); 
    for (let n = tu; n <= den; n++) { if (n === 12) { await p.waitForFunction(() => __hotel.Phim._.P && __hotel.Phim._.P.F && /等她长大/.test(document.querySelector('.ph-ke.on')?.textContent), null, { timeout: 60000 }); await p.waitForTimeout(200); await anh(p, 'ket'); }
      await p.waitForFunction(n => { const e = document.querySelector('.ph:not([hidden]) .ph-tam:not([hidden]) .ph-kq h2'); return e && (n < 12 ? e.textContent === `Hết tập ${n}` : /đọc hết/.test(e.textContent)); }, n, { timeout: 60000 }); res.qua = (res.qua || 0) + 1; if (n < den) await p.evaluate(() => document.querySelector('.ph-tam [data-r="sau"]').click()); }
    if (den < 12) return p.evaluate(() => { __hotel.Phim._.an(); });
    await p.waitForTimeout(500); await anh(p, 'hettruyen'); can('docHet', await p.evaluate(() => Object.keys(__hotel.S.phim.thu).length)); can('sao', await p.evaluate(() => [__hotel.S.star, __hotel.S.lv]));
    await p.evaluate(() => { clearInterval(__may); document.querySelector('.ph-tam [data-r="thu"]').click(); }); await p.waitForSelector('.ph-tapds'); await p.waitForTimeout(400); await anh(p, 'ds'); can('dsTran', await tran(p)); await p.evaluate(() => document.querySelector('.ph-tam [data-r="ve"]').click()); await p.waitForTimeout(800); can('veKS', await p.evaluate(() => !__hotel.Phim.mo && !document.body.classList.contains('ph-on')));
  };
  const le = async () => {
    /* hết tập 6, chưa có thẻ → màn thẻ; đã qua tập 1–6 */
    const s6 = {}, t6 = {}; for (let i = 1; i <= 6; i++) { s6[i] = 1; t6[i] = 1; } const p = await trang(Object.assign({}, CU, { caDat: 6, phim: { xong: s6, thu: t6, t: 0, b: 0 }, story: { done: { c1: 2, c2: 2, c3: 2, c4: 2, c5: 2, c6: 2 } } }), () => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, o) { return /webgl/.test(k) ? null : g.call(this, k, o); }; });
    await p.goto(U + '#phim'); await p.waitForSelector('.ph-tapds [data-t="7"]'); await p.waitForTimeout(400); await anh(p, 'ds6'); await p.evaluate(() => document.querySelector('.ph-tapds [data-t="7"]').click()); await p.waitForTimeout(1200); await anh(p, 'the'); can('the', await p.evaluate(() => !__hotel.Phim.mo && /6 tập cuối/.test(document.body.innerText)));
    /* máy không vẽ được 3D: xem lại tập 2 bằng ảnh bìa */
    await p.evaluate(() => { document.querySelectorAll('.ov.on').forEach(o => o.classList.remove('on')); }); await p.evaluate(() => { __hotel.Phim.xem(2); }); await p.evaluate(MAY, 1); await p.waitForSelector('.ph-bb.on, .ph-ke.on'); await p.waitForTimeout(400); await anh(p, 'k3d'); await p.evaluate(MAY, 30); await p.waitForFunction(() => /Hết tập 2/.test(document.querySelector('.ph-tam').textContent)); can('khong3D', true);
    /* rời giữa chừng rồi mở lại: vẫn ở đúng tập */
    await p.evaluate(() => { clearInterval(__may); document.querySelector('.ph-tam [data-r="ve"]').click(); }); await p.waitForTimeout(500);
    const q = await trang(null, () => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, o) { return /webgl/.test(k) ? null : g.call(this, k, o); }; }); await q.goto(U); await q.waitForSelector('.ph:not([hidden]) .ph-ten .ph-nut'); await q.evaluate(MAY, TOC); await q.waitForSelector('.ph:not([hidden]) .thu'); await q.evaluate(() => clearInterval(__may)); await q.waitForTimeout(300); await q.evaluate(() => document.querySelector('.ph-ra').click()); await q.waitForTimeout(900); await anh(q, 'roi'); can('roi', await q.evaluate(() => !__hotel.Phim.mo && /Tập 1/.test(document.getElementById('caChip').textContent) && document.getElementById('caChip').offsetWidth > 0));
    /* trượt ca trực: lần 1 chỉ mời thử lại, lần 2 cho xem tiếp chuyện */
    const s = await trang(Object.assign({}, CU, { caDat: 1, phim: { xong: { 1: 1 }, thu: { 1: 1 }, t: 0, b: 0 }, story: { done: { c1: 2 } } }), () => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, o) { return /webgl/.test(k) ? null : g.call(this, k, o); }; });
    await s.goto(U + '#tap2'); await s.waitForFunction(() => window.__hotel && __hotel.Phim.mo); await s.evaluate(MAY, 30); const dong = async () => { await s.waitForFunction(() => __hotel.Phim.choTro && !document.getElementById('evt').hidden); await s.waitForTimeout(600); await s.evaluate(() => document.getElementById('evtClose').click()); };
    await dong(); await s.waitForSelector('.ph-tam:not([hidden]) [data-r="lai"]'); await s.waitForTimeout(300); const l1 = await s.evaluate(() => !document.querySelector('.ph-tam [data-r="qua"]')); await anh(s, 'truot'); await s.evaluate(() => document.querySelector('.ph-tam [data-r="lai"]').click()); await dong();
    await s.waitForFunction(() => /Hết tập 2/.test(document.querySelector('.ph-tam').textContent)); can('truot', l1);
    /* đã biết tiếng Trung: chọn trình độ */
    const r = await trang(null, () => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, o) { return /webgl/.test(k) ? null : g.call(this, k, o); }; }); await r.goto(U); await r.waitForSelector('.ph:not([hidden]) .ph-ten .ph-nut'); await r.evaluate(MAY, TOC); await r.waitForSelector('.ph:not([hidden]) .thu'); await r.evaluate(() => clearInterval(__may)); await r.waitForTimeout(300); await r.evaluate(() => [...document.querySelectorAll('.ph-lk')].find(x => /Chọn trình độ/.test(x.textContent)).click()); await r.waitForTimeout(900); await anh(r, 'trinhdo'); can('trinhDo', await r.evaluate(() => !document.getElementById('onb').hidden && !__hotel.Phim.mo));
  };
  const chay = { moi, cu: () => lien(2, 7), ket: () => lien(8, 12), le }, kq = await Promise.all((MUC ? [MUC] : Object.keys(chay)).map(k => chay[k]().then(() => true, e => { errs.push(k + ': ' + e.message.slice(0, 300)); return false; })));
  res.errs = errs; res.ext = ext; const phai = { moi: ['moThu', 'vaoCa', 'thuTran', 'hetTap', 'hetTran', 'moCua', 'chiMua', 'nutTap2'], cu: [], ket: ['dsTran', 'veKS'], le: ['the', 'khong3D', 'roi', 'truot', 'trinhDo'] };
  res.ok = kq.every(Boolean) && (MUC ? [MUC] : Object.keys(phai)).every(k => phai[k].every(x => res[x] === true)) && (res.qua || 0) === { cu: 6, ket: 5, moi: 0, le: 0, '': 11 }[MUC] && (MUC && MUC !== 'ket' || res.docHet === 12) && !errs.length && !ext.length;
  console.log(JSON.stringify(res)); await b.close(); process.exit(res.ok ? 0 : 1);
})().catch(e => { console.error(e); process.exit(1); });
