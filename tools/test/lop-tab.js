/* Kiểm Lớp đua top khi giáo viên mở 2 tab, và khi học viên vào hoặc nối lại lúc đang hiện đáp án.
   Cần wrangler dev ở http://127.0.0.1:8787, chạy như tools/test/lop-phong.js.
   node tools/test/lop-tab.js <rộng> <cao>
   A. Tab 1 soạn giáo trình, tab 2 chạy phòng: hết trận, phần vừa soạn không bị tab 2 ghi đè; báo cáo vẫn lưu.
   B. Tab khác mở thư viện lúc giáo trình mới còn trống: chữ gõ sau đó vẫn được lưu.
   C. Gõ xong tắt trang ngay: chữ cuối vẫn được lưu (giáo trình và bộ câu hỏi).
   D. Vào phòng lúc đang hiện đáp án: báo chờ câu sau, không báo "Hết giờ" và không kéo tụt tỉ lệ đúng.
   E. Nối lại lúc đang hiện đáp án hoặc kết quả: máy không rung, không kêu, không bắn pháo giấy lần nữa.
   F. Đã chọn sai rồi tải lại trang: vẫn ghi "Chưa đúng", không ghi "Hết giờ".
   G. Xoá giáo trình đang chờ lưu lên máy chủ: nhãn không kẹt ở "Đang lưu lên máy chủ…". */
'use strict';
const { chromium } = require('playwright');
const W = +process.argv[2] || 390, H = +process.argv[3] || 844, B = 'http://127.0.0.1:8787';
const fails = [], errs = [], res = {};
const ok = (c, m) => { if (!c) fails.push(m); };
const cau = [1, 2].map(i => ({ id: 'c' + i, loai: 'chon', cau_hoi: 'Câu thử ' + i, han: '你好', pinyin: 'nǐ hǎo', dap_an: ['xin chào', 'tạm biệt', 'cảm ơn', 'xin lỗi'], dung: 0, giay: 30 }));

(async () => {
  const br = await chromium.launch();
  const buoc = async (ten, f) => { try { await f(); } catch (e) { fails.push(ten + ': lỗi chạy: ' + e.message.split('\n')[0]); } };
  try {
    const c = await br.newContext({ viewport: { width: W, height: H } });
    await c.addInitScript(() => localStorage.setItem('bk_lop_dy_phong', '2026-11-30'));
    const tab = async hash => {
      const p = await c.newPage();
      p.on('pageerror', e => errs.push(String(e)));
      p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|fonts\.g|ERR_/.test(m.text())) errs.push(m.text()); });
      p.on('dialog', d => d.accept());
      await p.goto(B + '/' + hash, { waitUntil: 'domcontentloaded' }); return p;
    };
    const luu = p => p.evaluate(() => JSON.parse(localStorage.getItem('bk_lop_v1')));

    const p1 = await tab('');
    const gid = await p1.evaluate(cau => { Store.d.sets.unshift({ id: 'thutab01', ten: 'Bộ thử tab', ngon_ngu: 'zh', cau }); Store.save(); return Store.d.gts[0].id; }, cau);

    await buoc('A', async () => {
      const p2 = await tab('#phong/thutab01');
      await p2.waitForFunction(() => Host.st && Host.st.ready);
      await p1.evaluate(id => { location.hash = '#gt-sua/' + id; }, gid);
      const o = p1.locator('input.i[maxlength="80"]').first(); await o.waitFor(); await o.fill('Tên vừa soạn'); await p1.waitForTimeout(700);
      await p2.evaluate(() => { Host.join('hs-a', 'Bạn a', 'hs'); Host.start(); Host.answer('hs-a', 0, 0); Host.reveal(); Host.end(); });
      const d = await luu(p1);
      res.A = d.gts.find(g => g.id === gid).ten; ok(res.A === 'Tên vừa soạn', 'A: tab chạy phòng ghi đè giáo trình vừa soạn, còn: ' + res.A);
      ok(d.phien.length === 1, 'A: mất báo cáo');
      await o.fill('Tên soạn tiếp'); await p1.waitForTimeout(700);
      const d2 = await luu(p1); res.A2 = [d2.gts.find(g => g.id === gid).ten, d2.phien.length];
      ok(res.A2[0] === 'Tên soạn tiếp' && res.A2[1] === 1, 'A: soạn tiếp làm mất báo cáo hoặc mất chữ: ' + res.A2);
      await p2.close();
    });

    await buoc('B', async () => {
      const id = await p1.evaluate(() => { const g = normGt({ ten: 'Giáo trình mới', ngon_ngu: 'zh', bai: [{ ten: 'Bài 1', tu: [{}], cau: [] }] }); Store.d.gts.unshift(g); Store.save(); location.hash = '#gt-sua/' + g.id; return g.id; });
      await p1.waitForTimeout(300);
      const p2 = await tab(''); await p2.waitForTimeout(300);
      await p1.locator('input[placeholder="Chữ Hán"]').first().fill('护照'); await p1.waitForTimeout(700);
      const g = (await luu(p1)).gts.find(x => x.id === id); res.B = g ? g.bai[0].tu[0].han : null;
      ok(res.B === '护照', 'B: mất giáo trình đang soạn'); await p2.close();
    });

    await buoc('C', async () => {
      let p = await tab('#gt-sua/' + gid); await p.locator('input.i[maxlength="80"]').first().fill('Tên gõ cuối'); await p.reload();
      res.C1 = (await luu(p)).gts.find(g => g.id === gid).ten; ok(res.C1 === 'Tên gõ cuối', 'C: tắt trang ngay thì mất chữ giáo trình, còn: ' + res.C1); await p.close();
      p = await tab('#sua/thutab01'); await p.locator('input.i[maxlength="80"]').first().fill('Bộ gõ cuối'); await p.reload();
      res.C2 = (await luu(p)).sets.find(s => s.id === 'thutab01').ten; ok(res.C2 === 'Bộ gõ cuối', 'C: tắt trang ngay thì mất chữ bộ câu hỏi, còn: ' + res.C2); await p.close();
    });

    // D, E, F: giáo viên và học viên thật qua máy chủ
    const gv = await tab('#phong/thutab01'); await gv.waitForFunction(() => Host.st && Host.st.ready);
    const pin = await gv.evaluate(() => Host.st.pin);
    const hocVien = async ten => {
      const cx = await br.newContext({ viewport: { width: W, height: H } }), p = await cx.newPage();
      p.on('pageerror', e => errs.push(String(e)));
      await p.addInitScript(() => { window.__keu = 0; addEventListener('DOMContentLoaded', () => { ['ok', 'no', 'win'].forEach(k => { const f = Sfx[k]; Sfx[k] = function () { __keu++; return f.apply(Sfx, arguments); }; }); }); });
      await p.goto(B + '/#vao/' + pin, { waitUntil: 'domcontentloaded' });
      await p.locator('input[aria-label="Tên gọi"]').fill(ten); await p.locator('button[type=submit]').click(); return p;
    };
    const a = await hocVien('An'); await a.waitForFunction(() => Player.st.joined);

    await buoc('F', async () => {
      await gv.evaluate(() => Host.start()); await a.waitForFunction(() => Player.st.phase === 'q');
      await a.evaluate(() => Player.pick(1));
      await gv.waitForFunction(() => Host.st.phase === 'reveal'); await a.waitForFunction(() => Player.st.phase === 'kq');
      await a.reload(); await a.waitForFunction(() => Player.st && Player.st.phase === 'kq');
      res.F = await a.locator('.res h2').textContent(); ok(res.F === 'Chưa đúng', 'F: tải lại trang ghi: ' + res.F);
    });
    await buoc('D', async () => {
      const b = await hocVien('Bình'); await b.waitForFunction(() => Player.st.joined); await b.waitForTimeout(500);
      res.D = await b.locator('.res').innerText(); ok(/chờ câu sau/.test(res.D) && !/Hết giờ/.test(res.D), 'D: vào lúc hiện đáp án thấy: ' + res.D.replace(/\n/g, ' | '));
      await gv.evaluate(() => Host.togglePy()); await gv.waitForTimeout(200);
      res.D2 = await gv.locator('.sbody .row .mut').filter({ hasText: 'trả lời đúng' }).first().textContent(); ok(/^0\/1 /.test(res.D2), 'D: người vào sau bị tính vào tỉ lệ: ' + res.D2);
    });
    await buoc('E', async () => {
      const t0 = await a.evaluate(() => __keu); await gv.evaluate(() => Host.syncAll()); await a.waitForTimeout(400);
      res.E1 = await a.evaluate(() => __keu) - t0; ok(res.E1 === 0, 'E: nhận lại đáp án cũ mà máy kêu thêm ' + res.E1 + ' lần');
      await gv.evaluate(() => { Host.board(); Host.next(); }); await a.waitForFunction(() => Player.st.phase === 'q' && Player.st.q.qi === 1);
      await a.evaluate(() => Player.pick(0)); await gv.waitForFunction(() => Host.st.ans.size === 1 || Host.st.phase === 'reveal'); await gv.evaluate(() => Host.reveal()); await a.waitForFunction(() => Player.st.phase === 'kq');
      ok(await a.locator('.res h2').textContent() === 'Chính xác!', 'E: câu 2 không hiện kết quả mới');
      await gv.evaluate(() => Host.end()); await a.waitForFunction(() => Player.st.phase === 'het');
      const t1 = await a.evaluate(() => __keu); await gv.evaluate(() => Host.syncAll()); await a.waitForTimeout(400);
      res.E2 = await a.evaluate(() => __keu) - t1; ok(t1 > 0 && res.E2 === 0, 'E: nhận lại kết quả cuối mà máy kêu thêm ' + res.E2 + ' lần');
    });

    await buoc('G', async () => {
      const p = await tab('#gt/' + gid);
      res.G = await p.evaluate(async id => { Cloud.ok = () => true; Cloud.push(Store.gt(id)); Store.d.gts = Store.d.gts.filter(g => g.id !== id); await Cloud.flush(); return Cloud.st.s; }, gid);
      ok(res.G !== 'dang', 'G: nhãn kẹt ở "Đang lưu lên máy chủ…"');
    });
  } catch (e) { fails.push('Lỗi chạy: ' + e.message.split('\n')[0]); }
  await br.close();
  console.log(JSON.stringify({ man: W + 'x' + H, res, fails, errs }, null, 1));
  process.exit(fails.length || errs.length ? 1 : 0);
})();
