/* Cảnh nói nằm giữa phim: mở game ở đúng bước {noi:…} của một tập, nói thật bằng giọng giả lập đưa vào micro, rồi truyện phải chạy tiếp.
   node tools/test/noi-phim.js <thư mục ảnh> 390 844 [tập 7|9|12]      (cần máy chủ tĩnh cổng 8765 ở gốc repo; trống = cả ba tập, chạy lần lượt)
   Bỏ qua cảnh nói ("Để sau") đã có trong tools/test/phim.js. */
'use strict';
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const [OUT = 'tools/test/out', W = 390, H = 844, CHI] = process.argv.slice(2), GOC = 'http://127.0.0.1:8765/', D = require('../../hotel/noi-data.js'), loi = [], sai = [], KQ = (n, ok, t = '') => { console.log((ok ? '✓ ' : '✗ ') + n + (t ? ' · ' + t : '')); if (!ok) sai.push(n); };
globalThis.window = globalThis; require('../../hotel/phim-data.js'); const TAP = globalThis.BKPhim.TAP;
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const n of CHI ? [+CHI] : [9, 12, 7]) {
    const buoc = TAP[n - 1].buoc.findIndex(x => x.noi), ma = TAP[n - 1].buoc[buoc].noi, xong = {}, done = {}; for (let i = 1; i < n; i++) { xong[i] = 1; done['c' + i] = 2; }
    const cx = await b.newContext({ viewport: { width: +W, height: +H }, isMobile: true, hasTouch: true, locale: 'vi-VN' }), p = await cx.newPage(); p.setDefaultTimeout(60000); await p.addInitScript(() => { window.BK_CHIEU = 12; });
    p.on('console', m => { if (m.type() === 'error' && !/WebGL context/.test(m.text())) loi.push(`tập ${n}: ${m.text().slice(0, 200)}`); }); p.on('pageerror', e => loi.push(`tập ${n}: ${e.message}`)); cx.on('request', r => { const u = r.url(); if (/^https?:/.test(u) && !u.startsWith(GOC)) loi.push('gọi ra ngoài ' + u); });
    await p.addInitScript(() => { window.__tep = null; let ctx = null; if (navigator.mediaDevices) navigator.mediaDevices.getUserMedia = async () => { ctx = ctx || new AudioContext(); await ctx.resume(); const o = ctx.createMediaStreamDestination(); if (window.__tep) { const s = ctx.createBufferSource(); s.buffer = await ctx.decodeAudioData(window.__tep.slice(0)); s.connect(o); s.start(ctx.currentTime + .45); window.__tep = null; } return o.stream; }; });
    await p.goto(GOC + '404.html'); await p.evaluate(s => { localStorage.setItem('bk_hotel_v3', JSON.stringify(s)); }, { lv: 1, tut: 'done', intro: true, coins: 300, pts: 60, star: 2, served: 5, answered: 5, correct: 5, cardV: 1, muted: true, card: { until: Date.now() + 9e9, plan: '3m' }, caDat: 12, phim: { xong, thu: Object.assign({}, xong), t: n, b: buoc }, story: { done } });
    await p.goto(`${GOC}hotel/#tap${n}`); await p.waitForFunction(() => { const f = document.getElementById('evtFrame'); return f && /noi\.html/.test(f.src) && f.contentWindow.__noi; }); const f = p.frames().find(x => /noi\.html/.test(x.url())), xu = await p.evaluate(() => __hotel.S.coins);
    await f.waitForSelector('#nghe'); await f.waitForFunction(() => document.body.classList.contains('co3d'), null, { timeout: 40000 }).catch(() => {}); await p.waitForTimeout(900); await p.screenshot({ path: `${OUT}/noi-phim-${n}-mo-${W}.jpg`, type: 'jpeg', quality: 85 }); await f.click('#nghe'); await f.evaluate(() => __noi.May.tai());
    for (const [i, l] of D.CANH[ma].luot.entries()) {
      await f.waitForSelector('#mic', { timeout: 60000 }); const d = fs.readFileSync(path.resolve(__dirname, `../../hotel/noi/tieng/${l.chon[0].id}.mp3`)).toString('base64'); await f.evaluate(d => { window.__tep = Uint8Array.from(atob(d), x => x.charCodeAt(0)).buffer; }, d); await f.click('#mic'); await f.waitForFunction(i => __noi.G.kq[i], i, { timeout: 30000 });
      const r = await f.evaluate(i => ({ diem: __noi.G.kq[i].diem, tran: document.querySelector('#ngTiep') ? Math.round(document.querySelector('#ngTiep').getBoundingClientRect().bottom - innerHeight) : null }), i); KQ(`tập ${n} lượt ${i + 1}: ${l.chon[0].zh}`, r.diem >= 80 && !(r.tran > 0), JSON.stringify(r)); await p.waitForTimeout(300); if (!i) await p.screenshot({ path: `${OUT}/noi-phim-${n}-nx-${W}.jpg`, type: 'jpeg', quality: 85 }); await f.click('#ngTiep');
    }
    if (!D.CANH[ma].ngan) { await f.waitForSelector('#kTiep', { timeout: 60000 }); await p.waitForTimeout(1200); await p.screenshot({ path: `${OUT}/noi-phim-${n}-kq-${W}.jpg`, type: 'jpeg', quality: 85 }); await f.click('#kTiep'); }
    await p.waitForFunction(() => document.getElementById('evt').hidden, null, { timeout: 60000 }); const sau = await p.waitForFunction(b => __hotel.Phim.mo && (__hotel.S.phim.b > b || !__hotel.S.phim.t), buoc, { timeout: 30000 }).then(() => true, () => false); KQ(`tập ${n}: nói xong thì truyện chạy tiếp`, sau, `xu trong game +${await p.evaluate(x => __hotel.S.coins - x, xu)}`);
    await p.waitForTimeout(4200); await p.screenshot({ path: `${OUT}/noi-phim-${n}-sau-${W}.jpg`, type: 'jpeg', quality: 85 }); await cx.close();
  }
  await b.close(); KQ('Không lỗi console, không gọi máy chủ ngoài', !loi.length, loi.slice(0, 4).join(' | ')); process.exit(sai.length ? 1 : 0);
})().catch(e => { console.error(String(e.stack || e).slice(0, 900)); process.exit(1); });
