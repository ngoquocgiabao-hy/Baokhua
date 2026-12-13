/* Vịnh Bẫy 陷阱湾 (xiànjǐng wān) · trò vượt bẫy của Ā Bǎo cho LIVE tự động và cho người xem tự chơi (13/12/2026).
   Trò tự viết theo thể loại "nền tảng bẫy khó" (platformer troll): cảnh vịnh Hạ Long, núi đá vôi, bè gỗ, cua dưới nước.
   - Troll.sim(i)      : mô phỏng 1 màn, không cần trình duyệt (kiểm thử chạy bằng Node: tools/test/live-troll.js)
   - Troll.bot(S)      : "Ā Bǎo tự chạy" cho LIVE: biết nhảy hố, nhảy bậc; bẫy nào đã làm Ā Bǎo chết một lần thì nhớ cách né
   - Troll.view(cv, S) : vẽ canvas (nền trời, núi đá, biển, bè, bẫy, Ā Bǎo)
   Bẫy: drop (sàn sập), spike (chông bật lên), rock (đá rơi trúng đầu), crab (cua nhảy khỏi nước khi đang bay qua hố),
        flag (cờ đích chạy mất – chỉ để trêu, không chết). */
(function (G) {
  'use strict';
  const GRAV = 1700, RUN = 170, JUMP = 560, HW = 24, HH = 44, GROUND = 330, SEA = 372, VIEW_W = 540, VIEW_H = 420;

  /* ---------- màn chơi: mỗi màn là chuỗi đoạn, dựng thành sàn + bẫy ---------- */
  // ['g', rộng] nền đá · ['gap', rộng] hố nước · ['gapc', rộng] hố có cua · ['raft', rộng] bè gỗ ngang mặt đất
  // ['drop', rộng] sàn sập (trông y như nền) · ['spike'] chông ẩn · ['rock'] đá rơi · ['step', cao, rộng] bậc đá
  // ['cp'] đèn lồng lưu chỗ hồi sinh · ['flag'] cờ đích (màn cuối: cờ chạy) · ['end'] đích
  const LEVELS = [
    { zh: '海边', py: 'hǎibiān', vi: 'bờ biển', sky: 'day', segs: [
      ['g', 260], ['gap', 70], ['g', 160], ['spike'], ['g', 90], ['cp'], ['gap', 80], ['g', 120], ['drop', 60], ['g', 140],
      ['step', 40, 80], ['g', 120], ['end']] },
    { zh: '小岛', py: 'xiǎodǎo', vi: 'đảo nhỏ', sky: 'day', segs: [
      ['g', 220], ['rock'], ['g', 80], ['gap', 75], ['raft', 70], ['gap', 70], ['g', 120], ['cp'], ['gapc', 85], ['g', 140],
      ['spike'], ['g', 80], ['drop', 60], ['g', 160], ['end']] },
    { zh: '渔船', py: 'yúchuán', vi: 'thuyền chài', sky: 'eve', segs: [
      ['g', 200], ['drop', 60], ['drop', 60], ['g', 100], ['gapc', 80], ['raft', 80], ['gap', 70], ['g', 110], ['cp'],
      ['rock'], ['g', 60], ['step', 50, 70], ['g', 100], ['spike'], ['g', 70], ['gap', 85], ['g', 180], ['end']] },
    { zh: '夜市', py: 'yèshì', vi: 'chợ đêm', sky: 'night', segs: [
      ['g', 200], ['spike'], ['spike'], ['g', 80], ['gapc', 80], ['g', 100], ['rock'], ['g', 70], ['cp'], ['drop', 60],
      ['g', 90], ['gap', 80], ['raft', 60], ['gapc', 80], ['g', 120], ['cp'], ['step', 55, 60], ['spike'], ['g', 80], ['end']] },
    { zh: '大桥', py: 'dàqiáo', vi: 'cây cầu lớn', sky: 'night', segs: [
      ['g', 200], ['rock'], ['g', 60], ['drop', 60], ['g', 170], ['gapc', 85], ['g', 100], ['cp'], ['spike'], ['g', 60],
      ['gap', 80], ['raft', 60], ['gap', 80], ['g', 90], ['rock'], ['g', 60], ['cp'], ['drop', 60], ['g', 60], ['spike'],
      ['g', 120], ['flag'], ['g', 60], ['gap', 80], ['g', 100], ['drop', 60], ['g', 200], ['end']] }
  ];

  function build(li) {
    const L = LEVELS[li], plats = [], traps = [], cps = [];
    let x = 0, goal = 0, flag = null;
    const ground = (w, o) => { const p = Object.assign({ x, y: GROUND, w, h: 60, kind: 'rock', y0: GROUND, vy: 0 }, o || {}); plats.push(p); x += w; return p; };
    for (const s of L.segs) {
      const k = s[0];
      if (k === 'g') ground(s[1]);
      else if (k === 'gap') x += s[1];
      else if (k === 'gapc') { traps.push({ type: 'crab', a: x, b: x + s[1] }); x += s[1]; }
      else if (k === 'raft') ground(s[1], { kind: 'wood', h: 14 });
      else if (k === 'drop') { const p = ground(s[1], { kind: 'rock', trap: true }); traps.push({ type: 'drop', p }); }
      else if (k === 'spike') { traps.push({ type: 'spike', x: x + 60, w: 30 }); ground(120); }
      else if (k === 'rock') { traps.push({ type: 'rock', tx: x + 60 }); ground(200); }
      else if (k === 'step') { plats.push({ x, y: GROUND - s[1], w: s[2], h: 60 + s[1], kind: 'rock', y0: GROUND - s[1], vy: 0 }); x += s[2]; }
      else if (k === 'cp') { cps.push(x + 50); ground(100); }
      else if (k === 'flag') { flag = { x: x - 40, run: x + 200, moved: false }; }
      else if (k === 'end') { ground(160); goal = x - 90; }
    }
    if (flag) { flag.run = goal; traps.push({ type: 'flag', f: flag }); }
    traps.forEach((t, i) => { t.id = li + ':' + i; t.learned = false; t.shown = false; });
    return { L, li, plats, traps, cps, goal, len: x, flag };
  }

  /* ---------- mô phỏng ---------- */
  function sim(li, keep) {
    const B = build(li), S = {
      li, L: B.L, plats: B.plats, traps: B.traps, cps: B.cps, goal: B.goal, len: B.len, flag: B.flag,
      hero: null, t: 0, cp: 40, events: [], deaths: 0, graves: [], clear: false, rocks: [], bot: { wait: 0 }
    };
    if (keep) S.traps.forEach((t, i) => { if (keep[i]) { t.learned = true; t.shown = true; } });
    function reset(fromStart) {
      if (fromStart) S.cp = 40;
      S.plats.forEach(p => { p.y = p.y0; p.vy = 0; p.falling = false; p.gone = false; p.st = 0; });
      S.plats = S.plats.filter(p => !p.rockBlock);
      S.rocks = [];
      S.traps.forEach(t => { t.on = false; t.done = false; t.tt = 0; t.hit = false; if (t.type === 'flag') { t.f.moved = false; t.f.dx = 0; } });
      const g = groundAt(S.cp);
      S.hero = { x: S.cp - HW / 2, y: (g ? g.y : GROUND) - HH, vx: 0, vy: 0, on: true, dead: false, dt: 0, face: 1, air: 0, jumpLock: 0 };
      S.bot = { wait: 0, back: 0 };
    }
    function groundAt(cx) { let best = null; for (const p of S.plats) if (!p.gone && cx >= p.x && cx <= p.x + p.w && (!best || p.y < best.y)) best = p; return best; }
    function solidAt(px, py) { for (const p of S.plats) if (!p.gone && px >= p.x && px < p.x + p.w && py >= p.y && py < p.y + p.h) return p; return null; }
    function overlaps(h, p) { return h.x < p.x + p.w && h.x + HW > p.x && h.y < p.y + p.h && h.y + HH > p.y; }
    function die(trap, cause) {
      const h = S.hero; if (h.dead) return;
      h.dead = true; h.dt = 0; h.vy = -520; h.vx = -60 * h.face;
      S.deaths++; S.graves.push({ x: h.x + HW / 2, y: Math.min(h.y + HH, GROUND) });
      if (trap) { trap.learned = true; trap.shown = true; }
      S.events.push({ e: 'die', trap, cause });
    }
    S.reset = reset; S.groundAt = groundAt; S.solidAt = solidAt;
    S.revive = fromStart => { reset(fromStart); S.events.push({ e: 'revive', fromStart: !!fromStart }); };
    S.step = function (dt, inp) {
      S.t += dt;
      const h = S.hero;
      if (S.clear) return;
      if (h.dead) { h.dt += dt; h.vy += GRAV * dt; h.y += h.vy * dt; h.x += h.vx * dt; return; }
      inp = inp || {};
      // ngang
      const dir = (inp.r ? 1 : 0) - (inp.l ? 1 : 0);
      h.vx = dir * RUN; if (dir) h.face = dir;
      if (inp.j && h.on && h.jumpLock <= 0 && !(h.stand && h.stand.falling)) { h.vy = -JUMP; h.on = false; h.jumpLock = .12; S.events.push({ e: 'jump' }); }
      h.jumpLock -= dt;
      h.x += h.vx * dt;
      if (h.x < 0) h.x = 0;
      for (const p of S.plats) if (!p.gone && overlaps(h, p)) { if (h.vx > 0) h.x = p.x - HW; else if (h.vx < 0) h.x = p.x + p.w; }
      // dọc
      h.vy += GRAV * dt; if (h.vy > 900) h.vy = 900;
      h.y += h.vy * dt; h.on = false;
      let stand = null;
      for (const p of S.plats) if (!p.gone && overlaps(h, p)) {
        if (h.vy >= 0 && h.y + HH - h.vy * dt <= p.y + 8) { h.y = p.y - HH; h.vy = Math.max(0, p.vy); h.on = !p.falling; stand = p; }   // sàn đang sập: không bật nhảy được
        else if (h.vy < 0) { h.y = p.y + p.h; h.vy = 0; }
      }
      h.stand = stand;
      if (h.on) h.air = 0; else h.air += dt;
      // sàn sập
      for (const p of S.plats) {
        if (p.trap && stand === p && !p.falling) { p.st += dt; if (p.st > .12) { p.falling = true; p.vy = 220; const tr = S.traps.find(t => t.p === p); tr.on = true; S.events.push({ e: 'trap', trap: tr }); } }
        if (p.falling) { p.vy += 2400 * dt; p.y += p.vy * dt; if (p.y > SEA + 200) p.gone = true; }
      }
      const cx = h.x + HW / 2, foot = h.y + HH;
      for (const tr of S.traps) {
        if (tr.type === 'spike') {
          if (!tr.on && Math.abs(cx - (tr.x + tr.w / 2)) < 40 + tr.w / 2) { tr.on = true; tr.tt = 0; S.events.push({ e: 'trap', trap: tr }); }
          if (tr.on) { tr.tt += dt; if (tr.tt > .05 && h.x + HW > tr.x + 3 && h.x < tr.x + tr.w - 3 && foot > GROUND - 22) die(tr, 'spike'); }
        } else if (tr.type === 'rock') {
          if (!tr.on && cx >= tr.tx) { tr.on = true; tr.tt = 0; S.rocks.push({ tr, x: tr.tx + 30, y: -60, vy: 600, w: 40, h: 40, done: false }); S.events.push({ e: 'trap', trap: tr }); }
          if (tr.on) tr.tt += dt;
        } else if (tr.type === 'crab') {
          if (!tr.on && !tr.done && cx > tr.a - 70 && cx < tr.a) { tr.on = true; tr.tt = 0; S.events.push({ e: 'trap', trap: tr }); }
          if (tr.on) {
            tr.tt += dt;
            const k = tr.tt / 1.28;
            tr.cy = k < 1 ? GROUND + 42 - 162 * Math.sin(Math.PI * k) : SEA + 30;
            tr.cx = (tr.a + tr.b) / 2;
            if (k < 1 && Math.abs(cx - tr.cx) < (HW + 28) / 2 && h.y < tr.cy + 10 && foot > tr.cy - 10) die(tr, 'crab');
            if (k >= 1) tr.done = true;   // cua lặn hẳn tới lần hồi sinh sau
          }
        } else if (tr.type === 'flag') {
          const f = tr.f;
          if (!f.moved && cx > f.x - 70) { f.moved = true; f.dx = 0; S.events.push({ e: 'trap', trap: tr }); tr.shown = true; tr.learned = true; }
          if (f.moved && f.dx < f.run - f.x) f.dx = Math.min(f.run - f.x, f.dx + 420 * dt);
        }
      }
      for (const r of S.rocks) {
        if (r.done) continue;
        r.vy += 3000 * dt; r.y += r.vy * dt;
        const g = groundAt(r.x + r.w / 2), top = g ? g.y : GROUND;
        if (overlaps(h, r) && !h.dead) die(r.tr, 'rock');
        if (r.y + r.h >= top) { r.y = top - r.h; r.done = true; S.plats.push({ x: r.x, y: r.y, w: r.w, h: r.h + 60, kind: 'boulder', y0: r.y, vy: 0, rockBlock: true }); }
      }
      if (h.y > SEA + 10 && !h.dead) {
        const tr = S.traps.find(t => (t.type === 'drop' && t.p.falling && cx > t.p.x - 30 && cx < t.p.x + t.p.w + 30));
        die(tr || null, 'sea');
      }
      for (const c of S.cps) if (cx > c && S.cp < c && h.on) { S.cp = c; S.events.push({ e: 'cp', x: c }); }
      if (!h.dead && cx >= S.goal && h.on) { S.clear = true; S.events.push({ e: 'clear' }); }
    };
    reset(true);
    return S;
  }

  /* ---------- Ā Bǎo tự chạy (LIVE) ---------- */
  function bot(S) {
    const h = S.hero, B = S.bot, inp = { r: true };
    if (h.dead || S.clear) return {};
    const cx = h.x + HW / 2, front = h.x + HW, foot = h.y + HH;
    if (B.wait > 0) { B.wait -= 1 / 60; return {}; }
    for (const tr of S.traps) {
      if (!tr.learned) continue;
      if (tr.type === 'rock') {
        if (tr.on && tr.tt < .45) return { l: true };                     // vừa kích đá: lùi lại, chờ đá rơi xong
      } else if (tr.type === 'crab') {
        if (front > tr.a - 14 && front < tr.a + 4 && h.on && tr.on && !tr.done) return {};   // đứng mép hố chờ cua nhảy xong, lặn rồi mới qua
      } else if (tr.type === 'spike') {
        if (h.on && front >= tr.x - 40 && front < tr.x - 20) inp.j = true;
      } else if (tr.type === 'drop') {
        if (h.on && !tr.p.falling && front >= tr.p.x - 18 && front < tr.p.x) inp.j = true;
        if (h.on && S.groundAt(cx) === tr.p) inp.j = true;                // lỡ đứng trên sàn sập (2 sàn liền nhau): nhảy ngay
      }
    }
    if (h.on) {
      if (!S.solidAt(front + 4, foot + 2)) inp.j = true;                 // hết đất phía trước: nhảy
      const wall = S.solidAt(front + 6, foot - 4);
      if (wall) inp.j = true;                                              // bậc / đá chắn: nhảy
    }
    return inp;
  }

  /* ---------- vẽ ---------- */
  const SKY = {
    day: ['#7cc8f0', '#c9ecff', '#3f8f9e', '#2b6f86'],
    eve: ['#f39a6b', '#ffd6a0', '#6a5a86', '#3b4f78'],
    night: ['#0d1b3a', '#28407a', '#1b2b52', '#10203f']
  };
  /* Ā Bǎo vẽ tay bằng canvas theo sổ tay nhân vật: sơ mi trắng, quần tây sẫm, tóc vuốt, con dấu 宝, phao hồng (chuyến bơi vịnh) */
  function abao(ctx, now, run, air, bob) {
    const sw = run ? Math.sin(now / 70) : 0, y = -bob;
    ctx.lineCap = 'round';
    // chân
    ctx.strokeStyle = '#1f2a3a'; ctx.lineWidth = 6;
    const lg = air ? [.5, -.4] : [sw * .6, -sw * .6];
    lg.forEach((a, i) => { ctx.beginPath(); ctx.moveTo(i ? 3 : -3, y - 20); ctx.lineTo((i ? 3 : -3) + Math.sin(a) * 12, y - 20 + Math.cos(a) * 18); ctx.stroke(); });
    ctx.fillStyle = '#111'; lg.forEach((a, i) => { ctx.beginPath(); ctx.ellipse((i ? 3 : -3) + Math.sin(a) * 12 + 2, y - 2 + Math.cos(a) * 0, 5, 2.6, 0, 0, 7); ctx.fill(); });
    // tay sau
    ctx.strokeStyle = '#f1d3b5'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(-6, y - 40); ctx.lineTo(-8 - sw * 7, y - 26 - (air ? 10 : 0)); ctx.stroke();
    // thân sơ mi trắng
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#c9d6e2'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(-10, y - 44); ctx.lineTo(10, y - 44); ctx.lineTo(9, y - 20); ctx.lineTo(-9, y - 20); ctx.closePath(); ctx.fill(); ctx.stroke();
    // phao hồng quanh eo
    ctx.fillStyle = '#ff6fa8'; ctx.beginPath(); ctx.ellipse(0, y - 22, 15, 6, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffd1e3'; ctx.fillRect(-11, y - 24, 4, 3); ctx.fillRect(7, y - 24, 4, 3);
    // con dấu 宝
    ctx.fillStyle = '#d7263d'; ctx.fillRect(1, y - 40, 8, 8);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 7px "PingFang SC","Noto Sans SC",sans-serif'; ctx.fillText('宝', 1.6, y - 33.6);
    // tay trước
    ctx.strokeStyle = '#f1d3b5'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(7, y - 40); ctx.lineTo(10 + sw * 7, y - 27 - (air ? 12 : 0)); ctx.stroke();
    // đầu + tóc vuốt
    ctx.fillStyle = '#f6dcc2'; ctx.beginPath(); ctx.arc(1, y - 53, 9.5, 0, 7); ctx.fill();
    ctx.fillStyle = '#1a1a1f'; ctx.beginPath(); ctx.moveTo(-9, y - 50); ctx.quadraticCurveTo(-11, y - 62, -2, y - 63); ctx.lineTo(8, y - 70); ctx.quadraticCurveTo(13, y - 64, 10, y - 58); ctx.quadraticCurveTo(2, y - 60, -5, y - 57); ctx.quadraticCurveTo(-7, y - 54, -9, y - 50); ctx.fill();   // tóc vuốt ngược, chỏm trước hất lên
    ctx.fillStyle = '#1a1a1f'; ctx.fillRect(4, y - 54, 2.2, 2.6);
    ctx.strokeStyle = '#7a4a3a'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(5, y - 49, 2.5, .2, 2.4); ctx.stroke();
  }
  function view(cv, S, opt) {
    opt = opt || {};
    const ctx = cv.getContext('2d');
    let cam = 0, hero = null;
    if (opt.heroSrc) { hero = new Image(); hero.src = opt.heroSrc; }
    const hills = [];
    let seed = 7 + S.li * 13; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 24; i++) hills.push({ x: i * 160 + rnd() * 80, w: 70 + rnd() * 90, h: 90 + rnd() * 140, far: i % 2 });
    function setSim(s) { S = s; }
    function draw(now) {
      const W = cv.width, H = cv.height, sc = W / VIEW_W;
      const h = S.hero, pal = SKY[S.L.sky] || SKY.day;
      const target = Math.max(0, Math.min(S.len - VIEW_W, h.x - VIEW_W * .32));
      cam += (target - cam) * .12;
      const vh = H / sc, oy = vh - VIEW_H;   // khung thấp hơn 420: cắt bớt trời phía trên, luôn thấy mặt đất và biển
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, pal[0]); g.addColorStop(.62, pal[1]); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.setTransform(sc, 0, 0, sc, 0, oy * sc);
      if (S.L.sky === 'night') { ctx.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 40; i++) { const sx = (i * 97 - cam * .05) % VIEW_W, sy = (i * 53) % 180; ctx.fillRect((sx + VIEW_W) % VIEW_W, sy, 1.5, 1.5); } ctx.fillStyle = '#fff6c8'; ctx.beginPath(); ctx.arc(430, 70, 22, 0, 7); ctx.fill(); }
      else { ctx.fillStyle = S.L.sky === 'eve' ? '#ffe2a6' : '#fff7d6'; ctx.beginPath(); ctx.arc(440, 80, 26, 0, 7); ctx.fill(); }
      // núi đá vôi 2 lớp
      for (const pass of [1, 0]) {
        ctx.fillStyle = pass ? pal[3] + '99' : pal[2];
        const k = pass ? .2 : .45;
        for (const m of hills) {
          if (m.far !== pass) continue;
          const mx = ((m.x - cam * k) % 3840 + 3840) % 3840 - 200, base = GROUND + 20, hh = m.h * (pass ? .8 : 1);
          if (mx > VIEW_W + 100) continue;
          ctx.beginPath(); ctx.moveTo(mx, base); ctx.bezierCurveTo(mx + 4, base - hh, mx + m.w * .3, base - hh - 20, mx + m.w * .55, base - hh + 6);
          ctx.bezierCurveTo(mx + m.w * .8, base - hh + 20, mx + m.w, base - hh * .5, mx + m.w + 6, base); ctx.fill();
        }
      }
      ctx.save(); ctx.translate(-cam, 0);
      // nước
      const t = now / 1000;
      ctx.fillStyle = S.L.sky === 'night' ? '#123a5c' : '#2b8bb0';
      ctx.fillRect(cam - 10, SEA - 8, VIEW_W + 20, vh);
      ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2; ctx.beginPath();
      for (let x = Math.floor(cam / 20) * 20 - 20; x < cam + VIEW_W + 20; x += 20) { const y = SEA - 8 + Math.sin(x * .05 + t * 2) * 3; if (x === Math.floor(cam / 20) * 20 - 20) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
      ctx.stroke();
      // mộ những lần chết
      ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.font = 'bold 14px system-ui';
      for (const gv of S.graves) ctx.fillText('✕', gv.x - 5, gv.y - 2);
      // sàn
      for (const p of S.plats) {
        if (p.gone || p.x > cam + VIEW_W + 10 || p.x + p.w < cam - 10) continue;
        if (p.kind === 'wood') {
          ctx.fillStyle = '#8a5a2b'; ctx.fillRect(p.x, p.y + Math.sin(t * 2 + p.x) * 1.5, p.w, p.h);
          ctx.strokeStyle = '#5b3a1a'; ctx.lineWidth = 1.5; for (let x = p.x + 12; x < p.x + p.w; x += 14) { ctx.beginPath(); ctx.moveTo(x, p.y); ctx.lineTo(x, p.y + p.h); ctx.stroke(); }
        } else if (p.kind === 'boulder') {
          ctx.fillStyle = '#5d6168'; ctx.beginPath(); ctx.ellipse(p.x + p.w / 2, p.y + 20, p.w / 2 + 2, 22, 0, 0, 7); ctx.fill();
        } else {
          ctx.fillStyle = S.L.sky === 'night' ? '#4b5568' : '#7d8b85'; ctx.fillRect(p.x, p.y, p.w, Math.max(4, SEA + 40 - p.y));
          ctx.fillStyle = S.L.sky === 'night' ? '#3f7a5a' : '#58b36b'; ctx.fillRect(p.x, p.y, p.w, 7);
          if (p.trap) {
            const tr = S.traps.find(q => q.p === p);
            if (tr && tr.shown) { ctx.strokeStyle = '#ff5a5a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(p.x + 10, p.y + 8); ctx.lineTo(p.x + 25, p.y + 22); ctx.lineTo(p.x + 18, p.y + 34); ctx.moveTo(p.x + 40, p.y + 9); ctx.lineTo(p.x + 34, p.y + 26); ctx.stroke(); }
          }
        }
      }
      // bẫy
      for (const tr of S.traps) {
        if (tr.type === 'spike' && (tr.on || tr.shown)) {
          const up = tr.on ? Math.min(1, tr.tt / .05) : .25;
          ctx.fillStyle = tr.on ? '#d9dde3' : 'rgba(255,90,90,.6)';
          for (let i = 0; i < 3; i++) { const sx = tr.x + i * 10; ctx.beginPath(); ctx.moveTo(sx, GROUND); ctx.lineTo(sx + 5, GROUND - 22 * up); ctx.lineTo(sx + 10, GROUND); ctx.fill(); }
        }
        if (tr.type === 'rock' && tr.shown && !tr.on) { ctx.fillStyle = '#ff5a5a'; ctx.font = 'bold 22px system-ui'; ctx.fillText('!', tr.tx + 44, 140); }
        if (tr.type === 'crab' && tr.on && tr.cy < SEA) {
          ctx.fillStyle = '#e8563a'; ctx.beginPath(); ctx.ellipse(tr.cx, tr.cy, 15, 10, 0, 0, 7); ctx.fill();
          ctx.fillRect(tr.cx - 20, tr.cy - 10, 6, 8); ctx.fillRect(tr.cx + 14, tr.cy - 10, 6, 8);
          ctx.fillStyle = '#fff'; ctx.fillRect(tr.cx - 6, tr.cy - 8, 3, 3); ctx.fillRect(tr.cx + 3, tr.cy - 8, 3, 3);
        }
        if (tr.type === 'crab' && tr.shown && !tr.on) { ctx.fillStyle = 'rgba(232,86,58,.8)'; ctx.font = 'bold 18px system-ui'; ctx.fillText('!', (tr.a + tr.b) / 2 - 4, SEA - 14); }
      }
      for (const r of S.rocks) if (!r.done) { ctx.fillStyle = '#5d6168'; ctx.beginPath(); ctx.ellipse(r.x + r.w / 2, r.y + r.h / 2, r.w / 2 + 2, r.h / 2, 0, 0, 7); ctx.fill(); }
      // đèn lồng lưu chỗ
      for (const c of S.cps) {
        const lit = S.cp >= c; const gp = S.groundAt(c), y = gp ? gp.y : GROUND;
        ctx.fillStyle = '#6b4a2b'; ctx.fillRect(c - 2, y - 46, 4, 46);
        ctx.fillStyle = lit ? '#ff4d3a' : '#7a3b35'; ctx.beginPath(); ctx.ellipse(c, y - 50, 10, 12, 0, 0, 7); ctx.fill();
        if (lit) { ctx.fillStyle = 'rgba(255,200,90,.35)'; ctx.beginPath(); ctx.arc(c, y - 50, 22, 0, 7); ctx.fill(); }
      }
      // cờ đích 宝
      const fx = S.flag ? S.flag.x + (S.flag.moved ? S.flag.dx : 0) : S.goal;
      const gp = S.groundAt(fx), fy = gp ? gp.y : GROUND;
      ctx.fillStyle = '#ddd'; ctx.fillRect(fx, fy - 90, 4, 90);
      ctx.fillStyle = '#d7263d'; ctx.beginPath(); ctx.moveTo(fx + 4, fy - 90); ctx.lineTo(fx + 46, fy - 76); ctx.lineTo(fx + 4, fy - 62); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 16px "PingFang SC","Noto Sans SC",sans-serif'; ctx.fillText('宝', fx + 10, fy - 70);
      // Ā Bǎo
      const hx = h.x + HW / 2, hy = h.y + HH;
      ctx.save(); ctx.translate(hx, hy);
      if (h.dead) ctx.rotate(Math.min(6, h.dt * 9));
      else if (!h.on) ctx.rotate(h.face * Math.max(-.3, Math.min(.3, h.vy / 1500)));
      const bob = h.on && h.vx ? Math.abs(Math.sin(now / 70)) * 3 : 0;
      if (h.face < 0) ctx.scale(-1, 1);
      if (hero && hero.complete && hero.naturalWidth) {
        const dh = 64, dw = dh * hero.naturalWidth / hero.naturalHeight;
        ctx.drawImage(hero, -dw / 2, -dh - bob, dw, dh);
      } else if (G.AbaoArt) {
        // linh vật chibi chung với màn LIVE (live/abao.js): sơ mi trắng, phao hồng, chạy thì vung tay chân
        const run = h.on && h.vx !== 0, ph = now / 65, k = Math.sin(ph);
        const p = { t: now / 1000, float: true, lean: run ? .1 : 0, bob: run ? -Math.abs(Math.cos(ph)) * 1.6 : 0, look: { x: 1, y: 0 }, blush: .4,
          leg: run ? [k * .55, -k * .55] : !h.on ? [.45, -.35] : [0, 0],
          arm: run ? [.35 - k * .6, .5, .35 + k * .6, .5] : !h.on ? [2, .5, 2, .5] : [.2, .15, .2, .15],
          eyes: h.dead ? 'x' : !h.on ? 'wide' : 'open', mouth: h.dead ? 'O' : !h.on ? 'o' : run ? 'open' : 'smile', brows: h.dead ? 1 : 0 };
        ctx.scale(.8, .8); G.AbaoArt.draw(ctx, p);
      } else { ctx.scale(1.3, 1.3); abao(ctx, now, h.on && h.vx !== 0, !h.on, bob); }
      ctx.restore();
      ctx.restore();
    }
    // vị trí Ā Bǎo trên khung vẽ (0–1), để màn LIVE bắn hiệu ứng đúng chỗ
    function heroPt() { const sc = cv.width / VIEW_W, oy = cv.height / sc - VIEW_H; return { x: (S.hero.x + HW / 2 - cam) * sc / cv.width, y: (S.hero.y + HH + oy) * sc / cv.height }; }
    return { draw, setSim, heroPt, get cam() { return cam; }, snap() { cam = Math.max(0, Math.min(S.len - VIEW_W, S.hero.x - VIEW_W * .32)); } };
  }

  G.Troll = { LEVELS, sim, bot, view, VIEW_W, VIEW_H, GROUND };
})(typeof window !== 'undefined' ? window : globalThis);
