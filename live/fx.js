/* Hiệu ứng cho màn LIVE (live/index.html): một vòng vẽ duy nhất (Loop), nền nhiều lớp (Bg), hạt pháo giấy/pháo hoa (Fx).
   Mọi toạ độ theo khung 540×960 của #app. Mượt khi LIVE: chỉ một requestAnimationFrame, nền vẽ 30 khung/giây,
   hình vẽ sẵn (gradient, núi đá vôi, đèn lồng, đốm sáng), giới hạn số hạt, tự giảm hiệu ứng khi máy chậm (Loop.lite). */
(function (G) {
  'use strict';
  const TAU = Math.PI * 2, R = Math.random;
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };

  /* ---------- vòng vẽ chung ---------- */
  const Loop = (() => {
    const subs = new Set(), liteCbs = [];
    let raf = 0, last = 0, acc = 0, n = 0, slowWin = 0, lite = false;
    function frame(now) {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
      // đo nhịp: 5 giây liên tiếp dưới 26 khung/giây (máy không có card đồ hoạ, máy yếu) thì tự chuyển chế độ nhẹ
      acc += dt; n++;
      if (acc >= 1) { if (!lite && n < 26 && !document.hidden) { if (++slowWin >= 5) api.setLite(true, 'tự giảm vì máy chậm'); } else slowWin = 0; acc = 0; n = 0; }
      for (const f of subs) { try { f(now, dt); } catch (e) { console.warn(e); } }
    }
    const api = {
      add(f) { subs.add(f); if (!raf) raf = requestAnimationFrame(frame); return () => subs.delete(f); },
      get lite() { return lite; },
      setLite(v, why) { if (lite === !!v) return; lite = !!v; for (const f of liteCbs) try { f(lite, why); } catch (e) {} },
      onLite(f) { liteCbs.push(f); }
    };
    return api;
  })();

  /* ---------- hình vẽ sẵn ---------- */
  const glowCache = new Map();
  function glow(col) {
    if (glowCache.has(col)) return glowCache.get(col);
    const c = mk(64, 64), g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, '#ffffff'); gr.addColorStop(.18, col); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64); glowCache.set(col, c); return c;
  }
  function blobSprite(col) {
    const c = mk(128, 128), g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return c;
  }
  function lanternSprite() {
    const c = mk(48, 64), g = c.getContext('2d');
    const gr = g.createRadialGradient(24, 30, 2, 24, 30, 24); gr.addColorStop(0, 'rgba(255,190,90,.75)'); gr.addColorStop(1, 'rgba(255,120,60,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 48, 64);
    g.fillStyle = '#e2363f'; g.beginPath(); g.ellipse(24, 30, 10, 13, 0, 0, TAU); g.fill();
    g.fillStyle = '#ff7a4a'; g.beginPath(); g.ellipse(22, 27, 4, 8, 0, 0, TAU); g.fill();
    g.fillStyle = '#ffc94a'; g.fillRect(18, 15, 12, 3); g.fillRect(18, 42, 12, 3);
    g.strokeStyle = '#ffc94a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(24, 45); g.lineTo(24, 54); g.stroke();
    return c;
  }
  function karst(w, h, col, seed, peaks) {
    const c = mk(w, h), g = c.getContext('2d');
    let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    g.fillStyle = col; g.beginPath(); g.moveTo(0, h);
    const step = w / peaks;
    for (let i = 0; i < peaks; i++) {
      const x = i * step, pw = step * (.55 + rnd() * .5), ph = h * (.35 + rnd() * .6);
      g.lineTo(x + step * .05, h * .92);
      g.bezierCurveTo(x + pw * .05, h - ph, x + pw * .3, h - ph - h * .08, x + pw * .5, h - ph + h * .02);
      g.bezierCurveTo(x + pw * .75, h - ph + h * .1, x + pw * .95, h - ph * .55, x + pw, h * .92);
    }
    g.lineTo(w, h); g.closePath(); g.fill();
    return c;
  }

  /* ---------- nền nhiều lớp ---------- */
  const PALS = {
    night: { sky: ['#06111f', '#0a2340', '#0e3150'], aur: ['#2fd3a0', '#6a5cff', '#ff4f9a'], far: '#163a57', near: '#0b2033', sea: ['#0d3354', '#061a2b'], stars: 1 },
    eve: { sky: ['#160d29', '#36173f', '#6b2b47'], aur: ['#ff8a5c', '#ff4f9a', '#ffc94a'], far: '#4a2a4f', near: '#1f1428', sea: ['#3b2340', '#140b1c'], stars: .5 },
    day: { sky: ['#08233b', '#0d3f62', '#156487'], aur: ['#4fb3ff', '#2fd3a0', '#ffc94a'], far: '#1d5578', near: '#0d2f47', sea: ['#16608a', '#0a3048'], stars: 0 }
  };
  function Bg(cv, moodFn, opt) {
    opt = opt || {};
    const ctx = cv.getContext('2d');
    let zhTile = null, k = 1, mood = '', P = null, base = null, far = null, near = null, blobs = [], lastDraw = 0, heat = 0, flashA = 0, flashCol = '#ffc94a';
    const stars = Array.from({ length: 70 }, () => ({ x: R() * 540, y: R() * 520, r: .6 + R() * 1.3, p: R() * TAU, s: 1 + R() * 2 }));
    function build() {
      const m = moodFn ? moodFn() : 'night'; if (m === mood && base) return; mood = m; P = PALS[m] || PALS.night;
      base = mk(540 * k, 960 * k); const g = base.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, base.height);
      gr.addColorStop(0, P.sky[0]); gr.addColorStop(.55, P.sky[1]); gr.addColorStop(1, P.sky[2]); g.fillStyle = gr; g.fillRect(0, 0, base.width, base.height);
      far = karst(1080 * k, 190 * k, P.far, 11, 9); near = karst(1080 * k, 150 * k, P.near, 29, 7);
      blobs = P.aur.map((c, i) => ({ img: blobSprite(c), ph: i * 2.1, sz: 430 + i * 60 }));
      // chữ Hán mờ trôi chậm (vẽ sẵn một tấm, trước đây là một lớp DOM rất lớn)
      if (opt.hanzi) {
        const rows = 8, lh = 132; zhTile = mk(540 * k, rows * lh * k); const g2 = zhTile.getContext('2d');
        g2.scale(k, k); g2.fillStyle = 'rgba(255,255,255,.05)'; g2.font = '900 120px "PingFang SC","Hiragino Sans GB","Noto Sans SC","Noto Sans CJK SC","Microsoft YaHei",sans-serif'; g2.textBaseline = 'top';
        const ch = Array.from(opt.hanzi()); let i = 0;
        for (let r = 0; r < rows; r++) for (let c = 0; c < 4; c++) g2.fillText(ch[i++ % ch.length] || '宝', -10 + c * 136, r * lh);
      }
    }
    function resize(scale) { k = Math.max(.5, Math.min(1.25, scale)); cv.width = Math.round(540 * k); cv.height = Math.round(960 * k); mood = ''; build(); }
    resize(1);
    setInterval(build, 60000);
    function draw(now, dt) {
      const gap = Loop.lite ? 125 : 66;   // nền chỉ có thứ trôi rất chậm: 15 khung/giây là đủ, đỡ cho máy phát (mỗi lần vẽ nền là ghép lại cả màn)
      if (now - lastDraw < gap) return; const d = Math.min(.12, (now - lastDraw) / 1000); lastDraw = now;
      const t = now / 1000, lite = Loop.lite;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
      ctx.drawImage(base, 0, 0);
      ctx.setTransform(k, 0, 0, k, 0, 0);
      if (zhTile) { const th = zhTile.height / k, oy = -((t * 7) % th); ctx.drawImage(zhTile, 0, oy, 540, th); ctx.drawImage(zhTile, 0, oy + th, 540, th); }
      // sao
      if (P.stars) { ctx.fillStyle = '#fff'; for (const s of stars) { ctx.globalAlpha = P.stars * (.35 + .65 * Math.abs(Math.sin(t * s.s + s.p))); ctx.fillRect(s.x, s.y, s.r, s.r); } ctx.globalAlpha = 1; }
      // cực quang mềm (lite thì bỏ)
      if (!lite) {
        ctx.globalCompositeOperation = 'lighter';
        blobs.forEach((b, i) => {
          const x = 270 + Math.sin(t * .07 + b.ph) * 230, y = 300 + Math.cos(t * .05 + b.ph * 1.3) * 260 + i * 90;
          ctx.globalAlpha = .16 + heat * .05; ctx.drawImage(b.img, x - b.sz / 2, y - b.sz / 2, b.sz, b.sz);
        });
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
      }
      // chớp sáng khi ăn mừng
      if (flashA > .01) { const g = glow(flashCol); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = flashA; ctx.drawImage(g, -200, 80, 940, 800); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; flashA *= Math.pow(.05, d); }
      // vịnh: núi đá vôi 2 lớp trôi chậm + biển
      const fx = -((t * 3) % 1080), nx = -((t * 6) % 1080);
      ctx.drawImage(far, fx, 735, 1080, 190); ctx.drawImage(far, fx + 1080, 735, 1080, 190);
      ctx.drawImage(near, nx, 790, 1080, 150); ctx.drawImage(near, nx + 1080, 790, 1080, 150);
      const sg = ctx.createLinearGradient(0, 905, 0, 960); sg.addColorStop(0, P.sea[0]); sg.addColorStop(1, P.sea[1]);
      ctx.fillStyle = sg; ctx.fillRect(0, 905, 540, 55);
      ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = 1.5;
      for (let r = 0; r < 2; r++) { ctx.beginPath(); for (let x = 0; x <= 540; x += 12) { const y = 912 + r * 16 + Math.sin(x * .03 + t * (1.4 + r * .5) + r) * 2.2; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
    }
    return { draw, resize, setHeat(h) { heat = Math.max(0, Math.min(3, h)); }, flash(col, a) { flashCol = col || '#ffc94a'; flashA = Math.min(.9, flashA + (a || .5)); } };
  }

  /* ---------- đèn lồng bay: phần tử DOM chạy bằng CSS (trình duyệt tự ghép, không vẽ lại nền) ---------- */
  function Lanterns(host, n) {
    const src = lanternSprite().toDataURL(), els = [];
    function set(k) {
      while (els.length > k) els.pop().remove();
      while (els.length < k) {
        const w = document.createElement('div'), im = document.createElement('img'); w.className = 'lan'; im.src = src; im.alt = ''; w.appendChild(im);
        const s = .55 + R() * .5, dur = 45 + R() * 40;
        w.style.cssText = `left:${(20 + R() * 480).toFixed(0)}px;width:${(48 * s).toFixed(0)}px;animation-duration:${dur.toFixed(1)}s;animation-delay:-${(R() * dur).toFixed(1)}s`;
        im.style.animationDelay = `-${(R() * 6).toFixed(1)}s`;
        host.appendChild(w); els.push(w);
      }
    }
    set(Loop.lite ? 0 : n); Loop.onLite(l => set(l ? 0 : n));
    return { set };
  }

  /* ---------- hạt: pháo giấy, đốm sáng, sao, vòng sóng, chữ bay, pháo hoa, tim ---------- */
  const CONF = ['#ffc94a', '#ff4f9a', '#2fd3a0', '#4fb3ff', '#ffffff', '#ff7a4a', '#b18cff'];
  function Fx(cv) {
    const ctx = cv.getContext('2d');
    let k = 1, ps = [], clean = true, shown = true;
    const show = v => { if (v !== shown) { shown = v; cv.style.display = v ? '' : 'none'; } };
    const cap = () => Loop.lite ? 90 : 280;
    function resize(scale) { k = Math.max(.5, Math.min(2, scale)); cv.width = Math.round(540 * k); cv.height = Math.round(960 * k); clean = false; }
    resize(1);
    function add(p) { if (ps.length >= cap()) ps.shift(); p.age = 0; ps.push(p); return p; }
    function star(x, y, r) { ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = i % 2 ? r * .38 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); }
    function heart(x, y, s) { ctx.beginPath(); ctx.moveTo(x, y + s * .35); ctx.bezierCurveTo(x - s, y - s * .3, x - s * .45, y - s * 1.05, x, y - s * .45); ctx.bezierCurveTo(x + s * .45, y - s * 1.05, x + s, y - s * .3, x, y + s * .35); ctx.fill(); }
    function draw(now, dt) {
      // không có hạt: ẩn hẳn lớp vẽ để trình duyệt khỏi ghép thêm một lớp toàn màn hình
      if (!ps.length) { if (!clean) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); clean = true; } show(false); return; }
      clean = false; show(true);
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.setTransform(k, 0, 0, k, 0, 0);
      const born = [];
      for (let i = ps.length - 1; i >= 0; i--) {
        const p = ps[i]; p.age += dt;
        const u = p.age / p.life;
        if (u >= 1) {
          if (p.kind === 'rocket') born.push(() => api.burst(p.x, p.y, { n: Loop.lite ? 18 : 42, kind: 'spark', colors: [p.col, '#ffffff', p.col2 || '#ffc94a'], speed: 230, life: 1.3, g: 90 }), () => api.ring(p.x, p.y, { col: p.col, r1: 70 }));
          if (p.kind === 'fly' && p.done) born.push(() => p.done());
          ps.splice(i, 1); continue;
        }
        if (p.kind === 'fly') {
          const e = 1 - Math.pow(1 - u, 3), mx = (p.x0 + p.tx) / 2, my = Math.min(p.y0, p.ty) - 60;
          const x = (1 - e) * (1 - e) * p.x0 + 2 * (1 - e) * e * mx + e * e * p.tx, y = (1 - e) * (1 - e) * p.y0 + 2 * (1 - e) * e * my + e * e * p.ty;
          ctx.globalAlpha = u < .85 ? 1 : (1 - u) / .15;
          ctx.font = `900 ${p.size}px system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.strokeText(p.text, x, y);
          ctx.fillStyle = p.col; ctx.fillText(p.text, x, y);
          continue;
        }
        p.vx *= p.drag; p.vy = p.vy * p.drag + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        const a = u < .7 ? 1 : (1 - u) / .3;
        ctx.globalAlpha = a;
        if (p.kind === 'conf') {
          p.rot += p.vr * dt;
          ctx.save(); ctx.translate(p.x + Math.sin(p.age * 6 + p.ph) * 6, p.y); ctx.rotate(p.rot); ctx.scale(1, Math.cos(p.age * 9 + p.ph));
          ctx.fillStyle = p.col; ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2); ctx.restore();
        } else if (p.kind === 'spark' || p.kind === 'rocket') {
          ctx.globalCompositeOperation = 'lighter';
          const s = p.size * (p.kind === 'rocket' ? 1 : (1 - u * .5));
          ctx.drawImage(glow(p.col), p.x - s, p.y - s, s * 2, s * 2);
          ctx.globalCompositeOperation = 'source-over';
        } else if (p.kind === 'star') {
          ctx.fillStyle = p.col; star(p.x, p.y, p.size * (0.6 + 0.4 * Math.sin(p.age * 14 + p.ph)));
        } else if (p.kind === 'ring') {
          ctx.strokeStyle = p.col; ctx.lineWidth = p.w * (1 - u) + .5; ctx.beginPath(); ctx.arc(p.x, p.y, p.r0 + (p.r1 - p.r0) * (1 - Math.pow(1 - u, 2)), 0, TAU); ctx.stroke();
        } else if (p.kind === 'heart') {
          ctx.fillStyle = p.col; heart(p.x + Math.sin(p.age * 4 + p.ph) * 8, p.y, p.size);
        }
      }
      ctx.globalAlpha = 1;
      for (const f of born) f();
    }
    const api = {
      draw, resize,
      get count() { return ps.length; },
      burst(x, y, o) {
        o = o || {}; const n = Loop.lite ? Math.ceil((o.n || 24) * .4) : (o.n || 24), cols = o.colors || CONF, sp = o.speed || 260, kind = o.kind || 'conf';
        for (let i = 0; i < n; i++) {
          const a = o.dir != null ? o.dir + (R() - .5) * (o.spread || 1.2) : R() * TAU, v = sp * (.35 + R() * .75);
          add({ kind, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.up || 0), g: o.g != null ? o.g : kind === 'conf' ? 420 : 140, drag: kind === 'conf' ? .985 : .97,
            life: (o.life || (kind === 'conf' ? 2.2 : 1.1)) * (.7 + R() * .5), col: cols[i % cols.length], size: o.size || (kind === 'conf' ? 7 + R() * 5 : kind === 'star' ? 5 + R() * 4 : 7 + R() * 6),
            rot: R() * TAU, vr: (R() - .5) * 14, ph: R() * TAU });
        }
      },
      ring(x, y, o) { o = o || {}; add({ kind: 'ring', x, y, vx: 0, vy: 0, g: 0, drag: 1, life: o.life || .7, col: o.col || '#ffc94a', r0: o.r0 || 8, r1: o.r1 || 90, w: o.w || 6 }); },
      fly(text, x0, y0, tx, ty, o) { o = o || {}; add({ kind: 'fly', text, x0, y0, tx, ty, life: o.life || .95, col: o.col || '#ffc94a', size: o.size || 26, done: o.done }); },
      firework(x, y, col) {
        const c = col || CONF[(R() * 5) | 0];
        add({ kind: 'rocket', x: x + (R() - .5) * 40, y: 960, vx: 0, vy: -(960 - y) / .75, g: 0, drag: 1, life: .75, col: c, col2: CONF[(R() * 7) | 0], size: 9 });
      },
      fireworks(n, box) {
        box = box || { x: 40, y: 140, w: 460, h: 380 };
        for (let i = 0; i < n; i++) setTimeout(() => api.firework(box.x + R() * box.w, box.y + R() * box.h), i * (Loop.lite ? 420 : 260));
      },
      rain(n, cols) {
        n = Loop.lite ? Math.ceil(n * .35) : n;
        for (let i = 0; i < n; i++) add({ kind: 'conf', x: R() * 540, y: -20 - R() * 260, vx: (R() - .5) * 60, vy: 60 + R() * 120, g: 160, drag: .995, life: 4 + R() * 2, col: (cols || CONF)[i % (cols || CONF).length], size: 7 + R() * 6, rot: R() * TAU, vr: (R() - .5) * 10, ph: R() * TAU });
      },
      ember() { add({ kind: 'spark', x: R() * 540, y: 965, vx: (R() - .5) * 20, vy: -(50 + R() * 80), g: -10, drag: .995, life: 3 + R() * 2, col: R() < .5 ? '#ff8a3c' : '#ffc94a', size: 4 + R() * 4 }); },
      hearts(x, y, n, col) {
        n = Loop.lite ? Math.min(3, n || 6) : (n || 6);
        for (let i = 0; i < n; i++) add({ kind: 'heart', x: x + (R() - .5) * 30, y, vx: (R() - .5) * 30, vy: -90 - R() * 90, g: -10, drag: .99, life: 1.6 + R() * .6, col: col || ['#ff4f9a', '#ff7a9e', '#ffc94a'][i % 3], size: 7 + R() * 6, ph: R() * TAU });
      },
      clear() { ps = []; }
    };
    return api;
  }

  G.LiveFx = { Loop, Bg, Fx, Lanterns, glow };
})(typeof window !== 'undefined' ? window : globalThis);
