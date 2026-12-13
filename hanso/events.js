/* Hán Sở tranh hùng · sự kiện lịch sử có lựa chọn (người chơi đổi được lịch sử) + sự kiện riêng của 3 gia thế.
   Mỗi sự kiện: when(g) điều kiện, actor (phe quyết định), show(g) có hiện cho người chơi xem không,
   tiêu đề chữ Hán (zh/py/mean), cy = thành ngữ, text, choices [{t, d, act}], aiPick (lựa chọn của máy). */
import { FAMILIES } from './data.js';

const alive = (g, f) => !!g.S.F[f]?.alive;
const has = (g, gid, f) => { const s = g.S.Gn[gid]; return !!s && !s.gone && !s.cap && s.f === f; };
const P = (g, id) => g.W.idx[id];
const addArmy = (g, f, p, t, gen) => { const a = { id: g.S.nextA++, o: f, p, gen: gen || null, t: { bo: 0, ky: 0, no: 0, ...t }, mor: 85, mv: 0, path: [], buff: {} }; g.S.A.push(a); return a; };
const activate = (g, gid, f, at, role = 'gen') => { const s = g.S.Gn[gid]; s.gone = false; s.f = f; s.at = at; s.cap = null; s.role = role; s.wound = 0; };
const card = (g, f, c) => { const F = g.S.F[f]; if (F && F.cards.length < 5) F.cards.push(c); };
const famEvOk = (g, fams, minT) => fams.includes(g.famOf(g.S.player)) && g.S.turn >= minT && g.S.turn - (g.S.ev.flags.famT || 0) >= 5 && g.rnd() < .3;
const famFired = g => { g.S.ev.flags.famT = g.S.turn; };
const OK = [{ t: 'Đã rõ', act: () => {} }];

function dienVinh(g, war) {
  const S = g.S, cap = g.capital('te');
  S.F.te.ruler = 'dienvinh'; activate(g, 'dienvinh', 'te', cap, 'ruler');
  const a0 = g.armyOfGen('diendo'); if (a0) a0.gen = 'dienvinh';
  if (alive(g, 'so')) { activate(g, 'diendo', 'so', g.capital('so')); S.Gn.diendo.loyal = 70; } else S.Gn.diendo.gone = true;
  activate(g, 'dienhoanh', 'te', cap); addArmy(g, 'te', cap, { bo: 3, ky: 1, no: 1 }, 'dienhoanh');
  for (const f of ['gd', 'tb']) {
    if (!alive(g, f) || f === S.player) continue;
    for (const p of g.provsOf(f)) { S.P[p].o = 'te'; S.P[p].loy = 55; }
    for (const a of g.armiesOf(f)) { a.o = 'te'; for (const k of ['bo', 'ky', 'no']) a.t[k] = +(a.t[k] * .55).toFixed(1); if (a.gen) { S.Gn[a.gen].gone = true; a.gen = null; } }
    for (const k in S.Gn) if (S.Gn[k].f === f) S.Gn[k].gone = true;
    S.F[f].alive = false; for (const k in S.F) { delete S.F[k].war[f]; delete S.F[k].ally[f]; }
  }
  S.F.te.gold += 120; for (const a of g.armiesOf('te')) a.buff.rest = S.turn + 1;
  if (alive(g, 'tdu')) { S.F.te.ally.tdu = S.F.tdu.ally.te = true; }
  if (war && alive(g, 'so')) g.declare('te', 'so', 'đòi lại đất Tề');
  g.news('Điền Vinh tự lập làm Tề vương, gồm cả Giao Đông và Tế Bắc.', 'war', cap);
  g.io.anim.refresh?.();
}
function hanGo(g) {
  const S = g.S, cap = g.capital('han');
  for (const [a, b] of [['ung', 'tac'], ['ung', 'dich'], ['tac', 'dich']]) if (alive(g, a) && alive(g, b)) { S.F[a].ally[b] = S.F[b].ally[a] = true; }
  g.declare('han', 'ung', 'ám độ Trần Thương');
  const gen = has(g, 'hantin', 'han') && !g.armyOfGen('hantin') ? 'hantin' : null;
  const a = addArmy(g, 'han', cap, { bo: 5, ky: 1, no: 2 }, gen); a.buff.amdo = 1;
  for (const x of g.armiesOf('han')) if (x.p === cap) x.buff.amdo = 1;
}
function cgDefect(g) { const S = g.S; S.F.cg.ally.han = S.F.han.ally.cg = true; g.declare('cg', 'so', 'theo lời Tùy Hà'); }

export const EVENTS = [
  { id: 'intro', when: g => g.S.turn === 1, actor: 'player', title: 'Phân phong thiên hạ', zh: '分封天下', py: 'fēnfēng tiānxià', mean: 'chia đất phong vương',
    cy: g => g.S.player === 'so' ? 'ycam' : g.S.player === 'han' ? 'daoto' : 'thucsu',
    text: g => {
      const S = g.S, me = g.fac(S.player);
      if (S.player === 'so') return 'Tháng 4 năm 206 TCN. Nhà Tần đã mất. Sau Hồng Môn yến, Bá Vương Hạng Vũ chia thiên hạ cho 18 chư hầu rồi về đóng đô ở Bành Thành – "áo gấm về làng". Nhưng lòng người chưa phục: Điền Vinh ở Tề không được phong vương, Trần Dư chỉ được ba huyện, còn Lưu Bang bị đẩy vào Hán Trung hiểm trở. Hãy giữ ngôi bá chủ – và thống nhất thiên hạ.';
      if (S.player === 'han') return 'Tháng 4 năm 206 TCN. Bạn vào Hàm Dương trước nhưng phải nhường Bá Vương, bị phong làm Hán vương ở Hán Trung; sạn đạo sau lưng đã đốt. Ba tướng Tần cũ chặn cửa Quan Trung. Hãy tìm đường ra, chiêu hiền đãi sĩ và tranh thiên hạ với Hạng Vũ.';
      if (S.off) { const fm = FAMILIES[S.off.fam], L = g.fac(S.off.lord); return `Tháng 4 năm 206 TCN. ${S.custom.name}, con nhà ${fm.vi.toLowerCase()}, đến ${g.prov(S.F[S.off.lord].cap).vi} xin theo phò ${L.title} ${g.gd(S.F[S.off.lord].ruler).vi}. Bạn khởi đầu là ${S.custom.fac.title} ${S.custom.fac.tZh} (${S.custom.fac.tPy}), cầm một toán bộ khúc nhỏ. Hãy làm theo quân lệnh, lập công đánh thành, dâng sáng kiến – công trạng đủ thì thăng quan, cao nhất được phong vương, có nước riêng.`; }
      if (S.custom) { const fm = FAMILIES[S.custom.fam]; return `Tháng 4 năm 206 TCN. ${S.custom.name}, con nhà ${fm.vi.toLowerCase()}, dấy nghĩa ở ${g.prov(g.capital('ta')).vi}. Mười tám chư hầu đang chia nhau thiên hạ dưới quyền Bá Vương Hạng Vũ. Sở trường của nhà bạn: ${fm.uniq} Hãy dùng nó gây dựng cơ đồ.`; }
      return `Tháng 4 năm 206 TCN. Bạn là ${g.gd(S.F[S.player].ruler).vi}, ${me.title}. Mười tám chư hầu chia nhau thiên hạ dưới quyền Tây Sở Bá Vương. Giữ nước, mở đất, kết minh – thiên hạ thuộc về người biết nắm thời.`;
    }, choices: () => [{ t: 'Lên đường', act: () => {} }] },

  { id: 'hantin', when: g => g.S.turn >= 2 && alive(g, 'so') && g.S.Gn.hantin.gone && g.S.Gn.hantin.f === 'so' && !g.S.ev.flags.hantinLeave, actor: 'so',
    title: 'Chấp kích lang trung Hàn Tín', zh: '韩信献策', py: 'Hán Xìn xiàn cè', mean: 'Hàn Tín dâng kế', cy: 'quocsi',
    text: () => 'Trong hàng lính cầm kích hầu trướng có một người tên Hàn Tín, nhiều lần dâng kế mà chưa được dùng. Người ta cười ông từng chịu nhục chui háng kẻ hàng thịt. Có người tiến cử: "Hàn Tín là kỳ tài cầm quân, không dùng ắt sẽ bỏ đi."',
    choices: () => [
      { t: 'Phong Hàn Tín làm Đại tướng', d: 'Có danh tướng bậc nhất (Thống 100) và mưu kế Đa đa ích thiện. Long Thư bất phục (lòng trung −12).', act: g => { activate(g, 'hantin', 'so', g.capital('so')); g.S.Gn.hantin.loyal = 82; g.S.Gn.longthu.loyal -= 12; card(g, 'so', 'dada'); g.news('Hàn Tín được phong Đại tướng của Tây Sở! Ông đang ở kinh đô, hãy giao quân cho ông.', 'gen', g.capital('so')); } },
      { t: 'Để hắn làm lang trung', d: 'Giữ như cũ. Lịch sử: Hàn Tín bỏ Sở sang Hán.', act: g => { g.S.ev.flags.hantinLeave = g.S.turn + 2; } }
    ], aiPick: () => 1 },
  { id: 'hantin2', when: g => g.S.ev.flags.hantinLeave && g.S.turn >= g.S.ev.flags.hantinLeave && alive(g, 'han') && g.S.Gn.hantin.gone, actor: 'han', show: () => true,
    title: 'Dưới trăng đuổi Hàn Tín', zh: '萧何月下追韩信', py: 'Xiāo Hé yuè xià zhuī Hán Xìn', mean: 'Tiêu Hà đuổi theo Hàn Tín dưới trăng', cy: 'tieuha',
    text: () => 'Hàn Tín bỏ Sở sang Hán, ở Hán vẫn chưa được dùng nên lại bỏ đi. Thừa tướng Tiêu Hà không kịp báo, một mình phi ngựa dưới trăng đuổi theo, rồi khuyên Hán vương lập đàn bái Hàn Tín làm Đại tướng.',
    choices: () => [
      { t: 'Lập đàn bái tướng', d: 'Hàn Tín thành Đại tướng của Hán, cầm một đạo quân mới.', act: g => { const c = g.capital('han'); activate(g, 'hantin', 'han', c); g.S.Gn.hantin.loyal = 90; addArmy(g, 'han', c, { bo: 5, ky: 2, no: 3 }, 'hantin'); g.news('Hán vương lập đàn bái Hàn Tín làm Đại tướng.', 'gen', c); } },
      { t: 'Không dùng', d: 'Hàn Tín lưu lạc giang hồ.', act: () => {} }
    ], aiPick: () => 0 },

  { id: 'hanthanh', when: g => g.S.turn >= 3 && alive(g, 'so') && alive(g, 'hann') && g.S.F.hann.ruler === 'hanthanh' && g.S.player !== 'hann', actor: 'so',
    title: 'Số phận Hàn vương', zh: '韩王成', py: 'Hán wáng Chéng', mean: 'Hàn vương Hàn Thành',
    text: () => 'Hàn vương Hàn Thành không được về nước mà bị giữ trong doanh Sở, vì mưu sĩ của ông là Trương Lương đã giúp Lưu Bang vào Hán Trung. Các tướng khuyên Bá Vương trừ hậu hoạ.',
    choices: () => [
      { t: 'Giáng làm hầu, lập Trịnh Xương làm Hàn vương', d: 'Nước Hàn thành chư hầu của Sở. Trương Lương bỏ sang Hán. Danh vọng −4.', act: g => {
        const S = g.S, c = g.capital('hann'); S.F.hann.ruler = 'trinhxuong'; activate(g, 'trinhxuong', 'hann', c, 'ruler'); S.Gn.hanthanh.gone = true;
        const a = g.armyOfGen('hanthanh'); if (a) a.gen = 'trinhxuong'; S.F.hann.vassalOf = 'so'; g.addRel('so', 'hann', 40); g.pres('so', -4);
        if (alive(g, 'han')) { activate(g, 'truongluong', 'han', g.capital('han'), 'adv'); S.Gn.truongluong.loyal = 95; g.news('Trương Lương bỏ Hàn, về phò Hán vương.', 'gen'); } else S.Gn.truongluong.gone = true;
        g.news('Nước Hàn thành chư hầu của Tây Sở, Trịnh Xương làm Hàn vương.', 'diplo', c); } },
      { t: 'Thả Hàn Thành về nước', d: 'Hàn biết ơn (quan hệ +30). Trương Lương ở lại phò Hàn. Danh vọng +4.', act: g => { g.addRel('so', 'hann', 30); g.pres('so', 4); } }
    ], aiPick: () => 0 },

  { id: 'dienvinh', when: g => g.S.turn >= 3 && alive(g, 'te') && g.S.F.te.ruler === 'diendo' && !['gd', 'tb'].includes(g.S.player), actor: g => g.S.player === 'te' ? 'te' : 'so', show: () => true,
    title: 'Điền Vinh dấy binh ở Tề', zh: '田荣反齐', py: 'Tián Róng fǎn Qí', mean: 'Điền Vinh làm phản ở Tề', cy: 'tienphat',
    text: () => 'Điền Vinh – tông thất họ Điền – không được phong vương, liền dấy binh đánh đuổi Tề vương Điền Đô, rồi gồm luôn Giao Đông và Tế Bắc, thống nhất ba nước Tề. Điền Đô chạy sang Sở cầu cứu.',
    choices: g => g.S.player === 'te' ? [
      { t: 'Theo Điền Vinh, thống nhất ba Tề', d: 'Điền Vinh lên làm vua, Tề gồm luôn Giao Đông, Tế Bắc và tuyên chiến với Sở.', act: g => { dienVinh(g, true); if (g.S.hero.gid === 'diendo') g.S.hero.gid = 'dienvinh'; } },
      { t: 'Giữ ngôi Điền Đô, dẹp Điền Vinh', d: 'Không có loạn, nhưng Tề vẫn nhỏ yếu.', act: () => {} }
    ] : g.S.player === 'so' ? [
      { t: 'Thân chinh dẹp loạn', d: 'Tề tuyên chiến. Đạo quân của Bá Vương sĩ khí đầy, có thêm mưu kế Phá phủ trầm chu.', act: g => { dienVinh(g, true); const a = g.armyOfGen('hangvu'); if (a) a.mor = 100; card(g, 'so', 'phaphu'); } },
      { t: 'Sai sứ chiêu an (300 vàng)', d: '45% Tề chịu hòa hoãn; nếu không, chiến tranh vẫn nổ ra.', act: g => { const F = g.S.F.so; let ok = false; if (F.gold >= 300) { F.gold -= 300; ok = g.rnd() < .45; } dienVinh(g, !ok); if (ok) { g.S.F.so.truce.te = g.S.F.te.truce.so = g.S.turn + 6; g.addRel('so', 'te', 25); g.news('Điền Vinh nhận lễ, tạm hòa hoãn với Sở.', 'diplo'); } } }
    ] : [{ t: 'Đã rõ', act: g => dienVinh(g, true) }], aiPick: () => 0 },

  { id: 'banhviet', when: g => g.S.turn >= 4 && alive(g, 'te') && g.S.ev.fired.dienvinh && g.S.Gn.banhviet.gone && !g.S.ev.flags.bvDone, actor: 'te', show: g => g.S.player === 'so' || g.atWar('te', g.S.player),
    title: 'Bành Việt dấy binh ở đất Lương', zh: '彭越起兵', py: 'Péng Yuè qǐ bīng', mean: 'Bành Việt khởi binh',
    text: () => 'Bành Việt – thủ lĩnh hơn vạn người ở đầm Cự Dã – nhận ấn tướng quân của Điền Vinh, đánh phá đất Lương phía tây Sở, chuyên cắt đường lương.',
    choices: () => [{ t: 'Đã rõ', act: g => {
      g.S.ev.flags.bvDone = 1; activate(g, 'banhviet', 'te', g.capital('te')); const dd = P(g, 'dinhdao');
      if (g.atWar('te', g.S.P[dd].o) && g.S.P[dd].o !== 'te') { addArmy(g, 'te', dd, { bo: 5, ky: 2, no: 1 }, 'banhviet'); g.S.P[dd].siege = { f: 'te', t: 0 }; g.news('Bành Việt vây Định Đào!', 'siege', dd); }
      else addArmy(g, 'te', g.capital('te'), { bo: 5, ky: 2, no: 1 }, 'banhviet');
    } }], aiPick: () => 0 },

  { id: 'trandu', when: g => g.S.turn >= 4 && alive(g, 'tdu') && alive(g, 'ts') && !g.atWar('tdu', 'ts') && g.S.player !== 'tdu', actor: 'tdu', show: g => g.S.player === 'ts',
    title: 'Trần Dư đánh Trương Nhĩ', zh: '陈馀击张耳', py: 'Chén Yú jī Zhāng Ěr', mean: 'Trần Dư đánh Trương Nhĩ',
    text: () => 'Trần Dư mượn quân Tề, đánh úp Thường Sơn vương Trương Nhĩ – người bạn sinh tử năm xưa nay thành kẻ thù.',
    choices: () => [{ t: 'Đã rõ', act: g => { g.declare('tdu', 'ts', 'thù cũ'); addArmy(g, 'tdu', P(g, 'nambi'), { bo: 5, ky: 2, no: 1 }); if (alive(g, 'te')) { g.S.F.te.ally.tdu = g.S.F.tdu.ally.te = true; } } }], aiPick: () => 0 },

  { id: 'amdo', when: g => g.S.turn >= 5 && alive(g, 'han') && alive(g, 'ung') && !g.atWar('han', 'ung') && !g.S.F.han.vassalOf, actor: g => g.S.player === 'han' ? 'han' : 'so', show: () => true,
    title: 'Ám độ Trần Thương', zh: '明修栈道，暗度陈仓', py: 'míng xiū zhàndào, àn dù Chéncāng', mean: 'ngoài mặt sửa sạn đạo, ngầm vượt Trần Thương', cy: 'amdo',
    text: g => 'Tháng 8, quân Hán ngầm theo lối Trần Thương đánh ra Quan Trung, tấn công Ung vương Chương Hàm. ' + (has(g, 'hantin', 'han') ? 'Đại tướng Hàn Tín cầm quân.' : 'Hán vương thân chinh.'),
    choices: g => g.S.player === 'han' ? [
      { t: 'Ám độ Trần Thương!', d: 'Tuyên chiến với Ung. Thêm 8.000 quân, các đạo quân ở kinh đô được Ám độ Trần Thương.', act: hanGo },
      { t: 'Chưa vội', d: 'Ở lại Hán Trung tích lực.', act: () => {} }
    ] : g.S.player === 'so' ? [
      { t: 'Liên minh Tam Tần chống Hán', d: 'Kết đồng minh với Ung, Tắc, Địch và tuyên chiến với Hán.', act: g => { hanGo(g); for (const f of ['ung', 'tac', 'dich']) if (alive(g, f)) { g.S.F.so.ally[f] = g.S.F[f].ally.so = true; } g.declare('so', 'han', 'cứu Tam Tần'); } },
      { t: 'Ngồi núi xem hổ đánh nhau', d: '坐山观虎斗 (zuò shān guān hǔ dòu · ngồi trên núi xem hổ đấu): để Hán và Tam Tần tự hao mòn.', act: hanGo }
    ] : [{ t: 'Đã rõ', act: hanGo }], aiPick: () => 0 },

  { id: 'ptwarn', when: g => g.S.turn >= 7 && alive(g, 'so') && alive(g, 'han') && has(g, 'phamtang', 'so') && g.provsOf('han').length >= 7 && !g.atWar('so', 'han'), actor: 'so',
    title: 'Á phụ can gián', zh: '亚父进谏', py: 'yàfù jìn jiàn', mean: 'Á phụ khuyên can', cy: 'daoto',
    text: () => 'Phạm Tăng tâu: "Kẻ tranh thiên hạ với Bá Vương ắt là Lưu Bang. Ở Hồng Môn đã để hắn thoát, nay hắn chiếm Quan Trung, thế ngày một lớn. Phải diệt ngay khi còn kịp."',
    choices: () => [
      { t: 'Nghe Á phụ: dồn sức đánh Hán', d: 'Tuyên chiến với Hán, thêm mưu kế Vận trù duy ác.', act: g => { g.declare('so', 'han', 'nghe lời Á phụ'); card(g, 'so', 'vantru'); } },
      { t: 'Lưu Bang không đáng lo', d: 'Giữ hòa với Hán. Phạm Tăng buồn lòng (lòng trung −10).', act: g => { g.S.Gn.phamtang.loyal -= 10; } }
    ], aiPick: g => g.provsOf('han').length >= 8 ? 0 : 1 },

  { id: 'tbwarn', when: g => g.S.turn >= 8 && has(g, 'tranbinh', 'so') && g.S.Gn.tranbinh.loyal < 60, actor: 'so',
    title: 'Trần Bình lo sợ', zh: '陈平', py: 'Chén Píng', mean: 'Trần Bình',
    text: () => 'Trần Bình vừa đi đánh trở về, nghe có người gièm pha, sợ bị trách tội. Ông gói ấn và vàng được ban, có ý bỏ đi.',
    choices: () => [
      { t: 'Ban thưởng 150 vàng, thăng chức', d: 'Lòng trung +35, giữ được mưu sĩ giỏi kỳ kế.', act: g => { const F = g.S.F.so; if (F.gold >= 150) { F.gold -= 150; g.S.Gn.tranbinh.loyal += 35; } else g.S.Gn.tranbinh.loyal += 10; } },
      { t: 'Mặc kệ', d: 'Lịch sử: Trần Bình bỏ Sở theo Hán.', act: g => { g.S.ev.flags.tbLeave = g.S.turn + 2; } }
    ], aiPick: () => 1 },
  { id: 'tbleave', when: g => g.S.ev.flags.tbLeave && g.S.turn >= g.S.ev.flags.tbLeave && has(g, 'tranbinh', 'so') && g.S.Gn.tranbinh.loyal < 70 && alive(g, 'han'), actor: 'han', show: g => ['so', 'han'].includes(g.S.player),
    title: 'Trần Bình bỏ Sở theo Hán', zh: '陈平归汉', py: 'Chén Píng guī Hàn', mean: 'Trần Bình về với Hán',
    text: () => 'Trần Bình gửi lại ấn và vàng, một mình vượt sông sang Hán. Hán vương gặp ông, rất vui, phong làm đô úy.',
    choices: () => [{ t: 'Đã rõ', act: g => { activate(g, 'tranbinh', 'han', g.capital('han'), 'adv'); g.S.Gn.tranbinh.loyal = 85; } }], aiPick: () => 0 },

  { id: 'ngulo', when: g => g.S.turn >= 12 && alive(g, 'han') && alive(g, 'so') && g.provsOf('han').length >= 6 && g.rel('han', 'so') < 25 && !g.S.F.han.vassalOf && g.S.player !== 'han', actor: 'so', show: () => true,
    title: 'Liên quân năm nước đánh Sở', zh: '五路诸侯伐楚', py: 'wǔ lù zhūhóu fá Chǔ', mean: 'chư hầu năm đường đánh Sở',
    text: g => { const m = coalition(g, true); return `Hán vương cùng ${m.length ? m.map(f => g.fac(f).vi).join(', ') : 'các chư hầu'} kéo đại quân đánh thẳng về Bành Thành, nhân lúc quân Sở còn mải đánh nơi khác.`; },
    choices: g => g.S.player === 'so' ? [
      { t: 'Tinh kỵ thần tốc về cứu Bành Thành', d: 'Đạo quân của Bá Vương: tháng này đi thêm 2 bước, sức đánh ×1,4 trong 3 tháng (trận Bành Thành).', act: g => { coalition(g); const a = g.armyOfGen('hangvu'); if (a) { a.mor = 100; a.buff.dash = 2; a.buff.banh = g.S.turn + 3; } } },
      { t: 'Cố thủ Bành Thành', d: 'Tường Bành Thành cao thêm, quân giữ thành +8.000.', act: g => { coalition(g); const p = P(g, 'banhthanh'), Q = g.S.P[p]; if (Q.o === 'so') { if (Q.wall < 3) Q.wall++; Q.gar += 8; } } }
    ] : [{ t: 'Đã rõ', act: g => coalition(g) }], aiPick: () => 0 },

  { id: 'lygianpt', when: g => g.S.turn >= 16 && has(g, 'tranbinh', 'han') && has(g, 'phamtang', 'so') && g.atWar('so', 'han'), actor: 'so',
    title: 'Kế ly gián của Trần Bình', zh: '陈平离间计', py: 'Chén Píng líjiàn jì', mean: 'kế ly gián của Trần Bình', cy: 'lygian',
    text: () => 'Sứ Sở đến doanh Hán. Trần Bình bày cỗ lớn, thấy sứ thì giả vờ ngạc nhiên: "Tưởng là sứ của Á phụ, hoá ra là sứ của Hạng vương!" rồi dọn cỗ xoàng. Sứ về kể lại; trong quân đồn Phạm Tăng ngầm thông với Hán.',
    choices: () => [
      { t: 'Tin Á phụ', d: 'Giữ Phạm Tăng. Lời đồn khiến danh vọng −3.', act: g => g.pres('so', -3) },
      { t: 'Nghi ngờ, tước binh quyền Phạm Tăng', d: 'Lịch sử: Phạm Tăng giận bỏ về, mất trên đường.', act: g => { g.S.Gn.phamtang.gone = true; g.news('Phạm Tăng bỏ về Bành Thành, mất trên đường đi.', 'gen'); } }
    ], aiPick: () => 1 },

  { id: 'anhbo', when: g => g.S.turn >= 13 && alive(g, 'cg') && alive(g, 'han') && alive(g, 'so') && g.S.F.cg.vassalOf !== 'so' && !g.atWar('cg', 'so') && g.rel('so', 'cg') < 70 && !['cg', 'han'].includes(g.S.player), actor: 'so',
    title: 'Tùy Hà thuyết phục Anh Bố', zh: '随何说英布', py: 'Suí Hé shuì Yīng Bù', mean: 'Tùy Hà thuyết phục Anh Bố',
    text: () => 'Anh Bố nhiều lần cáo bệnh, không theo Bá Vương đi đánh. Nay sứ Hán là Tùy Hà đến đất Lục, khuyên Anh Bố bỏ Sở theo Hán.',
    choices: () => [
      { t: 'Ban 250 vàng, phong thêm đất cho Anh Bố', d: 'Quan hệ với Cửu Giang +35.', act: g => { const F = g.S.F.so; if (F.gold >= 250) { F.gold -= 250; g.addRel('so', 'cg', 35); } else { g.addRel('so', 'cg', 10); if (g.rnd() < .4) cgDefect(g); } } },
      { t: 'Sai sứ trách tội Anh Bố', d: 'Quan hệ −30. Cửu Giang rất dễ theo Hán.', act: g => { g.addRel('so', 'cg', -30); if (g.rnd() < .7) cgDefect(g); } }
    ], aiPick: g => g.rel('so', 'cg') >= 45 ? 0 : 1 },

  { id: 'honggou', when: g => g.S.turn >= 22 && alive(g, 'so') && alive(g, 'han') && g.atWar('so', 'han') && g.S.turn - g.S.F.so.war.han >= 10 && g.provsOf('so').length >= 5 && g.provsOf('han').length >= 5,
    actor: g => g.S.player === 'han' ? 'han' : 'so', show: () => true, title: 'Hồng Câu nghị hòa', zh: '鸿沟议和', py: 'Hónggōu yì hé', mean: 'bàn hòa ở kênh Hồng Câu', cy: 'sohe',
    text: () => 'Hán và Sở giằng co đã lâu, quân mỏi lương cạn. Sứ giả đề nghị lấy kênh Hồng Câu làm ranh giới: phía tây thuộc Hán, phía đông thuộc Sở.',
    choices: g => { const me = g.S.player === 'han' ? 'han' : 'so'; return [
      { t: 'Giảng hòa, lấy Hồng Câu làm ranh giới', d: 'Hưu chiến 8 tháng, danh vọng +5.', act: g => { g.makePeace('so', 'han'); g.pres(me, 5); } },
      { t: 'Đánh tới cùng', d: 'Mọi đạo quân +10 sĩ khí.', act: g => { for (const a of g.armiesOf(me)) a.mor = Math.min(100, a.mor + 10); } }]; },
    aiPick: g => g.power('so') < g.power('han') ? 0 : 1 },

  { id: 'caiha', when: g => g.S.turn >= 8 && alive(g, 'so') && g.provsOf('so').length <= 4 && !!g.armyOfGen('hangvu') && g.atWar('so', 'han'), actor: 'so', show: g => g.S.player === 'han',
    title: 'Cai Hạ', zh: '垓下', py: 'Gāixià', mean: 'đất Cai Hạ', cy: 'tudien',
    text: () => 'Quân Sở bị vây, quân ít lương cạn. Đêm khuya bốn mặt vang tiếng hát Sở. Bá Vương uống rượu trong trướng, bên cạnh là Ngu Cơ và ngựa Ô Truy.',
    choices: () => [
      { t: 'Phá vây về Giang Đông', d: 'Đạo quân của Bá Vương sĩ khí đầy, rút về thành lớn nhất còn giữ.', act: g => { const a = g.armyOfGen('hangvu'); if (a) { a.mor = 100; const c = g.capital('so'); if (c >= 0) a.p = c; } } },
      { t: 'Bá Vương biệt Cơ – quyết chiến', d: '霸王别姬 (Bàwáng bié Jī · Bá Vương từ biệt Ngu Cơ): sức đánh ×1,5 trong 4 tháng.', act: g => { const a = g.armyOfGen('hangvu'); if (a) { a.mor = 100; a.buff.bietco = g.S.turn + 4; } g.seen('biecco'); } }
    ], aiPick: () => 0 },

  { id: 'mocdon', when: g => g.S.turn >= 9 && alive(g, 'hungno') && !alive(g, 'donghu') && g.rnd() < .07, actor: 'none', show: () => true,
    title: 'Hung Nô cướp biên', zh: '匈奴寇边', py: 'Xiōngnú kòu biān', mean: 'Hung Nô cướp phá biên giới',
    text: () => 'Thiền Vu Mặc Đốn đã gồm Đông Hồ. Từng toán kỵ binh Hung Nô vượt Trường Thành cướp người, cướp lúa: các thành giáp biên mất quân giữ thành và lòng dân.',
    choices: () => [{ t: 'Đã rõ', act: g => { for (const id of ['vantrung', 'nhanmon', 'thuongquan', 'dai', 'lieutay', 'bacdia']) { const Q = g.S.P[P(g, id)]; if (Q.o === 'hungno') continue; Q.gar *= .7; Q.loy = Math.max(5, Q.loy - 10); } } }], aiPick: () => 0 },

  /* ---------- phần 2: châu Á ---------- */
  { id: 'macdon', when: g => g.S.turn >= 3 && alive(g, 'hungno') && alive(g, 'donghu') && !g.atWar('hungno', 'donghu'), actor: 'hungno', show: g => ['donghu', 'yen', 'dai', 'ld'].includes(g.S.player) || g.S.off?.lord === 'hungno',
    title: 'Mặc Đốn và Đông Hồ', zh: '冒顿单于', py: 'Mòdú Chányú', mean: 'Thiền Vu Mặc Đốn của Hung Nô', cy: 'diabanh',
    text: () => 'Đông Hồ cậy mạnh, sai sứ đòi con ngựa thiên lý của Mặc Đốn – ông cho. Lại đòi một người vợ của Thiền Vu – ông cũng cho. Rồi Đông Hồ đòi dải đất hoang nghìn dặm giữa hai nước. Quần thần bảo đất bỏ hoang, cho cũng được. Mặc Đốn nổi giận: "Đất là gốc của nước, sao lại cho người!"',
    choices: () => [
      { t: 'Đất là gốc của nước – xuất quân', d: 'Đánh úp Đông Hồ khi chúng còn khinh địch: thêm một đạo kỵ binh, quân Đông Hồ mất sĩ khí.', act: g => { addArmy(g, 'hungno', g.capital('hungno'), { ky: 9, bo: 1, no: 2 }); g.declare('hungno', 'donghu', 'đất là gốc của nước'); for (const a of g.armiesOf('donghu')) a.mor = Math.max(20, a.mor - 25); } },
      { t: 'Nhường đất cho yên', d: 'Mất một thành giáp Đông Hồ, danh vọng −10.', act: g => { const p = g.provsOf('hungno').find(q => q !== g.capital('hungno') && g.W.adj[q].some(r => g.S.P[r].o === 'donghu')); if (p != null) g.S.P[p].o = 'donghu'; g.pres('hungno', -10); } }],
    aiPick: () => 0 },
  { id: 'mychau', when: g => g.S.turn >= 8 && alive(g, 'namviet') && alive(g, 'aulac') && has(g, 'trongthuy', 'namviet') && (g.atWar('namviet', 'aulac') || g.S.turn >= 14), actor: 'aulac',
    show: g => ['namviet', 'aulac', 'manviet', 'dongau'].includes(g.S.player) || ['namviet', 'aulac'].includes(g.S.off?.lord), title: 'Mỵ Châu – Trọng Thủy', zh: '媚珠与仲始', py: 'Mèizhū yǔ Zhòngshǐ', mean: 'Mỵ Châu và Trọng Thủy', cy: 'nothan',
    text: () => 'Triệu Đà nhiều lần đánh Âu Lạc mà không thắng nổi nỏ thần của An Dương Vương. Nay ông sai sứ cầu hôn công chúa Mỵ Châu cho con trai là Trọng Thủy, xin hai nước giao hảo. Truyền thuyết kể Trọng Thủy ở rể ở Cổ Loa, dỗ Mỵ Châu cho xem nỏ thần rồi lén thay lẫy nỏ bằng móng rùa giả…',
    choices: () => [
      { t: 'Gả Mỵ Châu, kết thông gia', d: 'Hòa với Nam Việt 12 tháng. Nhưng sau đó nỏ thần có thể mất linh (theo truyền thuyết).', act: g => { if (g.atWar('namviet', 'aulac')) g.makePeace('namviet', 'aulac'); g.S.F.namviet.truce.aulac = g.S.F.aulac.truce.namviet = g.S.turn + 12; g.addRel('namviet', 'aulac', 30); g.S.ev.flags.trongthuy = g.S.turn + 10; } },
      { t: 'Từ chối, giữ nỏ thần', d: 'Nam Việt tuyên chiến, nhưng nỏ thần còn: giữ Cổ Loa vững như bàn thạch.', act: g => { if (!g.atWar('namviet', 'aulac')) { g.S.F.namviet.truce.aulac = 0; g.declare('namviet', 'aulac', 'cầu hôn bị khước từ'); } } }],
    aiPick: () => 0 },
  { id: 'mychau2', when: g => g.S.ev.flags.trongthuy && g.S.turn >= g.S.ev.flags.trongthuy && alive(g, 'namviet') && alive(g, 'aulac'), actor: 'none', show: () => true,
    title: 'Mất lẫy nỏ thần', zh: '神弩失灵', py: 'shénnǔ shīlíng', mean: 'nỏ thần mất linh nghiệm', cy: 'nothan',
    text: () => 'Trọng Thủy lấy được lẫy nỏ rồi về nước. Triệu Đà lập tức kéo quân sang. An Dương Vương cậy có nỏ thần vẫn ung dung đánh cờ – đến khi giặc tới chân thành mới biết nỏ đã mất linh. Truyền thuyết kể Mỵ Châu rắc lông ngỗng dọc đường chạy để chồng tìm theo…',
    choices: () => [{ t: 'Đã rõ', act: g => { g.S.ev.flags.nothanLost = 1; if (!g.atWar('namviet', 'aulac')) { g.S.F.namviet.truce.aulac = 0; g.declare('namviet', 'aulac', 'đã có lẫy nỏ thần'); }
      addArmy(g, 'namviet', g.capital('namviet'), { bo: 6, no: 3, ky: 1 }, has(g, 'trongthuy', 'namviet') && !g.armyOfGen('trongthuy') ? 'trongthuy' : null); } }], aiPick: () => 0 },
  { id: 'veman', when: g => g.S.turn >= 12 && alive(g, 'cotrieutien') && g.S.Gn.veman?.gone && (!alive(g, 'yen') || g.rnd() < .05), actor: 'cotrieutien', show: g => g.S.player === 'cotrieutien',
    title: 'Vệ Mãn sang Triều Tiên', zh: '卫满朝鲜', py: 'Wèi Mǎn Cháoxiǎn', mean: 'Vệ Mãn ở Triều Tiên',
    text: () => 'Đất Yên loạn lạc. Tướng Vệ Mãn búi tóc kiểu người Đông Di, dẫn hơn nghìn người vượt sông Áp Lục xin theo vua Chuẩn của Cổ Triều Tiên.',
    choices: () => [
      { t: 'Thu nhận, giao giữ biên giới phía tây', d: 'Có thêm tướng Vệ Mãn và một đạo quân – nhưng ông ta nhiều tham vọng (lòng trung thấp).', act: g => { const c = g.capital('cotrieutien'); activate(g, 'veman', 'cotrieutien', c); g.S.Gn.veman.loyal = 40; addArmy(g, 'cotrieutien', c, { bo: 3, ky: 1, no: 1 }, 'veman'); if (g.S.player !== 'cotrieutien') g.S.ev.flags.vemanCoup = g.S.turn + 6; } },
      { t: 'Không nhận', act: () => {} }], aiPick: () => 0 },
  { id: 'veman2', when: g => g.S.ev.flags.vemanCoup && g.S.turn >= g.S.ev.flags.vemanCoup && alive(g, 'cotrieutien') && has(g, 'veman', 'cotrieutien'), actor: 'none', show: g => ['yen', 'ld', 'phudu', 'thinquoc'].includes(g.S.player),
    title: 'Vệ Mãn đoạt ngôi', zh: '卫满朝鲜', py: 'Wèi Mǎn Cháoxiǎn', mean: 'Vệ Mãn ở Triều Tiên',
    text: () => 'Vệ Mãn nói dối có quân lớn kéo tới, xin vào kinh "hộ giá", rồi đánh đuổi vua Chuẩn, tự lập làm vua ở thành Vương Hiểm – sử gọi là Vệ Mãn Triều Tiên (năm 194 TCN).',
    choices: () => [{ t: 'Đã rõ', act: g => { g.S.F.cotrieutien.ruler = 'veman'; g.S.Gn.veman.role = 'ruler'; g.S.Gn.veman.loyal = 100; if (has(g, 'cochuan', 'cotrieutien')) { const a = g.armyOfGen('cochuan'); if (a) a.gen = 'veman'; g.S.Gn.cochuan.gone = true; } } }], aiPick: () => 0 },
  { id: 'dalang', when: g => g.S.turn >= 6 && alive(g, 'dalang') && g.S.player !== 'dalang' && g.provsOf(g.S.player).some(p => g.W.adj[p].some(q => g.S.P[q].o === 'dalang')), actor: 'player',
    title: 'Sứ giả Dạ Lang', zh: '夜郎自大', py: 'Yèláng zì dà', mean: 'Dạ Lang tự cho mình là lớn', cy: 'dalang',
    text: g => `Sứ giả của bạn tới nước Dạ Lang. Dạ Lang hầu hỏi: "${g.fac(g.S.player).vi} với nước ta, bên nào lớn hơn?" – trong khi Dạ Lang chỉ rộng bằng một quận. Năm 122 TCN, sứ giả nhà Hán cũng nghe đúng câu ấy, thành ra câu thành ngữ.`,
    choices: () => [{ t: 'Cười xòa, tặng lụa (50 vàng)', d: 'Quan hệ với Dạ Lang +30.', act: g => { const F = g.S.F[g.S.player]; F.gold = Math.max(0, F.gold - 50); g.addRel(g.S.player, 'dalang', 30); } },
      { t: 'Phô trương binh uy', d: 'Dạ Lang hoảng sợ: quan hệ +10, dễ chịu thần phục hơn.', act: g => { g.addRel(g.S.player, 'dalang', 10); g.S.ev.flags.dalangAwe = 1; } }] },
  { id: 'tuphuc', when: g => g.S.turn >= 5 && !g.officer() && g.provsOf(g.S.player).some(p => ['langnha', 'donglai', 'tucmac', 'dam', 'coike', 'ngo'].includes(g.prov(p).id)) && g.rnd() < .12, actor: 'player',
    title: 'Từ Phúc vượt biển', zh: '徐福东渡', py: 'Xú Fú dōng dù', mean: 'Từ Phúc vượt biển sang phía đông', cy: 'tuphuc',
    text: () => 'Phương sĩ Từ Phúc – người từng được Tần Thủy Hoàng cho mấy nghìn đồng nam đồng nữ ra biển tìm thuốc trường sinh – xin thêm thuyền để lại vượt biển sang phía đông. Truyền thuyết Nhật Bản kể ông đã tới đó và ở lại.',
    choices: () => [{ t: 'Cấp thuyền (150 vàng)', d: '+40 điểm sáng kiến; quan hệ với các nước Đông Doanh +20.', act: g => { const F = g.S.F[g.S.player]; if (F.gold >= 150) { F.gold -= 150; F.sk += 40; for (const f of ['nuy', 'xuatvan', 'daihoa']) if (alive(g, f)) g.addRel(g.S.player, f, 20); } } }, { t: 'Thôi', act: () => {} }] },
  { id: 'sichou', when: g => !g.officer() && g.provsOf(g.S.player).some(p => g.W.rg[p] === 'tay' || g.prov(p).id === 'donhoang'), actor: 'player',
    title: 'Con đường tơ lụa', zh: '丝绸之路', py: 'Sīchóu zhī lù', mean: 'đường buôn tơ lụa sang phương Tây', cy: 'sichou',
    text: () => 'Thương nhân Tây Vực dắt lạc đà mang ngọc Vu Điền, ngựa Đại Uyển, nho, cỏ linh lăng tới đổi lấy tơ lụa. Phải tới năm 138 TCN Trương Khiên mới đi sứ mở con đường này – bạn có thể mở nó sớm hơn cả trăm năm.',
    choices: () => [{ t: 'Mở chợ biên, đón thương đoàn', d: 'Mỗi tháng +20 vàng, thêm 22 vàng cho mỗi thành Tây Vực của ta.', act: g => { g.S.ev.flags.silk = g.S.player; } }] },
  { id: 'hoathan', when: g => g.S.turn >= 10 && alive(g, 'hungno') && g.S.player !== 'hungno' && !g.officer() && g.provsOf(g.S.player).some(p => g.W.adj[p].some(q => g.S.P[q].o === 'hungno')) && g.rnd() < (g.atWar(g.S.player, 'hungno') ? .3 : .08), actor: 'player',
    title: 'Vây ở Bạch Đăng', zh: '白登之围', py: 'Báidēng zhī wéi', mean: 'cuộc vây ở núi Bạch Đăng', cy: 'hoathan',
    text: () => 'Kỵ binh Hung Nô tràn qua Trường Thành. Năm 200 TCN chính Lưu Bang bị kỵ binh của Mặc Đốn vây bảy ngày ở núi Bạch Đăng, phải nhờ Trần Bình dùng kế mới thoát; sau đó nhà Hán theo kế "hòa thân": gả công chúa, nộp lụa, rượu, gạo hằng năm.',
    choices: () => [
      { t: 'Hòa thân, nộp lụa (200 vàng)', d: 'Hòa với Hung Nô 24 tháng, quan hệ +40, danh vọng −5.', act: g => { const pl = g.S.player, F = g.S.F[pl]; F.gold = Math.max(0, F.gold - 200); if (g.atWar(pl, 'hungno')) g.makePeace(pl, 'hungno'); F.truce.hungno = g.S.F.hungno.truce[pl] = g.S.turn + 24; g.addRel(pl, 'hungno', 40); g.pres(pl, -5); } },
      { t: 'Quyết chiến với thảo nguyên', d: 'Hung Nô kéo thêm một đạo kỵ binh lớn tới biên giới. Thắng được thì danh vọng lẫy lừng.', act: g => { const pl = g.S.player; if (!g.atWar(pl, 'hungno')) { g.S.F.hungno.truce[pl] = 0; g.declare('hungno', pl, 'cướp biên'); } const b = g.provsOf('hungno').find(q => g.W.adj[q].some(r => g.S.P[r].o === pl)); if (b != null) addArmy(g, 'hungno', b, { ky: 10, bo: 1, no: 2 }); g.pres(pl, 3); } }] },
  { id: 'tudai', when: g => ['zaozhi', 'yinshua', 'zhinan', 'huoyao'].every(t => g.tk(g.S.player, t)), actor: 'player', title: 'Tứ đại phát minh', zh: '四大发明', py: 'sì dà fāmíng', mean: 'bốn phát minh lớn', cy: 'tudai',
    text: () => 'Giấy, in ấn, la bàn, thuốc súng – bốn phát minh lớn của Trung Hoa, mà thật ra phải hơn nghìn năm sau mới có đủ. Bốn phương kinh ngạc trước tài trí của bạn.',
    choices: () => [{ t: 'Truyền khắp bốn phương', d: 'Danh vọng +15.', act: g => g.pres(g.S.player, 15) }] },

  /* ---------- sự kiện riêng của gia thế (chỉ người chơi) ---------- */
  { id: 'nham', when: g => famEvOk(g, ['thuong'], 3), actor: 'player', title: 'Nhà họ Nhâm trữ thóc', zh: '任氏窖粟', py: 'Rènshì jiào sù', mean: 'nhà họ Nhâm đào hầm trữ thóc',
    text: () => 'Khi Tần mất, hào kiệt tranh nhau vàng ngọc, riêng nhà họ Nhâm đất Tuyên Khúc đào hầm trữ thóc. Nay chiến tranh làm giá lương tăng vọt; họ Nhâm mời bạn mua lương giá hữu nghị.',
    choices: () => [{ t: 'Mua 500 lương (150 vàng)', d: 'Lương +500.', act: g => { famFired(g); const F = g.S.F[g.S.player]; if (F.gold >= 150) { F.gold -= 150; F.food += 500; } } }, { t: 'Thôi', act: famFired }] },
  { id: 'kyhoa', when: g => famEvOk(g, ['thuong'], 6), actor: 'player', title: 'Món hàng hiếm', zh: '奇货可居', py: 'qí huò kě jū', mean: 'hàng hiếm nên giữ lại', cy: 'kyhoa',
    text: () => 'Một công tử sa cơ xin bạn giúp vốn để về nước tranh ngôi. Bạn nhớ chuyện Lã Bất Vi năm xưa giúp công tử Dị Nhân...',
    choices: () => [{ t: 'Đầu tư 200 vàng', d: 'Sau 5 tháng có thể thu về gấp bội.', act: g => { famFired(g); const F = g.S.F[g.S.player]; if (F.gold >= 200) { F.gold -= 200; g.S.ev.flags.kyhoa = g.S.turn + 5; } } }, { t: 'Không mạo hiểm', act: famFired }] },
  { id: 'kyhoa2', when: g => g.S.ev.flags.kyhoa && g.S.turn >= g.S.ev.flags.kyhoa, actor: 'player', title: 'Công tử báo ơn', zh: '一本万利', py: 'yì běn wàn lì', mean: 'một vốn vạn lời', cy: 'nhatban',
    text: () => 'Công tử năm xưa đã lên ngôi, gửi lễ tạ ơn rất hậu.', choices: () => [{ t: 'Nhận lễ', d: '+550 vàng, danh vọng +4.', act: g => { g.S.F[g.S.player].gold += 550; g.pres(g.S.player, 4); } }] },
  { id: 'trac', when: g => famEvOk(g, ['thuong'], 4), actor: 'player', title: 'Đoàn buôn sắt đất Thục', zh: '蜀卓氏', py: 'Shǔ Zhuóshì', mean: 'nhà họ Trác đất Thục',
    text: () => 'Nhà họ Trác đất Thục giàu nhờ nghề luyện sắt, cho người mang tới một bộ giáp sắt thượng hạng.',
    choices: () => [{ t: 'Mua giáp sắt (120 vàng)', d: 'Vật phẩm Thiết giáp 铁甲 (tiějiǎ · áo giáp sắt): máu khi đấu tướng +120.', act: g => { famFired(g); const F = g.S.F[g.S.player]; if (F.gold >= 120 && g.giveItem('thieuGiap')) F.gold -= 120; } }, { t: 'Thôi', act: famFired }] },
  { id: 'lehien', when: g => famEvOk(g, ['nho', 'dan'], 3), actor: 'player', title: 'Kẻ sĩ tìm đến', zh: '礼贤下士', py: 'lǐ xián xià shì', mean: 'trọng người hiền, khiêm nhường với kẻ sĩ', cy: 'lehien',
    text: () => 'Một kẻ sĩ áo vải xin yết kiến, nói thiên hạ như ván cờ, chỉ thiếu người biết đi nước.',
    choices: () => [{ t: 'Tiếp đãi trọng hậu (80 vàng)', d: 'Thêm 1 mưu kế, danh vọng +3.', act: g => { famFired(g); const F = g.S.F[g.S.player]; if (F.gold >= 80) { F.gold -= 80; g.drawCard(g.S.player); g.pres(g.S.player, 3); } } }, { t: 'Cáo bận', act: famFired }] },
  { id: 'giangkinh', when: g => famEvOk(g, ['nho'], 5), actor: 'player', title: 'Mở trường giảng sách', zh: '讲学', py: 'jiǎngxué', mean: 'giảng dạy',
    text: () => 'Các nhà Nho xin mở trường dạy Thi, Thư cho con em trong các thành.',
    choices: () => [{ t: 'Cấp 120 vàng', d: 'Dân tâm mọi thành +10, danh vọng +2.', act: g => { famFired(g); const F = g.S.F[g.S.player]; if (F.gold >= 120) { F.gold -= 120; g.provsOf(g.S.player).forEach(p => { g.S.P[p].loy = Math.min(100, g.S.P[p].loy + 10); }); g.pres(g.S.player, 2); } } }, { t: 'Để sau', act: famFired }] },
  { id: 'tothu', when: g => famEvOk(g, ['nho'], 7), actor: 'player', title: 'Ông lão bên cầu', zh: '圯上老人', py: 'yí shàng lǎorén', mean: 'ông lão trên cầu',
    text: () => 'Bạn qua một cây cầu đá, gặp ông lão cố ý đánh rơi giày, bảo nhặt giúp. Bạn kính cẩn nhặt rồi xỏ giày cho ông. Ông cười, trao một cuốn sách lụa – y như chuyện Trương Lương gặp Hoàng Thạch Công năm nào.',
    choices: () => [{ t: 'Nhận sách', d: 'Vật phẩm Tố thư 素书 (Sùshū · sách lụa): Trí +8.', act: g => { famFired(g); g.giveItem('tothu'); } }] },
  { id: 'hiepkhach', when: g => famEvOk(g, ['vo'], 3), actor: 'player', title: 'Hiệp khách thách đấu', zh: '侠客', py: 'xiákè', mean: 'hiệp khách',
    text: () => 'Một kiếm khách đất Triệu đến cổng doanh, xin đấu một trận với chủ tướng để xem có đáng theo phò hay không.',
    choices: () => [
      { t: 'Nhận lời đấu', d: 'Thắng: danh vọng +4, được kiếm báu. Thua: vẫn được kinh nghiệm.', act: async g => { famFired(g); const r = await (g.io.duel ? g.io.duel({ practice: true, foe: 'kiemkhach' }) : { win: g.rnd() < .6 });
        if (r && r.win) { g.pres(g.S.player, 4); g.heroExp(60); const it = g.giveItem('daiA') ? 'Thái A kiếm' : null; g.news(`Kiếm khách tâm phục${it ? ', dâng ' + it : ''}.`, 'hero'); } else g.heroExp(20); } },
      { t: 'Từ chối', act: famFired }] },
  { id: 'luyenbinh', when: g => famEvOk(g, ['vo', 'dan'], 4), actor: 'player', title: 'Thao luyện binh mã', zh: '练兵', py: 'liànbīng', mean: 'luyện quân',
    text: () => 'Các tướng xin mở hội thao luyện, cho quân tập trận giữa mùa.',
    choices: () => [{ t: 'Bỏ 100 vàng thao luyện', d: 'Mọi đạo quân +15 sĩ khí, chủ tướng thêm kinh nghiệm.', act: g => { famFired(g); const F = g.S.F[g.S.player]; if (F.gold >= 100) { F.gold -= 100; for (const a of g.armiesOf(g.S.player)) a.mor = Math.min(100, a.mor + 15); g.heroExp(40); } } }, { t: 'Thôi', act: famFired }] },
  { id: 'nguaquy', when: g => famEvOk(g, ['vo'], 6), actor: 'player', title: 'Lái buôn ngựa Lũng Tây', zh: '陇西马', py: 'Lǒngxī mǎ', mean: 'ngựa đất Lũng Tây',
    text: () => 'Một lái buôn dắt tới mấy con ngựa cao lớn đất Lũng Tây, chạy nhanh như gió.',
    choices: () => [{ t: 'Mua ngựa (150 vàng)', d: 'Vật phẩm Ngựa Lũng Tây: đạo quân của chủ tướng đi thêm 1 bước mỗi tháng.', act: g => { famFired(g); const F = g.S.F[g.S.player]; if (F.gold >= 150 && g.giveItem('lungmax')) F.gold -= 150; } }, { t: 'Thôi', act: famFired }] }
];

function coalition(g, dry) {
  const S = g.S, pl = S.player;
  const m = g.facIds.filter(f => !['so', 'han', 'neu', pl].includes(f) && alive(g, f) && g.rel(f, 'so') < 40 && !g.allied(f, 'so') && S.F[f].vassalOf !== 'so' && !S.F[f].vassalOf)
    .sort((a, b) => g.rel(a, 'so') - g.rel(b, 'so')).slice(0, 4);
  if (dry) return m;
  if (!g.atWar('han', 'so')) g.declare('han', 'so', 'hội chư hầu đánh Sở');
  for (const f of m) { S.F[f].ally.han = S.F.han.ally[f] = true; if (!g.atWar(f, 'so')) g.declare(f, 'so', 'theo Hán đánh Sở'); }
  const bt = P(g, 'banhthanh'); let best = -1, bl = 99;
  for (const p of g.provsOf('han')) { const r = g.path('han', p, bt); if (r && r.length < bl) { bl = r.length; best = p; } }
  if (best < 0) best = g.capital('han');
  if (best >= 0) { const a = addArmy(g, 'han', best, { bo: 9, ky: 3, no: 4 }, has(g, 'luubang', 'han') && !g.armyOfGen('luubang') ? 'luubang' : null); a.mor = 95; }
  return m;
}
