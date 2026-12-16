/* Sự kiện cốt truyện dạng khai báo cho các thời đại mới (Tam Quốc, Minh, Càn Long…): soạn bằng dữ liệu, không cần viết mã.
   Khuôn: { id, y, m, win?, need?, actor, show?, title, zh, py, mean, cy?, text, hist?, choices:[{ t, d?, fx:[...] }], ai? }
   - y, m: năm/tháng sớm nhất (theo lịch của thời đại); win: số tháng còn hiệu lực sau mốc (mặc định 36).
   - need: { alive:[phe], dead:[phe], gen:[tướng còn sống, chưa bị bắt], owns:[[phe, thành]], player:[phe], notPlayer:[phe], flag:'cờ', noFlag:'cờ' }.
   - actor: phe quyết định ('player' = người chơi). show: 'all' thì người chơi cũng được xem khi máy quyết định.
   - fx (hiệu ứng): ['gold', ai, n] ['food', ai, n] ['pres', ai, n] ['sk', ai, n] ['loy', ai, n] ['loyP', thành, n] ['mor', ai, n]
     ['army', ai, thành, {bo,ky,no}, tướng?] ['gen', tướng, ai, thành?] ['kill', tướng] ['ruler', ai, tướng] ['war', a, b] ['peace', a, b]
     ['ally', a, b] ['vassal', chưHầu, chủ] ['rel', a, b, n] ['prov', thành, ai] ['card', ai, mưu] ['tech', ai, sángKiến] ['flag', tên]
     với ai = mã phe | 'actor' | 'player'. */
const MAXW = 36;
export function compileStory(list, SC) {
  return (list || []).map(ev => {
    const who = (g, x, actor) => x === 'actor' ? actor : x === 'player' ? g.S.player : x;
    const actorOf = g => ev.actor === 'player' ? g.S.player : ev.actor;
    const monthsSince = g => { const d = g.dateVi(), dy = SC.bc ? ev.y - d.y : d.y - ev.y; return dy * 12 + d.m - (ev.m || 1); };
    const P = (g, id) => g.W.idx[id];
    const live = (g, gid) => { const s = g.S.Gn[gid]; return !!s && !s.gone && !s.cap; };
    const when = g => {
      const ms = monthsSince(g); if (ms < 0 || ms > (ev.win ?? MAXW)) return false;
      const a = actorOf(g); if (!g.alive(a)) return false;
      const N = ev.need || {};
      if (N.alive && !N.alive.every(f => g.alive(f))) return false;
      if (N.dead && !N.dead.every(f => !g.alive(f))) return false;
      if (N.gen && !N.gen.every(x => live(g, x))) return false;
      if (N.owns && !N.owns.every(([f, p]) => P(g, p) != null && g.S.P[P(g, p)].o === f)) return false;
      if (N.player && !N.player.includes(g.S.player)) return false;
      if (N.notPlayer && N.notPlayer.includes(g.S.player)) return false;
      if (N.flag && !g.S.ev.flags[N.flag]) return false;
      if (N.noFlag && g.S.ev.flags[N.noFlag]) return false;
      return true;
    };
    const run = (g, fx, actor) => {
      const S = g.S;
      for (const e of fx || []) {
        const [k, x, y, z, w] = e, f = who(g, x, actor), F = S.F[f];
        try {
          if (k === 'gold' && F) F.gold = Math.max(0, F.gold + y);
          else if (k === 'food' && F) F.food = Math.max(0, F.food + y);
          else if (k === 'pres' && F) F.pres = Math.max(0, F.pres + y);
          else if (k === 'sk' && F) F.sk = Math.max(0, F.sk + y);
          else if (k === 'loy') for (const p of g.provsOf(f)) S.P[p].loy = Math.max(0, Math.min(100, S.P[p].loy + y));
          else if (k === 'loyP' && P(g, x) != null) { const q = S.P[P(g, x)]; q.loy = Math.max(0, Math.min(100, q.loy + y)); }
          else if (k === 'mor') for (const a of g.armiesOf(f)) a.mor = Math.max(10, Math.min(100, a.mor + y));
          else if (k === 'army' && F && P(g, y) != null) { const gid = w && S.Gn[w] ? w : null; if (gid) { const s = S.Gn[gid]; s.gone = false; s.cap = null; s.f = f; s.at = P(g, y); } S.A.push({ id: S.nextA++, o: f, p: P(g, y), gen: gid && !g.armyOfGen(gid) ? gid : null, t: { bo: 0, ky: 0, no: 0, ...z }, mor: 85, mv: 0, path: [], buff: {} }); }
          else if (k === 'gen' && S.Gn[x]) { const t = who(g, y, actor), s = S.Gn[x]; if (!S.F[t]) continue; s.gone = false; s.cap = null; s.f = t; s.at = z && P(g, z) != null ? P(g, z) : S.F[t].cap; s.loyal = Math.max(s.loyal || 0, 70); g.vacate?.(x); const a = g.armyOfGen(x); if (a && a.o !== t) a.gen = null; }
          else if (k === 'kill' && S.Gn[x]) { S.Gn[x].gone = true; g.vacate?.(x); const a = g.armyOfGen(x); if (a) a.gen = null; for (const ff in S.F) if (S.F[ff].ruler === x) { const h = g.gensOf(ff).sort((a2, b2) => g.stat(b2).tong - g.stat(a2).tong)[0]; if (h) S.F[ff].ruler = h; } }
          else if (k === 'ruler' && F && S.Gn[y]) { const old = F.ruler; if (old && old !== y && S.Gn[old] && S.Gn[old].role === 'ruler') S.Gn[old].role = 'gen'; F.ruler = y; const s = S.Gn[y]; s.gone = false; s.cap = null; s.f = f; s.role = 'ruler'; }   /* người lên ngôi tạm trả lại vai tướng */
          else if (k === 'war' && F && S.F[who(g, y, actor)]) { const t = who(g, y, actor); if (!g.atWar(f, t)) { F.war[t] = S.F[t].war[f] = S.turn; delete F.ally[t]; delete S.F[t].ally[f]; } }
          else if (k === 'peace' && F && S.F[who(g, y, actor)]) { const t = who(g, y, actor); delete F.war[t]; delete S.F[t].war[f]; F.truce[t] = S.F[t].truce[f] = 6; }
          else if (k === 'ally' && F && S.F[who(g, y, actor)]) { const t = who(g, y, actor); delete F.war[t]; delete S.F[t].war[f]; F.ally[t] = S.F[t].ally[f] = true; }
          else if (k === 'vassal' && F && S.F[who(g, y, actor)]) { const t = who(g, y, actor); delete F.war[t]; delete S.F[t].war[f]; F.vassalOf = t; }
          else if (k === 'rel' && F && S.F[who(g, y, actor)]) g.addRel(f, who(g, y, actor), z);
          else if (k === 'prov' && P(g, x) != null) { const t = who(g, y, actor), q = S.P[P(g, x)], old = q.o; if (!S.F[t]) continue; q.o = t; q.siege = null; if (old !== t) { g.provLost?.(P(g, x)); g.provGained?.(P(g, x)); } if (S.F[t].cap < 0) { S.F[t].cap = P(g, x); S.F[t].alive = true; } }
          else if (k === 'card' && F && F.cards.length < 5) F.cards.push(y);
          else if (k === 'tech' && F) F.tech[y] = 1;
          else if (k === 'flag') S.ev.flags[x] = S.turn;
        } catch (err) { console.error('story', ev.id, e, err); }
      }
    };
    return {
      id: ev.id, when, actor: actorOf, show: g => ev.show === 'all' || ev.show === true,
      title: ev.title, zh: ev.zh, py: ev.py, mean: ev.mean, cy: ev.cy || null, hist: ev.hist || '',
      text: () => ev.text,
      choices: g => (ev.choices || [{ t: 'Đã rõ', fx: [] }]).map(c => ({ t: c.t, d: c.d, act: g2 => run(g2, c.fx, actorOf(g2)) })),
      aiPick: () => ev.ai ?? 0
    };
  });
}
