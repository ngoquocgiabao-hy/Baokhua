// Quay B-roll tính năng thật (khung điện thoại 390×844, từng khung theo đồng hồ giả → mượt 30 khung/giây) cho video giáo dục thị trường.
//   node video/tools/feature_film.cjs video/out/feature [tên clip...]      (chạy ở gốc repo; máy chủ tĩnh http://127.0.0.1:8765 ở gốc repo)
//   Không ghi tên clip = quay hết. PREVIEW=10 → chỉ lưu ảnh mỗi 10 khung vào <ra>/_preview để soát nhanh, không xuất mp4.
// Ra: <tên>.mp4 1080×1920 (h264, yuv420p, 30 khung/giây, không tiếng; khung trang thu về cao 1920, hai bên đệm màu nền trang) + _contact.png.
// Clip: hotel-serve, hotel-review, journey, zone-fly, chill, arcade, boss-word, lop-race; chép lại: xiao-play, xiao-ask (tools/xiao_film.cjs), city-tour; _contact (bảng soát, chạy cuối).
// Không gọi máy chủ ngoài (chặn hết, ghi lại); vòng chạm trắng là lớp chỉ báo của bộ quay, không thuộc trang.
// lop-race: tên miền baokhua.com trỏ về máy chủ tĩnh trên máy (link vào phòng hiện đúng tên miền), SERVER_CF xoá khi tải trang → BroadcastChannel giữa các tab.
'use strict';
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..', '..');
const OUT = path.resolve(process.argv[2] || path.join(ROOT, 'video/out/feature'));
const ONLY = process.argv.slice(3);
const BASE = 'http://127.0.0.1:8765/';
const F = 1000 / 30, DPR = 1080 / 390, PREVIEW = +process.env.PREVIEW || 0;
const DAY = 864e5;
fs.mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const today = () => { const d = new Date(Date.now() + 7 * 36e5); return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0'); };   // ngày theo giờ VN (trang chạy múi Asia/Ho_Chi_Minh)
/* người chơi có tiến độ: khách sạn đang mở, 4 chương Hành trình xong, 6 thẻ đến hạn trong Sổ ôn */
const SEED = () => ({ lv: 1, tut: 'done', intro: true, coins: 860, pts: 240, star: 3, served: 40, answered: 52, correct: 47, cardV: 1, muted: true,
  story: { done: { c1: 2, c2: 2, c3: 2, c4: 1 } }, pitchDay: today(), vipDay: today(),
  cards: Object.fromEntries(['nihao', 'xiexie', 'huanying', 'fangka', 'huzhao', 'zaocan'].map((id, i) => [id, { ivl: 1 + i, ease: 2.5, reps: 2, lapses: 0, due: Date.now() - 6e4 * (i + 1), seen: Date.now() - 4 * DAY }])) });

/* chạy trong trang: hoạt cảnh CSS / Web Animations bước theo khung quay (không chạy theo giờ thật), vòng chạm */
const INIT = () => {
  window.__bkStep = dt => {
    for (const a of document.getAnimations()) {
      try {
        if (a.__bk === undefined || a.playState === 'running') { a.__bk = a.__bk === undefined ? 0 : Math.min(a.__bk, a.currentTime || 0); a.pause(); a.currentTime = a.__bk; continue; }
        const end = a.effect ? a.effect.getComputedTiming().endTime : Infinity, nt = a.__bk + dt;
        if (isFinite(end) && nt >= end) { a.__bk = end; if (a.playState !== 'finished') a.finish(); }
        else { a.__bk = nt; a.currentTime = nt; }
      } catch (e) {}
    }
  };
  // vị trí chữ vẽ trên canvas (toạ độ CSS) để chạm đúng chỗ: bật bằng window.__txtRec = {}
  const ft = CanvasRenderingContext2D.prototype.fillText;
  CanvasRenderingContext2D.prototype.fillText = function (t, x, y, ...r) {
    if (window.__txtRec) { try { const m = this.getTransform(), c = this.canvas, b = c.getBoundingClientRect(), px = m.a * x + m.c * y + m.e, py = m.b * x + m.d * y + m.f; window.__txtRec[t] = { x: b.left + px * b.width / c.width, y: b.top + py * b.height / c.height }; } catch (e) {} }
    return ft.call(this, t, x, y, ...r);
  };
  window.__tapfx = (x, y) => {
    if (!document.getElementById('__bkTapCss')) { const s = document.createElement('style'); s.id = '__bkTapCss'; s.textContent = '.__bktap{position:fixed;z-index:2147483647;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;pointer-events:none;background:rgba(255,255,255,.38);border:3px solid rgba(255,255,255,.9);box-shadow:0 0 0 2px rgba(0,0,0,.18),0 2px 10px rgba(0,0,0,.3);animation:__bktap .62s cubic-bezier(.2,.7,.3,1) forwards}@keyframes __bktap{0%{transform:scale(.55);opacity:0}18%{transform:scale(.8);opacity:1}100%{transform:scale(1.45);opacity:0}}'; document.head.appendChild(s); }
    const d = document.createElement('div'); d.className = '__bktap'; d.style.left = x + 'px'; d.style.top = y + 'px'; document.documentElement.appendChild(d);
    d.addEventListener('animationend', () => d.remove());
  };
};

let BROWSER;
async function open(url, o = {}) {
  const ctx = await BROWSER.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: DPR, isMobile: true, hasTouch: true, serviceWorkers: 'block', locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh' });
  const errs = [], ext = [];
  await ctx.route(u => !/^http:\/\/(127\.0\.0\.1|baokhua\.com)[:/]/.test(u.href), r => { ext.push(r.request().url()); return r.abort(); });
  if (o.route) await o.route(ctx);
  if (ctx.routeWebSocket) await ctx.routeWebSocket(u => !/^wss?:\/\/127\.0\.0\.1[:/]/.test(u.href), ws => { ext.push(ws.url()); ws.close(); });
  await ctx.addInitScript(INIT);
  if (o.init) await ctx.addInitScript(o.init);
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push('PAGE ' + e.message));
  p.on('console', m => { if (m.type() === 'error' && !/net::ERR_FAILED|ERR_BLOCKED|Failed to load resource/.test(m.text())) errs.push(m.text().slice(0, 200)); });
  await p.goto(BASE + '404.html');
  await p.evaluate(ls => { localStorage.clear(); for (const k in ls) localStorage.setItem(k, JSON.stringify(ls[k])); }, o.ls || { bk_hotel_v3: SEED() });
  await p.clock.install({ time: Date.now() });
  await p.goto((o.base || BASE) + url);
  await p.clock.pauseAt(Date.now() + 400);
  const R = { ctx, p, errs, ext, frames: 0 };
  R.run = ms => p.clock.runFor(ms);
  /** chạy đồng hồ tới khi điều kiện trong trang đúng (tối đa maxMs giờ giả) */
  R.until = async (fn, maxMs = 20000, arg) => { for (let t = 0; t < maxMs; t += 100) { if (await p.evaluate(fn, arg)) return true; await p.clock.runFor(100); await sleep(5); } return false; };
  R.ev = (fn, arg) => p.evaluate(fn, arg);
  /** chạm: vòng chỉ báo ở giữa phần tử rồi bấm thật (click) */
  R.tap = (sel, click = true) => p.evaluate(([sel, click]) => {
    const el = typeof sel === 'string' ? document.querySelector(sel) : null; if (!el) return false;
    const r = el.getBoundingClientRect(); window.__tapfx(r.left + r.width / 2, r.top + r.height / 2); if (click) el.click(); return true;
  }, [sel, click]);
  R.tapAt = (x, y) => p.evaluate(([x, y]) => window.__tapfx(x, y), [x, y]);
  /** quay tối đa n giây: mỗi khung gọi step(i) (trả về 'end' thì dừng sau khung đó) → chạy đồng hồ 1/30 giây → bước hoạt cảnh CSS → chụp */
  R.film = async (name, seconds, step, bg) => {
    const dir = path.join(OUT, '_f_' + name); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    const pv = PREVIEW ? path.join(OUT, '_preview', name) : null; if (pv) { fs.rmSync(pv, { recursive: true, force: true }); fs.mkdirSync(pv, { recursive: true }); }
    const n = Math.round(seconds * 30); let i = 0;
    for (; i < n; i++) {
      const r = step ? await step(i) : null;
      await p.clock.runFor(F);
      await p.evaluate(dt => window.__bkStep(dt), F);
      if (pv) { if (i % PREVIEW === 0 || i === n - 1 || r === 'end') await p.screenshot({ path: path.join(pv, `f${String(i).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 80, scale: 'css' }); }
      else await p.screenshot({ path: path.join(dir, `f${String(i).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 93 });
      if (r === 'end') { i++; break; }
    }
    R.frames = i;
    if (!pv) encode(path.join(dir, 'f%04d.jpg'), path.join(OUT, name + '.mp4'), bg);
    fs.rmSync(dir, { recursive: true, force: true });
  };
  R.close = () => ctx.close();
  return R;
}
/** ảnh khung 1080×2338 → cao 1920 (rộng 886), đệm hai bên → 1080×1920.
    bg = màu nền trang, hoặc 'edge' = kéo giãn cột mép trái/phải của chính khung (nền chuyển màu liền mạch) */
function encode(input, out, bg = '#0b3d5c') {
  const tail = 'setsar=1,fps=30,format=yuv420p';
  const vf = bg === 'edge'
    ? `scale=886:1920:flags=lanczos,split=3[m][a][b];[a]crop=3:ih:0:0,scale=97:1920[l];[b]crop=3:ih:iw-3:0,scale=97:1920[r];[l][m][r]hstack=3,${tail}`
    : `scale=-2:1920:flags=lanczos,pad=1080:1920:(ow-iw)/2:(oh-ih)/2:color=${bg},${tail}`;
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-framerate', '30', '-i', input, '-an', (bg === 'edge' ? '-filter_complex' : '-vf'), vf,
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-g', '30', '-movflags', '+faststart', out]);
}
/** chép lại phim có sẵn về 1080×1920 30 khung/giây, không tiếng (giữ tỉ lệ; khung dọc hẹp hơn 9:16 thì đệm như encode) */
function normalise(src, out, bg) {
  const tail = 'setsar=1,fps=30,format=yuv420p';
  const vf = bg === 'edge'
    ? `scale=886:1920:flags=lanczos,split=3[m][a][b];[a]crop=3:ih:0:0,scale=97:1920[l];[b]crop=3:ih:iw-3:0,scale=97:1920[r];[l][m][r]hstack=3,${tail}`
    : `scale=1080:1920:force_original_aspect_ratio=decrease:flags=lanczos,pad=1080:1920:(ow-iw)/2:(oh-ih)/2:color=${bg || 'black'},${tail}`;
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', src, '-an', (bg === 'edge' ? '-filter_complex' : '-vf'), vf,
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-g', '30', '-movflags', '+faststart', out]);
}

/* ===================== game Khách sạn (hotel/index.html) ===================== */
async function hotel(hash = '', o = {}) {
  const R = await open('hotel/' + hash, o);
  for (let t = 0; t < 30000; t += 50) {   // bước nhỏ: clip bay tới khu bắt đầu quay ngay khi màn chào 宝 vừa tắt
    if (await R.ev(() => { const b = document.getElementById('boot'); return (!b || b.classList.contains('done')) && window.__hotel && !!__hotel.Scene.W; })) break;
    await R.run(50); await sleep(5);
  }
  if (!(await R.ev(() => window.__hotel && !!__hotel.Scene.W))) throw new Error('hotel: không dựng xong phố 3D');
  await R.ev(h => { __hotel.setHour(h); __hotel.Ev.afterGuest = () => {}; document.querySelectorAll('.ov.on').forEach(x => x.classList.remove('on')); }, o.hour || 10);
  if (o.early) return R;
  await R.run(3200);
  await R.ev(() => { const t = document.getElementById('toast'); t && t.classList.remove('on'); });
  await R.run(400);
  return R;
}
const hideToast = R => R.ev(() => { const t = document.getElementById('toast'); t && t.classList.remove('on'); });
/** vị trí giữa phần tử (toạ độ CSS) */
const center = (R, sel) => R.ev(sel => { const e = typeof sel === 'string' ? document.querySelector(sel) : null; if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, top: r.top, h: r.height }; }, sel);

const CLIPS = {};

/** 1 · khách hỏi (chữ Hán + pinyin) → chạm đáp án đúng → xu bay về, khách hài lòng */
CLIPS['hotel-serve'] = async () => {
  const R = await hotel();
  // khách đầu hàng cần 2 yêu cầu; 2 câu giáo trình thật của game (chữ Hán + pinyin, nghĩa Việt hiện sau khi trả lời)
  await R.until(() => __hotel.queue.length > 0, 20000);
  const picked = await R.ev(() => {
    const qs = [], seen = new Set();
    for (let k = 0; k < 80 && qs.length < 2; k++) { const c = __hotel.Learn.courseQuestion(); if (c && c.zh && c.py && c.vi && c.zh.length <= 12 && !seen.has(c.key) && c.options.every(x => x.length <= 22)) { seen.add(c.key); qs.push(c); } }
    if (qs.length < 2) return null;
    const g = __hotel.queue[0]; g.need = 2; g.done = 0;
    const T = __hotel.Tut, orig = T.question; let n = 0; T.question = () => { const q = qs[n++]; if (n >= qs.length) T.question = orig; return q; };
    return qs.map(q => ({ zh: q.zh, py: q.py, vi: q.vi, key: q.key, opts: q.options }));
  });
  if (!picked) throw new Error('không chọn được câu hỏi');
  const right = () => R.ev(() => { const Q = __hotel.Q; if (!Q || Q.locked) return false; const b = [...document.querySelectorAll('#opts .opt')].find(x => +x.dataset.orig === Q.q.answer); if (!b) return false; const r = b.getBoundingClientRect(); __tapfx(r.left + r.width / 2, r.top + r.height / 2); b.click(); return true; });
  let open2 = -1, done = 0;
  await R.film('hotel-serve', 9.6, async i => {
    if (i === 21) await R.tap('#serveBtn');
    if (done === 2) await hideToast(R);                                  // bỏ lời nhắc "hết phòng trống" lúc khách lên phòng
    if (i === 21 + 84 && await right()) done++;                       // đọc câu 1 khoảng 2,8 giây rồi chạm đáp án đúng
    if (done === 1 && open2 < 0 && await R.ev(() => !!(__hotel.Q && !__hotel.Q.locked))) open2 = i;   // câu 2 trượt vào
    if (open2 > 0 && i === open2 + 66 && await right()) done++;
  }, '#0b3d5c');
  const st = await R.ev(() => ({ coins: __hotel.S.coins, served: __hotel.S.served }));
  await R.close();
  return { picked, answered: done, open2, st, errs: R.errs, ext: R.ext };
};

/** 2 · Sổ ôn: mở tab Ôn tập (6 thẻ đến hạn) → lật thẻ xem pinyin, nghĩa, câu ví dụ → chấm "Được" → thẻ tiếp → lật */
CLIPS['hotel-review'] = async () => {
  const R = await hotel();
  const seen = [];
  // cuộn ngăn Ôn tập để thẻ + 4 nút chấm (Lại · Khó · Được · Dễ kèm lịch ôn) nằm trên thanh dưới
  const scrollPlan = async () => R.ev(() => {
    const f = document.getElementById('flip'), g = document.getElementById('grades'); let sc = f.parentElement;
    while (sc && !(sc.scrollHeight > sc.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(sc).overflowY))) sc = sc.parentElement;
    if (!sc) return null;
    const dockTop = document.querySelector('.dock').getBoundingClientRect().top, b = (g && !g.hidden ? g : f).getBoundingClientRect().bottom;
    window.__sc = sc; return { from: sc.scrollTop, to: Math.max(0, Math.min(sc.scrollHeight - sc.clientHeight, sc.scrollTop + b - (dockTop - 14))) };
  });
  let plan = null, k0 = 0;
  await R.film('hotel-review', 9, async i => {
    if (i === 15) await R.tap('.dk-btn[data-tab=review]');
    if (i === 15 + 48) { seen.push(await R.ev(() => document.querySelector('#flip .hz').textContent)); await R.tap('#flip'); }
    if (i === 63 + 18) { plan = await scrollPlan(); k0 = i; }
    if (plan && i > k0 && i <= k0 + 21) await R.ev(y => { window.__sc.scrollTop = y; }, Math.round(plan.from + (plan.to - plan.from) * ease((i - k0) / 21)));
    if (i === 63 + 72) await R.tap('#grades [data-g="2"]');                    // chấm "Được" → thẻ tiếp theo
    if (i === 135 + 40) { seen.push(await R.ev(() => document.querySelector('#flip .hz').textContent)); await R.tap('#flip'); }
  }, '#0b3d5c');
  const left = await R.ev(() => document.querySelector('.learn-top b').textContent);
  await R.close();
  return { cards: seen, plan, dueLeft: left, errs: R.errs, ext: R.ext };
};

/** 5 · Hành trình 12 chương: bản đồ vịnh có ghim chương → lướt qua các chương → vào chương 5 → đọc chuyện → học 6 từ */
CLIPS['journey'] = async () => {
  const R = await hotel();
  const pins = await R.ev(() => __hotel.STORY.map(c => ({ x: c.x, z: c.z, t: c.title, zh: c.zh })));
  let sheetAt = -1;
  await R.film('journey', 12, async i => {
    if (i === 12) await R.tap('#zoomBtn');                                   // 🗺️ bản đồ Hành trình
    if (i === 12 + 66) await R.ev(() => { const S = __hotel.STORY; __hotel.Scene.W.flyTo({ x: S[1].x, z: S[1].z + 6, S: 64, d: 1.2 }); });   // lướt: chương 2 → 5
    if (i === 78 + 42) await R.ev(() => { const S = __hotel.STORY; __hotel.Scene.W.flyTo({ x: S[3].x, z: S[3].z + 6, S: 64, d: 1.1 }); });
    if (i === 120 + 42) await R.tap('#jcGo');                               // ▶ Vào chương 5
    if (sheetAt < 0 && await R.ev(() => !document.getElementById('story').hidden)) sheetAt = i;
    if (sheetAt > 0 && i > sheetAt + 20 && i < sheetAt + 70) await R.ev(k => { const c = document.getElementById('storyCard'); c.scrollTop = Math.round(k * 260); }, ease((i - sheetAt - 20) / 50));
    if (sheetAt > 0 && i === sheetAt + 84) await R.tap('#stNext');           // 🀄 Học 6 từ
    if (sheetAt > 0 && i === sheetAt + 130) await R.tap('.st-w[data-w="1"]');
  }, '#0b3d5c');
  const st = await R.ev(() => ({ step: document.querySelector('.st-steps .on') && document.querySelector('.st-steps .on').textContent, words: [...document.querySelectorAll('.st-w b')].map(b => b.textContent) }));
  await R.close();
  return { sheetAt, st, pins: pins.length, errs: R.errs, ext: R.ext };
};

/** 6 · đường dẫn sâu hotel/#wheel: màn chào 宝 → máy quay bay tới Vòng quay, thẻ "Bạn vừa bay tới" (chữ Hán + pinyin + nghĩa) → menu 📍 → bay tới Cầu Bãi Cháy */
CLIPS['zone-fly'] = async () => {
  const ls = { bk_hotel_v3: Object.assign(SEED(), { cards: {} }) };   // không có thẻ đến hạn → không có lời nhắc ôn che màn
  const R = await hotel('#wheel', { early: true, ls });
  let menuAt = -1;
  await R.film('zone-fly', 11, async i => {
    if (i === 30 * 6) { await R.tap('#placeBtn'); menuAt = i; }
    if (menuAt > 0 && i === menuAt + 40) await R.tap('#placeMenu [data-pl="bridge"]');
  }, '#0b3d5c');
  const arrive = await R.ev(() => document.getElementById('arrive').textContent);
  await R.close();
  return { arrive, errs: R.errs, ext: R.ext };
};

/** 3 · Ngâm chill 泡温泉: bắt đầu → bong bóng chữ Hán nổi lên → chạm đúng nghĩa (vỡ, hiện chữ + pinyin + nghĩa), 1 lần chạm nhầm */
CLIPS['chill'] = async () => {
  const hs = SEED();
  const R = await open('hotel/chill.html?from=arcade', { ls: { bk_hotel_v3: hs, bk_chill_v1: { total: 46, plays: 4, mute: false } } });
  await R.until(() => !!window.__chill && !!window.BKMini, 10000);
  await R.ev(() => {
    window.__txtRec = {};
    const W = BKMini.Words, p0 = W.pick, o0 = W.others;
    W.pick = (...a) => (window.__target = p0.apply(W, a)); W.others = (...a) => (window.__others = o0.apply(W, a));
  });
  await R.run(600);
  const tapWord = wrong => R.ev(wrong => {
    const w = wrong ? (window.__others || [])[0] : window.__target; if (!w) return null;
    const at = window.__txtRec[w.zh]; if (!at) return null;
    __tapfx(at.x, at.y + 6);
    document.getElementById('cv').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: at.x, clientY: at.y + 6, pointerType: 'touch' }));
    return { zh: w.zh, py: w.py, vi: w.vi };
  }, wrong);
  const log = [];
  const plan = { 30: 'go', 78: 'r', 132: 'w', 162: 'r', 216: 'r', 270: 'r' };
  await R.film('chill', 10.5, async i => {
    const a = plan[i]; if (!a) return;
    if (a === 'go') { await R.tap('#go'); return; }
    log.push([a, await tapWord(a === 'w')]);
  }, 'edge');
  const found = await R.ev(() => __chill.found);
  await R.close();
  return { found, log, errs: R.errs, ext: R.ext };
};

/** 4 · Khu trò chơi Suối nóng 温泉电玩城: biển neon, nhiệm vụ hôm nay, cuộn qua 消消乐 · Phòng VIP · Ngâm chill · Đánh Boss */
CLIPS['arcade'] = async () => {
  const d = new Date(Date.now() + 7 * 36e5), day = d.getUTCFullYear() + '-' + (d.getUTCMonth() + 1) + '-' + d.getUTCDate();
  const best = Object.fromEntries([1, 2, 3, 4, 5, 6].map(k => [k, { stars: k < 5 ? 3 : 2, score: 4000 + k * 300 }]));
  const R = await open('hotel/arcade.html', { ls: { bk_hotel_v3: SEED(), bk_xiao_v1: { best }, bk_chill_v1: { total: 46, plays: 4 }, bk_arcade_v1: { day, got: { xiao: 1, chill: 6, ok: 3 }, claimed: false } } });
  await R.until(() => !!window.__arcade, 8000);
  await R.run(1200);
  const H = await R.ev(() => document.documentElement.scrollHeight - innerHeight);
  const ys = await R.ev(() => { const y = e => Math.round(document.querySelector(e).getBoundingClientRect().top + scrollY); return { tasks: y('.tasks') - 12 }; });
  // kịch bản cuộn: giữ đầu trang (biển neon) → nhiệm vụ hôm nay + 消消乐 → cuối trang (Ngâm chill, Đánh Boss)
  const plan = []; let y = 0;
  const hold = s => { for (let i = 0; i < Math.round(s * 30); i++) plan.push(y); };
  const go = (to, s) => { to = Math.max(0, Math.min(H, to)); const y0 = y, n = Math.round(s * 30); for (let i = 1; i <= n; i++) plan.push(Math.round(y0 + (to - y0) * ease(i / n))); y = to; };
  hold(2); go(ys.tasks, 1.5); hold(2.2); go(H, 1.6); hold(2.3);
  await R.film('arcade', plan.length / 30, async i => { await R.ev(v => window.scrollTo(0, v), plan[i]); }, 'edge');
  const games = await R.ev(() => [...document.querySelectorAll('.game h3')].map(e => e.textContent));
  await R.close();
  return { H, ys, games, errs: R.errs, ext: R.ext };
};

/** 7 · Đánh Boss (game.html) · chiêu chữ: đánh boss → boss gồng hô 1 từ tiếng Trung → 3 nghĩa tiếng Việt → chọn đúng = ĐỠ CHỮ + phản đòn */
CLIPS['boss-word'] = async () => {
  const R = await open('game.html', { ls: {}, init: () => { window.__forceGL = 1; } });
  await R.until(() => !!window.__bao, 10000);
  await R.ev(() => { const B = window.__bao; B.prog.unlock = 4; B.prog.met._intro = true; B.startStage(1); });
  await R.until(() => { const st = __bao.st; return !!(st && st.act && __bao.battle); }, 20000);
  await R.run(2600);                                       // qua màn VS, boss chào (bong bóng chữ Hán + pinyin + nghĩa)
  await R.ev(() => { __bao.st.wordT = 999; });             // chiêu chữ do bộ quay gọi đúng lúc
  const press = id => R.ev(id => { const b = document.getElementById(id); if (!b) return; const r = b.getBoundingClientRect(); __tapfx(r.left + r.width / 2, r.top + r.height / 2); b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); }, id);
  let wordAt = -1, word = null, k = 0;
  await R.film('boss-word', 11, async i => {
    const s = await R.ev(() => { const st = __bao.st, A = __bao.battle._state.act; return { word: !!st.word, hitIn: A.hitIn, tele: A.tele, ended: !!st._ended, busy: !!__bao.battle.busy }; });
    if (s.ended) return 'end';
    if (wordAt > 0 && i >= wordAt + 48 + 100) return 'end';
    if (wordAt < 0 && i >= 54 && !(s.hitIn > 0) && !s.tele && !s.busy) { await R.ev(() => __bao.wordStart()); if (await R.ev(() => !!__bao.st.word)) { wordAt = i; word = await R.ev(() => __bao.st.word.w); } }
    if (s.word) { if (wordAt > 0 && i === wordAt + 48) await R.ev(() => { const st = __bao.st, b = [...document.querySelectorAll('#parryOpts button')][st.word.ok]; const r = b.getBoundingClientRect(); __tapfx(r.left + r.width / 2, r.top + r.height / 2); b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); }); return; }
    if (s.hitIn > 0 && s.hitIn < .35) { await press('abD'); return; }       // boss báo "!" → né
    if (i % 9 === 0) await press(k++ % 3 === 2 ? 'abB' : 'abA');             // phi tiêu, phi tiêu, chém
  }, 'edge');
  const st = await R.ev(() => { const st = __bao.st; return { parry: st.parryOk + '/' + st.parryN, boss: Math.round(st.boss), hero: Math.round(st.hero) }; });
  await R.close();
  return { wordAt, word, st, errs: R.errs, ext: R.ext };
};

/** 8 · Lớp đua top Ā Bǎo 抢答 (lop/): giáo viên mở phòng (PIN + QR) → 2 học viên vào từ tab khác (An, Minh) → câu hỏi → trả lời → đáp án → bảng xếp hạng.
    Trang phục vụ nguyên bản, chỉ xoá SERVER_CF khi tải (máy quay không ra mạng) → trang tự dùng BroadcastChannel giữa các tab cùng trình duyệt. */
CLIPS['lop-race'] = async () => {
  const LOP = 'http://baokhua.com/lop/';
  const route = ctx => ctx.route(u => /\/lop\/(index\.html)?$/.test(u.pathname), async r => {
    const res = await r.fetch({ url: BASE + 'lop/index.html' }); const body = (await res.text()).replace("const SERVER_CF = 'https://baokhua-lop.lop-server.workers.dev';", "const SERVER_CF = '';");
    await r.fulfill({ response: res, body });
  });
  const R = await open('#phong/mau-le-tan', { base: LOP, route, ls: {} });
  const p = R.p;
  await R.until(() => !!(window.Host && Host.st && Host.st.pin), 10000);
  const pin = await R.ev(() => Host.st.pin), chip = await R.ev(() => Host.connChip().textContent);
  // 2 học viên: tab riêng trong cùng trình duyệt, gõ sẵn PIN + tên, bấm "Vào phòng" lúc quay
  const studs = [];
  for (const name of ['An', 'Minh']) {
    const s = await R.ctx.newPage(); s.on('pageerror', e => R.errs.push('HV ' + e.message));
    await s.goto(LOP + '#vao/' + pin); await R.run(300);
    await s.fill('input[autocomplete=nickname]', name); studs.push(s);
  }
  await p.bringToFront(); await R.run(1200);
  await R.ev(() => { __bkStep(0); __bkStep(3000); });           // hoạt cảnh vào trang (QR, thẻ) chạy xong trước khi quay
  const hostBtn = re => R.ev(src => { const re = new RegExp(src); const b = [...document.querySelectorAll('button')].find(x => re.test(x.textContent) && x.offsetParent); if (!b) return false; const r = b.getBoundingClientRect(); __tapfx(r.left + r.width / 2, r.top + r.height / 2); b.click(); return true; }, re.source);
  const join = s => s.evaluate(() => document.querySelector('button[type=submit]').click());
  const ans = async (s, right) => { const d = await R.ev(() => Host.st.qs[Host.st.qi].dung); await s.evaluate(i => { const b = document.querySelectorAll('button.opt')[i]; b && b.click(); }, right ? d : (d + 1) % 4); };
  const bad = { hocSinh: 0, chuaNoi: 0 }, log = [];
  await R.film('lop-race', 12, async i => {
    if (i % 10 === 0) { const t = await R.ev(() => document.body.innerText); if (/học sinh/i.test(t)) bad.hocSinh++; if (/Chưa nối/i.test(t)) bad.chuaNoi++; }
    if (i === 36) await join(studs[0]);
    if (i === 66) await join(studs[1]);
    if (i === 108) log.push(['start', await hostBtn(/Bắt đầu/)]);
    if (i === 162) await ans(studs[0], true);                     // An trả lời nhanh
    if (i === 192) await ans(studs[1], true);                     // Minh chậm hơn
    if (i === 282) log.push(['board', await hostBtn(/Bảng xếp hạng/)]);
  }, '#08132A');
  const st = await R.ev(() => ({ phase: Host.st.phase, players: [...Host.st.players.values()].map(x => [x.ten, x.diem]), chip: Host.connChip().textContent }));
  await R.close();
  return { pin, chip0: chip, st, log, bad, errs: R.errs, ext: R.ext };
};

/* ---- chép lại, không quay lại: 消消乐 (video/tools/xiao_film.cjs) và phim phố 3D của trang chủ ---- */
function xiaoSrc(name) {
  const src = path.join(ROOT, 'video/out/game_shots', name + '.mp4');
  if (!fs.existsSync(src)) execFileSync('node', ['tools/xiao_film.cjs', 'out/game_shots'], { cwd: path.join(ROOT, 'video'), stdio: 'inherit' });
  return src;
}
CLIPS['xiao-play'] = async () => { normalise(xiaoSrc('xiao-play'), path.join(OUT, 'xiao-play.mp4'), 'edge'); return { from: 'video/out/game_shots/xiao-play.mp4' }; };
CLIPS['xiao-ask'] = async () => { normalise(xiaoSrc('xiao-ask'), path.join(OUT, 'xiao-ask.mp4'), 'edge'); return { from: 'video/out/game_shots/xiao-ask.mp4' }; };
CLIPS['city-tour'] = async () => { normalise(path.join(ROOT, 'v4/home/city-tour-9x16.mp4'), path.join(OUT, 'city-tour.mp4')); return { from: 'v4/home/city-tour-9x16.mp4' }; };

/* ---- bảng soát: khung giữa của từng clip ---- */
CLIPS['_contact'] = async () => {
  const tmp = path.join(OUT, '_contact_f'); fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp);
  const files = Object.keys(CLIPS).filter(n => n[0] !== '_' && fs.existsSync(path.join(OUT, n + '.mp4'))), info = {};
  files.forEach((n, k) => {
    const f = path.join(OUT, n + '.mp4'), d = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString().trim();
    info[n] = +d.toFixed(2);
    execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-ss', String(d / 2), '-i', f, '-frames:v', '1', '-vf', 'scale=270:480', path.join(tmp, `${String(k).padStart(2, '0')}.png`)]);
    execFileSync('convert', [path.join(tmp, `${String(k).padStart(2, '0')}.png`), '-gravity', 'south', '-background', '#111', '-fill', 'white', '-font', 'DejaVu-Sans', '-pointsize', '18', '-splice', '0x30', '-annotate', '+0+5', `${n} · ${d.toFixed(1)}s`, path.join(tmp, `${String(k).padStart(2, '0')}.png`)]);
  });
  execFileSync('montage', [...files.map((_, k) => path.join(tmp, `${String(k).padStart(2, '0')}.png`)), '-tile', '6x', '-geometry', '+6+6', '-background', '#222', path.join(OUT, '_contact.png')]);
  fs.rmSync(tmp, { recursive: true, force: true });
  return info;
};

/* ===================== chạy ===================== */
(async () => {
  try { execFileSync('curl', ['-sf', '-o', '/dev/null', BASE]); } catch (e) { console.error('Chưa có máy chủ tĩnh ở ' + BASE + ' (cd gốc repo && python3 -m http.server 8765 --bind 127.0.0.1)'); process.exit(1); }
  // baokhua.com → máy chủ tĩnh trên máy (127.0.0.1:8765): link vào phòng của Lớp đua top hiện đúng tên miền thật, không ra mạng
  BROWSER = await chromium.launch({ args: ['--host-resolver-rules=MAP baokhua.com 127.0.0.1:8765', '--no-proxy-server', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  const names = ONLY.length ? ONLY : Object.keys(CLIPS);   // _contact chạy cuối
  const report = {};
  for (const n of names) {
    if (!CLIPS[n]) { report[n] = 'không có clip này'; continue; }
    const t0 = Date.now();
    try { report[n] = Object.assign({ secs: Math.round((Date.now() - t0) / 1000) }, await CLIPS[n]()); report[n].secs = Math.round((Date.now() - t0) / 1000); }
    catch (e) { report[n] = { error: String(e && e.stack || e).slice(0, 600) }; }
    console.log(n, JSON.stringify(report[n]));
  }
  await BROWSER.close();
})().catch(e => { console.error(e); process.exit(1); });
