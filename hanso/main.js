/* Hán Sở tranh hùng · giao diện và nối các phần: sa bàn 3D (map3d), luật chơi (game), đấu tướng (duel), âm thanh (audio) */
import { useScen } from './game.js';
import { buildWorld, newState, Game, TYPES, TYPE_VI, TYPE_ZH, COST, FOODC, BUILD, TERR, fmtT, OFFICER_LORDS, ERA_NEED, migrate } from './game.js';
import { createMap } from './map3d.js';
import { SCEN_LIST, loadScen, scenSync, ownerAt, nearProv } from './scen.js';
import { loadChron, CHRON_K } from './chron.js';
import { CX, CZ } from './geo.js';
import { PROVS, FACTIONS, GENS, CY, CARDS, ITEMS, SLOTS, FAMILIES, DUEL_SKILLS, CMD_SKILLS, POEM, BOOT_STEPS, TECHS, TECH_BRANCH, ERA_VI, RANKS, GEN_RANKS, REGIONS, TRAITS, CN_COUNT, OFFICES, NOBLE, FORGE, ARMORY, ARMORY_LINE, WORKS, GOV_TITLE, XG_SUR } from './data.js';
import { createDuel } from './duel.js';
import { RESOURCES } from './data.js';
import { REGIMES, POWERS, POLICIES, PLANKS, POL_GRP, REG_COST, POL_COST, BULK } from './polity.js';
import { UQ_VI } from './bomay.js';
import { NAMES } from './names.js';
import { DIS_TYPES, actsFor, relief } from './disaster.js';
import { createAudio } from './audio.js';

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const zhw = s => esc(s).replace(/[㐀-鿿豈-﫿]+[㐀-鿿豈-﫿，。]*/g, m => `<span lang="zh-CN">${m}</span>`);
const zl = (z, py, mean) => `<span class="zh" lang="zh-CN">${esc(z)}</span> <span class="py">${esc(py)}</span>${mean ? ` <span class="mn">· ${esc(mean)}</span>` : ''}`;
const NUMF = new Intl.NumberFormat('vi-VN'), num = n => NUMF.format(Math.round(n));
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
    await bootStep(0, 'Mở sa bàn Á – Âu: ' + PROVS.length + ' thành…');
    W = buildWorld();
    await bootStep(1, 'Đắp núi, khơi sông…');
    const chars = [...new Set(FACTIONS.map(f => f.ch).concat(XG_SUR.map(x => x[1]), GENS.map(x => [...x.zh][0])))];
    map = await createMap({ canvas: $('#gl'), labels: $('#labels'), world: W, chars, geo: GEO, base: 'v/', step: k => bootStep(2 + k, ['Nạp địa hình…', 'Tô màu lãnh thổ…', 'Dựng khung sa bàn…', 'Đặt thành trì…'][k]) });
    map.onTap(onTap);
    duel = createDuel({ renderer: map.renderer, root: $('#duel'), onStart: () => map.pause(), onEnd: () => { map.resume(); document.body.classList.remove('map-in'); void document.body.offsetWidth; document.body.classList.add('map-in'); setTimeout(() => document.body.classList.remove('map-in'), 600); }, sfx: k => audio?.sfx(k) });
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
let scen = store.get('bk_hanso_scen', 'hanso');
async function showTitle() {
  const T = $('#title'), save = store.get(SAVE, null) || window.claude?.hot?.data?.save || null;
  if (save?.scen && save.scen !== 'hanso') await loadScen(save.scen).catch(() => {});
  if (scen !== 'hanso') { try { await loadScen(scen); } catch (e) { scen = 'hanso'; } }
  const so = FACTIONS[0], han = FACTIONS[1], SCx = scenSync(scen);
  const scenSeg = `<div class="scen">${SCEN_LIST.map(x => `<button data-sc="${x.id}" class="${x.id === scen ? 'on' : ''}"><span class="z" lang="zh-CN">${x.zh}</span><b>${esc(x.vi)}</b><small>${esc(x.y)}</small></button>`).join('')}</div>`;
  T.classList.add('on'); if (typeof auto !== 'undefined' && auto.on) autoSet(false); ['#hud', '#dock', '#endBtn', '#autoBtn', '#tools'].forEach(s => { $(s).hidden = true; });
  $('#menu').innerHTML = `
    ${save && save.v >= 2 && !save.over ? `<button class="mcard" data-go="cont"><div class="seal" style="--c:${esc(colorOf(save.player, save))}" lang="zh-CN">${esc(chOf(save.player, save))}</div><div><b>Chơi tiếp</b><small>${esc(saveLabel(save))}</small></div></button>` : ''}
    ${scenSeg}${scen !== 'hanso' ? scenMenu(SCx) : `
    <button class="mcard hero" data-go="so"><div class="seal" style="--c:${so.col}" lang="zh-CN">楚</div><div><b>Hạng Vũ · Tây Sở Bá Vương</b><small>${zl('西楚霸王', 'Xī Chǔ Bàwáng')} · gia thế Võ tướng · ngựa Ô Truy, đi 2 bước mỗi tháng</small></div></button>
    <button class="mcard" data-go="han"><div class="seal" style="--c:${han.col}" lang="zh-CN">汉</div><div><b>Lưu Bang · Hán vương</b><small>${zl('汉王', 'Hàn wáng')} · áo vải đất Bái, bị dồn vào Hán Trung</small></div></button>
    <button class="mcard" data-go="officer"><div class="seal" style="--c:#4a6a3a" lang="zh-CN">辅</div><div><b>Phò tá · làm quan, làm tướng</b><small>${zl('辅佐', 'fǔzuǒ', 'giúp chúa')} · theo một vị chúa, lập công, thăng quan, được phong vương</small></div></button>
    <button class="mcard" data-go="custom"><div class="seal" style="--c:#7a6a55" lang="zh-CN">宝</div><div><b>Hào kiệt tự lập</b><small>Chọn gia thế: Thương nhân, Nho gia hoặc Võ tướng – tự gây dựng cơ đồ</small></div></button>
    <button class="mcard" data-go="other"><div class="seal" style="--c:#2a78c0" lang="zh-CN">王</div><div><b>Nước khác ở châu Á – châu Âu</b><small>18 chư hầu Trung Nguyên, La Mã, Carthage, Macedonia, Hung Nô, Âu Lạc, Nam Việt, Triều Tiên, Đông Doanh, Thân Độc, Ba Tư, Tây Á, Đông Nam Á, Siberia…</small></div></button>`}
    <button class="btn w" data-go="restore" style="margin-top:2px">Mở ván từ mã sao lưu<small>Dán mã HANSO-… đã cất để chơi tiếp</small></button>
    <div class="seg" id="diffSeg">${['Dễ', 'Thường', 'Khó'].map((t, i) => `<button data-d="${i}" class="${i === diff ? 'on' : ''}">${t}</button>`).join('')}</div>`;
  $('#title').addEventListener('pointerdown', () => { audio.wake(); if (!g) audio.music(true, 'title'); }, { once: true });
  $('#menu').onclick = async e => {
    const sc = e.target.closest('[data-sc]'); if (sc) { scen = sc.dataset.sc; store.set('bk_hanso_scen', scen); audio.sfx('ui'); return showTitle(); }
    const d = e.target.closest('[data-d]'); if (d) { diff = +d.dataset.d; store.set('bk_hanso_diff', diff); $('#diffSeg').querySelectorAll('button').forEach(b => b.classList.toggle('on', +b.dataset.d === diff)); return; }
    const b = e.target.closest('[data-go]'); if (!b) return; audio.wake(); audio.sfx('ui');
    const k = b.dataset.go;
    if (k === 'cont') return start({ load: save });
    if (k === 'restore') return restoreDlg();
    if (scen !== 'hanso' && k.startsWith('f:')) return start({ scen, faction: k.slice(2) });
    if (k === 'custom') return pickFamily();
    if (k === 'officer') return pickOfficer();
    if (k === 'other') return pickFaction();
    start({ scen, faction: k });
  };
}
function scenMenu(SCx) {
  const fc = id => SCx.facMap[id], gr = id => SCx.genMap[fc(id)?.ruler];
  const hero = id => { const f = fc(id), r = gr(id); if (!f) return ''; return `<button class="mcard ${id === SCx.heroes?.[0] ? 'hero' : ''}" data-go="f:${id}"><div class="seal" style="--c:${f.col}" lang="zh-CN">${esc(f.ch)}</div><div><b>${esc(r ? r.vi + ' · ' : '')}${esc(f.vi)}</b><small>${zl(f.zh, f.py)}${r?.bio ? ' · ' + esc(r.bio.slice(0, 90)) + (r.bio.length > 90 ? '…' : '') : ''}</small></div></button>`; };
  return `<div class="note" style="margin:0">${zl(SCx.zh, SCx.py, SCx.mean)} · ${zhw(SCx.blurb || '')}</div>${(SCx.heroes || []).map(hero).join('')}
    <button class="mcard" data-go="officer"><div class="seal" style="--c:#4a6a3a" lang="zh-CN">辅</div><div><b>Phò tá · làm quan, làm tướng</b><small>${zl('辅佐', 'fǔzuǒ', 'giúp chúa')} · theo một vị chúa, lập công, thăng quan</small></div></button>
    <button class="mcard" data-go="custom"><div class="seal" style="--c:#7a6a55" lang="zh-CN">宝</div><div><b>Hào kiệt tự lập</b><small>Chọn gia thế: Thương nhân, Nho gia hoặc Võ tướng</small></div></button>
    <button class="mcard" data-go="other"><div class="seal" style="--c:#2a78c0" lang="zh-CN">王</div><div><b>Nước khác ở châu Á – châu Âu</b><small>Chọn bất kỳ nước nào của thời này</small></div></button>`;
}
function pickFamily() {
  let fam = 'vo';
  const draw = () => {
    $('#menu').innerHTML = `<h3 style="text-align:center;margin:0">Chọn gia thế · ${zl('家世', 'jiāshì', 'dòng dõi')}</h3>
    <div class="fams">${['thuong', 'nho', 'vo'].map(k => { const F = FAMILIES[k]; return `<button class="fam ${k === fam ? 'on' : ''}" data-f="${k}"><div class="fz" style="color:${F.col}" lang="zh-CN">${F.zh}</div><b>${F.vi}</b> <span class="py">${F.py}</span><ul>${F.pros.map(x => `<li>${esc(x)}</li>`).join('')}${F.cons.map(x => `<li style="color:#e8a89a">${esc(x)}</li>`).join('')}</ul></button>`; }).join('')}</div>
    <div class="note">${zhw(FAMILIES[fam].uniq)}</div>
    <div class="note">Nơi dấy nghĩa: <b>${esc(scenSync(scen).names?.[(scenSync(scen).customStart || {})[fam]]?.[0] || PROVS[W.idx[(scenSync(scen).customStart || { thuong: 'dinhdao', nho: 'khucphu', vo: 'uyen' })[fam]]]?.vi || '')}</b>${scen === 'hanso' ? ' – ' + esc({ thuong: 'chợ lớn nhất thiên hạ', nho: 'quê Khổng Tử, đất Lỗ', vo: 'đất luyện sắt Nam Dương, cùng hào kiệt Vương Lăng' }[fam]) : ''}.</div>
    <label class="sub" for="heroName">Tên nhân vật</label><input type="text" id="heroName" maxlength="18" value="A Bảo" autocomplete="off">
    <div class="row"><button class="btn w" data-b="back">Quay lại</button><button class="btn pri w" data-b="go">Dấy nghĩa</button></div>`;
  };
  draw();
  $('#menu').onclick = e => { const f = e.target.closest('[data-f]'); if (f) { const nm = $('#heroName')?.value; fam = f.dataset.f; draw(); if (nm) $('#heroName').value = nm; return; }
    const b = e.target.closest('[data-b]'); if (!b) return; if (b.dataset.b === 'back') return showTitle(); start({ scen, mode: 'custom', family: fam, name: ($('#heroName').value || 'A Bảo').trim() || 'A Bảo' }); };
}
function pickFaction() {
  const SCx = scenSync(scen), one = f => { const r = SCx.genMap[f.ruler] || { vi: '', fam: 'vo' }; const n = PROVS.filter((p, i) => ownerAt(SCx, i) === f.id).length, tr = f.trait ? TRAITS[f.trait] : null;
    return `<button class="item" data-f="${f.id}"><div class="seal" style="--c:${f.col}" lang="zh-CN">${f.ch}</div><div class="mid"><b>${esc(f.vi)} · ${esc(r.vi)}</b><span class="sub">${zl(f.zh, f.py)} · ${n} thành · ${esc(FAMILIES[r.fam].vi)}${tr ? ` · ${esc(tr.vi)}` : ''}</span></div></button>`; };
  const RG = { ...REGIONS }; for (const f of SCx.factions) if (f.rg && !RG[f.rg]) RG[f.rg] = f.rg;
  $('#menu').innerHTML = Object.entries(RG).map(([rg, vi]) => { const L = SCx.factions.filter(f => !f.neutral && f.rg === rg && !(scen === 'hanso' && (f.id === 'so' || f.id === 'han')) && PROVS.some((p, i) => ownerAt(SCx, i) === f.id)); return L.length ? `<div class="rgh">${esc(vi)}</div><div class="list">${L.map(one).join('')}</div>` : ''; }).join('') +
    `<div class="row"><button class="btn w" data-b="back">Quay lại</button></div>`;
  $('#menu').onclick = e => { const f = e.target.closest('[data-f]'); if (f) return start({ scen, faction: f.dataset.f }); if (e.target.closest('[data-b]')) showTitle(); };
}
function pickOfficer() {
  const SCx = scenSync(scen), LORDS = SCx.officerLords || OFFICER_LORDS; let fam = 'vo', lord = LORDS[0];
  const draw = () => {
    $('#menu').innerHTML = `<h3 style="text-align:center;margin:0">Phò tá · ${zl('辅佐', 'fǔzuǒ', 'giúp chúa')}</h3>
    <div class="sub" style="text-align:center">Bắt đầu là quan nhỏ cầm vài nghìn bộ khúc. Làm theo quân lệnh, đánh thành, dâng sáng kiến để lập công – đủ công thì thăng quan, cao nhất được phong vương.</div>
    <div class="fams">${['thuong', 'nho', 'vo'].map(k => { const F = FAMILIES[k], R = RANKS[k]; return `<button class="fam ${k === fam ? 'on' : ''}" data-f="${k}"><div class="fz" style="color:${F.col}" lang="zh-CN">${F.zh}</div><b>${F.vi}</b> <span class="py">${F.py}</span><ul><li>${esc(R[0].vi)} → ${esc(R[3].vi)} → ${esc(R[5].vi)}</li><li>${esc({ vo: 'Quân lệnh: đánh thành, luyện quân', nho: 'Quân lệnh: dâng sáng kiến, đánh thành', thuong: 'Quân lệnh: nộp vàng, đánh thành' }[k])}</li></ul></button>`; }).join('')}</div>
    <h3>Theo phò</h3><div class="list">${LORDS.filter(id => SCx.facMap[id]).map(id => { const f = SCx.facMap[id], r = SCx.genMap[f.ruler] || { vi: '' }; return `<button class="item ${id === lord ? 'on' : ''}" data-l="${id}" style="${id === lord ? 'border-color:var(--gold);background:#2b1f17' : ''}"><div class="seal" style="--c:${f.col}" lang="zh-CN">${f.ch}</div><div class="mid"><b>${esc(r.vi)} · ${esc(f.title)}</b><span class="sub">${esc(f.vi)} · ${zl(f.zh, f.py)} · ${PROVS.filter(p => p.o === id).length} thành</span></div></button>`; }).join('')}</div>
    <label class="sub" for="heroName">Tên nhân vật</label><input type="text" id="heroName" maxlength="18" value="A Bảo" autocomplete="off">
    <div class="row"><button class="btn w" data-b="back">Quay lại</button><button class="btn pri w" data-b="go">Xin theo phò</button></div>`;
  };
  draw();
  $('#menu').onclick = e => { const nm = $('#heroName')?.value; const f = e.target.closest('[data-f]'), l = e.target.closest('[data-l]');
    if (f || l) { if (f) fam = f.dataset.f; if (l) lord = l.dataset.l; draw(); if (nm) $('#heroName').value = nm; return; }
    const b = e.target.closest('[data-b]'); if (!b) return; if (b.dataset.b === 'back') return showTitle(); start({ scen, mode: 'officer', family: fam, lord, name: ($('#heroName').value || 'A Bảo').trim() || 'A Bảo' }); };
}
function saveLabel(s) { const sc = scenSync(s.scen), m0 = sc.m0 + s.turn - 1, k = Math.floor((m0 - 1) / 12), y = sc.bc ? sc.y0 - k : sc.y0 + k, m = ((m0 - 1) % 12) + 1; const n = s.P.filter(p => p.o === s.player).length; return `${sc.id !== 'hanso' ? sc.vi + ' · ' : ''}${facName(s.player, s)} · tháng ${m} năm ${y}${sc.bc ? ' TCN' : ''} · ${n} thành`; }
const facDef = (id, s) => scenSync(s?.scen).facMap[id] || FACTIONS.find(f => f.id === id);
const facName = (id, s) => id === 'ta' && s?.custom ? s.custom.fac.vi : facDef(id, s)?.vi || id;
const colorOf = (id, s) => id === 'ta' ? (s?.custom?.fac.col || '#f4efe2') : facDef(id, s)?.col || '#888';
const chOf = (id, s) => id === 'ta' ? '宝' : facDef(id, s)?.ch || '?';

/* ---------- bắt đầu ván ---------- */
async function start(opt) {
  $('#title').classList.remove('on'); map.orbit(false); map.showLabels(true);
  let sc; try { sc = await loadScen(opt.load?.scen || opt.scen || 'hanso'); } catch (e) { toast('Chưa nạp được thời đại này.'); return showTitle(); } await loadChron(sc.id); useScen(sc); map.setCultures?.(PROVS.map((p, i) => { const o = ownerAt(sc, i); return o === 'neu' ? '' : (sc.facMap?.[o]?.culture || ''); })); map.setFactions(sc.factions, [...sc.factions.map(f => f.ch), ...XG_SUR.map(x => x[1]), ...sc.gens.map(x => [...(x.zh || '?')][0]), ...Object.values(NAMES).flatMap(P => (P.west ? P.giv : P.sur).map(x => [...x[1]][0])), ...Object.values(opt.load?.xg || {}).map(x => x.ch)]);
  if (opt.load) { S = migrate(opt.load); if (!S) { toast('Ván lưu hỏng, không mở được.'); return showTitle(); } } else { S = newState(W, { ...opt, scen: sc.id, diff, seed: (Date.now() & 0xfffffff) }); }
  $('#ribbon').hidden = false;
  g = new Game(W, S, io);
  window.__hanso.g = g; window.__hanso.S = S;
  ['#hud', '#dock', '#endBtn', '#autoBtn', '#tools'].forEach(s => { $(s).hidden = false; });
  window.claude?.hot?.snapshot?.(() => ({ save: S }));
  sync(true);
  const c = g.armyOfGen(S.hero.gid) ? g.armyOfGen(S.hero.gid).p : g.capital(g.officer() ? S.off.lord : S.player);
  busy = true;   /* đang mở màn (máy quay bay tới, lời dẫn): chưa cho hết tháng */
  try { await map.focus(c, innerWidth < innerHeight ? 105 : 80, RM ? 1 : 1600);
  audio.music(true, 'map');
  if (!opt.load) { for (const a of S.A) a.mv = g.moves(a); await g.runEvents(); sync(); save(); } } finally { busy = false; }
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
  map.setHeat?.(G2 === g ? heatColors() : null);
  map.setNames?.(S2.P.map((p, i) => G2.pn(i)));
  const rd = []; for (let i = 0; i < S2.P.length; i++) for (const j of W.adj[i]) if (j > i) { const k = W.key(i, j), br = !!S2.bridge?.[k], lv = Math.min(S2.P[i].road || 0, S2.P[j].road || 0); if (br || (lv && !W.river[k])) rd.push([i, j, Math.max(lv, br ? 1 : 0), br ? 1 : 0]); }
  map.setRoads?.(rd);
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
  async disaster(d, mine) { if (g.autoRelief(d)) { ticker(`${g.offName('thuatuong')[0]} đã cứu tế ${d.vi}.`); return; } if (auto.on) { ticker(`Thiên tai: ${d.vi}.`); return; } audio.sfx('gong'); await dlgRelief(d, true); },
  async event(ev, choices, mine) { if (auto.on && mine) { ticker(`${esc(ev.title)}: ${g.offName('thuatuong')[0]} chọn “${esc(choices[0]?.t || '')}”.`); return 0; } if (auto.on) return 0; audio.sfx(['promote', 'title', 'crown', 'xungde', 'cnuni'].includes(ev.id) ? 'promote' : 'gong'); return dlgEvent(ev, choices, mine); },
  async battle(setup) { if (auto.on) return { act: 'fight' }; return dlgBattle(setup); },
  async report(rep) { if (auto.on) { ticker(`${rep.win ? 'Thắng' : 'Thua'} trận ở ${g.pn(rep.p)}.`); return; } return dlgReport(rep); },
  async captive(gid) { if (auto.on) return 'recruit'; return dlgCaptive(gid); },
  async conquer(p) { if (auto.on) return 'calm'; return dlgConquer(p); },
  async offer(f, kind, data) { if (auto.on) { const ok = ['peace', 'ally', 'trade'].includes(kind); ticker(`Sứ ${g.fac(f).vi} (${kind}): ${ok ? 'nhận' : 'từ chối'}.`); return ok; } return dlgOffer(f, kind, data); },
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
    ${pr.note ? `<div class="note">${zhw(pr.note)}</div>` : ''}${resHtml(p)}${disHtml(p)}`;
  if (here.length) bd += `<h3>Quân trong thành</h3><div class="chips">${here.map(a => `<button class="ach" data-act="army" data-id="${a.id}">${sealHtml(a.o, a.gen ? (a.gen === 'ta_hero' ? '宝' : [...g.gd(a.gen).zh][0]) : null)}${esc(a.gen ? g.gd(a.gen).vi : 'Đạo quân')} · ${fmtT(g.troops(a))}</button>`).join('')}</div>`;
  if (mine && idle.length) bd += `<h3>Tướng đang ở đây</h3><div class="chips">${idle.map(x => { const d = g.gd(x), s = S.Gn[x]; return `<button class="ach" data-act="gen" data-id="${x}">${esc(d.vi)} <span class="sub">${s.role === 'adv' ? 'mưu sĩ' : 'Thống ' + g.stat(x).tong}${s.wound ? ' · bị thương' : ''}</span></button>`; }).join('')}</div>`;
  if (mine) {
    const left = g.recCap(p) - P.rec;
    bd += `<h3>Chiêu binh · còn ${left * 1000 > 0 ? fmtT(left) : 0} tháng này</h3><div class="row">${TYPES.map(t => { const why = g.canRecruit(p, t); const c = Math.round(COST[t] * 2 * (g.famOf(S.player) === 'vo' && t === 'ky' ? .9 : 1));
      return `<button class="btn w" data-act="rec" data-t="${t}" ${why || left < 2 ? 'disabled' : ''}>+2.000 ${TYPE_VI[t]} <span lang="zh-CN">${TYPE_ZH[t][0]}</span><small>${why ? esc(why) : `${c} vàng · ${FOODC[t] * 2} lương`}</small></button>`; }).join('')}</div>
      <h3>Xây dựng</h3><div class="row">${Object.entries(BUILD).map(([k, B]) => { const done = k === 'wall' ? P.wall >= 3 : P.b[k]; if (!done && g.buildWhy?.(p, k)) return ''; return `<button class="btn w" data-act="build" data-k="${k}" ${done || P.built === S.turn ? 'disabled' : ''}>${B.vi} <span lang="zh-CN">${B.zh}</span> <span class="py">${B.py}</span><small>${done ? 'đã có' : `${g.buildCost(p, k)} vàng · ${B.eff}`}</small></button>`; }).join('')}</div>`;
    if (here.filter(a => a.o === S.player).length > 1) bd += `<div class="row"><button class="btn w" data-act="merge">Gộp các đạo quân ở đây</button></div>`;
    if (g.isRuler()) {
      const rv = W.adj[p].filter(q => W.river[W.key(p, q)]), road = P.road || 0, ri = g.workInfo('road', p), jobs = S.proj.filter(j => j.p === p || j.q === p);
      bd += `<h3>Đường sá, cầu ${zl('路桥', 'lùqiáo', 'đường và cầu')}</h3><div class="sub">Đường ở đây: <b>${['chưa có', 'đường đất nện', 'đường lát đá'][road]}</b>. Chặng nối hai thành đều có đường thì quân đi nhanh hơn (0,7 hoặc 0,5 bước). Công binh: ${S.F[S.player].eng || 0} đội, đang bận ${g.busyEng()}.${jobs.length ? ' Đang làm: ' + jobs.map(j => `${WORKS[j.k].vi.toLowerCase()} (còn ${j.t} tháng)`).join(', ') + '.' : ''}</div>
        <div class="row">${road < 2 ? `<button class="btn w" data-act="work" data-k="road" ${ri.why ? 'disabled' : ''}>${esc(WORKS[ri.k].vi)} <span lang="zh-CN">${WORKS[ri.k].zh}</span><small>${ri.why ? esc(ri.why) : `${ri.cost} vàng · ${ri.t} tháng`}</small></button>` : ''}
        ${rv.map(q => { const bi = g.workInfo('bridge', p, q); return S.bridge[W.key(p, q)] ? `<span class="tag ally">Có cầu sang ${esc(g.pn(q))}</span>` : `<button class="btn w" data-act="work" data-k="bridge" data-q="${q}" ${bi.why ? 'disabled' : ''}>Bắc cầu sang ${esc(g.pn(q))}<small>${bi.why ? esc(bi.why) : `${bi.cost} vàng · ${bi.t} tháng · qua ${esc(W.river[W.key(p, q)] || 'sông')}`}</small></button>`; }).join('')}</div>`;
      const q0 = g.quanOf(p); bd += `<div class="row"><button class="btn w" data-act="rename">Đặt tên thành<small>${P.nm ? 'Tên gốc: ' + esc(pr.vi) : 'Huyện của ta, đặt tên mới tùy ý'}</small></button>${q0 ? `<button class="btn w" data-act="court" data-tab="quan">Quận ${esc(q0.nm)}<small>${q0.gov ? 'Quận thủ ' + esc(g.gd(q0.gov).vi) : 'Chưa có quận thủ'}</small></button>` : `<button class="btn w" data-act="court" data-tab="quan">Ban bố quận huyện<small>Gom thành vào quận, cử quận thủ</small></button>`}</div>`;
    }
  } else if (g.officer() && g.friendly(S.player, o) && g.armiesAt(p, S.player).length) {
    const left = g.recCap(p) - P.rec, have = g.armiesOf(S.player).reduce((t, a) => t + g.troops(a), 0), cap = g.offCap();
    bd += `<h3>Chiêu mộ bộ khúc · ${fmtT(have)}/${fmtT(cap)} theo quân hàm</h3><div class="row">${TYPES.map(t => { const why = g.canRecruit(p, t); const c = Math.round(COST[t] * 2 * (g.famOf(S.player) === 'vo' && t === 'ky' ? .9 : 1));
      return `<button class="btn w" data-act="rec" data-t="${t}" ${why || left < 2 || have + 2 > cap ? 'disabled' : ''}>+2.000 ${TYPE_VI[t]} <span lang="zh-CN">${TYPE_ZH[t][0]}</span><small>${why ? esc(why) : have + 2 > cap ? 'Đã đủ quân theo quân hàm' : `${c} vàng của bạn · lương do chúa cấp`}</small></button>`; }).join('')}</div>`;
  } else if (o !== 'neu') bd += `<div class="row"><button class="btn w" data-act="diplo" data-f="${o}">Bang giao với ${esc(fo.vi)}</button></div>`;
  if (!mine) { const adj = g.armiesOf(S.player).filter(a => a.mv > 0 && g.reach(a)[p] === 'attack'); if (adj.length) bd += `<h3>Đạo quân của ta có thể đánh</h3><div class="chips">${adj.map(a => `<button class="ach" data-act="atk" data-id="${a.id}">${sealHtml(a.o)}${esc(a.gen ? g.gd(a.gen).vi : 'Đạo quân')} · ${fmtT(g.troops(a))}</button>`).join('')}</div>`; }
  const hd = `${sealHtml(o)}<div><h2>${esc(g.pn(p))} ${cap ? '<span class="tag vas">kinh đô</span>' : ''}</h2><div class="sub">${zl(pr.zh, pr.py)} · ${esc(fo.vi)}${o === 'neu' ? ' (chưa theo ai)' : ''} · ${esc(REGIONS[W.rg[p]] || '')}</div></div>`;
  openSheet(hd, bd); keepVisible(p);
}
async function sheetAct(act, d) {
  if (act === 'relief') { const D = (S.dis || []).find(x => x.id === +d.d); if (!D) return; await dlgRelief(D); sync(); save(); if (selP != null) showProv(selP); return; }
  if (busy || !$('#sheet').classList.contains('on')) return;   /* tấm đang đóng (trượt xuống) thì không nhận bấm */
  const p = selP;
  if (act === 'army') return showArmy(+d.id);
  if (['rec', 'build', 'merge', 'work', 'rename', 'gen', 'atk'].includes(act) && (p == null || !S.P[p])) return;   /* nút của tấm thành */
  if (act === 'rec') { const r = g.recruit(p, d.t, 2, S.player); if (r.ok) { audio.sfx('coin'); toast(`Chiêu 2.000 ${TYPE_VI[d.t].toLowerCase()} ở ${g.pn(p)}.`); } else toast(r.msg); sync(); save(); return showProv(p); }
  if (act === 'build') { const r = g.build(p, d.k); if (r.ok) { audio.sfx('build'); toast(`Đã xây ${BUILD[d.k].vi.toLowerCase()} ở ${g.pn(p)}.`); } else toast(r.msg); sync(); save(); return showProv(p); }
  if (act === 'merge') { g.merge(p, S.player); sync(); save(); return showProv(p); }
  if (act === 'work') { const r = g.work(d.k, p, d.q != null ? +d.q : undefined); toast(r.msg); if (r.ok) audio.sfx('build'); sync(); save(); return showProv(p); }
  if (act === 'rename') { const nm = await askText(`Đặt tên cho ${g.pn(p)}`, g.pn(p), 'Tên mới (để trống là về tên gốc ' + PROVS[p].vi + ')'); if (nm == null) return; const r = g.renameProv(p, nm); toast(r.ok ? `Thành nay tên ${g.pn(p)}.` : r.msg); sync(true); save(); return showProv(p); }
  if (act === 'court') return openPanel('court', null, d.tab);
  if (act === 'diplo') return openPanel('diplo', d.f);
  if (act === 'gen') return genAssign(d.id, p);
  if (act === 'atk') { const a = g.army(+d.id); return doMove(a.id, p); }
  /* đạo quân */
  const a = selA != null ? g.army(selA) : null; if (!a) return;
  if (act === 'split' || act === 'splitH') { const r = g.splitArmy(a.id, d.how || '1/2'); if (!r.ok) toast(r.msg); else toast('Đã tách thành đạo mới.'); sync(); save(); return showArmy(a.id); }
  if (act === 'mergeIn') { const r = g.mergeInto(+d.id, a.id); toast(r.ok ? 'Đã gộp quân.' : r.msg); audio.sfx(r.ok ? 'march' : 'no'); sync(); save(); return showArmy(g.army(a.id) ? a.id : r.id); }
  if (act === 'mergeAll') { for (const b of g.armiesAt(a.p, S.player)) if (b !== a) g.mergeInto(b.id, a.id); toast('Đã gộp mọi đạo ở đây.'); audio.sfx('march'); sync(); save(); return showArmy(a.id); }
  if (act === 'foldAll') { let n = 0; for (const b of g.followersOf(a)) if (b.p === a.p && g.mergeInto(b.id, a.id).ok) n++; toast(n ? `Gộp ${n} đạo theo vào chủ lực.` : 'Chưa có đạo theo nào đứng cùng chỗ.'); sync(); save(); return showArmy(a.id); }
  if (act === 'reinf') { const r = g.recruit(a.p, d.t, 2, S.player, a.id); if (r.ok) { audio.sfx('coin'); toast(`Bổ sung 2.000 ${g.typeName(a.o, d.t).toLowerCase()} vào đạo quân.`); } else toast(r.msg); sync(); save(); return showArmy(a.id); }
  if (act === 'garr') { const r = g.garrison(a.id, +d.k); if (r.ok) { audio.sfx('build'); toast(`Để lại ${fmtT(r.k)} giữ ${g.pn(a.p)}.`); } else toast(r.msg); sync(); save(); return g.army(a.id) ? showArmy(a.id) : showProv(a.p); }
  if (act === 'unlead') { g.setLead(a.id, null); toast('Đạo quân tự hành.'); sync(); save(); return showArmy(a.id); }
  if (act === 'goto') { const b = g.army(+d.id); if (b) { await map.focus(b.p, Math.min(map.cam.dist, 90), 600); showArmy(b.id); } return; }
  if (act === 'gather') { busy = true; await g.gather(a); busy = false; sync(); save(); return showArmy(a.id); }
  if (act === 'lead') return chooseLeader(a);
  if (act === 'storm') { busy = true; await g.storm(a.id); busy = false; sync(); save(); if (g.army(a.id)) showArmy(a.id); else closeSheet(); if (S.over) showEnd(); return; }
  if (act === 'stop') { a.path = []; return showArmy(a.id); }
  if (act === 'cont') { busy = true; await g.advance(a, false); busy = false; sync(); save(); return showArmy(a.id); }
  if (act === 'swap') return genSwap(a);
  if (act === 'card') return openPanel('cards');
  if (act === 'far') { const to = +d.to, r = g.path(a.o, a.p, to); if (!r) return toast('Không có đường đi tới đó.'); a.path = r; busy = true; await g.advance(a, false); busy = false; sync(); save(); return g.army(a.id) ? showArmy(a.id) : closeSheet(); }
}
async function chooseLeader(a) {
  const L = g.armiesOf(S.player).filter(b => b !== a && b.gen && !b.lead && g.cmdCap(b) > 0).map(b => ({ b, d: b.p === a.p ? 0 : (g.path(S.player, a.p, b.p) || []).length || 99, n: g.followersOf(b).length, c: g.cmdCap(b) })).sort((x, y) => x.d - y.d);
  if (!L.length) return toast('Chưa có chủ lực nào: cần một đạo có tướng từ Hiệu úy trở lên (phong ở Triều đình), hoặc chủ tướng.');
  const k = await modal(`<h2>Theo chủ lực nào?</h2><div class="sub">Đạo này sẽ tự hành quân về chỗ chủ lực, cùng xuất trận khi chủ lực đánh. Muốn gộp hẳn thì đi tới cùng thành rồi bấm Gộp.</div>
    <div class="list" style="margin-top:8px">${L.map((x, i) => `<button class="item" data-r="${i}" ${x.n >= x.c ? 'disabled' : ''}>${sealHtml(x.b.o, aCh(x.b))}<div class="mid"><b>${esc(aName(x.b))} · ${fmtT(g.troops(x.b))}</b><span class="sub">${esc(g.pn(x.b.p))} · ${x.d === 0 ? 'cùng thành' : x.d === 99 ? 'không có đường' : x.d + ' chặng'} · đang cầm ${x.n}/${x.c} đạo theo</span></div></button>`).join('')}</div><div class="row"><button class="btn w" data-r="-1">Thôi</button></div>`);
  if (k == null || k === '-1') return showArmy(a.id);
  const r = g.setLead(a.id, L[+k].b.id); toast(r.msg || ''); if (r.ok) { busy = true; await g.gather(L[+k].b); busy = false; } sync(); save(); showArmy(a.id);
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
  if (!a) { const ok = await confirmDlg(`Chưa có đạo quân ở ${g.pn(p)}. Chiêu 2.000 bộ binh làm đạo quân mới cho ${d.vi}?`, 'Chiêu và giao quân'); if (!ok) return; const r = g.recruit(p, 'bo', 2); if (!r.ok) return toast(r.msg); a = g.army(r.army); }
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
const fmv = v => String(Math.round(v * 10) / 10).replace('.', ',');
const aName = a => a.gen ? g.gd(a.gen).vi : 'Đạo quân';
const aCh = a => a.gen ? (a.gen === 'ta_hero' ? '宝' : [...g.gd(a.gen).zh][0]) : null;
function showArmy(id) {
  const a = g.army(id); if (!a) return closeSheet();
  selA = id; selP = null; map.select(a.p); map.selectArmy(id);
  const mine = a.o === S.player, f = g.fac(a.o), gn = a.gen ? g.gd(a.gen) : null, s = a.gen ? g.stat(a.gen) : null, here = S.P[a.p];
  const bes = here.o !== a.o && g.atWar(a.o, here.o), L = a.lead ? g.army(a.lead) : null, fol = g.followersOf(a);
  let bd = `<div class="troops">${TYPES.map(t => `<div class="st"><small>${esc(g.typeName(a.o, t))} <span lang="zh-CN">${t === 'no' && g.hasGun(a.o) ? '铳手' : TYPE_ZH[t][0]}</span> <span class="py">${t === 'no' && g.hasGun(a.o) ? 'chòngshǒu' : TYPE_ZH[t][1]}</span></small><b>${fmtT(a.t[t])}</b></div>`).join('')}</div>
    <div class="stats"><div class="st"><small>Sĩ khí</small><b>${Math.round(a.mor)}</b><div class="bar"><i style="width:${a.mor}%"></i></div></div><div class="st"><small>Bước đi</small><b>${mine ? fmv(a.mv) + '/' + g.moves(a) : g.moves(a)}</b></div>
    <div class="st"><small>Võ · Thống</small><b>${s ? s.wu + ' · ' + s.tong : '–'}</b></div><div class="st"><small>Ở</small><b style="font-size:14px">${esc(g.pn(a.p))}</b></div></div>`;
  const tags = []; if (a.buff.phaphu) tags.push('Phá phủ trầm chu'); if (a.buff.boithuy) tags.push('Bối thủy nhất chiến'); if (a.buff.amdo) tags.push('Ám độ Trần Thương'); if (a.buff.banh && a.buff.banh >= S.turn) tags.push('Trận Bành Thành ×1,4'); if (a.buff.bietco && a.buff.bietco >= S.turn) tags.push('Bá Vương biệt Cơ ×1,5'); if (bes) tags.push('Đang vây thành');
  if (a.wnd > .05) tags.push(`Thương binh ${fmtT(a.wnd)}`); if (L) tags.push('Theo chủ lực ' + aName(L)); if (fol.length) tags.push(`Chủ lực · ${fol.length}/${g.cmdCap(a)} đạo theo`);
  if (tags.length) bd += `<div>${tags.map(t => `<span class="tag ${/Thương|Theo|Chủ lực/.test(t) ? 'ally' : 'war'}">${esc(t)}</span>`).join('')}</div>`;
  if (gn) bd += `<div class="note">${zhw(gn.bio || '')}</div>`;
  if (mine) {
    const r = g.reach(a); map.setFlags(r);
    if (a.path.length) map.setPath([a.p, ...a.path]); else map.setPath(null);
    bd += `<div class="sub" style="margin-top:6px">${a.mv > .01 ? 'Chạm ô <b style="color:#8fe39a">xanh</b> để hành quân, ô <b style="color:#ff8a70">đỏ</b> để tấn công. Thành xa hơn: chạm thành rồi chọn “Hành quân nhiều tháng”. Đường sá làm quân đi xa hơn.' : 'Tháng này đạo quân đã hết bước đi.'}</div><div class="row">`;
    if (bes) bd += `<button class="btn pri w" data-act="storm">Công thành ${esc(g.pn(a.p))}<small>Tường ${here.wall}, thủ binh ${fmtT(here.gar)}</small></button>`;
    if (a.path.length) bd += `<button class="btn w" data-act="cont" ${a.mv > .01 ? '' : 'disabled'}>Đi tiếp theo lệnh</button><button class="btn w" data-act="stop">Huỷ lệnh hành quân</button>`;
    bd += `<button class="btn w" data-act="swap">Đổi tướng</button><button class="btn w" data-act="card">Dùng mưu kế</button></div>`;
    /* điều quân 调兵 */
    const others = g.armiesAt(a.p, S.player).filter(b => b !== a), ownCity = here.o === S.player;
    bd += `<h3>Điều quân ${zl('调兵', 'diàobīng', 'điều động quân')}</h3>`;
    if (others.length) bd += `<div class="sub">Cùng đóng ở ${esc(g.pn(a.p))}: gộp vào đạo này để thành một khối lớn (tướng giỏi nhất cầm quân).</div><div class="chips">${others.map(b => `<button class="ach" data-act="mergeIn" data-id="${b.id}">${sealHtml(b.o, aCh(b))}Gộp ${esc(aName(b))} · ${fmtT(g.troops(b))}</button>`).join('')}${others.length > 1 ? `<button class="ach" data-act="mergeAll"><b>Gộp tất cả ở đây</b></button>` : ''}</div>`;
    const tot = g.troops(a), kinds = TYPES.filter(t => a.t[t] >= .2 && tot - a.t[t] >= .2);
    bd += `<div class="row">${tot >= .6 ? `<button class="btn w" data-act="splitH" data-how="1/2">Tách đôi<small>${fmtT(tot / 2)} thành đạo mới</small></button><button class="btn w" data-act="splitH" data-how="1/3">Tách 1/3<small>${fmtT(tot / 3)} thành đạo mới</small></button>` : ''}${kinds.map(t => `<button class="btn w" data-act="splitH" data-how="${t}">Tách riêng ${esc(g.typeName(a.o, t).toLowerCase())}<small>${fmtT(a.t[t])} · ${t === 'ky' ? 'kỵ binh đi 2 bước' : 'đạo riêng'}</small></button>`).join('')}</div>`;
    if (ownCity) { const left = g.recCap(a.p) - here.rec;
      bd += `<div class="sub">Bổ sung thẳng vào đạo này (thành còn chiêu được ${left > 0 ? fmtT(left) : 0} tháng này):</div><div class="row">${TYPES.map(t => { const why = g.canRecruit(a.p, t); return `<button class="btn w" data-act="reinf" data-t="${t}" ${why || left < 2 ? 'disabled' : ''}>+2.000 ${esc(g.typeName(a.o, t).toLowerCase())}<small>${why ? esc(why) : Math.round(COST[t] * 2) + ' vàng · ' + FOODC[t] * 2 + ' lương'}</small></button>`; }).join('')}</div>`;
      const room = g.garrisonCap(a.p) - here.gar;
      if (room > .2) bd += `<div class="row"><button class="btn w" data-act="garr" data-k="2">Để lại ${fmtT(Math.min(2, room, tot))} giữ thành<small>Thành thủ binh ${fmtT(here.gar)} → ${fmtT(here.gar + Math.min(2, room, tot))} · không tốn lương nuôi</small></button>${tot > 2.4 ? `<button class="btn w" data-act="garr" data-k="${(tot / 2).toFixed(1)}">Để lại một nửa giữ thành<small>Tối đa thêm ${fmtT(room)}</small></button>` : ''}</div>`;
    }
    /* quân đoàn: đạo theo chủ lực */
    bd += `<h3>Quân đoàn ${zl('军团', 'jūntuán', 'đạo quân lớn gồm nhiều đạo')}</h3>`;
    if (L) bd += `<div class="sub">Đạo này đang theo chủ lực <b>${esc(aName(L))}</b> (ở ${esc(g.pn(L.p))}): chủ lực đi đâu thì tự kéo theo, chủ lực xuất trận thì cùng đánh.</div><div class="row"><button class="btn w" data-act="goto" data-id="${L.id}">Xem chủ lực</button><button class="btn w" data-act="unlead">Rời quân đoàn (tự hành)</button></div>`;
    else if (fol.length) bd += `<div class="sub">Chủ lực của ${fol.length} đạo (cầm tối đa ${g.cmdCap(a)}):</div><div class="chips">${fol.map(b => `<button class="ach" data-act="goto" data-id="${b.id}">${sealHtml(b.o, aCh(b))}${esc(aName(b))} · ${fmtT(g.troops(b))} · ${esc(g.pn(b.p))}</button>`).join('')}</div><div class="row"><button class="btn w" data-act="gather">Gọi các đạo theo về đây<small>Đạo nào còn bước đi sẽ kéo về ngay</small></button><button class="btn w" data-act="foldAll">Gộp hết các đạo theo đang ở đây</button></div>`;
    else bd += `<div class="sub">${a.gen ? `Tướng ${esc(gn.vi)} chỉ huy được ${g.cmdCap(a)} đạo theo${g.cmdCap(a) ? '' : ' – phong chức Hiệu úy trở lên (mục Triều đình) để cầm quân đoàn'}.` : 'Đạo không có tướng: cho theo một chủ lực để khỏi phải điều từng đạo.'}</div><div class="row"><button class="btn w" data-act="lead">Theo một chủ lực…<small>Cùng hành quân, cùng xuất trận</small></button></div>`;
  } else { map.setFlags({}); map.setPath(null); }
  const hd = `${sealHtml(a.o, gn ? aCh(a) : null)}<div><h2>${esc(gn ? gn.vi : 'Đạo quân ' + f.vi)}</h2><div class="sub">${gn ? zl(gn.zh, gn.py) + ' · ' : ''}${esc(f.vi)} · ${fmtT(g.troops(a))} quân</div></div>`;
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
async function askText(title, val, hint) {
  const D = $('#dlg'); const pr = modal(`<h2>${esc(title)}</h2><div class="sub">${esc(hint || '')}</div><input type="text" id="askIn" maxlength="20" autocomplete="off" style="margin-top:10px"><div class="row"><button class="btn w" data-r="-">Thôi</button><button class="btn pri w" data-r="ok" id="askOk">Đồng ý</button></div>`);
  const inp = D.querySelector('#askIn'); inp.value = val || ''; let v = inp.value; inp.oninput = () => { v = inp.value; }; inp.onkeydown = e => { if (e.key === 'Enter') D.querySelector('#askOk').click(); }; setTimeout(() => { inp.focus(); inp.select(); }, 60);
  return (await pr) === 'ok' ? v : null;
}
const confirmDlg = async (msg, yes = 'Đồng ý', no = 'Thôi') => (await modal(`<div class="txt">${zhw(msg)}</div><div class="row"><button class="btn w" data-r="0">${esc(no)}</button><button class="btn pri w" data-r="1">${esc(yes)}</button></div>`)) === '1';
function cyBox(k) { const c = CY[k]; if (!c) return ''; return `<div class="cy"><div class="cz" lang="zh-CN">${esc(c.zh)}</div><div class="cp">${esc(c.py)}</div><div class="cv">${esc(c.vi)} – ${esc(c.mean)}</div><p>${zhw(c.story)}</p></div>`; }
/* ---------- tài nguyên, thiên tai ---------- */
function resHtml(p) { const L = PROVS[p].res || []; if (!L.length) return ''; const mo = S.P[p].b.mo;
  return `<div class="chips" style="margin-top:6px">${L.map(r => { const R = RESOURCES[r]; return R ? `<span class="tag ${mo ? 'ally' : ''}" title="${esc(R.eff)}">${R.ico} ${esc(R.vi)} <span lang="zh-CN">${R.zh}</span></span>` : ''; }).join('')}${mo ? '<span class="sub"> · đang khai mỏ (×2)</span>' : '<span class="sub"> · xây Khai mỏ để lấy gấp đôi</span>'}</div>`; }
function disHtml(p) { const L = (S.dis || []).filter(d => d.ps.includes(p)); if (!L.length) return '';
  return L.map(d => { const T = DIS_TYPES[d.k] || { vi: d.k }; const mine = S.P[p].o === (g.officer() ? S.off.lord : S.player);
    return `<div class="note" style="border-color:#b0553a">${T.icon || '⚠️'} <b>${esc(d.real ? d.real.vi : T.vi)}</b> · cấp ${d.sev} · còn ${d.t} tháng${d.real ? `<br><span class="sub">${zhw(d.real.text)} (${esc(d.real.src || '')})</span>` : ''}${mine && g.isRuler() ? `<div class="row"><button class="btn w" data-act="relief" data-d="${d.id}">Cứu tế 赈 (zhèn · cứu giúp)</button></div>` : ''}</div>`; }).join(''); }
async function dlgRelief(d, first) {
  const T = DIS_TYPES[d.k] || { vi: d.k }, me = g.officer() ? S.off.lord : S.player, mine = d.ps.filter(p => S.P[p].o === me), acts = g.isRuler() ? actsFor(g, d) : [];
  const html = `<h2>${T.icon || '⚠️'} ${esc(d.real ? d.real.vi : T.vi)}</h2>${T.zh ? `<div class="zhh">${zl(T.zh, T.py, T.mean)}</div>` : ''}
    <div class="txt">${d.real ? zhw(d.real.text) : zhw(T.text || '')}</div>${d.real?.src ? `<div class="sub">Ghi chép: ${esc(d.real.src)}</div>` : '<div class="sub">Tai họa ngẫu nhiên theo vùng khí hậu (không phải ghi chép sử).</div>'}
    <div class="note" style="margin-top:8px">Vùng bị nạn: <b>${esc(mine.map(p => g.pn(p)).join(', ') || 'không thuộc ta')}</b>${d.ps.length > mine.length ? ` (và ${d.ps.length - mine.length} thành nước khác)` : ''} · cấp ${d.sev} · còn ${d.t} tháng.</div>
    <div class="ch">${acts.map(a => `<button class="btn ${a.why ? '' : 'pri'}" data-r="${a.id}" ${a.why ? 'disabled' : ''}><b>${esc(a.vi)} <span lang="zh-CN">${a.zh}</span></b><small>${a.why ? esc(a.why) : `${a.cg ? a.cg + ' vàng' : ''}${a.cg && a.cf ? ' · ' : ''}${a.cf ? a.cf + ' lương' : ''}${!a.cg && !a.cf ? 'không tốn ngay' : ''} – ${zhw(a.hist)}`}</small></button>`).join('')}<button class="btn" data-r="-">${first ? 'Để xem đã' : 'Đóng'}</button></div>`;
  const k = await modal(html); if (k && k !== '-') { const r = relief(g, d, k); toast(r.msg || ''); if (r.ok) audio.sfx('build'); }
}
async function dlgEvent(ev, choices, mine) {
  const html = `<h2>${esc(ev.title)}</h2>${ev.zh ? `<div class="zhh">${zl(ev.zh, ev.py, ev.mean)}</div>` : ''}${ev.cy ? cyBox(ev.cy) : ''}<div class="txt">${zhw(ev.text)}</div>${ev.hist ? `<div class="note" style="margin-top:8px"><b>Sử thật:</b> ${zhw(ev.hist)}</div>` : ''}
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
  const html = `<h2>${att ? 'Tiến đánh' : 'Bị tấn công'} · ${esc(g.pn(st.p))}</h2><div class="sub">${zl(pr.zh, pr.py)} · ${esc(TERR[W.terr[st.p]].vi)}</div>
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
  await modal(`<div class="res-big ${win ? 'win' : 'lose'}">${win ? 'Đại thắng!' : 'Thất bại'}</div><div style="text-align:center"><b>${esc(g.pn(rep.p))}</b> <span class="sub">${zl(pr.zh, pr.py)}</span></div>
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
  return await modal(`<h2>Chiếm được ${esc(g.pn(p))}!</h2><div class="zhh">${zl(PROVS[p].zh, PROVS[p].py)}</div><div class="txt">Dân trong thành đang lo sợ (dân tâm ${Math.round(P.loy)}). Xử trí thế nào?</div>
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
function tabs(list, cur) { const T = $('#pTabs'); T.innerHTML = list.map(([k, t]) => `<button data-tab="${k}" class="${k === cur ? 'on' : ''}">${t}</button>`).join(''); T.style.display = list.length ? '' : 'none';
  const on = T.querySelector('.on'); if (on && T.scrollWidth > T.clientWidth) T.scrollLeft = Math.max(0, on.offsetLeft - (T.clientWidth - on.offsetWidth) / 2); tabFade(); }
function tabFade() { const T = $('#pTabs'); T.classList.toggle('ov', T.scrollLeft + T.clientWidth < T.scrollWidth - 4); }
$('#pTabs').addEventListener('scroll', tabFade, { passive: true });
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
        <span class="sub">${a ? 'Cầm ' + fmtT(g.troops(a)) + ' quân ở ' + esc(g.pn(a.p)) : st.at >= 0 ? 'Đang ở ' + esc(g.pn(st.at)) : ''}${st.wound ? ' · bị thương' : ''}${st.role !== 'ruler' ? ` · lòng trung ${Math.round(st.loyal)}` : ''}</span></div>
        <div class="r">${st.role !== 'ruler' ? `<button class="btn" data-pa="reward" data-g="${x}">Ban thưởng<small>100 vàng</small></button>` : ''}${st.role !== 'ruler' && !g.officer() && GEN_RANKS[(st.rk ?? -1) + 1] ? `<button class="btn" data-pa="genrank" data-g="${x}">Phong ${esc(GEN_RANKS[(st.rk ?? -1) + 1].vi)}<small>${GEN_RANKS[(st.rk ?? -1) + 1].cost} vàng · cần cấp ${GEN_RANKS[(st.rk ?? -1) + 1].lvl}</small></button>` : ''}${a ? `<button class="btn" data-pa="goto" data-a="${a.id}">Xem</button>` : ''}</div></div>`; }).join('')}</div>
        <div class="sub" style="margin-top:8px">Tướng có lòng trung dưới 15 dễ bỏ sang nước khác. Mưu sĩ giỏi (Trí từ 85) giúp có mưu kế nhanh hơn.</div>`;
    } else {
      B.innerHTML = `<h3>Đang dùng</h3><div class="list">${Object.entries(SLOTS).map(([k, v]) => { const it = ITEMS[H.eq[k]]; return `<div class="item"><div class="mid"><b>${esc(v)}: ${it ? esc(it.vi) : '<span class="sub">trống</span>'}</b>${it ? `<span class="sub">${zl(it.zh, it.py, it.mean)} · ${bonTxt(it.bon)}</span>` : ''}</div></div>`; }).join('')}</div>
        <h3>Hành trang</h3>${H.bag.length ? `<div class="list">${H.bag.map(id => { const it = ITEMS[id]; return `<div class="item"><div class="mid"><b>${esc(it.vi)}</b><span class="sub">${zl(it.zh, it.py, it.mean)} · ${esc(SLOTS[it.slot])} · ${bonTxt(it.bon)}</span></div><button class="btn" data-pa="equip" data-i="${id}">Dùng</button></div>`; }).join('')}</div>` : '<div class="sub">Chưa có gì. Chiếm thành, thắng đấu tướng và sự kiện gia thế sẽ có đồ quý.</div>'}`;
    }
  } else if (panelView === 'armies') {
    $('#pTitle').innerHTML = `${zl('兵', 'bīng', 'quân')} · Các đạo quân`; tabs([], null);
    const L = g.armiesOf(pl), byP = {}; L.forEach(a => (byP[a.p] = byP[a.p] || []).push(a));
    const tot = L.reduce((t, a) => t + g.troops(a), 0), idle = L.filter(a => a.mv > .01).length, multi = Object.values(byP).filter(x => x.length > 1).length;
    const row = (a, sub) => { const Ld = a.lead ? g.army(a.lead) : null, fo = g.followersOf(a);
      return `<button class="item${sub ? ' fol' : ''}" data-pa="goto" data-a="${a.id}">${sealHtml(pl, aCh(a))}<div class="mid"><b>${sub ? '↳ ' : ''}${esc(aName(a))}${fo.length ? ` <span class="tag ally">chủ lực · ${fo.length}/${g.cmdCap(a)}</span>` : ''}${Ld && !sub ? ` <span class="tag">theo ${esc(aName(Ld))}</span>` : ''}</b><span class="sub">${esc(g.pn(a.p))} · bộ ${fmtT(a.t.bo)}, kỵ ${fmtT(a.t.ky)}, ${g.hasGun(pl) ? 'súng' : 'nỏ'} ${fmtT(a.t.no)}${a.wnd > .05 ? ` · thương binh ${fmtT(a.wnd)}` : ''}</span></div><div class="r"><b>${fmtT(g.troops(a))}</b><br>sĩ khí ${Math.round(a.mor)} · đi ${fmv(a.mv)}/${g.moves(a)}</div></button>`; };
    let h = `<div class="stats" style="grid-template-columns:repeat(3,minmax(0,1fr))"><div class="st"><small>Tổng quân</small><b>${fmtT(tot)}</b></div><div class="st"><small>Số đạo</small><b>${L.length}</b></div><div class="st"><small>Còn bước đi</small><b>${idle}</b></div></div>
      <details class="how"><summary>Cách điều quân cho gọn</summary><div class="sub">1. <b>Gộp</b>: các đạo đứng cùng một thành thì bấm "Gộp tất cả ở đây" (hoặc mở một đạo, chọn đạo cần gộp vào). Tướng giỏi nhất cầm khối quân lớn.<br>2. <b>Quân đoàn</b>: phong tướng làm Hiệu úy, Tướng quân, Đại tướng quân (Triều đình › Chức tước) rồi cho các đạo nhỏ "Theo chủ lực" – chủ lực đi đâu chúng kéo theo, đánh thì cùng đánh.<br>3. <b>Tách</b>: tách 1/2, 1/3 hoặc tách riêng kỵ binh (đi nhanh) để chia nhiều hướng.<br>4. <b>Bổ sung</b>: đứng trong thành của ta thì chiêu thẳng vào đạo đó.<br>5. <b>Giữ thành</b>: để lại một phần làm thủ binh – không tốn lương, giữ thành mới chiếm khỏi nổi loạn.</div></details>`;
    if (multi) h += `<div class="row"><button class="btn gold w" data-pa="mergeEvery">Gộp mọi đạo đứng cùng chỗ<small>${multi} nơi có từ 2 đạo trở lên</small></button></div>`;
    for (const p of Object.keys(byP).map(Number).sort((x, y) => byP[y].reduce((t, a) => t + g.troops(a), 0) - byP[x].reduce((t, a) => t + g.troops(a), 0))) {
      const A = byP[p].sort((x, y) => g.troops(y) - g.troops(x)), top = A.filter(a => !a.lead || !A.some(b => b.id === a.lead));
      h += `<div class="rgh" style="display:flex;justify-content:space-between;align-items:center;gap:8px"><span>${esc(g.pn(p))} · ${A.length} đạo · ${fmtT(A.reduce((t, a) => t + g.troops(a), 0))}</span>${A.length > 1 ? `<button class="btn" data-pa="mergeAt" data-p="${p}" style="min-height:34px;padding:4px 10px">Gộp tất cả</button>` : ''}</div><div class="list">`;
      for (const a of top) { h += row(a, false); for (const b of A.filter(x => x.lead === a.id)) h += row(b, true); }
      h += '</div>';
    }
    B.innerHTML = L.length ? h : '<div class="sub">Chưa có đạo quân nào. Vào một thành để chiêu binh.</div>';
  } else if (panelView === 'cities') {
    $('#pTitle').innerHTML = `${zl('城', 'chéng', 'thành')} · Thành trì & kho`; panelTab = panelTab || 'list'; tabs([['list', 'Thành trì'], ['kho', 'Kho & chợ lương']], panelTab);
    if (panelTab === 'list' && g.officer()) {
      const O = S.off, L = g.provsOf(O.lord).sort((a, b) => S.P[b].lvl - S.P[a].lvl);
      B.innerHTML = `<div class="note">Bạn chưa có đất phong: các thành thuộc ${esc(g.fac(O.lord).vi)}. Được phong vương thì chúa cắt cho vài thành gần nơi bạn đóng quân.</div><div class="list">${L.map(p => { const P = S.P[p]; return `<button class="item" data-pa="prov" data-p="${p}"><div class="mid"><b>${esc(g.pn(p))}${P.siege ? ' <span class="tag war">bị vây</span>' : ''}</b><span class="sub">${zl(PROVS[p].zh, PROVS[p].py)} · cấp ${P.lvl} · tường ${P.wall}</span></div><div class="r">thủ ${fmtT(P.gar)}</div></button>`; }).join('')}</div>`;
    } else if (panelTab === 'list') {
      const L = g.provsOf(pl).sort((a, b) => S.P[b].lvl - S.P[a].lvl);
      B.innerHTML = `<div class="list">${L.map(p => { const P = S.P[p]; return `<button class="item" data-pa="prov" data-p="${p}"><div class="mid"><b>${esc(g.pn(p))} ${S.F[pl].cap === p ? '<span class="tag vas">kinh đô</span>' : ''}${P.siege ? '<span class="tag war">bị vây</span>' : ''}</b><span class="sub">${zl(PROVS[p].zh, PROVS[p].py)} · cấp ${P.lvl} · tường ${P.wall}</span></div><div class="r">dân tâm <b style="color:${P.loy < 25 ? '#ff8a70' : 'inherit'}">${Math.round(P.loy)}</b><br>thủ ${fmtT(P.gar)}</div></button>`; }).join('')}</div>`;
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
    if (panelArg === '__cmp') { B.innerHTML = cmpHtml(); return; }
    if (panelArg && S.F[panelArg]?.alive) return renderDiplo(panelArg);
    const L = g.facIds.filter(f => f !== pl && f !== 'neu' && S.F[f].alive).sort((a, b) => g.provsOf(b).length - g.provsOf(a).length);
    const row = f => { const fo = g.fac(f), r = Math.round(g.rel(pl, f)); return `<button class="item" data-pa="dip" data-f="${f}">${sealHtml(f)}<div class="mid"><b>${esc(fo.vi)} · ${esc(g.gd(S.F[f].ruler)?.vi || '')}</b><span class="sub">${g.provsOf(f).length} thành · quân ${fmtT(g.power(f))}</span><div>${relTags(f)}</div></div><div class="r">quan hệ<br><b style="color:${r < -20 ? '#ff8a70' : r > 30 ? '#8fe39a' : 'inherit'}">${r > 0 ? '+' : ''}${r}</b></div></button>`; };
    const near = new Set(); g.provsOf(g.officer() ? S.off.lord : pl).forEach(p => W.adj[p].forEach(q => near.add(S.P[q].o)));
    const first = L.filter(f => near.has(f) || g.atWar(pl, f) || S.F[pl].ally[f]);
    B.innerHTML = `<div class="row"><button class="btn gold w" data-pa="cmp">📊 So sánh các nước<small>Nước đã bang giao, đồng minh, chư hầu: xem thu nhập, quân, sáng kiến, phát triển</small></button></div>` + (g.officer() ? `<div class="note">Bạn là bề tôi của ${esc(g.fac(S.off.lord).vi)}: chiến hay hòa do chúa quyết. Kẻ thù của chúa là kẻ thù của bạn.</div>` : '') +
      (first.length ? `<div class="rgh">Láng giềng, đồng minh, kẻ thù</div><div class="list">${first.map(row).join('')}</div>` : '') +
      Object.entries(REGIONS).map(([rg, vi]) => { const R = L.filter(f => !first.includes(f) && (g.fac(f).rg || 'tn') === rg); return R.length ? `<div class="rgh">${esc(vi)}</div><div class="list">${R.map(row).join('')}</div>` : ''; }).join('');
  } else if (panelView === 'cards') {
    $('#pTitle').innerHTML = `${zl('谋', 'móu', 'mưu')} · Mưu lược`; panelTab = panelTab || 'cards'; tabs([['cards', 'Mưu kế'], ['tech', 'Sáng kiến']], panelTab);
    if (panelTab === 'tech') { B.innerHTML = techHtml(); return; }
    const every = g.cardEvery(pl);
    B.innerHTML = `<div class="sub">Mỗi mưu kế là một thành ngữ gắn với sử Hán Sở. Cứ ${every} tháng mưu sĩ dâng thêm 1 kế (tối đa ${g.cardMax(pl)}). ${F.cards.length ? '' : 'Hiện chưa có kế nào.'}</div>
      <div class="grid2" style="margin-top:8px">${F.cards.map((c, i) => { const C = CARDS[c], y = CY[C.cy]; return `<button class="card" data-pa="card" data-i="${i}"><div class="cz" lang="zh-CN">${esc(y.zh)}</div><div class="cp">${esc(y.py)}</div><div class="cv">${esc(y.vi)}</div><p>${esc(C.eff)}</p></button>`; }).join('')}</div>`;
  } else if (panelView === 'court') {
    $('#pTitle').innerHTML = `${zl('朝', 'cháo', 'triều')} · Triều đình`; panelTab = panelTab || 'bo';
    tabs([['bo', 'Bộ máy'], ['uq', 'Ủy quyền'], ['the', 'Thể chế'], ['quan', 'Hành chính'], ['tk', 'Thống kê'], ['tuoc', 'Chức tước'], ['ren', 'Đội rèn'], ['cong', 'Công binh']], panelTab);
    if (!g.isRuler()) { B.innerHTML = `<div class="note">Bạn đang phò tá ${esc(g.fac(S.off.lord).title)}: triều đình, quận huyện, đội rèn, công binh do chúa điều hành. Được phong vương hoặc tự lập thì bạn có triều đình riêng.</div>`; return; }
    B.innerHTML = courtHtml(panelTab);
  } else if (panelView === 'log') {
    $('#pTitle').innerHTML = `${zl('史', 'shǐ', 'sử')} · Sử ký`; panelTab = panelTab || 'news'; tabs([['news', 'Tin tức'], ['bn', 'Biên niên'], ['cy', 'Sổ thành ngữ'], ['help', 'Cách chơi']], panelTab);
    if (panelTab === 'news') B.innerHTML = `<div class="list">${S.log.slice(0, 80).map(l => `<div class="item" style="padding:8px 10px"><div class="mid"><span class="sub">${esc(g.dateVi(l.t).s)}</span><br>${zhw(l.s)}</div></div>`).join('')}</div>`;
    else if (panelTab === 'cy') { const ks = Object.keys(CY), got = ks.filter(k => S.cy[k]); B.innerHTML = `<div class="sub">Đã gặp ${got.length}/${ks.length} thành ngữ. Thành ngữ mới mở khi gặp sự kiện, dùng mưu kế, ra chiêu.</div><div class="list" style="margin-top:8px">${ks.map(k => { const c = CY[k]; return S.cy[k] ? `<div class="cy" style="margin:0"><div class="cz" lang="zh-CN">${esc(c.zh)}</div><div class="cp">${esc(c.py)}</div><div class="cv">${esc(c.vi)} – ${esc(c.mean)}</div><p>${zhw(c.story)}</p></div>` : `<div class="item"><div class="mid sub">？？？ – chưa gặp</div></div>`; }).join('')}</div>`; }
    else if (panelTab === 'bn') B.innerHTML = chronHtml();
    else B.innerHTML = HELP;
  }
}
/* ---------- triều đình ---------- */
const people = () => g.gensOf(S.player).filter(x => x !== S.F[S.player].ruler && x !== S.hero.gid);
const statTxt = x => { const t = g.stat(x); return `Võ ${t.wu} · Thống ${t.tong} · Trí ${t.tri} · Chính ${t.chinh}`; };
const pct = k => Math.round(k * 100) + '%';
const FXL = { gold: ['Vàng', '%'], food: ['Lương', '%'], upk: ['Nuôi quân', '%'], loy: ['Dân tâm', ''], revolt: ['Nổi loạn', '%'], sk: ['Sáng kiến/tháng', ''], army: ['Sức đánh', '%'], rec: ['Giá chiêu binh', '%'], cap: ['Quân chiêu được', '%'],
  pres: ['Danh vọng/tháng', ''], diplo: ['Ngoại giao', ''], office: ['Hiệu lực quan triều', '%'], gov: ['Hiệu lực quận thủ', '%'], hire: ['Giá chiêu hiền', '%'], works: ['Giá công trình', '%'], dis: ['Thiên tai', '%'], relAll: ['Quan hệ mọi nước/tháng', ''], warPres: ['Mất danh vọng khi tuyên chiến', ''] };
const fxTxt = fx => Object.entries(fx || {}).filter(([, v]) => v).map(([k, v]) => { const [l, u] = FXL[k] || [k, '']; const n = u === '%' ? Math.round(v * 100) : +v.toFixed(1); return `${l} ${n > 0 ? '+' : '−'}${Math.abs(n)}${u}`; }).join(' · ');
function polityHtml() {
  const F = S.F[S.player], R = REGIMES[F.reg] || REGIMES.quanchu, Pw = POWERS[F.pow] || POWERS.taptrung, tc = g.techCount(S.player);
  const card = (id, X, cur, act) => { const why = cur ? '' : g.regWhy(id); return `<div class="tk ${cur ? 'have' : X.need && tc < X.need ? 'lock' : ''}"><div class="tz" lang="zh-CN">${esc(X.zh)}</div><div><span class="py">${esc(X.py)}</span>${X.warn ? ' <span class="tag war">cảnh báo</span>' : ''}</div><div class="tv">${esc(X.vi)}</div><div class="sub">${esc(X.mean || '')}</div><div class="te">${esc(fxTxt(X.fx)) || 'tùy cương lĩnh'}</div><div class="th">${zhw(X.hist)}</div>
    ${cur ? '<div class="sub" style="color:#8fe39a">✓ Đang theo</div>' : `<button class="btn ${why ? '' : 'pri'}" data-pa="${act}" data-id="${id}" ${why ? 'disabled' : ''}>Cải cách<small>${why ? esc(why) : REG_COST + ' vàng · dân tâm −10 lúc đầu'}</small></button>`}</div>`; };
  let h = `<div class="note">Đang theo <b>${esc(R.vi)}</b> ${zl(R.zh, R.py)} · ${esc(Pw.vi)}. Tổng hiệu ứng: ${esc(fxTxt(g.gk(S.player))) || 'không'}. Đổi thể chế tốn ${REG_COST} vàng, dân xáo trộn (dân tâm −10), 12 tháng mới đổi tiếp. Thể chế hiện đại là phần "vượt thời đại" tưởng tượng – cần nhiều sáng kiến.</div>`;
  if (F.reg === 'dangta') { const pt = F.party || {}; h += `<h3>Đảng của bạn</h3><div class="item"><div class="mid"><b><span lang="zh-CN">${esc(pt.ch || '宝')}</span> ${esc(pt.nm || 'Đảng Ā Bǎo')}</b><span class="sub">Cương lĩnh: ${(pt.planks || []).map(k => PLANKS[k] ? `${PLANKS[k].vi} ${PLANKS[k].zh} (${PLANKS[k].py})` : '').join(' · ')}</span></div><div class="r"><button class="btn" data-pa="party">Sửa</button></div></div>`; }
  for (const [grp, nm] of [['cu', 'Thể chế truyền thống'], ['moi', 'Thể chế hiện đại (vượt thời đại)']]) h += `<h3>${nm}</h3><div class="grid2">${Object.entries(REGIMES).filter(([, X]) => X.grp === grp).map(([id, X]) => card(id, X, F.reg === id, 'reg')).join('')}</div>`;
  h += `<h3>Phân quyền</h3><div class="grid2">${Object.entries(POWERS).map(([id, X]) => card(id, X, F.pow === id, 'pow')).join('')}</div>`;
  h += `<h3>Chính sách · ${F.pol.length}/${g.polSlots()} ${zl('政策', 'zhèngcè', 'chính sách')}</h3><div class="sub">Mỗi chính sách ${POL_COST} vàng khi ban hành; bãi bỏ không tốn. Có Tam tỉnh lục bộ, Dân chủ, Lập hiến hoặc Thừa tướng giỏi thì thêm chỗ.</div>`;
  for (const [gk, gn] of Object.entries(POL_GRP)) h += `<div class="rgh">${esc(gn)}</div><div class="grid2">${Object.entries(POLICIES).filter(([, X]) => X.g === gk).map(([id, X]) => { const on = F.pol.includes(id), why = on ? '' : g.polWhy(id);
    return `<div class="tk ${on ? 'have' : ''}"><div class="tz" lang="zh-CN">${esc(X.zh)}</div><div><span class="py">${esc(X.py)}</span></div><div class="tv">${esc(X.vi)}</div><div class="sub">${esc(X.mean)}</div><div class="te">${esc(fxTxt(X.fx))}</div><div class="th">${zhw(X.hist)}</div>
      <button class="btn ${on ? '' : why ? '' : 'pri'}" data-pa="pol" data-id="${id}" ${!on && why ? 'disabled' : ''}>${on ? 'Bãi bỏ' : 'Ban hành'}<small>${on ? 'đang áp dụng' : why ? esc(why) : POL_COST + ' vàng'}</small></button></div>`; }).join('')}</div>`;
  return h;
}
async function partyDlg() {
  const F = S.F[S.player], pt = F.party || { nm: 'Đảng Ā Bǎo', ch: '宝', planks: ['dansinh', 'phuquoc', 'khaitri'] }; const sel = new Set(pt.planks || []);
  const D = $('#dlg'); const p = modal(`<h2>Đảng tự soạn</h2><div class="sub">Đặt tên đảng, một chữ Hán làm biểu tượng, chọn đúng 3 điều cương lĩnh.</div>
    <div class="row"><input id="ptNm" maxlength="30" style="flex:2;min-width:0;padding:10px;border-radius:10px;border:1px solid var(--line);background:#120d0a;color:var(--ink)"><input id="ptCh" maxlength="2" lang="zh-CN" style="width:64px;padding:10px;border-radius:10px;border:1px solid var(--line);background:#120d0a;color:var(--ink);text-align:center"></div>
    <div class="list" id="ptPk" style="margin-top:8px">${Object.entries(PLANKS).map(([k, X]) => `<label class="item"><input type="checkbox" value="${k}" ${sel.has(k) ? 'checked' : ''}><div class="mid"><b>${esc(X.vi)} <span lang="zh-CN">${X.zh}</span> <span class="py">${X.py}</span></b><span class="sub">${esc(fxTxt(X.fx))}</span></div></label>`).join('')}</div>
    <div class="row"><button class="btn w" data-r="-">Thôi</button><button class="btn pri w" data-r="ok">Lưu</button></div>`);
  const nm = D.querySelector('#ptNm'), ch = D.querySelector('#ptCh'); nm.value = pt.nm; ch.value = pt.ch; let val = { nm: pt.nm, ch: pt.ch, planks: [...sel] };
  nm.oninput = () => { val.nm = nm.value; }; ch.oninput = () => { val.ch = ch.value; };
  D.querySelectorAll('#ptPk input').forEach(c => { c.onchange = () => { const on = [...D.querySelectorAll('#ptPk input:checked')].map(x => x.value); if (on.length > 3) { c.checked = false; return toast('Chỉ chọn 3 điều.'); } val.planks = on; }; });
  if ((await p) !== 'ok') return null; if (val.planks.length !== 3) { toast('Cần chọn đúng 3 điều cương lĩnh.'); return null; } return val;
}
/* ---------- phần 5: hành chính theo thể chế, thống kê, xây hàng loạt ---------- */
const scopePs = sc => sc === 'all' ? g.provsOf(S.player) : sc.startsWith('t:') ? g.tinhProvs(S.gov.tinh.find(t => t.id === +sc.slice(2)) || { qs: [] }) : (S.gov.quan.find(q => q.id === +sc.slice(2))?.ps || []);
const sb = 'min-height:34px;padding:4px 10px';
function headRow(t, hd) { const [slot, vi, zh, py, st] = hd, gid = t.h[slot]; return `<div class="item" style="padding:8px 10px"><div class="mid"><b><span lang="zh-CN">${zh}</span> ${esc(vi)} <span class="py">${esc(py)}</span></b><span class="sub">${gid ? `<b style="color:#f0dfc2">${esc(g.gd(gid).vi)}</b> · ${esc({ chinh: 'Chính', tri: 'Trí', tong: 'Thống' }[st])} ${g.stat(gid)[st]}` : '<i>còn trống</i>'}</span></div>
  <div class="r"><button class="btn" data-pa="headT" data-t="${t.id}" data-s="${slot}" style="${sb}">${gid ? 'Đổi' : 'Cử'}</button>${gid ? ` <button class="btn" data-pa="unheadT" data-t="${t.id}" data-s="${slot}" style="${sb}">Bãi</button>` : ''}</div></div>`; }
function quanBlock(q, A, pl) {
  return `<details class="how" style="margin:6px 0"><summary>${esc(A.L2[0])} ${esc(q.nm)} · ${q.ps.length} thành${q.gov ? ' · ' + esc(A.L2h[0]) + ' ' + esc(g.gd(q.gov).vi) : ''}</summary>
    <div class="row" style="margin:6px 0"><button class="btn" data-pa="renQ" data-q="${q.id}" style="${sb}">Đổi tên</button><button class="btn" data-pa="govQ" data-q="${q.id}" style="${sb}">${q.gov ? 'Đổi ' : 'Cử '}${esc(A.L2h[0])}</button><button class="btn" data-pa="moveQ" data-q="${q.id}" style="${sb}">Sang ${esc(A.L1[0].toLowerCase())} khác</button><button class="btn" data-pa="bulkDlg" data-sc="q:${q.id}" style="${sb}">Xây cả ${esc(A.L2[0].toLowerCase())}</button></div>
    <div class="list">${q.ps.map(p => `<div class="item" style="padding:6px 10px"><div class="mid"><b>${esc(g.pn(p))}${S.P[p].nm ? ` <span class="sub">(${esc(PROVS[p].vi)})</span>` : ''}${S.F[pl].cap === p ? ' <span class="tag vas">kinh đô</span>' : ''}</b><span class="sub">cấp ${S.P[p].lvl} · dân tâm ${Math.round(S.P[p].loy)} · ${['chưa có đường', 'đường nện', 'đường đá'][S.P[p].road || 0]}</span></div>
      <div class="r"><button class="btn" data-pa="renP" data-p="${p}" style="${sb}">Đặt tên</button> <button class="btn" data-pa="moveP" data-p="${p}" style="${sb}">Chuyển</button></div></div>`).join('')}</div></details>`; }
function adminHtml() {
  const pl = S.player, A = g.adm(), R = REGIMES[S.F[pl].reg] || REGIMES.quanchu, G = S.gov, my = g.provsOf(pl), free = my.filter(p => !g.quanOf(p)), noT = G.quan.filter(q => !g.tinhOfQ(q.id));
  let h = `<div class="note">Theo thể chế <b>${esc(R.vi)}</b>: cấp lớn nhất là <b>${esc(A.L1[0])}</b> ${zl(A.L1[1], A.L1[2])}, dưới là <b>${esc(A.L2[0])}</b> ${zl(A.L2[1], A.L2[2])}, dưới nữa là thành. Đứng đầu mỗi ${esc(A.L1[0].toLowerCase())}: ${A.heads.map(x => `${esc(x[1])} ${zl(x[2], x[3])}`).join(' và ')}; đứng đầu ${esc(A.L2[0].toLowerCase())}: ${esc(A.L2h[0])} ${zl(A.L2h[1], A.L2h[2])}. Đổi thể chế thì tên cấp và chức danh đổi theo; thể chế hiện đại có bộ máy mạnh hơn.<br><span class="sub">${zhw(A.hist || '')}</span></div>
    <div class="sub">Người đứng đầu ${esc(A.L1[0].toLowerCase())} giỏi thì các thành trong đó thu nhiều hơn, dân yên hơn, ít nổi loạn, xây hàng loạt rẻ hơn; người giỏi Thống thì chiêu được nhiều quân hơn. Tướng giữ chức vẫn cầm quân được.</div>`;
  if (free.length || noT.length) h += `<div class="row"><button class="btn gold w" data-pa="banboT">Ban bố ${esc(A.L1[0].toLowerCase())} – ${esc(A.L2[0].toLowerCase())}<small>Tự xếp ${free.length ? free.length + ' thành vào ' + A.L2[0].toLowerCase() + ', ' : ''}gom ${A.L2[0].toLowerCase()} kề nhau thành ${A.L1[0].toLowerCase()} (sửa lại được)</small></button></div>`;
  for (const t of G.tinh) { const ps = g.tinhProvs(t), st = g.statsOf(ps);
    h += `<div class="card2" style="border:1px solid var(--line);border-radius:14px;padding:10px;margin:10px 0;background:#1d1611">
      <div style="display:flex;justify-content:space-between;gap:6px;align-items:center;flex-wrap:wrap"><b style="font-size:16px">${esc(A.L1[0])} ${esc(t.nm)}</b><span class="sub">${t.qs.length} ${esc(A.L2[0].toLowerCase())} · ${ps.length} thành · phát triển ${st.dev}/100</span></div>
      <div class="prog" style="margin:6px 0"><i style="width:${st.dev}%"></i></div>
      <div class="row" style="margin:4px 0"><button class="btn" data-pa="renT" data-t="${t.id}" style="${sb}">Đổi tên</button><button class="btn" data-pa="bulkDlg" data-sc="t:${t.id}" style="${sb}">Xây cả ${esc(A.L1[0].toLowerCase())}</button><button class="btn" data-pa="roads" data-sc="t:${t.id}" style="${sb}">Làm đường cả ${esc(A.L1[0].toLowerCase())}</button></div>
      <div class="list">${A.heads.map(hd => headRow(t, hd)).join('')}</div>
      ${t.qs.map(id => G.quan.find(q => q.id === id)).filter(Boolean).map(q => quanBlock(q, A, pl)).join('')}</div>`; }
  if (noT.length) h += `<h3>Chưa thuộc ${esc(A.L1[0].toLowerCase())} nào</h3>${noT.map(q => quanBlock(q, A, pl)).join('')}`;
  if (!G.quan.length && !free.length) h += '<div class="sub">Chưa có thành nào.</div>';
  return h;
}
const HEAT = [['loy', 'Dân tâm'], ['gold', 'Thu vàng'], ['dev', 'Phát triển'], ['road', 'Đường sá']];
function statsHtml() {
  const pl = S.player, A = g.adm(), my = g.provsOf(pl), all = g.statsOf(my), BN = k => BUILD[k];
  const chip = (t, bad) => `<span class="tag ${bad ? 'war' : ''}" style="margin:2px">${t}</span>`;
  let h = `<div class="stats" style="grid-template-columns:repeat(3,minmax(0,1fr))"><div class="st"><small>Thành</small><b>${my.length}</b></div><div class="st"><small>Thu tại chỗ/tháng</small><b>${num(all.g)} 🪙</b></div><div class="st"><small>Lương/tháng</small><b>${num(all.fo)}</b></div>
    <div class="st"><small>Dân tâm TB</small><b>${Math.round(all.loy)}</b></div><div class="st"><small>Thành bất ổn</small><b style="${all.unrest ? 'color:#ff8a70' : ''}">${all.unrest}</b></div><div class="st"><small>Có đường</small><b>${my.length ? Math.round(all.road / my.length * 100) : 0}%</b></div></div>
    <div class="sub">Phát triển cả nước: <b>${all.dev}/100</b> · mỏ đang khai ${all.mo}/${all.res} thành có tài nguyên · ${all.dis} thành đang gặp thiên tai · hàng chờ công binh: ${S.queue?.length || 0} việc.</div>
    <h3>Tô bản đồ theo chỉ số</h3><div class="row">${HEAT.map(([k, v]) => `<button class="btn" data-pa="heat" data-m="${k}" style="${sb}">${v}</button>`).join('')}<button class="btn" data-pa="heat" data-m="" style="${sb}">Tắt</button></div>
    <h3>Xây hàng loạt cả nước</h3><div class="sub">Mỗi nút xây công trình đó ở mọi thành còn thiếu (thành nào tháng này đã xây thì để tháng sau). Có ${esc(A.L1[0].toLowerCase())} và người đứng đầu chỉ đạo thì rẻ hơn tới 15%.</div>
    <div class="grid2">${BULK.map(k => { const I = g.bulkInfo(k, my); return `<button class="btn ${I.n && S.F[pl].gold >= I.cost ? 'pri' : ''}" data-pa="bulk" data-k="${k}" data-sc="all" ${I.n ? '' : 'disabled'}>${esc(BN(k).vi)} <span lang="zh-CN">${BN(k).zh}</span><small>${I.n ? `${I.n} thành · ${I.cost} vàng` : 'không còn thành cần xây'}</small></button>`; }).join('')}
      <button class="btn" data-pa="roads" data-sc="all">Làm đường cả nước<small>đưa vào hàng chờ công binh</small></button></div>`;
  if (!S.gov.tinh.length) return h + `<div class="note" style="margin-top:10px">Chưa có ${esc(A.L1[0].toLowerCase())}. Vào thẻ Hành chính, bấm "Ban bố" để chia nước thành ${esc(A.L1[0].toLowerCase())} – ${esc(A.L2[0].toLowerCase())}, rồi xem ${esc(A.L1[0].toLowerCase())} nào còn yếu ở đây.</div>`;
  const rows = S.gov.tinh.map(t => ({ t, ps: g.tinhProvs(t) })).map(x => ({ ...x, st: g.statsOf(x.ps) })).sort((a, b) => a.st.dev - b.st.dev);
  h += `<h3>${esc(A.L1[0])} yếu nhất lên đầu</h3>`;
  for (const { t, ps, st } of rows) {
    const heads = A.heads.filter(hd => !t.h[hd[0]]), probs = [];
    if (heads.length) probs.push(chip(`thiếu ${heads.map(x => x[1]).join(', ')}`, 1));
    if (st.unrest) probs.push(chip(`${st.unrest} thành bất ổn`, 1)); if (st.dis) probs.push(chip(`${st.dis} thành gặp thiên tai`, 1));
    if (st.road < ps.length) probs.push(chip(`${ps.length - st.road} thành chưa có đường`)); for (const [k, n] of Object.entries(st.miss)) if (n) probs.push(chip(`${n} thành thiếu ${BN(k).vi.toLowerCase()}`));
    if (st.res > st.mo) probs.push(chip(`${st.res - st.mo} mỏ chưa khai`));
    const acts = []; const wk = Object.entries(st.miss).sort((a, b) => b[1] - a[1])[0];
    if (heads.length) acts.push(`<button class="btn" data-pa="headT" data-t="${t.id}" data-s="${heads[0][0]}" style="${sb}">Cử ${esc(heads[0][1])}</button>`);
    if (wk && wk[1]) { const I = g.bulkInfo(wk[0], ps); if (I.n) acts.push(`<button class="btn pri" data-pa="bulk" data-k="${wk[0]}" data-sc="t:${t.id}" style="${sb}">Xây ${esc(BN(wk[0]).vi.toLowerCase())} ${I.n} thành · ${I.cost}</button>`); }
    if (st.road < ps.length) acts.push(`<button class="btn" data-pa="roads" data-sc="t:${t.id}" style="${sb}">Làm đường</button>`);
    acts.push(`<button class="btn" data-pa="bulkDlg" data-sc="t:${t.id}" style="${sb}">Xây khác…</button>`);
    h += `<div style="border:1px solid ${st.dev < 45 ? '#b0553a' : 'var(--line)'};border-radius:14px;padding:10px;margin:8px 0;background:#1d1611">
      <div style="display:flex;justify-content:space-between;gap:6px;flex-wrap:wrap"><b>${esc(A.L1[0])} ${esc(t.nm)}</b><span class="sub">phát triển <b style="color:${st.dev < 45 ? '#ff8a70' : st.dev < 70 ? '#f0c060' : '#8fe39a'}">${st.dev}</b>/100</span></div>
      <div class="prog" style="margin:6px 0"><i style="width:${st.dev}%"></i></div>
      <div class="sub">${ps.length} thành · thu ${num(st.g)} vàng, ${num(st.fo)} lương/tháng · dân tâm TB ${Math.round(st.loy)} (thấp nhất ${Math.round(st.loyMin)}) · quân giữ ${fmtT(st.gar)}</div>
      <div style="margin:6px 0">${probs.join('') || chip('ổn')}</div><div class="row">${acts.join('')}</div></div>`;
  }
  return h;
}
async function bulkDlg(sc) {
  const ps = scopePs(sc), A = g.adm(), nm = sc === 'all' ? 'cả nước' : sc.startsWith('t:') ? A.L1[0] + ' ' + (S.gov.tinh.find(t => t.id === +sc.slice(2))?.nm || '') : A.L2[0] + ' ' + (S.gov.quan.find(q => q.id === +sc.slice(2))?.nm || '');
  const k = await modal(`<h2>Xây hàng loạt · ${esc(nm)}</h2><div class="sub">${ps.length} thành · vàng hiện có ${num(S.F[S.player].gold)}</div><div class="list" style="margin-top:8px">${BULK.map(b => { const I = g.bulkInfo(b, ps); return `<button class="item" data-r="${b}" ${I.n ? '' : 'disabled'}><div class="mid"><b>${esc(BUILD[b].vi)} <span lang="zh-CN">${BUILD[b].zh}</span> <span class="py">${BUILD[b].py}</span></b><span class="sub">${I.n ? `${I.n} thành chưa có · ${I.cost} vàng` : 'đã đủ hoặc không xây được ở đây'} · ${esc(BUILD[b].eff)}</span></div></button>`; }).join('')}
    <button class="item" data-r="road"><div class="mid"><b>Đường sá</b><span class="sub">đưa mọi thành chưa có đường vào hàng chờ công binh</span></div></button></div><div class="row"><button class="btn w" data-r="-">Đóng</button></div>`);
  if (!k || k === '-') return; const r = k === 'road' ? g.queueRoads(ps) : g.bulkBuild(k, ps); toast(r.msg); if (r.ok) audio.sfx('build'); sync(); save();
}
let heatM = '';
function heatColors() {
  if (!heatM || !g) return null; const pl = S.player, my = g.provsOf(pl), out = new Array(S.P.length).fill(null); let mx = 1;
  const val = p => { const P = S.P[p]; if (heatM === 'loy') return P.loy / 100; if (heatM === 'road') return (P.road || 0) / 2; if (heatM === 'gold') return g.provBase(p).g; return (P.loy / 100 + ['market', 'farm', 'yquan', 'hoccung'].filter(k => P.b[k]).length / 4 + (P.road ? 1 : 0)) / 3; };
  const v = my.map(val); if (heatM === 'gold') mx = Math.max(1, ...v);
  my.forEach((p, i) => { const t = Math.max(0, Math.min(1, v[i] / mx)); const r = t < .5 ? 220 : Math.round(220 - (t - .5) * 2 * 140), gg = t < .5 ? Math.round(60 + t * 2 * 150) : 210; out[p] = '#' + [r, gg, 70].map(x => x.toString(16).padStart(2, '0')).join(''); });
  return out;
}
function courtHtml(tab) {
  const pl = S.player, F = S.F[pl], G = S.gov;
  if (tab === 'the') return polityHtml();
  if (tab === 'uq') return uqHtml();
  if (tab === 'bo') {
    const one = id => { const O = OFFICES[id], h = g.offHolder(id), k = g.offK(id), N = g.offName(id), np = h ? g.postsOf(h).length : 0;
      return `<div class="item"><div class="mid"><b><span lang="zh-CN">${N[1]}</span> ${esc(N[0])} <span class="py">${esc(N[2])}</span></b>${N[0] !== O.vi ? `<span class="sub">thời xưa: ${esc(O.vi)} ${zl(O.zh, O.py)}</span>` : ''}<span class="sub">${esc(O.mean)} · ${esc(O.eff)}</span>
        <span class="th">${zhw(O.hist)}</span><span class="sub">${h ? `<b style="color:#f0dfc2">${esc(g.gd(h).vi)}</b> (${esc(O.st === 'tong' ? 'Thống' : O.st === 'tri' ? 'Trí' : 'Chính')} ${g.stat(h)[O.st]}) · hiệu lực ${pct(k)}${np > 1 ? ` · kiêm ${np} chức` : ''}` : '<i>còn trống</i>'}</span></div>
        <div class="r"><button class="btn" data-pa="appoint" data-o="${id}">${h ? 'Đổi người' : 'Bổ nhiệm'}</button>${h ? `<button class="btn" data-pa="dismiss" data-o="${id}" style="margin-top:4px">Bãi chức</button>` : ''}</div></div>`; };
    const hc = g.hireCost(), wait = 3 - (S.turn - (G.hien ?? -99)), E = g.exam(), ew = g.examWhy(), P = g.party();
    return `<div class="note">Bộ máy Tần – Hán: <b>Tam công</b> ${zl('三公', 'sān gōng', 'ba quan lớn nhất')} và <b>Cửu khanh</b> ${zl('九卿', 'jiǔ qīng', 'chín bộ')}. Giao chức cho tướng hoặc mưu sĩ – người giỏi đúng việc (Chính, Trí, Thống) thì hiệu lực cao. Một người kiêm được nhiều chức (tối đa theo Chính, Trí); kiêm càng nhiều thì mỗi chức làm kém đi. Tướng giữ chức vẫn cầm quân. Các ghế cấp dưới (tỉnh, quận) bộ máy tự cử – xem thẻ Ủy quyền.</div>
      <div class="row"><button class="btn gold w" data-pa="hire" ${wait > 0 || F.gold < hc ? 'disabled' : ''}>Chiêu hiền đãi sĩ ${zl('招贤', 'zhāoxián', 'chiêu mộ người tài')}<small>${wait > 0 ? `Còn ${wait} tháng nữa mới chiêu tiếp` : `${hc} vàng · có thêm một hiền sĩ hoặc dũng sĩ ở kinh đô`}</small></button></div>
      <div class="row"><button class="btn gold w" data-pa="exam" ${ew ? 'disabled' : ''}>Mở kỳ ${esc(E.vi)} ${zl(E.zh, E.py, E.mean)}<small>${ew ? esc(ew) : `${g.examCost()} vàng · chọn 1–5 người tài, học cung càng nhiều càng giỏi, có khi gặp kỳ tài`}</small></button></div>
      <div class="sub">${zhw(E.hist)} Người tài: ${Object.keys(S.xg).length}/${g.staffCap()}.</div>
      ${P ? `<h3>${esc(P.vi)} ${zl(P.zh, P.py)}</h3><div class="sub">Bệ hạ là ${esc(P.head[0])} ${zl(P.head[1], P.head[2])}; chỉ cần cử 3 ghế dưới đây, cấp dưới bộ máy đảng tự lo.</div><div class="list">${P.posts.map(([k, vi, zh, py, st, eff]) => { const h = g.dangHolder(k);
        return `<div class="item"><div class="mid"><b><span lang="zh-CN">${zh}</span> ${esc(vi)} <span class="py">${esc(py)}</span></b><span class="sub">${esc(eff)}</span><span class="sub">${h ? `<b style="color:#f0dfc2">${esc(g.gd(h).vi)}</b> (${st === 'tri' ? 'Trí' : 'Chính'} ${g.stat(h)[st]}) · hiệu lực ${pct(g.dangK(k))}` : '<i>còn trống</i>'}</span></div>
        <div class="r"><button class="btn" data-pa="dangSet" data-o="${k}" data-st="${st}">${h ? 'Đổi người' : 'Cử'}</button>${h ? `<button class="btn" data-pa="dangOff" data-o="${k}" style="margin-top:4px">Bãi</button>` : ''}</div></div>`; }).join('')}</div>` : ''}
      <h3>Tam công ${zl('三公', 'sān gōng')}</h3><div class="list">${Object.keys(OFFICES).filter(k => OFFICES[k].g === 'tc').map(one).join('')}</div>
      <h3>Cửu khanh ${zl('九卿', 'jiǔ qīng')}</h3><div class="list">${Object.keys(OFFICES).filter(k => OFFICES[k].g === 'ck').map(one).join('')}</div>`;
  }
  if (tab === 'tuoc') {
    const L = people().sort((a, b) => (S.Gn[b].tuoc ? 1 : 0) - (S.Gn[a].tuoc ? 1 : 0) || g.stat(b).tong - g.stat(a).tong);
    return `<div class="note">Phong <b>chức võ</b> cho tướng để cầm quân đoàn (Hiệu úy 1 đạo theo, Tướng quân 2, Đại tướng quân 3), phong <b>tước</b> cho bất kỳ ai để giữ lòng trung: Quan nội hầu, Liệt hầu (có đất phong – thành đó nộp ít vàng hơn), Vương (từ bậc Bá vương; "vua khác họ" mạnh nhưng là con dao hai lưỡi).</div>
      <div class="list">${L.map(x => { const st = S.Gn[x], d = g.gd(x), rk = st.rk != null ? GEN_RANKS[st.rk] : null, nr = GEN_RANKS[(st.rk ?? -1) + 1], tu = st.tuoc ? NOBLE[st.tuoc] : null, po = g.postOf(x);
        const nt = Object.keys(NOBLE).find(k => !st.tuoc || Object.keys(NOBLE).indexOf(k) > Object.keys(NOBLE).indexOf(st.tuoc));
        return `<div class="item"><div class="mid"><b>${esc(d.vi)} <span class="sub">${zl(d.zh, d.py)}</span></b><span class="sub">${st.role === 'adv' ? 'mưu sĩ' : 'tướng'} · cấp ${st.lvl} · ${statTxt(x)} · trung ${Math.round(st.loyal)}</span>
          <div>${rk ? `<span class="tag vas"><span lang="zh-CN">${rk.zh}</span> ${esc(rk.vi)}</span>` : ''}${tu ? `<span class="tag vas"><span lang="zh-CN">${tu.zh}</span> ${esc(tu.vi)}${st.fief != null ? ' · đất ' + esc(g.pn(st.fief)) : ''}</span>` : ''}${po ? `<span class="tag ally">${esc(po.vi)}</span>` : ''}</div></div>
          <div class="r">${st.role !== 'adv' && nr ? `<button class="btn" data-pa="genrank" data-g="${x}">Phong ${esc(nr.vi)}<small>${nr.cost} vàng · cấp ${nr.lvl}+</small></button>` : ''}${nt ? `<button class="btn" data-pa="noble" data-g="${x}" data-n="${nt}" style="margin-top:4px">Phong ${esc(NOBLE[nt].vi)}<small>${NOBLE[nt].cost} vàng</small></button>` : ''}</div></div>`; }).join('') || '<div class="sub">Chưa có ai dưới trướng. Chiêu hiền ở thẻ Bộ máy.</div>'}</div>
      <div class="sub" style="margin-top:8px">${esc(NOBLE.vuong.hist)}</div>`;
  }
  if (tab === 'quan') return adminHtml();
  if (tab === 'tk') return statsHtml();
  if (tab === 'ren') {
    const lv = F.forge || 0, fw = g.forgeWhy();
    let h = `<div class="note">Đội rèn ${zl('铁匠营', 'tiějiàng yíng', 'doanh thợ rèn')} chế giáp, binh khí, máy công thành cho cả quân. Nâng đội rèn (cần công xưởng và sáng kiến) để chế đồ tốt hơn – lên tới bom ${zl('震天雷', 'zhèntiānléi', 'chấn thiên lôi')} và súng ${zl('火铳', 'huǒchòng', 'hỏa súng')}. Công xưởng: ${g.xuongN(pl)} · giảm giá ${pct(1 - g.costK(pl))}.</div>
      <div class="ladder">${FORGE.map((N, i) => `<div class="item ${i < lv ? 'done' : i === lv ? 'cur' : ''}"><div class="mid"><b>Bậc ${i + 1}: <span lang="zh-CN">${N.zh}</span> ${esc(N.vi)} <span class="py">${esc(N.py)}</span></b><span class="sub">cần ${N.xuong} công xưởng${N.need ? ' · sáng kiến ' + esc(TECHS[N.need].vi) : ''}</span></div><div class="r">${i < lv ? '✓' : i === lv ? `<button class="btn ${fw ? '' : 'pri'}" data-pa="forge" ${fw ? 'disabled' : ''}>Nâng<small>${fw ? esc(fw) : g.forgeCost() + ' vàng'}</small></button>` : ''}</div></div>`).join('')}</div>`;
    for (const [line, vi] of Object.entries(ARMORY_LINE)) {
      const have = F.arm?.[line] || 0, why = g.armWhy(pl, line);
      h += `<h3>${esc(vi)}</h3><div class="grid2">${ARMORY[line].map((it, i) => `<div class="tk ${i < have ? 'have' : i > have ? 'lock' : ''}"><div class="tz" lang="zh-CN">${esc(it.zh)}</div><div><span class="py">${esc(it.py)}</span> <span class="era e${Math.min(3, it.fg - 1)}">đội rèn ${it.fg}</span></div><div class="tv">${esc(it.vi)}</div>
        <div class="te">${it.k ? `${esc(line === 'no' ? 'Cung nỏ' : vi)} +${Math.round(it.k * 100)}%` : ''}${it.wall ? `Tường địch −${Math.round(it.wall * 100)}% khi ta công` : ''}${it.siege ? ' · công thành ×1,2' : ''}${it.gun ? ' · nỏ binh thành súng thủ' : ''}</div><div class="th">${zhw(it.hist || '')}</div>
        ${i < have ? '<div class="sub" style="color:#8fe39a">✓ Đã có</div>' : i === have ? `<button class="btn ${why ? '' : 'pri'}" data-pa="arm" data-l="${line}" ${why ? 'disabled' : ''}>Chế tạo<small>${why ? esc(why) : g.armCost(pl, line) + ' vàng'}</small></button>` : ''}</div>`).join('')}</div>`;
    }
    return h;
  }
  /* công binh */
  const busyN = g.busyEng(), my = g.provsOf(pl);
  let h = `<div class="note">Công binh ${zl('工兵', 'gōngbīng', 'lính làm công trình')} làm đường đất nện, đường lát đá (cần sáng kiến Trì đạo) và bắc cầu qua sông lớn. Hai thành nối nhau đều có đường thì quân đi một chặng chỉ mất 0,7 bước (đường đá 0,5) – đạo quân đi được xa hơn mỗi tháng. Có cầu thì vượt sông không bị trừ sức khi đánh.</div>
    <div class="stats" style="grid-template-columns:repeat(3,minmax(0,1fr))"><div class="st"><small>Đội công binh</small><b>${F.eng || 0}/${g.engMax()}</b></div><div class="st"><small>Đang bận</small><b>${busyN}</b></div><div class="st"><small>Cầu đã bắc</small><b>${Object.keys(S.bridge).length}</b></div></div>
    <div class="row"><button class="btn gold w" data-pa="eng" ${(F.eng || 0) >= g.engMax() || !g.xuongN(pl) || F.gold < g.engCost() ? 'disabled' : ''}>Lập thêm đội công binh<small>${!g.xuongN(pl) ? 'Cần ít nhất 1 công xưởng' : (F.eng || 0) >= g.engMax() ? 'Xây thêm công xưởng để nuôi thêm đội' : g.engCost() + ' vàng'}</small></button></div>`;
  const jobs = S.proj.filter(j => j.f === pl); if (jobs.length) h += `<h3>Đang làm</h3><div class="list">${jobs.map(j => `<div class="item" style="padding:8px 10px"><div class="mid"><b>${esc(WORKS[j.k].vi)} <span lang="zh-CN">${WORKS[j.k].zh}</span></b><span class="sub">${esc(g.pn(j.p))}${j.q != null ? ' – ' + esc(g.pn(j.q)) : ''} · còn ${j.t} tháng</span><div class="prog"><i style="width:${Math.round((1 - j.t / j.t0) * 100)}%"></i></div></div></div>`).join('')}</div>`;
  h += `<h3>Đường trong nước</h3><div class="list">${my.sort((a, b) => (S.P[a].road || 0) - (S.P[b].road || 0) || S.P[b].lvl - S.P[a].lvl).map(p => { const I = g.workInfo('road', p); return `<div class="item" style="padding:8px 10px"><div class="mid"><b>${esc(g.pn(p))}</b><span class="sub">${['chưa có đường', 'đường đất nện', 'đường lát đá'][S.P[p].road || 0]}</span></div><div class="r">${(S.P[p].road || 0) < 2 ? `<button class="btn" data-pa="work" data-k="road" data-p="${p}" ${I.why ? 'disabled' : ''} title="${esc(I.why)}">${esc(WORKS[I.k].vi)}<small>${I.why ? esc(I.why) : I.cost + ' vàng · ' + I.t + ' tháng'}</small></button>` : '✓'}</div></div>`; }).join('')}</div>`;
  const rv = []; for (const p of my) for (const q of W.adj[p]) { const k = W.key(p, q); if (W.river[k] && !S.bridge[k] && !rv.some(x => x.k === k)) rv.push({ p, q, k }); }
  if (rv.length) h += `<h3>Sông cần cầu</h3><div class="list">${rv.slice(0, 14).map(x => { const I = g.workInfo('bridge', x.p, x.q); return `<div class="item" style="padding:8px 10px"><div class="mid"><b>${esc(g.pn(x.p))} – ${esc(g.pn(x.q))}</b><span class="sub">qua ${esc(W.river[x.k] || 'sông')}</span></div><div class="r"><button class="btn" data-pa="work" data-k="bridge" data-p="${x.p}" data-q="${x.q}" ${I.why ? 'disabled' : ''}>Bắc cầu<small>${I.why ? esc(I.why) : I.cost + ' vàng · ' + I.t + ' tháng'}</small></button></div></div>`; }).join('')}</div>`;
  return h;
}
async function pickPerson(title, filter, statKey) {
  const L = people().filter(filter || (() => true)).sort((a, b) => (statKey ? g.stat(b)[statKey] - g.stat(a)[statKey] : 0));
  if (!L.length) { toast('Chưa có ai phù hợp. Chiêu hiền ở thẻ Bộ máy.'); return null; }
  const k = await modal(`<h2>${esc(title)}</h2><div class="list" style="margin-top:8px">${L.map((x, i) => { const po = g.postOf(x), ar = g.armyOfGen(x); return `<button class="item" data-r="${i}"><div class="mid"><b>${esc(g.gd(x).vi)} <span class="sub">${zl(g.gd(x).zh, g.gd(x).py)}</span></b><span class="sub">${S.Gn[x].role === 'adv' ? 'mưu sĩ' : 'tướng'} · ${statTxt(x)}${po ? ' · đang là ' + esc(po.vi) : ''}${ar ? ' · đang cầm quân' : ''} · giữ ${g.postsOf(x).length}/${g.maxPosts(x)} chức</span></div></button>`; }).join('')}</div><div class="row"><button class="btn w" data-r="-1">Thôi</button></div>`);
  return k == null || k === '-1' ? null : L[+k];
}
async function pickProvince(title, list) {
  const k = await modal(`<h2>${esc(title)}</h2><div class="list" style="margin-top:8px">${list.map((p, i) => `<button class="item" data-r="${i}"><div class="mid"><b>${esc(g.pn(p))}</b><span class="sub">cấp ${S.P[p].lvl} · ${esc(g.quanOf(p) ? 'quận ' + g.quanOf(p).nm : '')}</span></div></button>`).join('')}</div><div class="row"><button class="btn w" data-r="-1">Thôi</button></div>`);
  return k == null || k === '-1' ? null : list[+k];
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
  if (!g.known(f) && !war) acts.push(['bg', 'Đặt bang giao', '60 vàng · cử sứ thần thường trú, xem được số liệu nước này']);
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
    ${facStatHtml(f)}<div>${relTags(f)}</div>${r ? `<div class="note">${zhw(r.bio || '')}</div>` : ''}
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
  else if (a === 'mergeAt') { const r = g.merge(+d.p, pl); toast(r.ok ? `Đã gộp quân ở ${g.pn(+d.p)}.` : 'Không có gì để gộp.'); audio.sfx('march'); sync(); }
  else if (a === 'mergeEvery') { let n = 0; for (const p of new Set(g.armiesOf(pl).map(x => x.p))) if (g.armiesAt(p, pl).length > 1 && g.merge(p, pl).ok) n++; toast(`Đã gộp quân ở ${n} nơi.`); audio.sfx('march'); sync(); }
  else if (a === 'goto') { closePanel(); const ar = g.army(+d.a); if (ar) { await map.focus(ar.p, Math.min(map.cam.dist, 80), 700); showArmy(ar.id); } return; }
  else if (a === 'prov') { closePanel(); await map.focus(+d.p, Math.min(map.cam.dist, 80), 700); showProvWithFar(+d.p); return; }
  else if (a === 'buy' || a === 'sell') { const r = g.market(a); toast(r.msg); if (r.ok) audio.sfx('coin'); }
  else if (a === 'dip') { panelArg = d.f; }
  else if (a === 'dipback') { panelArg = null; }
  else if (a === 'diplo' && d.k === 'bg') { const r = g.bangGiao(d.f); toast(r.msg || ''); audio.sfx(r.ok ? 'ok' : 'no'); sync(); save(); }
  else if (a === 'diplo') { if (d.k === 'rebel') return panelAct('rebel', d); if (d.k === 'war' && !(await confirmDlg(`Tuyên chiến với ${g.fac(d.f).vi}?`, 'Tuyên chiến'))) return; const r = g.diplo(d.f, d.k); toast(r.msg || ''); audio.sfx(r.ok ? 'ok' : 'no'); sync(); save(); }
  else if (a === 'bribe') { const r = g.bribeGen(d.g); toast(r.msg || (r.ok ? 'Mua chuộc thành công!' : 'Mua chuộc thất bại.')); sync(); save(); }
  else if (a === 'card') return cardUse(S.F[pl].cards[+d.i]);
  else if (a === 'adopt') { const r = g.adopt(d.t); toast(r.ok ? `${TECHS[d.t].vi}: ${r.msg}` : r.msg); audio.sfx(r.ok ? 'tech' : 'no'); sync(); }
  else if (a === 'deliver') { const r = g.offDeliver(+d.n); toast(r.ok ? 'Đã nộp vàng vào ngân khố.' : r.msg); if (r.ok) audio.sfx('coin'); }
  else if (a === 'rebel') { if (!(await confirmDlg('Tự lập: chiếm thành nơi chủ tướng đang đóng, dựng cờ riêng và chiến tranh với chúa cũ?', 'Dựng cờ tự lập'))) return; const r = g.offRebel(); toast(r.ok ? 'Bạn đã dựng cờ tự lập!' : r.msg); sync(true); save(); }
  else if (a === 'reg') { let party = null; if (d.id === 'dangta') { party = await partyDlg(); if (!party) return; }
    if (REGIMES[d.id]?.warn && (await modal(`<h2>Chọn chế độ phát xít?</h2><div class="txt">${zhw(REGIMES[d.id].hist)}</div><div class="row"><button class="btn w" data-r="-">Thôi</button><button class="btn w" data-r="ok">Vẫn thử (trong game)</button></div>`)) !== 'ok') return;
    const r = g.setRegime(d.id, party); toast(r.msg); if (r.ok) audio.sfx('promote'); }
  else if (a === 'pow') { const r = g.setRegime(d.id); toast(r.msg); if (r.ok) audio.sfx('promote'); }
  else if (a === 'pol') { const r = g.togglePolicy(d.id); toast(r.msg); if (r.ok) audio.sfx('build'); }
  else if (a === 'party') { const v = await partyDlg(); if (v) { g.setParty(v); toast('Đã sửa cương lĩnh.'); } }
  else if (a === 'banboT') { const r = g.banboTinh(); toast(r.ok ? `Đã ban bố: ${S.gov.tinh.length} ${g.adm().L1[0].toLowerCase()}, ${S.gov.quan.length} ${g.adm().L2[0].toLowerCase()}.` : r.msg); if (r.ok) audio.sfx('gong'); }
  else if (a === 'renT') { const t = S.gov.tinh.find(x => x.id === +d.t); const nm = await askText(`Đặt tên ${g.adm().L1[0].toLowerCase()}`, t.nm, 'Ví dụ: Giang Đông, Lĩnh Nam, Bắc Bình…'); if (nm != null) { const r = g.renameTinh(t.id, nm); if (!r.ok) toast(r.msg); } }
  else if (a === 'headT') { const t = S.gov.tinh.find(x => x.id === +d.t), hd = g.adm().heads.find(x => x[0] === d.s); const gid = await pickPerson(`Cử ${hd[1]} ${hd[2]} (${hd[3]}) · ${g.adm().L1[0]} ${t.nm}`, null, hd[4]); if (gid) { const r = g.setHead(t.id, d.s, gid); toast(r.ok ? `${g.gd(gid).vi} nhậm chức ${hd[1]}.` : r.msg); if (r.ok) audio.sfx('promote'); } }
  else if (a === 'unheadT') { g.setHead(+d.t, d.s, null); }
  else if (a === 'moveQ') { const A = g.adm(), T = S.gov.tinh; const k = await modal(`<h2>Chuyển ${esc(A.L2[0].toLowerCase())} sang ${esc(A.L1[0].toLowerCase())}</h2><div class="list" style="margin-top:8px">${T.map((t, i) => `<button class="item" data-r="${i}"><div class="mid"><b>${esc(A.L1[0])} ${esc(t.nm)}</b><span class="sub">${t.qs.length} ${esc(A.L2[0].toLowerCase())}</span></div></button>`).join('')}<button class="item" data-r="new"><div class="mid"><b>Lập ${esc(A.L1[0].toLowerCase())} mới</b><span class="sub">tên theo ${esc(A.L2[0].toLowerCase())} này, đổi tên sau</span></div></button></div><div class="row"><button class="btn w" data-r="-">Thôi</button></div>`);
    if (k != null && k !== '-') g.moveQuan(+d.q, k === 'new' ? 'new' : T[+k].id); }
  else if (a === 'bulk') { const r = g.bulkBuild(d.k, scopePs(d.sc)); toast(r.msg); if (r.ok) audio.sfx('build'); }
  else if (a === 'bulkDlg') { await bulkDlg(d.sc); }
  else if (a === 'roads') { const r = g.queueRoads(scopePs(d.sc)); toast(r.msg + (r.ok && !(S.F[S.player].eng) ? ' Cần lập đội công binh (Triều đình › Công binh).' : '')); }
  else if (a === 'heat') { heatM = d.m || ''; closePanel(); sync(true); if (heatM) toast(`Bản đồ tô theo ${HEAT.find(x => x[0] === heatM)[1].toLowerCase()}: đỏ là yếu, xanh là tốt. Vào Thống kê bấm "Tắt" để bỏ.`); return; }
  else if (a === 'appoint') { const O = OFFICES[d.o], N = g.offName(d.o), gid = await pickPerson(`Bổ nhiệm ${N[0]} ${N[1]} (${N[2]})`, null, O.st); if (gid) { const r = g.appoint(d.o, gid); toast(r.msg || ''); if (r.ok) audio.sfx('promote'); } }
  else if (a === 'dismiss') { g.dismiss(d.o); toast('Đã bãi chức.'); }
  else if (a === 'exam') { const r = g.holdExam(); if (r.ok) { audio.sfx('promote'); const E = g.exam(); await modal(`<h2>Kỳ ${esc(E.vi)} ${zl(E.zh, E.py, E.mean)}</h2><div class="list" style="margin-top:8px">${r.got.map(x => { const p = g.gd(x.gid); return `<div class="item"><div class="mid"><b>${esc(x.title[0])} ${zl(x.title[1], x.title[2])}: ${esc(p.vi)} ${zl(p.zh, p.py)}${x.ki ? ' · <span style="color:#ffd76a">kỳ tài</span>' : ''}</b><div class="sub">${statTxt(x.gid)}</div><div class="sub">${zhw(p.bio)}</div></div></div>`; }).join('')}</div><div class="row"><button class="btn pri w" data-r="ok">Ban yến mừng</button></div>`); } else toast(r.msg); }
  else if (a === 'dangSet') { const P = g.party(), post = P?.posts.find(x => x[0] === d.o); if (post) { const gid = await pickPerson(`Cử ${post[1]} ${post[2]} (${post[3]})`, null, d.st); if (gid) { const r = g.setDang(d.o, gid); toast(r.msg || ''); if (r.ok) audio.sfx('promote'); } } }
  else if (a === 'dangOff') { g.setDang(d.o, null); toast('Đã bãi.'); }
  else if (a === 'uqT') { const U = g.uq(); g.setUq(d.k, !U[d.k]); }
  else if (a === 'uqNs') { g.setUq('ns', +d.v); }
  else if (a === 'trieuOpt') { S.opt.trieu = d.v; }
  else if (a === 'trieuOpen') { closePanel(); await dlgTrieu([]); return; }
  else if (a === 'cmp') { panelArg = '__cmp'; }
  else if (a === 'hire') { const r = g.hire(); if (r.ok) { audio.sfx('promote'); const x = g.gd(r.gid); toast(`${x.vi} ${x.zh} (${x.py}) xin theo – ${S.Gn[r.gid].role === 'adv' ? 'hiền sĩ' : 'dũng sĩ'}.`); } else toast(r.msg); }
  else if (a === 'noble') { let fief = null; if (NOBLE[d.n].fief) { const L = g.provsOf(pl).filter(p => p !== g.capital(pl) && !Object.keys(S.Gn).some(x => x !== d.g && S.Gn[x].fief === p)); fief = await pickProvince(`Chọn đất phong cho ${g.gd(d.g).vi}`, L); if (fief == null) return; }
    const r = g.noble(d.g, d.n, fief); toast(r.msg || ''); if (r.ok) audio.sfx('promote'); }
  else if (a === 'banbo') { const r = g.banbo(); toast(r.ok ? `Đã ban bố quận huyện: ${S.gov.quan.length} quận.` : r.msg); if (r.ok) audio.sfx('gong'); }
  else if (a === 'renQ') { const q = S.gov.quan.find(x => x.id === +d.q); const nm = await askText('Đặt tên quận', q.nm, 'Ví dụ: Đông Hải, Cửu Giang, Trường Sa…'); if (nm != null) { const r = g.renameQuan(q.id, nm); if (!r.ok) toast(r.msg); } }
  else if (a === 'govQ') { const q = S.gov.quan.find(x => x.id === +d.q); const A = g.adm(), gid = await pickPerson(`Cử ${A.L2h[0]} ${A.L2h[1]} (${A.L2h[2]}) · ${A.L2[0]} ${q.nm}`, null, 'chinh'); if (gid) { const r = g.setGov(q.id, gid); toast(r.ok ? `${g.gd(gid).vi} nhậm chức ${A.L2h[0]}.` : r.msg); } }
  else if (a === 'renP') { const p = +d.p, nm = await askText(`Đặt tên cho ${g.pn(p)}`, g.pn(p), 'Để trống là về tên gốc ' + PROVS[p].vi); if (nm != null) { const r = g.renameProv(p, nm); if (!r.ok) toast(r.msg); sync(true); } }
  else if (a === 'moveP') { const p = +d.p, Q = S.gov.quan; const A2 = g.adm(); const k = await modal(`<h2>Chuyển ${esc(g.pn(p))} sang ${esc(A2.L2[0].toLowerCase())}</h2><div class="list" style="margin-top:8px">${Q.map((q, i) => `<button class="item" data-r="${i}"><div class="mid"><b>${esc(A2.L2[0])} ${esc(q.nm)}</b><span class="sub">${q.ps.length} thành</span></div></button>`).join('')}<button class="item" data-r="new"><div class="mid"><b>Lập ${esc(A2.L2[0].toLowerCase())} mới</b><span class="sub">tên theo thành này, đổi tên sau</span></div></button></div><div class="row"><button class="btn w" data-r="-1">Thôi</button></div>`);
    if (k != null && k !== '-1') g.moveProv(p, k === 'new' ? 'new' : Q[+k].id); }
  else if (a === 'forge') { const r = g.forgeUp(); toast(r.ok ? `Đội rèn lên bậc ${S.F[pl].forge}: ${FORGE[S.F[pl].forge - 1].vi}.` : r.msg); if (r.ok) audio.sfx('build'); }
  else if (a === 'arm') { const r = g.armBuy(d.l); toast(r.ok ? `Chế xong ${r.it.vi} ${r.it.zh} (${r.it.py}).` : r.msg); if (r.ok) audio.sfx(r.it.gun || r.it.siege ? 'ult' : 'build'); }
  else if (a === 'eng') { const r = g.engHire(); toast(r.ok ? `Có ${S.F[pl].eng} đội công binh.` : r.msg); if (r.ok) audio.sfx('build'); }
  else if (a === 'work') { const r = g.work(d.k, +d.p, d.q != null ? +d.q : undefined); toast(r.msg); if (r.ok) audio.sfx('build'); }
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
  void t0; void idle; afterTurn(fresh);
};
async function showEnd() {
  const win = S.over.win, d = g.dateVi(S.over.turn), O = S.off, who = O && !O.king ? g.fac(O.lord).vi : g.fac(S.player).vi;
  audio.sfx(win ? 'win' : 'lose');
  const html = win ? `<div class="res-big win">Nhất thống thiên hạ!</div><div class="txt">${esc(who)} gom cả châu Á – châu Âu về một mối vào ${esc(d.s)}${O && !O.king ? ` – bạn là công thần khai quốc, quan đến ${esc(RANKS[O.fam][O.rank].vi)}` : ''}. Trong sử thật, chưa triều đại nào làm được điều đó.</div><div class="sub">Thắng ${S.stats.won} trận · chiếm ${S.stats.taken} thành · đấu tướng thắng ${S.stats.duelWon} · ${g.techCount(S.player)} sáng kiến${S.cheat ? ' · có dùng mật lệnh' : ''}</div><div class="row"><button class="btn pri w" data-r="new">Ván mới</button></div>`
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
    ${S ? `<button class="item" data-r="auto"><div class="mid"><b>Tốc độ tự chạy: ${['', 'Chậm (9 giây/tháng)', 'Vừa (4,5 giây/tháng)', 'Nhanh (2 giây/tháng)'][auto.spd]}</b><span class="sub">Nút ▶ cạnh Hết tháng: thời gian tự trôi từng ngày; bộ máy tự quyết việc thường, dừng khi mất thành hay bị tuyên chiến</span></div></button>` : ''}
    ${S ? `<button class="item" data-r="hd"><div class="mid"><b>Nhân vật mất theo sử: ${S.opt?.histDeath === false ? 'Tắt' : 'Bật'}</b><span class="sub">Bật: nhân vật (trừ bạn và chúa của bạn) mất vì bệnh, tuổi già đúng năm tháng sử chép trong Biên niên. Chết trận, bị giết, tự vẫn thì tùy diễn biến ván của bạn</span></div></button>` : ''}
    <button class="item" data-r="save"><div class="mid"><b>Lưu game</b><span class="sub">Game tự lưu sau mỗi tháng trên máy này</span></div></button>
    <button class="item" data-r="bak"><div class="mid"><b>Sao lưu ván ra mã</b><span class="sub">Chép một đoạn mã để cất giữ hoặc chơi tiếp ở máy khác</span></div></button>
    <button class="item" data-r="res"><div class="mid"><b>Khôi phục ván từ mã</b><span class="sub">Dán đoạn mã đã sao lưu</span></div></button>
    <button class="item" data-r="title"><div class="mid"><b>Về màn đầu</b></div></button></div><div class="row"><button class="btn pri w" data-r="x">Đóng</button></div>`);
  if (k === 'snd') { store.set('bk_hanso_snd', !snd); audio.setSfx(!snd); }
  else if (k === 'mus') { store.set('bk_hanso_mus', !mus); audio.setMusic(!mus); }
  else if (k === 'spd') { speed = speed === 'nhanh' ? 'thuong' : 'nhanh'; store.set('bk_hanso_speed', speed); }
  else if (k === 'help') return openPanel('log', null, 'help');
  else if (k === 'cheat') return cheatDlg();
  else if (k === 'save') { save(); toast('Đã lưu.'); }
  else if (k === 'auto') { auto.spd = auto.spd % 3 + 1; store.set('bk_hanso_auto', auto.spd); toast(`Tự chạy: ${['', 'chậm', 'vừa', 'nhanh'][auto.spd]}.`); }
  else if (k === 'hd') { S.opt = S.opt || {}; S.opt.histDeath = S.opt.histDeath === false; save(); toast(S.opt.histDeath ? 'Nhân vật sẽ mất vì bệnh, tuổi già đúng năm sử chép.' : 'Đã tắt: nhân vật không tự mất theo sử.'); }
  else if (k === 'bak') return backupDlg();
  else if (k === 'res') return restoreDlg();
  else if (k === 'title') { save(); location.reload(); }
};
/* sao lưu / khôi phục ván: JSON nén gzip → base64 */
async function packSave(o) { const raw = new TextEncoder().encode(JSON.stringify(o)); let bytes = raw, tag = 'HANSO-J:';
  if (window.CompressionStream) { const st = new Blob([raw]).stream().pipeThrough(new CompressionStream('gzip')); bytes = new Uint8Array(await new Response(st).arrayBuffer()); tag = 'HANSO-Z:'; }
  let b = ''; for (let i = 0; i < bytes.length; i += 32768) b += String.fromCharCode.apply(null, bytes.subarray(i, i + 32768)); return tag + btoa(b); }
async function unpackSave(txt) { txt = String(txt || '').trim(); const m = txt.match(/^HANSO-([JZ]):([A-Za-z0-9+/=\s]+)$/); if (!m) return null;
  const bin = atob(m[2].replace(/\s+/g, '')), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  let raw = u; if (m[1] === 'Z') { if (!window.DecompressionStream) return null; raw = new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); }
  try { return JSON.parse(new TextDecoder().decode(raw)); } catch (e) { return null; } }
async function backupDlg() {
  if (!S) return; save(); const code = await packSave(S); let copied = false;
  try { await navigator.clipboard.writeText(code); copied = true; } catch (e) { /* khung không cho chép */ }
  const p = modal(`<h2>Sao lưu ván</h2><div class="sub">${copied ? 'Đã chép mã vào bộ nhớ tạm – dán vào ghi chú, Zalo… để cất.' : 'Chạm vào ô, chọn tất cả rồi chép mã này để cất.'} Mã dài ${num(code.length)} ký tự, chứa toàn bộ ván (${esc(g.dateVi().s)}).</div>
    <textarea id="bakTx" readonly style="width:100%;height:120px;margin-top:8px;font-size:12px;background:#120d0a;color:var(--ink);border:1px solid var(--line);border-radius:10px;padding:8px"></textarea>
    <div class="row"><button class="btn pri w" data-r="1">Xong</button></div>`);
  const t = $('#bakTx'); t.value = code; t.onclick = () => t.select(); await p;
}
async function restoreDlg() {
  const D = $('#dlg'); const p = modal(`<h2>Khôi phục ván</h2><div class="sub">Dán mã đã sao lưu (bắt đầu bằng HANSO-). Ván đang chơi sẽ được thay.</div>
    <textarea id="resTx" style="width:100%;height:120px;margin-top:8px;font-size:12px;background:#120d0a;color:var(--ink);border:1px solid var(--line);border-radius:10px;padding:8px"></textarea>
    <div class="row"><button class="btn w" data-r="-">Thôi</button><button class="btn pri w" data-r="ok">Khôi phục</button></div>`);
  const t = D.querySelector('#resTx'); let v = ''; t.oninput = () => { v = t.value; }; setTimeout(() => t.focus(), 60);
  if ((await p) !== 'ok') return; const o = await unpackSave(v); if (o?.scen) await loadScen(o.scen).catch(() => {}); const S2 = o && migrate(o);
  if (!S2) return toast('Mã không đúng hoặc bị thiếu.'); store.set(SAVE, S2); toast('Đã khôi phục – mở lại ván…'); setTimeout(() => location.reload(), 600);
}
async function cheatDlg() {
  const D = $('#dlg'); const p = modal(`<h2>Mật lệnh <span lang="zh-CN">密令</span> <span class="py">mìlìng</span></h2><div class="sub">Mã bí mật để thử game. Ván có dùng mật lệnh sẽ được ghi chú khi kết thúc.</div>
    <input type="text" id="cheatIn" maxlength="24" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="ví dụ: bao2 5000" style="margin-top:10px">
    <div class="row"><button class="btn w" data-r="-">Thôi</button><button class="btn pri w" data-r="ok" id="cheatOk">Ra lệnh</button></div>`);
  const inp = D.querySelector('#cheatIn'); let val = ''; inp.oninput = () => { val = inp.value; }; inp.onkeydown = e => { if (e.key === 'Enter') D.querySelector('#cheatOk').click(); }; setTimeout(() => inp.focus(), 60);
  if ((await p) !== 'ok') return;
  const r = g.cheat(val, { army: selA }); toast(r.msg); audio.sfx(r.ok ? 'gong' : 'no'); sync(); save();
}
let tcT = 0;
function chronHtml() {
  const all = g.chronUpTo(), d = g.dateVi(), more = chronLen() - all.length;
  if (!chronLen()) return '<div class="sub">Thời đại này chưa có biên niên.</div>';
  const by = {}; for (const e of all) (by[e.y] = by[e.y] || []).push(e);
  const ys = Object.keys(by).map(Number).sort((a, b) => g.SC.bc ? a - b : b - a);
  return `<div class="note">Biên niên sử 编年史 (biānniánshǐ · ghi chép theo năm): chuyện thật đã xảy ra tới ${esc(d.s)}, mới nhất ở trên. Mỗi tháng có chuyện mới sẽ hiện ở thẻ tóm tắt. Sử Trung Hoa, Việt, Triều Tiên, Nhật ghi tháng âm lịch, nên chuyện tháng 11–12 âm lịch thường rơi vào đầu năm sau theo dương lịch. ${more > 0 ? `Còn ${more} chuyện ở những năm sau – chơi tiếp để mở.` : ''} Thực tế trong ván của bạn có thể đã khác lịch sử.</div>` +
    ys.map(y => `<div class="rgh">Năm ${y}${g.SC.bc ? ' TCN' : ''}</div><div class="list">${by[y].slice().reverse().map(e => `<div class="item" style="padding:8px 10px;align-items:flex-start"><div style="font-size:20px">${(CHRON_K[e.k] || ['📜'])[0]}</div><div class="mid"><b>${esc(e.vi)}</b><span class="sub">tháng ${e.m || 6}${e.approx ? ' (khoảng)' : ''} · ${esc((CHRON_K[e.k] || ['', ''])[1])}${e.die ? ' · 🕯️' : ''}${stillAlive(e)}</span>
      ${e.zh ? `<div>${zl(e.zh, e.py, e.mean)}</div>` : ''}<div style="margin-top:3px">${zhw(e.text)}</div><span class="sub">Nguồn: ${esc(e.src || '')}</span></div></div>`).join('')}</div>`).join('');
}
const chronLen = () => g.chronUpTo(1e9).length;
const stillAlive = e => { const st = e.die && S.Gn[e.die]; return st && !st.gone ? ` <span class="sub">· ván này: ${esc(g.gd(e.die)?.vi || '')} vẫn sống</span>` : ''; };   /* ván đã rẽ khác sử */
function turnCard(fresh) {   /* tóm tắt tháng vừa qua: những tin quan trọng với ta */
  const pl = S.player, me = g.fac(pl).vi, lord = g.officer() ? g.fac(S.off.lord).vi : null, imp = /capture|dead|war|bad|hero|merit|order|tech|diplo|gen/;
  const L = fresh.filter(l => imp.test(l.k) && (l.k !== 'capture' && l.k !== 'war' && l.k !== 'dead' || l.s.includes(me) || (lord && l.s.includes(lord)) || (l.p >= 0 && (S.P[l.p]?.o === pl || W.adj[l.p]?.some(q => S.P[q].o === pl)))))
    .slice(0, 6);
  const C = $('#turnCard'), d = g.dateVi(), CH = g.chronNow();
  C.innerHTML = `<h4>${esc(d.s)}</h4>${L.length ? `<ul>${L.map(l => `<li class="${/bad|dead/.test(l.k) || (l.k === 'capture' && !l.s.startsWith(me) && !(lord && l.s.startsWith(lord))) ? 'bad' : /merit|hero|tech/.test(l.k) || l.s.startsWith(me) ? 'good' : ''}">${zhw(l.s)}</li>`).join('')}</ul>` : '<div class="sub">Tháng yên bình, các nước chưa động binh quanh ta.</div>'}`;
  if (CH.length) { C.insertAdjacentHTML('beforeend', `<div class="cn"><b>📜 Tháng này năm xưa</b>${CH.slice(0, 3).map(e => `<div>${(CHRON_K[e.k] || ['📜'])[0]} <b>${esc(e.vi)}</b>${e.approx ? ' <span class="sub">(khoảng)</span>' : ''}${stillAlive(e)}</div>`).join('')}${CH.length > 3 ? `<div class="sub">và ${CH.length - 3} chuyện nữa – xem Sử ký › Biên niên</div>` : ''}</div>`);
    const e0 = CH.find(e => e.at); if (e0) { const n = nearProv(e0.at[0], e0.at[1]); if (n.d < 4) map.float(n.i, '📜 ' + e0.vi.slice(0, 28), ''); } }
  C.classList.add('on'); clearTimeout(tcT); tcT = setTimeout(() => C.classList.remove('on'), CH.length ? 9000 : 6500); C.onclick = () => C.classList.remove('on');
}
let tkT = 0;
function ticker(s) { const T = $('#ticker'), d = document.createElement('div'); d.innerHTML = zhw(s); T.prepend(d); while (T.children.length > 3) T.lastChild.remove(); clearTimeout(tkT); tkT = setTimeout(() => { T.innerHTML = ''; }, 6500); }
let toT = 0;
function toast(s) { const t = $('#toast'); t.innerHTML = zhw(s); t.classList.add('on'); clearTimeout(toT); toT = setTimeout(() => t.classList.remove('on'), 2600); }

/* ---------- hướng dẫn nhanh ---------- */
const HELP = `<h3>Mục tiêu</h3><div class="sub">Gom 59 thành Trung Nguyên (như Lưu Bang năm 202 TCN) rồi tiến ra cả châu Á – châu Âu: La Mã, Carthage, Hy Lạp, Gaul, thảo nguyên Hung Nô, Tây Vực, cao nguyên, Âu Lạc, Đông Nam Á, Triều Tiên, Đông Doanh, Thân Độc, Ba Tư, Tây Á, Siberia. Thắng hẳn khi mọi nước đã bị diệt hoặc thần phục. Đây là game phụ để học lịch sử: sự kiện, thành ngữ, sáng kiến đều có chú thích sử thật.</div>
<h3>Mỗi tháng (một lượt)</h3><div class="sub">1. Chạm đạo quân của mình → ô xanh là nơi đi được, ô đỏ là nơi đánh được.<br>2. Chạm thành của mình → chiêu binh, xây chợ, ruộng, trại lính, tường.<br>3. Bang giao, Mưu lược (mưu kế + sáng kiến).<br>4. Bấm <b>Hết tháng</b>: các nước hành động, thu thuế, nuôi quân.</div>
<h3>Sáng kiến 创新 (chuàngxīn)</h3><div class="sub">Mỗi tháng có điểm sáng kiến. Dùng điểm để áp dụng luyện sắt, đường sá, thủy lợi, nông nghiệp, binh khí, văn minh – từ thứ có thật năm 206 TCN (luyện sắt, kênh Trịnh Quốc) tới thứ "vượt thời đại" (bàn đạp ngựa, lúa Chiêm Thành, thuốc súng). Lâu thuyền mở đường vượt eo biển sang Nhật Bản.</div>
<h3>Điều quân (gộp, tách, quân đoàn)</h3><div class="sub">Chạm một đạo quân → mục <b>Điều quân</b>: gộp các đạo cùng chỗ, tách 1/2, 1/3 hoặc tách riêng kỵ binh, bổ sung quân thẳng vào đạo, để lại quân giữ thành. Mục <b>Quân đoàn</b>: cho đạo nhỏ theo một chủ lực có tướng (Hiệu úy 1 đạo, Tướng quân 2, Đại tướng quân 3, chủ tướng 3) – chủ lực đi đâu chúng kéo theo, đánh thì cùng đánh. Bảng Quân xếp các đạo theo nơi đóng, có nút gộp nhanh.</div>
<h3>Triều đình 朝 (cháo)</h3><div class="sub">Lập Tam công Cửu khanh (Thừa tướng, Thái úy, Ngự sử đại phu, Thái thường…), chiêu hiền, phong chức võ và tước (Quan nội hầu, Liệt hầu, Vương) cho bất kỳ ai, ban bố quận huyện, đặt tên quận và thành, cử quận thủ. Đội rèn chế giáp, binh khí, máy công thành – cấp cao có bom chấn thiên lôi và hỏa súng (cần sáng kiến). Công binh làm đường, bắc cầu để quân đi nhanh. Xây y quán cứu thương binh, học cung thêm sáng kiến, công xưởng để có đội rèn và công binh.</div>
<h3>Thời đại</h3><div class="sub">Màn đầu chọn thời đại: Hán Sở (206 TCN), Tam Quốc (200), Nguyên mạt – Minh sơ (1363), Càn Long (1771). Cùng sa bàn toàn châu Á, khác phe, tướng, tên thành và sự kiện; mỗi sự kiện có mục <b>Sử thật</b> ghi điều đã xảy ra.</div>
<h3>Thể chế, đảng phái, chính sách</h3><div class="sub">Triều đình → thẻ <b>Thể chế</b>: chọn thể chế (phong kiến, quận huyện, tam tỉnh lục bộ… và các thể chế hiện đại "vượt thời đại" khi đủ sáng kiến, kể cả đảng tự đặt tên, tự chọn cương lĩnh), cách phân quyền (tập quyền, phân quyền, tam quyền phân lập) và 3–5 chính sách. Mỗi lựa chọn có được có mất, kèm chú thích sử. Tướng giữ chức trong triều vẫn cầm quân được (như bộ trưởng quốc phòng).</div>
<h3>Thiên tai, dịch bệnh</h3><div class="sub">Hạn hán, lũ, dịch, châu chấu, động đất, bão, rét hại, nạn đói xảy ra đúng năm tháng sử chép (ghi nguồn) và ngẫu nhiên theo vùng khí hậu. Thành bị nạn mất lương, vàng, dân tâm; dịch làm quân hao. Cứu tế: mở kho phát chẩn, miễn thuế, cho dân đi nơi khác kiếm ăn, đắp đê, cầu mưa, chữa dịch. Y quán, kho thường bình, chủng đậu, vắc-xin làm nhẹ tai họa.</div>
<h3>Khoa học vượt thời đại, tài nguyên</h3><div class="sub">Có đủ sáng kiến thì nghĩ tới thời Cận đại, Hiện đại: đại bác, súng hỏa mai, bảo thuyền, máy hơi nước, đường sắt, tàu hơi nước, điện báo, máy bay, súng máy, xe tăng, phân bón, vắc-xin. Mỗi thành có tài nguyên (sắt, đồng, than, muối, ngựa, vàng, tơ lụa, trà, hương liệu, dầu mỏ…): xây <b>Khai mỏ</b> để lấy gấp đôi; sắt, ngựa, dầu làm quân mạnh hơn. Thành ven biển xây Bến cảng; có máy hơi nước thì xây Nhà máy. Đội rèn lên tới Nhà máy quân khí (súng trường, súng máy, xe tăng, máy bay).</div>
<h3>Phò tá và thăng quan</h3><div class="sub">Chọn "Phò tá" ở màn đầu: bạn là quan nhỏ dưới một vị chúa. Làm quân lệnh, đánh thành, dâng sáng kiến để lập công → thăng quan → được phong vương, có nước riêng. Từ chức thứ 3 có thể tự lập. Làm chúa thì tước hiệu tăng dần: Hào kiệt → Hầu → Vương → Bá vương → Hoàng đế.</div>
<h3>Giao chiến</h3><div class="sub">Bộ binh khắc kỵ binh, kỵ binh khắc cung nỏ, cung nỏ khắc bộ binh. Tường thành, núi, cửa ải giúp bên thủ; vượt sông lớn bị trừ sức. Nhiều nước có sở trường riêng: kỵ xạ thảo nguyên, ngựa hãn huyết Đại Uyển, nỏ thần Âu Lạc, voi chiến Thân Độc, thế trận phalanx Đại Hạ.</div>
<h3>Đất lạ</h3><div class="sub">Quân đánh xa ở phương nam (chướng khí), sa mạc, cao nguyên sẽ hao dần mỗi tháng; thành ở vùng khác văn hóa dân khó phục. Đất quá rộng thì thu thuế bị hao.</div>
<h3>Đấu tướng</h3><div class="sub">Điện thoại: kéo nửa trái màn để chạy, nút bên phải để đánh, ra chiêu, né. Máy tính: phím mũi tên/WASD, J đánh, K và L ra chiêu, U tuyệt kỹ, Space né. Thấy dấu “!” trên đầu địch thì né ngay.</div>
<h3>Bộ máy tự vận hành (Ủy quyền)</h3><div class="sub">Bệ hạ chỉ cần cử các chức đứng đầu: Tam công Cửu khanh (thể chế hiện đại gọi là Thủ tướng, các Bộ trưởng) và – nếu có đảng – ba ghế Ban lãnh đạo đảng. Thừa tướng / Thủ tướng cùng Ban Tổ chức tự cử người vào ghế tỉnh, quận, tự xếp đất mới vào tỉnh – quận, tự xây công trình còn thiếu theo ngân sách, tự làm đường, cứu tế, mở kỳ thi. Mỗi tháng lúc lưu ván có <b>Buổi chầu</b> (hoặc Họp Bộ Chính trị, Họp Nội các… tùy thể chế): việc đã làm, việc xin bệ hạ quyết, điều đáng lo. Bật/tắt từng việc ở Triều đình › <b>Ủy quyền</b>. Chức do bệ hạ tự cử thì bộ máy không đổi.</div>
<h3>Người tài, kỳ thi, kiêm nhiệm</h3><div class="sub">Thiếu người thì mở kỳ thi mỗi năm (Triều đình › Bộ máy): thời Hán là Sát cử hiếu liêm 察举孝廉 (chájǔ xiàolián), thời Tam Quốc là Cửu phẩm trung chính 九品中正 (jiǔpǐn zhōngzhèng), thời Minh – Thanh là Khoa cử 科举 (kējǔ) có Trạng nguyên, Bảng nhãn, Thám hoa và Võ trạng nguyên; thể chế hiện đại thi tuyển công chức. Học cung càng nhiều càng ra người giỏi, đôi khi gặp kỳ tài. Một người kiêm được 1–4 chức tùy tài Chính, Trí; kiêm càng nhiều thì mỗi chức làm kém đi.</div>
<h3>Bang giao, so sánh các nước</h3><div class="sub">Đặt bang giao 邦交 (bāngjiāo) – hoặc kết đồng minh, mở thương lộ, bắt thần phục – thì sứ thần gửi về số liệu nước đó: thu nhập, kho, sáng kiến, phát triển. Bảng <b>So sánh các nước</b> ở đầu thẻ Bang giao xếp hạng ta với các nước đã quen.</div>
<h3>Tự chạy</h3><div class="sub">Nút ▶ cạnh Hết tháng: thời gian tự trôi từng ngày, hết tháng tự sang tháng sau; bộ máy tự quyết việc thường (sự kiện, sứ giả, giao chiến). Tự dừng khi mất thành hay bị tuyên chiến; mở bảng nào cũng tạm dừng. Tốc độ chọn trong Cài đặt.</div>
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
  /* phần 4: toàn châu Á */
  { vi: 'Biển Caspi (Lý Hải)', lon: 50.8, lat: 41.8, k: 'sea', min: 120 }, { vi: 'Biển Đen (Hắc Hải)', lon: 34.0, lat: 43.3, k: 'sea', min: 120 }, { vi: 'Địa Trung Hải', lon: 30.5, lat: 34.0, k: 'sea', min: 160 },
  { vi: 'Biển Đỏ (Hồng Hải)', lon: 38.4, lat: 20.8, k: 'sea', min: 140 }, { vi: 'Vịnh Ba Tư', lon: 51.2, lat: 27.2, k: 'sea', min: 120 }, { vi: 'Ấn Độ Dương', lon: 80.0, lat: 2.0, k: 'sea', min: 200 },
  { vi: 'Thái Bình Dương', lon: 152.0, lat: 26.0, k: 'sea', min: 200 }, { vi: 'Biển Okhotsk', lon: 149.0, lat: 54.0, k: 'sea', min: 140 }, { vi: 'Bắc Băng Dương', lon: 100.0, lat: 74.2, k: 'sea', min: 200 },
  { vi: 'Biển Java', lon: 111.0, lat: -5.2, k: 'sea', min: 140 }, { vi: 'Biển Aral (Hàm Hải)', lon: 60.0, lat: 45.2, k: 'sea', min: 150 }, { vi: 'Vịnh Thái Lan', lon: 102.0, lat: 10.2, k: 'sea', min: 120 },
  { vi: 'Biển Andaman', lon: 96.0, lat: 11.0, k: 'sea', min: 140 }, { vi: 'Biển Philippines', lon: 130.0, lat: 15.0, k: 'sea', min: 200 },
  { vi: 'Sông Ob', lon: 76.5, lat: 60.4, k: 'riv', min: 150 }, { vi: 'Sông Yenisei', lon: 89.5, lat: 65.0, k: 'riv', min: 150 }, { vi: 'Sông Lena', lon: 123.5, lat: 60.9, k: 'riv', min: 150 },
  { vi: 'Lưỡng Hà', lon: 44.6, lat: 32.6, k: 'riv', max: 300 }, { vi: 'Mê Kông', lon: 105.9, lat: 13.5, k: 'riv', max: 200 }, { vi: 'Godavari', lon: 78.2, lat: 18.9, k: 'riv', max: 200 },
  { vi: 'Ural', lon: 59.5, lat: 60.5, k: 'mtn', min: 120 }, { vi: 'Kavkaz', lon: 43.5, lat: 42.9, k: 'mtn', min: 90 }, { vi: 'Zagros', lon: 48.0, lat: 33.6, k: 'mtn', min: 90 },
  { vi: 'Taurus', lon: 34.0, lat: 37.2, k: 'mtn', min: 90 }, { vi: 'Verkhoyansk', lon: 130.4, lat: 66.0, k: 'mtn', min: 140 }, { vi: 'Kamchatka', lon: 159.0, lat: 55.8, k: 'mtn', min: 110 },
  { vi: 'Tiểu Á', lon: 33.0, lat: 39.2, k: 'land', min: 160 }, { vi: 'Bán đảo Ả Rập', lon: 45.0, lat: 22.5, k: 'land', min: 160 }, { vi: 'Cao nguyên Iran', lon: 56.0, lat: 32.0, k: 'land', min: 160 },
  { vi: 'Siberia', lon: 100.0, lat: 62.0, k: 'land', min: 220 }, { vi: 'Đông Nam Á', lon: 102.5, lat: 15.5, k: 'land', min: 220 }, { vi: 'Quần đảo Mã Lai', lon: 113.0, lat: -1.0, k: 'land', min: 220 },
  { vi: 'Nam Ấn (Deccan)', lon: 77.4, lat: 15.0, k: 'land', min: 180 }, { vi: 'Tích Lan', lon: 80.7, lat: 7.6, k: 'land', min: 140 },
  { vi: 'Hàm Dương cũ', lon: 108.82, lat: 34.42, k: 'riv', max: 70 }, { vi: 'Tỉnh Hình', lon: 113.95, lat: 38.05, k: 'riv', max: 70 }, { vi: 'Bạch Đăng (Bình Thành)', lon: 113.3, lat: 40.1, k: 'riv', max: 80 }
];

/* móc kiểm thử */
function keepVisible(p) { if (innerWidth >= 760) return; const s = map.provScreen(p); if (!s.vis || s.y > innerHeight * .4 || s.y < 70) map.focusUp(p); }

/* ---------- phần 6: ủy quyền, buổi chầu hằng tháng, bang giao, tự chạy ---------- */
function uqHtml() {
  const U = g.uq(), k = g.uyK(), pr = g.presenter(), M = g.meeting(), rep = S.gov.rep, A = g.adm();
  const sw = (on) => `<span class="tag ${on ? 'ally' : ''}" style="min-width:44px;text-align:center">${on ? 'Bật' : 'Tắt'}</span>`;
  return `<div class="note">Ủy quyền ${zl('委任', 'wěirèn', 'giao việc cho bộ máy')}: bệ hạ chỉ cần cử các chức đứng đầu ở thẻ Bộ máy${g.party() ? ' (cả ban lãnh đạo đảng)' : ''}; ${A.L1[0].toLowerCase()}, ${A.L2[0].toLowerCase()} và công việc cơ sở để bộ máy tự lo.
    Chức do bệ hạ tự cử thì bộ máy không đổi. Bệ hạ vẫn can thiệp được mọi việc bất cứ lúc nào.</div>
    <div class="stats" style="grid-template-columns:repeat(2,minmax(0,1fr))"><div class="st"><small>Người điều hành</small><b style="font-size:15px">${pr ? `${esc(pr.title[0])}<br>${esc(g.gd(pr.gid).vi)}` : '<i>còn trống</i>'}</b></div><div class="st"><small>Sức bộ máy</small><b>${pct(k)}</b></div></div>
    ${k <= 0 ? `<div class="note" style="border-color:#c0563a">Chưa có ${esc(g.offName('thuatuong')[0])}${g.party() ? ' hoặc Trưởng ban Tổ chức' : ''} nên bộ máy chưa tự làm việc. Cử người ở thẻ Bộ máy.</div>` : ''}
    <div class="list">${Object.entries(UQ_VI).map(([key, [t, dsc]]) => `<button class="item" data-pa="uqT" data-k="${key}"><div class="mid"><b>${esc(t)}</b><span class="sub">${esc(dsc)}</span></div>${sw(U[key])}</button>`).join('')}</div>
    <h3>Ngân sách xây dựng</h3><div class="sub">Phần trăm thu mỗi tháng (cộng một phần tiền dư trong kho) dành cho bộ máy tự xây. Luôn giữ lại ${g.reserve()} vàng phòng chiến sự.</div>
    <div class="row" style="flex-wrap:wrap">${[0, 15, 30, 45, 60].map(v => `<button class="btn ${U.ns === v ? 'gold' : ''}" data-pa="uqNs" data-v="${v}" style="flex:1;min-width:52px">${v}%</button>`).join('')}</div>
    <h3>${esc(M[0])} ${zl(M[1], M[2], M[3])}</h3><div class="sub">Mỗi tháng, lúc lưu ván, ${esc(g.offName('thuatuong')[0])} trình việc đã làm, việc cần bệ hạ quyết và điều đáng lo.</div>
    <div class="row" style="flex-wrap:wrap">${[['thang', 'Mỗi tháng'], ['can', 'Khi có việc cần quyết'], ['tat', 'Tắt']].map(([v, t]) => `<button class="btn ${S.opt.trieu === v ? 'gold' : ''}" data-pa="trieuOpt" data-v="${v}" style="flex:1">${t}</button>`).join('')}</div>
    ${rep ? `<div class="row"><button class="btn w" data-pa="trieuOpen">Mở lại ${esc(M[0].toLowerCase())} tháng này<small>${rep.done.length} việc đã làm · ${rep.ask.length} việc chờ quyết · ${rep.warn.length} điều đáng lo</small></button></div>` : ''}`;
}
function facStatHtml(f) {
  if (f === S.player) return '';
  if (!g.known(f)) return `<div class="note">Chưa bang giao ${zl('邦交', 'bāngjiāo', 'quan hệ ngoại giao')} – chỉ biết đại khái. Đặt bang giao, kết đồng minh, mở thương lộ hoặc bắt thần phục để sứ thần gửi số liệu về.</div>`;
  const t = g.facStats(f), R = REGIMES[t.reg];
  return `<div class="note"><b>Tin từ sứ thần</b> ${zl('使臣', 'shǐchén', 'sứ giả')}: thu mỗi tháng ${t.inc != null ? num(t.inc) : '?'} vàng · kho ${num(t.gold)} vàng, ${num(t.food)} lương · sáng kiến ${t.tech} · phát triển ${t.dev}/100 · ${t.gens} tướng · thể chế ${esc(R?.vi || '?')}${t.wars ? ` · đang đánh ${t.wars} nước` : ''}.</div>`;
}
function cmpHtml() {
  const pl = g.officer() ? S.off.lord : S.player, all = g.facIds.filter(f => f !== 'neu' && S.F[f].alive);
  const kn = all.filter(f => f === pl || g.known(f)).map(f => g.facStats(f)).sort((a, b) => b.troops + b.provs * 20 - a.troops - a.provs * 20), unk = all.filter(f => f !== pl && !g.known(f));
  const rk = [...kn].sort((a, b) => b.dev - a.dev).map(x => x.f);
  return `<div class="note">So sánh các nước ${zl('列国', 'lièguó', 'các nước')}: chỉ hiện đủ số liệu của ta và các nước đã bang giao, đồng minh, chư hầu, thương lộ. Xếp theo sức mạnh.</div>
    <div style="overflow-x:auto"><table class="cmp"><tr><th>Nước</th><th>Thành</th><th>Quân</th><th>Thu/tháng</th><th>Sáng kiến</th><th>Phát triển</th></tr>
    ${kn.map(t => `<tr class="${t.f === pl ? 'me' : ''}" data-pa="dip" data-f="${t.f}"><td>${esc(g.fac(t.f).vi)}</td><td>${t.provs}</td><td>${fmtT(t.troops)}</td><td>${t.inc != null ? num(t.inc) : '?'}</td><td>${t.tech}</td><td>${t.dev} <span class="sub">#${rk.indexOf(t.f) + 1}</span></td></tr>`).join('')}</table></div>
    ${unk.length ? `<h3>Chưa bang giao (${unk.length} nước)</h3><div class="sub">${unk.slice(0, 40).map(f => `<a href="#" data-pa="dip" data-f="${f}">${esc(g.fac(f).vi)}</a>`).join(' · ')}${unk.length > 40 ? ' …' : ''}</div>` : ''}
    <div class="row"><button class="btn w" data-pa="dipback">← Danh sách các nước</button></div>`;
}
/* buổi chầu / buổi họp hằng tháng */
async function dlgTrieu(fresh) {
  for (let loop = 0; loop < 12; loop++) {
    const rep = S.gov.rep || { done: [], ask: [], warn: [] }, M = g.meeting(), pr = g.presenter(), d = g.dateVi(), F = S.F[S.player], inc = F.inc || [0, 0];
    const pl = S.player, me = g.fac(pl).vi, imp = /capture|dead|war|bad|hero|merit|tech|diplo|gen/;
    const L = (fresh || []).filter(l => imp.test(l.k) && (l.k !== 'capture' && l.k !== 'war' && l.k !== 'dead' || l.s.includes(me) || (l.p >= 0 && (S.P[l.p]?.o === pl || W.adj[l.p]?.some(q => S.P[q].o === pl))))).slice(0, 5);
    const CH = g.chronNow().slice(0, 2), MAXD = 7;
    const k = await modal(`<h2>${esc(M[0])} ${zl(M[1], M[2], M[3])}</h2><div class="sub">${esc(d.s)} · ${pr ? `${esc(pr.title[0])} <b>${esc(g.gd(pr.gid).vi)}</b> tâu trình` : 'Chưa có người đứng đầu chính phủ – trăm quan tự tâu'}</div>
      <div class="stats" style="grid-template-columns:repeat(3,minmax(0,1fr));margin-top:6px"><div class="st"><small>Vàng</small><b>${num(F.gold)}</b><small>${inc[0] >= 0 ? '+' : ''}${num(inc[0])}/tháng</small></div><div class="st"><small>Lương</small><b>${num(F.food)}</b><small>${inc[1] >= 0 ? '+' : ''}${num(inc[1])}/tháng</small></div><div class="st"><small>Thành</small><b>${g.provsOf(pl).length}</b><small>sức bộ máy ${pct(rep.k || 0)}</small></div></div>
      ${L.length ? `<h3>Tin trong tháng</h3><ul class="tl">${L.map(l => `<li>${zhw(l.s)}</li>`).join('')}</ul>` : ''}
      ${rep.done.length ? `<h3>Đã làm thay bệ hạ</h3><ul class="tl">${rep.done.slice(0, MAXD).map(x => `<li>${zhw(x)}</li>`).join('')}${rep.done.length > MAXD ? `<li class="sub">và ${rep.done.length - MAXD} việc khác</li>` : ''}</ul>` : ''}
      ${rep.ask.length ? `<h3>Xin bệ hạ quyết</h3><div class="list">${rep.ask.map((a, i) => `<div class="item"><div class="mid">${zhw(a.vi)}</div><div class="r"><button class="btn gold" data-r="a${i}">Chuẩn</button><button class="btn" data-r="s${i}" style="margin-top:4px">Để sau</button></div></div>`).join('')}</div>` : ''}
      ${rep.warn.length ? `<h3>Điều đáng lo</h3><ul class="tl">${rep.warn.map(x => `<li class="bad">${zhw(x)}</li>`).join('')}</ul>` : ''}
      ${CH.length ? `<h3>📜 Tháng này năm xưa</h3><ul class="tl">${CH.map(e => `<li>${(CHRON_K[e.k] || ['📜'])[0]} ${esc(e.vi)}${stillAlive(e)}</li>`).join('')}</ul>` : ''}
      <div class="row"><button class="btn w" data-r="uq">Ủy quyền…</button><button class="btn pri w" data-r="x">Bãi triều</button></div>`);
    if (k == null || k === 'x') return;
    if (k === 'uq') { openPanel('court', null, 'uq'); return; }
    const i = +k.slice(1), a = rep.ask[i]; if (!a) return;
    if (k[0] === 's') { g.skipAsk(a.id); rep.ask.splice(i, 1); continue; }
    let ok = false;
    if (a.act === 'thi') { const r = g.holdExam(); toast(r.msg); ok = r.ok; }
    else if (a.act === 'off' || a.act === 'thuatuong') { const o = a.o || 'thuatuong', N = g.offName(o), gid = await pickPerson(`Bổ nhiệm ${N[0]} ${N[1]} (${N[2]})`, null, OFFICES[o].st); if (gid) { const r = g.appoint(o, gid); toast(r.msg || ''); ok = r.ok; } }
    else if (a.act === 'dang') { const P = g.party(), post = P?.posts.find(x => x[0] === a.o); if (post) { const gid = await pickPerson(`Cử ${post[1]}`, null, post[4]); if (gid) { const r = g.setDang(a.o, gid); toast(r.msg || ''); ok = r.ok; } } }
    if (ok) { audio.sfx('promote'); rep.ask.splice(i, 1); sync(); save(); }
  }
}
function afterTurn(fresh) {
  const rep = S.gov?.rep, o = S.opt?.trieu || 'thang', show = g.isRuler() && rep && rep.t === S.turn && o !== 'tat' && (o === 'thang' || rep.ask.length || rep.warn.length);
  if (auto.on) { turnCard(fresh); if (rep && rep.t === S.turn && (rep.done.length || rep.ask.length)) ticker(`${g.meeting()[0]}: ${rep.done.length} việc đã làm${rep.ask.length ? `, ${rep.ask.length} việc chờ bệ hạ` : ''}.`); }
  else if (show) dlgTrieu(fresh).then(() => { if (S.over) showEnd(); });
  else turnCard(fresh);
  if (S.over && (auto.on || !show)) showEnd();
}
/* tự chạy: thời gian trôi từng ngày, hết 30 ngày thì sang tháng; dừng khi mở bảng, có hộp thoại, hay có chuyện lớn */
const auto = { on: false, spd: store.get('bk_hanso_auto', 2) }, AUTO_MS = [0, 9000, 4500, 2200];
const blocked = () => busy || $('#modal').classList.contains('on') || $('#panel').classList.contains('on') || $('#sheet').classList.contains('on') || !$('#duel').hidden || $('#title')?.classList.contains('on');
function autoSet(on) {
  auto.on = !!on && !!g && !S?.over; const b = $('#autoBtn'); if (b) { b.classList.toggle('on', auto.on); b.innerHTML = auto.on ? '⏸' : '▶'; b.title = auto.on ? 'Dừng tự chạy' : 'Tự chạy'; }
  if (!auto.on) { hud(); return; } toast(`Tự chạy: thời gian trôi từng ngày (${['', 'chậm', 'vừa', 'nhanh'][auto.spd]}). Chạm ⏸ để dừng.`); autoLoop();
}
let autoRun = 0;
async function autoLoop() {
  const me = ++autoRun;
  while (auto.on && autoRun === me && g && !S.over) {
    const d = g.dateVi(), step = AUTO_MS[auto.spd] / 30;
    for (let day = 1; day <= 30 && auto.on && autoRun === me;) { if (blocked()) { await sleep(300); continue; } const sm = $('#endBtn small'); if (sm) sm.textContent = `Ngày ${day} · ${d.s.replace(' · năm ', '/')}`; day++; await sleep(step); }
    if (!auto.on || autoRun !== me) break;
    while (blocked()) await sleep(300);
    const pl = S.player, n0 = g.provsOf(pl).length, wars0 = Object.keys(S.F[pl]?.war || {}).length;
    await $('#endBtn').onclick();
    if (!S.F[pl]?.alive || S.over) { autoSet(false); break; }
    const lost = n0 - g.provsOf(pl).length, wars = Object.keys(S.F[pl].war).length;
    if (lost > 0 || wars > wars0) { autoSet(false); toast(lost > 0 ? `Tạm dừng: ta vừa mất ${lost} thành!` : 'Tạm dừng: có nước tuyên chiến với ta!'); audio.sfx('gong'); }
  }
}
$('#autoBtn').onclick = () => { audio.wake(); autoSet(!auto.on); };
Object.assign(ui, { autoSet, auto: () => auto.on, trieu: dlgTrieu, start, showProv: showProvWithFar, showArmy, openPanel, closePanel, closeSheet, doMove, endTurn: () => $('#endBtn').click(), sync, modalOpen: () => $('#modal').classList.contains('on'), busy: () => busy });
window.claude?.hot?.ready ? window.claude.hot.ready(() => boot()) : boot();
