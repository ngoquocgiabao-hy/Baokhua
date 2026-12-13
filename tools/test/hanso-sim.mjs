// Máy tự chơi game Hán Sở (không trình duyệt): kiểm luật, AI, sự kiện không lỗi qua nhiều lượt.
// Dùng: node tools/test/hanso-sim.mjs [số lượt=60] [phe=so] [hạt giống=7] [chế độ: hist|custom:vo|custom:nho|custom:thuong]
import { buildWorld, newState, Game, headlessIO } from '../../hanso/game.js';
import { PROVS } from '../../hanso/data.js';
const N = +(process.argv[2] || 60), fac = process.argv[3] || 'so', seed = +(process.argv[4] || 7), mode = process.argv[5] || 'hist';
const t0 = Date.now(); const W = buildWorld(); const tW = Date.now() - t0;
const opt = { seed, faction: fac, diff: 1 }; if (mode.startsWith('custom')) { opt.mode = 'custom'; opt.family = mode.split(':')[1] || 'vo'; opt.name = 'A Bảo'; }
const S = newState(W, opt); const io = headlessIO(); const evs = [];
io.event = async (ev, ch, mine) => { evs.push(`${S.turn}:${ev.id}${mine ? '*' : ''}`); return 0; };
const g = new Game(W, S, io); let errs = [];
const tally = () => { const c = {}; S.P.forEach(p => { c[p.o] = (c[p.o] || 0) + 1; }); return c; };
for (let t = 0; t < N && !S.over; t++) {
  try { for (const a of g.armiesOf(S.player)) a.mv = g.moves(a); const F = S.F[S.player]; while (F.food < 250 && F.gold > 350 && g.market('buy').ok); while (F.food > g.foodCap(S.player) * .9 && g.market('sell').ok); await g.aiTurn(S.player); await g.endTurn(); }
  catch (e) { errs.push(`turn ${S.turn}: ${e.stack.split('\n').slice(0, 3).join(' | ')}`); break; }
  if (t % 10 === 9) { const c = tally(); console.log(`T${S.turn} ${g.dateVi().s}`, Object.entries(c).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ':' + v).join(' '), '| quân', Math.round(g.power(S.player)), 'vàng', S.F[S.player].gold, 'lương', S.F[S.player].food); }
}
const alive = Object.keys(S.F).filter(f => S.F[f].alive);
console.log('world ms', tW, '| over', JSON.stringify(S.over), '| còn sống', alive.length, alive.join(','));
console.log('events', evs.join(' '));
console.log('news sample', S.log.slice(0, 8).map(l => l.s).join(' / '));
console.log('stats', JSON.stringify(S.stats), 'armies', S.A.length, 'cards', S.F[S.player].cards.join(','));
if (errs.length) { console.log('ERRORS', errs.join('\n')); process.exit(1); }
