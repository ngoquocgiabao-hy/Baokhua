// Kiểm phần 3 game Hán Sở (không trình duyệt): mở ván lưu của bản trước (v2), điều quân, triều đình, quận huyện, tước, chiêu hiền,
// đội rèn – quân giới (tới bom, súng), công binh làm đường – bắc cầu, y quán.
// Dùng: node tools/test/hanso-p3.mjs [tệp ván v2 .json ...]   (không đưa tệp thì tự dựng ván mới)
import fs from 'fs';
import { buildWorld, newState, Game, headlessIO, migrate } from '../../hanso/game.js';
const W = buildWorld(), io = headlessIO(); io.event = async () => 0;
const fails = []; const ok = (c, m) => { if (!c) fails.push(m); };
async function play(g, n) { const S = g.S; for (let t = 0; t < n && !S.over; t++) { for (const a of g.armiesOf(S.player)) a.mv = g.moves(a); if (!g.officer()) await g.aiTurn(S.player); await g.endTurn(); } }

/* 1. ván cũ */
for (const f of process.argv.slice(2)) {
  const raw = JSON.parse(fs.readFileSync(f, 'utf8')), v0 = raw.v, S = migrate(raw);
  ok(S && S.v === 3 && S.gov && S.proj && S.F[S.player].arm, 'migrate ' + f);
  const g = new Game(W, S, io), t0 = S.turn, gold0 = S.F[S.player].gold;
  try { await play(g, 4); } catch (e) { fails.push('chơi tiếp ván cũ ' + f + ': ' + e.message); }
  ok(S.turn === t0 + 4 || S.over, 'ván cũ chạy tiếp ' + f);
  console.log('ván cũ', f.split('/').pop(), 'v' + v0, '→ v' + S.v, 'tháng', t0, '→', S.turn, 'vàng', gold0, '→', S.F[S.player].gold);
}

/* 2. ván mới: Hạng Vũ */
const S = newState(W, { seed: 21, faction: 'so', diff: 1 }), g = new Game(W, S, io), pl = 'so';
await play(g, 1);
S.F.so.gold = 20000; S.F.so.sk = 2000;
const cap = g.capital(pl);
/* điều quân */
const hv = g.armyOfGen('hangvu'); const t0 = g.troops(hv);
let r = g.splitArmy(hv.id, '1/3'); ok(r.ok && Math.abs(g.troops(hv) + g.troops(g.army(r.id)) - t0) < .05, 'tách 1/3');
const sp = g.army(r.id); r = g.splitArmy(hv.id, 'ky'); ok(r.ok && g.army(r.id).t.bo === 0 && hv.t.ky === 0, 'tách riêng kỵ binh');
const kyA = g.army(r.id);
r = g.mergeInto(kyA.id, hv.id); ok(r.ok && !g.army(kyA.id) && hv.t.ky > 0, 'gộp vào');
r = g.setLead(sp.id, hv.id); ok(r.ok && sp.lead === hv.id, 'theo chủ lực: ' + r.msg);
ok(g.followersOf(hv).length === 1 && g.cmdCap(hv) >= 3, 'quân đoàn');
const gar0 = S.P[hv.p].gar; r = g.garrison(sp.id, 1); ok(r.ok && S.P[hv.p].gar > gar0, 'để quân giữ thành: ' + (r.msg || ''));
r = g.recruit(hv.p, 'bo', 2, pl, sp.id); ok(r.ok && r.army === sp.id, 'bổ sung vào đúng đạo: ' + (r.msg || ''));
/* triều đình */
const gens = g.gensOf(pl).filter(x => x !== 'hangvu'), adv = gens.find(x => S.Gn[x].role === 'adv') || gens[0];
r = g.appoint('thuatuong', adv); ok(r.ok && g.offK('thuatuong') > 0, 'bổ nhiệm Thừa tướng');
const gen2 = gens.find(x => x !== adv && g.armyOfGen(x));
if (gen2) { const a2 = g.armyOfGen(gen2); r = g.appoint('thaiuy', gen2); ok(r.ok && !a2.gen, 'Thái úy rời quân'); ok(g.cmdCap(hv) === 4, 'Thái úy +1 đạo theo'); ok(!g.assign(gen2, a2.id).ok, 'đang giữ chức thì không cầm quân'); }
r = g.banbo(); ok(r.ok && S.gov.quan.length >= 2, 'ban bố quận huyện');
const q0 = S.gov.quan[0]; ok(g.renameQuan(q0.id, 'Đông Hải').ok && q0.nm === 'Đông Hải', 'đổi tên quận');
ok(g.renameProv(cap, 'Tây Sở Kinh').ok && g.pn(cap) === 'Tây Sở Kinh', 'đổi tên thành');
ok(!g.renameProv(g.capital('han'), 'X').ok, 'không đổi tên thành của nước khác');
const gov = gens.find(x => !g.postOf(x) && x !== gen2); if (gov) { r = g.setGov(q0.id, gov); ok(r.ok && g.govK(q0.ps[0]) > 0, 'cử quận thủ'); }
r = g.hire(); ok(r.ok && S.xg[r.gid] && g.gd(r.gid).vi, 'chiêu hiền'); const xg = r.gid;
r = g.noble(xg, 'quannoihau'); ok(r.ok && S.Gn[xg].tuoc === 'quannoihau', 'phong Quan nội hầu cho hiền sĩ: ' + (r.msg || ''));
const fief = g.provsOf(pl).find(p => p !== cap); r = g.noble(gens[0], 'liethau', fief); ok(r.ok && S.Gn[gens[0]].fief === fief, 'phong Liệt hầu có đất: ' + (r.msg || ''));
r = g.noble(gens[0], 'vuong', fief); ok(r.ok, 'Bá vương phong vương: ' + (r.msg || ''));
/* công trình, đội rèn, quân giới */
const ps = g.provsOf(pl);
for (const p of ps.slice(0, 4)) { S.P[p].built = 0; g.build(p, 'congxuong'); }
ok(g.xuongN(pl) >= 3, 'xây công xưởng');
S.P[cap].built = 0; ok(g.build(cap, 'yquan').ok, 'xây y quán');
g.cheat('bao3'); S.F.so.gold = 20000;
for (let k = 0; k < 4; k++) { r = g.forgeUp(); ok(r.ok, 'đội rèn bậc ' + (k + 1) + ': ' + (r.msg || '')); }
for (const line of ['bo', 'no', 'ky', 'cong']) for (let k = 0; k < 4; k++) g.armBuy(line);
ok(g.hasGun(pl) && g.hasBomb(pl) && g.typeName(pl, 'no') === 'Súng thủ', 'súng và bom');
ok(g.typeMul(pl).no > 2, 'quân giới tăng sức');
/* công binh, đường, cầu */
for (let k = 0; k < 3; k++) g.engHire(); ok(S.F.so.eng >= 3, 'lập công binh');
const nb = W.adj[cap].find(q => S.P[q].o === pl); r = g.work('road', cap); ok(r.ok, 'làm đường: ' + (r.msg || '')); if (nb != null) g.work('road', nb);
let rv = null; for (const p of ps) { for (const q of W.adj[p]) if (W.river[W.key(p, q)]) { rv = [p, q]; break; } if (rv) break; }
if (rv) { r = g.work('bridge', rv[0], rv[1]); ok(r.ok, 'bắc cầu: ' + (r.msg || '')); }
await play(g, 4);
ok(S.P[cap].road >= 1 || S.P[cap].o !== pl, 'đường làm xong');
if (rv) ok(S.bridge[W.key(rv[0], rv[1])] === 1, 'cầu làm xong');
if (nb != null && S.P[nb].road && S.P[cap].road) ok(g.stepCost(cap, nb) < 1, 'đường làm quân đi nhanh hơn');
/* y quán cứu thương binh */
const ha = g.armyOfGen('hangvu'); if (ha) { ha.wnd = 3; ha.p = cap; const b0 = g.troops(ha); g.world(); ok(g.troops(ha) > b0 && ha.wnd < 3, 'y quán cứu thương binh'); }
/* chơi tiếp nhiều tháng không lỗi */
try { await play(g, 12); } catch (e) { fails.push('chơi 12 tháng: ' + e.stack.split('\n').slice(0, 3).join(' | ')); }
/* lưu – mở lại */
const S2 = migrate(JSON.parse(JSON.stringify(S))); ok(S2 && S2.v === 3 && S2.gov.quan.length === S.gov.quan.length, 'lưu rồi mở lại');
console.log('quan', S.gov.quan.map(q => q.nm + ':' + q.ps.length).join(' '), '| chức', Object.entries(S.gov.off).map(([k, v]) => k + '=' + g.gd(v)?.vi).join(', '), '| xg', Object.keys(S.xg).length, '| đường', S.P.filter(P => P.road).length, '| cầu', Object.keys(S.bridge).length);
if (fails.length) { console.log('LỖI:\n- ' + fails.join('\n- ')); process.exit(1); }
console.log('ĐẠT');
