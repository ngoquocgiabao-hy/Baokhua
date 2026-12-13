/* Hán Sở tranh hùng · giao diện và nối các phần: sa bàn 3D (map3d), luật chơi (game), đấu tướng (duel), âm thanh (audio) */
import { buildWorld, newState, Game, TYPES, TYPE_VI, TYPE_ZH, COST, FOODC, BUILD, TERR, fmtT, OFFICER_LORDS, ERA_NEED } from './game.js';
import { createMap } from './map3d.js';
import { CX, CZ } from './geo.js';
import { PROVS, FACTIONS, GENS, CY, CARDS, ITEMS, SLOTS, FAMILIES, DUEL_SKILLS, CMD_SKILLS, POEM, BOOT_STEPS, TECHS, TECH_BRANCH, ERA_VI, RANKS, GEN_RANKS, REGIONS, TRAITS, CN_COUNT } from './data.js';
import { createDuel } from './duel.js';
import { createAudio } from './audio.js';

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const zhw = s => esc(s).replace(/[㐀-鿿豈-﫿]+[㐀-鿿豈-﫿，。]*/g, m => `<span lang="zh-CN">${m}</span>`);
const zl = (z, py, mean) => `<span class="zh" lang="zh-CN">${esc(z)}</span> <span class="py">${esc(py)}</span>${mean ? ` <span class="mn">· ${esc(mean)}</span>` : ''}`;
const num = n => Math.round(n).toLocaleString('vi-VN');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* bộ nhớ đầy hoặc bị chặn */ } } };
const SAVE = 'bk_hanso_v2';
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

let W, map, g, S, duel, audio, busy = false, selA = null, selP = null, cardMode = null, speed = store.get('bk_hanso_speed', 'thuong');
const ui = {};
window.__hanso = { ui, get duel() { return duel; }, get map() { return map; } };

/* ---------- khởi động ---------- */
const bootStep = (i, msg) => { const b = BOOT_STEPS[Math.min(i, BOOT_STEPS.length - 1)]; $('#bootStep').innerHTML = `${zl(b.zh, b.py, b.vi)} <br><small class="sub">${esc(msg || 'Đang dựng sa bàn…')}</small>`; $('#bootBar i').style.width = Math.round((i + 1) / BOOT_STEPS.length * 100) + '%'; return new Promise(r => setTimeout(r, 0)); };
async function boot() {
  try {
    await bootStep(0, 'Mở sa bàn châu Á: 126 thành, 49 nước…');
    W = buildWorld();
    await bootStep(1, 'Đắp núi, khơi sông…');
    const chars = [...new Set(FACTIONS.map(f => f.ch).concat(GENS.map(x => [...x.zh][0])))];
    map = await createMap({ canvas: $('#gl'), labels: $('#labels'), world: W, chars, geo: GEO, base: 'v/', step: k => bootStep(2 + k, ['Nạp địa hình…', 'Tô màu lãnh thổ…', 'Dựng khung sa bàn…', 'Đặt thành trì…'][k]) });
    map.onTap(onTap);
    duel = createDuel({ renderer: map.renderer, root: $('#duel'), onStart: () => map.pause(), onEnd: () => map.resume(), sfx: k => audio?.sfx(k) });
    audio = createAudio();
    /* sa bàn ban đầu theo năm 206 TCN */
    const S0 = newState(W, { seed: 1 }); const g0 = new Game(W, S0); syncWith(g0, S0);
    await map.focus({ x: 0, z: 20 }, 300, 1); map.orbit(true); map.showLabels(false);
    $('#boot').classList.add('done'); window.__hansoReady = true; ui.ready = true;
    showTitle();
  } catch (e) { console.error(e); window.__bootErr('Không dựng được sa bàn: ' + (e && e.message || e) + '. Máy cần hỗ trợ WebGL.'); }
}

/* ---------- màn đầu: chọn nhân vật / gia thế ---------- */
let diff = store.get('bk_hanso_diff', 1);
function showTitle() {
  const T = $('#title'), save = store.get(SAVE, null) || window.claude?.hot?.data?.save || null;
  const so = FACTIONS[0], han = FACTIONS[1];
  T.classList.add('on'); ['#hud', '#dock', '#endBtn', '#tools'].forEach(s => { $(s).hidden = true; });
  $('#menu').innerHTML = `
    ${save && save.v === 2 && !save.over ? `<button class="mcard" data-go="cont"><div class="seal" style="--c:${esc(colorOf(save.player, save))}" lang="zh-CN">${esc(chOf(save.player, save))}</div><div><b>Chơi tiếp</b><small>${esc(saveLabel(save))}</small></div></button>` : ''}
    <button class="mcard hero" data-go="so"><div class="seal" style="--c:${so.col}" lang="zh-CN">楚</div><div><b>Hạng Vũ · Tây Sở Bá Vương</b><small>${zl('西楚霸王', 'Xī Chǔ Bàwáng')} · gia thế Võ tướng · ngựa Ô Truy, đi 2 bước mỗi tháng</small></div></button>
    <button class="mcard" data-go="han"><div class="seal" style="--c:${han.col}" lang="zh-CN">汉</div><div><b>Lưu Bang · Hán vương</b><small>${zl('汉王', 'Hàn wáng')} · áo vải đất Bái, bị dồn vào Hán Trung</small></div></button>
    <button class="mcard" data-go="officer"><div class="seal" style="--c:#4a6a3a" lang="zh-CN">辅</div><div><b>Phò tá · làm quan, làm tướng</b><small>${zl('辅佐', 'fǔzuǒ', 'giúp chúa')} · theo một vị chúa, lập công, thăng quan, được phong vương</small></div></button>
    <button class="mcard" data-go="custom"><div class="seal" style="--c:#7a6a55" lang="zh-CN">宝</div><div><b>Hào kiệt tự lập</b><small>Chọn gia thế: Thương nhân, Nho gia hoặc Võ tướng – tự gây dựng cơ đồ</small></div></button>
    <button class="mcard" data-go="other"><div class="seal" style="--c:#2a78c0" lang="zh-CN">王</div><div><b>Nước khác ở châu Á</b><small>18 chư hầu Trung Nguyên, Hung Nô, Âu Lạc, Nam Việt, Triều Tiên, Đông Doanh, Thân Độc…</small></div></button>
    <div class="seg" id="diffSeg">${['Dễ', 'Thường', 'Khó'].map((t, i) => `<button data-d="${i}" class="${i === diff ? 'on' : ''}">${t}</button>`).join('')}</div>`;
  $('#title').addEventListener('pointerdown', () => { audio.wake(); if (!g) audio.music(true, 'title'); }, { once: true });
  $('#menu').onclick = async e => {
    const d = e.target.closest('[data-d]'); if (d) { diff = +d.dataset.d; store.set('bk_hanso_diff', diff); $('#diffSeg').querySelectorAll('button').forEach(b => b.classList.toggle('on', +b.dataset.d === diff)); return; }
    const b = e.target.closest('[data-go]'); if (!b) return; audio.wake(); audio.sfx('ui');
    const k = b.dataset.go;
    if (k === 'cont') return start({ load: save });
    if (k === 'custom') return pickFamily();
    if (k === 'officer') return pickOfficer();
    if (k === 'other') return pickFaction();
    start({ faction: k });
  };
}
function pickFamily() {
  let fam = 'vo';
  const draw = () => {
    $('#menu').innerHTML = `<h3 style="text-align:center;margin:0">Chọn gia thế · ${zl('家世', 'jiāshì', 'dòng dõi')}</h3>
    <div class="fams">${['thuong', 'nho', 'vo'].map(k => { const F = FAMILIES[k]; return `<button class="fam ${k === fam ? 'on' : ''}" data-f="${k}"><div class="fz" style="color:${F.col}" lang="zh-CN">${F.zh}</div><b>${F.vi}</b> <span class="py">${F.py}</span><ul>${F.pros.map(x => `<li>${esc(x)}</li>`).join('')}${F.cons.map(x => `<li style="color:#e8a89a">${esc(x)}</li>`).join('')}</ul></button>`; }).join('')}</div>
    <div class="note">${zhw(FAMILIES[fam].uniq)}</div>
    <div class="note">Nơi dấy nghĩa: <b>${esc(PROVS[W.idx[{ thuong: 'dinhdao', nho: 'khucphu', vo: 'uyen' }[fam]]].vi)}</b> – ${esc({ thuong: 'chợ lớn nhất thiên hạ', nho: 'quê Khổng Tử, đất Lỗ', vo: 'đất luyện sắt Nam Dương, cùng hào kiệt Vương Lăng' }[fam])}.</div>
    <label class="sub" for="heroName">Tên nhân vật</label><input type="text" id="heroName" maxlength="18" value="A Bảo" autocomplete="off">
    <div class="row"><button class="btn w" data-b="back">Quay lại</button><button class="btn pri w" data-b="go">Dấy nghĩa</button></div>`;
  };
  draw();
  $('#menu').onclick = e => { const f = e.target.closest('[data-f]'); if (f) { const nm = $('#heroName')?.value; fam = f.dataset.f; draw(); if (nm) $('#heroName').value = nm; return; }
    const b = e.target.closest('[data-b]'); if (!b) return; if (b.dataset.b === 'back') return showTitle(); start({ mode: 'custom', family: fam, name: ($('#heroName').value || 'A Bảo').trim() || 'A Bảo' }); };
}
function pickFaction() {
  const one = f => { const r = GENS.find(x => x.id === f.ruler); const n = PROVS.filter(p => p.o === f.id).length, tr = f.trait ? TRAITS[f.trait] : null;
    return `<button class="item" data-f="${f.id}"><div class="seal" style="--c:${f.col}" lang="zh-CN">${f.ch}</div><div class="mid"><b>${esc(f.vi)} · ${esc(r.vi)}</b><span class="sub">${zl(f.zh, f.py)} · ${n} thành · ${esc(FAMILIES[r.fam].vi)}${tr ? ` · ${esc(tr.vi)}` : ''}</span></div></button>`; };
  $('#menu').innerHTML = Object.entries(REGIONS).map(([rg, vi]) => { const L = FACTIONS.filter(f => !f.neutral && f.rg === rg && f.id !== 'so' && f.id !== 'han'); return L.length ? `<div class="rgh">${esc(vi)}</div><div class="list">${L.map(one).join('')}</div>` : ''; }).join('') +
    `<div class="row"><button class="btn w" data-b="back">Quay lại</button></div>`;
  $('#menu').onclick = e => { const f = e.target.closest('[data-f]'); if (f) return start({ faction: f.dataset.f }); if (e.target.closest('[data-b]')) showTitle(); };
}
function pickOfficer() {
  let fam = 'vo', lord = 'han';
  const draw = () => {
    $('#menu').innerHTML = `<h3 style="text-align:center;margin:0">Phò tá · ${zl('辅佐', 'fǔzuǒ', 'giúp chúa')}</h3>
    <div class="sub" style="text-align:center">Bắt đầu là quan nhỏ cầm vài nghìn bộ khúc. Làm theo quân lệnh, đánh thành, dâng sáng kiến để lập công – đủ công thì thăng quan, cao nhất được phong vương.</div>
    <div class="fams">${['thuong', 'nho', 'vo'].map(k => { const F = FAMILIES[k], R = RANKS[k]; return `<button class="fam ${k === fam ? 'on' : ''}" data-f="${k}"><div class="fz" style="color:${F.col}" lang="zh-CN">${F.zh}</div><b>${F.vi}</b> <span class="py">${F.py}</span><ul><li>${esc(R[0].vi)} → ${esc(R[3].vi)} → ${esc(R[5].vi)}</li><li>${esc({ vo: 'Quân lệnh: đánh thành, luyện quân', nho: 'Quân lệnh: dâng sáng kiến, đánh thành', thuong: 'Quân lệnh: nộp vàng, đánh thành' }[k])}</li></ul></button>`; }).join('')}</div>
    <h3>Theo phò</h3><div class="list">${OFFICER_LORDS.map(id => { const f = FACTIONS.find(x => x.id === id), r = GENS.find(x => x.id === f.ruler); return `<button class="item ${id === lord ? 'on' : ''}" data-l="${id}" style="${id === lord ? 'border-color:var(--gold);background:#2b1f17' : ''}"><div class="seal" style="--c:${f.col}" lang="zh-CN">${f.ch}</div><div class="mid"><b>${esc(r.vi)} · ${esc(f.title)}</b><span class="sub">${esc(f.vi)} · ${zl(f.zh, f.py)} · ${PROVS.filter(p => p.o === id).length} thành</span></div></button>`; }).join('')}</div>
    <label class="sub" for="heroName">Tên nhân vật</label><input type="text" id="heroName" maxlength="18" value="A Bảo" autocomplete="off">
    <div class="row"><button class="btn w" data-b="back">Quay lại</button><button class="btn pri w" data-b="go">Xin theo phò</button></div>`;
  };
  draw();
  $('#menu').onclick = e => { const nm = $('#heroName')?.value; const f = e.target.closest('[data-f]'), l = e.target.closest('[data-l]');
    if (f || l) { if (f) fam = f.dataset.f; if (l) lord = l.dataset.l; draw(); if (nm) $('#heroName').value = nm; return; }
    const b = e.target.closest('[data-b]'); if (!b) return; if (b.dataset.b === 'back') return showTitle(); start({ mode: 'officer', family: fam, lord, name: ($('#heroName').value || 'A Bảo').trim() || 'A Bảo' }); };
}
function saveLabel(s) { const m0 = 4 + s.turn - 1, y = 206 - Math.floor((m0 - 1) / 12), m = ((m0 - 1) % 12) + 1; const n = s.P.filter(p => p.o === s.player).length; return `${facName(s.player, s)} · tháng ${m} năm ${y} TCN · ${n} thành`; }
const facName = (id, s) => id === 'ta' && s?.custom ? s.custom.fac.vi : FACTIONS.find(f => f.id === id)?.vi || id;
const colorOf = (id, s) => id === 'ta' ? (s?.custom?.fac.col || '#f4efe2') : FACTIONS.find(f => f.id === id)?.col || '#888';
const chOf = (id, s) => id === 'ta' ? '宝' : FACTIONS.find(f => f.id === id)?.ch || '?';

/* ---------- bắt đầu ván ---------- */
async function start(opt) {
  $('#title').classList.remove('on'); map.orbit(false); map.showLabels(true);
  if (opt.load) { S = opt.load; } else { S = newState(W, { ...opt, diff, seed: (Date.now() & 0xfffffff) }); }
  $('#ribbon').hidden = false;
  g = new Game(W, S, io);
  window.__hanso.g = g; window.__hanso.S = S;
  ['#hud', '#dock', '#endBtn', '#tools'].forEach(s => { $(s).hidden = false; });
  window.claude?.hot?.snapshot?.(() => ({ save: S }));
  sync(true);
  const c = g.armyOfGen(S.hero.gid) ? g.armyOfGen(S.hero.gid).p : g.capital(g.officer() ? S.off.lord : S.player);
  await map.focus(c, innerWidth < innerHeight ? 105 : 80, RM ? 1 : 1600);
  audio.music(true, 'map');
  if (!opt.load) { for (const a of S.A) a.mv = g.moves(a); await g.runEvents(); sync(); save(); }
  if (!store.get('bk_hanso_coach', 0)) coach();
  if (S.over) showEnd();
}
function save() { if (!S) return; store.set(SAVE, S); }

/* ---------- đồng bộ sa bàn + thanh trên ---------- */
let lastOwners = '';
function syncWith(G2, S2) {
  const cols = {}; for (const f of Object.keys(S2.F)) cols[f] = G2.fac(f).col; cols.neu = FACTIONS.find(f => f.neutral).col;
  map.setColors(cols);
  const own = S2.P.map(p => p.o), key = own.join();
  if (key !== lastOwners) { lastOwners = key; map.setOwners(own); factionLabels(G2, S2); }
  map.setCities(S2.P.map((p, i) => ({ lvl: p.lvl, wall: p.wall, o: p.o, cap: p.o !== 'neu' && S2.F[p.o]?.cap === i, siege: !!p.siege, ch: G2.fac(p.o)?.ch || '豪' })));
  map.setArmies(S2.A.map(a => { const t = G2.troops(a), gn = a.gen ? G2.gd(a.gen) : null;
    return { id: a.id, p: a.p, color: G2.fac(a.o).col, ch: gn ? (a.gen === 'ta_hero' ? '宝' : [...gn.zh][0]) : G2.fac(a.o).ch, troops: t, label: fmtT(t), gen: gn ? gn.vi : '', sel: a.id === selA, mine: a.o === S2.player, siege: S2.P[a.p].o !== a.o }; }));
}
function factionLabels(G2, S2) {
  const acc = {};
  S2.P.forEach((p, i) => { if (p.o === 'neu') return; const a = W.area[i], [x, z] = W.pos[i]; const r = acc[p.o] = acc[p.o] || { x: 0, z: 0, w: 0, n: 0 }; r.x += x * a; r.z += z * a; r.w += a; r.n++; });
  map.setFactionLabels(Object.entries(acc).filter(([, r]) => r.n >= 2).map(([f, r]) => ({ vi: G2.fac(f).vi, color: G2.fac(f).col, x: r.x / r.w, z: r.z / r.w, n: r.n })));
}
function sync(full) {
  if (!g) return; syncWith(g, S); hud();
  if (selA != null && !g.army(selA)) { selA = null; map.selectArmy(null); closeSheet(); }
  if (selA != null) map.selectArmy(selA);
  if (full) { lastOwners = ''; syncWith(g, S); }
}
function hud() {
  const F = S.F[S.player], f = g.fac(S.player);
  const seal = $('#facSeal'); seal.textContent = f.ch; seal.setAttribute('lang', 'zh-CN'); seal.style.setProperty('--c', f.col);
  const tr = g.armiesOf(S.player).reduce((s, a) => s + g.troops(a), 0);
  $('#cGold span').textContent = num(F.gold); $('#cFood span').textContent = num(F.food); $('#cArmy span').textContent = innerWidth < 420 ? fmtT(tr).replace(' vạn', 'v') : fmtT(tr); $('#cPres span').textContent = Math.round(F.pres);
  $('#cFood').classList.toggle('low', F.food < 150); $('#cGold').classList.toggle('low', F.gold < 60);
  $('#dateLb').textContent = g.dateVi().s.replace(' · năm ', ' · ');
  const cb = document.querySelector('#dock [data-v=cards]'), hb = document.querySelector('#dock [data-v=hero]');
  const canTech = Object.keys(TECHS).some(id => !g.techWhy(S.player, id));
  setBadge(cb, F.cards.length + (canTech ? 1 : 0)); setBadge(hb, S.hero.sp + S.hero.pts);
  const idle = g.armiesOf(S.player).filter(a => a.mv > 0).length; $('#nextN').textContent = idle || '';
  ribbon();
}
function ribbon() {
  const O = g.officer(), F = S.F[S.player];
  if (O) { const R = RANKS[O.fam], cur = R[O.rank], nx = R[O.rank + 1], ov = g.orderView();
    $('#rbRank').innerHTML = `<span lang="zh-CN">${cur.zh}</span> ${esc(cur.vi)}${nx ? ` · công ${O.merit}/${nx.merit}` : ''}`;
    $('#rbOrder').innerHTML = ov ? `Lệnh: ${esc(ov.txt)} · còn ${Math.max(0, ov.left)} tháng` : `Chờ quân lệnh · sáng kiến ${Math.floor(F.sk)}`; $('#rbOrder').classList.toggle('hot', !!ov && ov.left <= 1);
  } else { const R = RANKS.chua[S.title] || RANKS.chua[2];
    const nar = innerWidth < 480;
    $('#rbRank').innerHTML = `<span lang="zh-CN">${R.zh}</span> ${esc(R.vi)} · ${g.cnOwned()}/${CN_COUNT}${nar ? '' : ' Trung Nguyên'}`;
    $('#rbOrder').innerHTML = nar ? `Sáng kiến ${Math.floor(F.sk)} · +${g.skRate(S.player)}` : `Sáng kiến ${Math.floor(F.sk)} (+${g.skRate(S.player)}/tháng) · ${g.techCount(S.player)} đã có`; $('#rbOrder').classList.remove('hot'); }
}
$('#ribbon').onclick = () => { if (!g || busy) return; audio.sfx('ui'); openPanel('hero', null, 'rank'); };
function setBadge(b, n) { let e = b.querySelector('.badge'); if (!n) { e && e.remove(); return; } if (!e) { e = document.createElement('span'); e.className = 'badge'; b.prepend(e); } e.textContent = n; }

/* ---------- giao tiếp với luật chơi ---------- */
const AN = () => speed === 'nhanh' || RM;
const io = {
  async event(ev, choices, mine) { audio.sfx(['promote', 'title', 'crown', 'xungde', 'cnuni'].includes(ev.id) ? 'promote' : 'gong'); return dlgEvent(ev, choices, mine); },
  async battle(setup) { return dlgBattle(setup); },
  async report(rep) { return dlgReport(rep); },
  async captive(gid) { return dlgCaptive(gid); },
  async conquer(p) { return dlgConquer(p); },
  async offer(f, kind, data) { return dlgOffer(f, kind, data); },
  async duel(o) { return runDuel(o); },
  news(s, k, p) {
    const pl = S?.player; if (!pl) return;
    const imp = /bad|dead|war|capture|siege|gen|hero|card|item|gold|diplo/.test(k);
    if (imp || busy === false) ticker(s);
    if (k === 'capture' && p >= 0) map.float(p, '⚑', S.P[p].o === pl ? 'good' : '');
  },
  anim: {
    async moves(list) { if (!list.length) return; const mine = list.some(m => g.army(m.id)?.o === S.player); if (!mine && (AN() || busy)) { map.moveArmies(list); return; } audio.sfx('march'); await map.moveArmies(list); },
    async battle(p) { const mine = S.P[p].o === S.player || g.armiesAt(p).some(a => a.o === S.player); audio.sfx(mine ? 'drum' : 'clash'); if (!mine && (AN() || busy)) { map.fxBattle(p); return; } await map.fxBattle(p); },
    async capture(p, f) { map.fxCapture(p, g.fac(f).col); if (f === S.player) audio.sfx('capture'); sync(); },
    refresh() { sync(); },
    dead(f) { if (f !== S.player) toast(`${g.fac(f).vi} đã bị diệt.`); }
  }
};

/* ---------- chạm sa bàn ---------- */
async function onTap(h) {
  if (!g || busy || $('#modal').classList.contains('on')) return;
  if (cardMode) return cardTarget(h);
  if (h.type === 'army') { const a = g.army(h.id); if (a) showArmy(a.id); return; }
  if (h.type === 'prov') {
    const a = selA != null ? g.army(selA) : null;
    if (a && a.o === S.player && a.p !== h.id) {
      const r = g.reach(a);
      if (r[h.id]) return doMove(a.id, h.id);
    }
    return showProvWithFar(h.id);
  }
  closeSheet();
}
async function doMove(id, to) {
  busy = true; map.setFlags({}); map.setPath(null);
  try { const r = await g.moveArmy(id, to); if (r && r.msg && !r.ok) toast(r.msg); }
  catch (e) { console.error(e); }
  busy = false; sync(); save();
  if (g.army(id)) showArmy(id); else closeSheet();
  if (S.over) showEnd();
}

/* ---------- tấm dưới: thành ---------- */
function openSheet(hd, bd) { $('#shHd').innerHTML = hd + '<button class="x" data-x aria-label="Đóng">×</button>'; $('#shBd').innerHTML = bd; $('#sheet').classList.add('on'); $('#sheet').scrollTop = 0; $('#shBd').scrollTop = 0; }
function closeSheet() { $('#sheet').classList.remove('on'); selA = null; selP = null; map.select(null); map.selectArmy(null); map.setFlags({}); map.setPath(null); syncWith(g, S); }
$('#sheet').addEventListener('click', e => { if (e.target.closest('[data-x]')) { closeSheet(); return; } const b = e.target.closest('[data-act]'); if (b && !b.disabled) sheetAct(b.dataset.act, b.dataset); });
function sealHtml(f, ch) { return `<div class="seal" style="--c:${esc(g.fac(f)?.col || '#888')}" lang="zh-CN">${esc(ch || g.fac(f)?.ch || '?')}</div>`; }
function showProv(p) {
  selP = p; selA = null; map.select(p); map.selectArmy(null); map.setFlags({}); map.setPath(null);
  const P = S.P[p], pr = PROVS[p], o = P.o, fo = g.fac(o), mine = o === S.player, cap = o !== 'neu' && S.F[o]?.cap === p;
  const k = (.55 + P.loy / 220) * (P.siege ? .3 : 1), gold = (P.lvl * 9 + (P.b.market ? P.lvl * 6 : 0) + (pr.spec === 'market' ? 25 : 0) + (pr.spec === 'salt' ? 15 : 0)) * k, food = (P.lvl * 10 + (P.b.farm ? P.lvl * 7 : 0) + (pr.spec === 'granary' ? 45 : 0)) * k;
  const here = g.armiesAt(p), idle = g.gensOf(S.player).filter(x => S.Gn[x].at === p && !g.armyOfGen(x));
  const SPEC = { pass: 'Cửa ải hiểm', horse: 'Đất nuôi ngựa (chiêu được kỵ binh)', granary: 'Kho lương lớn', market: 'Chợ lớn', salt: 'Hồ muối', school: 'Đất Nho học', jiangdong: 'Đất Giang Đông' };
  let bd = `<div class="stats"><div class="st"><small>Cấp thành</small><b>${P.lvl}</b></div><div class="st"><small>Tường</small><b>${P.wall}</b></div><div class="st"><small>Thủ binh</small><b>${fmtT(P.gar)}</b></div><div class="st"><small>Dân tâm</small><b>${Math.round(P.loy)}</b><div class="bar"><i style="width:${P.loy}%;background:${P.loy < 25 ? '#e0533f' : P.loy < 50 ? '#d9b45c' : '#4fa38a'}"></i></div></div></div>
    <div class="sub">${TERR[W.terr[p]].vi}${pr.spec ? ' · ' + SPEC[pr.spec] : ''}${mine ? ` · Thu mỗi tháng ≈ ${num(gold)} vàng, ${num(food)} lương` : ''}${P.siege ? ` · <b style="color:#ff9a7a">Đang bị ${esc(g.fac(P.siege.f).vi)} vây (${P.siege.t} tháng)</b>` : ''}</div>
    ${pr.note ? `<div class="note">${zhw(pr.note)}</div>` : ''}`;
  if (here.length) bd += `<h3>Quân trong thành</h3><div class="chips">${here.map(a => `<button class="ach" data-act="army" data-id="${a.id}">${sealHtml(a.o, a.gen ? (a.gen === 'ta_hero' ? '宝' : [...g.gd(a.gen).zh][0]) : null)}${esc(a.gen ? g.gd(a.gen).vi : 'Đạo quân')} · ${fmtT(g.troops(a))}</button>`).join('')}</div>`;
  if (mine && idle.length) bd += `<h3>Tướng đang ở đây</h3><div class="chips">${idle.map(x => { const d = g.gd(x), s = S.Gn[x]; return `<button class="ach" data-act="gen" data-id="${x}">${esc(d.vi)} <span class="sub">${s.role === 'adv' ? 'mưu sĩ' : 'Thống ' + g.stat(x).tong}${s.wound ? ' · bị thương' : ''}</span></button>`; }).join('')}</div>`;
  if (mine) {
    const left = g.recCap(p) - P.rec;
    bd += `<h3>Chiêu binh · còn ${left * 1000 > 0 ? fmtT(left) : 0} tháng này</h3><div class="row">${TYPES.map(t => { const why = g.canRecruit(p, t); const c = Math.round(COST[t] * 2 * (g.famOf(S.player) === 'vo' && t === 'ky' ? .9 : 1));
      return `<button class="btn w" data-act="rec" data-t="${t}" ${why || left < 2 ? 'disabled' : ''}>+2.000 ${TYPE_VI[t]} <span lang="zh-CN">${TYPE_ZH[t][0]}</span><small>${why ? esc(why) : `${c} vàng · ${FOODC[t] * 2} lương`}</small></button>`; }).join('')}</div>
      <h3>Xây dựng</h3><div class="row">${Object.entries(BUILD).map(([k, B]) => { const done = k === 'wall' ? P.wall >= 3 : P.b[k]; return `<button class="btn w" data-act="build" data-k="${k}" ${done || P.built === S.turn ? 'disabled' : ''}>${B.vi} <span lang="zh-CN">${B.zh}</span> <span class="py">${B.py}</span><small>${done ? 'đã có' : `${g.buildCost(p, k)} vàng · ${B.eff}`}</small></button>`; }).join('')}</div>`;
    if (here.filter(a => a.o === S.player).length > 1) bd += `<div class="row"><button class="btn w" data-act="merge">Gộp các đạo quân ở đây</button></div>`;
  } else if (g.officer() && g.friendly(S.player, o) && g.armiesAt(p, S.player).length) {
    const left = g.recCap(p) - P.rec, have = g.armiesOf(S.player).reduce((t, a) => t + g.troops(a), 0), cap = g.offCap();
    bd += `<h3>Chiêu mộ bộ khúc · ${fmtT(have)}/${fmtT(cap)} theo quân hàm</h3><div class="row">${TYPES.map(t => { const why = g.canRecruit(p, t); const c = Math.round(COST[t] * 2 * (g.famOf(S.player) === 'vo' && t === 'ky' ? .9 : 1));
      return `<button class="btn w" data-act="rec" data-t="${t}" ${why || left < 2 || have + 2 > cap ? 'disabled' : ''}>+2.000 ${TYPE_VI[t]} <span lang="zh-CN">${TYPE_ZH[t][0]}</span><small>${why ? esc(why) : have + 2 > cap ? 'Đã đủ quân theo quân hàm' : `${c} vàng của bạn · lương do chúa cấp`}</small></button>`; }).join('')}</div>`;
  } else if (o !== 'neu') bd += `<div class="row"><button class="btn w" data-act="diplo" data-f="${o}">Bang giao với ${esc(fo.vi)}</button></div>`;
  if (!mine) { const adj = g.armiesOf(S.player).filter(a => a.mv > 0 && g.reach(a)[p] === 'attack'); if (adj.length) bd += `<h3>Đạo quân của ta có thể đánh</h3><div class="chips">${adj.map(a => `<button class="ach" data-act="atk" data-id="${a.id}">${sealHtml(a.o)}${esc(a.gen ? g.gd(a.gen).vi : 'Đạo quân')} · ${fmtT(g.troops(a))}</button>`).join('')}</div>`; }
  const hd = `${sealHtml(o)}<div><h2>${esc(pr.vi)} ${cap ? '<span class="tag vas">kinh đô</span>' : ''}</h2><div class="sub">${zl(pr.zh, pr.py)} · ${esc(fo.vi)}${o === 'neu' ? ' (chưa theo ai)' : ''} · ${esc(REGIONS[W.rg[p]] || '')}</div></div>`;
  openSheet(hd, bd); keepVisible(p);
}
async function sheetAct(act, d) {
  if (busy) return;
  const p = selP;
  if (act === 'army') return showArmy(+d.id);
  if (act === 'rec') { const r = g.recruit(p, d.t, 2, S.player); if (r.ok) { audio.sfx('coin'); toast(`Chiêu 2.000 ${TYPE_VI[d.t].toLowerCase()} ở ${PROVS[p].vi}.`); } else toast(r.msg); sync(); save(); return showProv(p); }
  if (act === 'build') { const r = g.build(p, d.k); if (r.ok) { audio.sfx('build'); toast(`Đã xây ${BUILD[d.k].vi.toLowerCase()} ở ${PROVS[p].vi}.`); } else toast(r.msg); sync(); save(); return showProv(p); }
  if (act === 'merge') { g.merge(p, S.player); sync(); save(); return showProv(p); }
  if (act === 'diplo') return openPanel('diplo', d.f);
  if (act === 'gen') return genAssign(d.id, p);
  if (act === 'atk') { const a = g.army(+d.id); return doMove(a.id, p); }
  /* đạo quân */
  const a = selA != null ? g.army(selA) : null; if (!a) return;
  if (act === 'split') { const r = g.split(a.id); if (!r.ok) toast(r.msg); sync(); save(); return showArmy(a.id); }
  if (act === 'storm') { busy = true; await g.storm(a.id); busy = false; sync(); save(); if (g.army(a.id)) showArmy(a.id); else closeSheet(); if (S.over) showEnd(); return; }
  if (act === 'stop') { a.path = []; return showArmy(a.id); }
  if (act === 'cont') { busy = true; await g.advance(a, false); busy = false; sync(); save(); return showArmy(a.id); }
  if (act === 'swap') return genSwap(a);
  if (act === 'card') return openPanel('cards');
  if (act === 'far') { const to = +d.to, r = g.path(a.o, a.p, to); if (!r) return toast('Không có đường đi tới đó.'); a.path = r; busy = true; await g.advance(a, false); busy = false; sync(); save(); return g.army(a.id) ? showArmy(a.id) : closeSheet(); }
}
async function genAssign(gid, p) {
  const d = g.gd(gid); if (S.Gn[gid].role === 'adv') { await modal(`<h2>${esc(d.vi)} <span class="sub">${zl(d.zh, d.py)}</span></h2><div class="sub">Mưu sĩ · Trí ${g.stat(gid).tri} · Chính ${g.stat(gid).chinh} · lòng trung ${Math.round(S.Gn[gid].loyal)}</div><div class="txt">${zhw(d.bio || '')}</div><div class="sub">Mưu sĩ không cầm quân; mưu sĩ Trí từ 85 giúp có mưu kế nhanh hơn.</div><div class="row"><button class="btn pri w" data-r="1">Đóng</button></div>`); return; }
  if (S.Gn[gid].wound) return toast(`${d.vi} đang bị thương.`);
  const L = g.armiesAt(p, S.player);
  let a = L.find(x => !x.gen);
  if (!a && L.length) {   // mọi đạo quân đều có tướng: tách một nửa đạo quân lớn nhất giao cho tướng mới
    const big = L.slice().sort((x, y) => g.troops(y) - g.troops(x))[0];
    const ok = await confirmDlg(`Tách một nửa đạo quân của ${big.gen ? g.gd(big.gen).vi : 'ta'} (${fmtT(g.troops(big) / 2)}) giao cho ${d.vi}?`, 'Tách quân'); if (!ok) return;
    const r = g.split(big.id); if (!r.ok) return toast(r.msg); a = g.army(r.id); if (a.gen && a.gen !== gid) { S.Gn[a.gen].at = p; a.gen = null; }
  }
  if (!a) { const ok = await confirmDlg(`Chưa có đạo quân ở ${PROVS[p].vi}. Chiêu 2.000 bộ binh làm đạo quân mới cho ${d.vi}?`, 'Chiêu và giao quân'); if (!ok) return; const r = g.recruit(p, 'bo', 2); if (!r.ok) return toast(r.msg); a = g.army(r.army); }
  const r = g.assign(gid, a.id);
  if (!r.ok) toast(r.msg || 'Không giao được.'); else toast(`${g.gd(gid).vi} nhận ấn soái.`);
  sync(); save(); showArmy(a.id);
}
async function genSwap(a) {
  const c = g.gensOf(S.player).filter(x => S.Gn[x].role !== 'adv' && x !== a.gen && !S.Gn[x].wound && (S.Gn[x].at === a.p && !g.armyOfGen(x)));
  if (!c.length) return toast('Không có tướng rảnh ở thành này.');
  const k = await modal(`<h2>Đổi tướng cầm quân</h2><div class="list">${c.map((x, i) => { const s = g.stat(x); return `<button class="item" data-r="${i}"><div class="mid"><b>${esc(g.gd(x).vi)}</b><span class="sub">Võ ${s.wu} · Thống ${s.tong} · Trí ${s.tri}</span></div></button>`; }).join('')}</div><div class="row"><button class="btn w" data-r="-1">Thôi</button></div>`);
  if (k == null || +k < 0) return; g.assign(c[+k], a.id); sync(); save(); showArmy(a.id);
}

/* ---------- tấm dưới: đạo quân ---------- */
function showArmy(id) {
  const a = g.army(id); if (!a) return closeSheet();
  selA = id; selP = null; map.select(a.p); map.selectArmy(id);
  const mine = a.o === S.player, f = g.fac(a.o), gn = a.gen ? g.gd(a.gen) : null, s = a.gen ? g.stat(a.gen) : null, here = S.P[a.p];
  const bes = here.o !== a.o && g.atWar(a.o, here.o);
  let bd = `<div class="troops">${TYPES.map(t => `<div class="st"><small>${TYPE_VI[t]} <span lang="zh-CN">${TYPE_ZH[t][0]}</span> <span class="py">${TYPE_ZH[t][1]}</span></small><b>${fmtT(a.t[t])}</b></div>`).join('')}</div>
    <div class="stats"><div class="st"><small>Sĩ khí</small><b>${Math.round(a.mor)}</b><div class="bar"><i style="width:${a.mor}%"></i></div></div><div class="st"><small>Hành quân</small><b>${mine ? a.mv + '/' + g.moves(a) : g.moves(a)}</b></div>
    <div class="st"><small>Võ · Thống</small><b>${s ? s.wu + ' · ' + s.tong : '–'}</b></div><div class="st"><small>Ở</small><b style="font-size:14px">${esc(PROVS[a.p].vi)}</b></div></div>`;
  const tags = []; if (a.buff.phaphu) tags.push('Phá phủ trầm chu'); if (a.buff.boithuy) tags.push('Bối thủy nhất chiến'); if (a.buff.amdo) tags.push('Ám độ Trần Thương'); if (a.buff.banh && a.buff.banh >= S.turn) tags.push('Trận Bành Thành ×1,4'); if (a.buff.bietco && a.buff.bietco >= S.turn) tags.push('Bá Vương biệt Cơ ×1,5'); if (bes) tags.push('Đang vây thành');
  if (tags.length) bd += `<div>${tags.map(t => `<span class="tag war">${esc(t)}</span>`).join('')}</div>`;
  if (gn) bd += `<div class="note">${zhw(gn.bio || '')}</div>`;
  if (mine) {
    const r = g.reach(a); map.setFlags(r);
    if (a.path.length) map.setPath([a.p, ...a.path]); else map.setPath(null);
    bd += `<div class="sub" style="margin-top:6px">${a.mv > 0 ? 'Chạm ô <b style="color:#8fe39a">xanh</b> để hành quân, ô <b style="color:#ff8a70">đỏ</b> để tấn công. Thành xa hơn: chạm thành rồi chọn “Hành quân nhiều tháng”.' : 'Tháng này đạo quân đã hết lượt đi.'}</div><div class="row">`;
    if (bes) bd += `<button class="btn pri w" data-act="storm">Công thành ${esc(PROVS[a.p].vi)}<small>Tường ${here.wall}, thủ binh ${fmtT(here.gar)}</small></button>`;
    if (a.path.length) bd += `<button class="btn w" data-act="cont" ${a.mv ? '' : 'disabled'}>Đi tiếp theo lệnh</button><button class="btn w" data-act="stop">Huỷ lệnh hành quân</button>`;
    bd += `<button class="btn w" data-act="split">Tách đôi đạo quân</button><button class="btn w" data-act="swap">Đổi tướng</button><button class="btn w" data-act="card">Dùng mưu kế</button></div>`;
  } else { map.setFlags({}); map.setPath(null); }
  const hd = `${sealHtml(a.o, gn ? (a.gen === 'ta_hero' ? '宝' : [...gn.zh][0]) : null)}<div><h2>${esc(gn ? gn.vi : 'Đạo quân ' + f.vi)}</h2><div class="sub">${gn ? zl(gn.zh, gn.py) + ' · ' : ''}${esc(f.vi)} · ${fmtT(g.troops(a))} quân</div></div>`;
  openSheet(hd, bd); syncWith(g, S); keepVisible(a.p);
}
/* chạm thành xa khi đang chọn quân: gợi ý hành quân nhiều tháng */
const _showProv = showProv;
function showProvWithFar(p) {
  const a = selA != null ? g.army(selA) : null; _showProv(p);
  if (a && a.o === S.player && a.p !== p) { const r = g.path(a.o, a.p, p); if (r && r.length > 1) { const box = document.createElement('div'); box.className = 'row'; box.innerHTML = `<button class="btn gold w" data-act="far" data-to="${p}">Hành quân nhiều tháng tới đây<small>${r.length} chặng · đạo quân ${esc(a.gen ? g.gd(a.gen).vi : '')}</small></button>`; $('#shBd').prepend(box); selA = a.id; map.selectArmy(a.id); map.setPath([a.p, ...r]); } }
}

/* ---------- hộp thoại ---------- */
function modal(html) {
  return new Promise(res => {
    const M = $('#modal'), D = $('#dlg'); D.innerHTML = html; M.classList.add('on'); D.scrollTop = 0; $('#turnCard').classList.remove('on');
    const bs = D.querySelectorAll('[data-r]'); bs.forEach(b => { b.onclick = () => { if (b.disabled) return; audio.sfx('ui'); M.classList.remove('on'); D.innerHTML = ''; res(b.dataset.r); }; });
    setTimeout(() => bs[0]?.focus({ preventScroll: true }), 30);
  });
}
const confirmDlg = async (msg, yes = 'Đồng ý', no = 'Thôi') => (await modal(`<div class="txt">${zhw(msg)}</div><div class="row"><button class="btn w" data-r="0">${esc(no)}</button><button class="btn pri w" data-r="1">${esc(yes)}</button></div>`)) === '1';
function cyBox(k) { const c = CY[k]; if (!c) return ''; return `<div class="cy"><div class="cz" lang="zh-CN">${esc(c.zh)}</div><div class="cp">${esc(c.py)}</div><div class="cv">${esc(c.vi)} – ${esc(c.mean)}</div><p>${zhw(c.story)}</p></div>`; }
async function dlgEvent(ev, choices, mine) {
  const html = `<h2>${esc(ev.title)}</h2>${ev.zh ? `<div class="zhh">${zl(ev.zh, ev.py, ev.mean)}</div>` : ''}${ev.cy ? cyBox(ev.cy) : ''}<div class="txt">${zhw(ev.text)}</div>
    <div class="ch">${mine ? choices.map((c, i) => `<button class="btn ${i === 0 ? 'pri' : ''}" data-r="${i}"><b>${esc(c.t)}</b>${c.d ? `<small>${zhw(c.d)}</small>` : ''}</button>`).join('') : `<button class="btn pri" data-r="0">Đã rõ</button>`}</div>`;
  return +(await modal(html));
}
function sideHtml(sd, label) {
  const gn = sd.gen ? g.gd(sd.gen) : null, f = g.fac(sd.f);
  return `<div class="side"><div style="display:flex;gap:6px;align-items:center">${sealHtml(sd.f, gn ? (sd.gen === 'ta_hero' ? '宝' : [...gn.zh][0]) : null)}<div><b>${esc(gn ? gn.vi : 'Hiệu úy')}</b><span class="sub">${esc(f.vi)} · ${label}</span></div></div>
    <div style="margin-top:6px">${TYPES.map(t => `${TYPE_VI[t]}: <b>${fmtT(sd.t[t])}</b>`).join('<br>')}</div><div class="sub">Sĩ khí ${Math.round(sd.mor)}${gn ? ` · Võ ${g.stat(sd.gen).wu} · Thống ${g.stat(sd.gen).tong}` : ''}</div></div>`;
}
async function dlgBattle(st) {
  const pl = S.player, att = st.attF === pl, P = S.P[st.p], pr = PROVS[st.p], r = st.pre.ratio, chance = Math.round(100 * (r * r) / (1 + r * r));
  const mods = [];
  if (st.walls) mods.push(`Tường thành cấp ${st.walls}: thủ +${Math.round(st.walls * 28 * (P.siege ? Math.max(0, 1 - .2 * P.siege.t) : 1))}%`);
  if (TERR[W.terr[st.p]].k > 1 && st.walls != null) mods.push(`${TERR[W.terr[st.p]].vi}: thủ +${Math.round((TERR[W.terr[st.p]].k - 1) * 100)}%`);
  if (st.ctx.river) mods.push('Vượt sông lớn: công −12%'); if (st.ctx.ambush) mods.push('Trúng phục binh: công ×0,6'); if (st.ctx.noWall) mods.push('Ám độ Trần Thương: không tính tường');
  if (st.att.buf.phaphu || st.def.buf.phaphu) mods.push('Phá phủ trầm chu ×1,5'); if (st.att.buf.boithuy || st.def.buf.boithuy) mods.push('Bối thủy nhất chiến ×1,35');
  const mine = att ? st.att : st.def, foe = att ? st.def : st.att, fam = g.famOf(pl), canWall = att && P.o !== pl && st.walls != null && P.o === st.defF;
  const myGen = mine.gen, foeGen = foe.gen, canDuel = !!(myGen && foeGen) || (fam === 'vo' && myGen && foeGen);
  let btn = '';
  if (canDuel) btn += `<button class="btn gold" data-r="duel"><b>Đấu tướng</b><small>${esc(g.gd(myGen).vi)} đấu ${esc(g.gd(foeGen).vi)} – thắng thì địch mất sĩ khí</small></button>`;
  btn += `<button class="btn pri" data-r="fight"><b>${att ? (st.walls ? 'Công thành' : 'Giao chiến') : 'Nghênh chiến'}</b><small>Khả năng thắng ≈ ${chance}%</small></button>`;
  if (att && st.canSiege) btn += `<button class="btn" data-r="siege"><b>Vây thành</b><small>Đóng quân bao vây: mỗi tháng thủ binh hao, tường yếu dần, có thể tự hàng</small></button>`;
  if (att && canWall && fam === 'nho') btn += `<button class="btn" data-r="persuade"><b>Du thuyết ${zl('游说', 'yóushuì')}</b><small>Thuyết phục mở cổng: ≈ ${Math.round(g.talkChance(pl, st.p, 'persuade') * 100)}%</small></button>`;
  if (att && canWall && fam === 'thuong') { const c = g.talkCost(pl, st.p); btn += `<button class="btn" data-r="bribe" ${S.F[pl].gold < c ? 'disabled' : ''}><b>Mua chuộc ${zl('收买', 'shōumǎi')}</b><small>${c} vàng · ≈ ${Math.round(g.talkChance(pl, st.p, 'bribe') * 100)}% mở cổng</small></button>`; }
  if (att) btn += `<button class="btn" data-r="retreat"><b>Rút lui</b></button>`;
  const html = `<h2>${att ? 'Tiến đánh' : 'Bị tấn công'} · ${esc(pr.vi)}</h2><div class="sub">${zl(pr.zh, pr.py)} · ${esc(TERR[W.terr[st.p]].vi)}</div>
    <div class="vs">${sideHtml(st.att, 'bên công')}<div class="mid">VS</div>${sideHtml(st.def, st.gar ? `bên thủ (gồm ${fmtT(st.gar)} thủ binh)` : 'bên thủ')}</div>
    <div class="odds" title="Tương quan lực lượng"><i style="width:${Math.round(100 * st.pre.pa / (st.pre.pa + st.pre.pd))}%"></i></div>
    <div class="mods">${mods.map(esc).join(' · ') || 'Không có lợi thế địa hình đáng kể.'}</div><div class="ch" style="margin-top:12px">${btn}</div>`;
  const k = await modal(html);
  if (k === 'duel') {
    const fs = g.stat(foeGen), ms = g.stat(myGen);
    if (!(att ? st.defF : st.attF).startsWith('ta') && fs.wu < ms.wu - 25 && Math.random() < .5) { toast(`${g.gd(foeGen).vi} không dám ra đấu! Quân địch mất sĩ khí.`); return { act: 'duel', duelWin: true, refused: true }; }
    const r2 = await runDuel({ me: myGen, foe: foeGen });
    return { act: 'duel', duelWin: !!r2.win };
  }
  return { act: k };
}
async function dlgReport(rep) {
  const pl = S.player, meAtt = rep.att === pl, win = (rep.win === 'att') === meAtt, pr = PROVS[rep.p];
  const myLoss = meAtt ? rep.aLoss : rep.dLoss, foeLoss = meAtt ? rep.dLoss : rep.aLoss;
  audio.sfx(win ? 'win' : 'lose');
  await modal(`<div class="res-big ${win ? 'win' : 'lose'}">${win ? 'Đại thắng!' : 'Thất bại'}</div><div style="text-align:center"><b>${esc(pr.vi)}</b> <span class="sub">${zl(pr.zh, pr.py)}</span></div>
    <div class="stats" style="grid-template-columns:repeat(2,minmax(0,1fr))"><div class="st"><small>Quân ta tổn thất</small><b>${fmtT(myLoss)}</b></div><div class="st"><small>Quân địch tổn thất</small><b>${fmtT(foeLoss)}</b></div></div>
    <div class="txt sub">${win ? (meAtt && S.P[rep.p].o === pl ? 'Thành đã về tay ta.' : 'Địch phải rút lui.') : 'Quân ta phải rút, chỉnh đốn lại rồi đánh tiếp.'}</div><div class="row"><button class="btn pri w" data-r="1">Tiếp tục</button></div>`);
}
async function dlgCaptive(gid) {
  const d = g.gd(gid), c = Math.round(g.recruitChance(gid) * 100);
  const k = await modal(`<h2>Bắt sống ${esc(d.vi)}</h2><div class="zhh">${zl(d.zh, d.py)} · ${esc(g.fac(S.Gn[gid].f)?.vi || '')}</div><div class="txt">${zhw(d.bio || '')}</div>
    <div class="ch"><button class="btn pri" data-r="recruit"><b>Chiêu hàng</b><small>≈ ${c}% chịu theo ta</small></button><button class="btn" data-r="release"><b>Thả về</b><small>Danh vọng +3, nước kia bớt thù</small></button></div>`);
  return k;
}
async function dlgConquer(p) {
  const P = S.P[p], g2 = P.lvl * 45;
  audio.sfx('capture');
  return await modal(`<h2>Chiếm được ${esc(PROVS[p].vi)}!</h2><div class="zhh">${zl(PROVS[p].zh, PROVS[p].py)}</div><div class="txt">Dân trong thành đang lo sợ (dân tâm ${Math.round(P.loy)}). Xử trí thế nào?</div>
    <div class="ch"><button class="btn pri" data-r="calm"><b>Vỗ về dân chúng</b><small>40 vàng · dân tâm +18, ít nguy cơ nổi loạn</small></button><button class="btn" data-r="loot"><b>Thu kho</b><small>+${g2} vàng · dân tâm −20, danh vọng −3</small></button></div>`);
}
async function dlgOffer(f, kind, data) {
  const fo = g.fac(f), r = g.gd(S.F[f].ruler);
  const msg = kind === 'peace' ? `${fo.vi} (${r?.vi || ''}) xin giảng hòa${data.gift ? `, dâng ${data.gift} vàng` : ''}.` : `${fo.vi} (${r?.vi || ''}) xin kết đồng minh với ta.`;
  const k = await modal(`<h2>Sứ giả ${esc(fo.vi)}</h2><div style="display:flex;gap:10px;align-items:center;margin:8px 0">${sealHtml(f)}<div class="txt" style="margin:0">${esc(msg)}</div></div><div class="row"><button class="btn w" data-r="0">Từ chối</button><button class="btn pri w" data-r="1">Đồng ý</button></div>`);
  return k === '1';
}
async function runDuel(o) {
  audio.music(true, 'duel'); audio.sfx('gong');
  const me = o.practice ? S.hero.gid : o.me, foeId = o.foe;
  const mk = (gid, isHero) => {
    if (gid === 'kiemkhach') return { name: 'Kiếm khách đất Triệu', zh: '赵国剑客', py: 'Zhàoguó jiànkè', wu: 80, fam: 'vo', col: '#6a6a7a', skills: DUEL_SKILLS.vo, lv: [2, 2, 1], hp: 0, weapon: 'sword' };
    const d = g.gd(gid), s = g.stat(gid), fam = d.fam, ff = g.fac(S.Gn[gid]?.f || S.player);
    const hero = gid === S.hero.gid && isHero;
    const hp = hero ? Object.values(S.hero.eq).reduce((t, it) => t + (ITEMS[it]?.bon.hp || 0), 0) + S.hero.lvl * 15 : (S.Gn[gid]?.lvl || 1) * 10;
    return { id: gid, name: d.vi, zh: d.zh, py: d.py, wu: s.wu, fam, col: ff?.col || '#888', skills: gid === 'hangvu' ? DUEL_SKILLS.hangvu : DUEL_SKILLS[fam] || DUEL_SKILLS.vo,
      lv: hero ? S.hero.duel.slice() : [1 + Math.floor(((S.Gn[gid]?.lvl || 1) - 1) / 3), 1, 1], hp, weapon: gid === 'hangvu' ? 'ji' : fam === 'nho' ? 'sword' : fam === 'thuong' ? 'sword' : (s.wu > 80 ? 'spear' : 'sword'), vamp: false };
  };
  const res = await duel.run({ a: mk(me, true), b: mk(foeId, false), practice: !!o.practice, cy: CY });
  audio.music(true, 'map');
  if (res.win) { S.stats.duelWon = (S.stats.duelWon || 0); if (me === S.hero.gid) g.heroExp(o.practice ? 25 : 45); }
  else if (me === S.hero.gid) g.heroExp(10);
  sync();
  return res;
}

/* ---------- bảng: tướng, quân, thành, bang giao, mưu kế, sử ký ---------- */
let panelView = null, panelTab = null, panelArg = null;
document.querySelector('#dock').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b || busy) return; audio.sfx('ui'); openPanel(b.dataset.v); });
$('#pClose').onclick = () => closePanel();
function closePanel() { $('#panel').classList.remove('on'); panelView = null; document.querySelectorAll('#dock button').forEach(b => b.classList.remove('on')); }
function openPanel(v, arg, tab) {
  panelView = v; panelArg = arg; panelTab = tab || null; $('#panel').classList.add('on'); closeSheetSoft(); $('#turnCard').classList.remove('on');
  document.querySelectorAll('#dock button').forEach(b => b.classList.toggle('on', b.dataset.v === v)); renderPanel();
}
function closeSheetSoft() { $('#sheet').classList.remove('on'); }
function tabs(list, cur) { $('#pTabs').innerHTML = list.map(([k, t]) => `<button data-tab="${k}" class="${k === cur ? 'on' : ''}">${t}</button>`).join(''); $('#pTabs').style.display = list.length ? '' : 'none'; }
$('#pTabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (!b) return; panelTab = b.dataset.tab; renderPanel(); });
$('#pBody').addEventListener('click', e => { const b = e.target.closest('[data-pa]'); if (b && !b.disabled) panelAct(b.dataset.pa, b.dataset); });
function renderPanel() {
  const B = $('#pBody'), pl = S.player, F = S.F[pl];
  if (panelView === 'hero') {
    $('#pTitle').innerHTML = `${zl('将', 'jiàng', 'tướng')} · Tướng lĩnh`; panelTab = panelTab || 'me'; tabs([['me', 'Chủ tướng'], ['rank', g.officer() ? 'Quan hàm' : 'Tước hiệu'], ['gens', 'Tướng lĩnh'], ['items', 'Hành trang']], panelTab);
    const H = S.hero, d = g.gd(H.gid), s = g.stat(H.gid), fam = FAMILIES[d.fam], need = 80 + H.lvl * 50;
    if (panelTab === 'rank') { B.innerHTML = rankHtml(); return; }
    if (panelTab === 'me') {
      const sk = (DUEL_SKILLS[H.gid === 'hangvu' ? 'hangvu' : d.fam] || DUEL_SKILLS.vo);
      B.innerHTML = `<div style="display:flex;gap:12px;align-items:center">${sealHtml(pl, H.gid === 'ta_hero' ? '宝' : [...d.zh][0])}<div><h2 style="margin:0">${esc(d.vi)}</h2><div class="sub">${zl(d.zh, d.py)} · ${esc(g.fac(pl).title || '')}</div></div></div>
        <div class="row"><span class="tag" style="background:${fam.col}">${esc(fam.vi)} · <span lang="zh-CN">${fam.zh}</span> ${esc(fam.py)}</span><span class="tag">Cấp ${H.lvl}</span><span class="tag">Kinh nghiệm ${H.exp}/${need}</span></div>
        <div class="bar"><i style="width:${Math.min(100, H.exp / need * 100)}%;background:var(--gold)"></i></div>
        <div class="note">${zhw(d.bio || '')}</div>
        <h3>Thuộc tính ${H.pts ? `· còn ${H.pts} điểm` : ''}</h3>
        <div class="stats">${[['wu', 'Võ', '武', 'wǔ'], ['tong', 'Thống', '统', 'tǒng'], ['tri', 'Trí', '智', 'zhì'], ['chinh', 'Chính', '政', 'zhèng']].map(([k, v, z, py]) => `<div class="st"><small>${v} <span lang="zh-CN">${z}</span> <span class="py">${py}</span></small><b>${s[k]}</b>${H.pts ? `<button class="btn" style="min-height:32px;padding:2px 10px;margin-top:4px" data-pa="stat" data-k="${k}">+1</button>` : ''}</div>`).join('')}</div>
        <div class="sub">Võ: sức đấu tướng · Thống: sức đánh của đạo quân · Trí: du thuyết, mưu kế · Chính: thu phục tướng địch.</div>
        <h3>Võ công đấu tướng ${H.sp ? `· còn ${H.sp} điểm võ công` : ''}</h3><div class="list">${sk.map((x, i) => { const c = CY[x.cy]; return `<div class="item"><div class="mid"><b><span lang="zh-CN">${c.zh}</span> ${esc(c.vi)}</b><span class="sub">${esc(c.py)} · ${esc(c.mean)} · ${['Chiêu 1', 'Chiêu 2', 'Tuyệt kỹ'][i]}</span></div><div class="r">Tầng ${H.duel[i]}/5 ${H.sp && H.duel[i] < 5 ? `<button class="btn" data-pa="duel" data-i="${i}">+</button>` : ''}</div></div>`; }).join('')}</div>
        <h3>Chỉ huy</h3><div class="list">${Object.entries(CMD_SKILLS).map(([k, c]) => `<div class="item"><div class="mid"><b>${esc(c.vi)} <span lang="zh-CN">${c.zh}</span> <span class="py">${c.py}</span></b><span class="sub">${esc(c.eff)}</span></div><div class="r">Cấp ${H.cmd[k]}/3 ${H.sp && H.cmd[k] < 3 ? `<button class="btn" data-pa="cmd" data-k="${k}">+</button>` : ''}</div></div>`).join('')}</div>
        <div class="row"><button class="btn gold w" data-pa="practice">Luyện võ: đấu thử với một tướng<small>Không mất gì, được kinh nghiệm</small></button></div>
        <h3>Gia thế: ${esc(fam.vi)}</h3><div class="sub">${fam.pros.map(esc).join(' · ')}${fam.cons.length ? ' · ' + fam.cons.map(esc).join(' · ') : ''}</div><div class="note">${zhw(fam.uniq)}</div>`;
    } else if (panelTab === 'gens') {
      const L = g.gensOf(pl).sort((a, b) => (S.Gn[b].role === 'ruler') - (S.Gn[a].role === 'ruler'));
      B.innerHTML = `<div class="list">${L.map(x => { const dd = g.gd(x), ss = g.stat(x), st = S.Gn[x], a = g.armyOfGen(x);
        return `<div class="item"><div class="mid"><b>${esc(dd.vi)} <span class="sub">${zl(dd.zh, dd.py)}</span>${st.rk != null ? ` <span class="tag vas"><span lang="zh-CN">${GEN_RANKS[st.rk].zh}</span> ${esc(GEN_RANKS[st.rk].vi)}</span>` : ''}</b><span class="sub">${esc(FAMILIES[dd.fam]?.vi || '')} · ${st.role === 'adv' ? 'mưu sĩ' : st.role === 'ruler' ? 'chủ tướng' : 'tướng'} · cấp ${st.lvl} · Võ ${ss.wu} Thống ${ss.tong} Trí ${ss.tri} Chính ${ss.chinh}</span>
        <span class="sub">${a ? 'Cầm ' + fmtT(g.troops(a)) + ' quân ở ' + esc(PROVS[a.p].vi) : st.at >= 0 ? 'Đang ở ' + esc(PROVS[st.at].vi) : ''}${st.wound ? ' · bị thương' : ''}${st.role !== 'ruler' ? ` · lòng trung ${Math.round(st.loyal)}` : ''}</span></div>
        <div class="r">${st.role !== 'ruler' ? `<button class="btn" data-pa="reward" data-g="${x}">Ban thưởng<small>100 vàng</small></button>` : ''}${st.role !== 'ruler' && !g.officer() && GEN_RANKS[(st.rk ?? -1) + 1] ? `<button class="btn" data-pa="genrank" data-g="${x}">Phong ${esc(GEN_RANKS[(st.rk ?? -1) + 1].vi)}<small>${GEN_RANKS[(st.rk ?? -1) + 1].cost} vàng · cần cấp ${GEN_RANKS[(st.rk ?? -1) + 1].lvl}</small></button>` : ''}${a ? `<button class="btn" data-pa="goto" data-a="${a.id}">Xem</button>` : ''}</div></div>`; }).join('')}</div>
        <div class="sub" style="margin-top:8px">Tướng có lòng trung dưới 15 dễ bỏ sang nước khác. Mưu sĩ giỏi (Trí từ 85) giúp có mưu kế nhanh hơn.</div>`;
    } else {
      B.innerHTML = `<h3>Đang dùng</h3><div class="list">${Object.entries(SLOTS).map(([k, v]) => { const it = ITEMS[H.eq[k]]; return `<div class="item"><div class="mid"><b>${esc(v)}: ${it ? esc(it.vi) : '<span class="sub">trống</span>'}</b>${it ? `<span class="sub">${zl(it.zh, it.py, it.mean)} · ${bonTxt(it.bon)}</span>` : ''}</div></div>`; }).join('')}</div>
        <h3>Hành trang</h3>${H.bag.length ? `<div class="list">${H.bag.map(id => { const it = ITEMS[id]; return `<div class="item"><div class="mid"><b>${esc(it.vi)}</b><span class="sub">${zl(it.zh, it.py, it.mean)} · ${esc(SLOTS[it.slot])} · ${bonTxt(it.bon)}</span></div><button class="btn" data-pa="equip" data-i="${id}">Dùng</button></div>`; }).join('')}</div>` : '<div class="sub">Chưa có gì. Chiếm thành, thắng đấu tướng và sự kiện gia thế sẽ có đồ quý.</div>'}`;
    }
  } else if (panelView === 'armies') {
    $('#pTitle').innerHTML = `${zl('兵', 'bīng', 'quân')} · Các đạo quân`; tabs([], null);
    const L = g.armiesOf(pl);
    B.innerHTML = L.length ? `<div class="list">${L.map(a => `<button class="item" data-pa="goto" data-a="${a.id}">${sealHtml(pl, a.gen ? (a.gen === 'ta_hero' ? '宝' : [...g.gd(a.gen).zh][0]) : null)}<div class="mid"><b>${esc(a.gen ? g.gd(a.gen).vi : 'Đạo quân')}</b><span class="sub">${esc(PROVS[a.p].vi)} · bộ ${fmtT(a.t.bo)}, kỵ ${fmtT(a.t.ky)}, nỏ ${fmtT(a.t.no)}</span></div><div class="r"><b>${fmtT(g.troops(a))}</b><br>sĩ khí ${Math.round(a.mor)} · đi ${a.mv}/${g.moves(a)}</div></button>`).join('')}</div>` : '<div class="sub">Chưa có đạo quân nào. Vào một thành để chiêu binh.</div>';
  } else if (panelView === 'cities') {
    $('#pTitle').innerHTML = `${zl('城', 'chéng', 'thành')} · Thành trì & kho`; panelTab = panelTab || 'list'; tabs([['list', 'Thành trì'], ['kho', 'Kho & chợ lương']], panelTab);
    if (panelTab === 'list' && g.officer()) {
      const O = S.off, L = g.provsOf(O.lord).sort((a, b) => S.P[b].lvl - S.P[a].lvl);
      B.innerHTML = `<div class="note">Bạn chưa có đất phong: các thành thuộc ${esc(g.fac(O.lord).vi)}. Được phong vương thì chúa cắt cho vài thành gần nơi bạn đóng quân.</div><div class="list">${L.map(p => { const P = S.P[p]; return `<button class="item" data-pa="prov" data-p="${p}"><div class="mid"><b>${esc(PROVS[p].vi)}${P.siege ? ' <span class="tag war">bị vây</span>' : ''}</b><span class="sub">${zl(PROVS[p].zh, PROVS[p].py)} · cấp ${P.lvl} · tường ${P.wall}</span></div><div class="r">thủ ${fmtT(P.gar)}</div></button>`; }).join('')}</div>`;
    } else if (panelTab === 'list') {
      const L = g.provsOf(pl).sort((a, b) => S.P[b].lvl - S.P[a].lvl);
      B.innerHTML = `<div class="list">${L.map(p => { const P = S.P[p]; return `<button class="item" data-pa="prov" data-p="${p}"><div class="mid"><b>${esc(PROVS[p].vi)} ${S.F[pl].cap === p ? '<span class="tag vas">kinh đô</span>' : ''}${P.siege ? '<span class="tag war">bị vây</span>' : ''}</b><span class="sub">${zl(PROVS[p].zh, PROVS[p].py)} · cấp ${P.lvl} · tường ${P.wall}</span></div><div class="r">dân tâm <b style="color:${P.loy < 25 ? '#ff8a70' : 'inherit'}">${Math.round(P.loy)}</b><br>thủ ${fmtT(P.gar)}</div></button>`; }).join('')}</div>`;
    } else if (g.officer()) {
      const O = S.off; B.innerHTML = `<div class="stats" style="grid-template-columns:repeat(2,minmax(0,1fr))"><div class="st"><small>Vàng riêng</small><b>${num(F.gold)}</b><div class="sub">bổng lộc +${[20, 35, 55, 80, 110, 150][O.rank]}/tháng</div></div><div class="st"><small>Lương</small><b>do chúa cấp</b><div class="sub">kho ${esc(g.fac(O.lord).vi)}: ${num(S.F[O.lord].food)}</div></div></div>
        <h3>Nộp vàng vào ngân khố</h3><div class="sub">Mỗi 12 vàng nộp được 1 công. Nhà buôn hay được quân lệnh nộp vàng.</div><div class="row">${[100, 300, 1000].map(n => `<button class="btn w" data-pa="deliver" data-n="${n}" ${F.gold < Math.min(n, 50) ? 'disabled' : ''}>Nộp ${n} vàng<small>+${Math.round(Math.min(n, F.gold) / 12)} công</small></button>`).join('')}</div>`;
    } else {
      const ug = g.armiesOf(pl).reduce((s, a) => s + a.t.bo * 1 + a.t.ky * 2.2 + a.t.no * 1.5, 0) * (1 - .1 * S.hero.cmd.tri), uf = g.armiesOf(pl).reduce((s, a) => s + a.t.bo * 2.5 + a.t.ky * 4 + a.t.no * 2.5, 0);
      B.innerHTML = `<div class="stats" style="grid-template-columns:repeat(2,minmax(0,1fr))"><div class="st"><small>Vàng</small><b>${num(F.gold)}</b><div class="sub">nuôi quân ≈ −${num(ug)}/tháng</div></div><div class="st"><small>Lương</small><b>${num(F.food)} / ${num(g.foodCap(pl))}</b><div class="sub">nuôi quân ≈ −${num(uf)}/tháng</div></div></div>
        <h3>Chợ lương ${zl('粮市', 'liángshì', 'chợ lương')}</h3><div class="row"><button class="btn w" data-pa="buy">Mua lương<small>100 vàng → ${Math.round(100 * g.rate('buy'))} lương</small></button><button class="btn w" data-pa="sell">Bán lương<small>100 lương → ${Math.round(100 * g.rate('sell'))} vàng</small></button></div>
        <div class="sub">${g.famOf(pl) === 'thuong' ? 'Nhà buôn được giá tốt hơn.' : 'Nhà buôn mua bán được giá tốt hơn.'} Tháng 9 được mùa, lương thu gấp rưỡi. Kho lương có sức chứa theo số thành, ruộng và kho lớn.</div>
        <h3>Danh vọng ${Math.round(F.pres)}</h3><div class="sub">Danh vọng cao giúp ngoại giao, chiêu hàng tướng, giữ lòng tướng. Thắng trận, chiếm kinh đô, thả tù binh làm tăng; thua trận, bội ước, thu kho làm giảm.</div>`;
    }
  } else if (panelView === 'diplo') {
    $('#pTitle').innerHTML = `${zl('盟', 'méng', 'liên minh')} · Bang giao`; tabs([], null);
    if (panelArg && S.F[panelArg]?.alive) return renderDiplo(panelArg);
    const L = g.facIds.filter(f => f !== pl && f !== 'neu' && S.F[f].alive).sort((a, b) => g.provsOf(b).length - g.provsOf(a).length);
    const row = f => { const fo = g.fac(f), r = Math.round(g.rel(pl, f)); return `<button class="item" data-pa="dip" data-f="${f}">${sealHtml(f)}<div class="mid"><b>${esc(fo.vi)} · ${esc(g.gd(S.F[f].ruler)?.vi || '')}</b><span class="sub">${g.provsOf(f).length} thành · quân ${fmtT(g.power(f))}</span><div>${relTags(f)}</div></div><div class="r">quan hệ<br><b style="color:${r < -20 ? '#ff8a70' : r > 30 ? '#8fe39a' : 'inherit'}">${r > 0 ? '+' : ''}${r}</b></div></button>`; };
    const near = new Set(); g.provsOf(g.officer() ? S.off.lord : pl).forEach(p => W.adj[p].forEach(q => near.add(S.P[q].o)));
    const first = L.filter(f => near.has(f) || g.atWar(pl, f) || S.F[pl].ally[f]);
    B.innerHTML = (g.officer() ? `<div class="note">Bạn là bề tôi của ${esc(g.fac(S.off.lord).vi)}: chiến hay hòa do chúa quyết. Kẻ thù của chúa là kẻ thù của bạn.</div>` : '') +
      (first.length ? `<div class="rgh">Láng giềng, đồng minh, kẻ thù</div><div class="list">${first.map(row).join('')}</div>` : '') +
      Object.entries(REGIONS).map(([rg, vi]) => { const R = L.filter(f => !first.includes(f) && (g.fac(f).rg || 'tn') === rg); return R.length ? `<div class="rgh">${esc(vi)}</div><div class="list">${R.map(row).join('')}</div>` : ''; }).join('');
  } else if (panelView === 'cards') {
    $('#pTitle').innerHTML = `${zl('谋', 'móu', 'mưu')} · Mưu lược`; panelTab = panelTab || 'cards'; tabs([['cards', 'Mưu kế'], ['tech', 'Sáng kiến']], panelTab);
    if (panelTab === 'tech') { B.innerHTML = techHtml(); return; }
    const every = g.cardEvery(pl);
    B.innerHTML = `<div class="sub">Mỗi mưu kế là một thành ngữ gắn với sử Hán Sở. Cứ ${every} tháng mưu sĩ dâng thêm 1 kế (tối đa ${g.cardMax(pl)}). ${F.cards.length ? '' : 'Hiện chưa có kế nào.'}</div>
      <div class="grid2" style="margin-top:8px">${F.cards.map((c, i) => { const C = CARDS[c], y = CY[C.cy]; return `<button class="card" data-pa="card" data-i="${i}"><div class="cz" lang="zh-CN">${esc(y.zh)}</div><div class="cp">${esc(y.py)}</div><div class="cv">${esc(y.vi)}</div><p>${esc(C.eff)}</p></button>`; }).join('')}</div>`;
  } else if (panelView === 'log') {
    $('#pTitle').innerHTML = `${zl('史', 'shǐ', 'sử')} · Sử ký`; panelTab = panelTab || 'news'; tabs([['news', 'Tin tức'], ['cy', 'Sổ thành ngữ'], ['help', 'Cách chơi']], panelTab);
    if (panelTab === 'news') B.innerHTML = `<div class="list">${S.log.slice(0, 80).map(l => `<div class="item" style="padding:8px 10px"><div class="mid"><span class="sub">${esc(g.dateVi(l.t).s)}</span><br>${zhw(l.s)}</div></div>`).join('')}</div>`;
    else if (panelTab === 'cy') { const ks = Object.keys(CY), got = ks.filter(k => S.cy[k]); B.innerHTML = `<div class="sub">Đã gặp ${got.length}/${ks.length} thành ngữ. Thành ngữ mới mở khi gặp sự kiện, dùng mưu kế, ra chiêu.</div><div class="list" style="margin-top:8px">${ks.map(k => { const c = CY[k]; return S.cy[k] ? `<div class="cy" style="margin:0"><div class="cz" lang="zh-CN">${esc(c.zh)}</div><div class="cp">${esc(c.py)}</div><div class="cv">${esc(c.vi)} – ${esc(c.mean)}</div><p>${zhw(c.story)}</p></div>` : `<div class="item"><div class="mid sub">？？？ – chưa gặp</div></div>`; }).join('')}</div>`; }
    else B.innerHTML = HELP;
  }
}
function techHtml() {
  const pl = S.player, F = S.F[pl], O = g.officer(), have = g.techOf(pl), n = g.techCount(pl);
  let h = `<div class="stats" style="grid-template-columns:repeat(3,minmax(0,1fr))"><div class="st"><small>Điểm sáng kiến</small><b>${Math.floor(F.sk)}</b></div><div class="st"><small>Mỗi tháng</small><b>+${g.skRate(pl)}</b></div><div class="st"><small>Đã có</small><b>${n}/${Object.keys(TECHS).length}</b></div></div>
    <div class="sub">${O ? `Nghĩ ra sáng kiến rồi <b>dâng lên ${esc(g.fac(O.lord).title)}</b>: cả nước được dùng, bạn được ghi công.` : 'Điểm sáng kiến đến từ kinh đô lớn, đất Nho học, mưu sĩ giỏi, gia thế Nho gia.'} Thời kỳ sau cần đủ số sáng kiến trước: ${ERA_NEED.slice(1).map((k, i) => `${ERA_VI[i + 1]} ${k}`).join(' · ')}. Sáng kiến "vượt thời đại" là chuyện tưởng tượng: phần chú thích ghi năm thật để bạn học sử.</div>`;
  for (const [b, bv] of Object.entries(TECH_BRANCH)) {
    h += `<div class="rgh">${esc(bv)}</div><div class="grid2">`;
    for (const [id, T] of Object.entries(TECHS)) { if (T.b !== b) continue; const ok = have[id], why = ok ? '' : g.techWhy(pl, id);
      h += `<div class="tk ${ok ? 'have' : why && !/điểm/.test(why) ? 'lock' : ''}"><div class="tz" lang="zh-CN">${esc(T.zh)}</div><div><span class="py">${esc(T.py)}</span><span class="era e${T.era}">${esc(ERA_VI[T.era])}</span></div><div class="tv">${esc(T.vi)}</div><div class="te">${esc(T.eff)}</div><div class="th">${zhw(T.hist)}</div>
        ${ok ? '<div class="sub" style="color:#8fe39a">✓ Đã có</div>' : `<button class="btn ${why ? '' : 'pri'}" data-pa="adopt" data-t="${id}" ${why ? 'disabled' : ''}>${O ? 'Dâng lên chúa' : 'Áp dụng'} · ${T.cost} điểm<small>${why ? esc(why) : O ? `+${20 + T.era * 12} công` : 'Có hiệu lực ngay'}</small></button>`}</div>`; }
    h += '</div>';
  }
  return h;
}
function rankHtml() {
  const O = g.officer(), pl = S.player;
  if (O) {
    const R = RANKS[O.fam], nx = R[O.rank + 1], ov = g.orderView(), prev = R[O.rank].merit;
    return `<div class="note">Bạn phò tá ${esc(g.fac(O.lord).title)} ${esc(g.gd(S.F[O.lord].ruler)?.vi || '')}. Lập công để thăng quan: đánh thắng, hạ thành, thắng đấu tướng, dâng sáng kiến, làm xong quân lệnh.</div>
      <div class="stats" style="grid-template-columns:repeat(3,minmax(0,1fr))"><div class="st"><small>Công trạng</small><b>${O.merit}</b></div><div class="st"><small>Ân sủng</small><b>${O.favor}</b><div class="bar"><i style="width:${O.favor}%"></i></div></div><div class="st"><small>Quân được cầm</small><b>${g.offCap()}k</b></div></div>
      ${nx ? `<div class="sub">Tới ${esc(nx.vi)}: ${O.merit}/${nx.merit} công</div><div class="prog"><i style="width:${Math.min(100, (O.merit - prev) / (nx.merit - prev) * 100)}%"></i></div>` : ''}
      <h3>Quân lệnh ${zl('军令', 'jūnlìng', 'mệnh lệnh quân sự')}</h3>${ov ? `<div class="item"><div class="mid"><b>${esc(ov.txt)}</b><span class="sub">Còn ${Math.max(0, ov.left)} tháng · thưởng +${ov.m} công · trễ hạn thì ân sủng −12</span></div>${ov.k === 'take' ? `<button class="btn" data-pa="prov" data-p="${ov.p}">Xem</button>` : ov.k === 'tech' ? `<button class="btn" data-pa="totech">Sáng kiến</button>` : ov.k === 'gold' ? `<button class="btn" data-pa="tokho">Nộp vàng</button>` : ''}</div>` : '<div class="sub">Chưa có lệnh mới. Chúa sẽ giao lệnh trong vài tháng.</div>'}
      <h3>Bậc quan ${zl('官阶', 'guānjiē', 'bậc quan')}</h3><div class="ladder">${R.map((r, i) => `<div class="item ${i === O.rank ? 'cur' : i < O.rank ? 'done' : ''}"><div class="mid"><b><span lang="zh-CN">${r.zh}</span> ${esc(r.vi)} <span class="py">${esc(r.py)}</span></b><span class="sub">${esc(r.mean)} · từ ${r.merit} công${i === 5 ? ' · có nước riêng' : ''}</span></div><div class="r">${i < O.rank ? '✓' : i === O.rank ? 'hiện tại' : ''}</div></div>`).join('')}</div>
      ${O.deeds.length ? `<h3>Công trạng gần đây</h3><div class="list">${O.deeds.slice(0, 10).map(x => `<div class="item" style="padding:7px 10px"><div class="mid"><span class="sub">${esc(g.dateVi(x.t).s)}</span><br>${esc(x.s)}</div><div class="r">+${x.n}</div></div>`).join('')}</div>` : ''}
      ${O.rank >= 2 ? `<div class="row"><button class="btn w" data-pa="rebel">Tự lập 自立 (zìlì)<small>Chiếm thành nơi chủ tướng đóng quân, dựng cờ riêng. Chúa coi là phản.</small></button></div>` : ''}`;
  }
  const cur = S.title, n = g.provsOf(pl).length, cn = g.cnOwned(pl), pr = Math.round(S.F[pl].pres);
  const need = ['', 'Từ 4 thành, danh vọng 35', 'Từ 8 thành, danh vọng 45', 'Từ 20 thành (hoặc 30 thành Trung Nguyên), danh vọng 55', 'Nắm 45/59 thành Trung Nguyên, danh vọng 60'];
  return `<div class="stats" style="grid-template-columns:repeat(3,minmax(0,1fr))"><div class="st"><small>Thành</small><b>${n}</b></div><div class="st"><small>Trung Nguyên</small><b>${cn}/${CN_COUNT}</b></div><div class="st"><small>Danh vọng</small><b>${pr}</b></div></div>
    <div class="sub">Mỗi bậc tước: vàng +4% mỗi tháng; từ Bá vương có thêm chỗ giữ mưu kế; Hoàng đế: mưu kế đến nhanh hơn. Gom đủ 59 thành Trung Nguyên là cột mốc lớn – nhưng thắng hẳn phải nhất thống cả châu Á.</div>
    <h3>Tước hiệu ${zl('爵位', 'juéwèi', 'tước vị')}</h3><div class="ladder">${RANKS.chua.map((r, i) => `<div class="item ${i === cur ? 'cur' : i < cur ? 'done' : ''}"><div class="mid"><b><span lang="zh-CN">${r.zh}</span> ${esc(r.vi)} <span class="py">${esc(r.py)}</span></b><span class="sub">${esc(r.mean)}${i > cur ? ' · ' + esc(need[i]) : ''}</span></div><div class="r">${i < cur ? '✓' : i === cur ? 'hiện tại' : ''}</div></div>`).join('')}</div>
    <h3>Phong chức cho tướng</h3><div class="sub">Vào mục Tướng lĩnh để phong ${GEN_RANKS.map(r => `${r.vi} ${r.zh} (${r.py})`).join(', ')}: tướng trung thành hơn, Thống cao hơn.</div>`;
}
const bonTxt = b => Object.entries(b).map(([k, v]) => ({ wu: 'Võ', tong: 'Thống', tri: 'Trí', chinh: 'Chính', hp: 'Máu đấu tướng', mv: 'Hành quân', pres: 'Danh vọng' }[k] + ' +' + v)).join(', ');
function relTags(f) {
  const pl = S.player, F = S.F[pl], T = S.F[f], t = [];
  if (g.atWar(pl, f)) t.push('<span class="tag war">chiến tranh</span>'); if (F.ally[f]) t.push('<span class="tag ally">đồng minh</span>');
  if (T.vassalOf === pl) t.push('<span class="tag vas">chư hầu của ta</span>'); if (F.vassalOf === f) t.push('<span class="tag vas">ta thần phục</span>');
  if ((F.truce[f] || 0) > S.turn) t.push(`<span class="tag truce">hưu chiến ${F.truce[f] - S.turn} tháng</span>`); if (F.trade[f]) t.push('<span class="tag ally">thương lộ</span>');
  const wars = Object.keys(T.war).filter(x => S.F[x]?.alive && x !== pl).map(x => g.fac(x).vi); if (wars.length) t.push(`<span class="tag">đang đánh ${esc(wars.slice(0, 3).join(', '))}</span>`);
  return t.join('');
}
function renderDiplo(f) {
  const B = $('#pBody'), pl = S.player, fo = g.fac(f), r = g.gd(S.F[f].ruler), war = g.atWar(pl, f), T = S.F[f];
  const acts = [];
  if (g.officer()) { if (f === S.off.lord && S.off.rank >= 2) acts.push(['rebel', 'Tự lập', 'Chiếm thành nơi chủ tướng đóng quân, dựng cờ riêng – chúa sẽ coi bạn là kẻ phản']); }
  else {
  acts.push(['gift', 'Tặng lễ vật', '100 vàng · quan hệ +14']);
  if (!war && !S.F[pl].ally[f]) acts.push(['ally', 'Kết đồng minh', 'Cần quan hệ tốt, có kẻ thù chung thì dễ hơn']);
  if (war) acts.push(['peace', 'Giảng hòa', 'Hưu chiến 8 tháng']);
  if (T.vassalOf !== pl) acts.push(['vassal', 'Đòi thần phục', 'Khi ta mạnh gấp đôi rưỡi trở lên']);
  if (T.vassalOf === pl) acts.push(['annex', 'Sáp nhập chư hầu', `${120 * g.provsOf(f).length} vàng · quan hệ từ 50`]);
  if (g.famOf(pl) === 'thuong' && !war && !S.F[pl].trade[f]) acts.push(['trade', 'Mở thương lộ', 'Nhà buôn: mỗi tháng thêm vàng']);
  if (!war && T.vassalOf !== pl) acts.push(['war', S.F[pl].vassalOf === f ? 'Tự lập (bỏ làm chư hầu)' : 'Tuyên chiến', (S.F[pl].truce[f] || 0) > S.turn ? 'Đang hưu chiến: bội ước mất danh vọng' : 'Đồng minh của họ sẽ vào cuộc']);
  }
  const gensOf = g.gensOf(f).filter(x => S.Gn[x].role !== 'ruler');
  const tr = g.trait(f) ? TRAITS[g.trait(f)] : null;
  B.innerHTML = `<div style="display:flex;gap:12px;align-items:center">${sealHtml(f)}<div><h2 style="margin:0">${esc(fo.vi)}</h2><div class="sub">${zl(fo.zh, fo.py)} · ${esc(r?.vi || '')}, ${esc(fo.title || '')} · ${esc(REGIONS[fo.rg] || '')}</div></div></div>
    ${tr ? `<div class="note"><b>${esc(tr.vi)}</b> ${zl(tr.zh, tr.py, tr.mean)}: ${esc(tr.eff)}</div>` : ''}<div class="sub">Sáng kiến đã có: ${g.techCount(f)}</div>
    <div class="stats"><div class="st"><small>Thành</small><b>${g.provsOf(f).length}</b></div><div class="st"><small>Quân</small><b>${fmtT(g.power(f))}</b></div><div class="st"><small>Quan hệ</small><b>${Math.round(g.rel(pl, f))}</b></div><div class="st"><small>Danh vọng</small><b>${Math.round(T.pres)}</b></div></div>
    <div>${relTags(f)}</div>${r ? `<div class="note">${zhw(r.bio || '')}</div>` : ''}
    <div class="ch">${acts.map(([k, t, d]) => `<button class="btn ${k === 'war' ? '' : 'w'}" data-pa="diplo" data-k="${k}" data-f="${f}"><b>${t}</b><small>${esc(d)}</small></button>`).join('')}</div>
    ${g.famOf(pl) === 'thuong' && gensOf.length ? `<h3>Mua chuộc tướng ${zl('收买', 'shōumǎi')}</h3><div class="list">${gensOf.map(x => `<div class="item"><div class="mid"><b>${esc(g.gd(x).vi)}</b><span class="sub">Thống ${g.stat(x).tong} · lòng trung ${Math.round(S.Gn[x].loyal)}</span></div><button class="btn" data-pa="bribe" data-g="${x}">${g.bribeGenCost(x)} vàng</button></div>`).join('')}</div>` : ''}
    <div class="row"><button class="btn w" data-pa="dipback">← Danh sách các nước</button></div>`;
}
async function panelAct(a, d) {
  const pl = S.player;
  if (a === 'stat') { g.heroAdd(d.k); audio.sfx('ui'); }
  else if (a === 'duel') { g.heroSkill('duel', +d.i); audio.sfx('build'); }
  else if (a === 'cmd') { g.heroSkill('cmd', d.k); audio.sfx('build'); }
  else if (a === 'equip') { g.equip(d.i); audio.sfx('ok'); }
  else if (a === 'reward') { const r = g.reward(d.g); toast(r.ok ? `${g.gd(d.g).vi} cảm kích, lòng trung tăng.` : r.msg); }
  else if (a === 'practice') { const pool = GENS.filter(x => x.role !== 'adv' && x.id !== S.hero.gid && x.wu >= 60 && ['longthu', 'quybo', 'anhbo', 'phankhoai', 'chunglymuoi', 'chuongham', 'vuonglang', 'hangtrang'].includes(x.id));
    const k = await modal(`<h2>Luyện võ</h2><div class="sub">Chọn người đấu thử (không ảnh hưởng ván chơi).</div><div class="list" style="margin-top:8px">${pool.map((x, i) => `<button class="item" data-r="${i}"><div class="mid"><b>${esc(x.vi)} <span class="sub">${zl(x.zh, x.py)}</span></b><span class="sub">Võ ${x.wu}</span></div></button>`).join('')}<button class="item" data-r="kk"><div class="mid"><b>Kiếm khách đất Triệu</b><span class="sub">Võ 80</span></div></button></div><div class="row"><button class="btn w" data-r="-1">Thôi</button></div>`);
    if (k != null && k !== '-1') { closePanel(); await runDuel({ practice: true, foe: k === 'kk' ? 'kiemkhach' : pool[+k].id }); openPanel('hero'); return; } }
  else if (a === 'goto') { closePanel(); const ar = g.army(+d.a); if (ar) { await map.focus(ar.p, Math.min(map.cam.dist, 80), 700); showArmy(ar.id); } return; }
  else if (a === 'prov') { closePanel(); await map.focus(+d.p, Math.min(map.cam.dist, 80), 700); showProvWithFar(+d.p); return; }
  else if (a === 'buy' || a === 'sell') { const r = g.market(a); toast(r.msg); if (r.ok) audio.sfx('coin'); }
  else if (a === 'dip') { panelArg = d.f; }
  else if (a === 'dipback') { panelArg = null; }
  else if (a === 'diplo') { if (d.k === 'rebel') return panelAct('rebel', d); if (d.k === 'war' && !(await confirmDlg(`Tuyên chiến với ${g.fac(d.f).vi}?`, 'Tuyên chiến'))) return; const r = g.diplo(d.f, d.k); toast(r.msg || ''); audio.sfx(r.ok ? 'ok' : 'no'); sync(); save(); }
  else if (a === 'bribe') { const r = g.bribeGen(d.g); toast(r.msg || (r.ok ? 'Mua chuộc thành công!' : 'Mua chuộc thất bại.')); sync(); save(); }
  else if (a === 'card') return cardUse(S.F[pl].cards[+d.i]);
  else if (a === 'adopt') { const r = g.adopt(d.t); toast(r.ok ? `${TECHS[d.t].vi}: ${r.msg}` : r.msg); audio.sfx(r.ok ? 'tech' : 'no'); sync(); }
  else if (a === 'deliver') { const r = g.offDeliver(+d.n); toast(r.ok ? 'Đã nộp vàng vào ngân khố.' : r.msg); if (r.ok) audio.sfx('coin'); }
  else if (a === 'rebel') { if (!(await confirmDlg('Tự lập: chiếm thành nơi chủ tướng đang đóng, dựng cờ riêng và chiến tranh với chúa cũ?', 'Dựng cờ tự lập'))) return; const r = g.offRebel(); toast(r.ok ? 'Bạn đã dựng cờ tự lập!' : r.msg); sync(true); save(); }
  else if (a === 'genrank') { const r = g.genRank(d.g); toast(r.msg || (r.ok ? 'Đã phong chức.' : 'Không phong được.')); if (r.ok) audio.sfx('gong'); }
  else if (a === 'totech') { panelView = 'cards'; panelTab = 'tech'; document.querySelectorAll('#dock button').forEach(b => b.classList.toggle('on', b.dataset.v === 'cards')); }
  else if (a === 'tokho') { panelView = 'cities'; panelTab = 'kho'; document.querySelectorAll('#dock button').forEach(b => b.classList.toggle('on', b.dataset.v === 'cities')); }
  hud(); renderPanel(); save();
}

/* ---------- mưu kế: chọn mục tiêu ---------- */
async function cardUse(cid) {
  const C = CARDS[cid], y = CY[C.cy];
  const ok = await modal(`${cyBox(C.cy)}<div class="txt"><b>Tác dụng:</b> ${esc(C.eff)}</div><div class="row"><button class="btn w" data-r="0">Để sau</button><button class="btn pri w" data-r="1">Dùng kế này</button></div>`);
  if (ok !== '1') return;
  if (C.tgt === 'none') { const r = await g.useCard(cid); done(r); return; }
  if (C.tgt === 'faction') {
    const L = g.facIds.filter(f => f !== S.player && f !== 'neu' && S.F[f].alive);
    const k = await modal(`<h2>${esc(y.vi)}: chọn nước</h2><div class="list">${L.map((f, i) => `<button class="item" data-r="${i}">${sealHtml(f)}<div class="mid"><b>${esc(g.fac(f).vi)}</b><div>${relTags(f)}</div></div></button>`).join('')}</div><div class="row"><button class="btn w" data-r="-1">Thôi</button></div>`);
    if (k == null || k === '-1') return; done(await g.useCard(cid, L[+k])); return;
  }
  closePanel(); cardMode = { cid, tgt: C.tgt };
  const tx = { army: 'Chạm một đạo quân của ta', earmy: 'Chạm một đạo quân địch', prov: 'Chạm một thành của ta', eprov: 'Chạm một thành địch' }[C.tgt];
  $('#pickTx').textContent = `${y.vi}: ${tx}`; $('#pick').classList.add('on');
  const fl = {}; if (C.tgt === 'prov') g.provsOf(S.player).forEach(p => { fl[p] = 'friend'; }); if (C.tgt === 'eprov') S.P.forEach((P, p) => { if (P.o !== S.player && !g.friendly(S.player, P.o)) fl[p] = 'attack'; }); map.setFlags(fl);
  async function done(r) { if (!r) return; if (r.ok) { audio.sfx('gong'); toast(r.msg || 'Mưu kế đã dùng.'); } else toast(r.msg || 'Không dùng được.'); sync(); save(); hud(); }
  cardMode.done = done;
}
async function cardTarget(h) {
  const m = cardMode; let t = null;
  if ((m.tgt === 'army' || m.tgt === 'earmy') && h.type === 'army') t = h.id;
  if ((m.tgt === 'prov' || m.tgt === 'eprov') && h.type === 'prov') t = h.id;
  if (t == null) return toast('Chưa đúng mục tiêu.');
  busy = true; const r = await g.useCard(m.cid, t); busy = false;
  if (r.ok) { cardEnd(); await m.done(r); } else toast(r.msg || 'Không dùng được.');
}
function cardEnd() { cardMode = null; $('#pick').classList.remove('on'); map.setFlags({}); }
$('#pickX').onclick = cardEnd;

/* ---------- hết tháng ---------- */
$('#endBtn').onclick = async () => {
  if (busy || !g || S.over) return; audio.wake();
  const idle = g.armiesOf(S.player).filter(a => a.mv > 0 && !a.path.length && S.P[a.p].o === S.player && g.W.adj[a.p].some(q => g.hostileAt(S.player, q)));
  busy = true; closeSheet(); closePanel(); $('#endBtn').classList.add('busy'); $('#endBtn').disabled = true; $('#aiBar').classList.add('on');
  const mark = S.log[0], t0 = S.turn;
  try { await g.endTurn(); } catch (e) { console.error(e); }
  $('#aiBar').classList.remove('on'); $('#endBtn').classList.remove('busy'); $('#endBtn').disabled = false; busy = false;
  sync(); save(); audio.sfx('drum');
  const mk = mark ? S.log.indexOf(mark) : -1, fresh = mk < 0 ? S.log.slice(0, 24) : S.log.slice(0, mk);
  turnCard(fresh); void t0; void idle;
  if (S.over) showEnd();
};
async function showEnd() {
  const win = S.over.win, d = g.dateVi(S.over.turn), O = S.off, who = O && !O.king ? g.fac(O.lord).vi : g.fac(S.player).vi;
  audio.sfx(win ? 'win' : 'lose');
  const html = win ? `<div class="res-big win">Nhất thống châu Á!</div><div class="txt">${esc(who)} gom cả châu Á về một mối vào ${esc(d.s)}${O && !O.king ? ` – bạn là công thần khai quốc, quan đến ${esc(RANKS[O.fam][O.rank].vi)}` : ''}. Trong sử thật, chưa triều đại nào làm được điều đó.</div><div class="sub">Thắng ${S.stats.won} trận · chiếm ${S.stats.taken} thành · đấu tướng thắng ${S.stats.duelWon} · ${g.techCount(S.player)} sáng kiến${S.cheat ? ' · có dùng mật lệnh' : ''}</div><div class="row"><button class="btn pri w" data-r="new">Ván mới</button></div>`
    : `<div class="res-big lose">Thất bại</div><div class="txt">Cơ đồ tan vỡ vào ${esc(d.s)}. Nhưng như thơ Đỗ Mục:</div><div class="cy">${POEM.map(l => `<div class="cz" style="font-size:20px" lang="zh-CN">${esc(l.zh)}</div><div class="cp">${esc(l.py)}</div><div class="sub" style="margin-bottom:6px">${esc(l.vi)}</div>`).join('')}</div><div class="row"><button class="btn pri w" data-r="new">Quyển thổ trùng lai – chơi lại</button></div>`;
  await modal(html); g.seen('quyentho'); store.set(SAVE, null); location.reload();
}

/* ---------- công cụ ---------- */
let nextI = 0;
$('#nextBtn').onclick = async () => { if (!g || busy) return; const L = g.armiesOf(S.player).filter(a => a.mv > 0).sort((a, b) => a.id - b.id);
  if (!L.length) return toast('Mọi đạo quân đã đi hết lượt tháng này.'); const a = L[nextI++ % L.length]; audio.sfx('ui'); await map.focus(a.p, Math.min(map.cam.dist, 80), 600); showArmy(a.id); };
$('#homeBtn').onclick = () => { if (!g) return; const a = g.armyOfGen(S.hero.gid); if (a) { map.focus(a.p, 70); showArmy(a.id); } else map.focus(g.capital(S.player), 70); };
$('#zoomOut').onclick = () => { map.focus({ x: CX * .7, z: CZ }, map.dmax * .9); };
$('#facSeal').onclick = () => openPanel('hero');
$('#menuBtn').onclick = async () => {
  const snd = store.get('bk_hanso_snd', true), mus = store.get('bk_hanso_mus', true);
  const k = await modal(`<h2>Cài đặt</h2><div class="list">
    <button class="item" data-r="snd"><div class="mid"><b>Tiếng động</b></div><div class="r">${snd ? 'Bật' : 'Tắt'}</div></button>
    <button class="item" data-r="mus"><div class="mid"><b>Nhạc nền</b><span class="sub">đàn nhị, tỳ bà, tiêu tự soạn</span></div><div class="r">${mus ? 'Bật' : 'Tắt'}</div></button>
    <button class="item" data-r="spd"><div class="mid"><b>Tốc độ lượt máy</b><span class="sub">Nhanh: không chờ quân máy đi</span></div><div class="r">${speed === 'nhanh' ? 'Nhanh' : 'Thường'}</div></button>
    <button class="item" data-r="help"><div class="mid"><b>Cách chơi</b></div></button>
    <button class="item" data-r="cheat"><div class="mid"><b>Mật lệnh <span lang="zh-CN">密令</span> <span class="py">mìlìng</span></b><span class="sub">Gõ mã bí mật để thử game nhanh</span></div></button>
    <button class="item" data-r="save"><div class="mid"><b>Lưu game</b><span class="sub">Game tự lưu sau mỗi tháng trên máy này</span></div></button>
    <button class="item" data-r="title"><div class="mid"><b>Về màn đầu</b></div></button></div><div class="row"><button class="btn pri w" data-r="x">Đóng</button></div>`);
  if (k === 'snd') { store.set('bk_hanso_snd', !snd); audio.setSfx(!snd); }
  else if (k === 'mus') { store.set('bk_hanso_mus', !mus); audio.setMusic(!mus); }
  else if (k === 'spd') { speed = speed === 'nhanh' ? 'thuong' : 'nhanh'; store.set('bk_hanso_speed', speed); }
  else if (k === 'help') return openPanel('log', null, 'help');
  else if (k === 'cheat') return cheatDlg();
  else if (k === 'save') { save(); toast('Đã lưu.'); }
  else if (k === 'title') { save(); location.reload(); }
};
async function cheatDlg() {
  const D = $('#dlg'); const p = modal(`<h2>Mật lệnh <span lang="zh-CN">密令</span> <span class="py">mìlìng</span></h2><div class="sub">Mã bí mật để thử game. Ván có dùng mật lệnh sẽ được ghi chú khi kết thúc.</div>
    <input type="text" id="cheatIn" maxlength="24" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="ví dụ: bao2 5000" style="margin-top:10px">
    <div class="row"><button class="btn w" data-r="-">Thôi</button><button class="btn pri w" data-r="ok" id="cheatOk">Ra lệnh</button></div>`);
  const inp = D.querySelector('#cheatIn'); let val = ''; inp.oninput = () => { val = inp.value; }; inp.onkeydown = e => { if (e.key === 'Enter') D.querySelector('#cheatOk').click(); }; setTimeout(() => inp.focus(), 60);
  if ((await p) !== 'ok') return;
  const r = g.cheat(val, { army: selA }); toast(r.msg); audio.sfx(r.ok ? 'gong' : 'no'); sync(); save();
}
let tcT = 0;
function turnCard(fresh) {   /* tóm tắt tháng vừa qua: những tin quan trọng với ta */
  const pl = S.player, me = g.fac(pl).vi, lord = g.officer() ? g.fac(S.off.lord).vi : null, imp = /capture|dead|war|bad|hero|merit|order|tech|diplo|gen/;
  const L = fresh.filter(l => imp.test(l.k) && (l.k !== 'capture' && l.k !== 'war' && l.k !== 'dead' || l.s.includes(me) || (lord && l.s.includes(lord)) || (l.p >= 0 && (S.P[l.p]?.o === pl || W.adj[l.p]?.some(q => S.P[q].o === pl)))))
    .slice(0, 6);
  const C = $('#turnCard'), d = g.dateVi();
  C.innerHTML = `<h4>${esc(d.s)}</h4>${L.length ? `<ul>${L.map(l => `<li class="${/bad|dead/.test(l.k) || (l.k === 'capture' && !l.s.startsWith(me) && !(lord && l.s.startsWith(lord))) ? 'bad' : /merit|hero|tech/.test(l.k) || l.s.startsWith(me) ? 'good' : ''}">${zhw(l.s)}</li>`).join('')}</ul>` : '<div class="sub">Tháng yên bình, các nước chưa động binh quanh ta.</div>'}`;
  C.classList.add('on'); clearTimeout(tcT); tcT = setTimeout(() => C.classList.remove('on'), 6500); C.onclick = () => C.classList.remove('on');
}
let tkT = 0;
function ticker(s) { const T = $('#ticker'), d = document.createElement('div'); d.innerHTML = zhw(s); T.prepend(d); while (T.children.length > 3) T.lastChild.remove(); clearTimeout(tkT); tkT = setTimeout(() => { T.innerHTML = ''; }, 6500); }
let toT = 0;
function toast(s) { const t = $('#toast'); t.innerHTML = zhw(s); t.classList.add('on'); clearTimeout(toT); toT = setTimeout(() => t.classList.remove('on'), 2600); }

/* ---------- hướng dẫn nhanh ---------- */
const HELP = `<h3>Mục tiêu</h3><div class="sub">Gom 59 thành Trung Nguyên (như Lưu Bang năm 202 TCN) rồi tiến ra cả châu Á: thảo nguyên Hung Nô, Tây Vực, cao nguyên, Âu Lạc, Triều Tiên, Đông Doanh, Thân Độc. Thắng hẳn khi mọi nước đã bị diệt hoặc thần phục. Đây là game phụ để học lịch sử: sự kiện, thành ngữ, sáng kiến đều có chú thích sử thật.</div>
<h3>Mỗi tháng (một lượt)</h3><div class="sub">1. Chạm đạo quân của mình → ô xanh là nơi đi được, ô đỏ là nơi đánh được.<br>2. Chạm thành của mình → chiêu binh, xây chợ, ruộng, trại lính, tường.<br>3. Bang giao, Mưu lược (mưu kế + sáng kiến).<br>4. Bấm <b>Hết tháng</b>: các nước hành động, thu thuế, nuôi quân.</div>
<h3>Sáng kiến 创新 (chuàngxīn)</h3><div class="sub">Mỗi tháng có điểm sáng kiến. Dùng điểm để áp dụng luyện sắt, đường sá, thủy lợi, nông nghiệp, binh khí, văn minh – từ thứ có thật năm 206 TCN (luyện sắt, kênh Trịnh Quốc) tới thứ "vượt thời đại" (bàn đạp ngựa, lúa Chiêm Thành, thuốc súng). Lâu thuyền mở đường vượt eo biển sang Nhật Bản.</div>
<h3>Phò tá và thăng quan</h3><div class="sub">Chọn "Phò tá" ở màn đầu: bạn là quan nhỏ dưới một vị chúa. Làm quân lệnh, đánh thành, dâng sáng kiến để lập công → thăng quan → được phong vương, có nước riêng. Từ chức thứ 3 có thể tự lập. Làm chúa thì tước hiệu tăng dần: Hào kiệt → Hầu → Vương → Bá vương → Hoàng đế.</div>
<h3>Giao chiến</h3><div class="sub">Bộ binh khắc kỵ binh, kỵ binh khắc cung nỏ, cung nỏ khắc bộ binh. Tường thành, núi, cửa ải giúp bên thủ; vượt sông lớn bị trừ sức. Nhiều nước có sở trường riêng: kỵ xạ thảo nguyên, ngựa hãn huyết Đại Uyển, nỏ thần Âu Lạc, voi chiến Thân Độc, thế trận phalanx Đại Hạ.</div>
<h3>Đất lạ</h3><div class="sub">Quân đánh xa ở phương nam (chướng khí), sa mạc, cao nguyên sẽ hao dần mỗi tháng; thành ở vùng khác văn hóa dân khó phục. Đất quá rộng thì thu thuế bị hao.</div>
<h3>Đấu tướng</h3><div class="sub">Điện thoại: kéo nửa trái màn để chạy, nút bên phải để đánh, ra chiêu, né. Máy tính: phím mũi tên/WASD, J đánh, K và L ra chiêu, U tuyệt kỹ, Space né. Thấy dấu “!” trên đầu địch thì né ngay.</div>
<h3>Ba gia thế</h3><div class="sub"><b>Võ tướng</b>: quân mạnh, tướng lên cấp nhanh. <b>Nho gia</b>: du thuyết mở cổng thành, dân yên, nhiều sáng kiến và mưu kế. <b>Thương nhân</b>: giàu vàng, mua chuộc tướng và thành, chợ lương giá tốt.</div>
<h3>Dân tâm</h3><div class="sub">Thành mới chiếm dân còn sợ. Dân tâm dưới 25, thủ binh ít, không có quân đóng thì dễ nổi dậy theo chủ cũ – nhớ để quân giữ thành.</div>`;

/* ---------- chỉ dẫn lần đầu ---------- */
async function coach() {
  const a = g.armyOfGen(S.hero.gid), steps = [
    { t: `Đây là đạo quân của ${esc(g.gd(S.hero.gid).vi)}. Chạm vào đạo quân (quân cờ có cờ hiệu) để chọn.`, at: () => a && map.armyScreen(a.id) },
    { t: 'Khi đã chọn quân: ô <b style="color:#8fe39a">xanh</b> là nơi đi được, ô <b style="color:#ff8a70">đỏ</b> là thành địch đánh được. Chạm vào ô để hành quân.', at: () => null },
    { t: 'Chạm vào thành của mình để chiêu binh và xây dựng. Các nút dưới cùng: Tướng, Quân, Thành, Bang giao, Mưu kế, Sử ký.', at: () => null },
    { t: 'Xong việc thì bấm <b>Hết tháng</b>. Mưu kế là các thành ngữ tiếng Trung – dùng đúng lúc sẽ đổi cả cục diện!', at: () => { const r = $('#endBtn').getBoundingClientRect(); return { x: r.left + 20, y: r.top - 10, vis: true }; } }];
  const C = $('#coach');
  for (let i = 0; i < steps.length; i++) {
    const s = steps[i]; $('#coachTx').innerHTML = s.t; C.classList.add('on');
    const p = s.at(); const w = Math.min(300, innerWidth - 24);
    C.style.width = w + 'px'; C.style.left = Math.max(12, Math.min(innerWidth - w - 12, (p?.x ?? innerWidth / 2) - w / 2)) + 'px';
    C.style.top = p && p.vis ? Math.max(70, Math.min(innerHeight - 260, p.y - (p.y > innerHeight / 2 ? 200 : -40))) + 'px' : '30%';
    const r = await new Promise(res => { $('#coachNext').onclick = () => res(1); $('#coachSkip').onclick = () => res(0); });
    if (!r) break;
  }
  C.classList.remove('on'); store.set('bk_hanso_coach', 1);
}

/* ---------- nhãn địa lý ---------- */
const GEO = [
  { vi: 'Hoàng Hà', lon: 110.75, lat: 38.6, k: 'riv', max: 170 }, { vi: 'Hoàng Hà', lon: 116.25, lat: 37.45, k: 'riv', max: 120 },
  { vi: 'Trường Giang', lon: 109.7, lat: 30.75, k: 'riv', max: 170 }, { vi: 'Trường Giang', lon: 117.7, lat: 30.55, k: 'riv', max: 120 },
  { vi: 'Hoài Thủy', lon: 115.4, lat: 32.35, k: 'riv', max: 120 }, { vi: 'Vị Thủy', lon: 105.7, lat: 34.62, k: 'riv', max: 120 }, { vi: 'Hán Thủy', lon: 110.3, lat: 32.95, k: 'riv', max: 120 },
  { vi: 'Hồng Câu', lon: 114.65, lat: 34.2, k: 'riv', max: 110 }, { vi: 'Sông Hồng', lon: 104.4, lat: 22.4, k: 'riv', max: 150 }, { vi: 'Mê Kông', lon: 100.6, lat: 20.6, k: 'riv', max: 200 },
  { vi: 'Hằng Hà', lon: 84.5, lat: 25.6, k: 'riv', max: 240 }, { vi: 'Ấn Hà', lon: 71.2, lat: 30.2, k: 'riv', max: 240 }, { vi: 'Tháp Lý Mộc', lon: 83.5, lat: 41.1, k: 'riv', max: 200 },
  { vi: 'Hắc Long Giang', lon: 127.8, lat: 49.6, k: 'riv', max: 240 }, { vi: 'Áp Lục', lon: 124.9, lat: 40.6, k: 'riv', max: 120 },
  { vi: 'Tần Lĩnh', lon: 108.4, lat: 33.72, k: 'mtn', max: 170 }, { vi: 'Thái Hành', lon: 113.7, lat: 37.1, k: 'mtn', max: 170 }, { vi: 'Thái Sơn', lon: 117.85, lat: 36.2, k: 'mtn', max: 120 },
  { vi: 'Yên Sơn', lon: 117.1, lat: 40.75, k: 'mtn', max: 140 }, { vi: 'Đại Biệt Sơn', lon: 115.1, lat: 31.15, k: 'mtn', max: 120 }, { vi: 'Trường Thành', lon: 112.9, lat: 41.45, k: 'mtn', max: 220 },
  { vi: 'Hy Mã Lạp Sơn', lon: 84.5, lat: 28.6, k: 'mtn', min: 90 }, { vi: 'Côn Lôn', lon: 86.5, lat: 36.3, k: 'mtn', min: 90 }, { vi: 'Thiên Sơn', lon: 82.0, lat: 42.7, k: 'mtn', min: 90 },
  { vi: 'Thông Lĩnh (Pamir)', lon: 73.6, lat: 38.3, k: 'mtn', min: 90 }, { vi: 'Kỳ Liên', lon: 97.5, lat: 38.9, k: 'mtn', min: 80, max: 400 }, { vi: 'A Nhĩ Thái', lon: 90.0, lat: 48.2, k: 'mtn', min: 120 },
  { vi: 'Hoành Đoạn', lon: 99.0, lat: 28.5, k: 'mtn', min: 90, max: 400 }, { vi: 'Trường Sơn', lon: 105.6, lat: 18.3, k: 'mtn', min: 80, max: 400 }, { vi: 'Nam Lĩnh', lon: 112.8, lat: 24.9, k: 'mtn', max: 260 },
  { vi: 'Bột Hải', lon: 119.7, lat: 38.7, k: 'sea' }, { vi: 'Hoàng Hải', lon: 122.6, lat: 35.2, k: 'sea' }, { vi: 'Đông Hải', lon: 123.5, lat: 29.6, k: 'sea' },
  { vi: 'Biển Nhật Bản', lon: 134.5, lat: 40.0, k: 'sea', min: 100 }, { vi: 'Biển Đông', lon: 114.0, lat: 18.5, k: 'sea', min: 80 }, { vi: 'Vịnh Bengal', lon: 88.5, lat: 17.8, k: 'sea', min: 100 },
  { vi: 'Biển Ả Rập', lon: 68.0, lat: 18.5, k: 'sea', min: 120 }, { vi: 'Hồ Baikal', lon: 107.6, lat: 52.2, k: 'sea', min: 150 },
  { vi: 'Sa mạc Taklamakan', lon: 83.2, lat: 39.0, k: 'land', min: 100 }, { vi: 'Sa mạc Gobi', lon: 104.5, lat: 43.2, k: 'land', min: 100 }, { vi: 'Cao nguyên Thanh Tạng', lon: 89.5, lat: 33.0, k: 'land', min: 110 },
  { vi: 'Thảo nguyên Mông Cổ', lon: 103.5, lat: 46.8, k: 'land', min: 140 }, { vi: 'Thảo nguyên Kazakh', lon: 72.5, lat: 47.5, k: 'land', min: 140 }, { vi: 'Tây Vực', lon: 85.0, lat: 41.3, k: 'land', min: 180 },
  { vi: 'Thân Độc (Ấn Độ)', lon: 79.0, lat: 23.0, k: 'land', min: 160 }, { vi: 'Đông Doanh (Nhật Bản)', lon: 136.5, lat: 36.8, k: 'land', min: 160 }, { vi: 'Bách Việt', lon: 114.5, lat: 26.0, k: 'land', min: 120 },
  { vi: 'Cai Hạ', lon: 117.62, lat: 33.4, k: 'riv', max: 70 }, { vi: 'Ô Giang', lon: 118.35, lat: 31.85, k: 'riv', max: 70 }, { vi: 'Hồng Môn', lon: 109.25, lat: 34.42, k: 'riv', max: 70 },
  { vi: 'Hàm Dương cũ', lon: 108.82, lat: 34.42, k: 'riv', max: 70 }, { vi: 'Tỉnh Hình', lon: 113.95, lat: 38.05, k: 'riv', max: 70 }, { vi: 'Bạch Đăng (Bình Thành)', lon: 113.3, lat: 40.1, k: 'riv', max: 80 }
];

/* móc kiểm thử */
function keepVisible(p) { if (innerWidth >= 760) return; const s = map.provScreen(p); if (!s.vis || s.y > innerHeight * .4 || s.y < 70) map.focusUp(p); }
Object.assign(ui, { start, showProv: showProvWithFar, showArmy, openPanel, closePanel, closeSheet, doMove, endTurn: () => $('#endBtn').click(), sync, modalOpen: () => $('#modal').classList.contains('on'), busy: () => busy });
window.claude?.hot?.ready ? window.claude.hot.ready(() => boot()) : boot();
