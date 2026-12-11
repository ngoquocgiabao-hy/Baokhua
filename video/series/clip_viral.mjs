// "CLIP NÓI → BÀI HỌC" (02/12): dựng clip nói tiếng Trung ngắn (10–20 giây) thành video 30–35 giây kiểu TikTok cuốn:
//   A · clip gốc đã cắt khoảng lặng, phóng hình theo từng câu (cắt nhảy), phụ đề chữ Hán có pinyin trên từng chữ + nghĩa Việt, chữ sáng theo lời nói
//   B · "HỌC NHANH 3 CỤM": mỗi cụm 2 ô nhịp – mặt người nói trong khung tròn góc + nghe lại đúng giọng thật (cụm chính nghe 2 lần, lần 2 chậm),
//       thẻ chữ Hán + pinyin + nghĩa, tách từng từ hiện theo phách
//   C · khoảnh khắc ý nghĩa (ảnh dừng, chữ lớn)      D · thử thách + mời luyện câu thật trong game 3D ở baokhua.com
// Nhạc thương hiệu: story/music_dr.py (drill × vinahouse × nhạc Hoa) – drill dưới lời nói, drop ở phần học; trộn giọng + nhạc tự hạ: series/clip_mix.py.
//   node series/clip_viral.mjs story/episodes/<tập>.json   → out/<id>/   rồi   cd out/<id> && npx hyperframes render -o ../BAOKHUA_<ID>_9x16.mp4
// Tập (ngoài git): { id, raw (trong story/raw), hook:{tag,line}, segs:[[a,b]...] (giây trong clip gốc), subs:[{src:[a,b], zh, py:[mỗi chữ], vi, boom?}],
//   cards:[{src:[a,b], zh, py, vi, parts:[[từ, pinyin, nghĩa]], twice?}], still (giây lấy ảnh dừng), meaning:{big,py,l1,l2,ask}, cta:{comment, game} }
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';

const V = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const EP = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const OUTDIR = path.join(V, 'out', EP.id), RAW = path.join(V, 'story', 'raw', EP.raw);
fs.mkdirSync(OUTDIR, { recursive: true });
const BPM = 140, BEAT = 60 / BPM, BAR = 4 * BEAT;
const Y = '#FCE029', K = '#0B0B0C', W = '#FFFBEA', PINK = '#FF4D8D';
const FV = "'Inter Display','Inter',sans-serif", FZ = "'WenQuanYi Zen Hei',sans-serif";
const r2 = x => +(+x).toFixed(3);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const zw = s => esc(s).replace(/([㐀-鿿　-〿＀-￯“”]+)/g, '<span lang="zh-CN">$1</span>');
const md = s => zw(s).replace(/\*\*(.+?)\*\*/g, '<mark>$1</mark>');
const ffm = (...a) => execFileSync('ffmpeg', ['-loglevel', 'error', '-y', ...a]);
const GRADE = 'eq=contrast=1.07:brightness=0.012:saturation=1.2,colorbalance=rs=0.04:gs=0.01:bs=-0.04:rm=0.03:bm=-0.03';

/* ---------- thời gian ---------- */
const SEGS = EP.segs; let acc = 0;
const segOut = SEGS.map(([a, b]) => { const o = { a, b, t0: acc, t1: acc + (b - a) }; acc += b - a; return o; });
const TA = r2(acc);
const toOut = s => { for (const g of segOut) if (s >= g.a - 1e-3 && s <= g.b + 1e-3) return r2(g.t0 + (s - g.a)); return null; };
const A2 = 2 * BAR;
const A3 = r2(Math.ceil((TA + 1.8) / BAR - 1e-6) * BAR);
const CARD = 2 * BAR, NC = EP.cards.length;
const A4 = r2(A3 + NC * CARD), A5 = r2(A4 + 2 * BAR), DUR = r2(A5 + 4 * BAR);

/* ---------- tư liệu hình ---------- */
// clip chính: nối các đoạn đã cắt, chỉnh màu, 1080×1920
{ const fc = SEGS.map(([a, b], i) => `[0:v]trim=${a}:${b},setpts=PTS-STARTPTS,${GRADE},scale=1080:1920:flags=lanczos,unsharp=5:5:0.5,fps=30[v${i}]`).join(';')
    + ';' + SEGS.map((_, i) => `[v${i}]`).join('') + `concat=n=${SEGS.length}:v=1:a=0,format=yuv420p[o]`;
  ffm('-i', RAW, '-filter_complex', fc, '-map', '[o]', '-an', '-c:v', 'libx264', '-crf', '16', '-preset', 'fast', path.join(OUTDIR, 'main.mp4')); }
// ảnh dừng (cười) và nền mờ
ffm('-ss', String(EP.still), '-i', RAW, '-frames:v', '1', '-vf', `${GRADE},scale=1080:1920:flags=lanczos,unsharp=5:5:0.5`, '-q:v', '2', path.join(OUTDIR, 'still.jpg'));
ffm('-ss', String(EP.still), '-i', RAW, '-frames:v', '1', '-vf', `${GRADE},scale=270:480,gblur=sigma=14,scale=1080:1920,eq=brightness=-0.12:saturation=1.3`, '-q:v', '3', path.join(OUTDIR, 'blur.jpg'));
// clip mặt cho thẻ học: đứng hình ở khung đầu → nói (lần 2 chậm 0,8) → đứng hình tới hết thẻ; khớp đúng tiếng
const VOICE = [], SFX = [];
segOut.forEach(g => VOICE.push({ a: g.a, b: g.b, at: g.t0 }));
const plays = EP.cards.map((c, k) => {
  const t0 = A3 + k * CARD, d = c.src[1] - c.src[0];
  const p = [{ at: BEAT, rate: 1 }];
  if (c.twice) p.push({ at: BEAT + d + .55, rate: .8 });
  p.forEach(q => VOICE.push({ a: c.src[0], b: c.src[1], at: r2(t0 + q.at), rate: q.rate }));
  // ghép hình
  let prev = 0; const parts = [];
  p.forEach((q, i) => {
    const len = d / q.rate, gap = q.at - prev, last = i === p.length - 1;
    const stop = last ? Math.max(0, CARD - (q.at + len)) : 0;
    parts.push(`[0:v]trim=${c.src[0]}:${c.src[1]},setpts=(PTS-STARTPTS)/${q.rate},${GRADE},crop=600:660:60:200,scale=640:704:flags=lanczos,fps=30,tpad=start_mode=clone:start_duration=${r2(gap)}${stop ? `:stop_mode=clone:stop_duration=${r2(stop)}` : ''}[p${i}]`);
    prev = q.at + len;
  });
  ffm('-i', RAW, '-filter_complex', parts.join(';') + ';' + p.map((_, i) => `[p${i}]`).join('') + `concat=n=${p.length}:v=1:a=0,format=yuv420p[o]`, '-map', '[o]', '-an', '-c:v', 'libx264', '-crf', '16', '-preset', 'fast', '-t', String(CARD), path.join(OUTDIR, `card${k}.mp4`));
  return p;
});

/* ---------- dựng trang ---------- */
const H = [], HS = [], TL = [];
let n = 0;
const uid = p => `${p}${++n}`;
const to = (s, v, t) => TL.push(`tl.to(${JSON.stringify(s)}, ${v}, ${r2(t)});`);
const ft = (s, a, v, t) => TL.push(`tl.fromTo(${JSON.stringify(s)}, ${a}, ${v}, ${r2(t)});`);
const set = (s, v, t) => TL.push(`tl.set(${JSON.stringify(s)}, ${v}, ${r2(t)});`);
const flash = (t, a = .5) => ft('#flash', `{ opacity: ${a} }`, '{ opacity: 0, duration: .3, ease: "power2.out", immediateRender: false }', t);
function st(inner, top, t0, t1, style = '', into = H) { const id = uid('s'); into.push(`<div class="st clip" id="${id}" style="top:${top}px;${style}" data-start="${r2(t0)}" data-duration="${r2(t1 - t0)}"><div class="in">${inner}</div></div>`); return `#${id} .in`; }
function layer(inner, t0, t1, cls = '', style = '') { const id = uid('l'); H.push(`<div class="lay clip ${cls}" id="${id}" style="${style}" data-start="${r2(t0)}" data-duration="${r2(t1 - t0)}">${inner}</div>`); return `#${id}`; }
const ruby = (zh, py, ids) => [...zh].map((c, i) => py[i] ? `<ruby id="${ids ? ids[i] : ''}"><span lang="zh-CN">${esc(c)}</span><rt>${esc(py[i])}</rt></ruby>` : `<span class="pu" ${ids ? `id="${ids[i]}"` : ''} lang="zh-CN">${esc(c)}</span>`).join('');
function pulse(t0, t1, strong = 1.035, weak = 1.012) {
  for (let k = 0; t0 + k * BEAT < t1 - 1e-6; k++) { const s = k % 4 === 0 ? strong : weak; if (s > 1) ft('#cam', `{ scale: ${s} }`, '{ scale: 1, duration: .22, ease: "power2.out", immediateRender: false }', t0 + k * BEAT); }
}
function drop(t, k = 1) {
  to('#cam', `{ keyframes: [{ x: ${-16 * k}, y: ${10 * k}, duration: .04 }, { x: ${14 * k}, y: ${-12 * k}, duration: .04 }, { x: ${-10 * k}, y: ${6 * k}, duration: .04 }, { x: ${6 * k}, y: ${-4 * k}, duration: .05 }, { x: 0, y: 0, duration: .06 }] }`, t);
  ft('#cam', `{ filter: "drop-shadow(${12 * k}px 0 0 rgba(255,0,80,.65)) drop-shadow(${-12 * k}px 0 0 rgba(0,220,255,.65))" }`, '{ filter: "drop-shadow(0px 0 0 rgba(255,0,80,0)) drop-shadow(0px 0 0 rgba(0,220,255,0))", duration: .28, ease: "power2.out", immediateRender: false }', t);
  set('#cam', '{ filter: "none" }', t + .3);
  flash(t, .5 * k);
}

// ---- A · clip gốc ----
const mv = layer(`<video src="main.mp4" muted data-start="0" data-duration="${TA}"></video>`, 0, TA, 'full', 'transform-origin:50% 38%');
segOut.forEach((g, i) => {
  const s = i % 2 ? 1.12 : 1.0;
  set(mv, `{ scale: ${s} }`, g.t0);
  to(mv, `{ scale: ${s + .045}, duration: ${r2(g.t1 - g.t0)}, ease: "none" }`, g.t0);
  if (i) { flash(g.t0, .18); SFX.push({ kind: 'whoosh', at: r2(g.t0 - .2), g: .7 }); }
});
// móc mở đầu
const hk1 = st(`<div class="tag">${md(EP.hook.tag)}</div>`, 236, 0, segOut[1].t0, 'justify-content:flex-start;padding-left:60px');
ft(hk1, '{ x: -120, opacity: 0 }', '{ x: 0, opacity: 1, duration: .3, ease: "expo.out" }', 0);
const hk2 = st(`<div class="hook">${md(EP.hook.line)}</div>`, 318, .05, segOut[1].t0);
ft(`${hk2} .hook`, '{ scale: 1.35, opacity: 0 }', '{ scale: 1, opacity: 1, duration: .28, ease: "back.out(2)" }', .05);
// phụ đề: chữ Hán + pinyin trên từng chữ + nghĩa Việt; chữ sáng theo lời nói
EP.subs.forEach((S0, i) => {
  const t0 = toOut(S0.src[0]) ?? 0, t1 = toOut(S0.src[1]) ?? TA;
  const ids = [...S0.zh].map(() => uid('c'));
  const s = st(`<div class="sub"><div class="zl">${ruby(S0.zh, S0.py, ids)}</div><div class="vi">${md(S0.vi)}</div></div>`, 1215, t0 - .05, i < EP.subs.length - 1 ? (toOut(EP.subs[i + 1].src[0]) ?? t1) - .05 : TA, '', HS);
  ft(`${s} .sub`, '{ y: 30, opacity: 0, scale: .94 }', '{ y: 0, opacity: 1, scale: 1, duration: .16, ease: "back.out(2)" }', t0 - .05);
  const span = (t1 - t0) * .85;
  ids.forEach((id, k) => ft(`#${id}`, '{ color: "#ffffff" }', '{ color: "#FCE029", duration: .08, immediateRender: false }', t0 + k * span / ids.length));
  if (S0.boom) {
    const tb = toOut(S0.boom);
    set(mv, '{ scale: 1.12 }', tb); to(mv, '{ scale: 1.32, duration: .16, ease: "expo.out" }', tb);
    drop(tb, .9); SFX.push({ kind: 'boom', at: tb, g: .9 }, { kind: 'ding', at: r2(tb + .05), g: 1 });
    const bz = st(`<div class="boom" lang="zh-CN">我爱你!</div>`, 250, tb, t1 + .1, 'justify-content:flex-end;padding-right:70px');
    ft(`${bz} .boom`, '{ scale: 3, opacity: 0, rotation: -18 }', '{ scale: 1, opacity: 1, rotation: -8, duration: .3, ease: "back.out(2.4)" }', tb);
  }
});
// chuyển: ảnh mờ + tiêu đề phần học, dồn nhạc
layer(`<img src="blur.jpg" alt="">`, TA, A3, 'full');
const t1t = st(`<div class="big"><small>HỌC NHANH</small><b>${NC} CỤM CÂU</b><em>nghe lại đúng giọng thật</em></div>`, 640, TA, A3);
ft(`${t1t} small`, '{ y: -80, opacity: 0 }', '{ y: 0, opacity: 1, duration: .25, ease: "expo.out" }', TA + .05);
ft(`${t1t} b`, '{ scale: 2.6, opacity: 0 }', '{ scale: 1, opacity: 1, duration: .3, ease: "back.out(2)" }', TA + BEAT);
ft(`${t1t} em`, '{ opacity: 0, y: 30 }', '{ opacity: 1, y: 0, duration: .25 }', TA + 2 * BEAT);
SFX.push({ kind: 'whoosh', at: r2(TA - .15), g: .9 }, { kind: 'pop', at: r2(TA + BEAT), g: 1 });
// ---- B · thẻ học ----
EP.cards.forEach((c, k) => {
  const t0 = A3 + k * CARD, t1 = t0 + CARD;
  layer(`<img src="blur.jpg" alt="">`, t0, t1, 'full');
  const tg = st(`<div class="tag">CỤM ${k + 1}/${NC}</div>`, 236, t0, t1, 'justify-content:flex-start;padding-left:60px');
  ft(tg, '{ x: -100, opacity: 0 }', '{ x: 0, opacity: 1, duration: .25, ease: "expo.out" }', t0);
  const fid = uid('fc');
  H.push(`<div class="face clip" id="${fid}" data-start="${r2(t0)}" data-duration="${r2(CARD)}"><video src="card${k}.mp4" muted data-start="${r2(t0)}" data-duration="${r2(CARD)}"></video><i class="ear"></i></div>`);
  ft(`#${fid}`, `{ y: 260, scale: .7, rotation: ${k % 2 ? 8 : -8}, opacity: 0 }`, `{ y: 0, scale: 1, rotation: ${k % 2 ? 2 : -2}, opacity: 1, duration: .35, ease: "back.out(1.6)", immediateRender: false }`, t0);
  plays[k].forEach((q, j) => { ft(`#${fid} .ear`, '{ scale: .6, opacity: 0 }', '{ scale: 1, opacity: 1, duration: .2, ease: "back.out(3)", immediateRender: false }', t0 + q.at); if (j) set(`#${fid} .ear`, '{ attr: { "data-slow": "1" } }', t0 + q.at); });
  const len = [...c.zh].length, fz = len <= 4 ? 120 : len <= 8 ? 84 : 70;
  const zc = st(`<div class="zc"><div class="zl" style="font-size:${fz}px">${ruby(c.zh, c.py)}</div><div class="vi">${esc(c.vi)}</div></div>`, 935, t0 + .15, t1);
  ft(`${zc} .zc`, '{ y: 90, opacity: 0, rotationX: -50, transformPerspective: 900 }', '{ y: 0, opacity: 1, rotationX: 0, duration: .35, ease: "back.out(1.6)" }', t0 + .15);
  SFX.push({ kind: 'pop', at: r2(t0 + .15), g: .8 });
  const rows = c.parts.map((p, j) => `<div class="pr" id="pr${k}_${j}"><b lang="zh-CN">${esc(p[0])}</b><i>${esc(p[1])}</i><em>${esc(p[2])}</em></div>`).join('');
  st(`<div class="parts">${rows}</div>`, 1225, t0 + .2, t1);
  c.parts.forEach((p, j) => { const tj = t0 + 3 * BEAT + j * BEAT * (c.parts.length > 2 ? 1 : 1.5); ft(`#pr${k}_${j}`, '{ x: 140, opacity: 0 }', '{ x: 0, opacity: 1, duration: .22, ease: "back.out(1.8)", immediateRender: false }', tj); SFX.push({ kind: 'pop', at: r2(tj), g: .55 }); });
  if (k) drop(t0, .55);
});
drop(A3, 1); pulse(A3, A4);
// ---- C · khoảnh khắc ý nghĩa ----
const stl = layer(`<img src="still.jpg" alt="">`, A4, A5, 'full warm', 'transform-origin:50% 40%');
ft(stl, '{ scale: 1.18 }', `{ scale: 1.04, duration: ${r2(A5 - A4)}, ease: "sine.out", immediateRender: false }`, A4);
layer('', A4, A5, 'shade');
const mg = st(`<div class="mean"><b lang="zh-CN">${esc(EP.meaning.big)}</b><i>${esc(EP.meaning.py)}</i></div>`, 300, A4, A5);
ft(`${mg} b`, '{ scale: 2.2, opacity: 0, filter: "blur(14px)" }', '{ scale: 1, opacity: 1, filter: "blur(0px)", duration: .4, ease: "expo.out" }', A4);
const m1 = st(`<div class="ml">${md(EP.meaning.l1)}</div>`, 1215, A4 + BEAT, A5);
ft(`${m1} .ml`, '{ opacity: 0, y: 30 }', '{ opacity: 1, y: 0, duration: .25 }', A4 + BEAT);
const m2 = st(`<div class="ml y">${md(EP.meaning.l2)}</div>`, 1300, A4 + 3 * BEAT, A5);
ft(`${m2} .ml`, '{ opacity: 0, scale: 1.5 }', '{ opacity: 1, scale: 1, duration: .25, ease: "back.out(2)" }', A4 + 3 * BEAT);
const m3 = st(`<div class="chip">${md(EP.meaning.ask)}</div>`, 1410, A4 + 5 * BEAT, A5);
ft(`${m3} .chip`, '{ opacity: 0, y: 30 }', '{ opacity: 1, y: 0, duration: .25 }', A4 + 5 * BEAT);
drop(A4, .6);
// ---- D · thử thách + mời chơi ----
layer('', A5, DUR, 'endbg');
drop(A5, .8);
const e0 = st(`<div class="chal"><small>THỬ THÁCH</small><b lang="zh-CN">我爱你</b></div>`, 236, A5 + .05, DUR);
ft(`${e0} b`, '{ scale: 2, opacity: 0 }', '{ scale: 1, opacity: 1, duration: .35, ease: "back.out(2)" }', A5 + .05);
const e1 = st(`<div class="chip y">${md(EP.cta.comment)}</div>`, 520, A5 + .5, DUR);
ft(`${e1} .chip`, '{ scale: 0 }', '{ scale: 1, duration: .3, ease: "back.out(2.5)" }', A5 + .5);
const ph = st(`<div class="phone"><img src="poster.jpg" alt=""><i></i></div>`, 650, A5 + .8, DUR);
ft(`${ph} .phone`, '{ y: 500, rotation: 12, opacity: 0 }', '{ y: 0, rotation: -4, opacity: 1, duration: .5, ease: "back.out(1.4)" }', A5 + .8);
ft(`${ph} .phone i`, '{ x: -360 }', '{ x: 460, duration: .8, ease: "sine.inOut", immediateRender: false }', A5 + 1.5);
const e2 = st(`<div class="g3">${md(EP.cta.game)}</div>`, 1150, A5 + 1.2, DUR);
ft(`${e2} .g3`, '{ opacity: 0, y: 30 }', '{ opacity: 1, y: 0, duration: .3 }', A5 + 1.2);
const url = st(`<div class="url">baokhua.com</div>`, 1238, A5 + 1.6, DUR);
ft(url, '{ opacity: 0, y: 30, letterSpacing: "0.2em" }', '{ opacity: 1, y: 0, letterSpacing: "-0.02em", duration: .45, ease: "expo.out" }', A5 + 1.6);
const pill = st(`<div class="pill">▶ Chơi ngay trên web</div>`, 1385, A5 + 2.1, DUR);
ft(pill, '{ opacity: 0, scale: .7 }', '{ opacity: 1, scale: 1, duration: .4, ease: "back.out(2.2)" }', A5 + 2.1);
SFX.push({ kind: 'pop', at: r2(A5 + .5), g: .8 }, { kind: 'pop', at: r2(A5 + 2.1), g: .8 });
pulse(A5, DUR - BAR, 1.03, 1.01);

const CSS = `
@font-face{font-family:'Inter Display';src:local('Inter Display'),local('Inter Display Black')}
@font-face{font-family:'Inter';src:local('Inter')}
@font-face{font-family:'WenQuanYi Zen Hei';src:local('WenQuanYi Zen Hei')}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1920px;overflow:hidden;background:${K}}
#root{position:relative;width:1080px;height:1920px;overflow:hidden;background:${K};color:${W};font-family:${FV}}
#cam{position:absolute;inset:0;overflow:hidden;transform-origin:50% 45%}
[lang="zh-CN"]{font-family:${FZ};font-weight:400}
.lay{position:absolute;inset:0;overflow:hidden}
.lay.full video,.lay.full img{width:100%;height:100%;object-fit:cover;display:block}
.lay.warm img{filter:saturate(1.15) sepia(.12) brightness(1.02)}
.shade{background:linear-gradient(180deg,rgba(0,0,0,.55) 0%,rgba(0,0,0,0) 32%,rgba(0,0,0,0) 50%,rgba(0,0,0,.7) 100%)}
.endbg{background:radial-gradient(60% 40% at 50% 42%,rgba(252,224,41,.22),rgba(252,224,41,0) 70%),radial-gradient(rgba(252,224,41,.12) 3px,transparent 3.6px) 0 0/34px 34px,linear-gradient(170deg,#0e2a44 0%,#0a1626 55%,#06090f 100%)}
.st{position:absolute;left:0;right:0;display:flex;justify-content:center;pointer-events:none;padding:0 50px}
.st .in{transform-origin:50% 50%}
mark{background:${Y};color:${K};padding:0 .12em;border-radius:6px;box-decoration-break:clone;-webkit-box-decoration-break:clone}
.tag{font:900 36px/1.15 ${FV};letter-spacing:.02em;color:${K};background:${Y};padding:10px 20px 12px;border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.5)}
.hook{max-width:980px;font:900 64px/1.12 ${FV};color:#fff;text-align:center;padding:16px 26px 20px;border-radius:24px;background:rgba(6,9,16,.78);box-shadow:0 18px 50px rgba(0,0,0,.45);text-wrap:balance}
.sub{max-width:1000px;padding:12px 26px 18px;border-radius:26px;background:rgba(6,9,16,.8);text-align:center;box-shadow:0 14px 40px rgba(0,0,0,.45)}
.zl{font-size:74px;line-height:1.05;color:#fff}
.zl ruby{ruby-position:over;margin:0 2px;transition:none}
.zl rt{font:800 26px ${FV};color:#ffd9a8;letter-spacing:0;padding-bottom:4px}
.zl .pu{color:inherit}
.vi{font:800 42px/1.2 ${FV};color:#fff;margin-top:8px;text-wrap:balance}
.boom{font-size:120px;color:${K};background:${Y};padding:6px 34px 14px;border-radius:26px;border:8px solid ${K};box-shadow:0 14px 0 ${K},0 30px 60px rgba(0,0,0,.5)}
.big{display:flex;flex-direction:column;align-items:center;text-align:center}
.big small{font:900 60px ${FV};letter-spacing:.25em;color:#fff;margin-right:-.25em}
.big b{font:900 150px/1 ${FV};letter-spacing:-.04em;color:${Y};text-shadow:0 10px 50px rgba(252,224,41,.4)}
.big em{font:800 44px ${FV};font-style:normal;color:#fff;margin-top:20px;background:rgba(6,9,16,.6);padding:8px 22px;border-radius:999px}
.face{position:absolute;left:220px;top:305px;width:640px;height:610px;border-radius:40px;overflow:hidden;border:10px solid #fffdf4;box-shadow:0 40px 90px rgba(0,0,0,.6)}
.face video{width:100%;height:100%;object-fit:cover;display:block}
.face .ear{position:absolute;right:18px;top:18px;width:84px;height:84px;border-radius:50%;background:${Y};border:5px solid ${K}}
.face .ear::after{content:"";position:absolute;left:30px;top:22px;border-left:30px solid ${K};border-top:19px solid transparent;border-bottom:19px solid transparent}
.zc{display:flex;flex-direction:column;align-items:center;gap:6px;max-width:1000px;padding:16px 34px 20px;border-radius:30px;background:#fffdf4;color:${K};border:6px solid ${Y};box-shadow:0 26px 70px rgba(0,0,0,.6);text-align:center}
.zc .zl{color:${K}}
.zc .zl rt{color:#c2410c;font-size:28px}
.zc .vi{color:${K};font-size:40px;margin-top:2px}
.parts{display:flex;flex-direction:column;gap:12px;width:900px}
.pr{display:flex;align-items:baseline;gap:20px;padding:10px 24px;border-radius:18px;background:rgba(6,9,16,.82);border:3px solid rgba(252,224,41,.6)}
.pr b{font-size:56px;color:${Y};min-width:200px}
.pr i{font:800 34px ${FV};font-style:normal;color:#ffd9a8;min-width:220px}
.pr em{font:800 38px ${FV};font-style:normal;color:#fff}
.mean{display:flex;flex-direction:column;align-items:center}
.mean b{font-size:210px;line-height:1.05;color:#fff;text-shadow:0 10px 60px rgba(0,0,0,.6)}
.mean i{font:900 64px ${FV};font-style:normal;color:${Y};text-shadow:0 6px 30px rgba(0,0,0,.6)}
.ml{font:900 66px/1.1 ${FV};color:#fff;text-shadow:0 6px 30px rgba(0,0,0,.8);text-align:center}
.ml.y{color:${Y}}
.chip{display:inline-flex;align-items:center;padding:16px 30px;border-radius:999px;font:900 42px ${FV};white-space:nowrap;background:rgba(6,9,16,.75);color:#fff;border:3px solid rgba(255,255,255,.4)}
.chip.y{background:${Y};color:${K};border:5px solid ${K}}
.chal{display:flex;flex-direction:column;align-items:center}
.chal small{font:900 50px ${FV};letter-spacing:.3em;color:#fff;margin-right:-.3em}
.chal b{font-size:170px;line-height:1.1;color:${Y};text-shadow:0 10px 50px rgba(252,224,41,.35)}
.phone{position:relative;width:240px;height:476px;border-radius:40px;border:10px solid #0d0d0f;overflow:hidden;background:#000;box-shadow:0 0 0 3px rgba(255,255,255,.28),0 40px 90px rgba(0,0,0,.85)}
.phone img{width:100%;height:100%;object-fit:cover;display:block}
.phone i{position:absolute;top:-10%;left:0;width:120px;height:120%;background:linear-gradient(100deg,rgba(255,255,255,0),rgba(255,255,255,.42),rgba(255,255,255,0));transform:skewX(-14deg)}
.g3{font:900 50px ${FV};color:#fff;text-align:center}
.url{font:900 112px/1 ${FV};letter-spacing:-.02em;color:#fff;padding-bottom:14px;background:linear-gradient(${Y},${Y}) 0 100%/100% 12px no-repeat}
.pill{display:inline-block;white-space:nowrap;font:900 44px ${FV};color:${K};background:${Y};padding:16px 38px;border-radius:999px;border:6px solid ${K};box-shadow:0 10px 0 ${K}}
#vig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(120% 85% at 50% 50%,transparent 62%,rgba(0,0,0,.4) 100%)}
#flash{position:absolute;inset:0;background:#fff;opacity:0}
`;
const html = `<!doctype html>
<html lang="vi" data-resolution="portrait">
<head><meta charset="UTF-8" /><meta name="viewport" content="width=1080, height=1920" />
<script src="./gsap.min.js"></script><style>${CSS}</style></head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${DUR}" data-width="1080" data-height="1920">
  <div id="cam">
  ${H.join('\n  ')}
  </div>
  ${HS.join('\n  ')}
  <div id="vig"></div>
  <div id="flash"></div>
  <audio id="mix" src="audio.wav" data-start="0" data-duration="${DUR}" data-volume="1"></audio>
</div>
<script>
const tl = gsap.timeline({ paused: true });
${TL.join('\n')}
tl.set({}, {}, ${DUR});
window.__timelines = window.__timelines || {};
window.__timelines["main"] = tl;
tl.seek(0);
</script>
</body></html>
`;
fs.writeFileSync(path.join(OUTDIR, 'index.html'), html);
fs.writeFileSync(path.join(OUTDIR, 'hyperframes.json'), JSON.stringify({ paths: { blocks: 'compositions', components: 'compositions/components', assets: 'assets' }, media: { autoProxy: true } }));
fs.writeFileSync(path.join(OUTDIR, 'meta.json'), JSON.stringify({ id: EP.id, name: EP.id }));
fs.copyFileSync(path.join(V, 'node_modules/gsap/dist/gsap.min.js'), path.join(OUTDIR, 'gsap.min.js'));
fs.copyFileSync(path.join(V, '..', 'v4', 'game-poster.jpg'), path.join(OUTDIR, 'poster.jpg'));
// nhạc thương hiệu theo mốc + trộn giọng
const lines = VOICE.map((v, i) => ({ id: `V${i}`, act: v.at < A2 ? 1 : v.at < A3 ? 2 : 3, t0: v.at, t1: r2(v.at + (v.b - v.a) / (v.rate || 1)) })).sort((a, b) => a.t0 - b.t0);
fs.writeFileSync(path.join(OUTDIR, 'markers.json'), JSON.stringify({ bpm: BPM, dur: DUR, acts: [0, A2, A3, A4, A5].map((t, i) => ({ act: i + 1, t: r2(t) })), lines, hits: [], drop2: A4 }, null, 1));
execFileSync('python3', [path.join(V, 'story/music_dr.py'), path.join(OUTDIR, 'markers.json'), path.join(OUTDIR, 'music.wav')], { stdio: 'inherit' });
fs.writeFileSync(path.join(OUTDIR, 'mix_plan.json'), JSON.stringify({ raw: RAW, music: path.join(OUTDIR, 'music.wav'), dur: DUR, voice: VOICE, sfx: SFX, duck: 11, music_db: -3.5 }, null, 1));
execFileSync('python3', [path.join(V, 'series/clip_mix.py'), path.join(OUTDIR, 'mix_plan.json'), path.join(OUTDIR, 'audio.wav')], { stdio: 'inherit' });
console.log('Đã sinh', OUTDIR, 'dài', DUR, 's · clip', TA, 's · học từ', A3, '· ý nghĩa', A4, '· mời', A5);
