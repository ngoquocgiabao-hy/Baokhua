// Kiểm phần 6 game Hán Sở (không trình duyệt): ván cũ lên v6 (thêm thành, nước châu Âu); kiêm nhiệm nhiều chức; ban lãnh đạo đảng;
// kỳ thi theo thời đại; bộ máy tự vận hành (tự cử, tự xây, báo cáo buổi chầu); bang giao và số liệu các nước; châu Âu ở 4 thời đại.
// Dùng: node tools/test/hanso-p6.mjs [tệp ván cũ .json ...]
import fs from 'fs';
import { buildWorld, newState, Game, headlessIO, migrate, useScen, SAVE_V } from '../../hanso/game.js';
import { SCEN_LIST, loadScen, ownerAt } from '../../hanso/scen.js';
import { loadChron } from '../../hanso/chron.js';
import { PROVS } from '../../hanso/data.js';
const W = buildWorld(), io = headlessIO(); io.event = async () => 0; io.disaster = async () => {};
const fails = []; const ok = (c, m) => { if (!c) fails.push(m); };
async function play(g, n) { const S = g.S; for (let t = 0; t < n && !S.over; t++) { for (const a of g.armiesOf(S.player)) a.mv = g.moves(a); if (!g.officer()) await g.aiTurn(S.player); await g.endTurn(); } }
const errs = []; const ce = console.error; console.error = (...a) => { errs.push(a.map(String).join(' ').slice(0, 200)); };
const EU = PROVS.findIndex(p => p.id === 'roma');
/* ván cũ */
for (const f of process.argv.slice(2)) {
  const raw = JSON.parse(fs.readFileSync(f, 'utf8')); await loadChron(raw.scen || 'hanso'); useScen(await loadScen(raw.scen || 'hanso'));
  const n0 = raw.P.length, S = migrate(raw); ok(S && S.v === SAVE_V && S.P.length === PROVS.length && S.gov.dang, 'migrate v6 ' + f);
  const g = new Game(W, S, io), t0 = S.turn; try { await play(g, 3); } catch (e) { fails.push('ván cũ ' + f + ': ' + e.message); }
  console.log('ván cũ', f.split('/').pop(), n0, '→', S.P.length, 'thành · v' + S.v, '· tháng', t0, '→', S.turn, '· thành của ta', g.provsOf(S.player).length);
}
await loadChron('hanso'); useScen(await loadScen('hanso'));
const S = newState(W, { seed: 21, faction: 'han' }), g = new Game(W, S, io), pl = 'han'; S.F[pl].gold = 20000;
/* kiêm nhiệm */
const C = g.gensOf(pl).filter(x => g.canPost(x)).sort((a, b) => g.stat(b).chinh - g.stat(a).chinh), top = C[0], m = g.maxPosts(top);
ok(m >= 2, 'người giỏi chính sự kiêm được ≥ 2 chức'); ok(g.appoint('thuatuong', top).ok, 'cử Thừa tướng');
const k1 = g.offK('thuatuong'); ok(g.appoint('trituc', top).ok, 'kiêm chức thứ hai'); ok(g.offK('thuatuong') < k1, 'kiêm nhiều thì hiệu lực giảm');
for (const o of ['dinhuy', 'tongchinh', 'thaithuong', 'dienkhach']) g.appoint(o, top);
ok(g.postsOf(top).length === m && !g.appoint('thieuphu', top).ok, 'không quá số chức tối đa ' + m);
ok(g.postOf(top).vi.includes('kiêm'), 'nhãn kiêm nhiệm');
/* kỳ thi */
ok(g.exam().vi === 'Sát cử hiếu liêm', 'thời Hán: sát cử'); const x0 = Object.keys(S.xg).length, r = g.holdExam(); ok(r.ok && Object.keys(S.xg).length > x0, 'mở kỳ thi có người tài');
ok(!g.holdExam().ok, 'mỗi năm một kỳ thi');
/* ủy quyền + báo cáo */
await play(g, 6); const rep = S.gov.rep; ok(rep && rep.t === S.turn && rep.k > 0, 'báo cáo buổi chầu có sức bộ máy');
ok(S.gov.tinh.length >= 1 && g.vacancies().length <= 2, 'bộ máy tự ban bố tỉnh và tự cử người: còn trống ' + g.vacancies().length);
const built = g.provsOf(pl).reduce((t, p) => t + Object.keys(S.P[p].b).length, 0); ok(built >= 3, 'bộ máy tự xây: ' + built);
/* tắt ủy quyền: không tự xây */
for (const k of ['bonhiem', 'banbo', 'xay', 'duong', 'cuute', 'khoacu']) g.setUq(k, false); await play(g, 1); ok(!S.gov.rep.done.length, 'tắt ủy quyền thì không tự làm');
/* đảng + tên chức hiện đại */
S.F[pl].regT = -99; g.cheat('bao3'); ok(g.setRegime('xhcn').ok, 'đổi sang XHCN'); ok(g.offName('thuatuong')[0] === 'Thủ tướng', 'tên chức hiện đại');
{ const who = g.freeOfficials('chinh')[0], r = who ? g.setDang('tochuc', who) : { ok: false, msg: 'không còn ai rảnh' }; ok(g.party() && r.ok && g.dangK('tochuc') > 0, 'cử Trưởng ban Tổ chức: ' + (r.msg || '')); } ok(g.exam().vi === 'Thi tuyển công chức', 'thể chế hiện đại thi công chức');
ok(g.meeting()[0] === 'Họp Bộ Chính trị', 'XHCN họp Bộ Chính trị');
/* bang giao */
const other = g.facIds.find(f => f !== pl && f !== 'neu' && S.F[f].alive && !g.atWar(pl, f) && !g.known(f) && g.rel(pl, f) >= -30); S.F[pl].gold = Math.max(S.F[pl].gold, 500);
{ const r = other ? g.bangGiao(other) : { ok: false, msg: 'không có nước' }; ok(other && r.ok && g.known(other), 'đặt bang giao: ' + (r.msg || '')); } const st = g.facStats(other); ok(st.provs >= 0 && st.tech >= 0 && st.dev >= 0, 'số liệu nước đã bang giao');
/* châu Âu ở mỗi thời đại */
if (EU < 0) console.log('chưa có thành châu Âu (data-eu.js)');
else for (const L of SCEN_LIST) {
  const sc = await loadScen(L.id); useScen(sc); await loadChron(L.id);
  const eu = PROVS.map((p, i) => i).filter(i => i >= PROVS.findIndex(p => p.id === 'lond')), own = eu.map(i => ownerAt(sc, i)), facs = new Set(own.filter(o => o !== 'neu'));
  const S2 = newState(W, { scen: L.id, seed: 9 }), g2 = new Game(W, S2, io); await play(g2, 6);
  ok(own.filter(o => o !== 'neu').length >= eu.length * (L.id === 'hanso' ? .4 : .6),   /* năm 206 TCN phần lớn Bắc, Đông Âu là đất bộ lạc */ `${L.id}: châu Âu có chủ ${own.filter(o => o !== 'neu').length}/${eu.length}`);
  console.log(`thời ${L.id}: ${facs.size} nước châu Âu – Bắc Phi, ${own.filter(o => o !== 'neu').length}/${eu.length} thành có chủ, ${sc.factions.length} nước cả sa bàn, chạy tới ${g2.dateVi().s}`);
}
console.error = ce; ok(!errs.length, 'lỗi khi chạy: ' + errs.slice(0, 3).join(' | '));
if (fails.length) { console.log('LỖI:\n- ' + fails.join('\n- ')); process.exit(1); }
console.log('ĐẠT');
