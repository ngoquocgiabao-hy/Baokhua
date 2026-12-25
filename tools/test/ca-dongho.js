/* Đồng hồ ảo cho kiểm thử Ca trực: thay setTimeout, requestAnimationFrame, performance.now trong trang; __tick(ms) chạy nhanh hơn thật nhiều lần. */
'use strict';
module.exports = () => {
  let t = 0, id = 1, q = []; const them = (f, ms, lap) => { q.push({ id, f, at: t + Math.max(0, +ms || 0), lap }); return id++; }, bo = i => { q = q.filter(x => x.id !== i); };
  window.setTimeout = (f, ms, ...a) => them(() => f(...a), ms); window.clearTimeout = bo; window.setInterval = (f, ms) => them(f, ms, Math.max(10, ms)); window.clearInterval = bo;
  window.requestAnimationFrame = f => them(() => f(t), 40 - t % 40); window.cancelAnimationFrame = bo; Object.defineProperty(performance, 'now', { value: () => t });
  window.__tick = ms => { const den = t + ms; for (;;) { let k = null; for (const x of q) if (x.at <= den && (!k || x.at < k.at)) k = x; if (!k) break; t = Math.max(t, k.at); if (k.lap) k.at = t + k.lap; else bo(k.id); k.f(); } t = den; };
};
