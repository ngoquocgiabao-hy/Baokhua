/* Các ca trục trặc của cảnh nói: bị chặn micro (chơi bằng cách chạm), nói câu khác, im lặng, mất mạng lúc tải máy chấm, mở trong khung của phim.
   node tools/test/noi-loi.js <thư mục ảnh>   (máy chủ tĩnh ở gốc repo, cổng 8765) */
'use strict';
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), OUT = process.argv[2] || 'tools/test/out', GOC = process.env.GOC || 'http://127.0.0.1:8765/hotel/', T = path.resolve(__dirname, '../../hotel/noi/tieng'); let sai = 0; const kiem = (n, ok, t = '') => { console.log((ok ? '✓ ' : '✗ ') + n + (t ? ' · ' + t : '')); if (!ok) sai++; };
const MIC = () => { window.__tep = null; let ctx; navigator.mediaDevices.getUserMedia = async () => { if (window.__cam) throw new DOMException('x', 'NotAllowedError'); ctx = ctx || new AudioContext(); await ctx.resume(); const o = ctx.createMediaStreamDestination(); if (window.__tep) { const s = ctx.createBufferSource(); s.buffer = await ctx.decodeAudioData(window.__tep.slice(0)); s.connect(o); s.start(ctx.currentTime + .4); window.__tep = null; } return o.stream; }; };
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const mo = async (q = '', truoc) => { const cx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }), p = await cx.newPage(); p.loi = []; p.on('pageerror', e => p.loi.push(String(e))); await p.addInitScript(MIC); if (truoc) await truoc(p, cx); await p.goto(GOC + 'noi.html?phang=1' + q); return p; };
  const nap = (p, f) => p.evaluate(d => { window.__tep = Uint8Array.from(atob(d), x => x.charCodeAt(0)).buffer; }, fs.readFileSync(path.join(T, f)).toString('base64')), xong = p => p.waitForFunction(() => !__noi.G.dangThu, null, { timeout: 15000 });
  await Promise.all([
    (async () => {   // chặn micro → chạm để chơi
      const p = await mo('', p => p.addInitScript(() => { window.__cam = 1; })); await p.click('#nghe'); await p.waitForSelector('#chamThoi'); await p.screenshot({ path: path.join(OUT, 'noi-chanmic.png') }); await p.click('#chamThoi');
      for (let i = 0; i < 6; i++) { await p.waitForSelector('[data-chon]', { timeout: 20000 }); await p.click('[data-chon] >> nth=' + (i % 2)); await p.waitForFunction(n => __noi.G.i > n || __noi.G.t, i, { timeout: 20000 }); }
      await p.waitForSelector('#kq:not([hidden])', { timeout: 20000 }); kiem('Chặn micro: chơi chạm tới hết, không có điểm giọng', await p.evaluate(() => __noi.G.t.tong === null && !document.querySelector('#kKhoe')) && !p.loi.length, p.loi.join());
    })(),
    (async () => {   // nói câu khác, rồi im lặng, rồi nói đúng
      const p = await mo(); await p.click('#nghe'); await p.waitForSelector('#mic', { timeout: 20000 }); await p.evaluate(() => __noi.May.tai()); await nap(p, 's3.mp3'); await p.click('#mic'); await p.waitForSelector('#mic.dang'); await xong(p); await p.waitForFunction(() => /nghe được|nghe ra/.test((document.querySelector('#micT') || {}).textContent || ''), null, { timeout: 15000 });
      kiem('Nói câu khác: sếp hỏi lại, không cho điểm', await p.evaluate(() => !__noi.G.kq.length && __noi.G.hut === 1), await p.evaluate(() => document.querySelector('#micT').textContent + ' | sếp: ' + document.querySelector('#loi').textContent)); await p.screenshot({ path: path.join(OUT, 'noi-hoilai.png') });
      await p.click('#mic'); await p.waitForSelector('#mic.dang'); await xong(p); kiem('Im lặng: nhắc nói to hơn', /Chưa nghe thấy/.test(await p.textContent('#micT')));
      await nap(p, '1b.mp3'); await p.click('#mic'); await p.waitForSelector('#mic.dang'); await xong(p); await p.waitForSelector('#ngTiep'); kiem('Nói lại đúng: nhận ra câu thứ hai', await p.evaluate(() => __noi.G.kq[0].c.id === '1b') && !p.loi.length, p.loi.join());
      await p.click('#ngBan'); await p.click('#ngLai'); await p.waitForSelector('#mic'); kiem('Nói lại chỉ còn một câu', await p.evaluate(() => document.querySelectorAll('.cau').length === 1));
    })(),
    (async () => {   // mất mạng khi tải máy chấm, rồi có mạng lại
      let dut = true; const p = await mo('', async (p, cx) => { await cx.route('**/nghe-enc.onnx.gz', r => dut ? r.abort() : r.continue()); }); await p.click('#nghe'); await p.waitForSelector('#mic', { timeout: 20000 }); await nap(p, '1a.mp3'); await p.click('#mic'); await p.waitForFunction(() => /chưa tải được/.test((document.querySelector('#micT') || {}).textContent || ''), null, { timeout: 20000 }); kiem('Mất mạng: báo rõ, không treo', true); dut = false;
      await nap(p, '1a.mp3'); await p.click('#mic'); await p.waitForSelector('#ngTiep', { timeout: 25000 }).then(() => kiem('Có mạng lại: chấm được', true), async () => kiem('Có mạng lại: chấm được', false, await p.textContent('#micT')));
    })(),
    (async () => {   // mở trong khung như phim
      const cx = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await cx.newPage(); await p.addInitScript(MIC); await p.route('**/khung-thu.html', r => r.fulfill({ contentType: 'text/html', body: '<body style="margin:0"><script>window.ds=[];addEventListener("message",e=>ds.push(e.data))</script><iframe allow="microphone" src="noi.html?in=1&phang=1&canh=venha" style="border:0;width:100vw;height:100vh"></iframe>' })); await p.goto(GOC + 'khung-thu.html');
      const f = p.frames().find(f => /noi\.html/.test(f.url())) || await p.waitForEvent('framenavigated').then(() => p.frames()[1]); await f.waitForSelector('#nghe'); await f.click('#nghe'); await f.waitForSelector('#mic', { timeout: 15000 }); await nap(f, 'v1.mp3'); await f.click('#mic'); await f.waitForSelector('#ngTiep', { timeout: 25000 }); await f.click('#ngTiep'); await p.waitForFunction(() => ds.some(d => d.kind === 'close'), null, { timeout: 8000 });
      const ds = await p.evaluate(() => ds.map(d => d.kind + (d.diem === undefined ? '' : ':' + d.canh + '=' + d.diem))); kiem('Trong khung phim: gửi điểm rồi đóng', ds.includes('ready') && ds.some(x => /^noi:venha=\d+/.test(x)), ds.join(', '));
    })(),
  ]);
  await b.close(); process.exit(sai ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
