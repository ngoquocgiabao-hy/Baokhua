/* Hán Sở tranh hùng · âm thanh: dùng bộ BKAudio chung của Bảo Khựa (hotel/bk-audio.js), thêm 2 bài tự soạn
   và tiếng trận mạc (trống, chiêng, binh khí). Không tệp nhạc, không gọi máy chủ ngoài; không sóng vuông/răng cưa. */
const TRACKS = [
  { id: 'soca', name: 'Sở ca', zh: '楚歌', py: 'Chǔ gē', bpm: 66, lead: 'nhi', alt: 'pipa', har: 'tieu', imp: 'pipa', ins: 'đàn nhị · tỳ bà · tiêu',
    ch: [[50, 57, 60, 65, 69], [46, 53, 57, 62, 65], [48, 55, 60, 64, 67], [45, 52, 55, 60, 64]], bs: [38, 34, 36, 33],
    mel: [[[0, 74, 6], [6, 72, 2], [8, 69, 8]], [[0, 67, 4], [4, 69, 4], [8, 72, 4], [12, 69, 4]], [[0, 65, 6], [6, 67, 2], [8, 69, 6], [14, 72, 2]], [[0, 69, 12], [12, 67, 4]],
      [[0, 74, 4], [4, 77, 4], [8, 79, 6], [14, 77, 2]], [[0, 74, 6], [6, 72, 2], [8, 69, 8]], [[0, 72, 3], [3, 74, 3], [6, 72, 2], [8, 69, 4], [12, 67, 4]], [[0, 62, 12], [12, 65, 4]]] },
  { id: 'hongcau', name: 'Hồng Câu', zh: '鸿沟', py: 'Hónggōu', bpm: 70, lead: 'tieu', alt: 'tranh', har: 'nhi', imp: 'pipa', ins: 'tiêu · đàn tranh · tỳ bà',
    ch: [[43, 50, 55, 59, 62], [40, 47, 52, 55, 59], [48, 55, 60, 64, 67], [50, 57, 62, 66, 69]], bs: [43, 40, 48, 50],
    mel: [[[0, 74, 4], [4, 76, 4], [8, 79, 8]], [[0, 76, 6], [6, 74, 2], [8, 71, 8]], [[0, 69, 4], [4, 71, 4], [8, 74, 4], [12, 76, 4]], [[0, 74, 12], [12, 71, 4]],
      [[0, 79, 4], [4, 81, 4], [8, 83, 4], [12, 81, 4]], [[0, 79, 6], [6, 76, 2], [8, 74, 8]], [[0, 71, 4], [4, 74, 4], [8, 76, 3], [11, 74, 1], [12, 71, 4]], [[0, 67, 16]]] }
];
const get = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };

export function createAudio() {
  let ctx = null, E = null, M = null, sfxOn = get('bk_hanso_snd', true), musOn = get('bk_hanso_mus', true), want = false;
  function init() {
    if (ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext, BK = window.BKAudio; if (!AC || !BK) return false;
    try {
      ctx = new AC();
      for (const T of TRACKS) if (!BK.TRACKS.find(x => x.id === T.id)) {
        const pcs = new Set(); T.mel.forEach(b => b.forEach(n => pcs.add(n[1] % 12))); T.scale = []; for (let m = 55; m <= 100; m++) if (pcs.has(m % 12)) T.scale.push(m);
        BK.TRACKS.push(T);
      }
      E = BK.engine(ctx, ctx.destination, { lite: (navigator.hardwareConcurrency || 4) <= 4 });
      M = E.music({ vol: .42, drums: false, ids: ['soca', 'hongcau', 'tra'], mood: () => 'eve' });
      return true;
    } catch (e) { ctx = null; return false; }
  }
  const now = () => ctx.currentTime + .01;
  const S = {
    ui() { E.fx.ui(); }, coin() { E.fx.coin(2); }, ok() { E.fx.ok(); }, no() { E.fx.no(); }, build() { E.fx.build(); }, win() { E.fx.win(); }, lose() { E.fx.lose(); },
    capture() { E.fx.star(); },
    drum() { const t = now(); E.thump(E.sfx, t, .3, 95, 38, .55); E.thump(E.sfx, t + .22, .24, 90, 36, .5); E.thump(E.sfx, t + .44, .34, 100, 40, .7); },
    clash() { const t = now(); E.whoosh(E.sfx, t, .18, .05, 2400, 900, 1.2); E.chime(E.sfx, 96, t + .05, .02, .35); },
    hit() { const t = now(); E.thump(E.sfx, t, .22, 160, 60, .22); E.whoosh(E.sfx, t, .12, .05, 3000, 1200, 1.4); },
    swing() { E.whoosh(E.sfx, now(), .2, .045, 800, 2600, 1); },
    gong() { const t = now(); E.chime(E.sfx, 45, t, .09, 4); E.chime(E.sfx, 52, t + .01, .05, 3.2); E.thump(E.sfx, t, .12, 70, 40, 1.2); },
    march() { const t = now(); E.mo(E.sfx, t, .035, 700); E.mo(E.sfx, t + .16, .03, 640); },
    skill() { const t = now(); E.pipa(E.sfx, 74, t, .5, .09); E.pipa(E.sfx, 81, t + .06, .6, .08); E.whoosh(E.sfx, t, .4, .06, 600, 3200, .8); },
    ult() { const t = now(); E.gliss(E.sfx, [62, 65, 67, 69, 72, 74, 77, 79], t, .06, .08, 1.4); E.thump(E.sfx, t + .4, .4, 110, 32, 1); }
  };
  return {
    wake() { if (!init()) return; if (ctx.state === 'suspended') ctx.resume().catch(() => {}); if (want && musOn && !M.on) M.start(); },
    sfx(k) { if (!sfxOn) return; if (!ctx) { if (!init()) return; } if (ctx.state !== 'running') { ctx.resume().catch(() => {}); return; } try { S[k]?.(); } catch (e) { /* bỏ qua */ } },
    music(on) { want = on; if (!ctx && !init()) return; if (on && musOn) { if (ctx.state === 'suspended') ctx.resume().catch(() => {}); if (!M.on) M.start(); } else if (M.on) M.stop(); },
    setSfx(v) { sfxOn = v; },
    setMusic(v) { musOn = v; if (!ctx) return; if (v && want) M.start(); else M.stop(); }
  };
}
