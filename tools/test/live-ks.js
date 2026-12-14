/* Kiểm thử màn "Khách sạn LIVE" (live/khachsan.html): LIVE trong thế giới 3D của game Khách sạn.
   node tools/test/live-ks.js <thư mục ảnh> [rộng] [cao]   (cần máy chủ tĩnh ở http://127.0.0.1:8765 như run-all.sh)
   A. Chấm điểm: 4 kiểu câu (nghe, điền, từ, gõ pinyin) × 40 câu: đáp án đúng = 1, sai = 0, tán gẫu không bị tính là đúng
   B. ?demo=1&fast=1: người xem ảo vào hàng (có tên trên đầu khách 3D), trả lời, khách được phục vụ, phòng sáng tên,
      mùa khách sạn tăng, tới mốc thì mở khoá công trình, có tour bỏ phiếu bay tới khu phố
   C. Người xem thật bình luận → đứng trước khách vãng lai; quà không cộng điểm; gõ "điểm" không làm hỏng gì
   Kèm: 0 lỗi console, 0 gọi máy chủ ngoài, không tràn ngang, ảnh từng bước. Thoát 1 nếu hỏng. */
'use strict';
const { chromium } = require('playwright');
const path = require('path');
const args = process.argv.slice(2).filter(a => !a.startsWith('--'));
const OUT = args[0] || 'tools/test/out', W = +args[1] || 390, H = +args[2] || 844;
const URL = 'http://127.0.0.1:8765/live/khachsan.html';
const res = { size: `${W}x${H}` }; const bad = [];
const check = (ok, what) => { if (!ok) bad.push(what); return ok; };

(async () => {
  // máy không có card đồ hoạ: WebGL chạy bằng phần mềm (chậm nhưng vẽ đúng)
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const errs = [], ext = [];
  const ctx = await b.newContext({ viewport: { width: W, height: H } });
  const watch = p => {
    p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    p.on('pageerror', e => errs.push('PAGE ' + e.message));
    p.on('request', r => { const u = r.url(); if (!/^http:\/\/127\.0\.0\.1:8765\//.test(u) && !u.startsWith('data:') && !u.startsWith('blob:')) ext.push(u); });
  };
  const p = await ctx.newPage(); watch(p);
  const shot = n => p.screenshot({ path: path.join(OUT, `live-ks-${W}-${n}.png`) });
  const ready = () => p.waitForFunction(() => window.__ks && window.__ks.ready, null, { timeout: 120000 });

  // A. chấm điểm
  await p.goto(URL + '?music=0&voice=0&reset=1'); await ready();
  res.judge = await p.evaluate(() => {
    const K = __ks, out = {};
    for (const ty of ['nghe', 'dien', 'tu', 'go']) {
      let ok = 0, wr = 0, chat = 0;
      for (let i = 0; i < 40; i++) {
        const q = K.makeQ(1 + (i % 5), ty);
        if (q.ty !== ty) { ok++; wr++; chat++; continue; }   // thẻ không hợp kiểu này thì máy tự đổi kiểu: bỏ qua
        if (K.judge(q, K.rightAnswer(q)) === 1) ok++;
        if (K.judge(q, K.wrongAnswer(q)) === 0) wr++;
        if (K.judge(q, 'hay quá') !== 1 && K.judge(q, 'chào mọi người') !== 1 && K.judge(q, '') == null) chat++;
        if (ty !== 'go' && (q.opts.length !== 4 || new Set(q.opts.map(o => o.t || o.z)).size !== 4)) wr = -99;   // 4 lựa chọn khác nhau
      }
      out[ty] = `${ok}/40 đúng · ${wr}/40 sai · ${chat}/40 tán gẫu`;
      if (ok !== 40 || wr !== 40 || chat !== 40) out.bad = (out.bad || '') + ty + ' ';
    }
    // đáp án kiểu khác: "đáp án B", "chọn 2"
    const q = K.makeQ(1, 'tu'); const L = 'ABCD'[q.a];
    out.forms = [K.judge(q, 'đáp án ' + L), K.judge(q, L.toLowerCase()), K.judge(q, 'chọn ' + (q.a + 1))].join('');
    return out;
  });
  check(!res.judge.bad, 'chấm điểm hỏng: ' + res.judge.bad);
  check(res.judge.forms === '111', 'không nhận "đáp án B"/"b"/"chọn 2": ' + res.judge.forms);
  // mùa khách sạn: bậc thang tăng dần, sao 1 → 5, tầng 2 → 5
  res.ladder = await p.evaluate(() => { const K = __ks, a = K.stateFor(0), z = K.stateFor(9999); return { a: [a.star, a.floors], z: [z.star, z.floors, Object.keys(z.own).length], inc: K.LADDER.every((L, i) => !i || L.n > K.LADDER[i - 1].n) }; });
  check(res.ladder.a.join() === '1,2' && res.ladder.z[0] === 5 && res.ladder.z[1] === 5 && res.ladder.inc, 'bậc thang mùa khách sạn sai ' + JSON.stringify(res.ladder));

  // B. người xem ảo, nhịp nhanh, mùa gần mốc (3 → mốc 4 mở cây dừa), tour sau 2 khách
  await p.goto(URL + '?demo=1&fast=1&music=0&reset=1&seed=3&tour=2'); await ready();
  await p.waitForTimeout(2500); await shot('1-hang');
  res.tags = await p.evaluate(() => [...document.querySelectorAll('#tags .tg')].filter(e => +getComputedStyle(e).opacity > .5 && e.textContent.trim()).length);
  check(res.tags >= 2, 'không thấy tên khách trên đầu nhân vật 3D: ' + res.tags);
  await p.waitForFunction(() => __ks.LOG.some(e => e.k === 'serve'), null, { timeout: 60000 }).catch(() => {});
  await p.waitForTimeout(600); await shot('2-phong');
  await p.waitForFunction(() => __ks.LOG.some(e => e.k === 'unlock') && __ks.LOG.some(e => e.k === 'tour'), null, { timeout: 90000 }).catch(() => {});
  await p.waitForTimeout(1200); await shot('3-tour');
  await p.waitForFunction(() => __ks.Season.n >= 6, null, { timeout: 60000 }).catch(() => {});
  Object.assign(res, await p.evaluate(() => {
    const K = __ks, ev = k => K.LOG.filter(e => e.k === k).length;
    return { season: K.Season.n, rooms: Object.keys(K.Season.rooms).length, plaques: [...document.querySelectorAll('#plq .pq')].filter(e => e.textContent.trim()).length,
      served: ev('serve'), unlock: ev('unlock'), tour: ev('tour'), first: ev('first'), board: K.Board.top(3).length, palm: !!K.stateFor(K.Season.n).own.palm,
      card: document.querySelectorAll('#card .op, #card .typ').length, low: K.low, calls: K.W.debug().calls, tris: K.W.debug().tris };
  }));
  check(res.calls > 50 && res.tris > 10000, 'phố 3D không vẽ: ' + res.calls + ' lệnh vẽ');
  check(res.season >= 6, 'mùa khách sạn không tăng: ' + res.season);
  check(res.rooms >= 2 && res.plaques >= 2, 'phòng không sáng tên: phòng ' + res.rooms + ' biển ' + res.plaques);
  check(res.unlock >= 1 && res.palm, 'không mở khoá công trình ở mốc 4');
  check(res.tour >= 1, 'không có tour');
  check(res.first >= 1 && res.board >= 1, 'không ai được cộng điểm');
  await shot('4-sau');

  // C. người xem thật chen trước khách vãng lai · quà không cộng điểm
  await p.goto(URL + '?fast=1&music=0&reset=1'); await ready();
  await p.waitForTimeout(1500);
  res.join = await p.evaluate(async () => {
    const K = __ks, before = K.Board.top(99).length;
    K.Chat.emit({ t: 'gift', id: 'u_gift', n: 'Người tặng quà' });
    K.Chat.send('u_1', 'Linh 琳', 'chào Ā Bǎo');
    K.Chat.send('u_2', '<b>x</b>|tên', 'xin chào');
    K.Chat.send('u_1', 'Linh 琳', 'chào lần nữa');   // không vào hàng 2 lần
    K.Chat.send('u_3', 'Gấu', 'điểm');
    await new Promise(r => setTimeout(r, 400));
    const ids = K.Q.map(g => g.id).concat(K.Desk.pending.map(g => g.id));
    const iv = ids.indexOf('u_1'), firstNpcAfter = ids.findIndex((x, i) => i > 0 && x.startsWith('npc_'));
    return { ids, dup: ids.filter(x => x === 'u_1').length, ahead: firstNpcAfter < 0 || iv < firstNpcAfter, giftPts: K.Board.top(99).length - before, html: document.getElementById('tags').innerHTML.includes('<b>') };
  });
  check(res.join.dup === 1, 'người xem vào hàng 2 lần');
  check(res.join.ahead, 'người xem không đứng trước khách vãng lai: ' + res.join.ids.join(','));
  check(res.join.giftPts === 0, 'quà TikTok bị cộng điểm');
  check(!res.join.html, 'tên người xem chèn được HTML');
  await p.waitForTimeout(2500); await shot('5-nguoi-that');

  // tràn ngang
  res.overflow = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
  check(!res.overflow, 'tràn ngang');
  res.errs = errs.filter(e => !/GPU stall|GL Driver Message|AudioContext|autoplay/i.test(e)); res.ext = ext;
  check(!res.errs.length, 'lỗi console'); check(!ext.length, 'gọi máy chủ ngoài');
  await b.close();
  res.bad = bad;
  console.log(JSON.stringify(res, null, 1));
  process.exit(bad.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
