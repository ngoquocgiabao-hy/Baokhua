/* Trang chủ rút gọn (28/12): độ dài trên điện thoại, cảnh "Sếp gọi lúc 7:30" ở màn 2, mục gấp mở được, link #id cũ còn chạy, nút hỏi riêng không dẫn vào nhóm chung.
   node tools/test/trang-chu.js <thư mục ảnh> 390 844        (cần máy chủ tĩnh; đổi trang bằng GOC=https://baokhua.com/) */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const A = process.argv.slice(2), OUT = A[0] || 'tools/test/out', W = +A[1] || 390, H = +A[2] || 844, GOC = process.env.GOC || 'http://127.0.0.1:8765/', DT = W < 900;
const L = [], sai = [], kiem = (n, ok, them = '') => { L.push((ok ? '✓ ' : '✗ ') + n + (them ? ' · ' + them : '')); if (!ok) sai.push(n); };
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch(), cx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: DT ? 2 : 1, isMobile: DT, hasTouch: DT, locale: 'vi-VN' }), loi = [], tai = [];
  const trang = async h => { const p = await cx.newPage(); p.on('pageerror', e => loi.push(String(e))); p.on('request', r => tai.push(r.url())); await p.goto(GOC + (h || '')); await p.waitForTimeout(900); return p; };
  const p = await trang(), man = () => p.evaluate(() => document.documentElement.scrollHeight / innerHeight);
  if (DT) { const m = await man(), tran = H < 700 ? 17 : 12.4;   // 01/01/2027: thêm mục "cả thành phố" (một màn) theo lời Bảo
    kiem('Trang ngắn', m <= tran, `${m.toFixed(1)} màn, trần ${tran}`); }
  const vt = await p.evaluate(() => ['sep-goi', 'game', 'goi-hoc', 've-minh', 'chon', 'lop-dua-top', 'hoi-dap', 'lien-he'].map(i => (document.getElementById(i).getBoundingClientRect().top + scrollY) / innerHeight));
  kiem('Đúng thứ tự, sếp gọi ở màn 2', vt.every((v, i) => !i || v > vt[i - 1]) && vt[0] < 1.5, vt.map(v => v.toFixed(1)).join(' '));
  kiem('Nút đầu trang vào cảnh nói', await p.evaluate(() => document.querySelector('.hero__cta a').getAttribute('href') === 'hotel/noi.html'));
  await p.evaluate(() => document.querySelector('#goi').scrollIntoView({ block: 'center', behavior: 'instant' })); await p.waitForTimeout(1400); await p.screenshot({ path: path.join(OUT, `trang-chu-sepgoi-${W}.png`) });
  kiem('Ảnh cuộc gọi tải được, bong bóng không tràn khung', await p.evaluate(() => { const g = document.querySelector('#goi').getBoundingClientRect(); return [...document.querySelectorAll('#goi img')].every(i => i.naturalWidth > 500) && [...document.querySelectorAll('.goi__loi')].every(e => { const r = e.getBoundingClientRect(); return r.left >= g.left && r.right <= g.right && r.top >= g.top && r.bottom <= g.bottom && e.scrollWidth <= e.clientWidth; }); }));
  await p.click('#goiNghe'); kiem('Chạm bong bóng nghe được câu sếp hỏi', await p.waitForFunction(() => document.querySelector('#goi').classList.contains('dang-noi'), null, { timeout: 3000 }).then(() => p.waitForFunction(() => !document.querySelector('#goi').classList.contains('dang-noi'), null, { timeout: 9000 })).then(() => tai.some(u => /tieng\/s1\.mp3/.test(u)), () => false));
  const gap = await p.evaluate(() => [...document.querySelectorAll('.gap')].map(g => g.id));
  kiem('Mục đang gấp không tải phim', !tai.some(u => /(city-tour|halong-|swim-card)[^/]*\.(mp4|webm)/.test(u)));
  for (const id of gap) {
    await p.evaluate(id => document.getElementById(id).scrollIntoView({ behavior: 'instant' }), id); await p.click(`#${id} .gap__bar`); await p.waitForTimeout(260);
    const m = await p.evaluate(id => { const g = document.getElementById(id); return { cao: g.offsetHeight, mo: g.querySelector('.gap__bar').getAttribute('aria-expanded'), tran: document.documentElement.scrollWidth - innerWidth }; }, id);
    await p.click(`#${id} .gap__bar`); const d = await p.evaluate(id => document.getElementById(id).offsetHeight, id);
    if (!(m.cao > 400 && m.mo === 'true' && m.tran <= 0 && d < 140)) kiem('Mục gấp ' + id, false, JSON.stringify(m) + ' đóng ' + d);
  }
  kiem('Mở đóng đủ các mục gấp', gap.length === 10 && !sai.some(s => /^Mục gấp/.test(s)), gap.length + ' mục');
  const moc = await p.evaluate(() => [...new Set([...document.querySelectorAll('a[href^="#"]')].map(a => a.getAttribute('href')).filter(h => h.length > 1 && !document.getElementById(h.slice(1))))]); kiem('Mọi link #id trong trang có đích', !moc.length, moc.join(' '));
  for (const h of ['#san-pham', '#hai-cua', '#ban-la-ai', '#lo-trinh', '#khai-giang', '#lop', '#lop-doanh-nghiep', '#hsk', '#pho-3d', '#cau']) {
    const q = await trang(h), r = await q.evaluate(h => { const e = document.getElementById(h.slice(1)), g = e.closest('.gap'), t = (e.offsetHeight ? e : g || e).getBoundingClientRect().top; return { mo: !g || g.classList.contains('mo'), t }; }, h); if (!r.mo || r.t < -90 || r.t > H * .6) kiem('Link ' + h, false, JSON.stringify(r)); await q.close();
  }
  kiem('Link #id cũ mở đúng mục', !sai.some(s => /^Link /.test(s)));
  const hoi = await p.evaluate(() => [...document.querySelectorAll('a')].filter(a => /^(Hỏi riêng|Nhắn riêng|Hỏi về)/.test(a.textContent.trim())).map(a => [a.textContent.trim(), a.href])); kiem('Nút hỏi riêng không dẫn vào nhóm, không lộ số', hoi.length >= 4 && hoi.every(x => /^https:\/\/(m\.me|zaloapp\.com)\//.test(x[1])), hoi.length + ' nút ' + hoi.filter(x => !/^https:\/\/(m\.me|zaloapp\.com)\//.test(x[1])).join(' | '));
  const q = await trang('membership.html'), m = await q.evaluate(() => [...document.querySelectorAll('[data-hoi],#bizZalo,#memZaloBtn')].map(a => a.href)); kiem('Trang Gói học: hỏi riêng đúng link', m.length === 4 && m.every(h => /^https:\/\/(m\.me|zaloapp\.com)\//.test(h)), m.length + ' nút');
  kiem('Không lỗi trang', !loi.length, loi.slice(0, 3).join(' | '));
  console.log(L.join('\n')); await b.close(); process.exit(sai.length ? 1 : 0);
})().catch(e => { console.log(L.join('\n')); console.error(e); process.exit(1); });
