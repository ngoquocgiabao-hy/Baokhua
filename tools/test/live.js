/* Kiểm thử màn LIVE tự động (live/index.html) và bản tự chơi Vịnh Bẫy (live/choi.html).
   node tools/test/live.js <thư mục ảnh> [rộng] [cao] [--bridge]
   (cần máy chủ tĩnh ở http://127.0.0.1:8765 như run-all.sh; --bridge: chạy thêm tools/live/bridge.mjs cổng 8791 và gửi bình luận qua WebSocket)
   A. 5 trò đố: đáp án đúng được 1, sai được 0, bình luận tán gẫu không bị tính là trả lời
   B. ?demo=1: người xem ảo trả lời, bảng tuần có điểm, sang Vịnh Bẫy, Ā Bǎo chết thì có câu cứu, có người cứu thì chạy tiếp
   C. choi.html: menu, chơi, chết → câu hỏi → hồi sinh
   Kèm: 0 lỗi console, 0 gọi máy chủ ngoài, không tràn ngang, ảnh từng bước. Thoát 1 nếu hỏng. */
'use strict';
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path');
const args = process.argv.slice(2).filter(a => !a.startsWith('--'));
const OUT = args[0] || 'tools/test/out', W = +args[1] || 390, H = +args[2] || 844, BRIDGE = process.argv.includes('--bridge');
const BASE = 'http://127.0.0.1:8765/live/';
const res = { size: `${W}x${H}` }; let bad = [];
const check = (ok, what) => { if (!ok) bad.push(what); return ok; };

(async () => {
  const b = await chromium.launch();
  const errs = [], ext = [];
  const ctx = await b.newContext({ viewport: { width: W, height: H } });
  ctx.on('page', p => {});
  const watch = p => {
    p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    p.on('pageerror', e => errs.push('PAGE ' + e.message));
    p.on('request', r => { const u = r.url(); if (!/^http:\/\/127\.0\.0\.1:879?[0-9]/.test(u) && !u.startsWith('data:')) ext.push(u); });
  };
  const p = await ctx.newPage(); watch(p);

  // A. chấm điểm từng trò
  await p.goto(BASE + '?music=0&voice=0&q=60');
  await p.waitForFunction(() => window.__live && __live.curQ);
  res.judge = await p.evaluate(() => {
    const out = {};
    for (const m of Object.keys(__live.MODES)) {
      let okR = 0, okW = 0, okN = 0;
      for (let i = 0; i < 40; i++) {
        const q = __live.MODES[m].make(); q.mode = m;
        if (__live.judge(q, __live.rightAnswer(q)) === 1) okR++;
        const w = __live.judge(q, __live.wrongAnswer(q)); if (w === 0 || (q.kind === 'text' && w !== 1)) okW++;
        if (['hay quá', 'chào mọi người', 'bạn ơi', 'haha'].every(c => __live.judge(q, c) !== 1) && (q.kind === 'text' || __live.judge(q, 'hay quá') === null)) okN++;
      }
      out[m] = { dung: okR, sai: okW, tanGau: okN };
    }
    return out;
  });
  for (const [m, r] of Object.entries(res.judge)) check(r.dung === 40 && r.sai === 40 && r.tanGau === 40, 'chấm ' + m + ' ' + JSON.stringify(r));
  await p.screenshot({ path: `${OUT}/live-q-${W}.png` });

  // B. chương trình chạy với người xem ảo
  await p.goto(BASE + '?demo=1&music=0&voice=0&q=4');
  await p.waitForFunction(() => __live.Board.top(3).length > 0, null, { timeout: 25000 }).catch(() => null);
  await p.waitForTimeout(1500);
  await p.screenshot({ path: `${OUT}/live-demo-${W}.png` });
  res.top = await p.evaluate(() => __live.Board.top(3).length);
  check(res.top > 0, 'bảng tuần chưa có điểm sau 25 giây người xem ảo');
  // v2: linh vật Ā Bǎo có vẽ, có nói (bong bóng lời), tường người trả lời có người, nút bình luận có phím mẫu
  res.mascot = await p.evaluate(() => { const c = document.getElementById('mascot'), g = c.getContext('2d'), d = g.getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 16) if (d[i] > 0) n++; return n; });
  check(res.mascot > 500, 'linh vật Ā Bǎo không được vẽ');
  res.bubble = await p.evaluate(() => document.getElementById('bub').textContent.trim().length);
  check(res.bubble > 0, 'Ā Bǎo chưa nói câu nào');
  res.crowd = await p.evaluate(() => document.querySelectorAll('#stage .av').length);
  res.keys = await p.evaluate(() => document.querySelectorAll('#keys b').length);
  check(res.keys > 0, 'nút bình luận ngay không có phím mẫu');
  res.lite = await p.evaluate(() => __live.Loop.lite);
  res.hscroll = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
  check(!res.hscroll, 'tràn ngang');
  await p.goto(BASE + '?demo=1&music=0&voice=0&only=troll');
  await p.waitForSelector('.tr canvas');
  await p.waitForTimeout(3500);
  await p.screenshot({ path: `${OUT}/live-troll-${W}.png` });
  await p.waitForSelector('.ov .q', { timeout: 30000 }).catch(() => null);
  res.askShown = !!(await p.$('.ov .q'));
  check(res.askShown, 'Ā Bǎo chết mà không hiện câu cứu');
  await p.screenshot({ path: `${OUT}/live-cuu-${W}.png` });
  await p.waitForSelector('.ov', { state: 'detached', timeout: 25000 }).catch(() => null);
  res.revived = await p.evaluate(() => !document.querySelector('.ov'));
  check(res.revived, 'không hồi sinh sau câu cứu');

  // C. bản tự chơi
  await p.goto(BASE + 'choi.html');
  await p.waitForSelector('#play');
  await p.screenshot({ path: `${OUT}/live-choi-menu-${W}.png` });
  await p.click('#play');
  await p.keyboard.down('ArrowRight');
  await p.waitForFunction(() => __troll.state === 'ask', null, { timeout: 20000 }).catch(() => null);
  await p.keyboard.up('ArrowRight');
  res.choiAsk = await p.evaluate(() => __troll.state);
  check(res.choiAsk === 'ask', 'choi.html: chạy vào bẫy mà không hiện câu hỏi');
  await p.screenshot({ path: `${OUT}/live-choi-chet-${W}.png` });
  if (res.choiAsk === 'ask') { await p.click('.opts button'); await p.click('#rev'); res.choiBack = await p.evaluate(() => __troll.state); check(res.choiBack === 'play', 'choi.html: không chơi tiếp sau câu hỏi'); }
  await p.waitForTimeout(800);
  await p.screenshot({ path: `${OUT}/live-choi-${W}.png` });
  res.choiHscroll = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
  check(!res.choiHscroll, 'choi.html tràn ngang');

  // D. cầu nối (tuỳ chọn)
  if (BRIDGE) {
    const br = spawn(process.execPath, [path.join(__dirname, '../live/bridge.mjs'), '--port', '8791'], { stdio: ['ignore', 'pipe', 'pipe'] });
    await new Promise(r => setTimeout(r, 1200));
    try {
      const q = await ctx.newPage(); watch(q);
      await q.goto('http://127.0.0.1:8791/live/?music=0&voice=0&q=60&ws=ws://127.0.0.1:8791/ws');
      await q.waitForFunction(() => document.getElementById('conn').className === 'on', null, { timeout: 8000 }).catch(() => null);
      res.bridgeConn = await q.evaluate(() => document.getElementById('conn').textContent);
      await q.waitForFunction(() => __live.curQ);
      await q.evaluate(() => new Promise(ok => { const ws = new WebSocket('ws://127.0.0.1:8791/ws'); ws.onopen = () => { ws.send(JSON.stringify({ t: 'inject', n: 'Bảo', c: __live.rightAnswer(__live.curQ) })); setTimeout(ok, 600); }; }));
      res.bridgeScore = await q.evaluate(() => (__live.Board.top(5).find(x => x.n === 'Bảo') || {}).s || 0);
      check(res.bridgeScore > 0, 'cầu nối: bình luận đúng gửi qua WebSocket mà không được điểm');
      await q.close();
    } finally { br.kill(); }
  }

  res.errs = errs; res.ext = [...new Set(ext)];
  check(!errs.length, 'lỗi console'); check(!ext.length, 'gọi máy chủ ngoài');
  res.bad = bad;
  console.log(JSON.stringify(res, null, 1));
  await b.close();
  process.exit(bad.length ? 1 : 0);
})();
