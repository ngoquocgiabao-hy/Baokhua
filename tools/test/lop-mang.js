/* Kiểm Lớp đua top khi mạng chập chờn và khi giáo trình dài.
   Cần wrangler dev ở http://127.0.0.1:8787 như tools/test/lop-phong.js.
   node tools/test/lop-mang.js <rộng> <cao>
   A. Giáo trình dài: đếm câu tự sinh nhanh, đúng số, đáp án nhiễu ưu tiên cùng bài.
   B. Máy giáo viên rớt mạng, học viên trả lời đúng lúc đó: nối lại thì câu trả lời vẫn được tính.
   C. Kết nối của học viên chết mà trình duyệt không báo (đổi wifi sang 4G): mở lại máy thì tự nối, câu đã chọn vẫn tới.
   D. Bị mời ra: mở lại link phòng không còn nút "Vào lại với tên". */
'use strict';
const { chromium } = require('playwright');
const W = +process.argv[2] || 390, H = +process.argv[3] || 844, B = 'http://127.0.0.1:8787';
const fails = [], errs = [], res = {};
const ok = (c, m) => { if (!c) fails.push(m); return !!c; };
const SET = { id: 'thumang1', ten: 'Bộ thử mạng', ngon_ngu: 'zh', cau: [1, 2, 3].map(i => ({ id: 'c' + i, loai: 'chon', cau_hoi: 'Câu thử ' + i, han: '你好', pinyin: 'nǐ hǎo', dap_an: ['xin chào', 'tạm biệt', 'cảm ơn', 'xin lỗi'], dung: 0, giay: 60 })) };
// __cat = 1: mọi kết nối mới đều hỏng. ws.__chet = 1: gửi không đi, tin không tới, trình duyệt vẫn báo đang mở.
const MO = () => {
  localStorage.setItem('bk_lop_dy_phong', '2026-11-30');
  const G = WebSocket; window.__ws = [];
  window.WebSocket = class extends G {
    constructor(u) { super(window.__cat ? 'ws://127.0.0.1:9/' : u); window.__ws.push(this); this.addEventListener('message', e => { if (this.__chet) e.stopImmediatePropagation(); }); }
    send(x) { if (!this.__chet) super.send(x); }
  };
};

(async () => {
  const br = await chromium.launch();
  const page = async () => {
    const c = await br.newContext({ viewport: { width: W, height: H } }), p = await c.newPage();
    p.on('pageerror', e => errs.push(String(e)));
    p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_|WebSocket connection/.test(m.text())) errs.push(m.text()); });
    await p.addInitScript(MO);
    return p;
  };
  try {
    const gv = await page(); await gv.goto(B + '/', { waitUntil: 'domcontentloaded' });

    // A
    res.dai = await gv.evaluate(() => {
      const g = normGt({ ten: 'Dài', bai: Array.from({ length: 30 }, (_, b) => ({ ten: 'Bài ' + b, tu: Array.from({ length: 20 }, (_, i) => ({ han: '字' + b + '_' + i, py: 'zì', nghia: 'nghĩa ' + b + ' ' + i })), cau: [] })) });
      const t = []; let c; for (let i = 0; i < 5; i++) { const s = performance.now(); c = gtCount(g); t.push(performance.now() - s); }
      // py trùng nhau hết nên không có câu nghe: còn nghĩa, viết, thanh điệu
      const n = gtBank(g).filter(x => x.kieu === 'nghia'), cung = n.every(x => x.q.dap_an.slice(1).every(v => v.split(' ')[1] === x.item.nghia.split(' ')[1]));
      const khac = n.every(x => new Set(x.q.dap_an).size === 4), vt = new Set(n.map(x => x.q.dap_an.slice(1).join().replace(/nghĩa \d+ /g, ''))).size;
      return { ms: Math.round(t.sort((a, b) => a - b)[2]), bank: c.bank, cung, khac, vt };
    });
    ok(res.dai.ms < 150, 'đếm câu giáo trình 600 từ quá chậm: ' + res.dai.ms + ' ms');
    ok(res.dai.bank === 1800, 'đếm sai số câu tự sinh: ' + res.dai.bank);
    ok(res.dai.cung && res.dai.khac && res.dai.vt > 500, 'đáp án nhiễu không cùng bài, trùng nhau hoặc không ngẫu nhiên: ' + JSON.stringify(res.dai));

    await gv.evaluate(s => { Store.d.sets.unshift(s); Store.save(); location.hash = '#phong/' + s.id; }, SET);
    await gv.waitForFunction(() => Host.st && Host.st.ready, null, { timeout: 15000 });
    const pin = await gv.evaluate(() => Host.st.pin);
    const vao = async ten => {
      const p = await page(); await p.goto(B + '/#vao/' + pin, { waitUntil: 'domcontentloaded' });
      await p.fill('[aria-label="Tên gọi"]', ten); await p.click('button[type=submit]');
      await p.waitForFunction(() => Player.st && Player.st.joined, null, { timeout: 10000 }); return p;
    };
    const [an, binh] = await Promise.all([vao('An'), vao('Bình')]);
    await gv.waitForFunction(() => Host.st.players.size === 2);
    await gv.evaluate(() => Host.primary());
    await Promise.all([an, binh].map(p => p.waitForSelector('.pgrid .opt')));

    // B
    await gv.evaluate(() => { window.__cat = 1; __ws.at(-1).close(); });
    await an.waitForSelector('.conn');
    await an.click('.pgrid .opt >> nth=0'); await an.waitForTimeout(300);
    await gv.evaluate(() => { window.__cat = 0; });
    await gv.waitForFunction(() => Host.st.ready, null, { timeout: 15000 });
    res.rotGv = await gv.waitForFunction(() => Host.st.ans.size === 1, null, { timeout: 4000 }).then(() => true, () => false);
    ok(res.rotGv, 'học viên trả lời lúc máy giáo viên rớt mạng: mất câu trả lời');
    ok(await an.evaluate(() => Player.st.chon === 0 && [...document.querySelectorAll('.pgrid .opt')].every(b => b.disabled)), 'An đã chọn mà đáp án mở lại');

    // C
    await binh.evaluate(() => { __ws.at(-1).__chet = 1; });
    await binh.click('.pgrid .opt >> nth=1'); await binh.waitForTimeout(300);
    await binh.evaluate(() => window.dispatchEvent(new Event('online')));
    const t0 = Date.now();
    res.chetHs = await gv.waitForFunction(() => [...Host.st.players.values()].every(p => p.kq[0] && p.kq[0].c != null), null, { timeout: 9000 }).then(() => Date.now() - t0, () => false);
    ok(res.chetHs, 'kết nối học viên chết ngầm: câu trả lời không tới');
    ok(await gv.evaluate(() => Host.active().length === 2), 'học viên nối lại mà bị tính là đã rời phòng');

    // D
    await gv.evaluate(() => { window.confirm = () => true; Host.kick([...Host.st.players.values()].find(p => p.ten === 'An').pid); });
    await an.waitForFunction(() => !Player.st.joined); await an.waitForTimeout(200);
    await an.goto(B + '/?lai=1#vao/' + pin, { waitUntil: 'domcontentloaded' }).catch(() => {});
    res.nutLai = await an.evaluate(() => !!localStorage.getItem('bk_lop_me'));
    ok(!res.nutLai, 'bị mời ra mà vẫn hiện nút vào lại với tên cũ');
    res.tran = await binh.evaluate(() => document.documentElement.scrollWidth - innerWidth); ok(res.tran <= 0, 'tràn ngang');
  } catch (e) { fails.push('dừng giữa chừng: ' + String(e).slice(0, 300)); }
  ok(!errs.length, 'lỗi console: ' + errs.slice(0, 3).join(' | '));
  console.log(JSON.stringify({ ok: !fails.length, size: W + 'x' + H, fails, ...res }, null, 1));
  await br.close(); process.exit(fails.length ? 1 : 0);
})();
