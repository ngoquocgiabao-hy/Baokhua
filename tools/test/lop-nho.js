/* Kiểm các chỗ hay vấp khi dạy bằng Lớp đua top: âm uốn lưỡi, hộp Thi đua, người vào giữa chừng, tổ, phím máy chiếu.
   Cần wrangler dev ở http://127.0.0.1:8787, chạy như tools/test/lop-phong.js.
   node tools/test/lop-nho.js <rộng> <cao>
   A. 哪儿 nǎr (ở đâu), 一点儿 yìdiǎnr (một chút): có câu thanh điệu, chữ Hán tô đủ màu, không báo "Pinyin chưa đúng".
   B. Thi đua giáo trình tiếng Anh xong, giáo trình tiếng Trung vẫn bật kiểu Thanh điệu.
   C. Mở hộp Thi đua rồi bấm Quay lại: hộp đóng, không đè lên màn khác.
   D. Vào phòng từ câu 2: báo cáo không tính câu 1 là sai; người có mặt mà bỏ câu vẫn bị tính.
   E. Mời Tổ 1 ra rồi thêm tổ: vẫn là Tổ 1, không thành "Tổ 2 (2)".
   F. Thầy cô đang bấm đáp án cho tổ đúng lúc học viên khác trả lời: lần bấm vẫn được nhận.
   G. Giữ phím → không nhảy qua mấy màn; Ctrl+P không đổi pinyin. */
'use strict';
const { chromium } = require('playwright');
const W = +process.argv[2] || 390, H = +process.argv[3] || 844, B = 'http://127.0.0.1:8787';
const fails = [], errs = [], res = {};
const ok = (c, m) => { if (!c) fails.push(m); };
const cau = [1, 2].map(i => ({ id: 'c' + i, loai: 'chon', cau_hoi: 'Câu thử ' + i, han: '你好', pinyin: 'nǐ hǎo', dap_an: ['xin chào', 'tạm biệt', 'cảm ơn', 'xin lỗi'], dung: 0, giay: 60 }));

(async () => {
  const br = await chromium.launch();
  const buoc = async (ten, f) => { try { await f(); } catch (e) { fails.push(ten + ': lỗi chạy: ' + e.message.split('\n')[0]); } };
  try {
    const c = await br.newContext({ viewport: { width: W, height: H } });
    await c.addInitScript(() => localStorage.setItem('bk_lop_dy_phong', '2026-11-30'));
    const p = await c.newPage();
    p.on('pageerror', e => errs.push(String(e)));
    p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|fonts\.g|ERR_/.test(m.text())) errs.push(m.text()); });
    p.on('dialog', d => d.accept());
    await p.goto(B + '/', { waitUntil: 'domcontentloaded' });
    await p.evaluate(cau => {
      const bai = (ds) => [{ ten: 'Bài 1', tu: ds.map(([han, py, nghia]) => ({ han, py, nghia })), cau: [] }];
      const zh = normGt({ ten: 'Thử Trung', ngon_ngu: 'zh', bai: bai([['哪儿', 'nǎr', 'ở đâu'], ['一点儿', 'yìdiǎnr', 'một chút'], ['玩儿', 'wánr', 'chơi'], ['你好', 'nǐ hǎo', 'xin chào']]) });
      const en = normGt({ ten: 'Thử Anh', ngon_ngu: 'en', bai: bai([['one', '', 'một'], ['two', '', 'hai'], ['three', '', 'ba'], ['four', '', 'bốn']]) });
      zh.id = 'thuzh0001'; en.id = 'thuen0001'; Store.d.gts.unshift(zh, en); Store.d.sets.unshift({ id: 'thunho01', ten: 'Bộ thử', ngon_ngu: 'zh', cau }); Store.save();
    }, cau);

    await buoc('A', async () => {
      res.A = await p.evaluate(() => ({ thanh: gtBank(Store.gt('thuzh0001'), { kieu: ['thanh'] }).length, loi: checkQ(normQ({ loai: 'thanh_dieu', han: '哪儿', pinyin: 'nǎr' })),
        mau: ['哪儿|nǎr', '一点儿|yìdiǎnr', '女儿|nǚ\'ér', '一会儿见|yíhuìr jiàn'].map(x => { const [a, b] = x.split('|'); return [...PY.colorHan(a, b).querySelectorAll('[class^=t]')].map(e => e.className).join(' '); }) }));
      ok(res.A.thanh === 4, 'A: chỉ ' + res.A.thanh + '/4 từ có câu thanh điệu'); ok(!res.A.loi, 'A: ' + res.A.loi);
      ok(res.A.mau.join('|') === 't3 t3|t4 t3 t3|t3 t2|t2 t4 t4 t4', 'A: màu chữ Hán sai: ' + res.A.mau.join('|'));
    });
    await buoc('B', async () => {
      await p.evaluate(() => Play.setup(Store.gt('thuen0001'))); await p.locator('.sheet .btn.pri', { hasText: 'Mở phòng' }).click();
      await p.waitForFunction(() => Host.st && Host.st.ready);
      await p.evaluate(() => { Host.close(); location.hash = '#gt/thuzh0001'; }); await p.waitForFunction(() => !Host.st);
      await p.evaluate(() => Play.setup(Store.gt('thuzh0001')));
      res.B = await p.locator('.sheet button.on', { hasText: 'Thanh điệu' }).count(); ok(res.B === 1, 'B: kiểu Thanh điệu bị tắt sau khi chơi giáo trình tiếng Anh');
    });
    await buoc('C', async () => {
      ok(await p.locator('.sheet').count() === 1, 'C: hộp Thi đua không mở');
      await p.evaluate(() => { location.hash = '#bo'; }); await p.waitForTimeout(500);
      res.C = await p.locator('.sheet').count(); ok(res.C === 0, 'C: hộp Thi đua còn đè lên màn khác');
      await p.evaluate(() => document.querySelectorAll('.ov').forEach(x => x.remove()));
    });
    const mo = async () => { await p.evaluate(() => { if (Host.st) Host.close(); location.hash = '#'; }); await p.waitForFunction(() => !Host.st); await p.evaluate(() => { location.hash = '#phong/thunho01'; }); await p.waitForFunction(() => Host.st && Host.st.ready); };
    await buoc('D', async () => {
      await mo();
      res.D = await p.evaluate(() => {
        Host.join('hs-a', 'An', 'hs'); Host.join('hs-c', 'Chi', 'hs'); Host.start(); Host.answer('hs-a', 0, 0); Host.reveal(); Host.board();
        Host.join('hs-b', 'Bình', 'hs'); Host.next(); Host.answer('hs-a', 1, 0); Host.answer('hs-b', 1, 0); Host.reveal(); Host.end();
        const ph = Store.d.phien[0], st = sessionStats(ph); return { pct: st.pct, cau: st.perQ.map(x => x.pct), csv: csvStudents(ph).split('\r\n').find(x => x.includes('Bình')) };
      });
      // An 2/2, Chi 0/2 (có mặt, bỏ câu), Bình 1/1 → 3/5; câu 1: 1/2, câu 2: 2/3
      ok(res.D.pct === 60 && res.D.cau.join() === '50,67', 'D: tỉ lệ đúng ' + res.D.pct + '%, từng câu ' + res.D.cau); ok(/,1,1,100,/.test(res.D.csv) && /Chưa vào/.test(res.D.csv), 'D: CSV: ' + res.D.csv);
      await p.evaluate(() => { location.hash = '#bao-cao/' + Store.d.phien[0].id; }); await p.waitForTimeout(500);
      ok(await p.locator('td.n', { hasText: '1/1' }).count() === 1, 'D: bảng từng học viên không ghi 1/1');
      res.tran = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); ok(res.tran <= 0, 'D: báo cáo cuộn ngang ' + res.tran + 'px');
    });
    await buoc('E', async () => {
      await mo();
      res.E = await p.evaluate(() => { Host.addTeam(); Host.addTeam(); Host.kick([...Host.st.players.values()][0].pid); Host.addTeam(); return [...Host.st.players.values()].map(x => x.ten).sort().join(', '); });
      ok(res.E === 'Tổ 1, Tổ 2', 'E: tên tổ: ' + res.E);
    });
    await buoc('F', async () => {
      await p.evaluate(() => { Host.join('hs-a', 'An', 'hs'); Host.join('hs-b', 'Bình', 'hs'); Host.start(); });
      const nut = p.locator('.team button').first(); await nut.scrollIntoViewIfNeeded(); await p.waitForTimeout(400); const b = await nut.boundingBox();
      await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await p.mouse.down(); await p.evaluate(() => Host.answer('hs-a', 0, 0)); await p.mouse.up(); await p.waitForTimeout(100);
      res.F = await p.evaluate(() => [...Host.st.ans.keys()].filter(k => k.startsWith('to-')).length); ok(res.F === 1, 'F: mất lần bấm đáp án của tổ');
      ok(await p.locator('.team .done').count() === res.F, 'F: tổ đã chọn mà không hiện dấu ✓');
    });
    await buoc('G', async () => {
      await mo(); await p.evaluate(() => { document.activeElement && document.activeElement.blur(); Host.join('hs-a', 'An', 'hs'); Host.join('hs-b', 'Bình', 'hs'); });
      const py0 = await p.evaluate(() => Host.st.showPy); await p.keyboard.press('Control+p'); ok(await p.evaluate(() => Host.st.showPy) === py0, 'G: Ctrl+P đổi pinyin');
      await p.keyboard.down('ArrowRight'); for (let i = 0; i < 6; i++) { await p.waitForTimeout(200); await p.keyboard.down('ArrowRight'); } await p.keyboard.up('ArrowRight');
      res.G = await p.evaluate(() => Host.st.phase + Host.st.qi); ok(res.G === 'q0', 'G: giữ phím nhảy tới ' + res.G);
      await p.waitForTimeout(400); await p.keyboard.press('ArrowRight'); ok(await p.evaluate(() => Host.st.phase) === 'reveal', 'G: bấm phím bình thường không hiện đáp án');
    });
  } catch (e) { fails.push('Lỗi chạy: ' + e.message.split('\n')[0]); }
  await br.close();
  console.log(JSON.stringify({ man: W + 'x' + H, res, fails, errs }, null, 1));
  process.exit(fails.length || errs.length ? 1 : 0);
})();
