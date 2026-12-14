/* =====================================================================
   Đồ nghề chung cho các màn LIVE (live/khachsan.html; live/index.html vẫn giữ bản riêng đã kiểm v2)
   window.LiveCore = { vnNow, weekKey, hourKey, Board, Snd, Chat, Heat, letterOf, fold, esc, zh, short, avColor, initial, pick, shuffle }
   · Board: bảng tuần lưu trên máy phát LIVE (khoá bk_live_v1, dùng chung với màn đố từ): biệt danh TikTok + điểm, không gì khác.
     Điểm chỉ để xếp hạng, không đổi tiền hay quà. Làm mới thứ Hai 00:00 giờ Việt Nam.
   · Chat: bình luận từ cầu nối tools/live/bridge.mjs (WebSocket), tự nối lại; ?ws=… để chỉ định.
   · Snd: nhạc lofi tự soạn + tiếng hiệu ứng (hotel/bk-audio.js), đọc tiếng Trung bằng giọng có sẵn trên máy.
   ===================================================================== */
(function (G) {
  'use strict';
  const QS = new URLSearchParams(location.search);
  const R = Math.random, pick = a => a[(R() * a.length) | 0];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = (R() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const zh = s => `<span lang="zh-CN">${esc(s)}</span>`;
  const fold = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ü/g, 'v').replace(/đ/g, 'd').toLowerCase();
  const short = (n, L = 14) => { n = String(n || '').replace(/[|<>]/g, '').trim() || 'bạn'; const a = Array.from(n); return a.length > L ? a.slice(0, L - 1).join('') + '…' : n; };
  const AVC = ['#ff4f9a', '#1e7fe0', '#14a37a', '#d6950b', '#8a5cff', '#ff7a4a', '#0fa3c4', '#e2363f'];
  const avColor = id => { let h = 0; for (const c of String(id)) h = (h * 31 + c.charCodeAt(0)) | 0; return AVC[Math.abs(h) % AVC.length]; };
  const initial = n => (Array.from(String(n || '?').trim())[0] || '?').toUpperCase();
  const LETTERS = ['A', 'B', 'C', 'D'];
  /** "A", "b", "đáp án C", "chọn 2" → 0–3; không phải câu trả lời → -1 */
  const letterOf = c => { const m = String(c).trim().match(/^(?:đáp án\s*|chọn\s*)?([abcd1-4])(?![\p{L}\p{N}])/iu); if (!m) return -1; const k = m[1].toUpperCase(); return '1234'.includes(k) ? +k - 1 : LETTERS.indexOf(k); };

  /* giờ Việt Nam, tuần (thứ Hai 00:00 giờ VN) */
  const vnNow = () => new Date(Date.now() + 7 * 3600e3);
  const weekKey = () => { const d = vnNow(), day = (d.getUTCDay() + 6) % 7; return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - day)).toISOString().slice(0, 10); };
  const hourKey = () => vnNow().toISOString().slice(0, 13);

  /* bảng tuần */
  function Board(onChange) {
    const KEY = 'bk_live_v1';
    let d; try { d = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { d = {}; }
    if (d.wk !== weekKey()) d = { wk: weekKey(), u: {}, lv: d.lv || 0 };
    let dirty = false;
    setInterval(() => { if (dirty) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} dirty = false; } }, 3000);
    const roll = () => { if (d.wk !== weekKey()) { d = { wk: weekKey(), u: {}, lv: d.lv || 0 }; dirty = true; } };
    const api = {
      add(id, nick, pts) {
        roll(); const hk = hourKey(), before = api.rank(id);
        const u = d.u[id] || (d.u[id] = { n: nick, w: 0, h: 0, hk });
        u.n = nick; u.w += pts; if (u.hk !== hk) { u.hk = hk; u.h = 0; } u.h += pts; dirty = true;
        const ids = Object.keys(d.u); if (ids.length > 800) ids.sort((a, b) => d.u[a].w - d.u[b].w).slice(0, 200).forEach(k => delete d.u[k]);
        if (onChange) onChange(id);
        return { before: before && before.r, after: (api.rank(id) || {}).r };
      },
      top(n, hour) { roll(); const hk = hourKey(); return Object.entries(d.u).map(([id, u]) => ({ id, n: u.n, s: hour ? (u.hk === hk ? u.h : 0) : u.w })).filter(x => x.s > 0).sort((a, b) => b.s - a.s).slice(0, n); },
      rank(id) { const all = api.top(9999); const i = all.findIndex(x => x.id === id); return i < 0 ? null : { r: i + 1, s: all[i].s }; }
    };
    return api;
  }

  /* âm thanh */
  function Snd(o) {
    let ac = null, E = null, M = null; const last = {};
    const mood = () => { const h = vnNow().getUTCHours(); return h >= 22 || h < 6 ? 'late' : h >= 17 ? 'eve' : 'day'; };
    function ctx() {
      if (!G.BKAudio) return null;
      if (!ac) { try { ac = new (G.AudioContext || G.webkitAudioContext)(); const m = ac.createGain(); m.gain.value = .85; m.connect(ac.destination); E = G.BKAudio.engine(ac, m); M = E.music({ vol: .4, drums: true, sea: true, mood }); } catch (e) { ac = null; return null; } }
      if (ac.state === 'suspended') ac.resume().catch(() => {});
      return ac;
    }
    const api = {
      start() { if (o.music && ctx() && M && !M.on) M.start(); },
      /** gap: ms tối thiểu giữa 2 lần cùng một tiếng (bình luận dồn dập không thành tiếng ồn) */
      fx(k, a, gap) { const now = performance.now(); if (gap && now - (last[k] || 0) < gap) return; last[k] = now; if (ctx() && E && E.fx[k]) try { E.fx[k](a); } catch (e) {} },
      duck(on) { if (M) try { M.duck(on); } catch (e) {} },
      say(text) {
        if (!o.voice || !G.speechSynthesis) return;
        try {
          const vs = speechSynthesis.getVoices().filter(v => /^zh(-|_)?(CN|Hans)?/i.test(v.lang));
          const u = new SpeechSynthesisUtterance(text); u.lang = 'zh-CN'; u.rate = .82; if (vs.length) u.voice = vs.find(v => /CN/i.test(v.lang)) || vs[0];
          api.duck(true); u.onend = () => api.duck(false); speechSynthesis.cancel(); speechSynthesis.speak(u);
        } catch (e) {}
      }
    };
    ['pointerdown', 'keydown'].forEach(ev => addEventListener(ev, () => api.start()));
    api.start();
    return api;
  }

  /* bình luận vào */
  function Chat(o) {
    const subs = [], emit = m => { for (const f of subs.slice()) try { f(m); } catch (e) { console.warn(e); } };
    const url = QS.get('ws') || (location.port === '8790' ? `ws://${location.host}/ws` : null);
    const st = (txt, on) => { if (o.status) o.status(txt, on); };
    if (url) {
      let wait = 1000;
      const open = () => {
        let ws; try { ws = new WebSocket(url); } catch (e) { return setTimeout(open, wait); }
        ws.onopen = () => { wait = 1000; st('● đang đọc bình luận', true); };
        ws.onmessage = ev => { let m; try { m = JSON.parse(ev.data); } catch (e) { return; } if (m && m.t === 'status') st(m.ok ? '● đang đọc bình luận' : '○ ' + (m.msg || 'chưa vào được LIVE'), m.ok); if (m && m.t) emit(m); };
        ws.onclose = () => { st('○ mất nối, đang nối lại', false); setTimeout(open, wait); wait = Math.min(15000, wait * 2); };
      };
      open();
    } else if (o.demo) st('● người xem ảo (thử)', true);
    else st('○ chưa nối cầu bình luận', false);
    return { on(f) { subs.push(f); }, off(f) { const i = subs.indexOf(f); if (i >= 0) subs.splice(i, 1); }, emit, send(id, n, c) { emit({ t: 'chat', id, n, c }); } };
  }

  /* nhiệt LIVE: số bình luận trong 60 giây gần nhất → 4 mức */
  function Heat(onLevel) {
    const ts = []; let lv = 0;
    setInterval(() => {
      const now = performance.now(); while (ts.length && now - ts[0] > 60000) ts.shift();
      const n = ts.length, l = n >= 30 ? 3 : n >= 15 ? 2 : n >= 5 ? 1 : 0;
      if (onLevel) onLevel(l, n, l !== lv && l > lv); lv = l;
    }, 1000);
    return { hit() { ts.push(performance.now()); }, get lv() { return lv; }, get n() { return ts.length; } };
  }

  G.LiveCore = { QS, R, pick, shuffle, esc, zh, fold, short, avColor, initial, LETTERS, letterOf, vnNow, weekKey, hourKey, Board, Snd, Chat, Heat };
})(self);
