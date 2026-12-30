/* Chạy trọn cảnh nói (hotel/noi.html) bằng giọng giả lập đưa vào micro.
   node tools/test/noi.js <thư mục ảnh> 390 844 [--cham 4] [--canh chao] [--giong <thư mục có <mã câu>.wav|mp3>] [--q phang=1|muc=0] [--phim]
   Cần máy chủ tĩnh ở gốc repo: python3 -m http.server 8765 --bind 127.0.0.1
   --q phang=1 thử lối dự phòng không có 3D (mặc định muc=0: 3D bản nhẹ vì máy dựng không có card đồ hoạ); --phim quay thử "Phim của bạn" ra noi-phim.webm
   Mặc định "người học" là giọng mẫu (điểm phải cao). Ảnh: 1-chuong, 2-goi, 3-nhanxet, 4-ketqua… */
'use strict';
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const A = process.argv.slice(2), opt = (n, d) => { const i = A.indexOf('--' + n); return i < 0 ? d : A[i + 1]; }, OUT = A[0] || 'tools/test/out', W = +A[1] || 390, H = +A[2] || 844, CHAM = +opt('cham', 1), CANH = opt('canh', 'sep730'), CHON = (opt('chon', '') || '').split(',').filter(Boolean), GIONG = opt('giong', path.resolve(__dirname, '../../hotel/noi/tieng')), Q = opt('q', 'muc=0'), PHIM = A.includes('--phim'), GOC = process.env.GOC || 'http://127.0.0.1:8765/hotel/';
const D = require('../../hotel/noi-data.js'), L = [], sai = []; const kiem = (n, ok, them = '') => { L.push((ok ? '✓ ' : '✗ ') + n + (them ? ' · ' + them : '')); if (!ok) sai.push(n); };
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), cx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'vi-VN' }), p = await cx.newPage(), loi = [], ngoai = [];
  p.on('console', m => { if ((m.type() === 'error' || m.type() === 'warning') && !/GL Driver Message|GPU stall/.test(m.text())) loi.push(m.text()); }); p.on('pageerror', e => loi.push(String(e))); p.on('request', r => { const u = r.url(); if (/^https?:/.test(u) && !u.startsWith(new URL(GOC).origin)) ngoai.push(u); });
  if (CHAM > 1) { const s = await cx.newCDPSession(p); await s.send('Emulation.setCPUThrottlingRate', { rate: CHAM }); }
  await p.addInitScript(() => {   // micro giả: phát tệp vào MediaStream đúng lúc trang bắt đầu nghe
    window.__tep = null; let ctx = null;
    navigator.mediaDevices.getUserMedia = async () => { ctx = ctx || new AudioContext(); await ctx.resume(); const o = ctx.createMediaStreamDestination(); if (window.__tep) { const s = ctx.createBufferSource(); s.buffer = await ctx.decodeAudioData(window.__tep.slice(0)); s.connect(o); s.start(ctx.currentTime + .45); window.__tep = null; } return o.stream; };
  });
  if (CANH !== 'sep730') await p.addInitScript(() => { try { const k = 'bk_hotel_v3', o = JSON.parse(localStorage.getItem(k) || '{}'); o.card = { until: Date.now() + 9e8 }; localStorage.setItem(k, JSON.stringify(o)); } catch (e) { } });   // cảnh theo nghề cần thẻ còn hạn
  const chup = n => p.screenshot({ path: path.join(OUT, `noi-${W}-${n}.png`) }), t0 = Date.now();
  await p.goto(GOC + 'noi.html?' + Q + (CANH === 'sep730' ? '' : '&canh=' + CANH)); await p.waitForSelector('#nghe'); if (!/phang/.test(Q)) { const c3 = await p.waitForFunction(() => document.body.classList.contains('co3d'), null, { timeout: 30000 }).then(() => true, () => false); kiem('Cảnh 3D mở được', c3); await p.waitForTimeout(900); } await p.waitForTimeout(400); await chup('1-chuong');
  await p.click('#nghe'); const C = D.CANH[CANH], thoi = []; let i = 0;
  await p.evaluate(() => __noi.May.tai()); kiem('Máy chấm tải xong', true, `${((Date.now() - t0) / 1000).toFixed(1)} giây kể từ lúc mở trang`);
  for (const l of C.luot) {
    if (i < 2) { await p.waitForTimeout(1500); await chup('2x-sepnoi' + i); } await p.waitForSelector('#mic', { timeout: 40000 }); if (!i) { await p.waitForTimeout(250); await chup('2-goi'); } if (l.phieu) await chup('2b-phieu');
    const c = l.chon.find(x => CHON.includes(x.id)) || l.chon[0], f = ['wav', 'mp3'].map(e => path.join(GIONG, c.id + '.' + e)).find(f => fs.existsSync(f)), d = fs.readFileSync(f).toString('base64');
    await p.evaluate(d => { window.__tep = Uint8Array.from(atob(d), x => x.charCodeAt(0)).buffer; }, d); await p.click('#mic');
    await p.waitForSelector('#mic.dang', { timeout: 8000 }); if (!i) { await p.waitForTimeout(900); await chup('2c-dangnghe'); } await p.waitForFunction(() => !__noi.G.dangThu, null, { timeout: 15000, polling: 60 }); thoi.push(await p.evaluate(() => __noi.G.ms || 0));
    const r = await p.evaluate(i => { const k = __noi.G.kq[i]; return k ? { id: k.c.id, diem: k.diem, am: k.am.map(a => a.py + (a.loi ? `!${a.loi}${a.ra ?? ''}` : '')).join(' ') } : { hut: document.querySelector('#micT').textContent }; }, i);
    kiem(`Lượt ${i + 1}: nói ${c.zh}`, r.id === c.id && r.diem >= (GIONG.includes('noi/tieng') ? 80 : 0), JSON.stringify(r)); if (!r.id) break;
    if (!i) { await p.waitForTimeout(300); await chup('3-nhanxet'); } const tran = await p.evaluate(() => [document.documentElement.scrollWidth - innerWidth, document.querySelector('#ngTiep').getBoundingClientRect().bottom - innerHeight, document.querySelector('#ban').scrollHeight - document.querySelector('#ban').clientHeight]); if (tran[0] > 0 || tran[1] > 0) kiem(`Lượt ${i + 1}: nút không tràn`, false, tran.join(','));
    await p.click('#ngTiep'); i++;
  }
  kiem('Chấm xong nhanh', Math.max(...thoi) < 2500, thoi.join(', ') + ' ms');
  if (!C.ngan && !sai.length) {
    await p.waitForFunction(() => !document.querySelector('#kPhimA') && document.querySelector('#goi:not([hidden])') && /cúp máy/.test(document.querySelector('#loi').textContent), null, { timeout: 30000 }).then(() => p.waitForTimeout(500)).then(() => chup('3x-cupmay')).catch(() => {}); await p.waitForSelector('#kq:not([hidden])', { timeout: 30000 }); await p.waitForTimeout(1300); await chup('4-ketqua'); const t = await p.evaluate(() => __noi.G.t); kiem('Có điểm', t.tong > 0, JSON.stringify(t));
    const kq = await p.$('#kq'); const cao = await kq.evaluate(e => e.scrollHeight); await p.setViewportSize({ width: W, height: Math.min(cao, 4200) }); await p.waitForTimeout(300); await chup('5-ketqua-het'); await p.setViewportSize({ width: W, height: H });
    await p.click('#kKhoe'); await p.waitForSelector('#hop img', { timeout: 15000 }); await p.waitForTimeout(400); await chup('6-anh'); const a = await p.evaluate(async () => { const r = await fetch(document.querySelector('#hop img').src), u = new Uint8Array(await r.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); }); fs.writeFileSync(path.join(OUT, 'noi-khoe.png'), Buffer.from(a, 'base64')); await p.click('#hDong');
    {   // mời gửi giọng cho Bảo: chat riêng, không phải nhóm chung; lời viết sẵn có câu cần nghe
      await p.click('#kBao'); await p.waitForSelector('#bMo'); await p.waitForTimeout(300); await chup('6b-guibao'); const m = await p.evaluate(() => ({ h: document.querySelector('#bMo').href, z: document.querySelector('#hop .the .z').textContent }));
      kiem('Mời gửi giọng mở chat riêng', !/zalo\.me\/(g\/|0|84)/.test(m.h) && (!/m\.me/.test(m.h) || decodeURIComponent(m.h).includes(m.z)), decodeURIComponent(m.h).slice(0, 200)); await p.click('#bThoi');
    }
    if (PHIM) {
      await p.click('#kPhim'); await p.waitForSelector('#phimC'); await p.waitForTimeout(5000); await chup('8-dangquay'); await p.waitForSelector('#phim video', { timeout: 200000 }); await p.waitForTimeout(600); await chup('9-phim');
      const v = await p.evaluate(async () => { const q = __noi.G.phim, u = new Uint8Array(await q.blob.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return { loai: q.loai, dai: q.dai, b: btoa(s) }; }); fs.writeFileSync(path.join(OUT, 'noi-phim.' + (/mp4/.test(v.loai) ? 'mp4' : 'webm')), Buffer.from(v.b, 'base64')); kiem('Quay được phim', v.b.length > 1e5, `${v.loai} ${v.dai.toFixed(1)} giây ${(v.b.length * .75 / 1e6).toFixed(1)} MB`); await p.click('#phimD');
    }
    const s = await p.$('[data-sua]'); if (s) { await s.click(); await p.waitForSelector('#lMau'); await p.waitForTimeout(300); await chup('7-sua'); }
  }
  kiem('Không lỗi console', !loi.length, loi.slice(0, 3).join(' | ')); kiem('Không gọi máy chủ ngoài', !ngoai.length, ngoai.slice(0, 3).join(' '));
  console.log(L.join('\n')); await b.close(); process.exit(sai.length ? 1 : 0);
})().catch(e => { console.log(L.join('\n')); console.error(e); process.exit(1); });
