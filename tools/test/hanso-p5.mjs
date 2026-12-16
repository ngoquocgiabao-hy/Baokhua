// Kiểm phần 5 game Hán Sở (không trình duyệt): ván cũ lên v5; hành chính theo thể chế (tỉnh/bang > quận/huyện, chức danh đổi theo thể chế),
// cử người đứng đầu tỉnh và hiệu lực; xây hàng loạt; hàng chờ làm đường; thống kê; biên niên sử (nhân vật mất theo sử, người chơi không bị).
// Dùng: node tools/test/hanso-p5.mjs [tệp ván cũ .json ...]
import fs from 'fs';
import { buildWorld, newState, Game, headlessIO, migrate, useScen, SAVE_V } from '../../hanso/game.js';
import { SCEN_LIST, loadScen } from '../../hanso/scen.js';
import { loadChron } from '../../hanso/chron.js';
import { admOf } from '../../hanso/polity.js';
const W = buildWorld(), io = headlessIO(); io.event = async () => 0; io.disaster = async () => {};
const fails = []; const ok = (c, m) => { if (!c) fails.push(m); };
async function play(g, n) { const S = g.S; for (let t = 0; t < n && !S.over; t++) { for (const a of g.armiesOf(S.player)) a.mv = g.moves(a); if (!g.officer()) await g.aiTurn(S.player); await g.endTurn(); } }
const errs = []; const ce = console.error; console.error = (...a) => { errs.push(a.map(String).join(' ').slice(0, 200)); };
for (const f of process.argv.slice(2)) {
  const raw = JSON.parse(fs.readFileSync(f, 'utf8')); await loadChron(raw.scen || 'hanso'); useScen(await loadScen(raw.scen || 'hanso'));
  const S = migrate(raw); ok(S && S.v === SAVE_V && Array.isArray(S.gov.tinh) && Array.isArray(S.queue), 'migrate v5 ' + f);
  const g = new Game(W, S, io), t0 = S.turn; try { await play(g, 3); } catch (e) { fails.push('ván cũ ' + f + ': ' + e.message); }
  console.log('ván cũ', f.split('/').pop(), '→ v' + S.v, 'tháng', t0, '→', S.turn, '· thành', g.provsOf(S.player).length);
}
/* chức danh theo thể chế */
ok(admOf('xhcn', 'hanso').heads.map(h => h[1]).join() === 'Bí thư tỉnh ủy,Chủ tịch tỉnh', 'XHCN: Bí thư + Chủ tịch tỉnh');
ok(admOf('danchu', 'hanso').L1[0] === 'Bang', 'Dân chủ: Bang'); ok(admOf('quanchu', 'canlong').heads[1][1] === 'Tuần phủ', 'Thanh: Tổng đốc, Tuần phủ'); ok(admOf('quanchu', 'minh').L1[0] === 'Hành tỉnh', 'Minh: Hành tỉnh');
/* hành chính, xây hàng loạt, hàng chờ, thống kê */
await loadChron('hanso'); useScen(await loadScen('hanso'));
const S = newState(W, { seed: 31, faction: 'han' }), g = new Game(W, S, io); S.F.han.gold = 50000; S.F.han.food = 50000;
let r = g.banboTinh(); ok(r.ok && S.gov.tinh.length >= 1 && g.provsOf('han').every(p => g.tinhOf(p)), 'ban bố tỉnh phủ hết thành');
const t = S.gov.tinh[0], tp = g.tinhProvs(t), cands = g.gensOf('han').filter(x => g.canPost(x));
ok(g.setHead(t.id, g.adm().heads[0][0], cands[0]).ok, 'cử người đứng đầu tỉnh'); ok(g.tinhK(tp[0]).k > 0, 'bộ máy tỉnh có hiệu lực');
ok(g.postOf(cands[0])?.vi.includes(g.adm().heads[0][1]), 'chức tỉnh hiện ở postOf');
const a0 = g.armyOfGen(cands[1]); if (a0) { ok(g.setGov(S.gov.quan[0].id, cands[1]).ok && g.armyOfGen(cands[1]), 'quận thủ vẫn cầm quân'); }
S.F.han.regT = -99; g.cheat('bao3'); ok(g.setRegime('xhcn').ok && g.adm().L1[0] === 'Tỉnh', 'đổi thể chế → tên cấp đổi');
const my = g.provsOf('han'), I = g.bulkInfo('market', my); r = g.bulkBuild('market', my); ok(r.ok && r.n === I.n && my.every(p => S.P[p].b.market || S.P[p].built === S.turn || g.buildWhy(p, 'market')), 'xây chợ hàng loạt');
ok(g.bulkInfo('market', my).n === 0, 'xây xong không còn thành thiếu chợ');
S.P[g.capital('han')].b.congxuong = 1; S.F.han.eng = 2; r = g.queueRoads(my); ok(r.ok && S.queue.length === r.n, 'hàng chờ làm đường');
const st0 = g.statsOf(my); ok(st0.dev >= 0 && st0.dev <= 100 && st0.g > 0, 'thống kê');
await play(g, 8); ok(my.filter(p => S.P[p].o === 'han' && S.P[p].road).length >= 4, 'công binh tự làm đường từ hàng chờ: ' + my.filter(p => S.P[p].road).length);
/* biên niên + nhân vật mất theo sử */
for (const L of SCEN_LIST) {
  const ch = await loadChron(L.id); if (!ch.length) { console.log('chưa có biên niên', L.id); continue; }
  const sc = await loadScen(L.id); useScen(sc); const S2 = newState(W, { scen: L.id, seed: 5 }), g2 = new Game(W, S2, io);
  const dies = ch.filter(e => e.die && S2.Gn[e.die]); ok(ch.every(e => e.m >= 1 && e.m <= 12), 'tháng hợp lệ ' + L.id);
  ok(dies.every(e => S2.Gn[e.die]), 'die trỏ đúng nhân vật ' + L.id);
  await play(g2, 24); const died = dies.filter(e => S2.ev.fired['ch' + e.i]).length;
  ok(!S2.F[S2.player].alive || !S2.Gn[S2.F[S2.player].ruler]?.gone, 'chúa của người chơi không chết theo sử ' + L.id);
  ok(ch.filter(e => e.vio).every(e => !S2.ev.fired['ch' + e.i]), 'chết trận/bị giết không tự xảy ra theo lịch ' + L.id);
  console.log('biên niên', L.id, ch.length, 'mục ·', dies.length, 'mục có nhân vật mất ·', died, 'đã xảy ra sau 24 tháng ·', g2.chronUpTo().length, 'mục tới', g2.dateVi().s);
}
console.error = ce; ok(!errs.length, 'lỗi khi chạy: ' + errs.slice(0, 3).join(' | '));
if (fails.length) { console.log('LỖI:\n- ' + fails.join('\n- ')); process.exit(1); }
console.log('ĐẠT');
