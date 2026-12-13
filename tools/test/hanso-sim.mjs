// Máy tự chơi game Hán Sở (không trình duyệt): kiểm luật, AI, sự kiện không lỗi qua nhiều lượt.
// Dùng: node tools/test/hanso-sim.mjs [số lượt=60] [phe=so] [hạt giống=7] [chế độ: hist|custom:vo|custom:nho|custom:thuong|officer:<gia thế>:<chúa>] [--cheat]
import { buildWorld, newState, Game, headlessIO } from '../../hanso/game.js';
import { TECHS, RANKS } from '../../hanso/data.js';
const N = +(process.argv[2] || 60), fac = process.argv[3] || 'so', seed = +(process.argv[4] || 7), mode = process.argv[5] || 'hist', CHEAT = process.argv.includes('--cheat');
const t0 = Date.now(); const W = buildWorld(); const tW = Date.now() - t0;
const opt = { seed, faction: fac, diff: 1 };
if (mode.startsWith('custom')) { opt.mode = 'custom'; opt.family = mode.split(':')[1] || 'vo'; opt.name = 'A Bảo'; }
if (mode.startsWith('officer')) { opt.mode = 'officer'; opt.family = mode.split(':')[1] || 'vo'; opt.lord = mode.split(':')[2] || 'han'; opt.name = 'A Bảo'; }
const S = newState(W, opt); const io = headlessIO(); const evs = [];
io.event = async (ev, ch, mine) => { evs.push(`${S.turn}:${ev.id}${mine ? '*' : ''}`); return 0; };
const g = new Game(W, S, io); let errs = [];
const tally = () => { const c = {}; S.P.forEach(p => { c[p.o] = (c[p.o] || 0) + 1; }); return c; };
const techUp = () => { const c = Object.keys(TECHS).filter(id => !g.techWhy(S.player, id)).sort((a, b) => TECHS[a].cost - TECHS[b].cost)[0]; if (c) g.adopt(c); };
/* người phò tá do máy chơi: làm theo quân lệnh, đánh thành địch gần nhất, chiêu bộ khúc, dâng sáng kiến, nộp vàng */
async function officerTurn() {
  const O = g.officer(); if (!O) return false;
  const pl = S.player, F = S.F[pl], o = O.order;
  if (o?.k === 'gold' && F.gold >= o.n) g.offDeliver(o.n);
  for (const a of g.armiesOf(pl)) {
    if (S.P[a.p].o === O.lord || g.friendly(pl, S.P[a.p].o)) for (const t of ['bo', 'ky', 'no']) if (F.gold > 120) g.recruit(a.p, t, 2, pl);
    a.mv = g.moves(a); let tgt = o?.k === 'take' ? o.p : null;
    if (tgt == null) { const c = g.aiTarget(a); if (c && c.r > .9) tgt = c.p; }
    if (tgt != null) { const r = g.path(pl, a.p, tgt); if (r) { a.path = r; await g.advance(a, true); } }
  }
  return true;
}
for (let t = 0; t < N && !S.over; t++) {
  try {
    if (CHEAT && t === 2) { for (const c of ['bao1 80', 'bao2 5000', 'bao3', 'bao4', 'bao5']) { const r = g.cheat(c); if (!r.ok) throw new Error('cheat ' + c + ': ' + r.msg); } }
    techUp();
    if (!(await officerTurn())) { for (const a of g.armiesOf(S.player)) a.mv = g.moves(a); const F = S.F[S.player]; while (F.food < 250 && F.gold > 350 && g.market('buy').ok); while (F.food > g.foodCap(S.player) * .9 && g.market('sell').ok); await g.aiTurn(S.player); }
    await g.endTurn();
  }
  catch (e) { errs.push(`turn ${S.turn}: ${e.stack.split('\n').slice(0, 4).join(' | ')}`); break; }
  if (t % 10 === 9) { const c = tally(), O = S.off; console.log(`T${S.turn} ${g.dateVi().s}`, Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 14).map(([k, v]) => k + ':' + v).join(' '), '| quân', Math.round(g.power(S.player)), 'vàng', S.F[S.player].gold, 'lương', S.F[S.player].food, '| skn', g.techCount(S.player), 'điểm', Math.round(S.F[S.player].sk), O ? `| ${RANKS[O.fam][O.rank].vi} công ${O.merit} ân ${O.favor}${O.king ? ' (vương)' : ''} lệnh ${O.order ? O.order.k : '-'}` : `| tước ${S.title}`); }
}
const alive = Object.keys(S.F).filter(f => S.F[f].alive);
console.log('world ms', tW, '| over', JSON.stringify(S.over), '| còn sống', alive.length, alive.join(','));
console.log('events', evs.join(' '));
console.log('news sample', S.log.slice(0, 8).map(l => l.s).join(' / '));
console.log('stats', JSON.stringify(S.stats), 'armies', S.A.length, 'cards', S.F[S.player].cards.join(','), 'AI techs', Object.keys(S.F).filter(f => S.F[f].alive).map(f => f + ':' + Object.keys(S.F[f].tech).length).join(' '));
if (errs.length) { console.log('ERRORS', errs.join('\n')); process.exit(1); }
