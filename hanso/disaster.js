/* Thiên tai, dịch bệnh (phần 4): sự kiện theo ghi chép sử thật (history.js: DISASTERS, theo năm/tháng/vùng) + rủi ro ngẫu nhiên theo vùng (RISK).
   Mỗi tai họa đang diễn ra: S.dis = [{ id, k, ps:[thành], sev, t (tháng còn lại), real, vi, text, src }].
   Ảnh hưởng: giảm lương/vàng của thành, dân tâm, quân trong vùng hao (dịch, rét), động đất phá tường. Người chơi cứu tế được (ACTS). */
import { DIS_TYPES, DISASTERS, RISK, RELIEF } from './history.js';
import { PROVS } from './data.js';

export { DIS_TYPES };
/* dur tháng; food/gold: phần sản lượng mất mỗi cấp; loy dân tâm mất/tháng; troop quân hao/tháng; ky kỵ hao thêm; wall/gar động đất; spread lây sang thành bên */
export const DFX = {
  han: { dur: 3, food: .3, loy: 2 }, lu: { dur: 2, food: .35, gold: .1, loy: 3, road: 1 }, dich: { dur: 3, troop: .03, loy: 2, gold: .1, spread: .22 },
  chauchau: { dur: 2, food: .45, loy: 1 }, dongdat: { dur: 1, wall: 1, gar: .3, loy: 5 }, bao: { dur: 1, food: .2, troop: .02, loy: 2 },
  tuyet: { dur: 2, food: .25, ky: .05, loy: 1 }, doi: { dur: 3, food: .45, loy: 4 }
};
/* cứu tế: k = loại tai họa dùng được; cost(n, sev) = [vàng, lương]; fx: end (dập tắt), sev (giảm cấp), loy (dân tâm), tax (miễn thuế n tháng) */
export const ACTS = {
  phatchan: { vi: 'Mở kho phát chẩn', zh: '开仓赈济', py: 'kāicāng zhènjì', k: ['han', 'lu', 'chauchau', 'doi', 'tuyet', 'bao', 'dongdat'], cost: (n, s) => [0, 70 * n * s], loy: 14, sev: 1,
    hist: 'Mở kho lúa nhà nước phát cho dân đói – việc các triều đại đều làm khi mất mùa.' },
  giamthue: { vi: 'Miễn giảm thuế', zh: '蠲免', py: 'juānmiǎn', k: ['han', 'lu', 'chauchau', 'doi', 'dich', 'dongdat', 'bao', 'tuyet'], cost: () => [0, 0], loy: 10, tax: 6,
    hist: 'Miễn thuế cho vùng bị nạn: thành mất nửa số vàng thu trong 6 tháng nhưng dân yên lòng.' },
  jiushi: { vi: 'Cho dân đi nơi khác kiếm ăn', zh: '就食', py: 'jiùshí', k: ['han', 'doi', 'chauchau'], cost: (n) => [20 * n, 0], loy: 6, end: 1,
    hist: 'Năm 205 TCN Quan Trung đói lớn, Hán vương Lưu Bang cho dân sang đất Thục – Hán kiếm ăn.' },
  trithuy: { vi: 'Đắp đê trị thủy', zh: '治水', py: 'zhìshuǐ', k: ['lu'], cost: (n, s) => [90 * n * s, 0], loy: 6, end: 1, road: 1,
    hist: 'Năm 1351 Giả Lỗ nhà Nguyên huy động hàng chục vạn dân phu đắp đê, đổi dòng Hoàng Hà – việc tốt nhưng dân phu khổ, khởi nghĩa Khăn Đỏ nổ ra.' },
  caudao: { vi: 'Lập đàn cầu mưa', zh: '祈雨', py: 'qíyǔ', k: ['han'], cost: () => [40, 0], loy: 4, luck: .5,
    hist: 'Vua quan lập đàn cầu đảo khi hạn hán; được mưa thì dân tin phục.' },
  chuadich: { vi: 'Thầy thuốc chữa dịch, cách ly', zh: '施药防疫', py: 'shīyào fángyì', k: ['dich'], cost: (n, s) => [60 * n * s, 0], loy: 8, sev: 2,
    hist: 'Sau các trận dịch cuối Hán, Trương Trọng Cảnh soạn "Thương hàn tạp bệnh luận"; Tuệ Tĩnh (thế kỷ 14) chữa bệnh bằng thuốc Nam.' }
};
const dist = (lon, lat, [x, y, r]) => { const c = Math.cos(y * Math.PI / 180), dx = (lon - x) * c, dy = lat - y; return Math.hypot(dx, dy) / r; };
export function provsIn(at) { const r = []; PROVS.forEach((p, i) => { if (at.some(c => dist(p.lon, p.lat, c) <= 1)) r.push(i); }); return r; }
/* hệ số giảm nhẹ của một phe với một loại tai họa */
export function mitig(g, f, k) {
  if (!f || f === 'neu') return 1; let m = 1 + (g.gv?.(f, 'dis') || 0);
  if (k === 'dich') { if (g.tk(f, 'yimiao')) m *= .2; else if (g.tk(f, 'chungdau')) m *= .5; }
  if (['han', 'doi', 'chauchau'].includes(k) && g.tk(f, 'changping')) m *= .7;
  if (k === 'lu' && g.tk(f, 'dujiang')) m *= .85;
  return Math.max(.1, m);
}
/* hệ số sản lượng của thành p (lương, vàng) khi đang có tai họa */
export function disK(g, p) {
  let food = 1, gold = 1; const S = g.S, P = S.P[p];
  for (const d of S.dis || []) { if (!d.ps.includes(p)) continue; const E = DFX[d.k] || {}, m = mitig(g, P.o, d.k) * d.sev;
    food *= 1 - Math.min(.85, (E.food || 0) * m); gold *= 1 - Math.min(.6, (E.gold || 0) * m); }
  if (P.tax && P.tax > S.turn) gold *= .5;
  return { food, gold };
}
let seq = 1;
function start(g, k, ps, sev, real) {
  const S = g.S; if (!ps.length) return null;
  const d = { id: S.turn * 100 + (seq++ % 100), k, ps, sev: Math.max(1, Math.min(3, sev || 1)), t: DFX[k]?.dur || 2, real: real || null };
  S.dis.push(d);
  const E = DFX[k] || {};
  if (E.wall || E.gar) for (const p of ps) { const P = S.P[p], m = mitig(g, P.o, k) * d.sev; if (d.sev >= 2 && P.wall > 0 && g.rnd() < .5 * m) P.wall--; P.gar = +(P.gar * (1 - Math.min(.6, E.gar * m))).toFixed(1); if (d.sev >= 3 && P.lvl > 1 && g.rnd() < .25) P.lvl--; }
  if (E.road) for (const p of ps) if ((S.P[p].road || 0) > 0 && g.rnd() < .35 * d.sev) S.P[p].road--;
  return d;
}
/* gọi đầu mỗi tháng (trước khi tính thu): bắt đầu tai họa mới, gây hại, đếm lùi */
export async function disTick(g) {
  const S = g.S; S.dis = S.dis || []; S.ev.fired = S.ev.fired || {};
  const d0 = g.dateVi(), sc = S.scen || 'hanso', pl = S.player, me = g.officer?.() ? S.off.lord : pl, fresh = [];
  DISASTERS.forEach((r, i) => {
    if (r.sc !== sc || r.y !== d0.y || (r.m || 6) !== d0.m || S.ev.fired['dis' + i]) return;
    S.ev.fired['dis' + i] = S.turn; const d = start(g, r.k, provsIn(r.at || []), r.sev, { vi: r.vi, text: r.text, src: r.src }); if (d) fresh.push(d);
  });
  for (const z of RISK) {
    if (z.months && !z.months.includes(d0.m)) continue;
    if (g.rnd() >= (z.p || 0) * (S.diff === 0 ? .6 : 1)) continue;
    const ps = provsIn(z.at || []); if (!ps.length) continue;
    const c = ps[(g.rnd() * ps.length) | 0], pick = [c, ...g.W.adj[c].filter(q => ps.includes(q))].slice(0, 1 + ((g.rnd() * 3) | 0));
    const d = start(g, z.k, pick, g.rnd() < .2 ? 2 : 1, null); if (d) { d.zone = z.vi; fresh.push(d); }
  }
  /* gây hại hằng tháng */
  for (const d of S.dis) {
    const E = DFX[d.k] || {};
    for (const p of d.ps) {
      const P = S.P[p], m = mitig(g, P.o, d.k) * d.sev;
      if (E.loy) P.loy = Math.max(0, P.loy - E.loy * m * (P.relief === d.id ? .2 : 1));
      if (E.troop || E.ky) for (const a of S.A) if (a.p === p) { const yq = P.b.yquan && d.k === 'dich' ? .5 : 1; for (const t of ['bo', 'ky', 'no']) a.t[t] = +(a.t[t] * (1 - Math.min(.2, ((E.troop || 0) + (t === 'ky' ? E.ky || 0 : 0)) * m * yq))).toFixed(2); }
    }
    if (E.spread && d.t > 1) { const add = []; for (const p of d.ps) for (const q of g.W.adj[p]) if (!d.ps.includes(q) && !add.includes(q) && g.rnd() < E.spread * mitig(g, S.P[q].o, d.k) * (S.P[q].b.yquan ? .4 : 1)) add.push(q); d.ps.push(...add.slice(0, 2)); }
    d.t--;
  }
  S.dis = S.dis.filter(d => d.t > 0 && d.sev > 0);
  /* báo tin + cho người chơi cứu tế; máy tự cứu tế khi dư lương */
  for (const d of fresh) {
    const T = DIS_TYPES[d.k] || { vi: d.k }, mine = d.ps.filter(p => S.P[p].o === me), names = d.ps.slice(0, 4).map(p => g.pn(p)).join(', ') + (d.ps.length > 4 ? '…' : '');
    if (d.real || mine.length) g.news(`${T.icon || '⚠️'} ${d.real ? d.real.vi : T.vi}: ${names}.`, 'bad', d.ps[0]);
    if (mine.length && (d.real || d.sev >= 2 || mine.length >= 2) && g.io.disaster) await g.io.disaster(d, mine);
    for (const f of new Set(d.ps.map(p => S.P[p].o))) if (f !== me && f !== 'neu' && S.F[f]?.alive) aiRelief(g, f, d);
  }
  return fresh;
}
const RK = { phatchan: 'kaicang', giamthue: 'juanmian', jiushi: 'jiushi', trithuy: 'zhihe', caudao: 'qiyu', chuadich: 'yiliao' };   /* khóa tương ứng trong RELIEF (history.js) */
export function actsFor(g, d, f = g.S.player) {
  const ps = d.ps.filter(p => g.S.P[p].o === f), n = ps.length;
  return Object.entries(ACTS).filter(([, A]) => A.k.includes(d.k)).map(([id, A]) => { const [cg, cf] = A.cost(n, d.sev), F = g.S.F[f]; const why = !n ? 'Vùng bị nạn không thuộc ta.' : F.gold < cg ? `Cần ${cg} vàng.` : F.food < cf ? `Cần ${cf} lương.` : '';
    return { id, ...A, cg, cf, why, hist: RELIEF?.[RK[id]]?.hist || A.hist || '' }; });
}
export function relief(g, d, id, f = g.S.player) {
  const A = ACTS[id], S = g.S, F = S.F[f]; if (!A || !d) return { ok: false };
  const ps = d.ps.filter(p => S.P[p].o === f), [cg, cf] = A.cost(ps.length, d.sev); if (!ps.length) return { ok: false, msg: 'Vùng bị nạn không thuộc ta.' };
  if (F.gold < cg || F.food < cf) return { ok: false, msg: 'Không đủ vàng/lương.' };
  F.gold -= cg; F.food -= cf;
  for (const p of ps) { const P = S.P[p]; P.loy = Math.min(100, P.loy + A.loy); P.relief = d.id; if (A.tax) P.tax = S.turn + A.tax; if (A.road && P.road === 0 && P.roadWas) P.road = P.roadWas; }
  let msg = `${A.vi}: dân ${ps.length} thành cảm kích.`;
  if (A.end) { d.ps = d.ps.filter(p => S.P[p].o !== f); if (!d.ps.length) d.t = 0; msg += ' Tai họa ở đất ta đã qua.'; }
  if (A.sev) { d.sev = Math.max(0, d.sev - A.sev); if (!d.sev) d.t = 0; msg += d.sev ? ' Tai họa nhẹ bớt.' : ' Tai họa đã được dập tắt.'; }
  if (A.luck) { if (g.rnd() < A.luck) { d.t = 0; msg += ' Trời đổ mưa – hạn hán chấm dứt!'; } else msg += ' Trời vẫn chưa mưa…'; }
  S.dis = S.dis.filter(x => x.t > 0); if (f === S.player) g.pres?.(f, 1);
  return { ok: true, msg };
}
function aiRelief(g, f, d) {
  const L = actsFor(g, d, f).filter(a => !a.why); if (!L.length) return;
  const a = L.find(x => x.id === 'phatchan') || L.find(x => x.id === 'chuadich') || L[0]; if (g.rnd() < .6) relief(g, d, a.id, f);
}
