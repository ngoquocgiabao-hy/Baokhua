/* Kiểm màn soạn và thư viện của Lớp đua top: không mất bản nháp, nhập lại tệp vừa sửa, giữ thời gian câu, giáo trình chép về được đồng bộ.
   Cần wrangler dev ở http://127.0.0.1:8787, chạy như tools/test/lop-phong.js.
   node tools/test/lop-soan.js <rộng> <cao>     (LOP_HTML=<tệp> để chạy với một bản index.html khác)
   A. Giáo trình mới chỉ mới gõ cột nghĩa: về thư viện vẫn còn. Giáo trình chưa gõ gì thì vẫn tự dọn.
   B. Nhập tệp JSON hỏng, sửa rồi chọn lại đúng tệp đó: nhập được (giáo trình và bộ câu hỏi).
   C. Câu nhập có thời gian lạ (25 giây): ô Thời gian hiện đúng 25 giây.
   D. Giáo viên đã đăng ký: bấm Thêm ở thư viện, bấm Nhân bản thì giáo trình lên máy chủ, không chờ tới lúc sửa. */
'use strict';
const { chromium } = require('playwright'), fs = require('fs'), os = require('os'), path = require('path');
const W = +process.argv[2] || 390, H = +process.argv[3] || 844, B = 'http://127.0.0.1:8787', TEP = process.env.LOP_HTML;
const fails = [], errs = [], res = {};
const ok = (c, m) => { if (!c) fails.push(m); };
const GT = JSON.stringify({ ten: 'Giáo trình thử nhập', ngon_ngu: 'zh', bai: [{ ten: 'Bài 1', tu: [{ han: '护照', py: 'hu4zhao4', nghia: 'hộ chiếu' }] }] });
const BO = JSON.stringify({ ten: 'Bộ thử 25 giây', ngon_ngu: 'zh', cau: [{ cau_hoi: 'Câu thử', han: '你好', pinyin: 'nǐ hǎo', dap_an: ['xin chào', 'tạm biệt'], dung: 0, giay: 25 }] });

(async () => {
  const br = await chromium.launch(), tam = fs.mkdtempSync(path.join(os.tmpdir(), 'lop-soan-'));
  const buoc = async (ten, f) => { try { await f(); } catch (e) { fails.push(ten + ': lỗi chạy: ' + e.message.split('\n')[0]); } };
  const trang = async () => {
    const c = await br.newContext({ viewport: { width: W, height: H } }), p = await c.newPage(); p.setDefaultTimeout(8000);
    p.on('pageerror', e => errs.push(String(e))); p.on('dialog', d => d.accept());
    p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|fonts\.g|ERR_/.test(m.text())) errs.push(m.text()); });
    if (TEP) await p.route(u => u.origin === B && u.pathname === '/', r => r.fulfill({ contentType: 'text/html; charset=utf-8', body: fs.readFileSync(TEP, 'utf8') }));
    await p.goto(B + '/', { waitUntil: 'domcontentloaded' }); await p.waitForSelector('.tabs');
    return p;
  };
  const p = await trang();
  const gts = () => p.evaluate(() => Store.d.gts.map(g => g.ten));

  await buoc('A', async () => {
    await p.getByRole('button', { name: 'Giáo trình mới' }).click(); await p.waitForSelector('.it');
    await p.evaluate(() => { location.hash = '#'; }); await p.waitForSelector('.gtcard');
    ok(!(await gts()).includes('Giáo trình mới'), 'A: giáo trình trống không được dọn');
    await p.getByRole('button', { name: 'Giáo trình mới' }).click(); await p.waitForSelector('.it');
    await p.locator('.it .nv').first().fill('nhận phòng');
    await p.evaluate(() => { location.hash = '#'; }); await p.waitForSelector('.gtcard');
    ok((await gts()).includes('Giáo trình mới'), 'A: mới gõ cột nghĩa, về thư viện thì mất giáo trình');
  });

  for (const [ten, hash, noi, dem] of [['giáo trình', '#', GT, () => Store.d.gts.filter(g => g.ten === 'Giáo trình thử nhập').length], ['bộ câu hỏi', '#bo', BO, () => Store.d.sets.filter(s => s.ten === 'Bộ thử 25 giây').length]]) await buoc('B ' + ten, async () => {
    const tep = path.join(tam, ten === 'giáo trình' ? 'gt.json' : 'bo.json');
    await p.evaluate(x => { location.hash = x; }, hash); await p.waitForTimeout(500);
    const chon = async () => { const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.getByRole('button', { name: 'Nhập JSON' }).click()]); await fc.setFiles(tep); await p.waitForTimeout(500); };
    fs.writeFileSync(tep, noi.slice(0, -2)); await chon();
    ok(await p.evaluate(dem) === 0, 'B: tệp hỏng mà vẫn nhập ' + ten);
    // Trình duyệt không báo "change" khi ô chọn tệp còn giữ đúng tệp cũ.
    ok(await p.evaluate(() => [...document.querySelectorAll('input[type=file]')].every(i => !i.value)), 'B: ô chọn tệp còn giữ tệp cũ, chọn lại tệp vừa sửa không có gì xảy ra (' + ten + ')');
    fs.writeFileSync(tep, noi); await chon();
    ok(await p.evaluate(dem) === 1, 'B: không nhập được tệp đã sửa (' + ten + ')');
  });

  await buoc('C', async () => {
    await p.evaluate(bo => { importSets(JSON.parse(bo)); location.hash = '#sua/' + Store.d.sets[0].id; }, BO);
    await p.waitForSelector('details.q select');
    res.giay = await p.locator('details.q select').nth(2).evaluate(s => s.selectedOptions[0].textContent);
    ok(res.giay === '25 giây', 'C: câu 25 giây mà ô Thời gian hiện ' + res.giay);
  });

  await buoc('D', async () => {
    const q = await trang();
    await q.evaluate(() => Cloud.register('Thử soạn')); await q.evaluate(() => route()); await q.waitForSelector('.libit');
    const ten = await q.evaluate(() => GT_NGHE.find(g => g.soat).ten);
    await q.getByRole('button', { name: 'Thêm ' + ten, exact: true }).click();
    await q.waitForFunction(t => Store.d.gts[0].ten === t, ten); await q.waitForTimeout(400);
    await q.locator('.gtcard').first().getByRole('button', { name: 'Nhân bản' }).click();
    await q.waitForFunction(() => / \(bản sao\)$/.test(Store.d.gts[0].ten));
    let n = 0; for (let i = 0; i < 16 && n < 2; i++) { await q.waitForTimeout(400); n = (await q.evaluate(() => Cloud.api('/api/giao-trinh'))).ds.length; }
    res.len_may_chu = n; ok(n === 2, 'D: thêm và nhân bản 2 giáo trình mà máy chủ có ' + n);
    await q.evaluate(() => Cloud.remove());   // dọn dữ liệu thử
  });

  await br.close(); fs.rmSync(tam, { recursive: true, force: true });
  console.log(JSON.stringify({ size: W + 'x' + H, ...res, fails, errs }, null, 1));
  process.exit(fails.length || errs.length ? 1 : 0);
})();
