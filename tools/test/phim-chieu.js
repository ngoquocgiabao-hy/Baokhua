/* Bản đang đăng: chỉ chiếu CHIEU tập đầu (hotel/phim.js), các tập sau ghi "đang quay".
   node tools/test/phim-chieu.js <thư mục ảnh> 390 844   (cần python3 -m http.server 8765 --bind 127.0.0.1 ở gốc repo)
   Người mới đi trọn Tập 1 rồi nghe sếp gọi: CHIEU=1 node tools/test/phim.js <thư mục ảnh> 390 844 moi. Ở đây: người đã xem Tập 1, danh sách tập, đường lẻ #tap5, Hành trình, màn thẻ và trang chủ không hứa tập chưa có. */
'use strict';
const { chromium } = require('playwright'), fs = require('fs');
const OUT = process.argv[2] || 'tools/test/out', W = +process.argv[3] || 390, H = +process.argv[4] || 844, G = process.env.GOC || 'http://127.0.0.1:8765/', U = G + 'hotel/', L = [], sai = [];
const kiem = (n, ok, t = '') => { console.log((ok ? '✓ ' : '✗ ') + n + (t ? ' · ' + t : '')); if (!ok) sai.push(n); };
const CU = { lv: 0, tut: 'done', intro: true, coins: 100, pts: 20, star: 1, served: 3, answered: 3, correct: 3, cardV: 1, muted: true, ca: 1, caMo: 1, caDat: 1, phim: { xong: { 1: 1 }, thu: { 1: 1 }, t: 0, b: 0 }, story: { done: { c1: 1 } } };
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const b = await chromium.launch(), ngoai = [];
  const trang = async s => { const c = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true }), p = await c.newPage(); p.setDefaultTimeout(50000); p.on('console', m => { if (m.type() === 'error' && !/WebGL context/.test(m.text())) L.push(m.text().slice(0, 200)); }); p.on('pageerror', e => L.push('PAGE ' + e.message)); c.on('request', r => { if (!/^(http:\/\/127\.0\.0\.1|https:\/\/baokhua\.com|data:|blob:|about:|https:\/\/fonts\.(googleapis|gstatic)\.com)/.test(r.url())) ngoai.push(r.url()); }); if (s) { await p.goto(G + '404.html'); await p.evaluate(s => localStorage.setItem('bk_hotel_v3', JSON.stringify(s)), s); } return p; };
  const anh = (p, n) => p.screenshot({ path: `${OUT}/chieu-${n}-${W}.jpg`, type: 'jpeg', quality: 84 });
  const cu = async () => {   // người đã xem Tập 1
    const p = await trang(CU); await p.goto(U); await p.waitForFunction(() => window.__hotel && (!document.getElementById('boot') || document.getElementById('boot').classList.contains('done'))); await p.waitForTimeout(700);
    kiem('Nút chính thành ca trực', await p.evaluate(() => /Ca trực/.test(document.getElementById('caChip').textContent)));
    await p.evaluate(() => { __hotel.Phim.ds(); }); await p.waitForSelector('.ph-tapds [data-t="12"]'); await p.waitForTimeout(500); await anh(p, 'ds'); kiem('Danh sách ghi 11 tập đang quay', await p.evaluate(() => document.querySelectorAll('.ph-dq').length) === 11);
    await p.evaluate(() => document.querySelector('.ph-tapds [data-t="5"]').click()); await p.waitForTimeout(400); kiem('Chạm tập đang quay chỉ báo, không mở', await p.evaluate(() => !!document.querySelector('.ph-tapds') && /đang quay/.test(document.body.innerText)));
    await p.evaluate(() => document.querySelector('.ph-tam [data-r="ve"]').click()); await p.waitForTimeout(500);
    await p.evaluate(() => { __hotel.Scene.flyTo('bay'); }); await p.waitForTimeout(2600); await anh(p, 'hanhtrinh'); kiem('Hành trình đi tiếp chương 2', await p.evaluate(() => /Chương 2/.test(document.getElementById('jcard').textContent) && /chương 2/.test(document.getElementById('serveBtn').textContent)));
    await p.evaluate(() => document.getElementById('jcGo').click()); await p.waitForSelector('#story:not([hidden])'); kiem('Mở được chương 2', true);
    const q = await trang(CU); await q.goto(U + '#tap5'); await q.waitForSelector('.ph-tapds [data-t="12"]'); kiem('#tap5 mở danh sách tập', true);
    await q.goto(G); await q.waitForTimeout(700); const t = await q.evaluate(() => document.body.textContent); kiem('Trang chủ không hứa 12 tập', !/12 tập|6 tập cuối|Sáu tập/.test(t) && /Chơi tiếp/.test(t));
  };
  const tieng = async () => { const p = await trang(CU); await p.goto(U); await p.waitForFunction(() => window.BKGiong); kiem('10 câu của bà ở Tập 1 đều có tiếng', await p.evaluate(() => Object.keys(BKGiong).filter(k => /^(ba|batre)\|/.test(k) && !/[\u4e00-\u9fff]/.test(k)).length) === 10); };
  const viec = { cu, tieng }, chi = process.argv[5]; await Promise.all(Object.keys(viec).filter(k => !chi || chi === k).map(k => viec[k]().catch(e => kiem(k, false, e.message.slice(0, 300)))));
  kiem('Không lỗi console', !L.length, L.slice(0, 3).join(' | ')); kiem('Không gọi máy chủ ngoài', !ngoai.length, ngoai.slice(0, 2).join(' ')); await b.close(); process.exit(sai.length ? 1 : 0);
})();
