/* Kiểm Vịnh Bẫy (live/troll.js) bằng Node, không cần trình duyệt:
   1) Ā Bǎo tự chạy qua được mọi màn; chỉ chết vì bẫy (không chết oan vì hố thường), mỗi bẫy giết tối đa 1 lần.
   2) Khi đã nhớ hết bẫy thì chạy lại không chết lần nào.
   3) Hồi sinh về đầu màn (không ai cứu) vẫn qua được.
   Chạy: node tools/test/live-troll.js */
'use strict';
const path = require('path');
require(path.join(__dirname, '../../live/troll.js'));
const T = globalThis.Troll;
let bad = 0;
function run(li, opt) {
  const S = T.sim(li, opt.keep);
  const deaths = [], dt = 1 / 60;
  for (let f = 0; f < 60 * 240; f++) {
    S.step(dt, T.bot(S));
    for (const e of S.events.splice(0)) if (e.e === 'die') deaths.push(e);
    if (S.hero.dead && S.hero.dt > .9) S.revive(opt.fromStart);
    if (S.clear) return { ok: true, deaths, t: S.t, traps: S.traps };
  }
  return { ok: false, deaths, t: S.t, x: S.hero.x, traps: S.traps };
}
T.LEVELS.forEach((L, li) => {
  const lethal = run(li, {}).traps.filter(t => t.type !== 'flag').length;
  for (const fromStart of [false, true]) {
    const r = run(li, { fromStart });
    const noTrap = r.deaths.filter(d => !d.trap).length;
    const perTrap = {}; r.deaths.forEach(d => { if (d.trap) perTrap[d.trap.id] = (perTrap[d.trap.id] || 0) + 1; });
    const twice = Object.values(perTrap).some(n => n > 1);
    const ok = r.ok && !noTrap && !twice;
    if (!ok) bad++;
    console.log(`${ok ? 'ĐẠT' : 'LỖI'} màn ${li + 1} ${L.zh} ${L.py} (${fromStart ? 'về đầu màn' : 'về đèn lồng'}): qua=${r.ok} chết=${r.deaths.length}/${lethal} bẫy, chết oan=${noTrap}, ${r.t.toFixed(1)} giây` + (r.ok ? '' : ` kẹt ở x=${Math.round(r.x)}`) + (twice ? ' · có bẫy giết 2 lần' : '') + ' · ' + r.deaths.map(d => d.cause).join(','));
  }
  const keep = run(li, {}).traps.map(() => true);
  const r2 = run(li, { keep });
  const ok2 = r2.ok && r2.deaths.length === 0;
  if (!ok2) bad++;
  console.log(`${ok2 ? 'ĐẠT' : 'LỖI'} màn ${li + 1} đã nhớ hết bẫy: qua=${r2.ok} chết=${r2.deaths.length} ${r2.t.toFixed(1)} giây` + (r2.ok ? '' : ` kẹt ở x=${Math.round(r2.x)}`) + ' ' + r2.deaths.map(d => d.cause).join(','));
});
if (bad) { console.log(bad + ' lỗi'); process.exit(1); }
console.log('Vịnh Bẫy: mọi màn đạt');
