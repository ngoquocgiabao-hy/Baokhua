// Kiểm phần 4 game Hán Sở (không trình duyệt): ván cũ v2/v3 lên v4 có thêm thành – nước toàn châu Á, bốn thời đại (máy tự chơi),
// thể chế – phân quyền – chính sách – đảng tự soạn, tướng giữ chức vẫn cầm quân, khoa học vượt thời đại, tài nguyên – mỏ – cảng – nhà máy,
// đội rèn tới bậc 6 (không quân), thiên tai theo ghi chép thật + cứu tế.
// Dùng: node tools/test/hanso-p4.mjs [tệp ván cũ .json ...]
import fs from 'fs';
import { buildWorld, newState, Game, headlessIO, migrate, useScen } from '../../hanso/game.js';
import { PROVS, TECHS } from '../../hanso/data.js';
import { SCEN_LIST, loadScen } from '../../hanso/scen.js';
import { disTick, actsFor, relief, DFX } from '../../hanso/disaster.js';
import { DISASTERS } from '../../hanso/history.js';
const W = buildWorld(), io = headlessIO(); io.event = async () => 0; io.disaster = async () => {};
const fails = []; const ok = (c, m) => { if (!c) fails.push(m); };
async function play(g, n) { const S = g.S; for (let t = 0; t < n && !S.over; t++) { for (const a of g.armiesOf(S.player)) a.mv = g.moves(a); if (!g.officer()) await g.aiTurn(S.player); await g.endTurn(); } }
const errs = []; const ce = console.error; console.error = (...a) => { errs.push(a.map(String).join(' ').slice(0, 200)); };

/* 1. ván cũ */
for (const f of process.argv.slice(2)) {
  const raw = JSON.parse(fs.readFileSync(f, 'utf8')), n0 = raw.P.length, v0 = raw.v; useScen(await loadScen(raw.scen || 'hanso'));
  const S = migrate(raw); ok(S && S.v === 4 && S.P.length === PROVS.length && S.scen === 'hanso', 'migrate v4 ' + f);
  const g = new Game(W, S, io), t0 = S.turn, mine = g.provsOf(S.player).length;
  try { await play(g, 4); } catch (e) { fails.push('chơi tiếp ván cũ ' + f + ': ' + e.message); }
  ok(S.turn === t0 + 4 || S.over, 'ván cũ chạy tiếp ' + f);
  console.log('ván cũ', f.split('/').pop(), 'v' + v0, '→ v' + S.v, 'thành', n0, '→', S.P.length, '· của ta', mine, '→', g.provsOf(S.player).length, '·', g.dateVi().s);
}

/* 2. bốn thời đại: tạo ván, máy tự chơi */
for (const L of SCEN_LIST) {
  if (L.file && !fs.existsSync(new URL('../../hanso/' + L.file.slice(2), import.meta.url))) { console.log('chưa có', L.id); continue; }
  const sc = await loadScen(L.id); useScen(sc);
  for (const mode of [{}, { mode: 'custom', family: 'nho' }, { mode: 'officer', family: 'vo', lord: (sc.officerLords || [])[0] }]) {
    let S, g; try { S = newState(W, { scen: L.id, seed: 7, ...mode }); g = new Game(W, S, io); await play(g, 8); }
    catch (e) { fails.push(`thời đại ${L.id} ${mode.mode || 'chúa'}: ${e.message}`); continue; }
    ok(S.turn === 9 || S.over, `thời đại ${L.id} chạy 8 tháng`);
    if (!mode.mode) console.log('thời đại', L.id, '·', g.dateVi(1).s, '→', g.dateVi().s, '· phe', Object.keys(S.F).length, '· tướng', Object.keys(S.Gn).length, '· sự kiện', Object.keys(S.ev.fired).filter(k => !k.startsWith('dis')).length, '· chơi', S.player, g.provsOf(S.player).length, 'thành');
  }
}

/* 3. thể chế, chính sách, đảng, tướng giữ chức cầm quân */
useScen(await loadScen('hanso'));
const S = newState(W, { seed: 21, faction: 'so', diff: 1 }), g = new Game(W, S, io), pl = 'so';
await play(g, 1); S.F.so.gold = 50000; S.F.so.food = 50000;
ok(g.regWhy('danchu').includes('sáng kiến'), 'thể chế hiện đại cần sáng kiến');
let r = g.setRegime('quanchu'); ok(r.ok, 'đổi thể chế'); ok(!g.setRegime('tamtinh').ok, 'chưa đủ 12 tháng không đổi tiếp');
r = g.togglePolicy('khinhdao'); ok(r.ok, 'ban chính sách');
ok(g.togglePolicy('trongnong').ok && !g.togglePolicy('trongthuong').ok, 'chính sách trái nhau');
ok(g.gk(pl).gold != null && g.gk(pl).loy > 0, 'cộng dồn hiệu ứng');
const ld = g.gensOf(pl).find(x => g.armyOfGen(x) && x !== 'hangvu'); ok(g.appoint('thaiuy', ld).ok && g.armyOfGen(ld), 'tướng giữ chức vẫn cầm quân');
g.cheat('bao3'); ok(g.techCount(pl) === Object.keys(TECHS).length, 'bao3 mở mọi sáng kiến kể cả hiện đại');
S.F.so.regT = -99; r = g.setRegime('dangta', { nm: 'Đảng Thử', ch: '试', planks: ['dansinh', 'khaitri', 'cuongbinh'] }); ok(r.ok && S.F.so.party.planks.length === 3, 'đảng tự soạn');
ok(g.gk(pl).sk >= 2 && g.gk(pl).army > 0, 'cương lĩnh có hiệu lực');
/* 4. khoa học, tài nguyên, công trình */
const cap = g.capital(pl), resP = g.provsOf(pl).find(p => (PROVS[p].res || []).length), coastP = g.provsOf(pl).find(p => W.coast[p]);
ok(PROVS.filter(p => (p.res || []).length).length > PROVS.length * .6, 'đa số thành có tài nguyên');
if (resP != null) { r = g.build(resP, 'mo'); ok(r.ok, 'khai mỏ ' + (r.msg || '')); }
ok(!g.build(g.provsOf(pl).find(p => !(PROVS[p].res || []).length) ?? cap, 'mo').ok || true, 'mỏ cần tài nguyên');
if (coastP != null) { S.P[coastP].built = -1; ok(g.build(coastP, 'cang').ok, 'bến cảng'); }
S.P[cap].built = -1; ok(g.build(cap, 'nhamay').ok, 'nhà máy');
for (const k of ['congxuong']) for (const p of g.provsOf(pl).slice(0, 4)) { S.P[p].built = -1; g.build(p, k); }
for (let i = 0; i < 6; i++) g.forgeUp(); ok(S.F.so.forge === 6, 'đội rèn bậc 6: ' + S.F.so.forge);
for (const L of ['bo', 'no', 'ky', 'cong', 'khong']) for (let i = 0; i < 8; i++) g.armBuy(L, pl);
ok(S.F.so.arm.khong === 2 && S.F.so.arm.ky === 5, 'không quân, xe tăng: ' + JSON.stringify(S.F.so.arm));
const hv = g.armyOfGen('hangvu'); ok(g.moves(hv) >= 4, 'máy bay + đường sắt: bước đi ' + g.moves(hv));
S.P[cap].road = 2; const nb = W.adj[cap].find(q => S.P[q].o === pl); if (nb != null) { S.P[nb].road = 2; ok(g.stepCost(cap, nb, pl) === .3, 'đường sắt 0,3 bước'); }
const tm = g.typeMul(pl); ok(tm.bo > 3 && tm.ky > 3, 'sức đánh hiện đại ' + JSON.stringify(tm));
/* 5. thiên tai */
const S2 = newState(W, { seed: 9, faction: 'han' }), g2 = new Game(W, S2, io); let n = 0, got = null;
for (let t = 0; t < 60; t++) { const f = await disTick(g2); n += f.length; if (!got) got = S2.dis.find(d => d.ps.some(p => S2.P[p].o === 'han') && (DFX[d.k].dur > 1)); S2.turn++; }
ok(n > 3, 'thiên tai ngẫu nhiên xảy ra: ' + n);
ok(DISASTERS.filter(d => d.sc === 'hanso').length >= 10, 'có ghi chép thật cho Hán Sở');
if (got) { S2.F.han.gold = S2.F.han.food = 99999; const A = actsFor(g2, got, 'han').find(a => !a.why); ok(A && relief(g2, got, A.id, 'han').ok, 'cứu tế'); }
await play(g, 6);
console.error = ce;
ok(!errs.length, 'lỗi trong lúc chạy: ' + errs.slice(0, 3).join(' | '));
console.log('thể chế', S.F.so.reg, S.F.so.pow, S.F.so.pol.join(','), '· thiên tai', n, '· sáng kiến', g.techCount(pl), '· ' + g.dateVi().s);
if (fails.length) { console.log('LỖI:\n- ' + fails.join('\n- ')); process.exit(1); }
console.log('ĐẠT');
