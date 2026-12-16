/* Các thời đại (kịch bản) của game: cùng một sa bàn châu Á, khác phe, tướng, chủ thành, tên thành, năm.
   Hán Sở lấy dữ liệu gốc trong data.js; các thời đại khác nạp khi chọn (scen-*.js, xem mô tả khuôn ở NOTES.md).
   Khuôn một kịch bản: { id, vi, zh, py, mean, y0, bc, m0, era, blurb,
     factions:[...như FACTIONS; cap = mãThành hoặc [kinh, vĩ]], gens:[...như GENS; at = mãThành hoặc [kinh, vĩ]],
     own:{ mãThành: mãPhe }, ownBox:[[mãPhe, kinhTừ, vĩTừ, kinhĐến, vĩĐến]], names:{ mãThành: [vi, zh, py, ghiChú?] }, nameAt:[[kinh, vĩ, vi, zh, py, ghiChú?]],
     reg:{ mãPhe: thểChế },
     lvl:{ mãThành: cấp }, wall:{ mãThành: tường }, rel:[[a,b,số]], war:[[a,b]], ally:[[a,b]], vassal:[[chưHầu, chủ]],
     tech:{ mãPhe: ['all0'|'all1'|'all2'|'all3'|mãSángKiến...] }, startTech:[...], heroes:[mãPhe...], officerLords:[...],
     customStart:{ thuong, nho, vo }, companions:{ thuong, nho, vo }, cards:{ mãPhe:[...] }, events:[...] } */
import { FACTIONS, GENS, PROVS, HANSO_DIPLO } from './data.js';

export const SCEN_LIST = [
  { id: 'hanso', vi: 'Hán Sở tranh hùng', zh: '楚汉争霸', py: 'Chǔ Hàn zhēngbà', mean: 'Sở và Hán tranh ngôi bá chủ', y: 'năm 206 TCN', file: null },
  { id: 'tamquoc', vi: 'Tam Quốc', zh: '三国', py: 'Sānguó', mean: 'ba nước Ngụy, Thục, Ngô', y: 'năm 200', file: './scen-tamquoc.js' },
  { id: 'minh', vi: 'Nguyên mạt – Minh sơ', zh: '元末明初', py: 'Yuán mò Míng chū', mean: 'cuối Nguyên, đầu Minh', y: 'năm 1363', file: './scen-minh.js' },
  { id: 'canlong', vi: 'Thời Càn Long', zh: '乾隆盛世', py: 'Qiánlóng shèngshì', mean: 'thời thịnh trị Càn Long', y: 'năm 1771', file: './scen-canlong.js' }
];

/* thành gần một toạ độ nhất (để dữ liệu thời đại ghi thủ đô, vị trí tướng, tên thành theo kinh–vĩ độ) */
export function nearProv(lon, lat) { let b = -1, bd = 1e9; const c = Math.cos(lat * Math.PI / 180); PROVS.forEach((p, i) => { const d = ((p.lon - lon) * c) ** 2 + (p.lat - lat) ** 2; if (d < bd) { bd = d; b = i; } }); return { i: b, d: Math.sqrt(bd) }; }
function norm(sc) {
  const at = v => Array.isArray(v) ? PROVS[nearProv(v[0], v[1]).i].id : v;
  for (const f of sc.factions) if (f.cap) f.cap = at(f.cap);
  for (const g of sc.gens) if (g.at) g.at = at(g.at);
  sc.names = sc.names || {};
  for (const [lon, lat, vi, zh, py, note] of sc.nameAt || []) { const n = nearProv(lon, lat); if (n.d < 2.5 && !sc.names[PROVS[n.i].id]) sc.names[PROVS[n.i].id] = [vi, zh, py, note]; }
  if (sc.own || sc.ownBox) {   /* chủ thành: ghi thẳng theo mã thành, còn lại theo ô kinh–vĩ độ (ô đầu tiên khớp), không khớp = hào cường */
    const own = {}; PROVS.forEach(p => { let o = sc.own?.[p.id]; if (!o && sc.ownBox) { const b = sc.ownBox.find(([, a, b2, c, d]) => p.lon >= a && p.lon <= c && p.lat >= b2 && p.lat <= d); if (b) o = b[0]; } own[p.id] = o || 'neu'; });
    for (const f of sc.factions) if (f.cap && !f.neutral) own[f.cap] = f.id;
    sc.own = own;
  }
  sc.facMap = Object.fromEntries(sc.factions.map(f => [f.id, f]));
  sc.genMap = Object.fromEntries(sc.gens.map(g => [g.id, g]));
  if (!sc.facMap.neu) { const n = FACTIONS.find(f => f.neutral); sc.factions.push(n); sc.facMap.neu = n; }
  sc.names = sc.names || {}; sc.lvl = sc.lvl || {}; sc.wall = sc.wall || {}; sc.events = sc.events || [];
  sc.idx = Object.fromEntries(sc.factions.map((f, i) => [f.id, i]));
  return sc;
}
export const HANSO = norm({ id: 'hanso', vi: 'Hán Sở tranh hùng', zh: '楚汉争霸', py: 'Chǔ Hàn zhēngbà', y0: 206, bc: true, m0: 4, factions: FACTIONS.slice(), gens: GENS, reg: HANSO_DIPLO.reg,
  own: null, officerLords: ['han', 'so', 'te', 'tdu', 'cg', 'yen', 'namviet', 'hungno', 'aulac'], customStart: { thuong: 'dinhdao', nho: 'khucphu', vo: 'uyen' },
  companions: { thuong: 'nhamcong', nho: 'lucgia', vo: 'vuonglang' } });
const CACHE = { hanso: HANSO };
export async function loadScen(id) {
  if (CACHE[id]) return CACHE[id];
  const L = SCEN_LIST.find(s => s.id === id); if (!L || !L.file) return HANSO;
  const m = await import(L.file); const sc = norm(m.SCEN);
  for (const k of ['vi', 'zh', 'py', 'mean']) sc[k] = sc[k] || L[k];
  return (CACHE[id] = sc);
}
export const scenSync = id => CACHE[id || 'hanso'] || HANSO;
/* chủ thành lúc đầu (thành không ghi = hào cường địa phương) */
export const ownerAt = (sc, i) => sc.own ? (sc.own[PROVS[i].id] || 'neu') : PROVS[i].o;
