/* Kiểm màn chơi Lớp đua top ở những lúc sát giờ và khi học viên khoá máy.
   Cần wrangler dev ở http://127.0.0.1:8787, chạy như tools/test/lop-phong.js.
   node tools/test/lop-gio.js <rộng> <cao>
   A. Học viên trả lời xong rồi khoá máy: tỉ lệ đúng không vượt 100%.
   B. Giáo viên bấm "xem đáp án" đúng lúc hết giờ: không bị nhảy qua màn đáp án.
   C. Câu "nghĩa → chữ Hán": trong lúc hỏi không đọc mẫu, vì tiếng đọc chính là đáp án; hiện đáp án rồi thì đọc được.
   D. Mời người chưa trả lời ra khỏi phòng: hiện đáp án ngay, không chờ hết giờ.
   E. Chọn đúng nhưng câu trả lời tới muộn: không ghi "Chưa đúng". Câu bị lỡ do rớt mạng: ghi "Hết giờ".
   F. Người vào phòng rồi thoát, chưa trả lời câu nào: không nằm trong báo cáo. */
'use strict';
const { chromium } = require('playwright');
const W = +process.argv[2] || 390, H = +process.argv[3] || 844, B = 'http://127.0.0.1:8787';
const fails = [], errs = [], res = {};
const ok = (c, m) => { if (!c) fails.push(m); };
const cau = [1, 2, 3].map(i => ({ id: 'c' + i, loai: 'chon', cau_hoi: '“xin chào” tiếng Trung là gì?', han: '', doc: '你好', pinyin: 'nǐ hǎo', dap_an: ['你好', '谢谢', '再见', '老师'], dap_an_py: ['nǐ hǎo', 'xièxie', 'zàijiàn', 'lǎoshī'], dung: 0, giay: 30 }));

(async () => {
  const br = await chromium.launch();
  try {
    const c = await br.newContext({ viewport: { width: W, height: H } }), p = await c.newPage();
    p.on('pageerror', e => errs.push(String(e)));
    p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|fonts\.g|ERR_/.test(m.text())) errs.push(m.text()); });
    p.on('dialog', d => d.accept());
    await p.addInitScript(() => localStorage.setItem('bk_lop_dy_phong', '2026-11-30'));
    await p.goto(B + '/', { waitUntil: 'domcontentloaded' });
    const mo = async () => {
      await p.evaluate(cau => { Store.d.sets = [{ id: 'thugio', ten: 'Bộ thử giờ', ngon_ngu: 'zh', cau }]; Store.save(); location.hash = '#'; }, cau);
      await p.waitForTimeout(150);
      await p.evaluate(() => { sessionStorage.clear(); location.hash = '#phong/thugio'; });
      await p.waitForFunction(() => Host.st && Host.st.phase === 'lobby' && Host.st.ready);
    };

    // C + A + B: 3 tổ giả làm học viên, một người vào rồi thoát
    await mo();
    await p.evaluate(() => { window.__doc = []; Voice.say = t => { __doc.push(t); }; ['a', 'b', 'c', 'd'].forEach(x => Host.join('hs-' + x, 'Bạn ' + x, 'hs')); Host.onMsg({ t: 'roi', pid: 'hs-d' }); Host.start(); });
    await p.evaluate(() => Host.speak());
    res.docLucHoi = await p.evaluate(() => __doc.length); ok(res.docLucHoi === 0, 'C: đọc mẫu lộ đáp án trong lúc hỏi');
    res.nutDoc = await p.locator('button', { hasText: 'Đọc mẫu' }).count(); ok(res.nutDoc === 0, 'C: còn nút Đọc mẫu trong lúc hỏi');
    await p.evaluate(() => { Host.answer('hs-a', 0, 0); Host.answer('hs-b', 0, 0); Host.onMsg({ t: 'roi', pid: 'hs-a' }); Host.onMsg({ t: 'roi', pid: 'hs-b' }); });
    // hết giờ tự hiện đáp án, 100 ms sau giáo viên mới bấm tới
    await p.evaluate(() => { Host.st.lastAct = 0; Host.reveal(true); }); await p.waitForTimeout(100);
    await p.keyboard.press('Space');
    res.phaSauBam = await p.evaluate(() => Host.st.phase); ok(res.phaSauBam === 'reveal', 'B: nhảy qua màn đáp án');
    if (res.phaSauBam !== 'reveal') await p.evaluate(() => { Host.st.phase = 'reveal'; Host.render(); });
    await p.waitForTimeout(1100);
    res.tiLe = await p.evaluate(() => [document.querySelector('.ring.done b').textContent, [...document.querySelectorAll('.sbody .row .mut')].map(x => x.textContent).find(x => /trả lời đúng/.test(x))]);
    ok(parseInt(res.tiLe[0], 10) === 67 && /^2\/3 /.test(res.tiLe[1]), 'A: tỉ lệ đúng sai: ' + res.tiLe);
    await p.evaluate(() => Host.speak()); ok(await p.evaluate(() => __doc.length) === 1, 'C: hiện đáp án rồi mà không đọc mẫu');
    await p.keyboard.press('Space'); ok(await p.evaluate(() => Host.st.phase) === 'board', 'B: sau 1 giây bấm không sang bảng xếp hạng');

    // D
    await p.evaluate(() => { Host.next(); Host.join('hs-a', 'Bạn a', 'hs'); Host.answer('hs-a', 1, 1); Host.kick('hs-c'); });
    await p.waitForTimeout(1000);
    res.phaSauMoiRa = await p.evaluate(() => Host.st.phase); ok(res.phaSauMoiRa === 'reveal', 'D: vẫn chờ người đã bị mời ra');

    // F
    res.baoCao = await p.evaluate(() => { Host.end(); return Store.d.phien[0].hs.map(x => x.ten); });
    ok(res.baoCao.join() === 'Bạn a,Bạn b' || res.baoCao.join() === 'Bạn b,Bạn a', 'F: báo cáo có người chưa chơi: ' + res.baoCao);

    // E: màn học viên
    res.muon = await p.evaluate(() => {
      const app = document.createElement('div'); document.body.append(app);
      const net = { mode: 'mot_may', send() {}, close() {} };
      Player.st = { app, pid: 'hs-x', pin: '111111', ten: 'X', net, phase: 'lobby', q: null, chon: null, diem: 0, rank: 0, n: 0, helloT: 0, joined: true, found: true };
      const q = qi => ({ t: 'q', qi, n: 3, loai: 'chon', nn: 'zh', cau_hoi: 'x', giay: 20, han: '', py: '', dap_an: ['你好', '谢谢', '再见', '老师'], dap_an_py: [], doc: '' });
      const kq = qi => ({ t: 'kq', qi, dung: 0, dap: '你好', py: 'nǐ hǎo', han: '', gt: '', n: 1, res: { 'hs-x': [0, 0, 0, 1, 0] } });
      const chu = () => app.querySelector('.res h2').textContent;
      const r = [];
      Player.onMsg(q(0)); Player.pick(0); Player.onMsg(kq(0)); r.push(chu());
      Player.onMsg(q(1)); Player.pick(2); Player.onMsg(kq(1)); r.push(chu());
      Player.onMsg(kq(2)); r.push(chu());
      Player.stop(); app.remove(); return r;
    });
    ok(res.muon[0] === 'Trả lời muộn mất rồi', 'E: chọn đúng mà tới muộn ghi: ' + res.muon[0]);
    ok(res.muon[1] === 'Chưa đúng', 'E: chọn sai ghi: ' + res.muon[1]);
    ok(res.muon[2] === 'Hết giờ', 'E: câu bị lỡ ghi: ' + res.muon[2]);
  } catch (e) { fails.push('Lỗi chạy: ' + e.message.split('\n')[0]); }
  await br.close();
  console.log(JSON.stringify({ man: W + 'x' + H, res, fails, errs }, null, 1));
  process.exit(fails.length || errs.length ? 1 : 0);
})();
