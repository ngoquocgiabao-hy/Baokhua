/* Hán Sở tranh hùng · phần 6: bộ máy nhà nước tự vận hành.
   - Kiêm nhiệm 兼任 (jiānrèn): một người giữ nhiều chức (tối đa theo tài chính trị), giữ càng nhiều chức thì mỗi chức làm kém đi.
   - Ban lãnh đạo đảng (thể chế có đảng): vua/người đứng đầu đảng cử 3 ghế, ghế Tổ chức lo việc người.
   - Kỳ thi tuyển người tài theo thời đại: sát cử, cửu phẩm trung chính, khoa cử (văn + võ), tuyển chọn, thi công chức.
   - Ủy quyền 委任 (wěirèn): Thừa tướng / Thủ tướng (và Ban Tổ chức) tự cử người vào chức cấp dưới, tự ban bố tỉnh – quận cho đất mới,
     tự xây công trình còn thiếu theo ngân sách, tự xếp việc làm đường, tự cứu tế, tự mở khoa thi; chức do vua cử thì bộ máy không đụng tới.
     Mỗi tháng (lúc lưu ván) người đứng đầu chính phủ trình báo ở buổi chầu / buổi họp: việc đã làm, việc cần vua quyết, điều đáng lo.
   - Bang giao 邦交 (bāngjiāo): đặt quan hệ với nước khác thì xem được số liệu nước ấy. */
import { OFFICES, XG_SUR, XG_GIV, PROVS } from './data.js';
let BUILD = {};   /* bảng công trình ở game.js, truyền vào khi cài */
import { OFFICE_MODERN, partyOf, meetingOf, isModern, examOf } from './polity.js';
import { poolOf } from './names.js';
import { actsFor, relief } from './disaster.js';

const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const UQ0 = { bonhiem: true, banbo: true, xay: true, duong: true, cuute: true, khoacu: true, ns: 30 };
export const UQ_VI = {
  bonhiem: ['Tự cử người vào chức cấp dưới', 'Ghế đứng đầu tỉnh, quận còn trống thì bộ máy chọn người giỏi nhất còn rảnh. Chức do bệ hạ cử thì giữ nguyên.'],
  banbo: ['Tự ban bố tỉnh – quận cho đất mới', 'Thành mới chiếm được xếp vào quận, tỉnh gần nhất hoặc lập mới.'],
  xay: ['Tự xây công trình còn thiếu', 'Dùng ngân sách xây dựng (phần trăm thu mỗi tháng) xây chợ, ruộng, học cung, y quán… ở tỉnh yếu trước.'],
  duong: ['Tự xếp việc làm đường', 'Thành chưa có đường được đưa vào hàng chờ cho công binh.'],
  cuute: ['Tự cứu tế thiên tai', 'Gặp thiên tai thì tự chọn cách cứu trong khả năng ngân khố, không hỏi bệ hạ.'],
  khoacu: ['Tự mở kỳ thi mỗi năm', 'Thiếu người giữ chức thì mở kỳ thi tuyển người tài.']
};

const M = {
  /* ---------- kiêm nhiệm ---------- */
  postsOf(gid) {
    const G = this.S.gov, out = []; if (!G) return out;
    for (const k in G.off || {}) if (G.off[k] === gid) out.push({ kind: 'off', k, vi: this.offName(k)[0] });
    for (const k in G.dang || {}) if (G.dang[k] === gid) { const P = this.party(), p = P?.posts.find(x => x[0] === k); if (p) out.push({ kind: 'dang', k, vi: p[1] }); }
    const A = this.adm();
    for (const t of G.tinh || []) for (const k in t.h) if (t.h[k] === gid) { const hd = A.heads.find(x => x[0] === k); out.push({ kind: 'tinh', t: t.id, k, vi: (hd ? hd[1] : 'Đứng đầu') + ' ' + A.L1[0].toLowerCase() + ' ' + t.nm }); }
    for (const q of G.quan || []) if (q.gov === gid) out.push({ kind: 'quan', q: q.id, vi: A.L2h[0] + ' ' + A.L2[0].toLowerCase() + ' ' + q.nm });
    return out;
  },
  maxPosts(gid) { const s = this.stat(gid); return 1 + (s.chinh >= 60 ? 1 : 0) + (s.chinh >= 78 ? 1 : 0) + (s.tri >= 85 ? 1 : 0); },
  jianK(gid) { const n = this.postsOf(gid).length; return n <= 1 ? 1 : 1 / (1 + .22 * (n - 1)); },
  /* lý do không giao thêm chức được ('' = được); holds = người này đang giữ chính ghế ấy */
  takeWhy(gid, holds) {
    if (!this.canPost(gid)) return 'Người này không bổ nhiệm được.'; if (holds) return '';
    const n = this.postsOf(gid).length, m = this.maxPosts(gid);
    return n >= m ? `${this.gd(gid).vi} đã kiêm ${n} chức (tối đa ${m} theo tài chính trị, mưu lược) – bãi bớt một chức trước hoặc chọn người khác.` : '';
  },
  offName(id) { const O = OFFICES[id], reg = this.S.F[this.S.player]?.reg; return isModern(reg) && OFFICE_MODERN[id] ? OFFICE_MODERN[id] : [O.vi, O.zh, O.py]; },
  /* ---------- ban lãnh đạo đảng ---------- */
  party() { return this.isRuler() ? partyOf(this.S.F[this.S.player]?.reg) : null; },
  dangHolder(k) { const G = this.S.gov, h = G.dang?.[k]; if (!h) return null; if (!this.canPost(h)) { delete G.dang[k]; return null; } return h; },
  dangK(k) { const P = this.party(); if (!P) return 0; const post = P.posts.find(x => x[0] === k), h = this.dangHolder(k); if (!post || !h) return 0; return clamp((this.stat(h)[post[4]] - 35) / 55, .25, 1) * this.jianK(h); },
  setDang(k, gid) {
    const P = this.party(); if (!P) return { ok: false, msg: 'Thể chế này không có đảng cầm quyền.' }; const post = P.posts.find(x => x[0] === k); if (!post) return { ok: false };
    const G = this.S.gov; G.dang = G.dang || {}; if (gid == null) { delete G.dang[k]; return { ok: true }; }
    const w = this.takeWhy(gid, G.dang[k] === gid); if (w) return { ok: false, msg: w };
    G.dang[k] = gid; this.S.Gn[gid].loyal = Math.min(100, this.S.Gn[gid].loyal + 6);
    this.news(`Cử ${this.gd(gid).vi} làm ${post[1]} ${post[2]} (${post[3]}).`, 'gov'); return { ok: true, msg: `${this.gd(gid).vi} nhận chức ${post[1]}.` };
  },
  /* ---------- kỳ thi tuyển người tài ---------- */
  staffCap() { return Math.min(90, 16 + Math.floor(this.provsOf(this.S.player).length / 3)); },
  exam() { const pl = this.S.player; return examOf(this.S.F[pl]?.reg, this.S.scen || 'hanso', this.fac(pl)?.culture || ''); },
  hocN() { return this.provsOf(this.S.player).filter(p => this.S.P[p].b.hoccung).length; },
  examCost() { return Math.round((160 + 10 * this.provsOf(this.S.player).length + 20 * Object.keys(this.S.xg).length / 4) * (1 - .25 * this.offK('thaithuong'))); },
  examWhy() {
    if (!this.isRuler()) return 'Chỉ người đứng đầu nước mới mở kỳ thi.';
    const G = this.S.gov, left = 12 - (this.S.turn - (G.thi ?? -99)); if (left > 0) return `Mỗi năm một kỳ thi (còn ${left} tháng).`;
    if (Object.keys(this.S.xg).length >= this.staffCap()) return `Triều đình đã đủ người (${this.staffCap()}); mở thêm đất để cần thêm người.`;
    if (this.S.F[this.S.player].gold < this.examCost()) return `Cần ${this.examCost()} vàng.`;
    return '';
  },
  holdExam() {
    const why = this.examWhy(); if (why) return { ok: false, msg: why };
    const S = this.S, pl = S.player, F = S.F[pl], G = S.gov, E = this.exam(), hc = this.hocN(), cost = this.examCost();
    const n = clamp(1 + Math.floor(hc / 2) + (this.dangK('tochuc') > .6 ? 1 : 0) + (this.offK('thaithuong') > .6 ? 1 : 0), 1, 5);
    const room = this.staffCap() - Object.keys(S.xg).length, cnt = Math.min(n, room);
    const q = Math.min(15, hc * 1.5) + 8 * this.offK('thaithuong') + 6 * this.dangK('tochuc') + F.pres / 12, star = clamp(.08 + .02 * hc + .1 * this.offK('thaithuong'), .08, .45);
    const pool = poolOf(this.fac(pl)?.culture || '', S.scen), y = this.dateVi(), got = [];
    for (let i = 0; i < cnt; i++) {
      const vo = cnt >= 2 && i === cnt - 1 && (!!E.vo || E.top[0] === 'Đỗ đầu'), top = i === 0, ki = top && this.rnd() < star;
      const r = (a, b) => Math.round(clamp(a + this.rnd() * b + q + (ki ? 22 : 0), 25, ki ? 97 : 90));
      const st = vo ? { wu: r(48, 20), tong: r(44, 20), tri: r(28, 18), chinh: r(26, 16) } : { wu: r(14, 18), tong: r(26, 16), tri: r(44, 18), chinh: r(46, 18) };
      const nm = this.mkName(pool), gid = 'xg' + (G.xn = (G.xn || 0) + 1);
      const title = vo ? (E.vo ? E.vo[0] : E.rank) : top ? E.top : (E.sec?.[i - 1] || E.rank);
      S.xg[gid] = { id: gid, vi: nm.vi, zh: nm.zh, py: nm.py, f: pl, fam: vo ? 'vo' : 'nho', ...st, role: vo ? 'gen' : 'adv', ch: nm.ch,
        bio: `${title[0]} ${title[1]} (${title[2]}) kỳ ${E.vi} năm ${y.y}${S.scen === 'hanso' ? ' TCN' : ''}${ki ? ' – bậc kỳ tài hiếm có' : ''}. ${vo ? 'Giỏi cung kiếm, binh thư – hợp cầm quân.' : 'Giỏi văn chương, chính sự – hợp giữ chức ở triều, tỉnh, quận.'}` };
      S.Gn[gid] = { f: pl, lvl: 1, exp: 0, loyal: 78, wound: 0, cap: null, gone: false, at: this.capital(pl), role: vo ? 'gen' : 'adv' };
      got.push({ gid, title, ki });
    }
    F.gold -= cost; G.thi = S.turn;
    this.news(`Kỳ ${E.vi} ${E.zh} (${E.py}): ${got.map(x => `${x.title[0]} ${this.gd(x.gid).vi}${x.ki ? ' (kỳ tài)' : ''}`).join(', ')}.`, 'gen');
    return { ok: true, got, cost, msg: `Kỳ thi chọn được ${got.length} người tài.` };
  },
  mkName(pool) {
    if (!pool) { const s = this.pick(XG_SUR), g = this.pick(XG_GIV); return { vi: s[0] + ' ' + g[0], zh: s[1] + g[1], py: s[2] + ' ' + g[2][0].toUpperCase() + g[2].slice(1), ch: s[1] }; }
    const s = this.pick(pool.sur), g = this.pick(pool.giv);
    return pool.west ? { vi: g[0] + ' ' + s[0], zh: g[1] + '·' + s[1], py: g[2] + ' ' + s[2], ch: [...g[1]][0] } : { vi: s[0] + ' ' + g[0], zh: s[1] + g[1], py: s[2] + ' ' + g[2], ch: [...s[1]][0] };
  },
  /* ---------- ủy quyền ---------- */
  uq() { const G = this.S.gov; G.uq = { ...UQ0, ...(G.uq || {}) }; return G.uq; },
  setUq(k, v) { const U = this.uq(); if (k === 'ns') U.ns = clamp(Math.round(+v || 0), 0, 70); else if (k in UQ0) U[k] = !!v; return { ok: true }; },
  uqOn(k) { return this.isRuler() && !!this.uq()[k] && this.uyK() > 0; },
  /* sức bộ máy: người đứng đầu chính phủ (Thừa tướng/Thủ tướng) và Ban Tổ chức của đảng */
  uyK() { if (!this.isRuler()) return 0; return clamp(Math.max(this.offK('thuatuong'), this.dangK('tochuc') * .9), 0, 1.4); },
  presenter() { const h = this.offHolder('thuatuong'); return h ? { gid: h, title: this.offName('thuatuong') } : null; },
  meeting() { return meetingOf(this.S.F[this.S.player]?.reg); },
  /* người còn rảnh giao được chức (ưu tiên quan văn, chưa giữ chức nào) */
  freeOfficials(stat) {
    return this.gensOf(this.S.player).filter(x => this.canPost(x) && !this.takeWhy(x, false))
      .sort((a, b) => (this.postsOf(a).length - this.postsOf(b).length) * 40 + (this.S.Gn[b].role === 'adv') * 12 - (this.S.Gn[a].role === 'adv') * 12 + this.stat(b)[stat] - this.stat(a)[stat]);
  },
  vacancies() {
    const G = this.S.gov, A = this.adm(), out = [];
    for (const t of G.tinh || []) for (const [slot, vi, , , st] of A.heads) if (!t.h[slot] || !this.canPost(t.h[slot])) out.push({ kind: 'tinh', t, slot, st, vi: vi + ' ' + A.L1[0].toLowerCase() + ' ' + t.nm });
    for (const q of G.quan || []) if (!q.gov || !this.canPost(q.gov)) out.push({ kind: 'quan', q, st: 'chinh', vi: A.L2h[0] + ' ' + A.L2[0].toLowerCase() + ' ' + q.nm });
    return out;
  },
  /* chạy mỗi tháng sau khi thu thuế (trong endTurn) */
  autoGov() {
    const S = this.S, pl = S.player; if (!this.isRuler() || !S.F[pl]?.alive) return null;
    const U = this.uq(), k = this.uyK(), F = S.F[pl], G = S.gov, A = this.adm(), done = [], ask = [], warn = [];
    G.auto = G.auto || { t: {}, q: {} };
    const rep = { t: S.turn, done, ask, warn, k: +k.toFixed(2), gold0: F.gold };
    if (k <= 0) {
      if (Object.values(U).some(v => v === true)) ask.push({ id: 'cuthuatuong', vi: `Chưa có ${this.offName('thuatuong')[0]} – bộ máy không tự vận hành. Xin bệ hạ cử người.`, act: 'thuatuong' });
      return (G.rep = rep);
    }
    const my = this.provsOf(pl);
    /* 1. ban bố tỉnh – quận cho đất mới */
    if (U.banbo && my.length >= 4) {
      const free = my.filter(p => !this.tinhOf(p)).length;
      if (free) { const r = this.banboTinh(); if (r.ok) done.push(`Xếp ${free} thành mới vào ${A.L2[0].toLowerCase()}, ${A.L1[0].toLowerCase()}.`); }
    }
    /* 2. cử người vào chức cấp dưới còn trống (không đụng chức do vua cử) */
    if (U.bonhiem) {
      let n = 0; const maxN = 2 + Math.round(k * 6);
      for (const v of this.vacancies()) {
        if (n >= maxN) break; const c = this.freeOfficials(v.st)[0]; if (!c) break;
        if (v.kind === 'tinh') { v.t.h[v.slot] = c; G.auto.t[v.t.id + ':' + v.slot] = 1; } else { v.q.gov = c; G.auto.q[v.q.id] = 1; }
        done.push(`Cử ${this.gd(c).vi} làm ${v.vi}.`); n++;
      }
      const left = this.vacancies().length; if (left) warn.push(`Còn ${left} ghế cấp dưới chưa có người – thiếu quan.`);
    }
    /* 3. kỳ thi khi thiếu người */
    if (U.khoacu && this.vacancies().length > 0 && !this.examWhy() && F.gold >= this.examCost() + this.reserve()) {
      const r = this.holdExam(); if (r.ok) done.push(`Mở kỳ ${this.exam().vi}: chọn được ${r.got.length} người (${r.cost} vàng).`);
    } else if (!U.khoacu && this.vacancies().length > 1 && !this.examWhy()) ask.push({ id: 'thi', vi: `Thiếu ${this.vacancies().length} quan – xin mở kỳ ${this.exam().vi} (${this.examCost()} vàng).`, act: 'thi' });
    /* 4. xây công trình còn thiếu, tỉnh yếu trước, theo ngân sách */
    if (U.xay) {
      const inc = Math.max(0, F.inc?.[0] || 0), spare = Math.max(0, F.gold - this.reserve()), budget = Math.min(spare, Math.round(inc * U.ns / 100 + spare * U.ns / 100 * .25) + (G.ns || 0));   /* phần trăm thu tháng này + một phần tiền dư trong kho */
      if (budget > 0) {
        let spent = 0, n = 0; const maxN = 1 + Math.round(k * 5) + (G.tinh || []).filter(t => Object.keys(t.h).length).length;
        const order = this.buildPlan();
        for (const [p, kind] of order) { if (n >= maxN) break; const c = this.buildCost(p, kind); if (spent + c > budget) continue; const r = this.build(p, kind); if (r.ok) { spent += r.cost; n++; done.push(`Xây ${BUILD[kind].vi.toLowerCase()} ở ${this.pn(p)}.`); } }
        G.ns = Math.max(0, budget - spent) > 0 ? Math.min(400, budget - spent) : 0;   /* để dành ngân sách chưa tiêu cho tháng sau */
        if (spent) done.push(`Ngân sách xây dựng đã chi ${spent} vàng.`);
      } else if (my.length > 1 && this.buildPlan().length) warn.push('Ngân khố thấp, tháng này chưa xây được gì.');
    }
    /* 5. đường sá: đưa thành chưa có đường vào hàng chờ công binh */
    if (U.duong && (F.eng || 0) > 0 && S.queue.length < 3) {
      const need = my.filter(p => !S.P[p].road && !S.queue.includes(p)).sort((a, b) => this.devOf(a) - this.devOf(b)).slice(0, 4);
      if (need.length) { const r = this.queueRoads(need); if (r.ok && r.n) done.push(`Xếp ${r.n} thành vào hàng chờ làm đường.`); }
    } else if (U.duong && !(F.eng || 0) && my.some(p => !S.P[p].road)) warn.push('Chưa có đội công binh – lập ở Triều đình › Công binh để làm đường.');
    /* 6. điều đáng lo */
    const low = my.filter(p => S.P[p].loy < 35); if (low.length) warn.push(`${low.length} thành dân tâm thấp (dưới 35) – dễ nổi loạn: ${low.slice(0, 3).map(p => this.pn(p)).join(', ')}${low.length > 3 ? '…' : ''}.`);
    const wars = Object.keys(F.war).filter(x => S.F[x]?.alive); if (wars.length) warn.push(`Đang có chiến tranh với ${wars.map(x => this.fac(x).vi).join(', ')}.`);
    const sieged = my.filter(p => S.P[p].siege); if (sieged.length) warn.push(`Thành đang bị vây: ${sieged.map(p => this.pn(p)).join(', ')}.`);
    if (F.food < 200) warn.push('Kho lương sắp cạn.');
    for (const id of ['thaiuy', 'trituc', 'thaithuong']) if (!this.offHolder(id)) { ask.push({ id: 'off:' + id, vi: `Ghế ${this.offName(id)[0]} còn trống – xin bệ hạ cử người.`, act: 'off', o: id }); break; }
    const P = this.party(); if (P) for (const [kk, vi] of P.posts) if (!this.dangHolder(kk)) { ask.push({ id: 'dang:' + kk, vi: `Ghế ${vi} còn trống – xin cử người.`, act: 'dang', o: kk }); break; }
    G.skip = G.skip || {}; rep.ask = ask.filter(a => !(G.skip[a.id] > S.turn));
    return (G.rep = rep);
  },
  /* vua bác một lời xin: 6 tháng sau mới tâu lại */
  skipAsk(id) { const G = this.S.gov; G.skip = G.skip || {}; G.skip[id] = this.S.turn + 6; },
  reserve() { return 150 + 25 * this.provsOf(this.S.player).length; },
  devOf(p) { const P = this.S.P[p]; return P.loy / 100 + ['market', 'farm', 'yquan', 'hoccung'].filter(k => P.b[k]).length / 4 + (P.road ? 1 : 0); },
  /* danh sách [thành, công trình] nên xây, tỉnh/thành yếu trước */
  buildPlan() {
    const S = this.S, pl = S.player, out = [];
    const my = this.provsOf(pl).filter(p => S.P[p].built !== S.turn && !S.P[p].siege).sort((a, b) => this.devOf(a) - this.devOf(b));
    for (const p of my) {
      const P = S.P[p], border = this.W.adj[p].some(q => S.P[q].o !== pl), want = ['farm', 'market'];
      if (P.lvl >= 2) want.push('hoccung', 'yquan'); if (this.W.coast?.[p]) want.push('cang'); if ((PROVS[p].res || []).length) want.push('mo');
      if (border && P.wall < 2 && P.lvl >= 3) want.push('wall');
      for (const kind of want) { if (!BUILD[kind]) continue; if (kind === 'wall' ? P.wall >= 3 : P.b[kind]) continue; if (this.buildWhy(p, kind)) continue; out.push([p, kind]); break; }
    }
    return out;
  },
  /* cứu tế thay vua (gọi từ io.disaster khi bật ủy quyền) */
  autoRelief(d) {
    if (!this.uqOn('cuute')) return null; const F = this.S.F[this.S.player];
    const L = actsFor(this, d).filter(a => !a.why && a.cg <= Math.max(0, F.gold - this.reserve() * .5)).sort((a, b) => (b.loy || 0) - (a.loy || 0));
    const a = L[0]; if (!a) { (this.S.gov.rep?.warn || []).push(`Thiên tai ${d.vi} – ngân khố không đủ để cứu tế.`); return null; }
    const r = relief(this, d, a.id); if (r.ok) { this.news(`${this.offName('thuatuong')[0]} thay bệ hạ cứu tế: ${r.msg}`, 'gov'); this.S.gov.relLog = (this.S.gov.relLog || []).concat(`${a.vi} – ${d.vi}`).slice(-4); }
    return r.ok ? r : null;
  },
  /* ---------- bang giao: đặt quan hệ để xem được số liệu nước khác ---------- */
  known(t) {
    const S = this.S, pl = this.officer() ? S.off.lord : S.player; if (t === pl) return true; const F = S.F[pl], T = S.F[t]; if (!F || !T) return false;
    return !!(F.bg?.[t] || F.ally[t] || T.ally?.[pl] || T.vassalOf === pl || F.vassalOf === t || F.trade?.[t] || T.trade?.[pl]);
  },
  bangGiao(t) {
    const S = this.S, pl = S.player, F = S.F[pl], T = S.F[t]; if (!T?.alive || t === 'neu' || t === pl) return { ok: false, msg: 'Không thể.' };
    if (this.known(t)) return { ok: false, msg: 'Đã có bang giao.' }; if (this.atWar(pl, t)) return { ok: false, msg: 'Đang có chiến tranh – giảng hòa trước.' };
    const cost = 60; if (F.gold < cost) return { ok: false, msg: `Cần ${cost} vàng lễ vật cho sứ đoàn.` };
    if (this.rel(pl, t) < -30) return { ok: false, msg: `${this.fac(t).vi} còn thù ghét ta (quan hệ ${this.rel(pl, t)}).` };
    F.gold -= cost; F.bg = F.bg || {}; F.bg[t] = S.turn; T.bg = T.bg || {}; T.bg[pl] = S.turn; this.addRel(pl, t, 6);
    this.news(`Đặt bang giao 邦交 (bāngjiāo · quan hệ ngoại giao) với ${this.fac(t).vi}: hai bên cử sứ thần thường trú.`, 'diplo'); return { ok: true, msg: `Đã đặt bang giao với ${this.fac(t).vi}.` };
  },
  facStats(f) {
    const S = this.S, F = S.F[f], ps = this.provsOf(f), A = S.A.filter(a => a.o === f);
    const troops = A.reduce((t, a) => t + this.troops(a), 0) + ps.reduce((t, p) => t + S.P[p].gar, 0);
    const dev = ps.length ? Math.round(100 * ps.reduce((t, p) => t + this.devOf(p), 0) / ps.length / 3) : 0;
    return { f, provs: ps.length, troops: Math.round(troops), gold: F.gold, inc: F.inc?.[0] ?? null, food: F.food, tech: this.techCount(f), reg: F.reg, dev, pres: Math.round(F.pres), gens: this.gensOf(f).length,
      lvl: ps.reduce((t, p) => t + S.P[p].lvl, 0), wars: Object.keys(F.war).filter(x => S.F[x]?.alive).length };
  }
};
export function install(Game, deps = {}) { BUILD = deps.BUILD || BUILD; Object.assign(Game.prototype, M); }
