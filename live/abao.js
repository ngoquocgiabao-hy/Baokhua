/* Ā Bǎo linh vật 2D cho màn LIVE (live/index.html) và Vịnh Bẫy (live/troll.js).
   Vẽ tay bằng canvas theo sổ tay nhân vật (hotel/w-cast.js, PAL): chibi đầu to, tóc đen vuốt ngược lệch phải + chỏm tóc,
   sơ mi trắng có cổ, nẹp, cúc; thắt lưng da khoá bạc; ghim con dấu 宝 tròn vàng trên ngực trái; quần tây, giày da bóng.
   Bộ 'phao' thêm phao hồng quanh eo (theo video bơi thật). Không dùng ảnh, không dùng nhân vật của game khác.

   AbaoArt.draw(ctx, p): gốc toạ độ ở giữa hai bàn chân, cao ~120 đơn vị (tính cả chỏm tóc), y âm là lên trên.
   p: { jump, bob, lean, sq, arm:[aTrái,bTrái,aPhải,bPhải], leg:[trái,phải], eyes, mouth, brows, look:{x,y}, blink,
        blush, sweat, tear, float, finger:'L'|'R', tilt, t }
   Mascot(canvas, bubble): điều khiển dáng (idle, talk, point, wave, cheer, dance, sad, nervous, shock, think) + bong bóng lời. */
(function (G) {
  'use strict';
  const PAL = {
    skin: '#f3cfae', skinSh: '#e5b893', hair: '#17181f', hairHi: '#3b3f50', shirt: '#f7f8fb', shirtSh: '#dde3ee',
    trousers: '#1b1d26', shoe: '#0b0b10', belt: '#16171b', buckle: '#d9dde3', float: '#ff4f9a', floatHi: '#ffc2dc',
    seal: '#FFD91F', sealInk: '#c8102e', ink: '#23252e', mouth: '#7a2632', tongue: '#ff8a95'
  };
  const ZH = '"PingFang SC","Hiragino Sans GB","Noto Sans SC","Noto Sans CJK SC","Microsoft YaHei",sans-serif';
  const LW = 1.6;

  function limb(ctx, x0, y0, x1, y1, w, col) {
    ctx.lineCap = 'round';
    ctx.strokeStyle = PAL.ink; ctx.lineWidth = w + LW * 2; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  }
  function blob(ctx, x, y, rx, ry, col, stroke) {
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill();
    if (stroke !== false) { ctx.strokeStyle = PAL.ink; ctx.lineWidth = LW; ctx.stroke(); }
  }

  /* tay: s = -1 bên trái màn hình, 1 bên phải; a = góc cánh tay từ thẳng xuống, dương = giơ ra ngoài; b = gập khuỷu thêm */
  function arm(ctx, s, a, b, finger) {
    const sx = s * 13.2, sy = -47.5;
    const ex = sx + s * Math.sin(a) * 9.5, ey = sy + Math.cos(a) * 9.5;
    const a2 = a + b, hx = ex + s * Math.sin(a2) * 9, hy = ey + Math.cos(a2) * 9;
    limb(ctx, sx, sy, ex, ey, 7.6, PAL.shirt);
    limb(ctx, ex, ey, hx, hy, 7, PAL.shirt);
    // cổ tay áo
    ctx.strokeStyle = PAL.shirtSh; ctx.lineWidth = 1.2; ctx.beginPath();
    const px = -Math.cos(a2) * s, py = Math.sin(a2);   // pháp tuyến
    const cx = hx - s * Math.sin(a2) * 2.2, cy = hy - Math.cos(a2) * 2.2;
    ctx.moveTo(cx + px * 3.2, cy + py * 3.2); ctx.lineTo(cx - px * 3.2, cy - py * 3.2); ctx.stroke();
    if (finger) {
      const fx = hx + s * Math.sin(a2) * 5.5, fy = hy + Math.cos(a2) * 5.5;
      limb(ctx, hx, hy, fx, fy, 2.6, PAL.skin);
    }
    blob(ctx, hx + s * Math.sin(a2) * 1.2, hy + Math.cos(a2) * 1.2, 3.9, 3.9, PAL.skin);
  }

  function leg(ctx, s, ang) {
    const hx = s * 6, hy = -24, len = 17;
    const fx = hx + Math.sin(ang) * len, fy = hy + Math.cos(ang) * len;
    limb(ctx, hx, hy, fx, fy, 9, PAL.trousers);
    // giày da bóng
    const gx = fx + s * 1.6, gy = Math.min(-3.6, fy + 2.4);
    blob(ctx, gx, gy, 7.2, 4.3, PAL.shoe);
    ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.ellipse(gx - s * 2.2, gy - 1.6, 2.3, .9, 0, 0, 7); ctx.fill();
  }

  function sealPin(ctx, x, y, r) {
    blob(ctx, x, y, r, r, PAL.seal);
    ctx.fillStyle = PAL.sealInk; ctx.font = `900 ${r * 1.18}px ${ZH}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('宝', x, y + r * .08);
  }

  function eye(ctx, s, p) {
    const lx = (p.look ? p.look.x : 0) * 1.3, ly = (p.look ? p.look.y : 0) * 1.1;
    const x = s * 9.2, y = -73;
    ctx.lineCap = 'round';
    const kind = p.blink > .5 && (p.eyes || 'open') === 'open' ? 'closed' : (p.eyes || 'open');
    if (kind === 'happy') {
      ctx.strokeStyle = PAL.ink; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(x - 3.8, y + 1); ctx.quadraticCurveTo(x, y - 4.6, x + 3.8, y + 1); ctx.stroke();
    } else if (kind === 'closed') {
      ctx.strokeStyle = PAL.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 3.6, y); ctx.quadraticCurveTo(x, y + 1.8, x + 3.6, y); ctx.stroke();
    } else if (kind === 'x') {
      ctx.strokeStyle = PAL.ink; ctx.lineWidth = 2; ctx.beginPath();
      ctx.moveTo(x - 3, y - 3); ctx.lineTo(x + 3, y + 3); ctx.moveTo(x + 3, y - 3); ctx.lineTo(x - 3, y + 3); ctx.stroke();
    } else if (kind === 'wide') {
      blob(ctx, x, y, 4.6, 5.6, '#fff');
      blob(ctx, x + lx, y + ly, 2.2, 2.6, '#1d1f28', false);
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x + lx - .7, y + ly - 1, .8, 0, 7); ctx.fill();
    } else {
      blob(ctx, x + lx * .6, y + ly * .5, 3.4, kind === 'sad' ? 3.6 : 4.7, '#1d1f28', false);
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(x + lx * .6 - 1.1, y + ly * .5 - 1.7, 1.35, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(x + lx * .6 + 1.1, y + ly * .5 + 1.6, .6, 0, 7); ctx.fill();
      if (kind === 'sad') {   // mí mắt trễ
        ctx.fillStyle = PAL.skin; ctx.beginPath(); ctx.moveTo(x - 4.5, y - 4.5); ctx.lineTo(x + 4.5, y - 4.5); ctx.lineTo(x + 4.5, y - 1.6 + s * 1.5); ctx.lineTo(x - 4.5, y - 1.6 - s * 1.5); ctx.fill();
        ctx.strokeStyle = PAL.ink; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(x - 4, y - 1.6 - s * 1.4); ctx.lineTo(x + 4, y - 1.6 + s * 1.4); ctx.stroke();
      }
    }
  }

  function face(ctx, p) {
    // lông mày
    const br = p.brows || 0;
    ctx.strokeStyle = PAL.hair; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
    for (const s of [-1, 1]) {
      let y0 = -82.5, y1 = -83.5;
      if (br === 1) { y0 -= 1.8; y1 -= 2.4; }
      else if (br === -1) { y0 += .2; y1 -= 1.8; }
      else if (br === 's') { y0 -= 2.4; y1 += .6; }
      ctx.beginPath(); ctx.moveTo(s * 4.6, y0); ctx.lineTo(s * 13, y1); ctx.stroke();
    }
    eye(ctx, -1, p); eye(ctx, 1, p);
    // má hồng
    const bl = p.blush == null ? .35 : p.blush;
    if (bl > 0) { ctx.fillStyle = `rgba(255,105,130,${bl})`; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 15.5, -66, 4.2, 2.3, 0, 0, 7); ctx.fill(); } }
    // mũi
    ctx.strokeStyle = PAL.skinSh; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(.6, -69.5); ctx.lineTo(-.4, -67.6); ctx.stroke();
    // miệng
    const m = p.mouth || 'smile';
    ctx.strokeStyle = PAL.ink; ctx.lineWidth = 1.5;
    if (m === 'smile') { ctx.beginPath(); ctx.moveTo(-4.2, -64.6); ctx.quadraticCurveTo(0, -60.8, 4.2, -64.6); ctx.stroke(); }
    else if (m === 'open' || m === 'grin') {
      ctx.beginPath(); ctx.moveTo(-5.4, -65.4); ctx.quadraticCurveTo(0, -56.4, 5.4, -65.4); ctx.closePath();
      ctx.fillStyle = PAL.mouth; ctx.fill(); ctx.stroke();
      ctx.save(); ctx.clip();
      if (m === 'grin') { ctx.fillStyle = '#fff'; ctx.fillRect(-6, -66, 12, 2.6); }
      ctx.fillStyle = PAL.tongue; ctx.beginPath(); ctx.ellipse(0, -59.4, 3.4, 2.2, 0, 0, 7); ctx.fill();
      ctx.restore();
    } else if (m === 'o') { blob(ctx, 0, -62.5, 2.5, 3.1, PAL.mouth); }
    else if (m === 'O') { blob(ctx, 0, -62, 3.6, 4.4, PAL.mouth); }
    else if (m === 'sad') { ctx.beginPath(); ctx.moveTo(-3.8, -61.6); ctx.quadraticCurveTo(0, -65.4, 3.8, -61.6); ctx.stroke(); }
    else if (m === 'wavy') { ctx.beginPath(); ctx.moveTo(-4.5, -63); ctx.quadraticCurveTo(-2.2, -65, 0, -63); ctx.quadraticCurveTo(2.2, -61, 4.5, -63); ctx.stroke(); }
    else { ctx.beginPath(); ctx.moveTo(-3.4, -63.4); ctx.lineTo(3.4, -63.4); ctx.stroke(); }
    if (p.tear) {
      const ty = -68 + ((p.t || 0) * 14 % 9);
      ctx.fillStyle = '#8fd3ff'; ctx.beginPath(); ctx.moveTo(-12.5, ty - 3); ctx.quadraticCurveTo(-10, ty + 1.5, -12.5, ty + 2); ctx.quadraticCurveTo(-15, ty + 1.5, -12.5, ty - 3); ctx.fill();
    }
  }

  function hair(ctx) {
    ctx.fillStyle = PAL.hair; ctx.strokeStyle = PAL.ink; ctx.lineWidth = LW; ctx.lineJoin = 'round';
    // mái chính: ôm đỉnh đầu, để lộ trán (tóc vuốt ngược)
    ctx.beginPath();
    ctx.moveTo(-24.6, -73);
    ctx.bezierCurveTo(-26.5, -88, -19, -99.5, -2, -100.5);
    ctx.bezierCurveTo(15, -101, 26.5, -91, 24.8, -75);
    ctx.lineTo(22.2, -76.5);
    ctx.bezierCurveTo(21.6, -83, 17, -88.4, 8, -89.6);
    ctx.bezierCurveTo(-2, -91, -13, -89.6, -19.5, -84);
    ctx.bezierCurveTo(-21.6, -81.5, -22.4, -77.5, -22.4, -74);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // chỏm tóc vuốt lên lệch phải
    ctx.beginPath();
    ctx.moveTo(-15, -95);
    ctx.bezierCurveTo(-14, -109, 0, -117.5, 13, -112);
    ctx.bezierCurveTo(20.5, -108.6, 23.5, -101, 19, -96.5);
    ctx.bezierCurveTo(16.5, -100.5, 10.5, -101.2, 5, -99);
    ctx.bezierCurveTo(-1, -97, -8, -95.4, -15, -95);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // ánh tóc
    ctx.strokeStyle = PAL.hairHi; ctx.lineWidth = 2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-8, -104); ctx.quadraticCurveTo(2, -112, 12, -108.5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-17, -92); ctx.quadraticCurveTo(-12, -97, -5, -97.5); ctx.stroke();
    // chỏm tóc dựng (dấu hiệu nhận ra từ xa)
    ctx.strokeStyle = PAL.hair; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(4, -114); ctx.quadraticCurveTo(5, -122, 11.5, -121.5); ctx.stroke();
  }

  function floatRing(ctx, front) {
    ctx.save();
    ctx.beginPath(); ctx.ellipse(0, -25, 22, 8.4, 0, front ? 0 : Math.PI, front ? Math.PI : Math.PI * 2);
    ctx.ellipse(0, -25, 13.6, 4.2, 0, front ? Math.PI : Math.PI * 2, front ? 0 : Math.PI, true);
    ctx.closePath(); ctx.fillStyle = PAL.float; ctx.fill(); ctx.strokeStyle = PAL.ink; ctx.lineWidth = LW; ctx.stroke();
    if (front) {
      ctx.fillStyle = PAL.floatHi; ctx.beginPath(); ctx.ellipse(-12, -22.6, 3.6, 1.4, -.2, 0, 7); ctx.fill();
      sealPin(ctx, 11, -21.4, 3.4);
    }
    ctx.restore();
  }

  function draw(ctx, p) {
    p = p || {};
    const jump = p.jump || 0, bob = p.bob || 0, sq = p.sq || 1;
    // bóng dưới chân
    const sh = Math.max(.35, 1 - jump / 45);
    ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(0, 0, 21 * sh, 4.4 * sh, 0, 0, 7); ctx.fill();
    ctx.save();
    ctx.translate(p.x || 0, -jump);
    ctx.scale(1 / Math.sqrt(sq), sq);
    ctx.rotate(p.lean || 0);
    const lg = p.leg || [0, 0];
    leg(ctx, -1, lg[0]); leg(ctx, 1, lg[1]);
    ctx.translate(0, bob);
    if (p.float) floatRing(ctx, false);
    // thân sơ mi
    ctx.fillStyle = PAL.shirt; ctx.strokeStyle = PAL.ink; ctx.lineWidth = LW; ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-10.5, -51.5); ctx.quadraticCurveTo(-15.6, -51, -15.4, -45.5); ctx.lineTo(-13.8, -23.5);
    ctx.quadraticCurveTo(-13.6, -20.6, -10.5, -20.6); ctx.lineTo(10.5, -20.6); ctx.quadraticCurveTo(13.6, -20.6, 13.8, -23.5);
    ctx.lineTo(15.4, -45.5); ctx.quadraticCurveTo(15.6, -51, 10.5, -51.5); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = PAL.shirtSh; ctx.beginPath(); ctx.moveTo(9.5, -50); ctx.lineTo(13.8, -47); ctx.lineTo(12.6, -24); ctx.lineTo(9.5, -24); ctx.fill();
    // nẹp áo + cúc
    ctx.strokeStyle = PAL.shirtSh; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(0, -50); ctx.lineTo(0, -25); ctx.stroke();
    ctx.fillStyle = '#c3c8d2'; for (const y of [-44, -37.5, -31]) { ctx.beginPath(); ctx.arc(0, y, 1, 0, 7); ctx.fill(); }
    // thắt lưng da khoá bạc
    ctx.fillStyle = PAL.belt; ctx.fillRect(-13.7, -25.4, 27.4, 4.4);
    ctx.fillStyle = PAL.buckle; ctx.fillRect(-2.7, -25.8, 5.4, 5.2); ctx.strokeStyle = PAL.ink; ctx.lineWidth = .8; ctx.strokeRect(-2.7, -25.8, 5.4, 5.2);
    // cổ + cổ áo hai vạt
    ctx.fillStyle = PAL.skin; ctx.fillRect(-3.6, -55.5, 7.2, 5);
    ctx.lineWidth = LW; ctx.strokeStyle = PAL.ink; ctx.fillStyle = PAL.shirt;
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * .6, -51.6); ctx.lineTo(s * 8.6, -52.4); ctx.lineTo(s * 3.2, -45.2); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    // ghim con dấu 宝 trên ngực trái (bên phải màn hình)
    sealPin(ctx, 7.6, -42.4, 3.7);
    if (p.float) floatRing(ctx, true);
    // tay
    const a = p.arm || [.18, .15, .18, .15];
    arm(ctx, -1, a[0], a[1], p.finger === 'L');
    arm(ctx, 1, a[2], a[3], p.finger === 'R');
    // đầu
    ctx.save();
    ctx.translate(0, -54); ctx.rotate(p.tilt || 0); ctx.translate(0, 54);
    blob(ctx, -23.6, -72, 3.3, 4.6, PAL.skin); blob(ctx, 23.6, -72, 3.3, 4.6, PAL.skin);
    blob(ctx, 0, -75, 24.2, 22.4, PAL.skin);
    face(ctx, p);
    hair(ctx);
    if (p.sweat) {
      const k = ((p.t || 0) * 1.4) % 1;
      ctx.globalAlpha = 1 - k * .6;
      ctx.fillStyle = '#9edcff'; ctx.strokeStyle = PAL.ink; ctx.lineWidth = .9;
      const sx = 27, sy = -88 + k * 7;
      ctx.beginPath(); ctx.moveTo(sx, sy - 5); ctx.quadraticCurveTo(sx + 3.6, sy + 1, sx, sy + 2.4); ctx.quadraticCurveTo(sx - 3.6, sy + 1, sx, sy - 5); ctx.fill(); ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.restore();
    ctx.restore();
  }

  /* ---------- dáng theo thời gian ---------- */
  function pose(name, t, T, o) {
    o = o || {};
    const S = Math.sin, p = { t: T, bob: S(T * 2.4) * .9, arm: [.2 + S(T * 2.4) * .04, .14, .2 - S(T * 2.4) * .04, .14], look: { x: -.7, y: -.5 }, eyes: 'open', mouth: 'smile', brows: 0, blush: .35 };
    switch (name) {
      case 'point':
        Object.assign(p, { arm: [2.2 + S(T * 6) * .05, .05, .22, .2], finger: 'L', look: { x: -1, y: -1 }, mouth: o.talk ? 'open' : 'smile', lean: -.05, brows: 1 });
        break;
      case 'wave':
        Object.assign(p, { arm: [.2, .14, 2.1, .45 + S(T * 11) * .5], look: { x: 0, y: 0 }, lean: .03, eyes: S(T * 3) > .6 ? 'happy' : 'open', brows: 1 });
        break;
      case 'cheer': {
        const hop = Math.abs(S(t * 7.2)) * 15;
        Object.assign(p, { jump: hop, sq: hop < 2 ? .9 : 1.04, arm: [2.15 + S(T * 16) * .14, .55, 2.15 - S(T * 16) * .14, .55], eyes: 'happy', mouth: 'open', brows: 1, blush: .7, look: { x: 0, y: 0 } });
        break;
      }
      case 'dance': {
        const k = S(T * 5.2);
        Object.assign(p, { lean: k * .13, jump: Math.abs(k) * 5, arm: [1.5 + k * 1.1, .6, 1.5 - k * 1.1, .6], leg: [k * .22, k * .22], eyes: 'happy', mouth: S(T * 2.6) > 0 ? 'open' : 'grin', brows: 1, blush: .6, look: { x: 0, y: 0 } });
        break;
      }
      case 'sad':
        Object.assign(p, { bob: S(T * 1.4) * .5 + 1.6, tilt: .1, arm: [.04, .04, .04, .04], eyes: 'sad', mouth: 'sad', brows: 's', tear: true, blush: .2, look: { x: 0, y: .8 } });
        break;
      case 'nervous':
        Object.assign(p, { x: S(T * 42) * .7, arm: [.55, -2, .55, -2], eyes: 'wide', mouth: 'wavy', brows: 's', sweat: true, look: { x: -.8, y: -.8 } });
        break;
      case 'shock': {
        const up = t < .3 ? S(t / .3 * Math.PI) * 10 : 0;
        Object.assign(p, { jump: up, arm: [2 + S(T * 30) * .06, .7, 2 - S(T * 30) * .06, .7], eyes: 'wide', mouth: 'O', brows: 1, sweat: true, lean: .02, look: { x: -.6, y: -.4 } });
        break;
      }
      case 'think':
        Object.assign(p, { arm: [.2, .14, -.45, -2.55], look: { x: .6, y: -1 }, mouth: 'flat', brows: -1, tilt: -.06 });
        break;
      case 'bow':
        Object.assign(p, { tilt: S(Math.min(1, t * 2.4) * Math.PI) * .22, eyes: 'happy', mouth: 'smile', blush: .6, arm: [.08, .06, .08, .06] });
        break;
    }
    if (o.talk && name !== 'sad' && name !== 'nervous' && name !== 'shock') p.mouth = S(T * 17) > -.2 ? (p.mouth === 'grin' ? 'grin' : 'open') : 'smile';
    return p;
  }

  /* ---------- điều khiển linh vật trên màn LIVE ---------- */
  function Mascot(cv, bub, opt) {
    opt = opt || {};
    const ctx = cv.getContext('2d');
    let base = 'idle', act = null, talkUntil = 0, bubUntil = 0, blinkAt = 0, blinkEnd = 0, k = 1, T0 = performance.now();
    const FEET = opt.feet || { x: 100, y: 284 }, SC = opt.scale || 1.72, UW = opt.w || 200, UH = opt.h || 300;
    function resize(scale) { k = Math.max(.5, Math.min(2, scale)); cv.width = Math.round(UW * k); cv.height = Math.round(UH * k); }
    resize(1);
    let bubTimer = 0;
    const api = {
      resize,
      base(n) { base = n; },
      pose(n, ms) { act = { n, t0: performance.now(), until: performance.now() + (ms || 1800) }; },
      get busy() { return performance.now() < bubUntil; },
      get current() { return act && performance.now() < act.until ? act.n : base; },
      say(html, ms, o) {
        o = o || {};
        if (!bub) return;
        ms = ms || 4200;
        bub.innerHTML = html;
        bub.className = 'bub ' + (o.cls || '');
        void bub.offsetWidth; bub.classList.add('show');
        const now = performance.now(); talkUntil = now + Math.min(ms, o.talk || 1500); bubUntil = now + ms;
        clearTimeout(bubTimer); bubTimer = setTimeout(() => bub.classList.remove('show'), ms);
        if (o.pose) api.pose(o.pose, o.poseMs || Math.min(ms, 2600));
      },
      draw(now) {
        const T = (now - T0) / 1000;
        let n = base, t = T;
        if (act) { if (now < act.until) { n = act.n; t = (now - act.t0) / 1000; } else act = null; }
        const p = pose(n, t, T, { talk: now < talkUntil });
        if (now > blinkAt) { blinkEnd = now + 130; blinkAt = now + 2200 + Math.random() * 3200; }
        p.blink = now < blinkEnd ? 1 : 0;
        ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
        ctx.setTransform(k, 0, 0, k, 0, 0);
        // đảo đá nhỏ dưới chân + sóng
        const fx = FEET.x, fy = FEET.y;
        ctx.fillStyle = '#2d3b46'; ctx.beginPath(); ctx.moveTo(fx - 62, fy + 16); ctx.bezierCurveTo(fx - 56, fy - 4, fx - 30, fy - 6, fx, fy - 4); ctx.bezierCurveTo(fx + 34, fy - 6, fx + 58, fy - 2, fx + 66, fy + 16); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#3f8a5e'; ctx.beginPath(); ctx.moveTo(fx - 52, fy - 1); ctx.bezierCurveTo(fx - 30, fy - 8, fx + 30, fy - 8, fx + 56, fy); ctx.lineTo(fx + 50, fy + 2); ctx.bezierCurveTo(fx + 20, fy - 3, fx - 20, fy - 3, fx - 50, fy + 2); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 2; ctx.beginPath();
        for (let x = -70; x <= 70; x += 7) { const y = fy + 14 + Math.sin(x * .12 + T * 2.6) * 1.8; x === -70 ? ctx.moveTo(fx + x, y) : ctx.lineTo(fx + x, y); }
        ctx.stroke();
        ctx.save(); ctx.translate(fx, fy); ctx.scale(SC, SC); draw(ctx, p); ctx.restore();
      },
      head() { return { x: FEET.x, y: FEET.y - 75 * SC }; }
    };
    return api;
  }

  G.AbaoArt = { draw, pose, PAL };
  G.Mascot = Mascot;
})(typeof window !== 'undefined' ? window : globalThis);
