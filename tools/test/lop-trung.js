/* Kiểm câu tự sinh không có 2 đáp án cùng đúng, dòng trống không lên thẻ 3D, màn hình không tự tắt trong phòng chơi.
   Cần wrangler dev ở http://127.0.0.1:8787, chạy như tools/test/lop-phong.js.
   node tools/test/lop-trung.js <rộng> <cao>     (LOP_HTML=<tệp> để chạy mục A–C với một bản index.html khác)
   A. Câu thanh điệu: phương án sai không phải cách đọc cũng đúng (ní hǎo, bù shì / bú shì, xiānshēng); luôn đủ 4 phương án khác nhau.
   B. Hai từ trùng một nghĩa (công ty / doanh nghiệp, công ty) không đứng chung một câu hỏi.
   C. Dán từ vào giáo trình mới: 4 dòng trống sẵn có được thay, số từ đếm đúng, thẻ 3D không có thẻ trống.
   D. Giữ màn hình sáng: bật khi vào phòng, bật lại khi quay lại trang, nhả khi hết trận hoặc rời phòng. */
'use strict';
const { chromium } = require('playwright'), fs = require('fs');
const W = +process.argv[2] || 390, H = +process.argv[3] || 844, B = 'http://127.0.0.1:8787', TEP = process.env.LOP_HTML;
const fails = [], errs = [], res = {};
const ok = (c, m) => { if (!c) fails.push(m); };

(async () => {
  const br = await chromium.launch();
  const buoc = async (ten, f) => { try { await f(); } catch (e) { fails.push(ten + ': lỗi chạy: ' + e.message.split('\n')[0]); } };
  const trang = async () => {
    const c = await br.newContext({ viewport: { width: W, height: H } }), p = await c.newPage();
    p.on('pageerror', e => errs.push(String(e))); p.on('dialog', d => d.accept());
    p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|fonts\.g|ERR_/.test(m.text())) errs.push(m.text()); });
    if (TEP) await p.route(u => u.origin === B && u.pathname === '/', r => r.fulfill({ contentType: 'text/html; charset=utf-8', body: fs.readFileSync(TEP, 'utf8') }));
    await p.addInitScript(() => {
      localStorage.setItem('bk_lop_dy_phong', '2026-11-30');
      window.__sang = { giu: 0, lan: 0 };
      const wl = { request: async () => { const k = new EventTarget(); let nha = false; __sang.giu++; __sang.lan++; k.release = async () => { if (nha) return; nha = true; __sang.giu--; k.dispatchEvent(new Event('release')); }; window.__khoa = k; return k; } };
      Object.defineProperty(navigator, 'wakeLock', { configurable: true, get: () => wl });
    });
    await p.goto(B + '/', { waitUntil: 'domcontentloaded' });
    return p;
  };
  const gv = await trang();

  await buoc('A', async () => {
    res.thanh = await gv.evaluate(() => {
      // [chữ, pinyin đúng, các cách đọc cũng đúng]
      const T = [['你好', 'nǐ hǎo', ['ní hǎo']], ['很好', 'hén hǎo', ['hěn hǎo']], ['不是', 'bú shì', ['bù shì']], ['一起', 'yìqǐ', ['yīqǐ']], ['先生', 'xiānsheng', ['xiānshēng']], ['朋友', 'péngyou', ['péngyǒu']], ['我很好', 'wǒ hěn hǎo', ['wó hén hǎo', 'wǒ hén hǎo', 'wó hěn hǎo']]];
      const dinh = [], thieu = [];
      for (const [han, py, cungDung] of T) for (let i = 0; i < 300; i++) {
        const q = prepQuestions({ ngon_ngu: 'zh', cau: [{ loai: 'thanh_dieu', cau_hoi: 'x', han, pinyin: py }] })[0];
        if (q.dap_an[q.dung] !== py) thieu.push(han + ': sai đáp án đúng'); if (new Set(q.dap_an).size !== 4) thieu.push(han + ' ' + q.dap_an);
        const x = q.dap_an.find(a => cungDung.includes(a)); if (x) dinh.push(han + ' ' + x);
      }
      // Từ ngắn khó đủ phương án và mọi từ trong giáo trình mẫu vẫn phải có đủ 4 phương án.
      const moi = [{ han: '不', py: 'bù' }, { han: '一个', py: 'yí ge' }, { han: '吗', py: 'ma' }]; GT_MAU.concat(GT_NGHE).forEach(g => { if (g.ngon_ngu === 'zh' || !g.ngon_ngu) normGt(clone(g)).bai.forEach(b => moi.push(...b.tu)); });
      let n = 0; moi.forEach(w => { const o = PY.toneOptions(w.py, w.han); if (!o) return; n++; if (new Set(o.opts).size !== 4) thieu.push(w.han + ' ' + o.opts); });
      return { dinh: [...new Set(dinh)], soLan: dinh.length, thieu: [...new Set(thieu)], daKiem: n };
    });
    ok(!res.thanh.dinh.length, 'A: phương án sai cũng là cách đọc đúng: ' + res.thanh.dinh.join(', ')); ok(!res.thanh.thieu.length, 'A: không đủ 4 phương án: ' + res.thanh.thieu.join(' | ')); ok(res.thanh.daKiem > 50, 'A: kiểm quá ít từ');
  });

  await buoc('B', async () => {
    res.nghia = await gv.evaluate(() => {
      const g = normGt({ ten: 'Thử nghĩa', ngon_ngu: 'zh', bai: [{ ten: 'Bài 1', tu: [['公司', 'gōngsī', 'công ty'], ['企业', 'qǐyè', 'doanh nghiệp, công ty'], ['护照', 'hùzhào', 'hộ chiếu'], ['房间', 'fángjiān', 'phòng'], ['电梯', 'diàntī', 'thang máy'], ['早餐', 'zǎocān', 'bữa sáng']].map(([han, py, nghia]) => ({ han, py, nghia })) }] });
      const cap = [['công ty', 'doanh nghiệp, công ty'], ['公司', '企业']]; let dinh = 0, cau = 0;
      for (let i = 0; i < 60; i++) for (const c of gtBank(g)) { if (c.kieu === 'thanh') continue; cau++; if (cap.some(([a, b]) => c.q.dap_an.includes(a) && c.q.dap_an.includes(b) && [a, b].includes(c.q.dap_an[0]))) dinh++; }
      return { dinh, cau };
    });
    ok(res.nghia.cau > 500 && !res.nghia.dinh, 'B: ' + res.nghia.dinh + '/' + res.nghia.cau + ' câu có 2 đáp án cùng đúng');
  });

  await buoc('C', async () => {
    await gv.getByRole('button', { name: 'Giáo trình mới' }).click();
    await gv.locator('.items').first().waitFor();
    await gv.getByRole('button', { name: 'Dán nhiều dòng' }).first().click();
    await gv.locator('.sheet textarea').fill('护照 | hu4zhao4 | hộ chiếu\n房间 | fang2jian1 | phòng\n电梯 | dian4ti1 | thang máy\n早餐 | zao3can1 | bữa sáng\n毛巾 | mao2jin1 | khăn tắm');
    await gv.locator('.sheet').getByRole('button', { name: 'Thêm' }).click();
    await gv.waitForTimeout(600);
    res.dan = await gv.evaluate(() => ({ dau: Store.d.gts[0].bai[0].tu[0].han, so: Store.d.gts[0].bai[0].tu.length, id: Store.d.gts[0].id, bai: Store.d.gts[0].bai[0].id }));
    ok(res.dan.dau === '护照' && res.dan.so === 5, 'C: sau khi dán 5 từ có ' + res.dan.so + ' dòng, dòng đầu "' + res.dan.dau + '"');
    await gv.getByRole('button', { name: 'Thêm từ' }).first().click(); await gv.waitForTimeout(600);   // để lại 1 dòng trống
    await gv.evaluate(d => { location.hash = '#gt/' + d.id + '/' + d.bai; }, res.dan);
    await gv.locator('.r3-card').first().waitFor(); await gv.waitForTimeout(400);
    res.the = await gv.evaluate(() => ({ so: document.querySelectorAll('.r3-card').length, trong: [...document.querySelectorAll('.r3-card .hz')].filter(x => !x.textContent.trim()).length, dem: gtCount(Store.d.gts[0]).tu }));
    ok(res.the.so === 5 && !res.the.trong && res.the.dem === 5, 'C: thẻ 3D ' + JSON.stringify(res.the));
  });

  if (!TEP) await buoc('D', async () => {   // trang thay bằng LOP_HTML không nối được phòng chơi
    await gv.evaluate(() => { Store.d.sets.unshift(normSet({ id: 'thusang1', ten: 'Thử sáng', cau: [{ loai: 'chon', cau_hoi: 'Câu thử', han: '你好', pinyin: 'nǐ hǎo', dap_an: ['xin chào', 'tạm biệt'], dung: 0, giay: 20 }] })); Store.save(); location.hash = '#phong/thusang1'; });
    await gv.locator('.pinbig').waitFor(); await gv.waitForFunction(() => Host.st && Host.st.ready);
    const pin = await gv.locator('.pinbig').textContent(), hs = await trang(), sang = p => p.evaluate(() => __sang.giu);
    await hs.goto(B + '/#vao/' + pin); await hs.reload();
    await hs.getByLabel('Tên gọi').fill('Bạn thử'); await hs.getByRole('button', { name: 'Vào phòng' }).click();
    await hs.getByText('Bạn đã vào!').waitFor({ timeout: 8000 });
    res.sang = { gv: await sang(gv), hs: await sang(hs) };
    await hs.evaluate(() => __khoa.release()); await hs.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await hs.waitForTimeout(200);
    res.sang.hsQuayLai = await sang(hs);
    await gv.locator('.batdau').click(); await hs.locator('.pgrid .opt').first().click();
    await gv.getByRole('button', { name: 'Bảng xếp hạng' }).waitFor({ timeout: 8000 }); await gv.waitForTimeout(1200);   // máy giáo viên bỏ lần bấm quá sát lúc tự hiện đáp án
    await gv.getByRole('button', { name: 'Bảng xếp hạng' }).click(); await gv.waitForTimeout(600);
    await gv.getByRole('button', { name: 'Xem kết quả' }).click(); await hs.getByText('Vô địch lớp!').waitFor();
    res.sang.hsHet = await sang(hs);
    await gv.evaluate(() => { location.hash = '#'; }); await gv.locator('.hero').waitFor(); res.sang.gvRoi = await sang(gv);
    ok(JSON.stringify(res.sang) === JSON.stringify({ gv: 1, hs: 1, hsQuayLai: 1, hsHet: 0, gvRoi: 0 }), 'D: giữ màn hình sáng ' + JSON.stringify(res.sang));
  });

  ok(!errs.length, 'lỗi console: ' + errs.join(' | '));
  console.log(JSON.stringify({ kq: fails.length ? 'TRƯỢT' : 'ĐẠT', fails, res }, null, 1));
  await br.close(); process.exit(fails.length ? 1 : 0);
})();
