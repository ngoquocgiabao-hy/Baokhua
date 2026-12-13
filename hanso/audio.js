/* Hán Sở tranh hùng · âm thanh: dùng nhạc cụ tổng hợp của bộ BKAudio chung (hotel/bk-audio.js) nhưng có bộ phát nhạc riêng
   kiểu nhạc trận cổ phong: trống trận (chiến cổ), chiêng, đàn tranh rải hợp âm, tỳ bà vê, đàn nhị, tiêu. 4 bài tự soạn (giai điệu ngũ cung, không chép bài nào):
   Giang sơn 江山 (sa bàn), Thiết kỵ 铁骑 (khúc hành quân), Nguyệt hạ 月下 (màn đầu, khúc lắng), Lôi đài 擂台 (đấu tướng).
   Không tệp nhạc, không gọi máy chủ ngoài; không sóng vuông/răng cưa. */
const get = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };

/* mỗi bài: 8 nhịp một câu (16 nốt móc kép mỗi nhịp). mel: [vị trí, nốt MIDI, độ dài]; ch: hợp âm từng nhịp; bs: nốt trầm; dr: kiểu trống */
const SONGS = {
  jiangshan: { name: 'Giang sơn', zh: '江山', py: 'jiāngshān', mean: 'non sông', bpm: 74, dr: 'march',
    ch: [[50, 57, 62, 65], [48, 55, 60, 64], [46, 53, 58, 62], [48, 55, 60, 64], [50, 57, 62, 65], [53, 57, 60, 65], [48, 55, 60, 64], [50, 57, 62, 65]], bs: [38, 36, 34, 36, 38, 41, 36, 38],
    mel: [[[0, 62, 2], [2, 65, 2], [4, 69, 8], [12, 67, 2], [14, 69, 2]], [[0, 72, 6], [6, 74, 2], [8, 72, 4], [12, 69, 4]], [[0, 67, 4], [4, 69, 2], [6, 67, 2], [8, 65, 8]], [[0, 67, 6], [6, 65, 2], [8, 62, 8]],
      [[0, 74, 2], [2, 77, 2], [4, 81, 8], [12, 79, 2], [14, 81, 2]], [[0, 84, 6], [6, 81, 2], [8, 79, 4], [12, 77, 4]], [[0, 79, 3], [3, 77, 3], [6, 74, 2], [8, 72, 4], [12, 74, 4]], [[0, 74, 16]]],
    ctr: [57, 55, 53, 55, 57, 57, 55, 53] },
  tieqi: { name: 'Thiết kỵ', zh: '铁骑', py: 'tiěqí', mean: 'kỵ binh thép', bpm: 104, dr: 'war',
    ch: [[52, 59, 64, 67], [52, 59, 64, 67], [50, 57, 62, 66], [50, 57, 62, 66], [48, 55, 60, 64], [50, 57, 62, 66], [52, 59, 64, 67], [52, 59, 64, 67]], bs: [40, 40, 38, 38, 36, 38, 40, 40],
    mel: [[[0, 64, 4], [4, 67, 4], [8, 71, 6], [14, 69, 2]], [[0, 67, 4], [4, 64, 4], [8, 62, 8]], [[0, 62, 2], [2, 64, 2], [4, 67, 4], [8, 69, 4], [12, 74, 4]], [[0, 71, 12], [12, 69, 4]],
      [[0, 71, 6], [6, 69, 2], [8, 67, 4], [12, 64, 4]], [[0, 62, 4], [4, 64, 2], [6, 67, 2], [8, 69, 8]], [[0, 76, 4], [4, 74, 4], [8, 71, 4], [12, 74, 4]], [[0, 76, 16]]],
    riff: [[0, 0], [2, 0], [3, 0], [4, 3], [6, 0], [8, 5], [10, 3], [11, 3], [12, 7], [14, 5]], ctr: [59, 59, 57, 57, 55, 57, 59, 59] },
  yuexia: { name: 'Nguyệt hạ', zh: '月下', py: 'yuè xià', mean: 'dưới trăng', bpm: 62, dr: 'none',
    ch: [[55, 62, 67, 71], [52, 59, 64, 67], [48, 55, 60, 64], [50, 57, 62, 66], [55, 62, 67, 71], [52, 59, 64, 67], [45, 52, 57, 60], [50, 57, 62, 66]], bs: [43, 40, 36, 38, 43, 40, 45, 38],
    mel: [[[0, 74, 8], [8, 76, 4], [12, 74, 4]], [[0, 71, 6], [6, 69, 2], [8, 67, 8]], [[0, 64, 4], [4, 67, 4], [8, 69, 6], [14, 71, 2]], [[0, 69, 16]],
      [[0, 79, 8], [8, 81, 4], [12, 79, 4]], [[0, 76, 6], [6, 74, 2], [8, 71, 8]], [[0, 69, 4], [4, 71, 4], [8, 74, 4], [12, 71, 4]], [[0, 67, 16]]],
    ctr: [59, 59, 55, 57, 59, 59, 57, 54] },
  leitai: { name: 'Lôi đài', zh: '擂台', py: 'lèitái', mean: 'đài đấu võ', bpm: 126, dr: 'duel',
    ch: [[57, 64, 69, 72], [55, 62, 67, 71], [53, 60, 65, 69], [55, 62, 67, 71], [57, 64, 69, 72], [55, 62, 67, 71], [53, 60, 65, 69], [52, 59, 64, 67]], bs: [45, 43, 41, 43, 45, 43, 41, 40],
    mel: [[[0, 69, 2], [2, 72, 2], [4, 76, 4], [8, 74, 2], [10, 72, 2], [12, 69, 4]], [[0, 67, 2], [2, 69, 2], [4, 72, 4], [8, 74, 8]], [[0, 72, 2], [2, 69, 2], [4, 67, 4], [8, 64, 8]], [[0, 67, 4], [4, 69, 4], [8, 72, 4], [12, 74, 4]],
      [[0, 81, 2], [2, 79, 2], [4, 76, 4], [8, 79, 2], [10, 81, 2], [12, 84, 4]], [[0, 79, 4], [4, 76, 4], [8, 74, 8]], [[0, 72, 2], [2, 74, 2], [4, 76, 4], [8, 74, 2], [10, 72, 2], [12, 67, 4]], [[0, 69, 16]]],
    riff: [[0, 0], [2, 7], [3, 0], [5, 7], [6, 12], [8, 0], [10, 7], [11, 10], [12, 12], [14, 7]], ctr: [64, 62, 60, 62, 64, 62, 60, 59] }
};
const LIST = { map: ['jiangshan', 'tieqi', 'yuexia'], title: ['yuexia', 'jiangshan'], duel: ['leitai'], war: ['tieqi'] };

export function createAudio() {
  let ctx = null, E = null, Mx = null, sfxOn = get('bk_hanso_snd', true), musOn = get('bk_hanso_mus', true), want = false, mode = 'title';
  function init() {
    if (ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext, BK = window.BKAudio; if (!AC || !BK) return false;
    try { ctx = new AC(); E = BK.engine(ctx, ctx.destination, { lite: (navigator.hardwareConcurrency || 4) <= 4 }); Mx = player(); return true; } catch (e) { ctx = null; return false; }
  }
  const now = () => ctx.currentTime + .01;

  /* ---------- trống, chiêng, chũm chọe dựng từ âm cơ bản ---------- */
  const taiko = (o, t, v) => { E.thump(o, t, v, 92, 36, .62); E.thump(o, t, v * .35, 180, 90, .12); E.whoosh(o, t, .09, v * .08, 900, 400, .8); };
  const tom = (o, t, v) => { E.thump(o, t, v, 210, 120, .16); E.mo(o, t, v * .12, 760); };
  const gong = (o, t, v) => { E.chime(o, 40, t, v * .55, 5.5); E.chime(o, 47, t + .01, v * .3, 4.2); E.chime(o, 52.5, t + .02, v * .12, 3); E.thump(o, t, v * .5, 64, 34, 1.6); };
  const crash = (o, t, v, dur = 1.4) => { E.whoosh(o, t, .03, v, 7000, 6000, .6); E.whoosh(o, t + .02, dur, v * .7, 6500, 3200, .5); };
  const swell = (o, t, dur, v) => E.whoosh(o, t, dur, v, 1200, 7000, .6);

  /* ---------- bộ phát nhạc ---------- */
  function player() {
    const grp = E.group(0);
    const B = { lead: E.bus(grp, 1, .34, .04), har: E.bus(grp, .8, .42, -.3), arp: E.bus(grp, .72, .3, .3), pad: E.bus(grp, .55, .65, 0), bass: E.bus(grp, 1, .04, 0), perc: E.bus(grp, 1, .14, 0) };
    let on = false, timer = 0, vol = .5, list = LIST.title, li = 0, song = SONGS[list[0]], n = 0, next = 0, pass = 0, pend = null, err = 0;
    const six = () => 60 / song.bpm / 4;
    const scale = s => { const pc = new Set(); s.mel.forEach(b => b.forEach(x => pc.add(x[1] % 12))); const out = []; for (let m = 55; m <= 96; m++) if (pc.has(m % 12)) out.push(m); return out; };
    function improv(s, bar) {   // khúc ứng tác thưa của tiêu ở vòng lắng, bám thang âm của bài
      const S = scale(s).filter(m => m >= 64 && m <= 86), out = {}, ch = s.ch[bar % 8].map(m => m % 12); let k = S.findIndex(m => ch.includes(m % 12)); if (k < 0) k = 2;
      [0, 4, 6, 8, 12].filter(() => Math.random() < .7).forEach(p => { out[p] = S[k]; k = Math.max(0, Math.min(S.length - 1, k + [-2, -1, 1, 1, 2][(Math.random() * 5) | 0])); }); return out;
    }
    let imp = {};
    function step(i, t) {
      if (i % 16 === 0) {
        if (pend) { list = pend; pend = null; li = 0; song = SONGS[list[0]]; pass = 0; n = 0; i = 0; }
        else if (i > 0 && Math.floor(i / 16) % 8 === 0) { pass++; if (pass % 4 === 0) { li = (li + 1) % list.length; song = SONGS[list[li]]; n = 0; i = 0; } }
      }
      const pos = i % 16, bar = Math.floor(i / 16) % 8, s = song, SIX = six(), dr = s.dr, ch = s.ch[bar], bs = s.bs[bar], P = pass % 4;
      if (pos === 0) {
        const P2 = P;
        imp = P2 === 2 ? improv(s, bar) : {};
        E.bass(B.bass, bs, t, SIX * 14, .2); if (dr !== 'none') E.bass(B.bass, bs - 12, t, SIX * 8, .12);
        /* nền dây kéo (đàn nhị nhỏ, ngân dài) */
        if (P2 !== 0 || dr === 'none') ch.slice(1).forEach((m, k) => E.nhi(B.pad, m, t + k * .02, SIX * 15, .022));
        if (bar === 0 && P2 === 1) { if (dr !== 'none') gong(B.perc, t, .5); else E.chime(B.perc, 79, t, .04, 3); }
        if (bar === 0 && P2 === 3 && dr !== 'none') crash(B.perc, t, .045);
        if (dr === 'none' && Math.random() < .35) E.chime(B.perc, s.ch[bar][3] + 24, t + SIX * 8 * Math.random(), .025, 2.4);
      }
      /* đàn tranh rải hợp âm (móc đơn) – vòng lắng thì thưa */
      if (pos % 2 === 0 && !(P === 2 && pos % 4)) { const ar = [0, 1, 2, 3, 2, 1, 2, 3][pos / 2]; E.tranh(B.arp, ch[ar], t, (dr === 'none' ? .07 : .06) * (pos % 8 === 0 ? 1.15 : .85), SIX * 4); }
      if (bar === 7 && pos === 10 && P !== 0) { const S = scale(s).filter(m => m >= 62 && m <= 88), a = (Math.random() * Math.max(1, S.length - 8)) | 0; E.gliss(B.arp, S.slice(a, a + 8), t, .055, .05, 1.1); }
      /* tỳ bà: điệp khúc phi ngựa (bài trận) */
      if (s.riff && (P === 1 || P === 3)) for (const [p, k] of s.riff) if (p === pos) E.pipa(B.har, bs + 12 + k, t, SIX * 1.2, .06, { trem: false });
      /* trống */
      if (dr === 'march') {
        if (pos === 0) taiko(B.perc, t, P === 0 ? .2 : .32); if (pos === 8) taiko(B.perc, t, P === 0 ? .14 : .24);
        if (P !== 0 && P !== 2 && (pos === 14 || (pos === 15 && bar % 2))) taiko(B.perc, t, .1);
        if ((pos === 4 || pos === 12) && P !== 2) tom(B.perc, t, .07);
        if (bar === 7 && pos >= 12 && P !== 2) tom(B.perc, t, .05 + (pos - 12) * .02);
      } else if (dr === 'war') {
        if ([0, 8].includes(pos)) taiko(B.perc, t, .34); if ([4, 12].includes(pos)) taiko(B.perc, t, .18); if ([6, 14].includes(pos) && P !== 2) taiko(B.perc, t, .12);
        if (pos % 2 === 1 && P === 3) tom(B.perc, t, .035);
        if (bar % 2 === 1 && pos >= 12) tom(B.perc, t, .06 + (pos - 12) * .015);
        if (bar === 7 && pos === 8 && P !== 2) swell(B.perc, t, SIX * 8, .05);
      } else if (dr === 'duel') {
        if ([0, 3, 6, 8, 11, 14].includes(pos)) taiko(B.perc, t, pos === 0 || pos === 8 ? .34 : .2);
        if (pos % 2 === 1) tom(B.perc, t, .03 + (bar % 2 && pos > 8 ? .03 : 0));
        if (bar === 7 && pos === 4) swell(B.perc, t, SIX * 12, .06);
        if (bar === 0 && pos === 0) crash(B.perc, t, .05, 1.8);
      }
      /* giai điệu: vòng 1 đàn nhị, vòng 2 tỳ bà + nhị hòa bè quãng 4, vòng 3 tiêu ứng tác, vòng 4 cả dàn */
      if (P === 2) { if (imp[pos]) E.tieu(B.lead, imp[pos], t, SIX * 3, .085); return; }
      for (const [p, m, d] of s.mel[bar]) if (p === pos) {
        const dur = d * SIX;
        if (dr === 'none') E.tieu(B.lead, m, t, dur, .1);
        else if (P === 0) E.nhi(B.lead, m, t, dur, dr === 'duel' ? .06 : .07);
        else if (P === 1) { E.pipa(B.lead, m, t, dur, .075); E.nhi(B.har, m - 5, t + SIX * .25, dur, .04); }
        else { E.nhi(B.lead, m, t, dur, .065); E.pipa(B.har, m + 12, t, dur, .045); E.tieu(B.pad, m - 12, t, dur, .045); }
      }
      if (pos === 0 && P === 1 && s.ctr) E.tieu(B.pad, s.ctr[bar], t, SIX * 15, .05);
    }
    function pump(until) { while (next < until) { try { step(n, next); } catch (e) { err++; } n++; next += six(); } }
    function tick() { if (!on || ctx.state !== 'running') return; const t = ctx.currentTime; if (next < t) next = t + .08; pump(t + .45); }
    return {
      start(m) { if (m && LIST[m]) { if (on) { if (list !== LIST[m]) pend = LIST[m]; } else { list = LIST[m]; li = 0; song = SONGS[list[0]]; } }
        if (on) return; on = true; n = 0; pass = 0; next = ctx.currentTime + .15; grp.set(vol, .8); clearInterval(timer); timer = setInterval(tick, 100); tick(); },
      stop() { on = false; clearInterval(timer); grp.set(0, .25); },
      switchTo(m) { if (!LIST[m] || list === LIST[m]) return; if (!on) { list = LIST[m]; li = 0; song = SONGS[list[0]]; return; } grp.set(vol * .2, .15); list = LIST[m]; li = 0; song = SONGS[list[0]]; n = 0; pass = 0; next = ctx.currentTime + .25; setTimeout(() => on && grp.set(vol, .4), 250); },
      duck(d) { grp.set(d ? vol * .3 : vol, .12); },
      render(t0, t1, m) { list = LIST[m] || list; li = 0; song = SONGS[list[0]]; on = true; n = 0; pass = 0; next = t0; grp.set(vol, .01); pump(t1); on = false; },   // dựng trước (kiểm thử, nghe thử)
      get on() { return on; }, get song() { return song; }, get errors() { return err; }
    };
  }

  const S = {
    ui() { E.fx.ui(); }, coin() { E.fx.coin(2); }, ok() { E.fx.ok(); }, no() { E.fx.no(); }, build() { E.fx.build(); },
    win() { const t = now(); E.gliss(E.sfx, [62, 65, 67, 69, 72, 74, 77, 81], t, .07, .06, 1.4); E.pipa(E.sfx, 74, t + .55, .8, .09); E.pipa(E.sfx, 81, t + .55, .8, .07); gong(E.sfx, t + .5, .45); },
    lose() { const t = now(); gong(E.sfx, t, .4); E.nhi(E.sfx, 69, t + .2, .5, .07, {}); E.nhi(E.sfx, 67, t + .7, .5, .06, { from: 69 }); E.nhi(E.sfx, 62, t + 1.2, 1.4, .06, { from: 67 }); },
    capture() { const t = now(); E.fx.star(); E.pipa(E.sfx, 79, t + .05, .3, .07, { trem: false }); E.pipa(E.sfx, 86, t + .12, .5, .06, { trem: false }); },
    drum() { const t = now(); taiko(E.sfx, t, .32); taiko(E.sfx, t + .2, .26); taiko(E.sfx, t + .4, .38); },
    clash() { const t = now(); E.whoosh(E.sfx, t, .18, .05, 2400, 900, 1.2); E.chime(E.sfx, 96, t + .05, .025, .35); E.chime(E.sfx, 101, t + .06, .015, .25); },
    hit() { const t = now(); E.thump(E.sfx, t, .24, 170, 60, .22); E.whoosh(E.sfx, t, .12, .055, 3000, 1200, 1.4); },
    swing() { E.whoosh(E.sfx, now(), .2, .045, 800, 2600, 1); },
    gong() { gong(E.sfx, now(), .5); },
    march() { const t = now(); tom(E.sfx, t, .06); tom(E.sfx, t + .16, .05); },
    skill() { const t = now(); E.pipa(E.sfx, 74, t, .5, .09); E.pipa(E.sfx, 81, t + .06, .6, .08); E.whoosh(E.sfx, t, .4, .06, 600, 3200, .8); },
    ult() { const t = now(); E.gliss(E.sfx, [62, 65, 67, 69, 72, 74, 77, 79], t, .06, .08, 1.4); taiko(E.sfx, t + .4, .45); crash(E.sfx, t + .4, .05); },
    tech() { const t = now(); E.chime(E.sfx, 84, t, .05, 1.6); E.chime(E.sfx, 91, t + .12, .04, 1.8); E.tranh(E.sfx, 79, t + .05, .07, .8); },
    promote() { const t = now(); gong(E.sfx, t, .45); E.gliss(E.sfx, [67, 69, 72, 74, 76, 79], t + .2, .07, .07, 1.2); }
  };
  return {
    wake() { if (!init()) return; if (ctx.state === 'suspended') ctx.resume().catch(() => {}); if (want && musOn && !Mx.on) Mx.start(mode); },
    sfx(k) { if (!sfxOn) return; if (!ctx) { if (!init()) return; } if (ctx.state !== 'running') { ctx.resume().catch(() => {}); return; } try { S[k]?.(); } catch (e) { /* bỏ qua */ } },
    music(on, m) { want = on; if (m) mode = m; if (!ctx && !init()) return; if (on && musOn) { if (ctx.state === 'suspended') ctx.resume().catch(() => {}); if (Mx.on) Mx.switchTo(mode); else Mx.start(mode); } else if (Mx.on) Mx.stop(); },
    setSfx(v) { sfxOn = v; },
    setMusic(v) { musOn = v; if (!ctx) return; if (v && want) Mx.start(mode); else Mx.stop(); },
    duck(d) { if (Mx) Mx.duck(d); },
    get song() { return Mx?.song || null; },
    _render(t0, t1, m) { if (!init()) return false; Mx.render(t0, t1, m); return true; }
  };
}
