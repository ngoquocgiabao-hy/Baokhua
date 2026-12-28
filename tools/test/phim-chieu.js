/* Bản đang đăng: chỉ chiếu CHIEU tập đầu (hotel/phim.js), các tập sau ghi "đang quay".
   node tools/test/phim-chieu.js <thư mục ảnh> 390 844   (cần python3 -m http.server 8765 --bind 127.0.0.1 ở gốc repo)
Người mới đi trọn Tập 1: CHIEU=6 node tools/test/phim.js <thư mục ảnh> 390 844 moi. Ở đây: người đã xem hết các tập đang chiếu, danh sách tập, đường lẻ, Hành trình,
   dải tập ở trang chủ, mọi câu thoại có tiếng, trang chủ không hứa tập chưa có. Số tập lấy từ CHIEU ở index.html. */
'use strict';
const { chromium } = require('playwright'), fs = require('fs');
const OUT = process.argv[2] || 'tools/test/out', W = +process.argv[3] || 390, H = +process.argv[4] || 844, G = process.env.GOC || 'http://127.0.0.1:8765/', U = G + 'hotel/', L = [], sai = [];
const kiem = (n, ok, t = '') => { console.log((ok ? '✓ ' : '✗ ') + n + (t ? ' · ' + t : '')); if (!ok) sai.push(n); };
const CHIEU = +/const CHIEU = (\d+)/.exec(fs.readFileSync(require('path').join(__dirname, '../../index.html'), 'utf8'))[1], het = {}, chuong = {}; for (let i = 1; i <= CHIEU; i++) { het[i] = 1; chuong['c' + i] = 2; }
const CU = { lv: 1, tut: 'done', intro: true, coins: 100, pts: 60, star: 2, served: 3, answered: 3, correct: 3, cardV: 1, muted: true, ca: 1, caMo: 1, caDat: CHIEU, card: { until: Date.now() + 9e9, plan: '3m' }, phim: { xong: het, thu: het, t: 0, b: 0 }, story: { done: chuong } };
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const b = await chromium.launch(), ngoai = [];
  const trang = async s => { const c = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true }), p = await c.newPage(); p.setDefaultTimeout(50000); p.on('console', m => { if (m.type() === 'error' && !/WebGL context/.test(m.text())) L.push(m.text().slice(0, 200)); }); p.on('pageerror', e => L.push('PAGE ' + e.message)); c.on('request', r => { if (!/^(http:\/\/127\.0\.0\.1|https:\/\/baokhua\.com|data:|blob:|about:|https:\/\/fonts\.(googleapis|gstatic)\.com)/.test(r.url())) ngoai.push(r.url()); }); if (s) { await p.goto(G + '404.html'); await p.evaluate(s => localStorage.setItem('bk_hotel_v3', JSON.stringify(s)), s); } return p; };
  const anh = (p, n) => p.screenshot({ path: `${OUT}/chieu-${n}-${W}.jpg`, type: 'jpeg', quality: 84 });
  const vao = p => p.waitForFunction(() => window.__hotel && (!document.getElementById('boot') || document.getElementById('boot').classList.contains('done')));
  const cu = async () => {   // người đã xem hết các tập đang chiếu, có thẻ
    const p = await trang(CU); await p.goto(U); await vao(p); await p.waitForTimeout(700); kiem('Trang chủ và game cùng số tập đang chiếu', await p.evaluate(() => __hotel.Phim.CHIEU) === CHIEU, `${CHIEU} tập`);
    kiem('Nút chính thành ca trực', await p.evaluate(() => /Ca trực/.test(document.getElementById('caChip').textContent)));
    await p.evaluate(() => { __hotel.Phim.ds(); }); await p.waitForSelector('.ph-tapds [data-t="12"]'); await p.waitForTimeout(500); await anh(p, 'ds'); kiem(`Danh sách ghi ${12 - CHIEU} tập đang quay`, await p.evaluate(() => document.querySelectorAll('.ph-dq').length) === 12 - CHIEU);
    await p.evaluate(() => document.querySelector('.ph-tapds [data-t="12"]').click()); await p.waitForTimeout(400); kiem('Chạm tập đang quay chỉ báo, không mở', await p.evaluate(() => !!document.querySelector('.ph-tapds') && /đang quay/.test(document.body.innerText)));
    await p.evaluate(() => document.querySelector('.ph-tam [data-r="ve"]').click()); await p.waitForTimeout(500);
    await p.evaluate(() => { __hotel.Scene.flyTo('bay'); }); await p.waitForTimeout(2600); await anh(p, 'hanhtrinh'); kiem(`Hành trình đi tiếp chương ${CHIEU + 1}`, await p.evaluate(n => document.getElementById('jcard').textContent.includes('Chương ' + n) && document.getElementById('serveBtn').textContent.includes('chương ' + n), CHIEU + 1));
    await p.evaluate(() => document.getElementById('jcGo').click()); await p.waitForSelector('#story:not([hidden])'); kiem(`Mở được chương ${CHIEU + 1}`, true);
    const q = await trang(CU); await q.goto(U + '#tap' + (CHIEU + 2)); await q.waitForSelector('.ph-tapds [data-t="12"]'); kiem('Đường lẻ tới tập đang quay mở danh sách tập', true);
    await q.goto(G); await q.waitForTimeout(700); const t = await q.evaluate(() => document.body.textContent); kiem('Trang chủ không hứa 12 tập', !/12 tập|6 tập cuối/.test(t) && /Chơi tiếp/.test(t));
  };
  const chu = async () => {   // trang chủ: dải tập theo tiến độ, người mới và người đang xem dở
    const p = await trang(); await p.goto(G); await p.waitForSelector('.ep'); kiem('Người mới: đủ các tập đang chiếu, có ảnh bìa', await p.evaluate(async n => { const e = [...document.querySelectorAll('.ep[data-tap]')]; e.forEach(a => { a.querySelector('img').loading = 'eager'; }); await Promise.all(e.map(a => a.querySelector('img').decode())); return e.length === n && e.every((a, i) => a.getAttribute('href') === `hotel/#tap${i + 1}`); }, CHIEU));
    const q = await trang(Object.assign({}, CU, { card: null, phim: { xong: { 1: 1, 2: 1 }, thu: { 1: 1, 2: 1 }, t: 0, b: 0 } })); await q.goto(G); await q.waitForTimeout(500); kiem('Đang xem dở: dải tập chỉ đúng tập kế', await q.evaluate(() => { const e = n => document.querySelector(`.ep[data-tap="${n}"]`); return /đã xem/.test(e(2).textContent) && e(3).classList.contains('dang') && /xem tiếp/.test(e(3).textContent) && e(5).getAttribute('href') === 'hotel/#tap3'; }));
    await q.evaluate(() => { document.querySelector('.eps').scrollIntoView({ block: 'center', behavior: 'instant' }); }); await q.waitForTimeout(900); await anh(q, 'daitap'); kiem('Trang chủ không tràn ngang', await q.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    const m = await trang(); await m.goto(U + '#tap4'); await m.waitForSelector('.ph:not([hidden]) .ph-ten .ph-nut'); await m.waitForTimeout(300); kiem('Người mới bấm Tập 4 thì vào Tập 1', await m.evaluate(() => /tập 1/i.test(document.querySelector('.ph-ten').textContent)));
  };
  const tieng = async () => { const p = await trang(CU); await p.goto(U); await p.waitForFunction(() => window.BKGiong && window.BKPhim); const thieu = await p.evaluate(async n => { const t = []; for (const T of BKPhim.TAP.slice(0, n)) for (const b of T.buoc) for (const o of b.phim || []) { const v = o[0] === 'noi' || o[0] === 'kin' ? o[1] : o[0] === 'ke' ? o[2] : o[0] === 'viet' && /^(ba|batre)$/.test(o[1]) ? o[1] : ''; if (!v) continue; const z = o[0] === 'ke' ? o[1] : o[2], g = BKGiong[(v === 'lamao' ? 'lam' : v) + '|' + z]; if (!g || !(await fetch('phim/giong/' + g[0], { method: 'HEAD' })).ok) t.push(v + '|' + z); } return t; }, CHIEU); kiem('Mọi câu thoại của các tập đang chiếu đều có tiếng', !thieu.length, thieu.slice(0, 4).join(' / ')); };
  const viec = { cu, chu, tieng }, chi = process.argv[5]; await Promise.all(Object.keys(viec).filter(k => !chi || chi === k).map(k => viec[k]().catch(e => kiem(k, false, e.message.slice(0, 300)))));
  kiem('Không lỗi console', !L.length, L.slice(0, 3).join(' | ')); kiem('Không gọi máy chủ ngoài', !ngoai.length, ngoai.slice(0, 2).join(' ')); await b.close(); process.exit(sai.length ? 1 : 0);
})();
