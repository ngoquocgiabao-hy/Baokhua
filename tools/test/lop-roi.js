/* Kiểm các chỗ hay vấp khi mạng chập chờn hoặc giáo trình dài ở Lớp đua top.
   Cần wrangler dev ở http://127.0.0.1:8787, chạy như tools/test/lop-phong.js.
   node tools/test/lop-roi.js <rộng> <cao>
   A. Học viên rời phòng giữa trận: báo cáo không tính các câu lúc vắng mặt là sai (khớp màn máy chiếu); người có mặt mà bỏ câu vẫn bị tính.
   B. Thầy cô tải lại trang giữa câu khi mất máy chủ: sau 8 giây câu hỏi hiện lại để chơi theo Tổ, không kẹt ở "Đang khôi phục phòng…".
   C. Điện thoại rớt mạng đúng lúc đang vào phòng: tự vào tiếp, không kẹt ở "Đang tìm phòng…".
   D. Dán quá 200 từ vào một bài: báo ngay, số từ trước và sau khi tải lại trang bằng nhau.
   E. Điện thoại bật giảm chuyển động: thanh thời gian vẫn chạy. */
'use strict';
const { chromium } = require('playwright');
const W = +process.argv[2] || 390, H = +process.argv[3] || 844, B = 'http://127.0.0.1:8787';
const fails = [], errs = [], res = {};
const ok = (c, m) => { if (!c) fails.push(m); };
const cau = [1, 2, 3].map(i => ({ id: 'c' + i, loai: 'chon', cau_hoi: 'Câu thử ' + i, han: '你好', pinyin: 'nǐ hǎo', dap_an: ['xin chào', 'tạm biệt', 'cảm ơn', 'xin lỗi'], dung: 0, giay: 60 }));

(async () => {
  const br = await chromium.launch();
  const buoc = async (ten, f) => { try { await f(); } catch (e) { fails.push(ten + ': lỗi chạy: ' + e.message.split('\n')[0]); } };
  const nghe = p => { p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|WebSocket|fonts\.g|ERR_/.test(m.text())) errs.push(m.text()); }); p.on('dialog', d => d.accept()); };
  const moPhong = async (p) => {
    await p.goto(B + '/', { waitUntil: 'domcontentloaded' });
    await p.evaluate(cau => { Store.d.sets.unshift({ id: 'thuroi01', ten: 'Bộ thử', ngon_ngu: 'zh', cau }); Store.save(); location.hash = '#phong/thuroi01'; }, cau);
    await p.waitForFunction(() => Host.st && Host.st.ready); return p.evaluate(() => Host.st.pin);
  };
  const khung = async o => { const c = await br.newContext(Object.assign({ viewport: { width: W, height: H } }, o)); await c.addInitScript(() => localStorage.setItem('bk_lop_dy_phong', '2026-11-30')); return c; };
  try {
    const c = await khung(), p = await c.newPage(); nghe(p);

    await buoc('A', async () => {
      await moPhong(p);
      res.A = await p.evaluate(() => {
        Host.join('hs-a', 'An', 'hs'); Host.join('hs-b', 'Bình', 'hs'); Host.join('hs-c', 'Chi', 'hs'); Host.start();
        ['hs-a', 'hs-b'].forEach(x => Host.answer(x, 0, 0)); Host.reveal(); Host.board();
        Host.onMsg({ t: 'roi', pid: 'hs-b' }); Host.next(); Host.answer('hs-a', 1, 0); Host.reveal(); Host.board();
        Host.next(); Host.answer('hs-a', 2, 0); Host.reveal(); Host.end();
        const ph = Store.d.phien[0], st = sessionStats(ph); return { pct: st.pct, cau: st.perQ.map(x => x.pct), csv: csvStudents(ph).split('\r\n').find(x => x.includes('Bình')) };
      });
      // An 3/3, Bình 1/1 rồi rời phòng, Chi 0/3 (có mặt, bỏ câu) → 4/7 = 57%; từng câu 2/3, 1/2, 1/2
      ok(res.A.pct === 57 && res.A.cau.join() === '67,50,50', 'A: tỉ lệ đúng ' + res.A.pct + '%, từng câu ' + res.A.cau);
      ok(/,1,1,100,/.test(res.A.csv) && /Rời phòng/.test(res.A.csv), 'A: CSV: ' + res.A.csv);
    });

    await buoc('B', async () => {
      await moPhong(p); await p.evaluate(() => { Host.addTeam(); Host.start(); }); await p.waitForTimeout(300);
      await c.routeWebSocket(/\/ws\//, ws => ws.close());
      await p.reload({ waitUntil: 'domcontentloaded' }); await p.waitForTimeout(1000);
      ok(await p.evaluate(() => Host.st && !Host.st.ready), 'B: bài kiểm chưa chặn được máy chủ');
      await p.waitForTimeout(8500);
      res.B = await p.evaluate(() => Host.st.phase); ok(res.B === 'q', 'B: kẹt ở màn "' + res.B + '"');
      if (res.B === 'q') { await p.locator('.team button').first().click(); await p.waitForTimeout(1000); ok(await p.evaluate(() => Host.st.phase) === 'reveal', 'B: bấm đáp án cho tổ không ra đáp án'); }
    });
    await c.close();

    await buoc('C', async () => {
      const cg = await khung(), g = await cg.newPage(); nghe(g); const pin = await moPhong(g);
      const ch = await khung(), s = await ch.newPage(); nghe(s); let lan = 0;
      await s.routeWebSocket(/\/ws\//, ws => { const l = ++lan, sv = ws.connectToServer(); ws.onMessage(m => { if (l === 1 && /"t":"join"/.test(m)) { sv.close(); ws.close(); return; } sv.send(m); }); });
      await s.goto(B + '/#vao/' + pin, { waitUntil: 'domcontentloaded' });
      await s.locator('input[autocomplete=nickname]').fill('Dung'); await s.locator('button[type=submit]').click();
      await s.waitForTimeout(6000);
      res.C = { lan, vao: await s.evaluate(() => Player.st.joined), so: await g.evaluate(() => Host.st.players.size) };
      ok(res.C.lan >= 2 && res.C.vao && res.C.so === 1, 'C: không tự vào lại phòng: ' + JSON.stringify(res.C));
      await ch.close();

      await buoc('E', async () => {
        const ce = await khung({ reducedMotion: 'reduce' }), e = await ce.newPage(); nghe(e);
        await e.goto(B + '/#vao/' + pin, { waitUntil: 'domcontentloaded' });
        await e.locator('input[autocomplete=nickname]').fill('Em'); await e.locator('button[type=submit]').click();
        await e.waitForFunction(() => Player.st.joined); await g.evaluate(() => Host.start()); await e.waitForFunction(() => Player.st.phase === 'q');
        const rong = () => e.evaluate(() => document.querySelector('.sbody i[style*="transform-origin"]').getBoundingClientRect().width);
        const a = await rong(); await e.waitForTimeout(3500); const b = await rong();
        res.E = [Math.round(a), Math.round(b)]; ok(b < a - 3, 'E: thanh thời gian đứng yên ' + res.E);
        await ce.close();
      });
      await cg.close();
    });

    await buoc('D', async () => {
      const cd = await khung(), d = await cd.newPage(); nghe(d); await d.goto(B + '/', { waitUntil: 'domcontentloaded' });
      const id = await d.evaluate(() => { const g = normGt({ ten: 'Dài', ngon_ngu: 'zh', bai: [{ ten: 'Bài 1', tu: [], cau: [] }] }); Store.d.gts.unshift(g); Store.save(); location.hash = '#gt-sua/' + g.id; return g.id; });
      await d.locator('button', { hasText: 'Dán nhiều dòng' }).first().click();
      await d.locator('.sheet textarea').fill(Array.from({ length: 230 }, (_, i) => '词' + i + ' | ci2 | từ ' + i).join('\n'));
      await d.locator('.sheet button', { hasText: 'Thêm' }).click(); await d.waitForTimeout(700);
      const dem = () => d.evaluate(i => Store.gt(i).bai[0].tu.length, id), t = await d.locator('#toast').textContent(), a = await dem();
      await d.reload({ waitUntil: 'domcontentloaded' }); const b = await dem();
      res.D = { a, b, t }; ok(a === b, 'D: mất ' + (a - b) + ' từ sau khi tải lại'); ok(/200/.test(t), 'D: không báo giới hạn: ' + t);
      await cd.close();
    });
  } catch (e) { fails.push('Lỗi chạy: ' + e.message.split('\n')[0]); }
  await br.close();
  console.log(JSON.stringify({ man: W + 'x' + H, res, fails, errs }, null, 1));
  process.exit(fails.length || errs.length ? 1 : 0);
})();
