/* Hán Sở tranh hùng · luật chơi: lượt theo tháng, kinh tế, chiêu binh, hành quân, giao chiến, vây thành, ngoại giao, mưu kế, AI.
   Thuần JS (không DOM) để kiểm thử trong Node. Giao tiếp với giao diện qua `io` (hàm async). */
import * as G from './geo.js';
import { WD } from './world-data.js';
import { PROVS, FACTIONS, GENS, CARDS, CY, ITEMS, FAMILIES, ROUTES, STRAITS, TECHS, TRAITS, RANKS, GEN_RANKS, CN_COUNT, OFFICES, GOV_TITLE, NOBLE, FORGE, ARMORY, WORKS, XG_SUR, XG_GIV, RESOURCES, BUILD_ADD, HANSO_DIPLO } from './data.js';
import { EVENTS } from './events.js';
import { HANSO, scenSync, ownerAt } from './scen.js';
import { compileStory } from './story.js';
import { disTick, disK } from './disaster.js';
import { chronSync } from './chron.js';
import { REGIMES, POWERS, POLICIES, PLANKS, REG_COST, POL_COST, regOfCulture, admOf, BULK } from './polity.js';
import { install as installBomay } from './bomay.js';

export const TYPES = ['bo', 'ky', 'no'];
export const TYPE_VI = { bo: 'Bộ binh', ky: 'Kỵ binh', no: 'Cung nỏ' };
export const TYPE_ZH = { bo: ['步兵', 'bùbīng'], ky: ['骑兵', 'qíbīng'], no: ['弩兵', 'nǔbīng'] };
const BASE = { bo: 1, ky: 1.5, no: 1.15 };
const CTR = { bo: { bo: 1, ky: 1.25, no: .85 }, ky: { bo: .85, ky: 1, no: 1.3 }, no: { bo: 1.2, ky: .8, no: 1 } };
export const COST = { bo: 30, ky: 70, no: 45 };          // vàng / 1.000 quân
const UPG = { bo: 1, ky: 2.2, no: 1.5 }, UPF = { bo: 2.5, ky: 4, no: 2.5 };   // nuôi quân / 1.000 / tháng
export const FOODC = { bo: 15, ky: 25, no: 15 };   // lương cấp khi chiêu 1.000 quân
export const BUILD = { market: { vi: 'Chợ', zh: '市', py: 'shì', cost: 120, eff: '+vàng' }, farm: { vi: 'Ruộng', zh: '田', py: 'tián', cost: 100, eff: '+lương' },
  barracks: { vi: 'Trại lính', zh: '营', py: 'yíng', cost: 150, eff: 'chiêu nhiều quân hơn, được chiêu kỵ binh' }, wall: { vi: 'Tường thành', zh: '城墙', py: 'chéngqiáng', cost: 160, eff: '+1 cấp tường' } ,
  yquan: { vi: 'Y quán', zh: '医馆', py: 'yīguǎn', cost: 140, eff: 'chữa thương binh: quân đóng ở đây hồi lại lính bị thương, +10 sĩ khí mỗi tháng; tướng mau lành' },
  hoccung: { vi: 'Học cung', zh: '学宫', py: 'xuégōng', cost: 160, eff: '+1 điểm sáng kiến mỗi tháng (ở kinh đô là Thái học 太学: +2), dân tâm +4' },
  congxuong: { vi: 'Công xưởng', zh: '工坊', py: 'gōngfāng', cost: 180, eff: 'cần cho đội rèn và công binh; mỗi xưởng giảm 5% giá nâng cấp' } };
Object.assign(BUILD, BUILD_ADD);
export const TERR = { plain: { vi: 'Đồng bằng', k: 1 }, hill: { vi: 'Đồi', k: 1.1 }, mount: { vi: 'Núi', k: 1.22 }, pass: { vi: 'Cửa ải', k: 1.35 }, desert: { vi: 'Sa mạc', k: 1.05 } };
const BLOCK = [['namtrinh', 'phekhau'], ['taythanh', 'phekhau']];   // sạn đạo đã đốt (sửa lại bằng sáng kiến Sạn đạo)
/* sáng kiến có sẵn lúc đầu (theo sử: Tần đã luyện sắt, làm trì đạo, đào kênh Trịnh Quốc, Linh Cừ…) */
const START_TECH = { tn: ['yetie', 'niugeng', 'liannu'], so: ['toushi'], han: ['zhengguo', 'dujiang'], ung: ['zhengguo', 'chidao'], tac: ['chidao'], dich: ['chidao'], yen: ['sinan'],
  hungno: ['yetie'], khautu: ['yetie'], vudien: ['yetie'], daiuyen: ['yetie'], daiha: ['yetie', 'toushi', 'niugeng'], dien: ['niugeng'], namviet: ['yetie', 'niugeng', 'lingqu'],
  aulac: ['liannu', 'niugeng'], cotrieutien: ['yetie'], khongtuoc: ['yetie', 'niugeng', 'toushi'], andala: ['niugeng'] };
Object.assign(START_TECH, { greek: ['yetie', 'niugeng', 'toushi'], persia: ['yetie', 'niugeng', 'toushi'], india: ['yetie', 'niugeng'], arab: ['niugeng', 'sinan'] });
Object.assign(START_TECH, { roman: ['yetie', 'niugeng', 'toushi'], egypt: ['yetie', 'niugeng', 'toushi'], celt: ['yetie'], norse: ['yetie'] });   // phần 6: châu Âu – Bắc Phi   // nước văn minh cổ ngoài Trung Hoa
export const ERA_NEED = [0, 3, 6, 10, 14, 20];   // số sáng kiến phải có trước khi nghĩ tới thời kỳ sau
export const MONTH_VI = m => 'tháng ' + m;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const sum = t => t.bo + t.ky + t.no;

/* ---------- thế giới tĩnh: vùng, vùng kề, địa hình, sông (đọc từ world-data.js đã nướng sẵn) ---------- */
export function buildWorld() {
  const n = PROVS.length, idx = {}; PROVS.forEach((p, i) => { idx[p.id] = i; });
  const key = (a, b) => a < b ? a + '-' + b : b + '-' + a, adj = WD.adj.map(l => l.slice()), strait = {}, routes = {}, blocked = {};
  const link = (a, b) => { if (a == null || b == null || a === b) return; if (!adj[a].includes(b)) adj[a].push(b); if (!adj[b].includes(a)) adj[b].push(a); };
  for (const [a, b, vi] of ROUTES) { link(idx[a], idx[b]); if (vi) routes[key(idx[a], idx[b])] = vi; }
  for (const [a, b, vi] of STRAITS) { link(idx[a], idx[b]); strait[key(idx[a], idx[b])] = vi; }
  for (const [a, b] of BLOCK) { link(idx[a], idx[b]); blocked[key(idx[a], idx[b])] = 1; }
  const pos = PROVS.map(p => G.proj(p.lon, p.lat));
  const rg = PROVS.map((p, i) => i < CN_COUNT ? 'tn' : (p.rg || FACTIONS.find(f => f.id === p.o)?.rg || ''));
  for (let it = 0; it < 4; it++) rg.forEach((r, i) => { if (r) return; const c = {}; adj[i].forEach(j => { if (rg[j]) c[rg[j]] = (c[rg[j]] || 0) + 1; }); const b = Object.entries(c).sort((x, y) => y[1] - x[1])[0]; if (b) rg[i] = b[0]; });
  return { adj, area: WD.area, cen: WD.cen, idx, pos, terr: WD.terr, river: Object.fromEntries(Object.entries(WD.river).map(([k, v]) => [k, G.RIVERS.find(r => r.id === v)?.vi || v])), coast: WD.coast || [], strait, routes, blocked, rg, n, key, cnN: CN_COUNT };
}

/* ---------- thời đại đang chơi (mỗi lúc chỉ một ván) ---------- */
let SC = HANSO;
export const curScen = () => SC;
export function useScen(sc) { SC = sc || HANSO; }
const techList = arr => { const o = []; for (const k of arr || []) { const m = /^all(\d)$/.exec(k); if (m) { for (const [id, T] of Object.entries(TECHS)) if (T.era <= +m[1]) o.push(id); } else if (TECHS[k]) o.push(k); } return o; };
function initFac(S, W, f) {
  const t = {};
  if (SC.id === 'hanso') { for (const k of [...(f.rg === 'tn' ? START_TECH.tn : []), ...(START_TECH[f.id] || []), ...(START_TECH[f.culture] || [])]) t[k] = 1; }
  else for (const k of techList([...(SC.startTech || []), ...(SC.tech?.[f.id] || [])])) t[k] = 1;
  S.F[f.id] = { reg: SC.reg?.[f.id], gold: f.gold || 0, food: f.food || 0, pres: f.pres || 10, alive: true, cards: [], rel: {}, war: {}, ally: {}, truce: {}, vassalOf: null, ruler: f.ruler, cap: f.cap ? W.idx[f.cap] ?? -1 : -1, cardT: 0, trade: {}, lostT: 0, tech: t, sk: 0 };
}
function initGen(S, W, g) {
  const gone = g.role === 'hidden' || g.role === 'event';
  S.Gn[g.id] = { f: g.f, lvl: 1, exp: 0, loyal: g.loyal ?? 100, wound: 0, cap: null, gone, at: g.at ? W.idx[g.at] ?? -1 : -1, role: gone ? 'gen' : g.role };
  if (g.army && !gone && W.idx[g.at] != null) S.A.push({ id: S.nextA++, o: g.f, p: W.idx[g.at], gen: g.id, t: { bo: 0, ky: 0, no: 0, ...g.army }, mor: 85, mv: 0, path: [], buff: {} });
}

/* ---------- số ngẫu nhiên tất định ---------- */
function rng(S) { let t = (S.rs = (S.rs + 0x6D2B79F5) | 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }

/* ---------- nâng ván cũ lên bản mới (giữ ván người chơi đang chơi) ---------- */
export const SAVE_V = 6;
const IDX = Object.fromEntries(PROVS.map((p, i) => [p.id, i]));
/* phần 6: quan hệ đầu ván của các nước châu Âu – Bắc Phi thời Hán Sở (only = chỉ áp khi có ít nhất một nước trong danh sách – dùng khi nâng ván cũ) */
function euDiplo(S, only) {
  const has = (a, b) => S.F[a] && S.F[b] && (!only || only.includes(a) || only.includes(b)), setRel = (a, b, v) => { S.F[a].rel[b] = v; S.F[b].rel[a] = v; };
  for (const [a, b, v] of HANSO_DIPLO.rel || []) if (has(a, b)) setRel(a, b, v);
  for (const [a, b] of HANSO_DIPLO.war || []) if (has(a, b)) { S.F[a].war[b] = S.F[b].war[a] = 0; setRel(a, b, Math.min(S.F[a].rel[b] ?? 0, -40)); }
  for (const [a, b] of HANSO_DIPLO.ally || []) if (has(a, b)) { S.F[a].ally[b] = S.F[b].ally[a] = true; setRel(a, b, Math.max(S.F[a].rel[b] ?? 0, 50)); }
}
export function migrate(S) {
  if (!S || !S.F || !S.P || !S.A || (S.v || 1) < 2) return null;
  /* phần 4: thời đại + thêm thành, nước, nhân vật mới của toàn châu Á vào ván cũ (giữ nguyên mọi thứ đã có) */
  S.scen = S.scen || 'hanso';
  const sc = scenSync(S.scen), W0 = { idx: IDX }, prev = SC; SC = sc;
  const nF = sc.factions.filter(f => !S.F[f.id]);
  for (const f of nF) { initFac(S, W0, f); for (const k in S.F) if (k !== f.id) { const v = f.neutral || k === 'neu' ? -10 : 0; S.F[f.id].rel[k] = v; if (S.F[k].rel) S.F[k].rel[f.id] = v; } }
  for (let i = S.P.length; i < PROVS.length; i++) { let o = ownerAt(sc, i); if (!S.F[o] || (S.F[o].alive === false && !nF.some(f => f.id === o))) o = 'neu'; const q = PROVS[i], lvl = sc.lvl[q.id] ?? q.lvl, wall = sc.wall[q.id] ?? q.wall;
    S.P.push({ o, lvl, wall, loy: o === 'neu' ? 55 : 68, gar: +(lvl * 1.1 + wall * .8).toFixed(1), b: {}, siege: null, buff: {}, rec: 0, road: 0 }); }
  for (const g of sc.gens) if (!S.Gn[g.id]) { initGen(S, W0, g); const st = S.Gn[g.id]; if (st.f && !S.F[st.f]?.alive) st.gone = true; }
  if (sc.id === 'hanso' && nF.length) euDiplo(S, nF.map(f => f.id));
  for (const f of nF) { const F = S.F[f.id]; if (f.neutral) continue; if (F.cap < 0 || S.P[F.cap]?.o !== f.id) { const own = S.P.map((q, i) => q.o === f.id ? i : -1).filter(i => i >= 0); F.cap = own.length ? own[0] : -1; } if (F.cap < 0) F.alive = false; }
  SC = prev;
  for (const k in S.F) { const F = S.F[k]; if (!F.reg) { const fd = sc.facMap[k] || (k === 'ta' ? S.custom?.fac : null); F.reg = sc.id === 'hanso' && k === 'so' ? 'phongkien' : regOfCulture(fd?.culture || ''); } F.pow = F.pow || 'taptrung'; F.pol = F.pol || []; }
  S.gov = S.gov || {}; const G = S.gov; G.off = G.off || {}; G.quan = G.quan || []; G.qn = G.qn || 1;
  S.xg = S.xg || {}; S.proj = S.proj || []; S.bridge = S.bridge || {};
  for (const k in S.F) { const F = S.F[k]; F.forge = F.forge || 0; F.eng = F.eng || 0; F.arm = F.arm || { bo: 0, no: 0, ky: 0, cong: 0 }; F.arm.khong = F.arm.khong || 0; }
  for (const P of S.P) { if (P.road == null) P.road = 0; }
  S.dis = S.dis || [];
  S.gov.tinh = S.gov.tinh || []; S.gov.tn = S.gov.tn || 1; S.queue = S.queue || []; S.opt = S.opt || {}; if (S.opt.histDeath == null) S.opt.histDeath = true;
  S.gov.dang = S.gov.dang || {}; if (!S.opt.trieu) S.opt.trieu = 'thang'; for (const k in S.F) S.F[k].bg = S.F[k].bg || {};   /* phần 6: đảng, buổi chầu, bang giao */
  for (const a of S.A) { if (a.wnd == null) a.wnd = 0; if (a.lead != null && !S.A.some(b => b.id === a.lead)) delete a.lead; }
  for (const g in S.Gn) { const st = S.Gn[g]; if (st.rk != null && st.rk > 3) st.rk = 3; }
  S.v = SAVE_V; return S;
}

/* ---------- tạo ván mới ---------- */
export function newState(W, opt = {}) {
  SC = scenSync(opt.scen);
  const H = SC.id === 'hanso', def = H ? 'so' : (SC.heroes?.[0] || SC.factions[0].id);
  const S = { v: 2, scen: SC.id, rs: (opt.seed ?? (Date.now() & 0xffffff)) | 0, turn: 1, month: SC.m0, year: SC.y0, diff: opt.diff ?? 1, player: opt.faction || def, mode: opt.mode || 'hist',
    F: {}, P: [], A: [], Gn: {}, ev: { fired: {}, flags: {} }, log: [], cy: {}, nextA: 1, stats: { won: 0, lost: 0, duels: 0, duelWon: 0, taken: 0 }, custom: null, off: null, over: null, title: 2 };
  for (const f of SC.factions) initFac(S, W, f);
  for (const a of SC.factions) for (const b of SC.factions) if (a.id !== b.id) S.F[a.id].rel[b.id] = 0;
  const setRel = (a, b, v) => { if (S.F[a] && S.F[b]) { S.F[a].rel[b] = v; S.F[b].rel[a] = v; } };
  if (H) {   /* quan hệ ban đầu: chư hầu do Bá Vương phong */
    const R0 = { cg: 60, hs: 40, lg: 40, hanam: 30, an: 20, ts: 25, nguy: 10, ung: 30, tac: 30, dich: 25, yen: 20, tb: 15, te: 35, gd: 0, han: -35, dai: -10, tdu: -25, ld: -20, hann: 5 };
    for (const [k, v] of Object.entries(R0)) setRel('so', k, v);
    setRel('han', 'ung', -30); setRel('han', 'tac', -15); setRel('han', 'dich', -15); setRel('ung', 'tac', 40); setRel('ung', 'dich', 40); setRel('tac', 'dich', 40);
    setRel('tdu', 'ts', -50); setRel('te', 'gd', -20); setRel('te', 'tb', -20); setRel('han', 'hann', 25); setRel('ld', 'yen', -30);
    euDiplo(S, null);
  } else {
    for (const [a, b, v] of SC.rel || []) setRel(a, b, v);
    for (const [a, b] of SC.war || []) if (S.F[a] && S.F[b]) { S.F[a].war[b] = S.F[b].war[a] = 0; setRel(a, b, Math.min(S.F[a].rel[b], -40)); }
    for (const [a, b] of SC.ally || []) if (S.F[a] && S.F[b]) { S.F[a].ally[b] = S.F[b].ally[a] = true; setRel(a, b, Math.max(S.F[a].rel[b], 50)); }
    for (const [a, b] of SC.vassal || []) if (S.F[a] && S.F[b]) { S.F[a].vassalOf = b; setRel(a, b, Math.max(S.F[a].rel[b], 40)); }
  }
  for (const f of SC.factions) if (f.neutral) for (const g of SC.factions) if (g.id !== f.id) { S.F[f.id].rel[g.id] = -10; S.F[g.id].rel[f.id] = -10; }
  PROVS.forEach((p, i) => { let o = ownerAt(SC, i); if (!S.F[o]) o = 'neu'; const lvl = SC.lvl[p.id] ?? p.lvl, wall = SC.wall[p.id] ?? p.wall;
    S.P.push({ o, lvl, wall, loy: o === 'neu' ? 55 : 68, gar: +(lvl * 1.1 + wall * .8).toFixed(1), b: {}, siege: null, buff: {}, rec: 0 }); });
  for (const g of SC.gens) initGen(S, W, g);
  for (const f of SC.factions) { const F = S.F[f.id]; if (f.neutral) continue; if (F.cap < 0 || S.P[F.cap]?.o !== f.id) { const own = S.P.map((q, i) => q.o === f.id ? i : -1).filter(i => i >= 0); F.cap = own.length ? own.sort((x, y) => S.P[y].lvl - S.P[x].lvl)[0] : -1; } if (F.cap < 0) F.alive = false; }
  if (!S.F[S.player] || !S.F[S.player].alive) S.player = def;
  if (S.mode === 'custom') setupCustom(S, W, opt);
  if (S.mode === 'officer') setupOfficer(S, W, opt);
  S.title = S.custom ? 0 : S.player === 'so' && H ? 3 : 2;
  const pl = S.F[S.player]; pl.sk = 10;
  pl.cards = H ? (S.player === 'so' ? ['phaphu', 'ycam'] : S.player === 'han' ? ['uocphap', 'vantru'] : ['vantru']) : [...(SC.cards?.[S.player] || ['vantru'])];
  S.hero = { gid: pl.ruler, lvl: 1, exp: 0, pts: 0, sp: 2, add: { wu: 0, tong: 0, tri: 0, chinh: 0 }, duel: [1, 1, 1], cmd: { tri: 0, uy: 0, tam: 0 },
    eq: { vk: H && S.player === 'so' ? 'bavuongkich' : null, giap: null, ngua: H && S.player === 'so' ? 'otruy' : null, bao: null }, bag: [] };
  if (S.off) pl.cards = ['vantru'];
  return migrate(S);
}
export const CUSTOM_START = HANSO.customStart;
function setupCustom(S, W, opt) {
  const fam = opt.family || 'vo', name = (opt.name || 'A Bảo').slice(0, 18), cs = (SC.customStart || CUSTOM_START)[fam], p = W.idx[cs];
  const st = { vo: [84, 72, 52, 45], nho: [46, 62, 84, 78], thuong: [50, 58, 74, 86] }[fam];
  S.custom = { fam, name, gid: 'ta_hero', fac: { id: 'ta', vi: 'Nghĩa quân ' + name, zh: '宝', py: 'bǎo', ch: '宝', chPy: 'bǎo', col: '#f4efe2', ruler: 'ta_hero', cap: cs,
    title: 'Hào kiệt ' + FAMILIES[fam].vi.toLowerCase(), tZh: '', tPy: '', agg: .5, mix: [5, 3, 2] },
    gen: { id: 'ta_hero', vi: name, zh: '阿宝', py: 'Ā Bǎo', f: 'ta', fam, wu: st[0], tong: st[1], tri: st[2], chinh: st[3], role: 'ruler', ch: '宝',
      bio: 'Con nhà ' + FAMILIES[fam].vi.toLowerCase() + ', dấy nghĩa giữa lúc thiên hạ chia năm xẻ bảy.' } };
  const old = S.P[p].o;
  S.A.forEach(a => { if (a.p === p && a.o !== old) return; if (a.p === p && old !== 'neu') a.p = S.F[a.o].cap; });
  for (const g in S.Gn) if (S.Gn[g].at === p && S.Gn[g].f === old && old !== 'neu') S.Gn[g].at = S.F[old].cap;
  S.F.ta = { gold: { vo: 650, nho: 750, thuong: 1500 }[fam], food: 900, pres: 35, alive: true, cards: [], rel: {}, war: {}, ally: {}, truce: {}, vassalOf: null, ruler: 'ta_hero', cap: p, cardT: 0, trade: {}, lostT: 0, tech: { yetie: 1, niugeng: 1 }, sk: 0 };
  for (const f of Object.keys(S.F)) if (f !== 'ta') { S.F.ta.rel[f] = 0; S.F[f].rel.ta = 0; }
  for (const f of Object.keys(S.F)) if (f !== 'ta') { S.F.ta.truce[f] = 10; S.F[f].truce.ta = 10; }
  for (const f of Object.keys(S.F)) if (f !== 'ta') { S.F.ta.truce[f] = 12; S.F[f].truce.ta = 12; }
  if (S.F.so) S.F.ta.rel.so = S.F.so.rel.ta = 30; if (old !== 'so' && old !== 'neu') S.F.ta.rel[old] = S.F[old].rel.ta = -15;
  S.P[p].o = 'ta'; S.P[p].loy = 80; S.P[p].gar = 3; S.P[p].lvl = Math.max(4, S.P[p].lvl); S.P[p].b = { market: 1, farm: 1 };
  S.A = S.A.filter(a => !(a.p === p && a.o === old && (a.gen === 'vuonglang')));
  if (old === 'neu' && S.Gn.vuonglang) S.Gn.vuonglang.gone = true;
  S.Gn.ta_hero = { f: 'ta', lvl: 1, exp: 0, loyal: 100, wound: 0, cap: null, gone: false, at: p, role: 'ruler' };
  S.A.push({ id: S.nextA++, o: 'ta', p, gen: 'ta_hero', t: fam === 'vo' ? { bo: 7, ky: 4, no: 2 } : { bo: 7, ky: 2, no: 3 }, mor: 85, mv: 0, path: [], buff: {} });
  S.P[p].wall = Math.max(S.P[p].wall, 2); S.P[p].gar = 4;
  const comp = SC.companions?.[fam];
  if (comp && S.Gn[comp]) {
  S.Gn[comp] = { f: 'ta', lvl: 1, exp: 0, loyal: 95, wound: 0, cap: null, gone: false, at: p, role: fam === 'vo' ? 'gen' : 'adv' };
  S.A = S.A.filter(a => a.gen !== comp); if (fam === 'vo') S.A.push({ id: S.nextA++, o: 'ta', p, gen: comp, t: { bo: 4, ky: 0, no: 1 }, mor: 80, mv: 0, path: [], buff: {} }); }
  S.player = 'ta';
}
/* phò tá: làm quan/tướng dưới trướng một vị chúa, lập công để thăng quan (phong vương thì có nước riêng) */
export const OFFICER_LORDS = HANSO.officerLords;
function setupOfficer(S, W, opt) {
  const fam = opt.family || 'vo', name = (opt.name || 'A Bảo').slice(0, 18), lord = S.F[opt.lord] ? opt.lord : (SC.officerLords || [])[0] || SC.factions[0].id, L = S.F[lord], p = L.cap;
  const st = { vo: [82, 68, 50, 44], nho: [44, 58, 84, 76], thuong: [48, 54, 72, 84] }[fam], lf = SC.facMap[lord];
  S.custom = { fam, name, gid: 'ta_hero', officer: true, fac: { id: 'ta', vi: 'Bộ khúc ' + name, zh: '宝', py: 'bǎo', ch: '宝', chPy: 'bǎo', col: '#f4efe2', ruler: 'ta_hero', cap: null,
    title: RANKS[fam][0].vi, tZh: RANKS[fam][0].zh, tPy: RANKS[fam][0].py, agg: .5, mix: [5, 3, 2], rg: lf.rg },
    gen: { id: 'ta_hero', vi: name, zh: '阿宝', py: 'Ā Bǎo', f: 'ta', fam, wu: st[0], tong: st[1], tri: st[2], chinh: st[3], role: 'ruler', ch: '宝',
      bio: 'Con nhà ' + FAMILIES[fam].vi.toLowerCase() + ', theo phò ' + lf.title + ' ' + (SC.genMap[lf.ruler]?.vi || '') + ', mong lập công danh.' } };
  S.F.ta = { gold: 150, food: 0, pres: 12, alive: true, cards: [], rel: {}, war: {}, ally: {}, truce: {}, vassalOf: lord, ruler: 'ta_hero', cap: -1, cardT: 0, trade: {}, lostT: 0, tech: {}, sk: 0 };
  for (const f of Object.keys(S.F)) if (f !== 'ta') { S.F.ta.rel[f] = S.F[lord].rel[f] ?? 0; S.F[f].rel.ta = S.F[f].rel[lord] ?? 0; }
  S.F.ta.rel[lord] = S.F[lord].rel.ta = 70;
  S.Gn.ta_hero = { f: 'ta', lvl: 1, exp: 0, loyal: 100, wound: 0, cap: null, gone: false, at: p, role: 'ruler' };
  S.A.push({ id: S.nextA++, o: 'ta', p, gen: 'ta_hero', t: { vo: { bo: 3, ky: 2, no: 1 }, nho: { bo: 2, ky: 0, no: 2 }, thuong: { bo: 2, ky: 1, no: 1 } }[fam], mor: 85, mv: 0, path: [], buff: {} });
  S.off = { lord, fam, rank: 0, merit: 0, favor: 50, order: null, king: false, deeds: [], orderT: 1 };
  S.player = 'ta';
}

/* =====================================================================
   Game: mọi thao tác. io = { event, battle, captive, offer, news, anim:{moves,battle,capture,refresh} }
   ===================================================================== */
export class Game {
  constructor(W, S, io) { this.W = W; this.S = S; this.io = io || headlessIO(); this.busy = false; SC = scenSync(S.scen); this.SC = SC; this.events = SC.id === 'hanso' ? EVENTS : compileStory(SC.events, SC); }
  rnd() { return rng(this.S); }
  pick(a) { return a[(this.rnd() * a.length) | 0]; }

  /* ---------- tra cứu ---------- */
  fac(id) { return id === 'ta' && this.S.custom ? this.S.custom.fac : SC.facMap[id] || FACTIONS.find(f => f.id === id); }
  gd(gid) { if (this.S.xg?.[gid]) return this.S.xg[gid]; return gid === 'ta_hero' && this.S.custom ? this.S.custom.gen : SC.genMap[gid] || GENS.find(g => g.id === gid); }
  pn(p) { return this.S.P[p]?.nm || SC.names[PROVS[p]?.id]?.[0] || PROVS[p]?.vi || ''; }   // tên thành (người chơi đặt lại được)
  get facIds() { return Object.keys(this.S.F); }
  alive(f) { return this.S.F[f] && this.S.F[f].alive; }
  P(i) { return this.S.P[i]; }
  prov(i) { const n = this.S.P[i]?.nm, e = SC.names[PROVS[i]?.id]; return n || e ? { ...PROVS[i], ...(e ? { vi: e[0], zh: e[1] || PROVS[i].zh, py: e[2] || PROVS[i].py, note: e[3] || PROVS[i].note } : {}), ...(n ? { vi: n } : {}) } : PROVS[i]; }
  owner(i) { return this.S.P[i].o; }
  army(id) { return this.S.A.find(a => a.id === id); }
  armiesAt(p, f) { return this.S.A.filter(a => a.p === p && (f == null || a.o === f)); }
  armiesOf(f) { return this.S.A.filter(a => a.o === f); }
  provsOf(f) { const r = []; this.S.P.forEach((p, i) => { if (p.o === f) r.push(i); }); return r; }
  armyOfGen(g) { return this.S.A.find(a => a.gen === g); }
  gensOf(f) { return Object.keys(this.S.Gn).filter(g => { const s = this.S.Gn[g]; return s.f === f && !s.gone && !s.cap; }); }
  isNeutral(f) { return f === 'neu'; }
  atWar(a, b) { if (a === b) return false; if (a === 'neu' || b === 'neu') return true; return this.S.F[a].war[b] != null; }
  allied(a, b) { return a !== b && !!this.S.F[a].ally[b]; }
  friendly(a, b) { if (a === b) return true; if (a === 'neu' || b === 'neu') return false; const A = this.S.F[a], B = this.S.F[b]; return !!A.ally[b] || A.vassalOf === b || B.vassalOf === a || (A.vassalOf && A.vassalOf === B.vassalOf); }
  rel(a, b) { return this.S.F[a].rel[b] ?? 0; }
  addRel(a, b, d) { if (a === b || a === 'neu' || b === 'neu') return; const F = this.S.F; F[a].rel[b] = clamp((F[a].rel[b] ?? 0) + d, -100, 100); F[b].rel[a] = clamp((F[b].rel[a] ?? 0) + d, -100, 100); }
  troops(a) { return sum(a.t); }
  stat(gid) {
    const d = this.gd(gid); if (!d) return { wu: 30, tong: 30, tri: 30, chinh: 30 };
    const s = this.S.Gn[gid], L = (s?.lvl || 1) - 1, r = { wu: Math.min(110, d.wu + L), tong: Math.min(110, d.tong + L * 2 + (s?.rk != null ? GEN_RANKS[s.rk].tong : 0)), tri: d.tri, chinh: d.chinh };
    if (s?.tuoc && NOBLE[s.tuoc].bon) for (const k in NOBLE[s.tuoc].bon) r[k] += NOBLE[s.tuoc].bon[k];
    if (gid === this.S.hero.gid) { const H = this.S.hero; for (const k in H.add) r[k] += H.add[k]; for (const sl in H.eq) { const it = ITEMS[H.eq[sl]]; if (it) for (const k in it.bon) if (r[k] != null) r[k] += it.bon[k]; } }
    return r;
  }
  famOf(f) { const r = this.S.F[f]?.ruler; return r ? this.gd(r)?.fam || 'dan' : 'dan'; }
  /* ---------- sáng kiến, đặc tính, đường biển ---------- */
  officer() { const O = this.S.off; return O && !O.king ? O : null; }
  techOf(f) { const O = this.officer(); return O && f === this.S.player ? this.S.F[O.lord].tech : this.S.F[f]?.tech || {}; }
  tk(f, id) { return !!this.techOf(f)[id]; }
  canSea(f) { return !!(this.fac(f)?.sea || this.tk(f, 'louchuan') || this.tk(f, 'zhinan') || this.tk(f, 'baothuyen') || this.tk(f, 'lunchuan') || this.provsOf(f).some(p => this.S.P[p].b.cang)); }
  /* tài nguyên: số "phần" của một loại (thành có mỏ tính gấp đôi) */
  resN(f, r) { let n = 0; for (const p of this.provsOf(f)) if ((PROVS[p].res || []).includes(r)) n += this.S.P[p].b.mo ? 2 : 1; return n; }
  resGold(p) { const P = this.S.P[p], f = P.o; let g = 0; for (const r of PROVS[p].res || []) { const R = RESOURCES[r]; if (!R) continue; let v = R.g; if (r === 'than' && this.tk(f, 'meitan')) v += 20; if (r === 'dau' && this.tk(f, 'shiyou')) v += 40; g += v * (P.b.mo ? 2 : 1); } return g; }
  edgeOk(f, a, b) { const k = this.W.key(a, b); if (this.W.blocked[k] && !this.tk(f, 'zhandao')) return false; if (this.W.strait[k] && !this.canSea(f)) return false; return true; }
  nb(f, c) { return this.W.adj[c].filter(n => this.edgeOk(f, c, n)); }
  trait(f) { const t = this.fac(f)?.trait; if (t === 'nothan' && this.S.ev.flags.nothanLost) return null; return t || null; }
  /* hiệu ứng cộng dồn của thể chế + phân quyền + chính sách (+ cương lĩnh đảng tự soạn) */
  gk(f) {
    const F = this.S.F[f], o = {}; if (!F) return o; const add = fx => { for (const k in fx) o[k] = (o[k] || 0) + fx[k]; };
    add(REGIMES[F.reg]?.fx || {}); add(POWERS[F.pow]?.fx || {}); for (const id of F.pol || []) add(POLICIES[id]?.fx || {});
    if (F.reg === 'dangta' && F.party) for (const id of F.party.planks || []) add(PLANKS[id]?.fx || {});
    return o;
  }
  gv(f, k) { return this.gk(f)[k] || 0; }
  polSlots(f = this.S.player) { const F = this.S.F[f]; return 3 + (['tamtinh', 'danchu', 'laphien'].includes(F.reg) ? 1 : 0) + (this.offK('thuatuong') >= .6 ? 1 : 0); }
  regWhy(id, f = this.S.player) {
    const R = REGIMES[id] || POWERS[id], F = this.S.F[f]; if (!R) return 'Không có.';
    if (!this.isRuler()) return 'Chỉ chúa mới đổi được thể chế.';
    if (R.need && this.techCount(f) < R.need) return `Cần ${R.need} sáng kiến (đang có ${this.techCount(f)}).`;
    if ((F.regT ?? -99) > this.S.turn - 12) return `Vừa cải cách – còn ${12 - (this.S.turn - F.regT)} tháng nữa mới đổi tiếp.`;
    if (POWERS[id] === R && id === 'tamquyen' && !['danchu', 'laphien', 'conghoaqt', 'dangta'].includes(F.reg)) return 'Tam quyền phân lập cần thể chế cộng hòa, lập hiến hoặc đảng tự soạn.';
    if (F.gold < REG_COST) return `Cần ${REG_COST} vàng cho cuộc cải cách.`;
    return '';
  }
  setRegime(id, party = null, f = this.S.player) {
    const w = this.regWhy(id, f); if (w) return { ok: false, msg: w };
    const F = this.S.F[f], isPow = !!POWERS[id]; F.gold -= REG_COST; F.regT = this.S.turn;
    if (isPow) F.pow = id; else { F.reg = id; if (id === 'dangta') F.party = party || F.party || { nm: 'Đảng Ā Bǎo', ch: '宝', planks: ['dansinh', 'phuquoc', 'khaitri'] }; if (F.pow === 'tamquyen' && !['danchu', 'laphien', 'conghoaqt', 'dangta'].includes(id)) F.pow = 'taptrung'; }
    for (const p of this.provsOf(f)) this.S.P[p].loy = Math.max(0, this.S.P[p].loy - 10);   /* cải cách nào cũng làm dân xáo động một thời gian */
    while ((F.pol || []).length > this.polSlots(f)) F.pol.pop();
    const R = isPow ? POWERS[id] : REGIMES[id]; this.news(`Cải cách: theo ${R.vi} ${R.zh} (${R.py}).`, 'gov'); return { ok: true, msg: `Đã chuyển sang ${R.vi}. Dân tâm tạm giảm vì xáo trộn.` };
  }
  polWhy(id, f = this.S.player) {
    const P = POLICIES[id], F = this.S.F[f]; if (!P) return 'Không có.'; if (!this.isRuler()) return 'Chỉ chúa mới ban chính sách.';
    if ((F.pol || []).includes(id)) return '';
    if (P.need && this.techCount(f) < P.need) return `Cần ${P.need} sáng kiến.`;
    const clash = { trongnong: 'trongthuong', trongthuong: 'trongnong', haicam: 'thongthuong', thongthuong: 'haicam', phubinh: 'mobinh', mobinh: 'phubinh' }[id];
    if (clash && F.pol.includes(clash)) return `Trái với ${POLICIES[clash].vi} đang dùng.`;
    if (F.pol.length >= this.polSlots(f)) return `Đã đủ ${this.polSlots(f)} chính sách – bỏ bớt một cái trước.`;
    if (F.gold < POL_COST) return `Cần ${POL_COST} vàng.`;
    return '';
  }
  togglePolicy(id, f = this.S.player) {
    const F = this.S.F[f]; F.pol = F.pol || [];
    if (F.pol.includes(id)) { F.pol = F.pol.filter(x => x !== id); return { ok: true, msg: `Bãi bỏ ${POLICIES[id].vi}.` }; }
    const w = this.polWhy(id, f); if (w) return { ok: false, msg: w };
    F.gold -= POL_COST; F.pol.push(id); const P = POLICIES[id]; this.news(`Ban hành chính sách ${P.vi} ${P.zh} (${P.py}).`, 'gov'); return { ok: true, msg: `Ban hành ${P.vi}.` };
  }
  setParty(party, f = this.S.player) { const F = this.S.F[f]; if (F.reg !== 'dangta') return { ok: false, msg: 'Chưa theo thể chế Đảng tự soạn.' };
    const pk = (party.planks || []).filter(k => PLANKS[k]).slice(0, 3); F.party = { nm: String(party.nm || F.party?.nm || 'Đảng Ā Bǎo').slice(0, 30), ch: String(party.ch || F.party?.ch || '宝').slice(0, 2), planks: pk }; return { ok: true }; }
  typeMul(f) {
    const m = { bo: 1, ky: 1, no: 1 }, t = this.trait(f), T = id => this.tk(f, id);
    if (t === 'kyxa') m.ky *= 1.3; else if (t === 'hanhuyet') m.ky *= 1.35; else if (t === 'nothan') m.no *= 1.2; else if (t === 'tuongbinh') m.bo *= 1.15; else if (t === 'phalanx') m.bo *= 1.2;
    else if (TRAITS[t]?.k) for (const k in TRAITS[t].k) if (m[k]) m[k] *= 1 + TRAITS[t].k[k];
    if (T('yetie')) m.bo *= 1.1; if (T('liannu')) m.no *= 1.2; if (T('madeng')) m.ky *= 1.25;
    for (const k of TYPES) m[k] *= 1 + this.armK(f, k);   // quân giới do đội rèn làm ra
    if (f === this.S.player) { m.ky *= 1 + .05 * this.offK('thaibo'); const ty = 1 + .1 * this.offK('thaiuy'); for (const k of TYPES) m[k] *= ty; }
    let all = 1; if (T('bailian')) all *= 1.12; if (T('guangang')) all *= 1.18; if (T('huoyao')) all *= 1.1; if (T('huochong')) all *= 1.25;
    all *= 1 + this.gv(f, 'army');
    if (T('daibac')) all *= 1.08; if (T('feiji')) all *= 1.12; if (T('niaochong')) m.no *= 1.25; if (T('jiqiang')) m.no *= 1.35; if (T('tanke')) m.ky *= 1.45;
    all *= 1 + this.armK(f, 'khong'); if (T('shiyou')) all *= 1 + Math.min(.2, .05 * this.provsOf(f).filter(p => (PROVS[p].res || []).includes('dau') && this.S.P[p].b.mo).length);
    m.bo *= 1 + Math.min(.12, .03 * this.resN(f, 'sat')); m.ky *= 1 + Math.min(.12, .03 * this.resN(f, 'ngua')); m.no *= 1 + Math.min(.08, .02 * this.resN(f, 'dong'));
    if (T('huoyao') && this.resN(f, 'diem') && this.resN(f, 'luuhuynh')) all *= 1.05;
    for (const k of TYPES) m[k] *= all; return m;
  }
  techCount(f) { return Object.keys(this.techOf(f)).length; }
  /* vùng "quê nhà" của một phe: vùng gốc + vùng đã giữ từ 3 thành trở lên (đất lạ thì dân khó phục, quân dễ hao) */
  homeRg(f) { const h = new Set([this.fac(f)?.rg || 'tn']), c = {}; for (const p of this.provsOf(f)) c[this.W.rg[p]] = (c[this.W.rg[p]] || 0) + 1; for (const r in c) if (c[r] >= 3) h.add(r); return h; }
  overK(f) { const n = this.provsOf(f).length; let k = n > 14 ? Math.min(.3, (n - 14) * .006) : 0; if (f === this.S.player) k *= 1 - .5 * this.offK('ngusu') - .2 * this.dangK('kiemtra') - .2 * Math.min(1, this.S.gov.quan.filter(q => q.gov).length / 4) - .2 * Math.min(1, (this.S.gov.tinh || []).filter(t => Object.keys(t.h).length).length / 3); return 1 - Math.max(0, k); }
  /* điểm sáng kiến mỗi tháng */
  skRate(f) {
    const S = this.S, O = this.officer();
    if (O && f === S.player) { let r = 1.6 + O.rank * .6 + (O.fam === 'nho' ? 1.6 : 0) + (this.stat(S.hero.gid).tri >= 80 ? .8 : 0); if (this.tk(f, 'zaozhi')) r *= 1.5; return +r.toFixed(1); }
    const my = this.provsOf(f); if (!my.length) return 0;
    let r = 1 + my.length * .12 + (S.P[this.capital(f)]?.lvl >= 4 ? .8 : 0) + my.filter(p => PROVS[p].spec === 'school').length * 1.5 + my.filter(p => S.P[p].b.hoccung).length + (S.P[this.capital(f)]?.b.hoccung ? 1 : 0);
    r += Math.min(3, this.gensOf(f).filter(g => this.S.Gn[g].role === 'adv' && this.stat(g).tri >= 80).length) * .6;
    if (this.famOf(f) === 'nho') r *= 1.5; if (this.tk(f, 'zaozhi')) r *= 1.5; if (f === S.player) r *= 1.25 * (1 + .25 * this.offK('thaithuong'));
    r += this.gv(f, 'sk');
    return +Math.max(0, r).toFixed(1);
  }
  techWhy(f, id) {   // '' = áp dụng được; ngược lại là lý do
    const T = TECHS[id]; if (!T) return 'Không có sáng kiến này.'; if (this.tk(f, id)) return 'Đã có.';
    if (T.need && !this.tk(f, T.need)) return 'Cần có ' + TECHS[T.need].vi + ' trước.';
    if (this.techCount(f) < ERA_NEED[T.era]) return `Cần ${ERA_NEED[T.era]} sáng kiến trước khi nghĩ tới thời kỳ "${['Đương thời', 'Sắp tới', 'Vượt thời đại', 'Vượt rất xa'][T.era]}".`;
    if ((this.S.F[f].sk || 0) < T.cost) return `Cần ${T.cost} điểm sáng kiến.`;
    return '';
  }
  /* áp dụng sáng kiến; người phò tá thì dâng lên chúa (chúa áp dụng, mình được công) */
  adopt(id, f = this.S.player) {
    const why = this.techWhy(f, id); if (why) return { ok: false, msg: why };
    const T = TECHS[id], F = this.S.F[f], O = this.officer(); F.sk -= T.cost;
    if (O && f === this.S.player) { this.S.F[O.lord].tech[id] = 1; this.merit(20 + T.era * 12, 'Dâng sáng kiến ' + T.vi); if (O.order?.k === 'tech') O.order.done = true; }
    else F.tech[id] = 1;
    this.techApply(O && f === this.S.player ? O.lord : f, id);
    if (f === this.S.player || O) this.news(`${O && f === this.S.player ? 'Chúa thượng dùng sáng kiến' : 'Áp dụng sáng kiến'} ${T.vi} ${T.zh} (${T.py}): ${T.eff}`, 'tech');
    return { ok: true, msg: T.eff };
  }
  techApply(f, id) { if (id === 'yinshua') this.pres(f, 10); if (id === 'zaozhi') this.provsOf(f).forEach(p => { this.S.P[p].loy = Math.min(100, this.S.P[p].loy + 5); }); }
  moves(a) {
    let m = 1; const t = this.troops(a); if (t > 0 && a.t.ky / t >= .45) m++;
    if (a.gen && a.gen === this.S.hero.gid && a.o === this.S.player) { for (const sl in this.S.hero.eq) m += ITEMS[this.S.hero.eq[sl]]?.bon.mv || 0; }
    else if (a.gen === 'hangvu') m++;   // Ô Truy khi Hạng Vũ do máy điều khiển
    const o = this.owner(a.p); if (this.tk(a.o, 'chidao') && (o === a.o || this.friendly(a.o, o))) m++;   // trì đạo: đi nhanh trong đất mình
    if (this.tk(a.o, 'feiji')) m++; if (this.tk(a.o, 'tielu') && (o === a.o || this.friendly(a.o, o))) m++;
    return Math.min(5, m) + (a.buff.amdo ? 2 : 0) + (a.buff.dash || 0);
  }
  foodCap(f) { const c = (800 + this.provsOf(f).reduce((s, p) => s + 120 + (PROVS[p].spec === 'granary' ? 300 : 0) + (this.S.P[p].b.farm ? 60 : 0), 0)) * (this.tk(f, 'changping') ? 1.6 : 1) * (f === this.S.player ? 1 + .2 * this.offK('trituc') : 1); return Math.round(Math.max(c, this.S.F[f]?.capBoost || 0)); }
  power(f) { let p = 0; for (const a of this.S.A) if (a.o === f) p += this.troops(a); this.S.P.forEach(q => { if (q.o === f) p += q.gar * .5; }); return p; }
  capital(f) { const c = this.S.F[f].cap; return c >= 0 && this.S.P[c].o === f ? c : this.provsOf(f)[0] ?? -1; }
  news(s, k = 'info', p = -1) { this.S.log.unshift({ t: this.S.turn, s, k, p }); if (this.S.log.length > 160) this.S.log.length = 160; this.io.news?.(s, k, p); }
  /* biên niên: các mục của tháng đang tới (theo lịch thời đại) */
  chronNow(turn = this.S.turn) { const d = this.dateVi(turn); return chronSync(this.S.scen || 'hanso').filter(e => e.y === d.y && (e.m || 6) === d.m); }
  chronUpTo(turn = this.S.turn) { const d = this.dateVi(turn), bc = !!this.SC.bc; return chronSync(this.S.scen || 'hanso').filter(e => bc ? (e.y > d.y || (e.y === d.y && (e.m || 6) <= d.m)) : (e.y < d.y || (e.y === d.y && (e.m || 6) <= d.m))); }
  chronTick() {   /* nhân vật mất vì bệnh, tuổi già đúng năm tháng sử chép (bật/tắt trong Cài đặt); người chơi và chúa của người chơi không bị ảnh hưởng */
    const S = this.S, out = [];
    for (const e of this.chronNow()) {
      out.push(e); if (!e.die || e.vio || S.ev.fired['ch' + e.i] || S.opt?.histDeath === false) continue;   /* vio: chết trận, bị giết, tự vẫn – tùy diễn biến ván, không tự xảy ra */ S.ev.fired['ch' + e.i] = S.turn;
      const st = S.Gn[e.die]; if (!st || st.gone || e.die === S.hero?.gid || e.die === 'ta_hero' || (S.F[S.player]?.ruler === e.die)) continue;
      const nm = this.gd(e.die)?.vi || e.die, f = st.f; st.gone = true; st.cap = null; this.vacate(e.die);
      const a = this.armyOfGen(e.die); if (a) a.gen = null;
      if (f && S.F[f]?.ruler === e.die) { const hr = this.gd(e.die)?.heir, ok = hr && S.Gn[hr] && !S.Gn[hr].gone && !S.Gn[hr].cap && S.Gn[hr].f === f;   /* người nối ngôi theo sử (heir) nếu còn ở nước ấy, không thì tướng giỏi nhất */
        const h = ok ? hr : this.gensOf(f).sort((x, y) => this.stat(y).tong + this.stat(y).chinh - this.stat(x).tong - this.stat(x).chinh)[0]; if (h) { S.F[f].ruler = h; S.Gn[h].role = 'ruler'; } }
      this.news(`🕯️ ${nm} qua đời – ${e.vi} (theo sử).`, f === S.player ? 'bad' : 'gen', -1);
    }
    return out;
  }
  dateVi(turn = this.S.turn) { const m0 = SC.m0 + turn - 1, k = Math.floor((m0 - 1) / 12), y = SC.bc ? SC.y0 - k : SC.y0 + k, m = ((m0 - 1) % 12) + 1; return { m, y, s: `Tháng ${m} · năm ${y}${SC.bc ? ' TCN' : ''}` }; }
  canEnter(f, p) { const o = this.owner(p); return o === f || this.friendly(f, o) || this.atWar(f, o); }
  canPass(f, p) { const o = this.owner(p); if (!(o === f || this.friendly(f, o))) return false; return !this.S.A.some(a => a.p === p && this.atWar(f, a.o)); }
  hostileAt(f, p) { const o = this.owner(p); return (this.atWar(f, o) && o !== f) || this.S.A.some(a => a.p === p && this.atWar(f, a.o)); }

  /* đường đi ngắn nhất qua vùng đi được; điểm cuối có thể là vùng địch */
  path(f, from, to) {
    if (from === to) return [];
    const prev = new Map([[from, -1]]), q = [from];
    while (q.length) {
      const c = q.shift();
      for (const n of this.nb(f, c)) {
        if (prev.has(n)) continue;
        if (n === to) { if (!this.canEnter(f, n)) return null; prev.set(n, c); const r = [n]; let k = c; while (k !== from) { r.unshift(k); k = prev.get(k); } return r; }
        if (this.canPass(f, n)) { prev.set(n, c); q.push(n); }
      }
    }
    return null;
  }
  /* đường sá, cầu: chặng có đường nện 0,7 bước, đường lát đá 0,5; qua sông phải có cầu thì đường mới thông */
  roadLv(a, b) { const k = this.W.key(a, b); let r = Math.min(this.S.P[a].road || 0, this.S.P[b].road || 0); if (this.W.river[k] && !this.S.bridge[k]) r = 0; if (this.S.bridge[k]) r = Math.max(r, 1); return r; }
  stepCost(a, b, f) { const lv = this.roadLv(a, b); if (f && this.W.strait[this.W.key(a, b)] && this.tk(f, 'lunchuan')) return .5; if (f && lv >= 2 && this.tk(f, 'tielu')) return .3; return [1, .7, .5][lv]; }
  reach(a) {   // vùng tới được trong lượt này: {p: 'move'|'attack'} (tính theo bước, có đường thì đi xa hơn)
    const out = {}; if (!a || a.mv <= .01) return out;
    const best = new Map([[a.p, 0]]), q = [[0, a.p]];
    while (q.length) {
      let bi = 0; for (let i = 1; i < q.length; i++) if (q[i][0] < q[bi][0]) bi = i;
      const [d, c] = q.splice(bi, 1)[0]; if (d > best.get(c) + 1e-9) continue;
      for (const n of this.nb(a.o, c)) {
        const nd = d + this.stepCost(c, n, a.o); if (nd > a.mv + 1e-6) continue;
        if (this.hostileAt(a.o, n)) { if (this.canEnter(a.o, n) || this.S.A.some(b => b.p === n && this.atWar(a.o, b.o))) out[n] = 'attack'; continue; }
        if (this.canPass(a.o, n) && (!best.has(n) || nd < best.get(n) - 1e-9)) { best.set(n, nd); out[n] = 'move'; q.push([nd, n]); }
      }
    }
    delete out[a.p]; return out;
  }

  /* ---------- sức đánh ---------- */
  sideInfo(f, armies, p, def) {
    const t = { bo: 0, ky: 0, no: 0 }; let mor = 0, n = 0, best = null, bs = -1, buf = {};
    for (const a of armies) { for (const k of TYPES) t[k] += a.t[k]; const w = this.troops(a); mor += a.mor * w; n += w; if (a.gen) { const s = this.stat(a.gen); if (s.tong + s.wu * .4 > bs) { bs = s.tong + s.wu * .4; best = a.gen; } } Object.assign(buf, a.buff); }
    if (def) { const P = this.S.P[p], g = P.gar; if (g > 0) { t.bo += g * .7; t.no += g * .3; mor += 70 * g; n += g; } }
    return { f, t, t0: { ...t }, mor: n ? mor / n : 70, gen: best, buf, armies, def, p };
  }
  sidePower(sd, en, ctx) {
    const etot = sum(en.t) || 1; let p = 0;
    const tm = this.typeMul(sd.f);
    if (sd.def && this.trait(sd.f) === 'nothan' && PROVS[sd.p].id === 'coloa') tm.no *= 1.5;   // nỏ thần giữ Cổ Loa
    for (const k of TYPES) { let c = 0; for (const j of TYPES) c += en.t[j] / etot * CTR[k][j]; p += sd.t[k] * BASE[k] * c * tm[k]; }
    const s = sd.gen ? this.stat(sd.gen) : { tong: 35, wu: 35 };
    p *= 1 + s.tong * .005 + s.wu * .002;
    const fam = this.famOf(sd.f); if (fam === 'vo') p *= 1.12; else if (fam === 'nho') p *= .95;
    if (sd.gen === 'hangvu') p *= 1.1;
    p *= .5 + sd.mor / 200;
    if (sd.def) { const P = this.S.P[sd.p]; let w = P.wall * (P.siege ? Math.max(0, 1 - .2 * P.siege.t) : 1); if (ctx.noWall) w = 0; if (P.buff.batxi) w *= .5; if (this.tk(en.f, 'toushi')) w *= .5; w *= 1 - Math.min(.7, this.armWall(en.f)); if (sd.f === this.S.player && sd.p === this.capital(sd.f)) w += .6 * this.offK('veuy'); p *= TERR[this.W.terr[sd.p]].k * (1 + .28 * w); if (P.buff.batxi) p *= .5; }
    else { if (ctx.river && !this.tk(sd.f, 'feiji')) p *= .88; if (ctx.ambush) p *= .6; if (en.def && this.S.P[en.p].wall > 0 && this.tk(sd.f, 'huoyao')) p *= 1.3; if (en.def && this.S.P[en.p].wall > 0 && this.hasBomb(sd.f)) p *= 1.2; if (en.def && this.S.P[en.p].wall > 0 && this.tk(sd.f, 'daibac')) p *= 1.3; if (en.def && this.S.P[en.p].wall > 0 && this.tk(sd.f, 'feiji')) p *= 1.3; }
    if (sd.buf.phaphu) p *= 1.5; if (sd.buf.boithuy) p *= 1.35; if (sd.buf.banh && this.S.turn <= sd.buf.banh) p *= 1.4; if (sd.buf.bietco && this.S.turn <= sd.buf.bietco) p *= 1.5;
    if (ctx.duel === sd.f) p *= 1.15; else if (ctx.duel && ctx.duel !== 'none') p *= .88;
    if (sd.f !== this.S.player && sd.f !== 'neu') p *= [.9, 1, 1.1][this.S.diff];
    return p;
  }
  /* trận đánh 3 hiệp. Trả về báo cáo */
  fight(att, def, ctx = {}) {
    const rep = { rounds: [], aStart: sum(att.t), dStart: sum(def.t) };
    if (ctx.uy) def.mor = Math.max(10, def.mor - ctx.uy); if (ctx.uyD) att.mor = Math.max(10, att.mor - ctx.uyD);
    for (let r = 0; r < 3; r++) {
      const pa = this.sidePower(att, def, ctx), pd = this.sidePower(def, att, ctx), K = .1;
      const la = Math.min(sum(att.t), pd * K * (.85 + .3 * this.rnd())), ld = Math.min(sum(def.t), pa * K * (.85 + .3 * this.rnd()));
      const ta = sum(att.t) || 1, td = sum(def.t) || 1;
      lose(att.t, la); lose(def.t, ld);
      att.mor = clamp(att.mor - la / ta * 65, 0, 100); def.mor = clamp(def.mor - ld / td * 65, 0, 100);
      rep.rounds.push({ pa, pd, la, ld });
      if (att.mor < 14 || def.mor < 14 || sum(att.t) < .2 || sum(def.t) < .2) break;
    }
    const fa = this.sidePower(att, def, ctx) * (att.mor + 10), fd = this.sidePower(def, att, ctx) * (def.mor + 10);
    rep.win = sum(def.t) < .2 || (sum(att.t) >= .2 && fa > fd && att.mor >= 14) || def.mor < 14 && att.mor >= def.mor ? 'att' : 'def';
    const loser = rep.win === 'att' ? def : att; lose(loser.t, sum(loser.t) * .12);
    rep.aEnd = sum(att.t); rep.dEnd = sum(def.t);
    return rep;
  }
  /* ghi kết quả trận vào các đạo quân thật */
  applySide(sd) {
    const r = {}; for (const x of TYPES) r[x] = sd.t0[x] > 0 ? sd.t[x] / sd.t0[x] : 1;
    if (sd.def) { const P = this.S.P[sd.p]; P.gar = +(P.gar * (.7 * r.bo + .3 * r.no)).toFixed(2); }
    for (const a of sd.armies) { const b0 = this.troops(a); for (const x of TYPES) a.t[x] = +(a.t[x] * r[x]).toFixed(2); a.mor = Math.round(sd.mor); const lost = b0 - this.troops(a); if (lost > 0) a.wnd = +((a.wnd || 0) + lost * .35).toFixed(2); }   // 35% thương binh, có y quán thì cứu lại được
  }

  /* ---------- hành quân của người chơi (và máy) ---------- */
  async moveArmy(id, dest, ai = false) {
    const a = this.army(id); if (!a || a.p === dest) return { ok: false };
    const route = this.path(a.o, a.p, dest); if (!route) return { ok: false, msg: 'Không có đường đi.' };
    a.path = route.slice();
    return this.advance(a, ai);
  }
  async advance(a, ai) {
    let res = { ok: true };
    while (a.path.length && a.mv > .01 && this.army(a.id)) {
      const nx = a.path[0], cost = this.stepCost(a.p, nx, a.o);
      if (!this.canEnter(a.o, nx)) { a.path = []; break; }
      if (a.mv < cost - 1e-6) break;
      if (this.hostileAt(a.o, nx)) {
        a.path = []; const from = a.p; a.mv = 0;
        await this.io.anim.moves([{ id: a.id, from, to: nx, half: true }]);
        res = await this.attack(a, nx, from, ai); break;
      }
      const from = a.p; a.p = nx; a.path.shift(); a.mv = +Math.max(0, a.mv - cost).toFixed(2);
      await this.io.anim.moves([{ id: a.id, from, to: nx }]);
    }
    if (this.army(a.id) && !a.path.length) a.path = [];
    if (!res.rep && !ai && this.army(a.id)) await this.gather(a);
    return res;
  }
  /* quân đoàn: các đạo theo chủ lực tự kéo về chỗ chủ lực (nếu đường thông và còn bước đi) */
  async gather(L) {
    if (!L || this.followersOf(L).length === 0 || this.hostileAt(L.o, L.p)) return;
    for (const b of this.followersOf(L)) {
      if (b.p === L.p || b.mv <= .01) continue; const r = this.path(b.o, b.p, L.p);
      if (!r || r.some(q => this.hostileAt(b.o, q))) continue; b.path = r; await this.advance(b, true);
    }
  }
  /* đánh vào vùng nx (đang ở from) */
  async attack(a, nx, from, ai) {
    const S = this.S, f = a.o, P = S.P[nx], o = P.o, pl = S.player;
    const enemies = this.S.A.filter(b => b.p === nx && this.atWar(f, b.o));
    const own = this.atWar(f, o) && o !== f;
    const fol = this.S.A.filter(b => b.lead === a.id && b.p === from && b.o === f && b !== a); fol.forEach(b => { b.mv = 0; b.path = []; });   // quân đoàn đánh cùng chủ lực
    const att = this.sideInfo(f, [a, ...fol, ...this.S.A.filter(b => b.p === nx && b.o === f && b !== a)], nx, false);
    const defF = enemies[0]?.o || o;
    const def = this.sideInfo(defF, enemies.filter(b => b.o === defF || this.friendly(b.o, defF)), nx, own);
    const pull = () => fol.forEach(b => { if (this.army(b.id)) b.p = nx; });
    if (sum(def.t) < .15) { if (own) await this.capture(nx, f, a); else { a.p = nx; } a.p = nx; pull(); this.io.anim.refresh?.(); return { ok: true, took: own }; }
    const rk = Math.min(from, nx) + '-' + Math.max(from, nx), river = this.S.bridge[rk] ? null : this.W.river[rk];
    const ctx = { river, ambush: P.buff.thapdien && !this.friendly(f, o), noWall: a.buff.amdo };
    if (a.gen === S.hero.gid && f === pl) ctx.uy = S.hero.cmd.uy * 6; if (def.gen === S.hero.gid && defF === pl) ctx.uyD = S.hero.cmd.uy * 6;
    let dec = { act: 'fight' };
    const involve = f === pl || defF === pl;
    const setup = { att, def, ctx, p: nx, from, attF: f, defF, walls: own ? P.wall : 0, gar: own ? P.gar : 0, canSiege: own && P.wall > 0 && f === pl, canDuel: !!(att.gen && def.gen), pre: this.preview(att, def, ctx) };
    if (involve) dec = await this.io.battle(setup) || { act: 'fight' };
    else if (own && P.wall >= 2 && setup.pre.ratio < 1.3 && !ai) dec = { act: 'siege' };
    else if (own && P.wall >= 2 && setup.pre.ratio < 1.25) dec = { act: 'siege' };
    if (dec.act === 'retreat') { a.mv = 0; await this.io.anim.moves([{ id: a.id, from: nx, to: from, back: true }]); return { ok: true, retreat: true }; }
    if (dec.act === 'siege') { a.p = nx; pull(); P.siege = P.siege && P.siege.f === f ? P.siege : { f, t: 0 }; this.news(`${this.fac(f).vi} vây thành ${this.pn(nx)}.`, 'siege', nx); this.io.anim.refresh?.(); return { ok: true, siege: true }; }
    if (dec.act === 'persuade' || dec.act === 'bribe') { const r = this.talkCity(f, nx, dec.act); if (r.ok) { a.p = nx; await this.capture(nx, f, a, true); return { ok: true, took: true, talk: r }; } this.io.anim.refresh?.(); return { ok: false, talk: r }; }
    /* đấu tướng */
    if (dec.act === 'duel' || (!involve && att.gen && def.gen && this.rnd() < .35)) {
      let win = dec.duelWin;
      if (win == null) { const sa = this.stat(att.gen), sd2 = this.stat(def.gen); win = this.rnd() < clamp(.5 + (sa.wu - sd2.wu) / 60, .08, .92); }
      ctx.duel = win ? f : defF; S.stats.duels += involve ? 1 : 0; if (win && involve && f === pl) { S.stats.duelWon++; if (this.officer()) this.merit(6, 'Thắng đấu tướng'); }
      const loserSide = win ? def : att; loserSide.mor = Math.max(10, loserSide.mor - 25); (win ? att : def).mor = Math.min(100, (win ? att : def).mor + 10);
      this.news(`Đấu tướng ở ${this.pn(nx)}: ${this.gd(win ? att.gen : def.gen).vi} thắng ${this.gd(win ? def.gen : att.gen).vi}.`, 'duel', nx);
      if (dec.refused) { /* địch không dám ra: đã trừ sĩ khí ở trên */ }
    }
    await this.io.anim.battle?.(nx);
    const a0 = sum(att.t), d0 = sum(def.t), rep = this.fight(att, def, ctx);
    this.applySide(att); this.applySide(def);
    for (const b of att.armies) delete b.buff.phaphu, delete b.buff.boithuy, delete b.buff.amdo;
    if (P.buff.thapdien && ctx.ambush) delete P.buff.thapdien;
    rep.p = nx; rep.att = f; rep.def = defF; rep.aLoss = a0 - rep.aEnd; rep.dLoss = d0 - rep.dEnd; rep.attGen = att.gen; rep.defGen = def.gen;
    this.prune();
    const name = this.pn(nx);
    if (rep.win === 'att') {
      this.exp(att, 1); this.exp(def, .4);
      for (const b of def.armies) if (this.army(b.id)) await this.retreat(b, nx);
      if (own) { if (this.army(a.id)) { await this.capture(nx, f, a); } }
      else if (this.army(a.id)) { a.p = nx; }
      if (this.army(a.id) && a.p === nx) pull();
      this.news(`${this.fac(f).vi} thắng trận ở ${name}${own ? ', chiếm thành' : ''}.`, 'battle', nx);
      this.pres(f, 2); this.pres(defF, -1);
    } else {
      this.exp(def, 1); this.exp(att, .4);
      if (this.army(a.id)) { if (a.buff.phaphu) { this.S.A = this.S.A.filter(b => b !== a); } else await this.retreatTo(a, from, nx); }
      this.news(`${this.fac(defF).vi} giữ vững ${name}, quân ${this.fac(f).vi} rút lui.`, 'battle', nx);
      this.pres(defF, 2); this.pres(f, -1);
    }
    if (f === pl || defF === pl) { (rep.win === 'att') === (f === pl) ? S.stats.won++ : S.stats.lost++; if ((rep.win === 'att') === (f === pl) && this.officer()) this.merit(4 + Math.round(Math.min(10, (f === pl ? rep.dLoss : rep.aLoss) / 2)), 'Thắng trận ở ' + name); }
    await this.captures(rep, att, def);
    this.prune(); this.io.anim.refresh?.();
    rep.result = true; if (involve) await this.io.report?.(rep);
    return { ok: true, rep };
  }
  preview(att, def, ctx) {
    const pa = this.sidePower(att, def, ctx), pd = this.sidePower(def, att, ctx);
    return { pa, pd, ratio: pa / Math.max(.01, pd) };
  }
  exp(sd, k) {
    const fam = this.famOf(sd.f);
    for (const a of sd.armies) if (a.gen && this.S.Gn[a.gen]) { const g = this.S.Gn[a.gen]; g.exp += Math.round(30 * k * (fam === 'vo' ? 1.5 : 1)); while (g.exp >= 60 + g.lvl * 40 && g.lvl < 10) { g.exp -= 60 + g.lvl * 40; g.lvl++; } }
    if (sd.f === this.S.player && sd.armies.some(a => a.gen === this.S.hero.gid)) this.heroExp(Math.round(30 * k));
  }
  heroExp(n) { const H = this.S.hero; H.exp += n; while (H.exp >= 80 + H.lvl * 50 && H.lvl < 30) { H.exp -= 80 + H.lvl * 50; H.lvl++; H.pts += 2; H.sp += 1; this.news(`${this.gd(H.gid).vi} lên cấp ${H.lvl}! Có thêm điểm thuộc tính và điểm võ công.`, 'hero'); } }
  pres(f, d) { const F = this.S.F[f]; if (!F || f === 'neu') return; F.pres = clamp(F.pres + d, 0, 100); }
  async retreat(b, p) {
    const opts = this.nb(b.o, p).filter(q => this.canPass(b.o, q)).sort((x, y) => (this.S.P[y].o === b.o) - (this.S.P[x].o === b.o));
    if (!opts.length || this.troops(b) < .3) { this.S.A = this.S.A.filter(x => x !== b); if (b.gen) this.genHome(b.gen); return; }
    const q = opts[0]; b.p = q; b.path = []; b.mv = 0; b.mor = Math.max(25, b.mor);
    await this.io.anim.moves([{ id: b.id, from: p, to: q, back: true }]);
  }
  async retreatTo(a, from, nx) {
    if (this.canPass(a.o, from) || this.S.P[from].o === a.o) { a.p = from; a.mv = 0; await this.io.anim.moves([{ id: a.id, from: nx, to: from, back: true }]); }
    else await this.retreat(a, nx);
  }
  genHome(gid) {
    const s = this.S.Gn[gid]; if (!s) return; const c = this.capital(s.f); s.at = c; if (c < 0) { s.gone = true; return; }
    if (gid === this.S.F[s.f]?.ruler) { s.wound = 2; this.news(`${this.gd(gid).vi} bị thương, chạy về ${this.pn(c)}.`, 'hero', c); }
  }
  prune() {
    this.S.A = this.S.A.filter(a => { if (this.troops(a) >= .2) return true; if (a.gen) this.genHome(a.gen); return false; });
  }
  async captures(rep, att, def) {
    const loser = rep.win === 'att' ? def : att, winner = rep.win === 'att' ? att : def;
    const g = loser.gen; if (!g || this.S.F[loser.f]?.ruler === g) return;
    const dead = !loser.armies.some(b => this.army(b.id));
    if (this.rnd() > (dead ? .45 : .14)) return;
    const s = this.S.Gn[g]; const arm = this.armyOfGen(g); if (arm) arm.gen = null;
    s.cap = winner.f; s.at = -1;
    if (winner.f === this.S.player) {
      const ch = await this.io.captive?.(g) || 'release';
      if (ch === 'recruit') { const ok = this.recruitChance(g) > this.rnd(); if (ok) { s.f = this.S.player; s.cap = null; s.loyal = 55; s.at = rep.p; this.news(`${this.gd(g).vi} quy hàng, theo về dưới trướng!`, 'gen', rep.p); return { recruited: true }; } this.news(`${this.gd(g).vi} không chịu hàng. Đành thả về.`, 'gen'); }
      s.cap = null; this.genHome(g); this.pres(this.S.player, 3); this.addRel(this.S.player, s.f, 10); this.news(`Thả ${this.gd(g).vi} về nước – thiên hạ khen là nhân nghĩa.`, 'gen');
    } else { this.news(`${this.gd(g).vi} bị ${this.fac(winner.f).vi} bắt.`, 'gen', rep.p); s.capT = 5; }
  }
  recruitChance(g) {
    const s = this.S.Gn[g], fam = this.famOf(this.S.player); let c = .25 + this.S.F[this.S.player].pres / 250 - (s.loyal - 50) / 200;
    if (fam === 'nho') c += .12; if (fam === 'thuong') c += .08; if (fam === 'dan') c += .1; return clamp(c, .05, .85);
  }
  /* chiếm thành */
  async capture(p, f, a, peaceful) {
    const S = this.S, P = S.P[p], old = P.o, pl = S.player, O = this.officer();
    if (O && f === pl) { this.merit(6 + P.lvl * 4, 'Hạ thành ' + this.pn(p)); if (O.order?.k === 'take' && O.order.p === p) O.order.done = true; f = O.lord; }   // người phò tá chiếm thành cho chúa
    if (old === pl) this.provLost(p);
    P.o = f; if (f === pl) this.provGained(p); P.siege = null; P.gar = Math.max(.6, P.lvl * .4); P.buff = {}; if (old !== 'neu') P.prev = old;
    let loy = 38; const fam = this.famOf(f); if (fam === 'dan') loy += 15; if (!this.homeRg(f).has(this.W.rg[p])) loy -= 10; if (fam === 'nho') loy += 10; if (f === 'so' && this.S.F.so.ruler === 'hangvu') loy -= 14; if (peaceful) loy += 15;
    P.loy = clamp(loy, 10, 80);
    if (a && this.army(a.id)) a.p = p;
    S.A.filter(b => b.p === p && this.atWar(f, b.o)).forEach(b => this.retreat(b, p));
    for (const g in S.Gn) { const s = S.Gn[g]; if (s.at === p && s.f === old && !this.armyOfGen(g)) s.at = this.capital(old); }
    if (old !== 'neu') { this.pres(f, PROVS[p].id === this.fac(old)?.cap ? 6 : 2); this.pres(old, -3); S.F[old].lostT = S.turn; }
    if (f === pl || (O && f === O.lord && a?.o === pl)) S.stats.taken++;
    this.news(`${this.fac(f).vi} chiếm ${this.pn(p)}${old !== 'neu' ? ' của ' + this.fac(old).vi : ''}.`, 'capture', p);
    if (PROVS[p].spec === 'horse' && f === pl && !S.hero.bag.includes('lungmax') && !Object.values(S.hero.eq).includes('lungmax')) { S.hero.bag.push('lungmax'); this.news('Thu được ngựa Lũng Tây 陇西马 (Lǒngxī mǎ · ngựa đất Lũng Tây) – lắp trong mục Tướng.', 'item'); }
    if (PROVS[p].id === 'uyen' && f === pl && !S.hero.bag.includes('kiemthep')) { S.hero.bag.push('kiemthep'); }
    await this.io.anim.capture?.(p, f);
    if (f === pl && !peaceful) { const ch = await this.io.conquer?.(p) || 'calm'; if (ch === 'loot') { const g = P.lvl * 45; S.F[pl].gold += g; P.loy = Math.max(5, P.loy - 20); this.pres(pl, -3); this.news(`Thu kho ${this.pn(p)}: +${g} vàng, dân oán thán.`, 'gold', p); } else if (S.F[pl].gold >= 40) { S.F[pl].gold -= 40; P.loy = Math.min(85, P.loy + 18); } }
    if (old !== 'neu' && old !== f) this.checkDead(old, f);
  }
  checkDead(f, by) {
    const S = this.S; if (!S.F[f].alive) return;
    if (this.officer() && f === S.player) return;   // người phò tá chưa có đất riêng vẫn sống nhờ chúa
    if (this.provsOf(f).length) { if (S.F[f].cap >= 0 && S.P[S.F[f].cap].o !== f) { const ps = this.provsOf(f).sort((x, y) => S.P[y].lvl - S.P[x].lvl); S.F[f].cap = ps[0]; } return; }
    S.F[f].alive = false; S.A = S.A.filter(a => a.o !== f);
    for (const g in S.Gn) { const s = S.Gn[g]; if (s.f === f) { s.gone = true; } }
    for (const k in S.F) { delete S.F[k].war[f]; delete S.F[k].ally[f]; if (S.F[k].vassalOf === f) S.F[k].vassalOf = null; }
    this.news(`${this.fac(f).vi} đã mất hết thành trì – ${this.fac(by)?.vi || ''} diệt ${this.fac(f).vi}!`, 'dead');
    this.io.anim.dead?.(f);
  }

  /* ---------- du thuyết (Nho) / mua chuộc (Thương) ---------- */
  talkCost(f, p) { return Math.round(60 + this.S.P[p].lvl * 45 + this.S.P[p].gar * 18); }
  talkChance(f, p, kind) {
    const P = this.S.P[p], o = P.o, F = this.S.F[f]; let c = .18 + F.pres / 300 - P.wall * .05 - P.lvl * .03 + (55 - P.loy) / 180;
    if (o !== 'neu') c += (this.power(f) / Math.max(1, this.power(o)) - 1) * .08;
    const ad = this.gensOf(f).map(g => this.stat(g).tri).sort((x, y) => y - x)[0] || 50; c += (ad - 60) / 250;
    if (kind === 'persuade' && this.famOf(f) === 'nho') c += .15;
    if (kind === 'bribe') c += .12;
    if (P.siege && P.siege.f === f) c += .1 * P.siege.t;
    return clamp(c, .05, .85);
  }
  talkCity(f, p, kind) {
    const F = this.S.F[f], cost = kind === 'bribe' ? this.talkCost(f, p) : 0;
    if (kind === 'bribe' && F.gold < cost) return { ok: false, msg: 'Không đủ vàng.' };
    if (kind === 'persuade' && this.S.P[p].talked === this.S.turn) return { ok: false, msg: 'Tháng này đã cử thuyết khách rồi.' };
    F.gold -= cost; this.S.P[p].talked = this.S.turn;
    const ok = this.rnd() < this.talkChance(f, p, kind);
    this.news(ok ? `${this.pn(p)} mở cổng quy thuận ${this.fac(f).vi}!` : `${kind === 'bribe' ? 'Mua chuộc' : 'Du thuyết'} ${this.pn(p)} không thành.`, ok ? 'capture' : 'info', p);
    if (!ok && kind === 'persuade') this.addRel(f, this.S.P[p].o, -5);
    return { ok, cost };
  }
  bribeGenCost(g) { return Math.round(150 + this.stat(g).tong * 3 + this.S.Gn[g].loyal * 2); }
  bribeGen(g) {
    const pl = this.S.player, F = this.S.F[pl], c = this.bribeGenCost(g), s = this.S.Gn[g];
    if (F.gold < c) return { ok: false, msg: 'Không đủ vàng.' };
    if (this.S.F[s.f]?.ruler === g) return { ok: false, msg: 'Không thể mua chuộc vua một nước.' };
    F.gold -= c; const ok = this.rnd() < clamp(.75 - s.loyal / 140 + F.pres / 400, .08, .8);
    if (ok) {
      const a = this.armyOfGen(g); const old = s.f; s.f = pl; s.loyal = 50;
      if (a) { a.o = pl; a.path = []; if (!this.canPass(pl, a.p) && this.S.P[a.p].o !== pl) { const c2 = this.capital(pl); a.p = c2; } }
      this.addRel(pl, old, -20); this.news(`${this.gd(g).vi} nhận vàng, quy hàng ${this.fac(pl).vi}${a ? ' cùng cả đạo quân' : ''}!`, 'gen');
    } else { s.loyal = Math.min(100, s.loyal + 5); this.news(`${this.gd(g).vi} từ chối vàng, mắng sứ giả.`, 'gen'); }
    return { ok, cost: c };
  }

  /* ---------- chợ lương: đổi vàng ↔ lương (nhà buôn được giá tốt) ---------- */
  rate(kind, f = this.S.player) { const th = this.famOf(f) === 'thuong'; return kind === 'buy' ? (th ? 2.2 : 1.5) : (th ? .75 : .5); }
  market(kind, f = this.S.player) {
    const F = this.S.F[f];
    if (kind === 'buy') { if (F.gold < 100) return { ok: false, msg: 'Cần 100 vàng.' }; const n = Math.round(100 * this.rate('buy', f)); if (F.food + n > this.foodCap(f)) return { ok: false, msg: 'Kho lương đã đầy.' }; F.gold -= 100; F.food += n; return { ok: true, msg: `Mua ${n} lương.` }; }
    if (F.food < 100) return { ok: false, msg: 'Cần 100 lương.' }; const n = Math.round(100 * this.rate('sell', f)); F.food -= 100; F.gold += n; return { ok: true, msg: `Bán lương được ${n} vàng.` };
  }

  /* ---------- chiêu binh, xây dựng, quản quân ---------- */
  recCap(p) { const P = this.S.P[p]; let m = 1 + this.gv(P.o, 'cap'); if (P.o === this.S.player) { const t = this.tinhK(p); if (t.k) m += .1 * t.tong + (this.adm().fx?.cap || 0); } return Math.round((P.lvl * 2 + (P.b.barracks ? 3 : 0)) * m); }
  canRecruit(p, type) {
    const P = this.S.P[p], pr = PROVS[p];
    if (type === 'ky' && !(pr.spec === 'horse' || P.lvl >= 3 || P.b.barracks)) return 'Cần trại lính, thành cấp 3 hoặc đất nuôi ngựa.';
    if (type === 'no' && P.lvl < 2) return 'Thành cấp 1 chưa có thợ làm nỏ.';
    if (P.siege) return 'Thành đang bị vây.';
    if (P.rec >= this.recCap(p)) return 'Tháng này đã chiêu đủ quân ở thành này.';
    return '';
  }
  recruit(p, type, k = 1, f = this.S.P[p].o, into = null) {
    if (f !== this.S.P[p].o && !(this.officer() && f === this.S.player && this.friendly(f, this.S.P[p].o) && this.armiesAt(p, f).length)) return { ok: false, msg: 'Chỉ chiêu quân ở thành của mình.' };
    const F = this.S.F[f], P = this.S.P[p]; k = Math.min(k, this.recCap(p) - P.rec);
    if (k <= 0) return { ok: false, msg: 'Đã chiêu đủ quân tháng này.' };
    const why = this.canRecruit(p, type); if (why) return { ok: false, msg: why };
    let cost = COST[type] * k; if (this.famOf(f) === 'vo' && type === 'ky') cost *= .9; if (this.tk(f, 'shuipai')) cost *= .8; if (type === 'ky' && f === this.S.player) cost *= 1 - .15 * this.offK('thaibo'); cost *= Math.max(.5, 1 + this.gv(f, 'rec')); if (type === 'ky' && (PROVS[p].res || []).includes('ngua')) cost *= .8; if (this.S.P[p].b.nhamay) cost *= .85; cost = Math.round(cost);
    const fc = FOODC[type] * k, O = this.officer(), FF = O && f === this.S.player ? this.S.F[O.lord] : F;
    if (O && f === this.S.player) { const cap = this.offCap(), have = this.armiesOf(f).reduce((s, a) => s + this.troops(a), 0); if (have + k > cap + .01) return { ok: false, msg: `Quân hàm ${RANKS[O.fam][O.rank].vi} chỉ được cầm ${cap} nghìn quân. Lập công để thăng chức.` }; }
    if (F.gold < cost) return { ok: false, msg: 'Không đủ vàng.' };
    if (FF.food < fc) return { ok: false, msg: 'Không đủ lương.' };
    F.gold -= cost; FF.food -= fc; P.rec += k;
    let a = into != null ? this.armiesAt(p, f).find(x => x.id === into) : null;
    if (!a) a = this.armiesAt(p, f).sort((x, y) => (y.gen === this.S.hero.gid) - (x.gen === this.S.hero.gid) || this.troops(y) - this.troops(x))[0];
    if (!a) { a = { id: this.S.nextA++, o: f, p, gen: null, t: { bo: 0, ky: 0, no: 0 }, mor: 70, mv: 0, path: [], buff: {}, wnd: 0 }; this.S.A.push(a); }
    const before = this.troops(a); a.t[type] += k; a.mor = Math.round((a.mor * before + 70 * k) / (before + k));
    return { ok: true, cost, food: fc, army: a.id };
  }
  build(p, kind) {
    const P = this.S.P[p], f = P.o, F = this.S.F[f], B = BUILD[kind]; let cost = B.cost;
    if (kind === 'market' && this.famOf(f) === 'thuong') cost = Math.round(cost / 2);
    if (kind === 'wall') { if (P.wall >= 3) return { ok: false, msg: 'Tường đã cao nhất.' }; cost = B.cost + P.wall * 60; }
    else if (P.b[kind]) return { ok: false, msg: 'Đã xây rồi.' };
    { const w = this.buildWhy(p, kind); if (w) return { ok: false, msg: w }; }
    if (P.built === this.S.turn) return { ok: false, msg: 'Mỗi tháng chỉ xây một công trình ở một thành.' };
    if (F.gold < cost) return { ok: false, msg: 'Không đủ vàng.' };
    F.gold -= cost; P.built = this.S.turn; if (kind === 'wall') P.wall++; else P.b[kind] = 1;
    return { ok: true, cost };
  }
  buildWhy(p, kind) {   /* điều kiện riêng của công trình mới */
    if (kind === 'mo' && !(PROVS[p].res || []).length) return 'Thành này không có tài nguyên để khai mỏ.';
    if (kind === 'cang' && !this.W.coast?.[p]) return 'Chỉ thành ven biển mới mở bến cảng.';
    if (kind === 'nhamay' && !this.tk(this.S.P[p].o, 'zhengqi')) return 'Cần sáng kiến Máy hơi nước.';
    return '';
  }
  buildCost(p, kind) { const P = this.S.P[p]; let c = BUILD[kind].cost; if (kind === 'market' && this.famOf(P.o) === 'thuong') c = Math.round(c / 2); if (kind === 'wall') c += P.wall * 60; return c; }
  /* ---------- điều quân: tách, gộp, bổ sung, giữ thành, quân đoàn ---------- */
  idleGen(f, p) { return this.gensOf(f).find(x => this.S.Gn[x].at === p && !this.armyOfGen(x) && this.S.Gn[x].role !== 'adv' && !this.S.Gn[x].wound); }
  split(id) { return this.splitArmy(id, '1/2'); }
  splitArmy(id, how = '1/2') {   // how: '1/2', '1/3' hoặc một binh chủng 'bo' | 'ky' | 'no' (tách riêng binh chủng đó)
    const a = this.army(id); if (!a) return { ok: false }; const tot = this.troops(a);
    const b = { id: this.S.nextA++, o: a.o, p: a.p, gen: null, t: { bo: 0, ky: 0, no: 0 }, mor: a.mor, mv: a.mv, path: [], buff: {}, wnd: 0 };
    if (TYPES.includes(how)) { if (a.t[how] < .2) return { ok: false, msg: 'Đạo quân không có binh chủng này.' }; if (tot - a.t[how] < .2) return { ok: false, msg: 'Đạo quân chỉ có một binh chủng.' }; b.t[how] = a.t[how]; a.t[how] = 0; }
    else { const fr = how === '1/3' ? 1 / 3 : .5; if (tot * fr < .3) return { ok: false, msg: 'Quân quá ít để tách.' }; for (const k of TYPES) { const h = Math.floor(a.t[k] * fr * 10) / 10; b.t[k] = h; a.t[k] = +(a.t[k] - h).toFixed(2); } }
    const g = this.idleGen(a.o, a.p); if (g) b.gen = g;
    this.S.A.push(b); return { ok: true, id: b.id };
  }
  mergeInto(srcId, dstId) {   // gộp đạo src vào đạo dst (cùng một thành)
    const s0 = this.army(srcId), d = this.army(dstId);
    if (!s0 || !d || s0 === d || s0.o !== d.o) return { ok: false, msg: 'Không gộp được.' };
    if (s0.p !== d.p) return { ok: false, msg: 'Hai đạo quân phải đứng cùng một thành mới gộp được. Cho đạo nhỏ đi theo chủ lực, hoặc hành quân tới rồi gộp.' };
    const ts = this.troops(s0), td = this.troops(d); for (const k of TYPES) d.t[k] = +(d.t[k] + s0.t[k]).toFixed(2);
    d.mor = Math.round((d.mor * td + s0.mor * ts) / Math.max(.01, ts + td)); d.mv = Math.min(d.mv, s0.mv); d.wnd = +((d.wnd || 0) + (s0.wnd || 0)).toFixed(2); Object.assign(d.buff, s0.buff);
    if (s0.gen) { if (!d.gen) d.gen = s0.gen; else this.S.Gn[s0.gen].at = d.p; }
    for (const b of this.S.A) if (b.lead === s0.id) b.lead = d.id;
    if (d.lead === s0.id) delete d.lead;
    this.S.A = this.S.A.filter(b => b !== s0); return { ok: true, id: d.id };
  }
  merge(p, f) {
    const L = this.armiesAt(p, f); if (L.length < 2) return { ok: false };
    L.sort((x, y) => (y.gen === this.S.hero.gid) - (x.gen === this.S.hero.gid) || (y.gen ? this.stat(y.gen).tong : 0) - (x.gen ? this.stat(x.gen).tong : 0) || this.troops(y) - this.troops(x));
    for (const b of L.slice(1)) this.mergeInto(b.id, L[0].id);
    return { ok: true, id: L[0].id };
  }
  garrisonCap(p) { const P = this.S.P[p]; return P.lvl * 1.1 + P.wall * .8 + 4 + (p === this.capital(P.o) && P.o === this.S.player ? 3 * this.offK('veuy') : 0); }
  garrison(id, k) {   // để lại quân giữ thành: chuyển quân của đạo thành thủ binh (không tốn lương nuôi, nhưng không đi đánh được)
    const a = this.army(id); if (!a) return { ok: false }; const P = this.S.P[a.p];
    if (P.o !== a.o) return { ok: false, msg: 'Chỉ để quân giữ thành của mình.' };
    const room = this.garrisonCap(a.p) - P.gar, tot = this.troops(a); k = Math.min(k, room, tot);
    if (k < .2) return { ok: false, msg: room < .2 ? 'Thành đã đủ quân giữ.' : 'Quân quá ít.' };
    for (const x of TYPES) a.t[x] = +(a.t[x] * (1 - k / tot)).toFixed(2); P.gar = +(P.gar + k).toFixed(2);
    if (this.troops(a) < .2) { if (a.gen) this.S.Gn[a.gen].at = a.p; this.S.A = this.S.A.filter(b => b !== a); }
    return { ok: true, k: +k.toFixed(1) };
  }
  cmdCap(a) {   // số đạo quân theo mà chủ lực chỉ huy được
    if (!a || !a.gen) return 0; const s = this.S.Gn[a.gen];
    let c = this.S.F[a.o]?.ruler === a.gen || a.gen === this.S.hero.gid ? 3 : s?.rk != null ? GEN_RANKS[s.rk].cmd : 0;
    if (a.o === this.S.player && this.offK('thaiuy') > 0) c++; return c;
  }
  followersOf(a) { return a ? this.S.A.filter(b => b.lead === a.id && b.o === a.o && b !== a) : []; }
  setLead(id, leadId) {   // cho đạo quân theo chủ lực (lập quân đoàn) hoặc tự hành (leadId = null)
    const a = this.army(id); if (!a) return { ok: false };
    if (leadId == null) { delete a.lead; return { ok: true, msg: 'Đạo quân tự hành.' }; }
    const L = this.army(leadId); if (!L || L === a || L.o !== a.o) return { ok: false, msg: 'Không thể.' };
    if (L.lead) return { ok: false, msg: 'Chủ lực đó đang theo một đạo khác.' };
    if (this.followersOf(a).length) return { ok: false, msg: 'Đạo này đang là chủ lực của quân đoàn khác.' };
    const cap = this.cmdCap(L); if (this.followersOf(L).length >= cap) return { ok: false, msg: L.gen ? `${this.gd(L.gen).vi} chỉ chỉ huy được ${cap} đạo theo. Phong chức cao hơn (Tướng quân, Đại tướng quân) hoặc bổ nhiệm Thái úy để cầm thêm.` : 'Chủ lực phải có tướng cầm quân.' };
    a.lead = L.id; return { ok: true, msg: `Đạo quân theo chủ lực ${L.gen ? this.gd(L.gen).vi : ''}: cùng hành quân, cùng xuất trận.` };
  }
  assign(gid, id) {
    const a = this.army(id), s = this.S.Gn[gid]; if (!a || !s || s.f !== a.o) return { ok: false };
    if (s.wound) return { ok: false, msg: 'Tướng đang bị thương.' };
    const cur = this.armyOfGen(gid); if (cur) { if (cur.p !== a.p) return { ok: false, msg: 'Tướng đang ở nơi khác.' }; cur.gen = null; }
    else if (s.at !== a.p) return { ok: false, msg: 'Tướng không ở thành này.' };
    if (a.gen) this.S.Gn[a.gen].at = a.p;
    a.gen = gid; return { ok: true };
  }
  reward(gid) { const F = this.S.F[this.S.player], s = this.S.Gn[gid]; if (F.gold < 100) return { ok: false, msg: 'Cần 100 vàng.' }; F.gold -= 100; s.loyal = Math.min(100, s.loyal + 20); return { ok: true }; }

  /* ---------- ngoại giao (người chơi → nước khác) ---------- */
  diploScore(f, t) {
    const F = this.S.F[f]; let s = this.rel(f, t) + F.pres * .25 + this.gv(f, 'diplo'); const fam = this.famOf(f);
    if (fam === 'nho') s += 18; else if (fam === 'vo') s -= 8; else if (fam === 'thuong') s += 6;
    const commonEnemy = this.facIds.some(x => x !== f && x !== t && this.atWar(f, x) && this.atWar(t, x) && x !== 'neu'); if (commonEnemy) s += 15;
    if (f === this.S.player) s += 12 * this.offK('dienkhach');
    return s;
  }
  diplo(t, act) {
    const S = this.S, f = S.player, F = S.F[f], T = S.F[t], name = this.fac(t).vi;
    if (!T?.alive || t === 'neu') return { ok: false, msg: 'Không thể.' };
    const pw = this.power(f) / Math.max(1, this.power(t));
    switch (act) {
      case 'gift': { if (F.gold < 100) return { ok: false, msg: 'Cần 100 vàng.' }; F.gold -= 100; this.addRel(f, t, 14 + (this.famOf(f) === 'nho' ? 5 : 0)); return { ok: true, msg: `${name} nhận lễ vật, quan hệ tốt lên.` }; }
      case 'ally': {
        if (this.atWar(f, t)) return { ok: false, msg: 'Đang có chiến tranh.' };
        if (this.facIds.some(x => this.allied(t, x) && this.atWar(f, x))) return { ok: false, msg: `${name} đang là đồng minh của kẻ thù ta.` };
        const ok = this.diploScore(f, t) >= 55; if (ok) { F.ally[t] = T.ally[f] = true; this.addRel(f, t, 10); }
        else this.addRel(f, t, -3);
        return { ok, msg: ok ? `${name} đồng ý kết đồng minh!` : `${name} từ chối kết đồng minh.` };
      }
      case 'peace': {
        if (!this.atWar(f, t)) return { ok: false, msg: 'Hai nước không đánh nhau.' };
        const len = S.turn - F.war[t]; if (len < 2) return { ok: false, msg: 'Vừa tuyên chiến, chưa thể giảng hòa.' };
        const sc = this.rel(f, t) + 45 * (pw - 1) + len * 3 + F.pres * .2 + (S.turn - T.lostT < 3 ? 15 : 0) + (this.famOf(f) === 'nho' ? 12 : 0) + 12 * this.offK('dienkhach');
        const ok = sc >= 18; if (ok) this.makePeace(f, t); else this.addRel(f, t, -2);
        return { ok, msg: ok ? `${name} đồng ý giảng hòa (hưu chiến 8 tháng).` : `${name} không chịu giảng hòa.` };
      }
      case 'vassal': {
        if (this.provsOf(t).length > 5) return { ok: false, msg: `${name} còn quá mạnh để chịu thần phục.` };
        const ok = pw >= 2.4 && this.rel(f, t) >= -25 && this.rnd() < clamp(.25 + (pw - 2.4) * .2 + F.pres / 300, .1, .95);
        if (ok) { if (this.atWar(f, t)) this.makePeace(f, t); T.vassalOf = f; for (const x in T.war) if (x !== f) { delete T.war[x]; delete S.F[x].war[t]; } this.addRel(f, t, 15); this.pres(f, 4); }
        else this.addRel(f, t, -8);
        return { ok, msg: ok ? `${name} chịu thần phục, thành chư hầu của ta!` : `${name} không chịu thần phục.` };
      }
      case 'annex': {
        if (T.vassalOf !== f) return { ok: false, msg: 'Chỉ sáp nhập được chư hầu.' };
        const cost = 120 * this.provsOf(t).length; if (F.gold < cost) return { ok: false, msg: `Cần ${cost} vàng.` };
        if (this.rel(f, t) < 50) return { ok: false, msg: 'Quan hệ phải từ 50 trở lên.' };
        F.gold -= cost; for (const p of this.provsOf(t)) { S.P[p].o = f; S.P[p].loy = Math.max(S.P[p].loy - 5, 50); } for (const a of this.armiesOf(t)) a.o = f;
        for (const g of this.gensOf(t)) { S.Gn[g].f = f; S.Gn[g].loyal = 60; S.Gn[g].role = S.Gn[g].role === 'ruler' ? 'gen' : S.Gn[g].role; }
        T.alive = false; this.news(`${name} sáp nhập vào ${this.fac(f).vi}.`, 'capture'); this.io.anim.refresh?.(); return { ok: true, msg: `Đã sáp nhập ${name}.` };
      }
      case 'trade': {
        if (this.famOf(f) !== 'thuong') return { ok: false, msg: 'Chỉ nhà buôn mới mở thương lộ.' };
        if (this.atWar(f, t)) return { ok: false, msg: 'Đang có chiến tranh.' };
        if (F.trade[t]) return { ok: false, msg: 'Đã có thương lộ.' };
        const ok = this.rel(f, t) >= 10; if (ok) { F.trade[t] = T.trade[f] = 1; this.addRel(f, t, 8); }
        return { ok, msg: ok ? `Mở thương lộ với ${name}: mỗi tháng thêm vàng cho cả hai.` : `${name} chưa đủ tin để buôn bán (cần quan hệ từ 10).` };
      }
      case 'war': {
        if (this.atWar(f, t)) return { ok: false, msg: 'Đã có chiến tranh.' };
        if (T.vassalOf === f) return { ok: false, msg: 'Không thể đánh chư hầu của mình.' };
        this.declare(f, t); return { ok: true, msg: `Tuyên chiến với ${name}!` };
      }
    }
    return { ok: false };
  }
  declare(f, t, why) {
    { const wp = this.gv(f, 'warPres'); if (wp) this.pres(f, -wp); }
    const S = this.S, F = S.F[f], T = S.F[t]; if (f === t || this.atWar(f, t) || t === 'neu' || !T.alive) return;
    if ((F.truce[t] || 0) > S.turn || F.ally[t]) { this.pres(f, -12); for (const x of this.facIds) if (x !== f) this.addRel(f, x, -6); this.news(`${this.fac(f).vi} bội ước, tuyên chiến với ${this.fac(t).vi}!`, 'war'); }
    else this.news(`${this.fac(f).vi} tuyên chiến với ${this.fac(t).vi}${why ? ' – ' + why : ''}.`, 'war');
    delete F.ally[t]; delete T.ally[f]; F.war[t] = T.war[f] = S.turn; delete F.trade[t]; delete T.trade[f];
    if (T.vassalOf === f) T.vassalOf = null; if (F.vassalOf === t) F.vassalOf = null;
    this.addRel(f, t, -40);
    const O = this.officer(); if (O && f === O.lord && t !== this.S.player && !this.atWar(this.S.player, t)) { S.F[S.player].war[t] = S.F[t].war[S.player] = S.turn; delete S.F[S.player].ally[t]; delete S.F[t].ally[S.player]; }
    /* đồng minh và chủ của bên bị đánh vào cuộc */
    for (const x of this.facIds) { if (x === f || x === t || !S.F[x].alive) continue; if ((S.F[x].ally[t] || S.F[t].vassalOf === x || S.F[x].vassalOf === t) && !this.atWar(x, f) && !S.F[x].ally[f]) { S.F[x].war[f] = S.F[f].war[x] = S.turn; this.addRel(x, f, -20); } }
  }
  makePeace(a, b) { const S = this.S, O = this.officer(); if (O && (a === O.lord || b === O.lord) && a !== S.player && b !== S.player) { const t = a === O.lord ? b : a; if (this.atWar(S.player, t)) { delete S.F[S.player].war[t]; delete S.F[t].war[S.player]; S.F[S.player].truce[t] = S.F[t].truce[S.player] = S.turn + 8; } }
    delete S.F[a].war[b]; delete S.F[b].war[a]; S.F[a].truce[b] = S.F[b].truce[a] = S.turn + 8; this.addRel(a, b, 20); for (const p of S.P) if (p.siege && ((p.siege.f === a && p.o === b) || (p.siege.f === b && p.o === a))) p.siege = null;
    for (const x of S.A) if ((x.o === a && S.P[x.p].o === b) || (x.o === b && S.P[x.p].o === a)) { const c = this.capital(x.o); if (c >= 0) x.p = c; }
    this.news(`${this.fac(a).vi} và ${this.fac(b).vi} giảng hòa.`, 'diplo'); }

  /* ---------- mưu kế ---------- */
  async useCard(cid, target) {
    const S = this.S, f = S.player, F = S.F[f], i = F.cards.indexOf(cid); if (i < 0) return { ok: false };
    const C = CARDS[cid], cy = CY[C.cy]; let msg = '';
    switch (cid) {
      case 'phaphu': case 'boithuy': case 'amdo': { const a = this.army(target); if (!a || a.o !== f) return { ok: false, msg: 'Chọn một đạo quân của ta.' }; a.buff[cid] = 1; a.mor = 100; if (cid === 'amdo') a.mv += 2; msg = 'Đạo quân đã nhận lệnh.'; break; }
      case 'tudien': case 'batxi': { const p = target, P = S.P[p]; if (p == null || P.o === f || this.friendly(f, P.o)) return { ok: false, msg: 'Chọn một thành địch.' };
        if (cid === 'tudien') { P.gar *= .7; for (const a of this.armiesAt(p)) if (a.o !== f) { for (const k of TYPES) a.t[k] *= .7; a.mor = Math.max(5, a.mor - 35); } msg = `Quân ở ${this.pn(p)} nghe tiếng ca quê nhà, bỏ trốn rất nhiều.`; }
        else { P.buff.batxi = S.turn; msg = `Quân giữ ${this.pn(p)} hoảng loạn, tháng này sức thủ chỉ còn một nửa.`; } break; }
      case 'thapdien': case 'dada': case 'quyentho': { const p = target, P = S.P[p]; if (p == null || P.o !== f) return { ok: false, msg: 'Chọn một thành của ta.' };
        if (cid === 'thapdien') { P.buff.thapdien = 1; msg = `Phục binh đã giăng quanh ${this.pn(p)}.`; }
        else { const add = cid === 'dada' ? { bo: 5, ky: 0, no: 2 } : { bo: 8, ky: 2, no: 0 }; let a = this.armiesAt(p, f)[0]; if (!a || cid === 'quyentho') { a = { id: S.nextA++, o: f, p, gen: null, t: { bo: 0, ky: 0, no: 0 }, mor: 80, mv: 0, path: [], buff: {} }; S.A.push(a); } for (const k of TYPES) a.t[k] += add[k]; msg = `Quân mới tụ về ${this.pn(p)}.`; } break; }
      case 'uocphap': this.provsOf(f).forEach(p => { S.P[p].loy = Math.min(100, S.P[p].loy + 25); }); msg = 'Dân các thành vui mừng.'; break;
      case 'vantru': F.cards.splice(i, 1); this.drawCard(f); this.drawCard(f); this.seen(C.cy); return { ok: true, msg: 'Rút thêm 2 mưu kế.', cy };
      case 'ycam': { this.pres(f, 15); const c = this.capital(f); if (c >= 0) [c, ...this.W.adj[c]].forEach(p => { if (S.P[p].o === f) S.P[p].loy = Math.min(100, S.P[p].loy + 20); }); msg = 'Danh vọng vang xa, quê nhà vui mừng.'; break; }
      case 'nhatnac': { const t = target; if (!S.F[t]?.alive || t === f) return { ok: false, msg: 'Chọn một nước.' }; this.addRel(f, t, 40); msg = `${this.fac(t).vi} tin lời hứa của ta.`; break; }
      case 'lygian': { const t = target; if (!S.F[t]?.alive || t === f) return { ok: false, msg: 'Chọn một nước.' }; for (const g of this.gensOf(t)) S.Gn[g].loyal = Math.max(0, S.Gn[g].loyal - 30); for (const x of this.facIds) if (S.F[t].ally[x]) { this.addRel(t, x, -40); if (this.rnd() < .5) { delete S.F[t].ally[x]; delete S.F[x].ally[t]; } } msg = `Trong triều ${this.fac(t).vi} nghi kỵ lẫn nhau.`; break; }
      case 'vaynguy': { const t = target; if (!S.F[t]?.alive || t === f) return { ok: false, msg: 'Chọn một nước.' }; const c = this.capital(t); for (const a of this.armiesOf(t)) { if (S.P[a.p].siege) S.P[a.p].siege = null; a.path = []; if (c >= 0) a.p = c; } msg = `Quân ${this.fac(t).vi} bỏ vây, kéo về giữ kinh đô.`; break; }
      case 'bachien': { const p = target, P = S.P[p]; if (p == null || P.o === f) return { ok: false, msg: 'Chọn một thành địch.' }; if (!this.W.adj[p].some(q => this.armiesAt(q, f).length) && !this.armiesAt(p, f).length) return { ok: false, msg: 'Phải có quân ta đóng sát thành đó.' };
        const near = this.W.adj[p].concat(p).reduce((s, q) => s + this.armiesAt(q, f).reduce((t, a) => t + this.troops(a), 0), 0), defv = P.gar + this.armiesAt(p).filter(a => a.o !== f).reduce((t, a) => t + this.troops(a), 0);
        const ch = clamp(.2 + (near / Math.max(1, defv) - 1) * .15 + F.pres / 250, .1, .9); F.cards.splice(i, 1); this.seen(C.cy);
        if (this.rnd() < ch) { const o = P.o; if (o !== 'neu' && !this.atWar(f, o)) this.declare(f, o); await this.capture(p, f, null, true); return { ok: true, msg: `${this.pn(p)} mở cổng đầu hàng!`, cy }; }
        return { ok: true, msg: `${this.pn(p)} vẫn cố thủ.`, cy }; }
      case 'hangtrang': { const a = this.army(target); if (!a || a.o === f) return { ok: false, msg: 'Chọn một đạo quân địch.' }; a.mor = Math.max(5, a.mor - 40); for (const k of TYPES) a.t[k] *= .9; msg = 'Quân địch hoảng sợ.'; break; }
    }
    F.cards.splice(F.cards.indexOf(cid), 1); this.seen(C.cy); this.io.anim.refresh?.();
    return { ok: true, msg, cy };
  }
  seen(k) { if (k) this.S.cy[k] = this.S.cy[k] || this.S.turn; }
  cardMax(f) { return 5 + (f === this.S.player ? Math.floor(Math.max(0, this.S.title - 1) / 2) : 0); }
  drawCard(f) {
    const F = this.S.F[f]; if (F.cards.length >= this.cardMax(f)) return null;
    const fam = this.famOf(f), deck = Object.keys(CARDS).filter(c => !(c === 'ycam' && f !== 'so'));
    const w = deck.map(c => 1 + ((fam === 'vo' && ['phaphu', 'boithuy', 'batxi'].includes(c)) || (fam === 'nho' && ['bachien', 'uocphap', 'nhatnac', 'lygian'].includes(c)) || (fam === 'thuong' && ['nhatnac', 'vantru', 'dada'].includes(c)) ? 1.2 : 0));
    let r = this.rnd() * w.reduce((a, b) => a + b, 0), c = deck[0];
    for (let k = 0; k < deck.length; k++) { r -= w[k]; if (r <= 0) { c = deck[k]; break; } }
    F.cards.push(c); return c;
  }
  cardEvery(f) {
    let n = 5; const fam = this.famOf(f); if (fam === 'nho') n -= 1;
    const advs = this.gensOf(f).filter(g => this.S.Gn[g].role === 'adv' && this.gd(g).tri >= 85).length; n -= Math.min(2, advs);
    if (this.tk(f, 'yinshua')) n -= 1; if (f === this.S.player && this.S.title >= 4) n -= 1; if (f === this.S.player && this.offK('langtrung') >= .4) n -= 1;
    return Math.max(2, n);
  }

  /* ---------- kết thúc lượt ---------- */
  async endTurn() {
    if (this.S.over) return;
    const S = this.S; this.busy = true;
    const order = this.facIds.filter(f => f !== S.player && S.F[f].alive && f !== 'neu');
    for (let i = order.length - 1; i > 0; i--) { const j = (this.rnd() * (i + 1)) | 0; [order[i], order[j]] = [order[j], order[i]]; }
    for (const a of S.A) if (a.o !== S.player) a.mv = this.moves(a);
    for (const f of order) { if (!S.F[f].alive) continue; await this.aiTurn(f); if (S.F[S.player].alive === false) break; }
    try { await disTick(this); } catch (e) { console.error('disaster', e); }
    this.world();
    S.turn++;
    try { this.chronTick(); } catch (e) { console.error('chron', e); }
    try { this.autoGov(); } catch (e) { console.error('bomay', e); }   /* phần 6: bộ máy tự làm việc, chuẩn bị báo cáo buổi chầu */
    const d = this.dateVi(); this.io.anim.refresh?.();
    await this.offTurn();
    await this.titleCheck();
    await this.runEvents();
    for (const a of S.A) { a.mv = this.moves(a); delete a.buff.dash; }
    for (const p of S.P) { p.rec = 0; if (p.buff.batxi && p.buff.batxi < S.turn) delete p.buff.batxi; }
    /* lệnh hành quân dài hạn của người chơi */
    for (const a of this.armiesOf(S.player)) if (a.path.length) await this.advance(a, false);
    this.checkEnd();
    this.busy = false; this.io.anim.refresh?.();
    return d;
  }
  world() {
    const S = this.S, harvest = this.dateVi(S.turn).m === 9;
    for (const f of this.facIds) {
      const F = S.F[f]; if (!F.alive || f === 'neu') continue;
      let g = 0, fo = 0; const fam = this.famOf(f);
      const fief = {}; if (f === S.player) for (const x in S.Gn) { const st = S.Gn[x]; if (st.fief != null && st.f === f && st.tuoc && !st.gone) fief[st.fief] = NOBLE[st.tuoc].fief || 1; }
      this.provsOf(f).forEach(p => { const P = S.P[p], pr = PROVS[p], k = (.55 + P.loy / 220) * (P.siege ? .3 : 1) * (f === S.player ? (1 + .08 * this.govK(p)) * (1 + .06 * this.tinhK(p).k) : 1), dk = S.dis?.length ? disK(this, p) : { food: 1, gold: 1 };
        g += dk.gold * (P.lvl * 9 + (P.b.market ? P.lvl * 6 : 0) + (pr.spec === 'market' ? 25 : 0) + (pr.spec === 'salt' ? 15 : 0)) * k * (fief[p] || 1);
        fo += dk.food * (P.lvl * 10 + (P.b.farm ? P.lvl * 7 : 0) + (pr.spec === 'granary' ? 45 : 0)) * k; });
      if (fam === 'thuong') g *= 1.3;
      if (this.gensOf(f).includes('tieuha') || this.gensOf(f).includes('nhamcong')) { g *= 1.15; fo *= 1.15; }
      const T = id => this.tk(f, id), O = this.officer(), offPl = O && f === S.player;
      g += Object.keys(F.trade).filter(t => S.F[t]?.alive && !this.atWar(f, t)).length * 18 * (T('zhinan') ? 2 : T('sinan') ? 1.2 : 1) * (T('baothuyen') || T('lunchuan') ? 1.3 : 1);
      if (S.ev.flags.silk === f) g += this.provsOf(f).filter(p => this.W.rg[p] === 'tay').length * 22 + 20;   // con đường tơ lụa
      if (T('shuipai')) g *= 1.1; if (T('zhengqi')) g *= 1.15;
      for (const p of this.provsOf(f)) { g += this.resGold(p); if (S.P[p].b.nhamay) g += 45 + S.P[p].lvl * 8; if (S.P[p].b.cang) g += 15 + S.P[p].lvl * 4; }
      fo *= 1 + (T('niugeng') ? .1 : 0) + (T('zhengguo') ? .15 : 0) + (T('dujiang') ? .15 : 0) + (T('daitian') ? .15 : 0) + (T('longgu') ? .25 : 0) + (T('zhancheng') ? .35 : 0) + (T('yunhe') ? .15 : 0) + (T('yumi') ? .25 : 0) + (T('huafei') ? .35 : 0);
      if (harvest) fo *= 1.6;
      if (f !== S.player) { g *= [.9, 1.05, 1.2][S.diff]; fo *= [.9, 1.05, 1.2][S.diff]; }
      else { g *= 1 + .04 * S.title + .15 * this.offK('thuatuong'); fo *= 1 + .1 * this.offK('thuatuong') + .12 * this.offK('trituc'); this.pres(f, .3 * this.offK('tongchinh')); }
      const ok = this.overK(f); g *= ok; fo *= ok;   // đất quá rộng: quan lại khó quản, thu bị hao
      const gk = this.gk(f); g *= 1 + (gk.gold || 0); fo *= 1 + (gk.food || 0); if (gk.pres) this.pres(f, gk.pres);
      if (gk.relAll) for (const x of this.facIds) if (x !== f && x !== 'neu' && S.F[x].alive) this.addRel(f, x, gk.relAll);
      if (offPl) g += [20, 35, 55, 80, 110, 150][O.rank];   // bổng lộc theo quan hàm
      let ug = 0, uf = 0; for (const a of S.A) if (a.o === f || (O && f === O.lord && a.o === S.player)) for (const k of TYPES) { ug += a.t[k] * UPG[k]; uf += a.t[k] * UPF[k]; }
      if (offPl) { ug = 0; uf = 0; }   // quân của người phò tá do chúa nuôi
      if (f === S.player) ug *= 1 - .1 * S.hero.cmd.tri;
      if (T('lingqu')) uf *= .85;
      ug *= Math.max(.5, 1 + (gk.upk || 0)); uf *= Math.max(.5, 1 + (gk.upk || 0));
      F.gold += Math.round(g - ug); F.food += Math.round(fo - uf); F.inc = [Math.round(g - ug), Math.round(fo - uf)]; F.food = Math.min(F.food, this.foodCap(f)); if (offPl) F.food = 0;
      F.sk = +((F.sk || 0) + this.skRate(f)).toFixed(1);
      if (f !== S.player && !offPl) this.aiTech(f);
      if (F.vassalOf && S.F[F.vassalOf]?.alive && !offPl) { const tr = Math.round(Math.max(0, g) * .2); F.gold -= tr; S.F[F.vassalOf].gold += tr; }
      if (F.food < 0) { F.food = 0; for (const a of S.A) if (a.o === f) { for (const k of TYPES) a.t[k] *= .94; a.mor = Math.max(10, a.mor - 10); } if (f === S.player) this.news('Hết lương! Quân lính đói, bỏ trốn dần.', 'bad'); }
      if (F.gold < 0) { F.gold = 0; for (const a of S.A) if (a.o === f) a.mor = Math.max(10, a.mor - 8); if (f === S.player) this.news('Hết vàng! Quân không được trả lương, sĩ khí giảm.', 'bad'); }
      /* mưu kế */
      if (f === S.player) { F.cardT++; if (F.cardT >= this.cardEvery(f)) { F.cardT = 0; const c = this.drawCard(f); if (c) this.news(`Mưu sĩ dâng kế mới: ${CY[CARDS[c].cy].vi}.`, 'card'); } }
    }
    if (harvest) this.news('Tháng 9 được mùa – 丰收 (fēngshōu · được mùa): lương thu gấp rưỡi.', 'gold');
    /* thành trì: dân tâm, quân giữ thành, vây thành, nổi loạn */
    const home = {}, cnt = {}; S.P.forEach(P => { cnt[P.o] = (cnt[P.o] || 0) + 1; });
    S.P.forEach((P, p) => {
      const f = P.o, fam = this.famOf(f); let tgt = 72 + (fam === 'nho' ? 10 : 0), inc = 3 + (fam === 'nho' ? 2 : fam === 'vo' ? -1 : 0) + (f === S.player ? S.hero.cmd.tam * 2 : 0);
      if (f !== 'neu') { const hr = home[f] || (home[f] = this.homeRg(f)); if (!hr.has(this.W.rg[p])) tgt -= 12; tgt -= Math.min(14, Math.max(0, (cnt[f] || 0) - 14) * .35); if (this.tk(f, 'zaozhi')) tgt += 5; }
      if (PROVS[p].spec === 'school' && fam === 'nho') tgt += 8;
      if (P.b.hoccung) tgt += 4; if (f === S.player) tgt += 5 * this.offK('dinhuy') + 8 * this.govK(p) + 5 * this.dangK('tuyengiao'); if (f !== 'neu') tgt += this.gv(f, 'loy') + (this.tk(f, 'dianbao') ? 3 : 0) + (this.tk(f, 'yimiao') ? 3 : 0); if (f === S.player) { const tk = this.tinhK(p).k; if (tk) tgt += 5 * tk + (this.adm().fx?.loy || 0); }
      if (P.loy < tgt) P.loy = Math.min(tgt, P.loy + inc); else if (P.loy > tgt) P.loy -= 1;
      const cap = P.lvl * 1.1 + P.wall * .8 + (f === S.player && p === this.capital(f) ? 3 * this.offK('veuy') : 0);
      if (!P.siege && P.gar < cap) P.gar = Math.min(cap, +(P.gar + .25 + (P.b.barracks ? .15 : 0)).toFixed(2)); else if (!P.siege && P.gar > cap + .05) P.gar = +(P.gar - .1).toFixed(2);
      if (P.siege) {
        const by = S.A.filter(a => a.p === p && a.o === P.siege.f);
        if (!by.length || !this.atWar(P.siege.f, f)) { P.siege = null; return; }
        P.siege.t++; P.gar *= .86; P.loy = Math.max(0, P.loy - 4);
        for (const a of S.A) if (a.p === p && a.o === f) a.mor = Math.max(10, a.mor - 8);
        const attP = by.reduce((s, a) => s + this.troops(a), 0), defP = P.gar + S.A.filter(a => a.p === p && a.o === f).reduce((s, a) => s + this.troops(a), 0);
        if (P.siege.t >= 3 && defP < attP * .55) { const sf = P.siege.f; this.news(`${this.pn(p)} cạn lương, mở cổng đầu hàng ${this.fac(sf).vi}.`, 'capture', p); this.captureSync(p, sf); }
      }
      if (f !== 'neu' && P.loy < 25 && P.gar < P.lvl * .9 && !S.A.some(a => a.p === p && a.o === f) && this.rnd() < (P.loy < 15 ? .16 : .07) * (f === S.player ? 1 - .5 * this.offK('dinhuy') : 1) * Math.max(.2, 1 + this.gv(f, 'revolt')) * (f === S.player ? 1 - Math.min(.6, .4 * this.tinhK(p).k) : 1)) {
        const back = P.prev && P.prev !== f && S.F[P.prev]?.alive && this.W.adj[p].some(q => S.P[q].o === P.prev) ? P.prev : 'neu';
        this.news(`Dân ${this.pn(p)} nổi dậy, bỏ ${this.fac(f).vi}${back !== 'neu' ? ', mở cổng đón ' + this.fac(back).vi : ''}!`, 'bad', p);
        P.o = back; P.loy = 62; P.gar = Math.max(2.5, P.lvl * .8); P.siege = null; P.prev = f; if (f === S.player) this.provLost(p); this.io.anim.capture?.(p, back); this.checkDead(f, back);
      }
    });
    /* chướng khí phương nam, sa mạc, cao nguyên: quân đi đánh ở đất lạ hao dần */
    for (const a of S.A) {
      const o = S.P[a.p].o; if (o === a.o || this.friendly(a.o, o)) continue;
      const rg = this.W.rg[a.p], my = this.fac(a.o)?.rg || 'tn', ter = this.W.terr[a.p]; let k = 0, why = '';
      if ((rg === 'nam' || rg === 'tnam' || rg === 'dna' || rg === 'hd') && !['nam', 'tnam', 'dna', 'hd'].includes(my)) { k = .03; why = 'chướng khí 瘴气 (zhàngqì · khí độc rừng núi phương nam)'; }
      else if (rg === 'siberi' && my !== 'siberi' && my !== 'bac') { k = .03; why = 'giá rét 严寒 (yánhán · rét buốt) của Siberia'; }
      else if (rg === 'arap' && my !== 'arap' && my !== 'bt') { k = .025; why = 'nắng cháy, thiếu nước giữa bán đảo Ả Rập'; }
      else if (ter === 'desert' && my !== 'tay' && my !== 'bac') { k = .03; why = 'cát nóng, thiếu nước giữa sa mạc'; }
      else if (rg === 'tang' && my !== 'tang') { k = .02; why = 'khí trời loãng trên cao nguyên'; }
      if (!k) continue; for (const x of TYPES) a.t[x] = +(a.t[x] * (1 - k)).toFixed(2);
      if (a.o === S.player && !S.ev.flags['att_' + why.slice(0, 4)]) { S.ev.flags['att_' + why.slice(0, 4)] = 1; this.news(`Quân ta ở ${this.pn(a.p)} hao dần vì ${why}. Đánh nhanh rồi giữ thành để có lương thuốc.`, 'bad', a.p); }
    }
    /* thương binh: có y quán thì cứu lại được, không thì hao dần */
    for (const a of S.A) { if (!a.wnd) continue; const P = S.P[a.p];
      if ((P.o === a.o || this.friendly(a.o, P.o)) && P.b.yquan) { const back = Math.min(a.wnd, a.wnd * .4 + .2); a.t.bo = +(a.t.bo + back).toFixed(2); a.wnd = +(a.wnd - back).toFixed(2); a.mor = Math.min(100, a.mor + 10); }
      else a.wnd = +(a.wnd * .8).toFixed(2); if (a.wnd < .05) a.wnd = 0; }
    this.worksTick();
    this.prune();
    /* tướng: thương, tù, lòng trung */
    for (const g in S.Gn) {
      const s = S.Gn[g]; if (s.gone) continue; if (s.wound > 0) { s.wound--; const ag = this.armyOfGen(g), wp = ag ? ag.p : s.at; if (s.wound > 0 && wp >= 0 && S.P[wp]?.b.yquan && S.P[wp].o === s.f) s.wound--; }
      if (s.cap && --s.capT <= 0) { if (this.rnd() < .35 && s.loyal < 55 && S.F[s.cap]?.alive) { const old = s.f; s.f = s.cap; s.cap = null; s.at = this.capital(s.f); this.news(`${this.gd(g).vi} bỏ ${this.fac(old)?.vi || ''}, theo ${this.fac(s.f).vi}.`, 'gen'); } else { s.cap = null; this.genHome(g); } }
      if (s.f && s.f !== 'neu' && S.F[s.f]?.alive && s.role !== 'ruler' && S.F[s.f].ruler !== g) {
        const F = S.F[s.f]; s.loyal = clamp(s.loyal + (F.pres >= 55 ? .5 : F.pres < 25 ? -1 : 0) + (s.tuoc ? NOBLE[s.tuoc].keep : 0) + (s.f === S.player ? .6 * this.offK('ngusu') + (this.postOf(g) ? .3 : 0) : 0), 0, 100);
        if (s.loyal < 12 && this.rnd() < .25) {
          const to = this.facIds.filter(x => x !== s.f && S.F[x].alive && x !== 'neu').sort((x, y) => S.F[y].pres - S.F[x].pres)[0];
          if (to) { const a = this.armyOfGen(g); if (a) a.gen = null; const old = s.f; if (old === S.player) this.vacate(g); s.fief = null; s.f = to; s.loyal = 60; s.at = this.capital(to); this.news(`${this.gd(g).vi} bỏ ${this.fac(old).vi}, chạy sang ${this.fac(to).vi}!`, 'gen'); }
        }
      }
    }
    /* quan hệ trôi dần về 0, hết hưu chiến */
    for (const a of this.facIds) for (const b of this.facIds) if (a < b && S.F[a].alive && S.F[b].alive) {
      if (this.atWar(a, b)) { if (this.rel(a, b) > -60) this.addRel(a, b, -1); }
      else { const r = this.rel(a, b); if (r > 5) this.addRel(a, b, -.5); else if (r < -5) this.addRel(a, b, .5); }
    }
  }
  captureSync(p, f) {   // chiếm thành không cần giao diện (đầu hàng khi bị vây)
    const S = this.S, P = S.P[p], old = P.o; P.o = f; P.siege = null; P.gar = Math.max(.6, P.lvl * .4); P.loy = 35; P.buff = {}; if (old !== 'neu') P.prev = old;
    if (old === S.player) this.provLost(p); if (f === S.player) this.provGained(p);
    S.A.filter(b => b.p === p && b.o === old).forEach(b => { b.p = -1; }); S.A = S.A.filter(b => b.p >= 0);
    if (old !== 'neu') { this.pres(f, 2); this.pres(old, -3); S.F[old].lostT = S.turn; this.checkDead(old, f); }
    if (f === S.player) S.stats.taken++;
    this.io.anim.capture?.(p, f);
  }

  /* ---------- AI ---------- */
  async aiTurn(f) {
    const S = this.S, F = S.F[f], me = this.fac(f); if (!F.alive) return;
    const my = this.provsOf(f); if (!my.length) { this.checkDead(f, 'neu'); return; }
    const pw = this.power(f);
    /* ngoại giao */
    const neigh = new Set(); my.forEach(p => this.W.adj[p].forEach(q => { const o = S.P[q].o; if (o !== f && o !== 'neu') neigh.add(o); }));
    const wars = Object.keys(F.war).filter(x => S.F[x]?.alive);
    if (!F.vassalOf) {
      for (const t of wars) {   // muốn hòa khi yếu
        const r = this.power(t) / Math.max(1, pw), len = S.turn - F.war[t];
        if (len >= 4 && r > 1.6 && this.rnd() < .25) {
          if (t === S.player) { if (this.officer()) continue; const gift = Math.round(Math.min(F.gold * .4, 80 + my.length * 20)); const ok = await this.io.offer?.(f, 'peace', { gift }); if (ok) { this.makePeace(f, t); F.gold -= gift; S.F[t].gold += gift; } }
          else if (this.rnd() < .5 + (r - 1.6) * .3) this.makePeace(f, t);
        }
      }
      const top = this.hegemon();
      if (top && top !== f && !this.friendly(f, top) && !this.atWar(f, top) && (F.truce[top] || 0) <= S.turn) {   // chống kẻ quá mạnh
        this.addRel(f, top, -1.5);
        if (neigh.has(top) && this.rel(f, top) < -20 && wars.length < 2 && this.rnd() < .06 + me.agg * .06) this.declare(f, top, 'không chịu nổi thế lấn át');
      }
      if (wars.length < 2 && this.rnd() < me.agg * .1) {   // gây chiến với láng giềng yếu (phần 6: thưa hơn – thế giới đổi chậm, gần nhịp sử hơn)
        const c = [...neigh].filter(t => !this.atWar(f, t) && !this.friendly(f, t) && (S.F[f].truce[t] || 0) <= S.turn && S.F[t].alive)
          .map(t => ({ t, s: pw / Math.max(1, this.power(t)) - this.rel(f, t) / 60 + (t === S.player ? .15 : 0) })).sort((a, b) => b.s - a.s)[0];
        if (c && c.s > 1.5 && this.rel(f, c.t) < 15) this.declare(f, c.t);
      }
      if (this.rnd() < .12) {   // kết đồng minh với nước có chung kẻ thù
        const c = this.facIds.filter(t => t !== f && t !== 'neu' && S.F[t].alive && !this.friendly(f, t) && !this.atWar(f, t) && wars.some(w => this.atWar(t, w)) && this.rel(f, t) > 15)[0];
        if (c && !(c === S.player && this.officer())) { if (c === S.player) { if (this.rel(f, c) > 35) { const ok = await this.io.offer?.(f, 'ally', {}); if (ok) { F.ally[c] = S.F[c].ally[f] = true; this.addRel(f, c, 10); this.news(`${me.vi} và ${this.fac(c).vi} kết đồng minh.`, 'diplo'); } } }
        else { F.ally[c] = S.F[c].ally[f] = true; this.news(`${me.vi} và ${this.fac(c).vi} kết đồng minh.`, 'diplo'); } }
      }
    }
    /* chiêu binh */
    const want = my.length * 6 + 10, have = this.armiesOf(f).reduce((s, a) => s + this.troops(a), 0);
    const front = my.filter(p => this.W.adj[p].some(q => this.atWar(f, S.P[q].o) && S.P[q].o !== 'neu'));
    const rp = [this.capital(f), ...front].filter(p => p >= 0);
    let guard = 0;
    while (F.gold > 90 + my.length * 8 && have < want * 1.3 && guard++ < 8) {
      const p = this.pick(rp), mix = me.mix || [5, 2, 3], tot = mix[0] + mix[1] + mix[2]; let r = this.rnd() * tot;
      const type = (r -= mix[0]) < 0 ? 'bo' : (r -= mix[1]) < 0 ? 'ky' : 'no';
      const res = this.recruit(p, this.canRecruit(p, type) ? 'bo' : type, 2, f); if (!res.ok && !this.recruit(p, 'bo', 2, f).ok) break;
    }
    if (F.gold > 400 && this.rnd() < .3) { const p = this.pick(my); for (const k of ['market', 'farm', 'wall', 'barracks']) if (this.build(p, k).ok) break; }
    if (F.gold > 650 && this.rnd() < .1) {   // máy cũng sắm quân giới (bậc theo số sáng kiến đã có)
      const line = this.pick(['bo', 'no', 'ky', 'cong']), it = ARMORY[line][F.arm[line] || 0];
      if (it && (!it.need || this.tk(f, it.need)) && it.fg <= 1 + Math.floor(this.techCount(f) / 4) && F.gold > it.cost + 300) { F.gold -= it.cost; F.arm[line] = (F.arm[line] || 0) + 1; } }
    /* tướng rảnh lấy quân */
    for (const g of this.gensOf(f)) { const s = S.Gn[g]; if (s.role === 'adv' || s.wound || this.armyOfGen(g) || s.at < 0) continue; const a = this.armiesAt(s.at, f).find(x => !x.gen); if (a) a.gen = g; }
    /* gộp quân cùng chỗ */
    for (const p of new Set(this.armiesOf(f).map(a => a.p))) if (this.armiesAt(p, f).length > 1 && !S.P[p].siege) this.merge(p, f);
    /* hành quân */
    const armies = this.armiesOf(f).sort((a, b) => this.troops(b) - this.troops(a));
    for (const a of armies) {
      if (!this.army(a.id) || a.mv <= 0) continue;
      const P = S.P[a.p];
      if (P.o !== f && this.atWar(f, P.o)) {   // đang vây
        const def = this.sideInfo(P.o, this.S.A.filter(b => b.p === a.p && b.o === P.o), a.p, true), att = this.sideInfo(f, this.armiesAt(a.p, f), a.p, false);
        const r = this.sidePower(att, def, {}) / Math.max(.01, this.sidePower(def, att, {}));
        if (r > 1.25 || (P.siege && P.siege.t >= 4 && r > .9)) { a.mv = 0; await this.siegeAssault(a, a.p); }
        continue;
      }
      if ((a.buff.rest || 0) >= S.turn) continue;
      const tgt = this.aiTarget(a); if (!tgt) continue;
      const route = this.path(f, a.p, tgt.p); if (!route) continue;
      if (route.length === 1) {
        const vsPl = S.P[tgt.p].o === S.player || S.A.some(b => b.p === tgt.p && b.o === S.player), need = vsPl ? [1.45, 1.2, 1.02][S.diff] : 1.12 - me.agg * .2;
        if (tgt.r < need && this.rnd() < .85) continue;
      }
      a.path = route; await this.advance(a, true);
    }
    /* phòng thủ: kinh đô bị đe doạ thì kéo quân về */
    const c = this.capital(f);
    if (c >= 0) { const thr = this.W.adj[c].reduce((s, q) => s + S.A.filter(b => b.p === q && this.atWar(f, b.o)).reduce((t, b) => t + this.troops(b), 0), 0);
      const hold = S.P[c].gar + this.armiesAt(c, f).reduce((t, b) => t + this.troops(b), 0);
      if (thr > hold * 1.2) { const helper = this.armiesOf(f).filter(b => b.p !== c && b.mv > 0 && this.path(f, b.p, c)?.length <= 2)[0]; if (helper) { helper.path = this.path(f, helper.p, c) || []; await this.advance(helper, true); } } }
  }
  hegemon() {   // nước chiếm từ 30% thiên hạ trở lên
    const c = {}; this.S.P.forEach(p => { c[p.o] = (c[p.o] || 0) + 1; });
    let best = null, n = 0; for (const f in c) if (f !== 'neu' && c[f] > n) { n = c[f]; best = f; }
    return n >= this.S.P.length * .3 ? best : null;
  }
  aiTarget(a) {
    const S = this.S, f = a.o, me = this.fac(f), at = this.troops(a);
    const seen = new Map([[a.p, 0]]), q = [a.p], cands = [];
    while (q.length) {
      const c = q.shift(), d = seen.get(c); if (d >= 6) continue;
      for (const n of this.nb(f, c)) {
        if (seen.has(n)) continue; seen.set(n, d + 1);
        if (this.hostileAt(f, n)) { if (this.canEnter(f, n) || S.A.some(b => b.p === n && this.atWar(f, b.o))) cands.push({ p: n, d: d + 1 }); continue; }
        if (this.canPass(f, n)) q.push(n);
      }
    }
    if (!cands.length) return null;
    let best = null, home = null;
    for (const c of cands) {
      const P = S.P[c.p], o = P.o, en = S.A.filter(b => b.p === c.p && this.atWar(f, b.o));
      const dv = (this.atWar(f, o) && o !== f ? P.gar * (1 + .28 * P.wall) * TERR[this.W.terr[c.p]].k : 0) + en.reduce((s, b) => s + this.troops(b) * (.5 + b.mor / 200), 0);
      const r = at * (.5 + a.mor / 200) * (a.gen ? 1 + this.stat(a.gen).tong * .005 : 1.15) / Math.max(.3, dv);
      let val = P.lvl * 2 + (this.fac(o)?.cap && PROVS[c.p].id === this.fac(o).cap ? 6 : 0) + (PROVS[c.p].spec ? 1.5 : 0) + (o === 'neu' ? -2.5 : 0) + (o === S.player ? 1.5 : 0) + en.length * 1.5;
      if (!(home || (home = this.homeRg(f))).has(this.W.rg[c.p])) val -= 3;
      if (f === 'han' && ['ung', 'tac', 'dich'].includes(o)) val += 3;
      if (o === 'neu' && val < 0) continue;   /* phần 6: đất hào cường, bộ lạc nghèo và xa quê nhà thì máy không ham đánh (La Mã không nuốt cả châu Âu trong vài năm) */
      const s = val * Math.min(2.2, r) / Math.pow(c.d, .75);
      if (r > .7 - me.agg * .2 && (!best || s > best.s)) best = { p: c.p, s, r };
    }
    return best;
  }
  async siegeAssault(a, p) {   // máy công thành khi đã vây sẵn trong vùng địch
    const S = this.S, f = a.o, P = S.P[p], o = P.o;
    const att = this.sideInfo(f, this.armiesAt(p, f), p, false), defA = S.A.filter(b => b.p === p && b.o === o), def = this.sideInfo(o, defA, p, true);
    const involve = o === S.player; let dec = { act: 'fight' };
    const ctx = {};
    if (involve) dec = await this.io.battle({ att, def, ctx, p, from: p, attF: f, defF: o, walls: P.wall, gar: P.gar, canSiege: false, canDuel: !!(att.gen && def.gen), pre: this.preview(att, def, ctx) }) || dec;
    if (dec.act === 'duel') { ctx.duel = dec.duelWin ? f : o; }
    await this.io.anim.battle?.(p);
    const a0 = sum(att.t), d0 = sum(def.t), rep = this.fight(att, def, ctx); this.applySide(att); this.applySide(def); this.prune();
    rep.p = p; rep.att = f; rep.def = o; rep.aLoss = a0 - rep.aEnd; rep.dLoss = d0 - rep.dEnd; rep.attGen = att.gen; rep.defGen = def.gen;
    if (rep.win === 'att' && this.army(a.id)) { for (const b of def.armies) if (this.army(b.id)) await this.retreat(b, p); await this.capture(p, f, a); this.news(`${this.fac(f).vi} công phá ${this.pn(p)}.`, 'capture', p); }
    else this.news(`${this.pn(p)} đẩy lui đợt công thành của ${this.fac(f).vi}.`, 'battle', p);
    if (involve) { (rep.win === 'att') ? S.stats.lost++ : S.stats.won++; rep.result = true; await this.io.report?.(rep); }
    this.prune(); this.io.anim.refresh?.();
  }
  /* người chơi công thành khi đang vây */
  async storm(id) { const a = this.army(id); if (!a) return; const P = this.S.P[a.p]; if (P.o === a.o) return; a.mv = 0;
    const att = this.sideInfo(a.o, this.armiesAt(a.p, a.o), a.p, false), def = this.sideInfo(P.o, this.S.A.filter(b => b.p === a.p && b.o === P.o), a.p, true);
    const ctx = { noWall: a.buff.amdo };
    const dec = await this.io.battle({ att, def, ctx, p: a.p, from: a.p, attF: a.o, defF: P.o, walls: P.wall, gar: P.gar, canSiege: false, canDuel: !!(att.gen && def.gen), pre: this.preview(att, def, ctx), storm: true }) || { act: 'fight' };
    if (dec.act === 'retreat' || dec.act === 'siege') return;
    if (dec.act === 'duel') ctx.duel = dec.duelWin ? a.o : P.o;
    await this.io.anim.battle?.(a.p);
    const a0 = sum(att.t), d0 = sum(def.t), rep = this.fight(att, def, ctx); this.applySide(att); this.applySide(def); this.prune();
    rep.p = a.p; rep.att = a.o; rep.def = P.o; rep.aLoss = a0 - rep.aEnd; rep.dLoss = d0 - rep.dEnd; rep.attGen = att.gen; rep.defGen = def.gen;
    const p = a.p;
    if (rep.win === 'att' && this.army(a.id)) { for (const b of def.armies) if (this.army(b.id)) await this.retreat(b, p); await this.capture(p, a.o, a); this.S.stats.won++; }
    else { this.S.stats.lost++; this.news(`Công thành ${this.pn(p)} thất bại.`, 'battle', p); }
    for (const b of att.armies) delete b.buff.phaphu, delete b.buff.boithuy, delete b.buff.amdo;
    rep.result = true; await this.io.report?.(rep); this.prune(); this.io.anim.refresh?.();
  }

  /* ---------- sự kiện ---------- */
  async runEvents() {
    for (const ev of this.events) {
      if (this.S.ev.fired[ev.id] && ev.once !== false) continue;
      let ok = false; try { ok = ev.when(this); } catch (e) { ok = false; }
      if (!ok) continue;
      this.S.ev.fired[ev.id] = this.S.turn;
      const actor = typeof ev.actor === 'function' ? ev.actor(this) : ev.actor;
      const mine = actor === this.S.player || actor === 'player';
      const choices = ev.choices(this), cy = typeof ev.cy === 'function' ? ev.cy(this) : ev.cy;
      const view = { id: ev.id, title: ev.title, zh: ev.zh, py: ev.py, mean: ev.mean, cy, text: ev.text(this), hist: ev.hist || '', actor };
      let k = 0;
      if (mine || ev.show?.(this)) { k = await this.io.event(view, choices, mine); if (!mine) k = ev.aiPick ? ev.aiPick(this) : 0; }
      else k = ev.aiPick ? ev.aiPick(this) : 0;
      if (cy) this.seen(cy);
      try { await choices[k]?.act?.(this); } catch (e) { console.error('event', ev.id, e); }
      this.io.anim.refresh?.();
    }
  }
  /* ---------- thắng / thua ---------- */
  checkEnd() {
    const S = this.S, O = this.officer(), pl = S.player, me = O ? O.lord : pl;
    if (O) { if (!this.facIds.some(f => f !== pl && f !== 'neu' && S.F[f].alive)) { S.over = { win: false, turn: S.turn, why: 'lord' }; return; } }
    else if (!S.F[pl].alive || !this.provsOf(pl).length) { S.over = { win: false, turn: S.turn }; return; }
    const rivals = this.facIds.filter(f => f !== me && f !== pl && f !== 'neu' && S.F[f].alive && S.F[f].vassalOf !== me && !(O && S.F[f].vassalOf === pl));
    if (!rivals.length) S.over = { win: true, turn: S.turn, asia: true };
  }
  /* Trung Nguyên: số thành của ta (cả chư hầu của ta) trong 59 thành Hán – Sở */
  cnOwned(f = this.S.player) { let n = 0; for (let i = 0; i < CN_COUNT; i++) { const o = this.S.P[i].o; if (o === f || this.S.F[o]?.vassalOf === f) n++; } return n; }
  /* ---------- tước hiệu của chúa: Hào kiệt → Hầu → Vương → Bá vương → Hoàng đế ---------- */
  async titleCheck() {
    const S = this.S, pl = S.player; if (this.officer() || !S.F[pl].alive) return;
    const n = this.provsOf(pl).length, pr = S.F[pl].pres, cn = this.cnOwned(pl);
    if (!S.ev.flags.cnUni && cn >= CN_COUNT) { S.ev.flags.cnUni = S.turn; this.pres(pl, 10);
      await this.io.event({ id: 'cnuni', title: 'Thống nhất Trung Nguyên', zh: '统一中原', py: 'tǒngyī Zhōngyuán', mean: 'gom Trung Nguyên về một mối', cy: 'xungde',
        text: 'Cả 59 thành của đất Hán – Sở nay đã về một mối. Năm 202 TCN, Lưu Bang cũng làm được điều này rồi lên ngôi hoàng đế ở Định Đào. Nhưng thế giới còn rộng: thảo nguyên Hung Nô, Tây Vực, Thân Độc, Âu Lạc, Đông Doanh… Bản đồ châu Á đang chờ bạn.' }, [{ t: 'Tiến ra bốn phương', act: () => {} }], true); }
    const want = S.title === 0 ? (n >= 4 && pr >= 35) : S.title === 1 ? (n >= 8 && pr >= 45) : S.title === 2 ? ((n >= 20 || cn >= 30) && pr >= 55) : S.title === 3 ? (cn >= 45 && pr >= 60 && !((S.ev.flags.empAsk || 0) > S.turn)) : false;
    if (!want) return;
    const R = RANKS.chua[S.title + 1];
    if (S.title === 3) {
      let k = await this.io.event({ id: 'xungde', title: 'Xưng đế', zh: '称帝', py: 'chēng dì', mean: 'lên ngôi hoàng đế', cy: 'xungde',
        text: `Bạn đã nắm ${cn}/59 thành Trung Nguyên. Quần thần dâng biểu xin lên ngôi Hoàng đế 皇帝 (huángdì · vua của cả thiên hạ) – như Tần Thủy Hoàng năm 221 TCN và Lưu Bang năm 202 TCN.` },
        [{ t: 'Lên ngôi Hoàng đế', d: 'Danh vọng +20, vàng +16% mỗi tháng, mưu kế đến nhanh hơn. Các nước khác dè chừng (quan hệ −10).' }, { t: 'Chưa vội', d: 'Danh vọng +5. Lúc khác quần thần sẽ dâng biểu lại.' }], true);
      if (k === 1) { this.pres(pl, 5); S.ev.flags.empAsk = S.turn + 12; return; }
      S.title = 4; this.pres(pl, 20); for (const f of this.facIds) if (f !== pl) this.addRel(pl, f, -10); this.seen('xungde');
      this.news(`${this.gd(S.F[pl].ruler).vi} lên ngôi Hoàng đế 皇帝 (huángdì).`, 'hero'); return;
    }
    S.title++; this.pres(pl, 4);
    await this.io.event({ id: 'title', title: 'Tiến tước: ' + R.vi, zh: R.zh, py: R.py, mean: R.mean,
      text: `Thế lực ngày càng lớn (${n} thành, danh vọng ${Math.round(pr)}). Chư hầu tôn bạn lên bậc ${R.vi} ${R.zh} (${R.py} · ${R.mean}). Mỗi bậc tước: vàng +4% mỗi tháng${S.title >= 3 ? ', thêm chỗ giữ mưu kế' : ''}.` }, [{ t: 'Nhận tước', act: () => {} }], true);
    this.news(`Được tôn làm ${R.vi} ${R.zh} (${R.py}).`, 'hero');
  }
  /* ---------- máy nghĩ sáng kiến ---------- */
  aiTech(f) {
    const F = this.S.F[f], maxEra = this.S.diff >= 2 ? 2 : 1;
    const c = Object.keys(TECHS).filter(id => TECHS[id].era <= maxEra && !this.techWhy(f, id)).sort((a, b) => TECHS[a].cost - TECHS[b].cost)[0];
    if (c) { F.sk -= TECHS[c].cost; F.tech[c] = 1; this.techApply(f, c); }
  }
  /* ---------- phò tá: công trạng, quân lệnh, thăng quan ---------- */
  offCap() { const O = this.S.off; return 6 + O.rank * 6 + (O.fam === 'vo' ? 3 : 0); }
  merit(n, why) { const O = this.officer(); if (!O || n <= 0) return; O.merit += n; O.favor = Math.min(100, O.favor + Math.ceil(n / 4)); O.deeds.unshift({ t: this.S.turn, s: why, n }); if (O.deeds.length > 30) O.deeds.length = 30; this.news(`Công trạng +${n}: ${why}.`, 'merit'); }
  orderView(o = this.S.off?.order) {
    if (!o) return null; const left = o.due - this.S.turn;
    const txt = { take: `Đánh chiếm ${PROVS[o.p]?.vi}`, gold: `Nộp ${o.n} vàng vào ngân khố`, tech: 'Dâng một sáng kiến', recruit: `Luyện bộ khúc đủ ${o.n} nghìn quân`, hold: `Giữ ${PROVS[o.p]?.vi} không để mất` }[o.k];
    return { ...o, txt, left };
  }
  newOrder() {
    const S = this.S, O = S.off, pl = S.player, hero = this.armyOfGen(S.hero.gid) || this.armiesOf(pl)[0], at = hero ? hero.p : S.F[O.lord].cap;
    let take = null;
    if (at >= 0) { const seen = new Map([[at, 0]]), q = [at];
      while (q.length && !take) { const c = q.shift(), d = seen.get(c); if (d >= 5) continue;
        for (const n of this.nb(O.lord, c)) { if (seen.has(n)) continue; seen.set(n, d + 1); const o = S.P[n].o;
          if (o !== O.lord && o !== pl && this.atWar(O.lord, o)) { take = n; break; } if (o === O.lord || this.friendly(O.lord, o)) q.push(n); } } }
    const r = this.rnd(), fam = O.fam;
    if (take != null && (r < (fam === 'vo' ? .75 : .45))) return { k: 'take', p: take, due: S.turn + 6, m: 14 + S.P[take].lvl * 5 };
    if (fam === 'thuong') return { k: 'gold', n: 150 + O.rank * 100, due: S.turn + 6, m: 18 + O.rank * 5 };
    if (fam === 'nho') return { k: 'tech', due: S.turn + 8, m: 18 };
    const cap = this.offCap(); return { k: 'recruit', n: Math.round(cap * .8), due: S.turn + 5, m: 14 };
  }
  orderDone(o) {
    if (o.done) return true;
    if (o.k === 'recruit') return this.armiesOf(this.S.player).reduce((s, a) => s + this.troops(a), 0) >= o.n;
    if (o.k === 'take') return this.S.P[o.p].o === this.S.off.lord && !!o.done;
    return false;
  }
  async offTurn() {
    const S = this.S, O = this.officer(), pl = S.player; if (!O || S.over) return;
    if (!S.F[O.lord].alive) {   // chúa mất nước: tìm minh chủ mới
      const old = O.lord, cands = this.facIds.filter(f => f !== pl && f !== 'neu' && S.F[f].alive && !S.F[f].vassalOf).sort((a, b) => this.provsOf(b).length - this.provsOf(a).length).slice(0, 3);
      if (!cands.length) return;
      const k = await this.io.event({ id: 'newlord', title: 'Chúa cũ mất nước', zh: '良禽择木而栖', py: 'liáng qín zé mù ér qī', mean: 'chim khôn chọn cây mà đậu',
        text: `${this.fac(old).vi} đã mất. Bạn dẫn tàn quân tìm minh chủ mới. Chuyển sang chúa mới thì giữ công trạng nhưng phải bắt đầu lại từ một bậc thấp hơn.` },
        cands.map(f => ({ t: 'Theo ' + this.fac(f).vi, d: `${this.fac(f).title} · ${this.provsOf(f).length} thành` })), true);
      const L = cands[k] || cands[0]; O.lord = L; O.rank = Math.max(0, O.rank - 1); O.merit = RANKS[O.fam][O.rank].merit; O.order = null; O.favor = 40;
      S.F[pl].vassalOf = L; S.F[pl].war = {}; for (const f in S.F) { delete S.F[f].war[pl]; if (this.atWar(L, f) && f !== pl) { S.F[pl].war[f] = S.F[f].war[pl] = S.turn; } }
      const c = this.capital(L); for (const a of this.armiesOf(pl)) { a.p = c; a.path = []; } S.Gn[S.hero.gid].at = c;
      this.news(`Bạn theo về ${this.fac(L).vi}.`, 'hero', c); this.io.anim.refresh?.();
    }
    /* quân lệnh */
    if (O.order) {
      if (this.orderDone(O.order)) { const m = O.order.m; this.merit(m, 'Hoàn thành quân lệnh: ' + this.orderView().txt); O.order = null; O.orderT = S.turn + 1; }
      else if (O.order.k === 'take' && S.P[O.order.p].o === O.lord) { this.merit(Math.round(O.order.m / 3), 'Thành ' + this.pn(O.order.p) + ' đã về tay chúa'); O.order = null; O.orderT = S.turn + 1; }
      else if (S.turn > O.order.due) { O.favor = Math.max(0, O.favor - 12); this.news(`Không hoàn thành quân lệnh "${this.orderView().txt}" – chúa thượng không vui (ân sủng −12).`, 'bad'); O.order = null; O.orderT = S.turn + 1; }
    }
    if (!O.order && S.turn >= O.orderT) { O.order = this.newOrder(); const v = this.orderView(); this.news(`Quân lệnh mới 军令 (jūnlìng): ${v.txt} trong ${v.left} tháng (công +${v.m}).`, 'order'); }
    /* mất hết quân: triều đình cấp quân mới */
    if (!this.armiesOf(pl).length) { const c = this.capital(O.lord); if (c >= 0) { S.Gn[S.hero.gid].at = c; S.A.push({ id: S.nextA++, o: pl, p: c, gen: S.hero.gid, t: { bo: 2 + O.rank, ky: 1, no: 1 }, mor: 70, mv: 1, path: [], buff: {} }); this.news('Triều đình cấp cho bạn một đạo quân mới.', 'order', c); } }
    if (O.favor <= 0 && O.rank > 0) { O.rank--; O.favor = 30; this.news(`Bị giáng chức xuống ${RANKS[O.fam][O.rank].vi}.`, 'bad'); }
    /* thăng quan */
    const R = RANKS[O.fam], nx = R[O.rank + 1];
    if (nx && O.merit >= nx.merit) {
      O.rank++; this.pres(pl, 3);
      if (O.rank === 5) return this.crown();
      await this.io.event({ id: 'promote', title: 'Thăng chức: ' + nx.vi, zh: nx.zh, py: nx.py, mean: nx.mean,
        text: `Nhờ công trạng (${O.merit} điểm), ${this.fac(O.lord).title} phong bạn làm ${nx.vi} ${nx.zh} (${nx.py} · ${nx.mean}). Bổng lộc nay ${[20, 35, 55, 80, 110, 150][O.rank]} vàng mỗi tháng, được cầm tới ${this.offCap()} nghìn quân.${O.rank === 4 ? ' Lập thêm công nữa sẽ được phong vương, có nước riêng.' : ''}` },
        [{ t: 'Tạ ơn chúa thượng', act: () => {} }], true);
      this.news(`Thăng chức ${nx.vi} ${nx.zh} (${nx.py}).`, 'hero');
    }
  }
  /* phong vương: được cắt đất lập nước chư hầu */
  async crown() {
    const S = this.S, O = S.off, pl = S.player, L = O.lord, hero = this.armyOfGen(S.hero.gid);
    const mine = this.provsOf(L).filter(p => p !== this.capital(L)), at = hero?.p ?? this.capital(L);
    const dist = p => Math.hypot(this.W.pos[p][0] - this.W.pos[at][0], this.W.pos[p][1] - this.W.pos[at][1]);
    const fief = mine.sort((a, b) => dist(a) - dist(b)).slice(0, Math.max(1, Math.min(4, Math.floor(mine.length / 4))));
    O.king = true; S.F[pl].vassalOf = L; S.F[pl].tech = { ...S.F[L].tech };
    for (const p of fief) { S.P[p].o = pl; S.P[p].loy = Math.max(S.P[p].loy, 60); }
    S.F[pl].cap = fief[0]; S.custom.fac.cap = PROVS[fief[0]].id; S.custom.fac.vi = 'Nước ' + S.custom.name; S.custom.fac.title = 'Vương'; S.custom.fac.tZh = '王'; S.custom.fac.tPy = 'wáng';
    S.F[pl].food = 600; S.title = 2;
    await this.io.event({ id: 'crown', title: 'Phong vương', zh: '封王', py: 'fēngwáng', mean: 'được phong làm vua chư hầu',
      text: `Công lao hiển hách, ${this.fac(L).title} cắt ${fief.length} thành (${fief.map(p => this.pn(p)).join(', ')}) phong bạn làm vương – như Lưu Bang phong Hàn Tín làm Tề vương, Anh Bố làm Hoài Nam vương. Bạn là chư hầu của ${this.fac(L).vi}: có đất, có quân, tự chiêu binh, xây dựng. Muốn tự lập thì tuyên chiến với chúa cũ trong mục Bang giao.` },
      [{ t: 'Nhận đất phong', act: () => {} }], true);
    this.news(`Được phong vương, có ${fief.length} thành riêng.`, 'hero'); this.io.anim.refresh?.();
  }
  offDeliver(n) { const O = this.officer(), F = this.S.F[this.S.player]; if (!O) return { ok: false }; n = Math.min(n, F.gold); if (n < 50) return { ok: false, msg: 'Cần ít nhất 50 vàng.' };
    F.gold -= n; this.S.F[O.lord].gold += n; this.merit(Math.round(n / 12), `Nộp ${n} vàng vào ngân khố`); if (O.order?.k === 'gold' && n >= O.order.n) O.order.done = true; else if (O.order?.k === 'gold') O.order.n -= n; return { ok: true }; }
  /* tự lập: chiếm thành đang đóng quân, dựng cờ riêng */
  offRebel() {
    const S = this.S, O = this.officer(), pl = S.player; if (!O) return { ok: false };
    if (O.rank < 2) return { ok: false, msg: 'Phải từ chức thứ 3 trở lên mới đủ uy tín tự lập.' };
    const a = this.armyOfGen(S.hero.gid); if (!a || S.P[a.p].o !== O.lord) return { ok: false, msg: 'Chủ tướng phải đóng ở một thành của chúa.' };
    const L = O.lord, p = a.p; O.king = true; S.F[pl].vassalOf = null; S.F[pl].tech = { ...S.F[L].tech }; S.P[p].o = pl; S.P[p].loy = 45; S.F[pl].cap = p; S.F[pl].food = 400;
    S.custom.fac.cap = PROVS[p].id; S.custom.fac.vi = 'Nước ' + S.custom.name; S.custom.fac.title = 'Hào kiệt tự lập'; S.title = 0;
    this.declare(pl, L, 'tự lập'); this.pres(pl, -5); this.news(`Bạn dựng cờ tự lập ở ${this.pn(p)}!`, 'war', p); this.io.anim.refresh?.(); return { ok: true };
  }
  /* phong chức cho tướng dưới trướng */
  genRankCost(gid) { const r = this.S.Gn[gid]?.rk ?? -1, R = GEN_RANKS[r + 1]; return R ? R.cost : null; }
  genRank(gid) {
    const S = this.S, s = S.Gn[gid], F = S.F[S.player]; if (!s || s.f !== S.player || gid === S.hero.gid) return { ok: false };
    const r = (s.rk ?? -1) + 1, R = GEN_RANKS[r]; if (!R) return { ok: false, msg: 'Đã ở chức cao nhất.' };
    if (s.lvl < R.lvl) return { ok: false, msg: `Tướng cần cấp ${R.lvl}.` }; if (F.gold < R.cost) return { ok: false, msg: `Cần ${R.cost} vàng.` };
    if (this.officer()) return { ok: false, msg: 'Chỉ chúa mới phong chức.' };
    F.gold -= R.cost; s.rk = r; s.loyal = Math.min(100, s.loyal + 15); this.news(`Phong ${this.gd(gid).vi} làm ${R.vi} ${R.zh} (${R.py}).`, 'gen'); return { ok: true, msg: `${this.gd(gid).vi} cảm kích (trung +15, Thống +${R.tong}).` };
  }
  /* ---------- triều đình: Tam công Cửu khanh, quận thủ, tước, chiêu hiền ---------- */
  isRuler() { return !this.officer() && this.S.F[this.S.player]?.alive; }
  canPost(gid) { const s = this.S.Gn[gid], pl = this.S.player; return !!s && s.f === pl && !s.gone && !s.cap && gid !== this.S.F[pl].ruler && gid !== this.S.hero.gid; }
  offHolder(id) { const G = this.S.gov, h = G.off[id]; if (!h) return null; if (!this.canPost(h)) { delete G.off[id]; return null; } return h; }
  offK(id) { if (!this.isRuler()) return 0; const h = this.offHolder(id); if (!h) return 0; return (1 + (this.S.F[this.S.player].reg ? this.gv(this.S.player, 'office') : 0) + (this.tk(this.S.player, 'dianbao') ? .2 : 0)) * clamp((this.stat(h)[OFFICES[id].st] - 35) / 55, .25, 1) * this.jianK(h); }
  postOf(gid) { const L = this.postsOf(gid); if (!L.length) return null; const a = L[0]; return { ...a, vi: a.vi + (L.length > 1 ? ` · kiêm ${L.length - 1} chức` : ''), n: L.length }; }
  vacate(gid) { const G = this.S.gov; for (const k in G.off) if (G.off[k] === gid) delete G.off[k]; for (const k in G.dang || {}) if (G.dang[k] === gid) delete G.dang[k]; for (const q of G.quan) if (q.gov === gid) q.gov = null; for (const t of G.tinh || []) for (const k in t.h) if (t.h[k] === gid) delete t.h[k]; }
  takeFromArmy(gid) { const a = this.armyOfGen(gid); if (a) { a.gen = null; this.S.Gn[gid].at = a.p; } }
  appoint(id, gid) {
    if (!this.isRuler()) return { ok: false, msg: 'Chỉ chúa mới lập triều đình.' };
    if (!OFFICES[id]) return { ok: false }; { const w = this.takeWhy(gid, this.S.gov.off[id] === gid); if (w) return { ok: false, msg: w }; }
    this.S.gov.off[id] = gid; const s = this.S.Gn[gid]; s.loyal = Math.min(100, s.loyal + 8);
    const O = this.offName(id); this.news(`Bổ nhiệm ${this.gd(gid).vi} làm ${O[0]} ${O[1]} (${O[2]}).`, 'gov'); return { ok: true, msg: `${this.gd(gid).vi} nhậm chức ${O[0]}.` };
  }
  dismiss(id) { if (!this.isRuler()) return { ok: false }; delete this.S.gov.off[id]; return { ok: true }; }
  /* quận huyện 郡县 (jùnxiàn): mỗi thành là một huyện, gom thành quận, đặt tên, cử quận thủ */
  quanOf(p) { return this.S.gov.quan.find(q => q.ps.includes(p)); }
  banbo() {
    if (!this.isRuler()) return { ok: false, msg: 'Chỉ chúa mới ban bố quận huyện.' };
    const pl = this.S.player, G = this.S.gov, free = new Set(this.provsOf(pl).filter(p => !this.quanOf(p)));
    if (!free.size) return { ok: false, msg: 'Mọi thành đã có quận.' };
    const cap = this.capital(pl), order = [...free].sort((a, b) => (b === cap) - (a === cap) || this.S.P[b].lvl - this.S.P[a].lvl || a - b);
    let n = 0;
    for (const c of order) { if (!free.has(c)) continue; free.delete(c);
      const near = this.W.adj[c].filter(x => free.has(x)).sort((a, b) => this.S.P[b].lvl - this.S.P[a].lvl).slice(0, 3);
      const old = near.length ? null : G.quan.find(q => q.ps.length < 6 && q.ps.some(x => this.W.adj[c].includes(x)));
      if (old) { old.ps.push(c); continue; }
      G.quan.push({ id: G.qn++, nm: this.pn(c), ps: [c, ...near], gov: null }); near.forEach(x => free.delete(x)); n++; }
    this.news(`Ban bố quận huyện 颁布郡县 (bānbù jùnxiàn): ${G.quan.length} quận, ${this.provsOf(pl).length} huyện.`, 'gov'); return { ok: true, n };
  }
  cleanName(nm) { return String(nm || '').replace(/[<>&"'`]/g, '').replace(/\s+/g, ' ').trim().slice(0, 20); }
  renameProv(p, nm) { if (this.S.P[p]?.o !== this.S.player || !this.isRuler()) return { ok: false, msg: 'Chỉ đặt tên được thành của mình.' }; nm = this.cleanName(nm); if (!nm || nm === this.pn(p)) delete this.S.P[p].nm; else this.S.P[p].nm = nm; return { ok: true }; }
  renameQuan(id, nm) { const q = this.S.gov.quan.find(x => x.id === id); nm = this.cleanName(nm); if (!q || !nm) return { ok: false, msg: 'Tên không hợp lệ.' }; q.nm = nm; return { ok: true }; }
  moveProv(p, id) {
    if (this.S.P[p]?.o !== this.S.player || !this.isRuler()) return { ok: false }; const G = this.S.gov, cur = this.quanOf(p); if (cur) cur.ps = cur.ps.filter(x => x !== p);
    let q = id === 'new' ? null : G.quan.find(x => x.id === id); if (!q) { q = { id: G.qn++, nm: this.pn(p), ps: [], gov: null }; G.quan.push(q); } q.ps.push(p);
    G.quan = G.quan.filter(x => x.ps.length); return { ok: true, id: q.id };
  }
  setGov(id, gid) {
    if (!this.isRuler()) return { ok: false }; const q = this.S.gov.quan.find(x => x.id === id); if (!q) return { ok: false };
    if (gid == null) { q.gov = null; return { ok: true }; } { const w = this.takeWhy(gid, q.gov === gid); if (w) return { ok: false, msg: w }; }
    q.gov = gid; if (this.S.gov.auto) delete this.S.gov.auto.q[q.id]; this.S.Gn[gid].loyal = Math.min(100, this.S.Gn[gid].loyal + 5);
    { const A = this.adm(); this.news(`Cử ${this.gd(gid).vi} làm ${A.L2h[0]} ${A.L2h[1]} (${A.L2h[2]}) ${A.L2[0].toLowerCase()} ${q.nm}.`, 'gov'); } return { ok: true };
  }
  govK(p) { const q = this.quanOf(p); if (!q || !q.gov || !this.canPost(q.gov) || !this.isRuler()) return 0; return clamp((this.stat(q.gov).chinh - 35) / 55, .25, 1) * (1 + this.gv(this.S.player, 'gov') + (this.tk(this.S.player, 'dianbao') ? .2 : 0)) * this.jianK(q.gov); }

  /* ---------- phần 5: cấp tỉnh (Châu / Đạo / Hành tỉnh / Tỉnh / Bang… tên theo thể chế) ---------- */
  adm() { return admOf(this.S.F[this.S.player]?.reg || 'quanchu', this.S.scen || 'hanso'); }
  tidyTinh() { const G = this.S.gov; if (!G.tinh) return; const ids = new Set(G.quan.map(q => q.id)); for (const t of G.tinh) t.qs = t.qs.filter(x => ids.has(x)); G.tinh = G.tinh.filter(t => t.qs.length); }
  tinhOfQ(qid) { return (this.S.gov.tinh || []).find(t => t.qs.includes(qid)); }
  tinhOf(p) { const q = this.quanOf(p); return q ? this.tinhOfQ(q.id) : null; }
  tinhProvs(t) { const out = []; for (const qid of t.qs) { const q = this.S.gov.quan.find(x => x.id === qid); if (q) out.push(...q.ps); } return out; }
  /* gom quận thành tỉnh: các quận kề nhau, mỗi tỉnh tối đa 4 quận / 18 thành; quận nào chưa có thì ban bố quận trước */
  banboTinh() {
    if (!this.isRuler()) return { ok: false, msg: 'Chỉ chúa mới ban bố.' };
    const pl = this.S.player, G = this.S.gov; if (this.provsOf(pl).some(p => !this.quanOf(p))) this.banbo();
    const free = G.quan.filter(q => !this.tinhOfQ(q.id)); if (!free.length) return { ok: false, msg: `Mọi ${G.quan.length ? this.adm().L2[0].toLowerCase() : 'quận'} đã thuộc ${this.adm().L1[0].toLowerCase()}.` };
    const adjQ = (a, b) => a.ps.some(x => this.W.adj[x].some(y => b.ps.includes(y))), cap = this.capital(pl), left = new Set(free.map(q => q.id)), A = this.adm(); let n = 0;
    const order = free.slice().sort((a, b) => (b.ps.includes(cap)) - (a.ps.includes(cap)) || b.ps.length - a.ps.length);
    for (const q0 of order) { if (!left.has(q0.id)) continue; left.delete(q0.id); const grp = [q0];
      while (grp.length < 4 && grp.reduce((t, q) => t + q.ps.length, 0) < 18) { const nx = free.find(q => left.has(q.id) && grp.some(g => adjQ(g, q))); if (!nx) break; left.delete(nx.id); grp.push(nx); }
      const old = grp.length === 1 ? G.tinh.find(t => t.qs.length < 4 && t.qs.some(id => { const q = G.quan.find(x => x.id === id); return q && adjQ(q, q0); })) : null;
      if (old) { old.qs.push(q0.id); continue; }
      const big = grp.flatMap(q => q.ps).sort((a, b) => (b === cap) - (a === cap) || this.S.P[b].lvl - this.S.P[a].lvl)[0];
      G.tinh.push({ id: G.tn++, nm: this.pn(big), qs: grp.map(q => q.id), h: {} }); n++; }
    this.news(`Ban bố ${A.L1[0].toLowerCase()} ${A.L1[1]} (${A.L1[2]}): cả nước có ${G.tinh.length} ${A.L1[0].toLowerCase()}, ${G.quan.length} ${A.L2[0].toLowerCase()}.`, 'gov'); return { ok: true, n };
  }
  renameTinh(id, nm) { const t = (this.S.gov.tinh || []).find(x => x.id === id); nm = this.cleanName(nm); if (!t || !nm) return { ok: false, msg: 'Tên không hợp lệ.' }; t.nm = nm; return { ok: true }; }
  moveQuan(qid, tid) {   /* chuyển quận sang tỉnh khác (tid = 'new' lập tỉnh mới) */
    if (!this.isRuler()) return { ok: false }; const G = this.S.gov, q = G.quan.find(x => x.id === qid); if (!q) return { ok: false };
    for (const t of G.tinh) t.qs = t.qs.filter(x => x !== qid);
    let t = tid === 'new' ? null : G.tinh.find(x => x.id === tid); if (!t) { t = { id: G.tn++, nm: q.nm, qs: [], h: {} }; G.tinh.push(t); } t.qs.push(qid); G.tinh = G.tinh.filter(x => x.qs.length); return { ok: true, id: t.id };
  }
  setHead(tid, slot, gid) {
    if (!this.isRuler()) return { ok: false }; const t = (this.S.gov.tinh || []).find(x => x.id === tid), A = this.adm(), hd = A.heads.find(x => x[0] === slot); if (!t || !hd) return { ok: false };
    if (gid == null) { delete t.h[slot]; return { ok: true }; } { const w = this.takeWhy(gid, t.h[slot] === gid); if (w) return { ok: false, msg: w }; }
    t.h[slot] = gid; if (this.S.gov.auto) delete this.S.gov.auto.t[t.id + ':' + slot]; this.S.Gn[gid].loyal = Math.min(100, this.S.Gn[gid].loyal + 6);
    this.news(`Cử ${this.gd(gid).vi} làm ${hd[1]} ${hd[2]} (${hd[3]}) ${A.L1[0].toLowerCase()} ${t.nm}.`, 'gov'); return { ok: true };
  }
  /* hiệu lực bộ máy tỉnh ở thành p: { k (0..~1.4), tong (phần quân sự) } */
  tinhK(p) {
    if (!this.isRuler() || this.S.P[p]?.o !== this.S.player) return { k: 0, tong: 0 };
    const t = this.tinhOf(p); if (!t) return { k: 0, tong: 0 }; const A = this.adm(); let sum = 0, tong = 0;
    for (const [slot, , , , st] of A.heads) { const gid = t.h[slot]; if (!gid || !this.canPost(gid)) continue; const v = clamp((this.stat(gid)[st] - 35) / 55, .25, 1) * this.jianK(gid); sum += v; if (st === 'tong') tong += v; }
    const m = (A.k || 1) * (1 + this.gv(this.S.player, 'gov') * .5 + (this.tk(this.S.player, 'dianbao') ? .2 : 0));
    return { k: sum / A.heads.length * m, tong: tong / A.heads.length * m };
  }
  /* ---------- phần 5: thống kê, xây hàng loạt, hàng chờ công binh ---------- */
  provBase(p) {   /* thu tại chỗ một thành mỗi tháng (trước các hệ số toàn quốc) */
    const S = this.S, P = S.P[p], pr = PROVS[p], f = P.o, k = (.55 + P.loy / 220) * (P.siege ? .3 : 1) * (f === S.player ? (1 + .08 * this.govK(p)) * (1 + .06 * this.tinhK(p).k) : 1), dk = S.dis?.length ? disK(this, p) : { food: 1, gold: 1 };
    return { g: dk.gold * (P.lvl * 9 + (P.b.market ? P.lvl * 6 : 0) + (pr.spec === 'market' ? 25 : 0) + (pr.spec === 'salt' ? 15 : 0)) * k + this.resGold(p) + (P.b.nhamay ? 45 + P.lvl * 8 : 0) + (P.b.cang ? 15 + P.lvl * 4 : 0),
      fo: dk.food * (P.lvl * 10 + (P.b.farm ? P.lvl * 7 : 0) + (pr.spec === 'granary' ? 45 : 0)) * k };
  }
  bulkCands(kind, ps) { return ps.filter(p => { const P = this.S.P[p]; if (P.o !== this.S.player || P.built === this.S.turn) return false; if (kind === 'wall' ? P.wall >= 3 : P.b[kind]) return false; return !this.buildWhy(p, kind); }); }
  bulkK(ps) { let k = 0; for (const p of ps) k += this.tinhK(p).k; return 1 - Math.min(.15, .1 * k / Math.max(1, ps.length)); }   /* có bộ máy tỉnh chỉ đạo thì rẻ hơn tới 15% */
  bulkInfo(kind, ps) { const c = this.bulkCands(kind, ps), kk = this.bulkK(ps); let cost = 0; for (const p of c) cost += Math.round(this.buildCost(p, kind) * kk); return { n: c.length, cost, k: kk }; }
  bulkBuild(kind, ps) {
    if (!this.isRuler()) return { ok: false, msg: 'Chỉ chúa mới ra lệnh xây.' };
    const F = this.S.F[this.S.player], c = this.bulkCands(kind, ps).sort((a, b) => this.S.P[b].lvl - this.S.P[a].lvl), kk = this.bulkK(ps); let n = 0, cost = 0, skip = 0;
    for (const p of c) { const P = this.S.P[p], cc = Math.round(this.buildCost(p, kind) * kk); if (F.gold < cc) { skip++; continue; }
      F.gold -= cc; cost += cc; P.built = this.S.turn; if (kind === 'wall') P.wall++; else P.b[kind] = 1; n++; }
    if (n) this.news(`Lệnh xây ${BUILD[kind].vi.toLowerCase()} ${BUILD[kind].zh} (${BUILD[kind].py}) ở ${n} thành, tốn ${cost} vàng.`, 'gov');
    return { ok: n > 0, n, cost, skip, msg: n ? `Đã xây ${BUILD[kind].vi.toLowerCase()} ở ${n} thành (${cost} vàng)${skip ? `, còn ${skip} thành thiếu vàng` : ''}.` : skip ? 'Không đủ vàng.' : 'Không còn thành nào cần xây.' };
  }
  queueRoads(ps) {   /* đưa vào hàng chờ: công binh rảnh thì tự làm, mỗi tháng bắt đầu được bao nhiêu thì làm bấy nhiêu */
    const S = this.S, pl = S.player; let n = 0;
    for (const p of ps) { const P = S.P[p]; if (P.o !== pl) continue; const lv = P.road || 0; if (lv >= 2 || (lv === 1 && !this.tk(pl, 'chidao'))) continue;
      if (S.queue.some(j => j.k === 'road' && j.p === p) || S.proj.some(j => j.p === p && j.k !== 'bridge')) continue; S.queue.push({ k: 'road', p, f: pl }); n++; }
    return { ok: n > 0, n, msg: n ? `Đã đưa ${n} thành vào hàng chờ làm đường.` : 'Mọi thành đã có đường hoặc đang làm.' };
  }
  queueTick() {
    const S = this.S, pl = S.player, F = S.F[pl]; if (!S.queue?.length) return;
    S.queue = S.queue.filter(j => S.P[j.p]?.o === j.f && (S.P[j.p].road || 0) < 2);
    let guard = 0; while (S.queue.length && guard++ < 50) { const j = S.queue[0], I = this.workInfo(j.k, j.p, j.q); if (I.why) { if (/đang bận|vàng/.test(I.why)) break; S.queue.shift(); continue; } this.work(j.k, j.p, j.q); S.queue.shift(); }
  }
  statsOf(ps) {
    const S = this.S, out = { n: ps.length, g: 0, fo: 0, loy: 0, loyMin: 100, gar: 0, road: 0, unrest: 0, dis: 0, res: 0, mo: 0, miss: {}, weak: [] };
    for (const p of ps) { const P = S.P[p], y = this.provBase(p); out.g += y.g; out.fo += y.fo; out.loy += P.loy; out.loyMin = Math.min(out.loyMin, P.loy); out.gar += P.gar; if ((P.road || 0) > 0) out.road++; if (P.loy < 30) out.unrest++;
      if ((S.dis || []).some(d => d.ps.includes(p))) out.dis++; const R = (PROVS[p].res || []).length; if (R) { out.res++; if (P.b.mo) out.mo++; }
      for (const k of ['market', 'farm', 'yquan', 'hoccung']) if (!P.b[k]) out.miss[k] = (out.miss[k] || 0) + 1; }
    out.loy = ps.length ? out.loy / ps.length : 0;
    const bld = ps.length ? ps.reduce((t, p) => t + ['market', 'farm', 'yquan', 'hoccung'].filter(k => S.P[p].b[k]).length / 4, 0) / ps.length : 0;
    out.dev = Math.round(30 * out.loy / 100 + 30 * bld + 20 * (ps.length ? out.road / ps.length : 0) + 20 * (1 - (ps.length ? out.unrest / ps.length : 0)));
    return out;
  }
  provLost(p) {   // thành mất: rời quận, mất thực ấp
    const G = this.S.gov; for (const q of G.quan) q.ps = q.ps.filter(x => x !== p); G.quan = G.quan.filter(q => q.ps.length); this.tidyTinh();
    for (const g in this.S.Gn) { const s = this.S.Gn[g]; if (s.fief === p) { s.fief = null; s.loyal = Math.max(0, s.loyal - 10); if (s.f === this.S.player) this.news(`${this.gd(g).vi} mất đất phong ${this.pn(p)}, không vui.`, 'bad'); } }
  }
  provGained(p) { const G = this.S.gov; if (!G.quan.length || this.quanOf(p)) return; const q = G.quan.find(x => x.ps.length < 6 && x.ps.some(y => this.W.adj[p].includes(y))); if (q) q.ps.push(p); else G.quan.push({ id: G.qn++, nm: this.pn(p), ps: [p], gov: null }); }
  /* tước: phong cho bất kỳ ai dưới trướng */
  noble(gid, id, fief) {
    const pl = this.S.player, F = this.S.F[pl], N = NOBLE[id], s = this.S.Gn[gid];
    if (!this.isRuler()) return { ok: false, msg: 'Chỉ chúa mới phong tước.' }; if (!N || !this.canPost(gid) && !(s && s.f === pl && !s.gone && gid !== this.S.F[pl].ruler)) return { ok: false, msg: 'Không phong được.' };
    const ord = Object.keys(NOBLE); if (s.tuoc && ord.indexOf(s.tuoc) >= ord.indexOf(id)) return { ok: false, msg: 'Người này đã có tước bằng hoặc cao hơn.' };
    if (this.S.title < N.title) return { ok: false, msg: `Phải từ bậc ${RANKS.chua[N.title].vi} trở lên mới phong ${N.vi}.` };
    if (F.gold < N.cost) return { ok: false, msg: `Cần ${N.cost} vàng.` };
    if (N.fief) { if (fief == null || this.S.P[fief]?.o !== pl) return { ok: false, msg: 'Chọn một thành của ta làm đất phong.' }; if (Object.keys(this.S.Gn).some(g => g !== gid && this.S.Gn[g].fief === fief)) return { ok: false, msg: 'Thành này đã là đất phong của người khác.' }; if (fief === this.capital(pl)) return { ok: false, msg: 'Không cắt kinh đô làm đất phong.' }; }
    F.gold -= N.cost; s.tuoc = id; if (N.fief) s.fief = fief; s.loyal = Math.min(100, s.loyal + N.loyal); this.pres(pl, id === 'vuong' ? 4 : 2);
    this.news(`Phong ${this.gd(gid).vi} làm ${N.vi} ${N.zh} (${N.py})${N.fief ? `, đất phong ${this.pn(fief)}` : ''}.`, 'gov'); return { ok: true, msg: `${this.gd(gid).vi} tạ ơn, lòng trung +${N.loyal}.` };
  }
  /* chiêu hiền đãi sĩ 招贤 (zhāoxián): có thêm người tài để giao chức, giao quân */
  hireCost() { return Math.round((150 + Object.keys(this.S.xg).length * 40) * Math.max(.5, 1 + this.gv(this.S.player, 'hire'))); }
  hire() {
    const pl = this.S.player, F = this.S.F[pl], G = this.S.gov, n = Object.keys(this.S.xg).length, cost = this.hireCost();
    if (!this.isRuler()) return { ok: false, msg: 'Chỉ chúa mới chiêu hiền.' };
    if (this.S.turn - (G.hien ?? -99) < 3) return { ok: false, msg: `Ba tháng mới chiêu hiền một lần (còn ${3 - (this.S.turn - G.hien)} tháng).` };
    if (n >= this.staffCap()) return { ok: false, msg: `Triều đình đã đủ người (${this.staffCap()}).` }; if (F.gold < cost) return { ok: false, msg: `Cần ${cost} vàng.` };
    const fam = this.famOf(pl), adv = this.rnd() < (fam === 'nho' ? .6 : fam === 'thuong' ? .45 : .3), sur = this.pick(XG_SUR), giv = this.pick(XG_GIV), lv = F.pres / 100;
    const r = (a, b) => Math.round(clamp(a + this.rnd() * b + lv * 12, 20, 95));
    const st = adv ? { wu: r(25, 25), tong: r(38, 22), tri: r(55, 25), chinh: r(52, 25) } : { wu: r(55, 25), tong: r(50, 25), tri: r(32, 22), chinh: r(30, 20) };
    const gid = 'xg' + (G.xn = (G.xn || 0) + 1);
    this.S.xg[gid] = { id: gid, vi: sur[0] + ' ' + giv[0], zh: sur[1] + giv[1], py: sur[2] + ' ' + giv[2][0].toUpperCase() + giv[2].slice(1), f: pl, fam: adv ? 'nho' : 'vo', ...st, role: adv ? 'adv' : 'gen', ch: sur[1],
      bio: adv ? 'Hiền sĩ áo vải ứng chiêu, giỏi sổ sách, việc dân – hợp giữ chức ở triều đình hoặc làm quận thủ.' : 'Dũng sĩ chốn hương thôn ứng chiêu, giỏi cưỡi ngựa bắn cung – hợp cầm quân.' };
    this.S.Gn[gid] = { f: pl, lvl: 1, exp: 0, loyal: 72, wound: 0, cap: null, gone: false, at: this.capital(pl), role: adv ? 'adv' : 'gen' };
    F.gold -= cost; G.hien = this.S.turn; this.news(`Chiêu hiền: ${this.S.xg[gid].vi} ${this.S.xg[gid].zh} (${this.S.xg[gid].py}) tới kinh đô xin theo – ${adv ? 'hiền sĩ' : 'dũng sĩ'}.`, 'gen');
    return { ok: true, gid };
  }
  /* ---------- đội rèn, quân giới, công binh ---------- */
  armOf(f) { const O = this.officer(); return O && f === this.S.player ? this.S.F[O.lord] : this.S.F[f]; }
  xuongN(f) { return this.provsOf(f).filter(p => this.S.P[p].b.congxuong).length; }
  costK(f) { const T = id => this.tk(f, id), my = this.provsOf(f); return (1 - (f === this.S.player ? .2 * this.offK('thieuphu') : 0)) * (1 - Math.min(.2, this.xuongN(f) * .05)) * Math.max(.5, 1 + this.gv(f, 'works'))
    * (T('meitan') ? .85 : 1) * (T('zhengqi') ? .8 : 1) * (1 - Math.min(.2, (T('meitan') ? .05 * this.resN(f, 'than') : 0))) * (1 - Math.min(.3, .1 * my.filter(p => this.S.P[p].b.nhamay).length)) * (1 - Math.min(.15, .05 * this.resN(f, 'sat'))); }
  forgeCost(f = this.S.player) { const N = FORGE[this.S.F[f].forge || 0]; return N ? Math.round(N.cost * this.costK(f)) : 0; }
  forgeWhy(f = this.S.player) {
    if (!this.isRuler() && f === this.S.player) return 'Chỉ chúa mới lập đội rèn.';
    const F = this.S.F[f], N = FORGE[F.forge || 0]; if (!N) return 'Đội rèn đã ở bậc cao nhất.';
    if (this.xuongN(f) < N.xuong) return `Cần ${N.xuong} công xưởng (xây ở thành).`; if (N.need && !this.tk(f, N.need)) return `Cần sáng kiến ${TECHS[N.need].vi}.`;
    if (F.gold < this.forgeCost(f)) return `Cần ${this.forgeCost(f)} vàng.`; return '';
  }
  forgeUp(f = this.S.player) { const why = this.forgeWhy(f); if (why) return { ok: false, msg: why }; const F = this.S.F[f]; F.gold -= this.forgeCost(f); const N = FORGE[F.forge]; F.forge++; this.news(`Đội rèn lên bậc ${F.forge}: ${N.vi} ${N.zh} (${N.py}).`, 'tech'); return { ok: true }; }
  armNext(f, line) { return ARMORY[line][this.armOf(f).arm?.[line] || 0] || null; }
  armCost(f, line) { const it = this.armNext(f, line); return it ? Math.round(it.cost * this.costK(f)) : 0; }
  armWhy(f, line) {
    if (!this.isRuler() && f === this.S.player) return 'Quân giới do chúa lo.';
    const it = this.armNext(f, line), F = this.S.F[f]; if (!it) return 'Đã nâng tới bậc cao nhất.';
    if ((F.forge || 0) < it.fg) return `Cần đội rèn bậc ${it.fg} (${FORGE[it.fg - 1].vi}).`; if (it.need && !this.tk(f, it.need)) return `Cần sáng kiến ${TECHS[it.need].vi}.`;
    if (F.gold < this.armCost(f, line)) return `Cần ${this.armCost(f, line)} vàng.`; return '';
  }
  armBuy(line, f = this.S.player) { const why = this.armWhy(f, line); if (why) return { ok: false, msg: why }; const F = this.S.F[f], it = this.armNext(f, line); F.gold -= this.armCost(f, line); F.arm[line] = (F.arm[line] || 0) + 1;
    if (f === this.S.player) this.news(`Quân giới: ${it.vi} ${it.zh} (${it.py}).`, 'tech'); return { ok: true, it }; }
  armK(f, line) { const A = this.armOf(f).arm || {}; let k = 0; for (let i = 0; i < (A[line] || 0); i++) k += ARMORY[line][i].k || 0; return k; }
  armWall(f) { const A = this.armOf(f).arm || {}; let w = 0; for (const L of ['cong', 'khong']) for (let i = 0; i < (A[L] || 0); i++) w += ARMORY[L][i].wall || 0; return w; }
  hasGun(f) { return (this.armOf(f).arm?.no || 0) >= 4; }
  hasBomb(f) { return (this.armOf(f).arm?.bo || 0) >= 4; }
  typeName(f, t) { return t === 'no' && this.hasGun(f) ? 'Súng thủ' : TYPE_VI[t]; }
  engMax(f = this.S.player) { return Math.min(4, 1 + this.xuongN(f)); }
  engCost(f = this.S.player) { return Math.round(120 * ((this.S.F[f].eng || 0) + 1) * this.costK(f)); }
  engHire(f = this.S.player) {
    if (!this.isRuler()) return { ok: false, msg: 'Chỉ chúa mới lập công binh.' }; const F = this.S.F[f];
    if (!this.xuongN(f)) return { ok: false, msg: 'Cần ít nhất 1 công xưởng (xây ở một thành của ta).' };
    if ((F.eng || 0) >= this.engMax(f)) return { ok: false, msg: `Mỗi công xưởng nuôi thêm được 1 đội (tối đa ${this.engMax(f)} lúc này).` };
    const c = this.engCost(f); if (F.gold < c) return { ok: false, msg: `Cần ${c} vàng.` }; F.gold -= c; F.eng = (F.eng || 0) + 1;
    this.news(`Lập đội công binh 工兵 (gōngbīng) thứ ${F.eng}: làm đường, bắc cầu.`, 'tech'); return { ok: true };
  }
  busyEng(f = this.S.player) { return this.S.proj.filter(j => j.f === f).length; }
  workInfo(kind, p, q) {   // → { why, k, cost, t }
    const pl = this.S.player, F = this.S.F[pl], P = this.S.P[p]; let k, why = '';
    if (kind === 'road') { const lv = P.road || 0; k = lv ? 'road2' : 'road1'; if (lv >= 2) why = 'Đường đã lát đá.'; else if (lv === 1 && !this.tk(pl, 'chidao')) why = 'Cần sáng kiến Trì đạo để lát đá.'; if (P.o !== pl) why = why || 'Chỉ làm đường trong đất của ta.'; if (this.S.proj.some(j => j.p === p && j.k !== 'bridge')) why = why || 'Đang làm đường ở đây.'; }
    else { k = 'bridge'; const key = this.W.key(p, q); if (!this.W.river[key]) why = 'Không có sông lớn giữa hai nơi.'; else if (this.S.bridge[key]) why = 'Đã có cầu.'; else if (P.o !== pl && this.S.P[q].o !== pl) why = 'Phải có một đầu cầu là đất của ta.'; else if (this.S.proj.some(j => j.k === 'bridge' && this.W.key(j.p, j.q) === key)) why = 'Đang bắc cầu ở đây.'; }
    const W = WORKS[k], cost = Math.round(W.cost * this.costK(pl)), t = Math.max(1, W.t - (k !== 'bridge' && this.tk(pl, 'chidao') ? 1 : 0));
    if (!why && !this.isRuler()) why = 'Chỉ chúa mới điều công binh.';
    if (!why && !(F.eng || 0)) why = 'Chưa có đội công binh – lập ở Triều đình › Công binh (cần công xưởng).';
    if (!why && this.busyEng(pl) >= F.eng) why = 'Mọi đội công binh đang bận.'; if (!why && F.gold < cost) why = `Cần ${cost} vàng.`;
    return { why, k, cost, t };
  }
  work(kind, p, q) { const I = this.workInfo(kind, p, q); if (I.why) return { ok: false, msg: I.why }; const pl = this.S.player; this.S.F[pl].gold -= I.cost; this.S.proj.push({ k: I.k, p, q: q ?? null, f: pl, t: I.t, t0: I.t });
    return { ok: true, msg: `Công binh bắt đầu ${WORKS[I.k].vi.toLowerCase()} – xong sau ${I.t} tháng.` }; }
  worksTick() {
    const S = this.S;
    for (const j of S.proj) { j.t--; if (j.t > 0) continue;
      if (j.k === 'bridge') { S.bridge[this.W.key(j.p, j.q)] = 1; if (j.f === S.player) this.news(`Bắc xong cầu 桥 (qiáo) giữa ${this.pn(j.p)} và ${this.pn(j.q)}.`, 'tech', j.p); }
      else if (S.P[j.p].o === j.f) { S.P[j.p].road = j.k === 'road2' ? 2 : 1; if (j.f === S.player) this.news(`Làm xong ${WORKS[j.k].vi.toLowerCase()} ở ${this.pn(j.p)}.`, 'tech', j.p); } }
    S.proj = S.proj.filter(j => j.t > 0 && (j.k === 'bridge' || S.P[j.p].o === j.f));
    try { this.queueTick(); } catch (e) { console.error('queue', e); }   /* công binh vừa rảnh thì nhận việc trong hàng chờ */
  }
  /* ---------- mật lệnh (mã gian lận để thử game) ---------- */
  cheat(raw, ctx = {}) {
    const S = this.S, pl = S.player, F = S.F[pl], m = String(raw || '').trim().toLowerCase().replace(/\s+/g, ' ').match(/^bao ?([1-5])(?: ([\d.,]+))?$/);
    if (!m) return { ok: false, msg: 'Mật lệnh không đúng.' };
    const k = +m[1], n = m[2] != null ? +m[2].replace(/[.,]/g, '') : null; S.cheat = (S.cheat || 0) + 1;
    if (k === 1) {
      const a = (ctx.army != null && this.army(ctx.army)?.o === pl ? this.army(ctx.army) : null) || this.armyOfGen(S.hero.gid) || this.armiesOf(pl).sort((x, y) => this.troops(y) - this.troops(x))[0];
      if (!a) return { ok: false, msg: 'Không có đạo quân nào.' };
      const t = clamp(n == null ? 100 : n >= 1000 ? n / 1000 : n, .5, 9999), cur = this.troops(a);
      if (cur < .01) { a.t = { bo: t * .5, ky: t * .25, no: t * .25 }; } else for (const x of TYPES) a.t[x] = +(a.t[x] * t / cur).toFixed(2);
      a.mor = 100; this.io.anim.refresh?.(); return { ok: true, msg: `Đạo quân ${a.gen ? this.gd(a.gen).vi : ''} nay có ${fmtT(t)} quân.` };
    }
    if (k === 2) { F.gold = n ?? 99999; return { ok: true, msg: `Ngân khố: ${F.gold.toLocaleString('vi-VN')} vàng.` }; }
    if (k === 3) {
      const maxEra = n == null ? 5 : clamp(n, 0, 5), T = this.techOf(pl); let c = 0;
      for (const id in TECHS) if (TECHS[id].era <= maxEra && !T[id]) { T[id] = 1; c++; this.techApply(this.officer() ? this.S.off.lord : pl, id); }
      this.io.anim.refresh?.(); return { ok: true, msg: `Mở ${c} sáng kiến${maxEra < 3 ? ' (tới thời kỳ ' + maxEra + ')' : ''}: luyện sắt thép, đường sá, thủy lợi, lương thực… cả những thứ vượt thời đại.` };
    }
    if (k === 4) { const v = n ?? 99999; F.capBoost = Math.max(F.capBoost || 0, v); F.food = v; if (this.officer()) S.F[S.off.lord].food = v; return { ok: true, msg: `Kho lương: ${v.toLocaleString('vi-VN')}.` }; }
    if (k === 5) {
      this.pres(pl, 100); const O = this.officer();
      if (O) { const nx = RANKS[O.fam][O.rank + 1]; if (nx) O.merit = Math.max(O.merit, nx.merit); return { ok: true, msg: 'Danh vọng đầy; cuối tháng sẽ được thăng chức.' }; }
      if (S.title < 4) { S.title++; return { ok: true, msg: `Danh vọng đầy, tước hiệu: ${RANKS.chua[S.title].vi} ${RANKS.chua[S.title].zh} (${RANKS.chua[S.title].py}).` }; }
      return { ok: true, msg: 'Danh vọng đầy.' };
    }
    return { ok: false, msg: 'Mật lệnh không đúng.' };
  }
  /* chủ tướng (RPG) */
  heroAdd(k) { const H = this.S.hero; if (H.pts <= 0) return false; H.pts--; H.add[k]++; return true; }
  heroSkill(kind, i) { const H = this.S.hero; if (H.sp <= 0) return false; if (kind === 'duel') { if (H.duel[i] >= 5) return false; H.duel[i]++; } else { if (H.cmd[i] >= 3) return false; H.cmd[i]++; } H.sp--; return true; }
  equip(id) { const H = this.S.hero, it = ITEMS[id]; if (!it) return; const i = H.bag.indexOf(id); if (i < 0) return; H.bag.splice(i, 1); if (H.eq[it.slot]) H.bag.push(H.eq[it.slot]); H.eq[it.slot] = id; }
  giveItem(id) { const H = this.S.hero; if (H.bag.includes(id) || Object.values(H.eq).includes(id)) return false; H.bag.push(id); return true; }
}

function lose(t, n) {   // chia thương vong theo tỉ lệ binh chủng (kỵ binh mất ít hơn)
  const w = { bo: t.bo, ky: t.ky * .8, no: t.no }, W2 = w.bo + w.ky + w.no; if (W2 <= 0) return;
  for (const k of TYPES) t[k] = Math.max(0, t[k] - n * w[k] / W2);
}
installBomay(Game, { BUILD });
export function headlessIO() {
  const nop = async () => {};
  return { event: async () => 0, battle: async () => ({ act: 'fight' }), captive: async () => 'release', offer: async () => false, conquer: async () => 'calm', news: () => {}, report: nop,
    anim: { moves: nop, battle: nop, capture: nop, refresh: () => {}, dead: () => {} } };
}
const NF = new Intl.NumberFormat('vi-VN');   /* tạo một lần: toLocaleString mỗi lần gọi tự dựng bộ định dạng mới, rất chậm */
export const fmtT = t => { const n = Math.round(t * 1000 / 100) * 100; return n >= 10000 ? (n / 10000).toFixed(1).replace('.', ',').replace(',0', '') + ' vạn' : NF.format(n); };
