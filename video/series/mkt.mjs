// VIDEO GIÁO DỤC THỊ TRƯỜNG / MARKETING baokhua.com (03/12) – khuôn dựng theo cảnh, chữ là chính (không cần lồng tiếng), 30–40 giây, 9:16.
// Mỗi cảnh dài theo ô nhịp nhạc (140 BPM); cảnh đổi đúng phách; drop ở cảnh "lộ diện"; nhạc thương hiệu story/music_dr.py.
//   node series/mkt.mjs marketing/<mã>.json   → out/<mã>/   rồi   cd out/<mã> && npx hyperframes render -o ../BAOKHUA_<MÃ>_9x16.mp4
// Cảnh (type): hook {lines, bg} · compare {title, bad, good} · statement {lines} · reveal {media, title, sub}
//   · phone {step, media (mp4 | png | [png…]), ms?, zoom?, pan?, title, note} · full {step, media mp4, ms, title, note}
//   · offer {a, b, line} · end {chip}.   Mỗi cảnh: bars (số ô nhịp), act (1 mở · 2 vấn đề · 3 drop · 4 · 5 kết), vo (câu đọc gợi ý nếu muốn lồng tiếng).
// Tư liệu: out/site (tools/site_film.cjs), out/game_shots (tools/game_shots.cjs, tools/xiao_film.cjs), ../v4/home/city-tour-9x16.mp4, ../v4/game-poster.jpg
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';

const V = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const EP = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const OUTDIR = path.join(V, 'out', EP.id);
fs.mkdirSync(OUTDIR, { recursive: true });
const BPM = 140, BEAT = 60 / BPM, BAR = 4 * BEAT;
const Y = '#FCE029', K = '#0B0B0C', W = '#FFFBEA', RED = '#FF5A4E';
const FV = "'Inter Display','Inter',sans-serif", FZ = "'WenQuanYi Zen Hei',sans-serif";
const r2 = x => +(+x).toFixed(3);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const zw = s => esc(s).replace(/([㐀-鿿　-〿＀-￯]+)/g, '<span lang="zh-CN">$1</span>');
const md = s => zw(s).replace(/\*\*(.+?)\*\*/g, '<mark>$1</mark>');
const SRC = { 'site-scroll.mp4': 'out/site', 'site-hsk.png': 'out/site', 'site-game.png': 'out/site', 'site-hero.png': 'out/site', 'site-khai-giang.png': 'out/site', 'site-pho-3d.png': 'out/site', 'city-tour.mp4': '../v4/home/city-tour-9x16.mp4' };
function asset(f) {
  const dst = path.join(OUTDIR, f);
  if (fs.existsSync(dst)) return f;
  const s = SRC[f] ? (SRC[f].endsWith('.mp4') ? path.join(V, SRC[f]) : path.join(V, SRC[f], f)) : path.join(V, 'out', 'game_shots', f);
  fs.copyFileSync(s, dst); return f;
}

/* ---------- thời gian ---------- */
let acc = 0;
EP.scenes.forEach(s => { s.t0 = r2(acc); acc += s.bars * BAR; s.t1 = r2(acc); });
const DUR = r2(acc);
const actStart = a => (EP.scenes.find(s => s.act === a) || { t0: DUR }).t0;

const H = [], TL = [];
let n = 0;
const uid = p => `${p}${++n}`;
const to = (s, v, t) => TL.push(`tl.to(${JSON.stringify(s)}, ${v}, ${r2(t)});`);
const ft = (s, a, v, t) => TL.push(`tl.fromTo(${JSON.stringify(s)}, ${a}, ${v}, ${r2(t)});`);
const set = (s, v, t) => TL.push(`tl.set(${JSON.stringify(s)}, ${v}, ${r2(t)});`);
const flash = (t, a = .5) => ft('#flash', `{ opacity: ${a} }`, '{ opacity: 0, duration: .3, ease: "power2.out", immediateRender: false }', t);
function st(inner, top, t0, t1, style = '') { const id = uid('s'); H.push(`<div class="st clip" id="${id}" style="top:${top}px;${style}" data-start="${r2(t0)}" data-duration="${r2(t1 - t0)}"><div class="in">${inner}</div></div>`); return `#${id} .in`; }
function layer(inner, t0, t1, cls = '', style = '') { const id = uid('l'); H.push(`<div class="lay clip ${cls}" id="${id}" style="${style}" data-start="${r2(t0)}" data-duration="${r2(t1 - t0)}">${inner}</div>`); return `#${id}`; }
const vid = (f, t0, t1, ms) => `<video src="${asset(f)}" muted data-start="${r2(t0)}" data-duration="${r2(t1 - t0)}"${ms ? ` data-media-start="${ms}"` : ''}></video>`;
function pulse(t0, t1, strong = 1.03, weak = 1.01) {
  for (let k = 0; t0 + k * BEAT < t1 - 1e-6; k++) { const s = k % 4 === 0 ? strong : weak; ft('#cam', `{ scale: ${s} }`, '{ scale: 1, duration: .22, ease: "power2.out", immediateRender: false }', t0 + k * BEAT); }
}
function drop(t, k = 1) {
  to('#cam', `{ keyframes: [{ x: ${-16 * k}, y: ${10 * k}, duration: .04 }, { x: ${14 * k}, y: ${-12 * k}, duration: .04 }, { x: ${-10 * k}, y: ${6 * k}, duration: .04 }, { x: ${6 * k}, y: ${-4 * k}, duration: .05 }, { x: 0, y: 0, duration: .06 }] }`, t);
  ft('#cam', `{ filter: "drop-shadow(${12 * k}px 0 0 rgba(255,0,80,.65)) drop-shadow(${-12 * k}px 0 0 rgba(0,220,255,.65))" }`, '{ filter: "drop-shadow(0px 0 0 rgba(255,0,80,0)) drop-shadow(0px 0 0 rgba(0,220,255,0))", duration: .28, ease: "power2.out", immediateRender: false }', t);
  set('#cam', '{ filter: "none" }', t + .3);
  flash(t, .5 * k);
}
const head = (s, t0, t1) => {   // nhãn bước + tiêu đề phía trên
  const x = st(`<div class="hd">${s.step ? `<b class="n">${esc(s.step)}</b>` : ''}<div class="ht">${md(s.title)}</div></div>`, 232, t0, t1);
  ft(`${x} .hd`, '{ x: -140, opacity: 0 }', '{ x: 0, opacity: 1, duration: .3, ease: "expo.out" }', t0);
  if (s.step) ft(`${x} .n`, '{ scale: 0, rotation: -90 }', '{ scale: 1, rotation: 0, duration: .35, ease: "back.out(2.4)" }', t0 + .05);
};
const note = (s, top, t0, t1) => { if (!s.note) return; const x = st(`<div class="chip y">${md(s.note)}</div>`, top, t0 + 2 * BEAT, t1); ft(`${x} .chip`, '{ scale: 0 }', '{ scale: 1, duration: .3, ease: "back.out(2.5)" }', t0 + 2 * BEAT); };

/* ---------- cảnh ---------- */
EP.scenes.forEach((s, i) => {
  const { t0, t1 } = s;
  if (s.type === 'hook') {
    const bg = layer(`<img src="${asset(s.bg)}" alt="">`, t0, t1, 'full dim');
    ft(bg, '{ scale: 1.25 }', `{ scale: 1.08, duration: ${r2(t1 - t0)}, ease: "sine.out", immediateRender: false }`, t0);
    const ids = s.lines.map(() => uid('hl'));
    st(`<div class="hks">${s.lines.map((l, k) => `<div class="hk" id="${ids[k]}">${md(l)}</div>`).join('')}</div>`, 600, t0, t1);
    s.lines.forEach((l, k) => {
      ft(`#${ids[k]}`, '{ scale: 2.2, opacity: 0, filter: "blur(14px)" }', '{ scale: 1, opacity: 1, filter: "blur(0px)", duration: .3, ease: "expo.out", immediateRender: false }', t0 + k * 2 * BEAT);
      if (k) drop(t0 + k * 2 * BEAT, .6);
    });
  } else if (s.type === 'compare') {
    layer('', t0, t1, 'bgDark');
    const x = st(`<div class="ttl">${md(s.title)}</div>`, 250, t0, t1);
    ft(`${x} .ttl`, '{ y: -40, opacity: 0 }', '{ y: 0, opacity: 1, duration: .3, ease: "expo.out" }', t0);
    const b = st(`<div class="cmp bad"><div class="h">✗ Từ lẻ</div><div class="z" lang="zh-CN">${esc(s.bad.z)}</div><div class="p">${esc(s.bad.p)} · ${esc(s.bad.v)}</div></div>`, 520, t0 + BEAT, t1);
    ft(`${b} .cmp`, '{ x: -260, opacity: 0 }', '{ x: 0, opacity: 1, duration: .3, ease: "expo.out" }', t0 + BEAT);
    to(`${b} .cmp`, '{ opacity: .45, scale: .92, duration: .25 }', t0 + 4 * BEAT);
    const g = st(`<div class="cmp good"><div class="h">✓ Cả câu · dùng ngay ở quầy lễ tân</div><div class="z" lang="zh-CN">${esc(s.good.z)}</div><div class="p">${esc(s.good.p)}</div><div class="v">${esc(s.good.v)}</div></div>`, 830, t0 + 4 * BEAT, t1);
    ft(`${g} .cmp`, '{ x: 260, opacity: 0 }', '{ x: 0, opacity: 1, duration: .32, ease: "expo.out" }', t0 + 4 * BEAT);
    flash(t0 + 4 * BEAT, .25);
  } else if (s.type === 'statement') {
    layer('', t0, t1, 'bgDark');
    s.lines.forEach((l, k) => {
      const x = st(`<div class="stm">${md(l)}</div>`, 600 + k * 170, t0 + k * 2 * BEAT, t1);
      ft(`${x} .stm`, '{ y: 80, opacity: 0 }', '{ y: 0, opacity: 1, duration: .28, ease: "back.out(1.8)" }', t0 + k * 2 * BEAT);
    });
  } else if (s.type === 'reveal') {
    const v = layer(vid(s.media, t0, t1), t0, t1, 'full');
    ft(v, '{ scale: 1.2 }', `{ scale: 1.0, duration: ${r2(t1 - t0)}, ease: "sine.out", immediateRender: false }`, t0);
    layer('', t0, t1, 'shade');
    const x = st(`<div class="rv"><b>${esc(s.title)}</b><span>${md(s.sub)}</span></div>`, 640, t0, t1);
    ft(`${x} b`, '{ scale: 2.4, opacity: 0, filter: "blur(16px)" }', '{ scale: 1, opacity: 1, filter: "blur(0px)", duration: .4, ease: "expo.out" }', t0);
    ft(`${x} span`, '{ y: 40, opacity: 0 }', '{ y: 0, opacity: 1, duration: .3 }', t0 + 2 * BEAT);
  } else if (s.type === 'phone') {
    layer('', t0, t1, 'bgGame');
    head(s, t0, t1);
    const w = 470, id = uid('pn');
    const list = Array.isArray(s.media) ? s.media : [s.media];
    const seg = (t1 - t0) / list.length;
    const inner = list.map((m, k) => {
      const a = t0 + k * seg, b2 = t0 + (k + 1) * seg;
      return /\.mp4$/.test(m) ? `<div class="pm clip" data-start="${r2(a)}" data-duration="${r2(b2 - a)}">${vid(m, a, b2, s.ms)}</div>` : `<div class="pm clip" data-start="${r2(a)}" data-duration="${r2(b2 - a)}"><img src="${asset(m)}" alt=""></div>`;
    }).join('');
    H.push(`<div class="pn clip" id="${id}" data-start="${r2(t0)}" data-duration="${r2(t1 - t0)}" style="left:${540 - w / 2}px;top:455px;width:${w}px"><div class="scr"><div class="z" id="${id}z">${inner}</div></div></div>`);
    ft(`#${id}`, '{ y: 300, opacity: 0, rotation: 6, scale: .9 }', '{ y: 0, opacity: 1, rotation: 0, scale: 1, duration: .4, ease: "back.out(1.4)", immediateRender: false }', t0);
    if (s.zoom) { set(`#${id}z`, `{ scale: ${s.zoom[0][0]}, transformOrigin: "${s.zoom[0][1]}% ${s.zoom[0][2]}%" }`, t0); to(`#${id}z`, `{ scale: ${s.zoom[1][0]}, transformOrigin: "${s.zoom[1][1]}% ${s.zoom[1][2]}%", duration: ${r2(t1 - t0)}, ease: "sine.inOut" }`, t0); }
    if (s.pan) { set(`#${id}z`, '{ scale: 1.08, transformOrigin: "50% 10%" }', t0); to(`#${id}z`, `{ scale: 1.12, transformOrigin: "50% 70%", duration: ${r2(t1 - t0)}, ease: "sine.inOut" }`, t0); }
    note(s, 1405, t0, t1);
  } else if (s.type === 'full') {
    const v = layer(vid(s.media, t0, t1, s.ms), t0, t1, 'xiao');
    ft(v, '{ scale: 1.1, transformOrigin: "50% 45%" }', `{ scale: 1.0, duration: ${r2(t1 - t0)}, ease: "sine.out", immediateRender: false }`, t0);
    head(s, t0, t1);
    note(s, 1370, t0, t1);
  } else if (s.type === 'offer') {
    layer('', t0, t1, 'bgDark');
    const a = st(`<div class="of a"><small>${esc(s.a.h)}</small><b>${esc(s.a.b)}</b><span>${esc(s.a.s)}</span></div>`, 300, t0, t1);
    ft(`${a} .of`, '{ x: -300, opacity: 0, rotation: -6 }', '{ x: 0, opacity: 1, rotation: -2, duration: .35, ease: "back.out(1.6)" }', t0);
    const b = st(`<div class="of b"><small>${esc(s.b.h)}</small><b>${esc(s.b.b)}</b><b>${esc(s.b.b2)}</b><span>${esc(s.b.s)}</span></div>`, 700, t0 + 2 * BEAT, t1);
    ft(`${b} .of`, '{ x: 300, opacity: 0, rotation: 6 }', '{ x: 0, opacity: 1, rotation: 2, duration: .35, ease: "back.out(1.6)" }', t0 + 2 * BEAT);
    const l = st(`<div class="stm sm">${md(s.line)}</div>`, 1270, t0 + 4 * BEAT, t1);
    ft(`${l} .stm`, '{ opacity: 0, y: 30 }', '{ opacity: 1, y: 0, duration: .3 }', t0 + 4 * BEAT);
  } else if (s.type === 'end') {
    layer('', t0, t1, 'endbg');
    const e1 = st(`<div class="end1"><span>CHƠI THỬ</span><b>GAME 3D</b></div>`, 232, t0 + .05, t1);
    ft(`${e1} b`, '{ scale: 1.8, opacity: 0, filter: "blur(12px)" }', '{ scale: 1, opacity: 1, filter: "blur(0px)", duration: .4, ease: "expo.out" }', t0 + .1);
    const ph = st(`<div class="phone"><img src="poster.jpg" alt=""><i></i></div>`, 520, t0 + .2, t1);
    ft(`${ph} .phone`, '{ y: 500, rotation: 12, opacity: 0 }', '{ y: 0, rotation: -4, opacity: 1, duration: .5, ease: "back.out(1.4)" }', t0 + .2);
    ft(`${ph} .phone i`, '{ x: -420 }', '{ x: 520, duration: .8, ease: "sine.inOut", immediateRender: false }', t0 + .9);
    const url = st(`<div class="url">baokhua.com</div>`, 1060, t0 + .6, t1);
    ft(url, '{ opacity: 0, y: 30, letterSpacing: "0.2em" }', '{ opacity: 1, y: 0, letterSpacing: "-0.02em", duration: .45, ease: "expo.out" }', t0 + .6);
    const pill = st(`<div class="pill">▶ Chơi ngay trên web</div>`, 1210, t0 + 1.0, t1);
    ft(pill, '{ opacity: 0, scale: .7 }', '{ opacity: 1, scale: 1, duration: .4, ease: "back.out(2.2)" }', t0 + 1.0);
    if (s.chip) { const c = st(`<div class="chip">${md(s.chip)}</div>`, 1340, t0 + 1.4, t1); ft(`${c} .chip`, '{ opacity: 0, y: 30 }', '{ opacity: 1, y: 0, duration: .3 }', t0 + 1.4); }
    st(`<div class="brand">Bảo Khựa <b lang="zh-CN">阿宝</b> Ā Bǎo · Tiếng Trung để đi làm</div>`, 1440, t0 + 1.8, t1);
  }
  if (i && s.type !== 'compare' && s.type !== 'statement') flash(t0, .15);
});
// nhịp hình: drop ở đầu phần 3 và phần 5; đập theo phách từ phần 3
const A3 = actStart(3), A5 = actStart(5);
drop(A3, 1); drop(A5, .8);
pulse(A3, DUR - BAR);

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
.lay.dim img{filter:blur(10px) brightness(.45) saturate(1.2)}
.lay.xiao{background:linear-gradient(180deg,#4a3285 0%,#6c459b 17%,#b96cad 41%,#fd94ac 65%,#fea4a9 73%,#5b468d 95%)}
.lay.xiao video{position:absolute;left:65px;top:-150px;width:950px;height:auto;display:block}
.bgDark{background:radial-gradient(70% 45% at 50% 40%,#1b2a44 0%,#0c1220 60%,#06080d 100%)}
.bgDark::after{content:"";position:absolute;inset:0;background-image:radial-gradient(rgba(252,224,41,.10) 2.5px,transparent 3px);background-size:34px 34px}
.bgGame{background:radial-gradient(60% 40% at 50% 45%,rgba(54,194,180,.35),rgba(54,194,180,0) 70%),linear-gradient(170deg,#0f3a52 0%,#0a1a2c 60%,#06090f 100%)}
.shade{background:linear-gradient(180deg,rgba(0,0,0,.35) 0%,rgba(0,0,0,.55) 45%,rgba(0,0,0,.35) 100%)}
.endbg{background:radial-gradient(60% 40% at 50% 42%,rgba(252,224,41,.22),rgba(252,224,41,0) 70%),radial-gradient(rgba(252,224,41,.12) 3px,transparent 3.6px) 0 0/34px 34px,linear-gradient(170deg,#0e2a44 0%,#0a1626 55%,#06090f 100%)}
.st{position:absolute;left:0;right:0;display:flex;justify-content:center;pointer-events:none;padding:0 50px}
.st .in{transform-origin:50% 50%}
mark{background:${Y};color:${K};padding:0 .12em;border-radius:6px;box-decoration-break:clone;-webkit-box-decoration-break:clone}
.hks{display:flex;flex-direction:column;align-items:center;gap:30px}
.hk{font:900 86px/1.1 ${FV};color:#fff;text-align:center;text-shadow:0 8px 40px rgba(0,0,0,.7);letter-spacing:-.02em;text-wrap:balance;opacity:0}
.ttl{font:900 64px/1.15 ${FV};color:#fff;text-align:center;text-wrap:balance}
.stm{font:900 92px/1.1 ${FV};color:#fff;text-align:center;letter-spacing:-.02em}
.stm.sm{font-size:52px}
.cmp{width:960px;padding:26px 34px 30px;border-radius:30px;text-align:center;box-shadow:0 26px 70px rgba(0,0,0,.5)}
.cmp .h{font:900 36px ${FV};margin-bottom:8px}
.cmp .z{font-size:100px;line-height:1.15}
.cmp .p{font:800 40px ${FV};margin-top:6px}
.cmp .v{font:800 42px ${FV};margin-top:6px}
.cmp.bad{background:rgba(255,90,78,.14);border:3px solid ${RED};color:#fff}
.cmp.bad .h{color:${RED}}
.cmp.good{background:#fffdf4;border:6px solid ${Y};color:${K}}
.cmp.good .z{font-size:78px}
.cmp.good .p{color:#c2410c}
.cmp.good .h{color:#15803d}
.rv{display:flex;flex-direction:column;align-items:center;gap:26px;text-align:center}
.rv b{font:900 150px/1 ${FV};letter-spacing:-.03em;color:#fff;padding-bottom:18px;background:linear-gradient(${Y},${Y}) 0 100%/100% 14px no-repeat;text-shadow:0 10px 50px rgba(0,0,0,.6)}
.rv span{font:900 54px/1.2 ${FV};color:#fff;text-shadow:0 6px 30px rgba(0,0,0,.8);text-wrap:balance}
.hd{display:flex;align-items:center;gap:22px;max-width:980px;padding:16px 28px 18px;border-radius:26px;background:rgba(6,9,16,.82);box-shadow:0 16px 40px rgba(0,0,0,.45)}
.hd .n{flex:0 0 auto;width:96px;height:96px;border-radius:50%;background:${Y};color:${K};font:900 64px/96px ${FV};text-align:center}
.hd .ht{font:900 56px/1.12 ${FV};color:#fff;text-wrap:balance}
.pn{position:absolute;border-radius:56px;border:13px solid #0d0d0f;background:#000;box-shadow:0 0 0 3px rgba(255,255,255,.3),0 50px 100px rgba(0,0,0,.75);overflow:hidden}
.pn .scr{position:relative;width:100%;aspect-ratio:390/844;overflow:hidden;border-radius:44px}
.pn .z{position:absolute;inset:0}
.pn .pm{position:absolute;inset:0}
.pn img,.pn video{width:100%;height:100%;object-fit:cover;object-position:50% 0%;display:block}
.chip{display:inline-flex;align-items:center;padding:16px 30px;border-radius:999px;font:900 44px ${FV};white-space:nowrap;background:rgba(6,9,16,.78);color:#fff;border:3px solid rgba(255,255,255,.4)}
.chip.y{background:${Y};color:${K};border:5px solid ${K};box-shadow:0 10px 0 ${K}}
.of{display:flex;flex-direction:column;align-items:center;gap:6px;width:860px;padding:30px 30px 34px;border-radius:34px;text-align:center;box-shadow:0 30px 80px rgba(0,0,0,.55)}
.of small{font:900 40px ${FV};letter-spacing:.14em}
.of b{font:900 80px/1.1 ${FV};letter-spacing:-.02em}
.of span{font:800 40px ${FV};margin-top:6px}
.of.a{background:#fffdf4;color:${K};border:6px solid #36C2B4}
.of.a small{color:#0f766e}
.of.b{background:${Y};color:${K};border:6px solid ${K}}
.end1{display:flex;flex-direction:column;align-items:center}
.end1 span{font:800 46px ${FV};letter-spacing:.32em;color:#fff;margin-right:-.32em}
.end1 b{font:900 172px/.95 ${FV};letter-spacing:-.045em;color:${Y};text-shadow:0 10px 50px rgba(252,224,41,.35)}
.phone{position:relative;width:250px;height:496px;border-radius:40px;border:10px solid #0d0d0f;overflow:hidden;background:#000;box-shadow:0 0 0 3px rgba(255,255,255,.28),0 40px 90px rgba(0,0,0,.85)}
.phone img{width:100%;height:100%;object-fit:cover;display:block}
.phone i{position:absolute;top:-10%;left:0;width:130px;height:120%;background:linear-gradient(100deg,rgba(255,255,255,0),rgba(255,255,255,.42),rgba(255,255,255,0));transform:skewX(-14deg)}
.url{font:900 120px/1 ${FV};letter-spacing:-.02em;color:#fff;padding-bottom:16px;background:linear-gradient(${Y},${Y}) 0 100%/100% 12px no-repeat}
.pill{display:inline-block;white-space:nowrap;font:900 44px ${FV};color:${K};background:${Y};padding:18px 40px;border-radius:999px;border:6px solid ${K};box-shadow:0 10px 0 ${K}}
.brand{font:700 30px ${FV};color:rgba(255,255,255,.82);white-space:nowrap}
.brand b{color:${Y}}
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
  <div id="vig"></div>
  <div id="flash"></div>
  <audio id="music" src="music.wav" data-start="0" data-duration="${DUR}" data-volume="1"></audio>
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
// nhạc thương hiệu theo mốc phần; lời đọc gợi ý (nếu Bảo muốn lồng tiếng) có mốc giây
const acts = [1, 2, 3, 4, 5].map(a => ({ act: a, t: a === 1 ? 0 : actStart(a) }));
const lines = EP.scenes.map((s, i) => ({ id: `S${i + 1}`, act: s.act, t0: r2(s.t0 + BEAT * .5), t1: r2(s.t1 - BEAT * .5) }));
fs.writeFileSync(path.join(OUTDIR, 'markers.json'), JSON.stringify({ bpm: BPM, dur: DUR, acts, lines, hits: [], drop2: actStart(4) }, null, 1));
execFileSync('python3', [path.join(V, 'story/music_dr.py'), path.join(OUTDIR, 'markers.json'), path.join(OUTDIR, 'music.wav')], { stdio: 'inherit' });
const mmss = t => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;
fs.writeFileSync(path.join(OUTDIR, 'loi_doc.md'), [`# ${EP.name} – lời đọc gợi ý (không bắt buộc: video đã đủ chữ)`, '', '| Cảnh | Từ | Đến | Đọc |', '|---|---|---|---|',
  ...EP.scenes.map((s, i) => `| ${i + 1} | ${mmss(s.t0)} | ${mmss(s.t1)} | ${s.vo || ''} |`), ''].join('\n'));
console.log('Đã sinh', OUTDIR, 'dài', DUR, 's ·', EP.scenes.length, 'cảnh');
