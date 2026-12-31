/* Kiểm nhập JSON có pinyin gõ số, tách âm tiết, phím mũi tên trên vòng 3D, điểm yếu của lớp, kiểu câu, đáp án trùng, nối lại sau kết quả.
   Cần wrangler dev ở http://127.0.0.1:8787, chạy như tools/test/lop-phong.js.
   node tools/test/lop-nhap.js <rộng> <cao>     (LOP_HTML=<tệp> để chạy với một bản index.html khác)
   A. Bộ câu hỏi, giáo trình nhập từ JSON ghi hu4zhao4: đổi ra dấu, câu thanh điệu không lộ đáp án.
   B. Tách âm tiết đúng chính tả: dàngāo = dàn + gāo; từ viết thiếu dấu cách âm vẫn tách được.
   C. Mở giáo trình 3D là phím ← → xoay được ngay.
   D. "Điểm yếu của lớp" không tính từ đã xoá khỏi giáo trình.
   E. Lần trước chỉ chọn Thanh điệu: mở thi đua giáo trình tiếng Anh vẫn có câu.
   F. Đáp án khác giống hệt đáp án đúng thì báo khi soạn; các bộ có sẵn không bị báo nhầm.
   G. Học viên xem kết quả xong, điện thoại rớt mạng rồi nối lại: lần sau mở trang không bị kéo về phòng cũ. */
'use strict';
const { chromium } = require('playwright'), fs = require('fs');
const W = +process.argv[2] || 390, H = +process.argv[3] || 844, B = 'http://127.0.0.1:8787', TEP = process.env.LOP_HTML;
const fails = [], errs = [], res = {};
const ok = (c, m) => { if (!c) fails.push(m); };

(async () => {
  const br = await chromium.launch();
  const buoc = async (ten, f) => { try { await f(); } catch (e) { fails.push(ten + ': lỗi chạy: ' + e.message.split('\n')[0]); } };
  const trang = async () => {
    const c = await br.newContext({ viewport: { width: W, height: H } }), p = await c.newPage(); p.setDefaultTimeout(8000);
    p.on('pageerror', e => errs.push(String(e))); p.on('dialog', d => d.accept());
    p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|WebSocket|fonts\.g|ERR_/.test(m.text())) errs.push(m.text()); });
    if (TEP) await p.route(u => u.origin === B && u.pathname === '/', r => r.fulfill({ contentType: 'text/html; charset=utf-8', body: fs.readFileSync(TEP, 'utf8') }));
    await p.addInitScript(() => localStorage.setItem('bk_lop_dy_phong', '2026-11-30'));
    return p;
  };
  const gv = await trang(); await gv.goto(B + '/', { waitUntil: 'domcontentloaded' });

  await buoc('A', async () => {
    res.A = await gv.evaluate(() => {
      importSets([{ ten: 'Nhập số', ngon_ngu: 'zh', cau: [{ loai: 'thanh_dieu', cau_hoi: 'x', han: '护照', pinyin: 'hu4zhao4' }, { loai: 'chon', cau_hoi: 'y', han: '', pinyin: 'lü3you2', dap_an: ['旅游', '护照'], dap_an_py: ['lv3you2', 'hu4zhao4'], dung: 0 }] }]);
      const q = prepQuestions(Store.d.sets[0]);
      importGt({ ten: 'GT số', ngon_ngu: 'zh', bai: [{ ten: 'Bài 1', tu: [{ han: '护照', py: 'hu4zhao4', nghia: 'hộ chiếu' }], cau: [] }] });
      return { dung: q[0].dap_an[q[0].dung], so: q[0].dap_an.filter(x => /\d/.test(x)).length, py: q[1].pinyin, da: q[1].dap_an_py.join(), gt: Store.d.gts[0].bai[0].tu[0].py };
    });
    ok(JSON.stringify(res.A) === JSON.stringify({ dung: 'hùzhào', so: 0, py: 'lǚyóu', da: 'lǚyóu,hùzhào', gt: 'hùzhào' }), 'A: ' + JSON.stringify(res.A));
  });

  await buoc('B', async () => {
    const T = { 'dàngāo': 'dan|gao', 'jīngāng': 'jin|gang', "xī'ān": 'xi|an', 'kěài': 'ke|ai', 'hǎiōu': 'hai|ou', 'nǚér': 'nü|er', 'nǎr': 'nar', 'yìdiǎnr': 'yi|dianr', 'yínháng': 'yin|hang', 'fángjiān': 'fang|jian', 'míngnián': 'ming|nian', 'ānquán': 'an|quan', 'èrshí': 'er|shi' };
    const sai = await gv.evaluate(T => Object.keys(T).filter(k => PY.syllables(k).map(y => y.base).join('|') !== T[k]).map(k => k + ' → ' + PY.syllables(k).map(y => y.base).join('|')), T);
    // Mọi từ trong giáo trình có sẵn: chữ Hán nào cũng được tô màu thanh, kể cả câu lẫn chữ Latinh (WiFi密码)
    res.B = await gv.evaluate(() => { const lech = []; let n = 0; GT_MAU.concat(GT_NGHE).forEach(g => { if (g.ngon_ngu && g.ngon_ngu !== 'zh') return; normGt(clone(g)).bai.forEach(b => [...b.tu, ...b.cau].forEach(w => { const c = [...w.han].filter(x => HAN.test(x)); if (!w.py || !c.length) return; n++; const mau = PY.colorHan(w.han, w.py).querySelectorAll('[class^=t]').length; if (mau !== c.length) lech.push(w.han + ' ' + w.py); })); }); return { n, lech }; });
    ok(!sai.length, 'B: ' + sai.join(', ')); ok(res.B.n > 100 && !res.B.lech.length, 'B: chữ Hán không được tô màu thanh: ' + res.B.lech.join(' | '));
  });

  await buoc('C', async () => {
    await gv.evaluate(() => { const tu = ['一', '二', '三', '四', '五'].map((han, i) => ({ id: 'tuso' + i, han, py: ['yī', 'èr', 'sān', 'sì', 'wǔ'][i], nghia: 'số ' + (i + 1) })); const g = normGt({ id: 'thunhap1', ten: 'Thử phím', ngon_ngu: 'zh', bai: [{ id: 'bai1', ten: 'Bài 1', tu, cau: [] }] }, true); Store.d.gts.unshift(g); Store.save(); location.hash = '#gt/thunhap1/bai1'; });
    await gv.locator('.r3-card').first().waitFor(); await gv.waitForTimeout(1200);
    const truoc = () => gv.evaluate(() => [...document.querySelectorAll('.r3-card')].findIndex(c => c.classList.contains('front')));
    const a = await truoc(); await gv.keyboard.press('ArrowRight'); await gv.waitForTimeout(1000); res.C = [a, await truoc()];
    ok(res.C[1] === res.C[0] + 1, 'C: thẻ trước mặt ' + res.C);
  });

  await buoc('D', async () => {
    await gv.evaluate(() => { for (let i = 0; i < 6; i++) Store.d.tk['thunhap1:daxoa' + i + ':nghia'] = [10, 0]; Store.d.tk['thunhap1:tuso1:nghia'] = [10, 4]; Store.save(); location.hash = '#gt/thunhap1'; });
    await gv.getByText('Thi đua cả giáo trình').waitFor(); await gv.waitForTimeout(400);
    res.D = await gv.evaluate(() => [...document.querySelectorAll('.card .chip.bad')].map(x => x.textContent));
    ok(res.D.length === 1 && /40% đúng/.test(res.D[0]), 'D: điểm yếu hiện ' + JSON.stringify(res.D));
  });

  await buoc('E', async () => {
    res.E = await gv.evaluate(() => {
      localStorage.setItem('bk_lop_setup', JSON.stringify({ n: 10, giay: 20, kieu: ['thanh'], uuTien: true }));
      const g = normGt({ ten: 'EN', ngon_ngu: 'en', bai: [{ ten: 'Lesson', tu: [['passport', 'hộ chiếu'], ['room', 'phòng'], ['key', 'chìa khoá'], ['towel', 'khăn tắm']].map(([han, nghia]) => ({ han, nghia })), cau: [] }] });
      Play.setup(g); const t = document.querySelector('.sheet .note').textContent, tat = document.querySelector('.sheetfoot .btn.pri').disabled; document.querySelector('.ov').remove(); return { t, tat };
    });
    ok(!res.E.tat && /12 câu/.test(res.E.t), 'E: ' + JSON.stringify(res.E));
  });

  await buoc('F', async () => {
    res.F = await gv.evaluate(() => ({ trung: checkQ(normQ({ cau_hoi: 'x', dap_an: ['phòng', 'phòng ', 'xe'], dung: 0 })), saiTrung: checkQ(normQ({ cau_hoi: 'x', dap_an: ['phòng', 'xe', 'xe'], dung: 0 })), mau: BO_MAU.flatMap(s => normSet(s).cau.map(checkQ)).filter(Boolean) }));
    ok(res.F.trung && !res.F.saiTrung && !res.F.mau.length, 'F: ' + JSON.stringify(res.F));
  });

  if (!TEP) await buoc('G', async () => {
    await gv.evaluate(() => { Store.d.sets.unshift(normSet({ id: 'thunoi1', ten: 'Thử nối', cau: [{ loai: 'chon', cau_hoi: 'Câu', han: '你好', pinyin: 'nǐ hǎo', dap_an: ['xin chào', 'tạm biệt'], dung: 0, giay: 30 }] })); Store.save(); location.hash = '#phong/thunoi1'; });
    await gv.waitForFunction(() => Host.st && Host.st.ready); const pin = await gv.evaluate(() => Host.st.pin), hs = await trang();
    const wss = []; await hs.routeWebSocket(/\/ws\//, ws => { const sv = ws.connectToServer(); wss.push(ws); ws.onMessage(m => sv.send(m)); sv.onMessage(m => ws.send(m)); });
    await hs.goto(B + '/#vao/' + pin, { waitUntil: 'domcontentloaded' });
    await hs.getByLabel('Tên gọi').fill('Bạn thử'); await hs.getByRole('button', { name: 'Vào phòng' }).click(); await hs.getByText('Bạn đã vào!').waitFor();
    await gv.evaluate(() => { Host.start(); Host.reveal(); Host.board(); Host.next(); }); await hs.getByText('Vô địch lớp!').waitFor();
    const n = wss.length; await wss[n - 1].close(); await hs.waitForTimeout(3000);
    res.G = { noiLai: wss.length > n, nho: await hs.evaluate(() => [sessionStorage.getItem('bk_lop_me'), localStorage.getItem('bk_lop_me')].filter(Boolean).length), man: await hs.evaluate(() => Player.st.phase) };
    ok(res.G.noiLai && !res.G.nho && res.G.man === 'het', 'G: ' + JSON.stringify(res.G));
  });

  ok(!errs.length, 'lỗi console: ' + errs.join(' | '));
  console.log(JSON.stringify({ kq: fails.length ? 'TRƯỢT' : 'ĐẠT', fails, res }, null, 1));
  await br.close(); process.exit(fails.length ? 1 : 0);
})();
