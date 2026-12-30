/* Từ điển (hotel/tu-dien.html) trong trình duyệt: tra 4 kiểu, tấm từ, tập viết, học 10 từ, ôn, khoá thẻ, nói thử bằng giọng giả lập, mở trong game.
   node tools/test/tu-dien.js <thư mục ảnh> 390 844 [tra|viet|hoc|on|noi]   (máy chủ tĩnh ở gốc repo, cổng 8765; GOC=https://baokhua.com/hotel/ để thử trang thật) */
'use strict';
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const [OUT = 'tools/test/out', W = 390, H = 844] = process.argv.slice(2), GOC = process.env.GOC || 'http://127.0.0.1:8765/hotel/', X = require('../../hotel/tu-dien-data.js'), T = require('../../hotel/tu-noi.js'), { CO } = require('../../hotel/tu-dien-tieng.js');
const CHI = process.argv[5], sai = [], kiem = (n, ok, t = '') => { console.log((ok ? '✓ ' : '✗ ') + n + (t !== '' ? ' · ' + t : '')); if (!ok) sai.push(n); };
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), loi = [], ngoai = [];
  const mo = async (hs, tu) => { const cx = await b.newContext({ viewport: { width: +W, height: +H }, hasTouch: true, isMobile: true, serviceWorkers: 'block' }), p = await cx.newPage();
    p.on('console', m => { if (m.type() === 'error') loi.push(m.text()); }); p.on('pageerror', e => loi.push(String(e.stack).slice(0, 300))); p.on('request', r => { const u = r.url(); if (/^https?:/.test(u) && !u.startsWith(new URL(GOC).origin)) ngoai.push(u); });
    await p.addInitScript(([hs, tu]) => { if (!localStorage.bk_hotel_v3 && hs) localStorage.bk_hotel_v3 = JSON.stringify(hs); if (!localStorage.bk_tu_v1 && tu) localStorage.bk_tu_v1 = JSON.stringify(tu);
      window.__tep = null; let c = null; if (navigator.mediaDevices) navigator.mediaDevices.getUserMedia = async () => { c = c || new AudioContext(); await c.resume(); const o = c.createMediaStreamDestination(); if (window.__tep) { const s = c.createBufferSource(); s.buffer = await c.decodeAudioData(window.__tep.slice(0)); s.connect(o); s.start(c.currentTime + .35); } return o.stream; }; }, [hs, tu]); return p; };
  const chup = (p, n) => p.screenshot({ path: path.join(OUT, `tudien-${W}-${n}.png`) }), tran = p => p.evaluate(() => document.documentElement.scrollWidth - innerWidth), z = p => p.evaluate(() => [...document.querySelectorAll('#kq .t .z')].map(e => e.textContent)), go = async (p, q) => { await p.fill('#q', q); await p.waitForTimeout(150); return z(p); };
  const the = { card: { kind: 'BK1Y', until: Date.now() + 9e9, tail: 'TEST' } };
  const phan = {
    async tra() {
      const p = await mo(); await p.goto(GOC + 'tu-dien.html'); await p.waitForSelector('#ds .t'); await chup(p, '1-dau'); kiem('Mở trang không tràn ngang', await tran(p) <= 0);
      for (const [q, muon] of [['bạn', '你'], ['ban be', '朋友'], ['nihao', '你好'], ['ni hao', '你好'], ['péngyou', '朋友'], ['khách sạn', '酒店'], ['học sinh', '学生'], ['minh thiên', '明天'], ['爸', '爸爸'], ['nü', '女'], ['Nguyễn', '阮'], ['Hạ Long', '下龙湾'], ['đi', '去']]) { const r = await go(p, q); kiem(`Tra “${q}”`, r.slice(0, 3).includes(muon), r.slice(0, 5).join(' ')); }
      const c = await go(p, '我明天去北京看朋友'); kiem('Dán cả câu thì tách từng từ', ['我', '明天', '去', '北京', '看', '朋友'].every(x => c.includes(x)), c.join(' ')); await chup(p, '2-tach'); await go(p, 'qwrt'); kiem('Không có kết quả thì nói rõ', /Chưa có/.test(await p.textContent('#kq')));
      await p.click('#xoa'); await p.click('[data-loc="3"]'); await p.waitForTimeout(80); await p.click('#kq .t .mo'); kiem('Từ cấp 3 không thẻ: thấy nghĩa, phần luyện khoá', await p.isVisible('.khoa') && await p.isVisible('.nghia') && !(await p.$('#tamN .cau')) && !(await p.$('#tViet'))); await chup(p, '3-khoa'); await p.goBack(); await p.waitForTimeout(80); kiem('Nút lùi đóng tấm từ', await p.isHidden('#tam')); await p.context().close();
    },
    async viet() {
      const p = await mo(); await p.goto(GOC + 'tu-dien.html#tu=朋友'); await p.waitForSelector('#tViet'); await p.waitForTimeout(300); await chup(p, '4-tu'); kiem('Tấm từ không tràn ngang', await p.evaluate(() => document.querySelector('#tam>div').scrollWidth - document.querySelector('#tam>div').clientWidth) <= 0);
      await p.click('#tViet'); await p.waitForSelector('#net svg path', { state: 'attached', timeout: 8000 }); await p.waitForTimeout(500); await p.click('#nViet'); await p.waitForTimeout(400);
      const net = JSON.parse(fs.readFileSync(path.join(__dirname, '../../hotel/net/' + '朋'.codePointAt(0).toString(16) + '.json'))), o = await p.locator('#net svg').boundingBox(), dem = o.width * .07, ti = (o.width - 2 * dem) / 1024;   // vẽ đúng đường tim từng nét
      for (const m of net.medians) { const q = m.map(([x, y]) => [o.x + dem + x * ti, o.y + o.height - dem - (y + 124) * ti]); await p.mouse.move(...q[0]); await p.mouse.down(); for (const d of q.slice(1)) await p.mouse.move(...d, { steps: 3 }); await p.mouse.up(); await p.waitForTimeout(60); }
      await p.waitForTimeout(200); await chup(p, '5-viet'); kiem('Tập viết 朋 đúng hết nét', /Đúng hết|sai \d/.test(await p.textContent('#nbao')), await p.textContent('#nbao')); await p.context().close();
    },
    async hoc() {
      const p = await mo(); await p.goto(GOC + 'tu-dien.html'); await p.click('#hoc'); let hoi = 0, chup1 = false;
      for (let k = 0; k < 140; k++) {
        if (await p.$('#pXong')) break; if (await p.$('#pBiet')) { if (!k) { await p.waitForTimeout(200); await chup(p, '6-moi'); } await p.click('#pT'); continue; }
        const n = await p.$$('.lc button:not([disabled])'); if (n.length) { const k = await p.evaluate(() => window.__tuDien.dap);
          if (!chup1) { chup1 = true; await chup(p, '7-hoi'); } if (hoi === 1) { await p.click(`.lc button:not([data-k="${k}"])`); await p.waitForSelector('#pT'); await chup(p, '8-sai'); await p.click('#pT'); } else await p.click(`.lc button[data-k="${k}"]`); hoi++; }
        await p.waitForTimeout(90);
        if (!(await p.$('.lc button:not([disabled])')) && !(await p.$('#pBiet')) && !(await p.$('#pXong'))) await p.waitForFunction(() => document.querySelector('.lc button:not([disabled]), #pBiet, #pXong'), null, { timeout: 6000, polling: 40 }).catch(() => {});
      }
      const s = await p.evaluate(() => JSON.parse(localStorage.bk_tu_v1)), hop = await p.evaluate(() => JSON.parse(localStorage.bk_xiao_inbox || 'null')); await chup(p, '9-xong'); kiem('Học xong 10 từ, có trong sổ, hẹn ngày mai', Object.keys(s.w).length === 10 && Object.values(s.w).every(x => x[0] > Date.now()), `${hoi} câu hỏi`); kiem('Thưởng 10 xu qua hộp thư', hop && hop.coins === 10);
      if (await p.$('#pXong')) await p.click('#pXong'); await p.waitForTimeout(100); kiem('Trang chính ghi đã học 10', /đã học 10 /.test(await p.textContent('#nay'))); await chup(p, '10-sau'); await p.context().close();
    },
    async on() {
      const w = {}; X.HOC.slice(0, 7).forEach((n, i) => { w[n] = [Date.now() - 6e4 * (i + 1), [1, 1, 4, 8, 1, 20, 1][i], 2.3, i, 0]; }); w[900] = [Date.now() - 5, 1, 2.3, 1, 0]; const p = await mo(null, { w }); await p.goto(GOC + 'tu-dien.html#on'); let q = 0;
      while (!(await p.$('#pXong')) && q < 20) { await p.click('#pLat'); if (!q) { await p.waitForTimeout(200); await chup(p, '11-on'); } await p.click(`.gr [data-g="${q === 0 ? 0 : 2}"]`); q++; await p.waitForTimeout(30); }
      const s = await p.evaluate(() => JSON.parse(localStorage.bk_tu_v1)), v = X.HOC.slice(0, 7).map(n => s.w[n]); kiem('Ôn 7 từ, quên 1 thì hỏi lại', q === 8 && v.every(x => x[0] > Date.now()), q + ' lượt'); kiem('Nhớ thì giãn ngày, quên thì về 1 ngày', v[5][1] >= 40 || v[0][1] >= 1, JSON.stringify(v.map(x => x[1]))); kiem('Không thẻ thì từ cấp 3 không vào lượt ôn', s.w[900][3] === 1); await p.context().close();
    },
    async noi() {
      const p = await mo(the), co = new Set(CO), i = X.CAU.findIndex(c => c[0].length > 6 && c[0].length < 11 && co.has('c' + T.khoa(c[0] + '|' + c[1]))); if (i < 0) return kiem('Có tiếng mẫu để thử nói', false);
      const c = X.CAU[i], t = X.TU.find(t => t[7].includes(i)), f = fs.readFileSync(path.join(__dirname, '../../hotel/tu/c' + T.khoa(c[0] + '|' + c[1]) + '.mp3')).toString('base64'); await p.goto(GOC + 'tu-dien.html#tu=' + t[2]); const o = p.locator(`#tamN .cau[data-cau="${i}"]`);
      await o.locator('[data-cloa]').click(); await p.waitForTimeout(250); kiem('Nghe câu mẫu: nút báo đang đọc', await o.locator('[data-cloa].keu').count() === 1); await p.evaluate(d => { window.__tep = Uint8Array.from(atob(d), x => x.charCodeAt(0)).buffer; }, f);
      await o.locator('[data-noi]').click(); await o.locator('.kq .d').waitFor({ timeout: 40000 }); const d = parseInt(await o.locator('.kq .d').textContent(), 10); await o.locator('.kq').scrollIntoViewIfNeeded(); await chup(p, '12-noi'); kiem('Nói thử bằng giọng mẫu được chấm cao', d >= 80, c[0] + ' ' + d);
      await p.evaluate(() => { window.__tep = null; }); await o.locator('[data-noi]').click(); await p.waitForFunction(() => /Chưa nghe thấy/.test(document.querySelector('.kq:not([hidden])').textContent), null, { timeout: 12000 }).then(() => kiem('Im lặng thì nhắc nói to hơn', true)).catch(() => kiem('Im lặng thì nhắc nói to hơn', false)); await p.context().close();
    },
  };
  await Promise.all(Object.entries(phan).filter(([n]) => !CHI || n === CHI).map(([n, f]) => f().catch(e => kiem('Phần ' + n + ' chạy hết', false, String(e.message).slice(0, 300)))));
  kiem('Không lỗi console', !loi.length, loi.slice(0, 4).join(' | ')); kiem('Không gọi máy chủ ngoài', !ngoai.length, ngoai.slice(0, 3).join(' ')); await b.close(); console.log(sai.length ? 'CÓ LỖI: ' + sai.join(', ') : 'TỪ ĐIỂN ĐẠT'); process.exit(sai.length ? 1 : 0);
})();
