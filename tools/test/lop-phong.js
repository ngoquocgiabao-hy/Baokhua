/* Kiểm phòng chơi Lớp đua top khi có trục trặc giữa câu, và câu tự sinh không có 2 đáp án cùng đúng.
   Cần wrangler dev ở http://127.0.0.1:8787 (phục vụ cả trang lop/ ở gốc), chạy như tools/test/lop-tk.js.
   node tools/test/lop-phong.js <rộng> <cao>
   A. Giáo trình có từ đồng nghĩa, đồng âm: mọi câu tự sinh chỉ có 1 đáp án đúng.
   B. Giáo viên tải lại trang giữa câu: câu học viên đã trả lời vẫn được tính, người chưa trả lời vẫn trả lời được.
   C. Người chưa trả lời thoát phòng: cả lớp còn lại đã trả lời thì hiện đáp án ngay, không chờ hết giờ.
   D. Màn kết quả: phím Enter bấm được nút đang chọn.
   E. Mất mạng lúc lưu giáo trình: có mạng lại thì tự lưu. */
'use strict';
const { chromium } = require('playwright');
const W = +process.argv[2] || 390, H = +process.argv[3] || 844, B = 'http://127.0.0.1:8787';
const fails = [], errs = [], res = {};
const ok = (c, m) => { if (!c) fails.push(m); return !!c; };
const SET = { id: 'thuphong1', ten: 'Bộ thử phòng', ngon_ngu: 'zh', cau: [1, 2].map(i => ({ id: 'c' + i, loai: 'chon', cau_hoi: 'Câu thử ' + i, han: '你好', pinyin: 'nǐ hǎo', dap_an: ['xin chào', 'tạm biệt', 'cảm ơn', 'xin lỗi'], dung: 0, giay: 25 })) };

(async () => {
  const br = await chromium.launch();
  const page = async (vp, mo) => {
    const c = await br.newContext({ viewport: vp }), p = await c.newPage();
    p.on('pageerror', e => errs.push(String(e)));
    p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|fonts\.g|ERR_/.test(m.text())) errs.push(m.text()); });
    if (mo) await p.addInitScript(mo);
    return p;
  };
  try {
    const gv = await page({ width: W, height: H }, () => localStorage.setItem('bk_lop_dy_phong', '2026-11-30'));
    await gv.goto(B + '/', { waitUntil: 'domcontentloaded' });

    // A
    res.trung = await gv.evaluate(() => {
      const w = (han, py, nghia) => ({ han, py, nghia });
      const g = normGt({ ten: 'Thử', bai: [{ ten: 'Bài', tu: [w('你好', 'nǐ hǎo', 'xin chào'), w('您好', 'nín hǎo', 'xin chào'), w('他', 'tā', 'anh ấy'), w('她', 'tā', 'cô ấy'), w('行', 'xíng', 'được'), w('行', 'háng', 'hàng, dãy'), w('谢谢', 'xièxie', 'cảm ơn'), w('再见', 'zàijiàn', 'tạm biệt')], cau: [] }] });
      const all = g.bai[0].tu, bad = new Set(); let n = 0;
      for (let r = 0; r < 60; r++) for (const c of gtBank(g)) {
        if (c.kieu === 'thanh') continue; n++;
        const f = c.kieu === 'viet' ? 'han' : 'nghia';
        c.q.dap_an.slice(1).forEach(v => {
          const hit = all.filter(x => x[f] === v);
          if (hit.some(x => x.han === c.item.han || x.nghia === c.item.nghia || (c.kieu === 'nghe' && x.py === c.item.py))) bad.add(c.kieu + ' ' + c.item.han + ' / ' + v);
        });
      }
      return { n, bad: [...bad] };
    });
    ok(res.trung.n > 0 && !res.trung.bad.length, 'câu tự sinh có 2 đáp án cùng đúng: ' + res.trung.bad.join('; '));

    // B
    const mo = async () => {
      await gv.evaluate(s => { Store.d.sets = Store.d.sets.filter(x => x.id !== s.id); Store.d.sets.unshift(s); Store.save(); location.hash = '#phong/' + s.id; }, SET);
      await gv.waitForFunction(() => Host.st && Host.st.ready, null, { timeout: 15000 });
      return gv.evaluate(() => Host.st.pin);
    };
    const vao = async (pin, ten) => {
      const p = await page({ width: W, height: H });
      await p.goto(B + '/#vao/' + pin, { waitUntil: 'domcontentloaded' });
      await p.fill('[aria-label="Tên gọi"]', ten); await p.click('button[type=submit]');
      await p.waitForFunction(() => Player.st && Player.st.joined, null, { timeout: 10000 });
      return p;
    };
    let pin = await mo();
    const [an, binh] = await Promise.all([vao(pin, 'An'), vao(pin, 'Bình')]);
    await gv.waitForFunction(() => Host.st.players.size === 2);
    await gv.evaluate(() => Host.primary());
    await Promise.all([an, binh].map(p => p.waitForSelector('.pgrid .opt')));
    await an.click('.pgrid .opt >> nth=0');
    await gv.waitForFunction(() => Host.st.ans.size === 1);
    await gv.reload({ waitUntil: 'domcontentloaded' });
    await gv.waitForFunction(() => Host.st && Host.st.ready && Host.st.phase === 'q', null, { timeout: 15000 });
    await gv.waitForTimeout(1200);
    res.conGiu = await gv.evaluate(() => [...Host.st.ans.keys()].map(k => Host.st.players.get(k).ten));
    ok(res.conGiu.join() === 'An', 'tải lại trang giáo viên làm mất câu An đã trả lời');
    res.binh = await binh.evaluate(() => [...document.querySelectorAll('.pgrid .opt')].every(b => !b.disabled));
    ok(res.binh, 'Bình chưa trả lời mà bị khoá đáp án');
    await binh.click('.pgrid .opt >> nth=1');
    const ra = await gv.waitForFunction(() => Host.st.phase === 'reveal', null, { timeout: 4000 }).catch(() => null);
    ok(ra, 'cả lớp trả lời đủ sau khi khôi phục mà không tự hiện đáp án');
    if (!ra) await gv.evaluate(() => Host.reveal());
    res.diem = await gv.evaluate(() => [...Host.st.players.values()].map(p => [p.ten, p.diem > 0]).sort());
    ok(JSON.stringify(res.diem) === '[["An",true],["Bình",false]]', 'điểm sau khôi phục sai: ' + JSON.stringify(res.diem));

    // C
    await gv.waitForTimeout(400); await gv.evaluate(() => { Host.board(); Host.next(); });
    await an.waitForFunction(() => Player.st.phase === 'q' && Player.st.q.qi === 1);
    await an.click('.pgrid .opt >> nth=0'); await gv.waitForFunction(() => Host.st.ans.size === 1);
    await binh.context().close();
    ok(await gv.waitForFunction(() => Host.st.phase === 'reveal', null, { timeout: 5000 }).catch(() => null), 'người chưa trả lời thoát phòng mà cả lớp vẫn phải chờ hết giờ');

    // D
    await gv.evaluate(() => { if (Host.st.phase === 'q') Host.reveal(); Host.board(); Host.next(); });
    await gv.waitForFunction(() => Host.st.phase === 'end');
    await gv.focus('a.btn.pri[href^="#bao-cao/"]'); await gv.keyboard.press('Enter'); await gv.waitForTimeout(500);
    ok(/^#bao-cao\//.test(await gv.evaluate(() => location.hash)), 'phím Enter không mở được Báo cáo ở màn kết quả');

    // E
    res.luu = await gv.evaluate(async () => {
      await Cloud.register('Cô thử'); const g = Store.d.gts[0], f = window.fetch;
      window.fetch = () => Promise.reject(new TypeError('mất mạng'));
      Cloud.q.add(g.id); await Cloud.flush(); const loi = Cloud.st.s, truoc = !!g.dong_bo;
      window.fetch = f; window.dispatchEvent(new Event('online'));
      for (let i = 0; i < 40 && !g.dong_bo; i++) await new Promise(r => setTimeout(r, 100));
      const kq = { loi, truoc, sau: !!g.dong_bo }; await Cloud.remove(); return kq;
    });
    ok(res.luu.loi === 'loi' && !res.luu.truoc && res.luu.sau, 'giáo trình lưu hụt lúc mất mạng không tự lưu lại: ' + JSON.stringify(res.luu));
    res.tran = await gv.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    ok(res.tran <= 0, 'tràn ngang');
  } catch (e) { fails.push('dừng giữa chừng: ' + String(e).slice(0, 300)); }
  ok(!errs.length, 'lỗi console: ' + errs.slice(0, 3).join(' | '));
  console.log(JSON.stringify({ ok: !fails.length, size: W + 'x' + H, fails, ...res }, null, 1));
  await br.close(); process.exit(fails.length ? 1 : 0);
})();
