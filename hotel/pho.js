/* =====================================================================
   MỘT THÀNH PHỐ (v13 · 01/01/2027) · game Khách sạn Vịnh Ā Bǎo
   Bảo 01/01: "nó phải trong cùng một cái thành phố đấy, trong cùng cái mô phỏng đấy, chứ không phải riêng lẻ tách ra"; người chơi thử hỏi
   "chỉ xem phim này thôi à". Không bỏ gì đang có, chỉ nối lại:
   · CUA: mỗi trò, mỗi bài học là một toà nhà có biển trong phố 3D. Chạm biển (hay toà nhà) → Ā Bǎo chạy tới → thẻ "ở đây làm gì".
   · VIEC: hết mỗi tập phim, bà nhờ một việc ngoài phố (đều là trò đã có). Làm xong có xu, rồi mới tới tập sau. Không khoá: lúc nào cũng xem tập tiếp được.
   · Nút đỏ #caChip thành thẻ dẫn đường: luôn chỉ đúng MỘT việc nên làm tiếp và đưa tới tận nơi.
   Biển, đường chạy, khung "cả phố": world.js (setCua, diToi, cuaDich, flyTo('pho')). Hiệu sách, bến tàu: w-pho.js. Ghi chú: PHO_NOTES.md
   ===================================================================== */
'use strict';
window.BKPho = {
  /* x, y, z: đỉnh biển (y trống = nóc khách sạn) · dx, dz: chỗ Ā Bǎo đứng · cx, cz, S: máy quay khi tới nơi */
  CUA: [
    { id: 'hotel', ico: '🏨', vi: 'Khách sạn của bà', zh: '酒店', py: 'jiǔdiàn', mau: '#FFD91F', x: 5, z: 6, dx: 6.6, dz: 11.9, cx: 9.5, cz: 13.5, S: 13.5 },
    { id: 'cho', ico: '🏮', vi: 'Chợ đêm', zh: '夜市', py: 'yèshì', mau: '#ff9f7a', x: -35, y: 5.5, z: -3, dx: -31, dz: -9, cx: -29, cz: 2, S: 15 },
    { id: 'vp', ico: '🏢', vi: 'Văn phòng', zh: '办公楼', py: 'bàngōnglóu', mau: '#9fc5ff', x: 40, y: 22, z: 4.5, dx: 40, dz: 11, cx: 41, cz: 9, S: 16 },
    { id: 'sach', ico: '📖', vi: 'Hiệu sách', zh: '书店', py: 'shūdiàn', mau: '#7fe3a8', x: -14, y: 5.4, z: 21, dx: -12, dz: 24, cx: -9, cz: 26, S: 12 },
    { id: 'spa', ico: '♨️', vi: 'Suối nóng', zh: '温泉', py: 'wēnquán', mau: '#ff9fd0', x: 54, y: 9.5, z: 24, dx: 50, dz: 19.6, cx: 59, cz: 29, S: 14 },
    { id: 'ben', ico: '⛵', vi: 'Bến tàu', zh: '码头', py: 'mǎtóu', mau: '#7fe3f0', x: 17, y: 5, z: 33, dx: 17, dz: 29.5, cx: 24, cz: 38, S: 14 },
    { id: 'vui', ico: '🎢', vi: 'Khu vui chơi', zh: '游乐园', py: 'yóulèyuán', mau: '#c9a0ff', x: -38, y: 9, z: -36, dx: -30, dz: -22, cx: -31, cz: -29, S: 21 }
  ],
  /* việc bà nhờ sau tập n: [cửa, lời bà (có giọng nếu có tệp), việc làm] · the: cần thẻ tự học (các tập 7 tới 12 cũng cần) */
  VIEC: {
    1: { cua: 'hotel', loi: 'Cái sảnh nhà mình trống quá. Cháu sắm cho bà cái bàn nhá.', lam: 'sanh' },
    2: { cua: 'hotel', loi: 'Khách đứng đầy cửa rồi kìa. Cháu ra đón hộ bà một người.', lam: 'khach' },
    3: { cua: 'sach', loi: 'Ra hiệu sách học lấy mươi chữ đi cháu. Biết chữ thì đỡ phải hỏi.', lam: 'sach' },
    4: { cua: 'hotel', loi: 'Khuya rồi còn có khách tới. Cháu ra quầy tiếp họ, nói to lên nhá.', lam: 'noi:letan' },
    5: { cua: 'cho', loi: 'Khách hỏi mà nhà hết đồ mất rồi. Cháu chạy ra chợ đêm mua hộ bà.', lam: 'cho' },
    6: { cua: 'spa', loi: 'Cháu chạy cả ngày rồi. Ra suối nóng mà nghỉ một tí.', lam: 'suoi' },
    7: { cua: 'vp', loi: 'Bên nhà máy cần người nói tiếng Trung. Cháu sang giúp người ta nhá.', lam: 'noi:kiemhang', the: 1 },
    8: { cua: 'cho', loi: 'Có bàn khách Trung ngoài chợ, chẳng ai hiểu họ gọi gì. Cháu ra xem.', lam: 'noi:nhahang', the: 1 },
    9: { cua: 'ben', loi: 'Có đoàn khách sắp cập bến. Cháu ra đón họ hộ bà.', lam: 'noi:dondoan', the: 1 },
    10: { cua: 'vp', loi: 'Bà khoẻ rồi. Cháu đi phỏng vấn đi, đừng để người ta chờ.', lam: 'noi:phongvan', the: 1 }
  },
  LOI: { mo: 'Ra đây bà bảo. Cả phố này là của cháu đấy, muốn đi đâu thì đi.', xong: 'Giỏi lắm. Cháu bà đúng là được việc.' }
};
window.taoPho = function (A) {
  const { CUA, VIEC, LOI } = window.BKPho, $ = id => document.getElementById(id), { esc, Snd } = A, theoId = id => CUA.find(c => c.id === id), XU = 20, LAU = 40000;
  const zh = (z, p) => `<span lang="zh-CN">${z}</span> ${p}`, doc = k => { try { return JSON.parse(localStorage.getItem(k) || 'null') || {}; } catch (e) { return {}; } };
  const st = () => { const S = A.S; if (!S.viec || !S.viec.x) { S.viec = { x: {} }; for (let i = 1; i < vuaXem(); i++) S.viec.x[i] = 2; } return S.viec; };
  /** tập xem xong gần nhất (0: chưa xem tập nào) */
  const vuaXem = () => { const x = (A.S.phim || {}).xong || {}; let n = 0; while (x[n + 1]) n++; return n; };
  let dang = '', lam = null, hoan = 0, chao = 0;

  /* ---------- việc bà nhờ: của tập vừa xem; xem tập sau thì việc cũ tự thôi ---------- */
  function viecNay() {
    const n = vuaXem(), v = VIEC[n], t = v && st(); if (!v || t.x[n] || (v.the && !A.hasCard())) return null;
    if (n === 1 && !(t.g && t.g[0] === 1) && SO.sanh()) { t.x[1] = 2; return null; }   // sảnh đã có đồ (người chơi cũ): bà không kêu trống nữa
    if (!t.g || t.g[0] !== n) t.g = [n, so(v)]; return Object.assign({ n }, v);
  }
  /** mốc đếm của từng việc: tăng so với lúc bà nhờ là đã làm */
  const SO = { sanh: () => Object.keys(A.S.furn || {}).length, khach: () => A.S.served || 0, sach: () => Math.floor(Object.keys(doc('bk_tu_v1').w || {}).length / 3), cho: () => (A.S.ev || {}).needs || 0, suoi: () => 0 };
  const so = v => v.lam.startsWith('noi:') ? (doc('bk_noi_v1')[v.lam.slice(4)] || {}).lan || 0 : SO[v.lam]();
  /** gọi sau mỗi việc trong game: xong việc bà nhờ thì thưởng và khen */
  function kiem(ep) {
    const v = viecNay(); if (!v || Phim().mo || !(ep || so(v) > st().g[1])) return false;
    st().x[v.n] = 1; lam = null; A.S.coins += XU; A.S.sat = Math.min(100, A.S.sat + 3); A.save(); A.renderHud(); hoan = Date.now(); A.loiBa('xong'); Snd.coin(4);
    A.toast(`✓ Xong việc bà nhờ · +${XU} 🪙`); ui(); setTimeout(ui, 6200); return true;
  }
  /** vừa đóng một trang con: có kết quả là xong; không có thì ở lại đủ lâu cũng tính (máy không có micro, em nhỏ chưa kịp hết bài) */
  function veTuTrang(got) { const v = viecNay(), dung = lam && v && lam.n === v.n; if (kiem(!!dung && (Date.now() - lam.t > LAU || !!got && (got.rooms > 0 || got.games > 0)))) ra(); else if (dang) moThe(dang); else ui(); }
  /** màn chờ của trang con: đang đi vào đâu */
  function noiCua(page, q) {
    const c = page === 'noi.html' ? { sep730: 'vp', phongvan: 'vp', kiemhang: 'vp', letan: 'hotel', nhahang: 'cho', dondoan: 'ben' }[(q.match(/canh=(\w+)/) || [])[1]] || 'vp' : { 'ca.html': 'hotel', 'tu-dien.html': 'sach', '../lop/': 'vui', '../top/': 'vui' }[page] || 'spa';
    return theoId(c);
  }

  /* ---------- làm một việc tại một cửa ---------- */
  function chay(k) {
    const S = A.S;
    if (k === 'phim') return Phim().tapKe() ? Phim().xem() : Phim().ds();
    if (k === 'ds') return Phim().ds();
    if (k === 'ca') return A.Xiao.ca();
    if (k === 'sanh') { dongThe(); if (!A.hotelOpen()) return A.toast('🔒 Xem xong Tập 1 là sảnh mở cửa'); if (!Object.keys(S.furn).length && S.tut !== 'done') return A.Tut.start('buy', 'inside'); return A.Inside.show(); }
    if (k === 'do') { dongThe(); return A.switchTab('build'); }
    if (k === 'on') { dongThe(); return A.switchTab('review'); }
    if (k === 'khach') { dongThe(); return S.served ? A.openServe() : A.Tut.start('serve', 'answer'); }
    if (k === 'sach') return A.Xiao.tuDien();
    if (k === 'hoc') return A.Xiao.tuDien('hoc');
    if (k === 'cho') { dongThe(); const d = A.NEEDS.filter(n => !n.storm); return A.Ev.need(d[Math.floor(Math.random() * d.length)]); }
    if (k === 'suoi' || k === 'chill') return A.Xiao.show('', '', 'chill.html');
    if (k === 'xiao') return A.Xiao.show('&lv=next');
    if (k === 'arcade') return A.Xiao.show('', '', 'arcade.html');
    if (k === 'vinh') { dongThe(); return A.Scene.flyTo('bay'); }
    if (k === 'lop') return A.Xiao.show('', '', '../lop/');
    if (k === 'top') return A.Xiao.show('', '', '../top/');
    if (k === 'caccanh') return A.Xiao.noi('sep730&chon=1');
    if (k.startsWith('noi:')) return A.Xiao.noi(k.slice(4));
  }
  /** [mã việc, biểu tượng, tên, chú thích, cần thẻ?] */
  function dsViec(id) {
    const S = A.S, P = Phim(), k = P.tapKe(), mo = A.hotelOpen(), tu = Object.keys(doc('bk_tu_v1').w || {}).length, han = A.Learn.dueList().length, diem = m => { const b = (doc('bk_noi_v1')[m] || {}).best; return b ? ` · cao nhất ${b}` : ''; };
    if (id === 'hotel') return [['phim', '🎬', k ? `Phòng 203: xem tập ${k}` : 'Phòng 203: đọc lại bức thư', k ? P.TAP[k - 1].vi : `${P.docDuoc()}/${P.N} dòng thư`], ['ca', '🛎️', 'Trực quầy lễ tân', `${A.caQua()}/12 ca đã qua`], mo ? ['khach', '🙋', 'Đón khách ngoài cửa', `đã đón ${S.served} khách`] : null, mo ? ['sanh', '🛋️', 'Vào sảnh bày đồ', `${Object.keys(S.furn).length} món đã mua`] : null, ['noi:letan', '🎙️', 'Khách tới lúc 22:40, nói thật', `cảnh nói tại quầy${diem('letan')}`]];
    if (id === 'vp') return [['noi:sep730', '📞', 'Sếp Vương gọi lúc 7:30', `nói bằng giọng của bạn${diem('sep730')}`], ['noi:phongvan', '💼', 'Phỏng vấn xin việc', `bằng tiếng Trung${diem('phongvan')}`, 1], ['noi:kiemhang', '📦', 'Kiểm hàng với nhà máy', `báo lỗi, chốt lại số${diem('kiemhang')}`, 1]];
    if (id === 'cho') return [['cho', '🛒', 'Đi chợ mua đồ cho khách', 'nói đúng tên món thì được mua'], ['do', '🪑', 'Sắm đồ cho khách sạn', `bạn có ${S.coins} 🪙`], ['noi:nhahang', '🍜', 'Bàn số 5 gọi món', `cảnh nói ở quán ăn${diem('nhahang')}`, 1]];
    if (id === 'sach') return [['hoc', '✏️', 'Học 10 từ mới', `đã học ${tu} trong 1.000 từ`], ['sach', '🔎', 'Tra từ điển', 'chữ Hán, pinyin hay tiếng Việt'], ['on', '🧠', 'Ôn thẻ từ', han ? `${han} thẻ đến hạn hôm nay` : 'hôm nay chưa có thẻ đến hạn']];
    if (id === 'spa') return [['chill', '🫧', 'Ngâm suối, chạm bong bóng chữ', 'không đồng hồ, không thua'], ['xiao', '💎', 'Ghép 3 ôn từ', zh('消消乐', 'xiāoxiāolè')], ['arcade', '♨️', 'Cả khu trò chơi', 'nhiệm vụ hôm nay, phòng VIP, Đánh Boss']];
    if (id === 'ben') return [['vinh', '🗺️', 'Đi thuyền quanh vịnh', '12 nơi trong chuyện của bà'], ['noi:dondoan', '🚩', 'Đón đoàn khách cập bến', `cảnh nói của hướng dẫn viên${diem('dondoan')}`, 1]];
    return [['lop', '🏁', 'Lớp đua top', 'nhập mã phòng của giáo viên · từ 16 tuổi'], ['top', '🏆', 'Bảng đua top tuần này', 'ai đang dẫn đầu · tài khoản từ 16 tuổi']];
  }

  /* ---------- thẻ "ở đây làm gì" ---------- */
  function moThe(id) {
    const c = theoId(id), e = $('phoThe'), v = viecNay(), dich = v && v.cua === id ? (v.lam === 'sach' ? 'hoc' : v.lam === 'suoi' ? 'chill' : v.lam) : !v && id === 'hotel' && Phim().tapKe() ? 'phim' : ''; if (!e || !c) return; dang = id;
    e.innerHTML = `<div class="pt-d"><span class="pt-i" style="background:${c.mau}" aria-hidden="true">${c.ico}</span><button type="button" class="pt-t" id="ptDoc"><b>${esc(c.vi)}</b><small>${zh(c.zh, c.py)} 🔊</small></button><button type="button" class="pt-x" id="ptX">🏙️ Cả phố</button></div>
      <div class="pt-ds">${dsViec(id).filter(Boolean).sort((a, b) => (b[0] === dich) - (a[0] === dich)).map(([k, i, t, s, the]) => { const khoa = the && !A.hasCard(); return `<button type="button" class="pt-v${k === dich ? ' dich' : ''}" data-lam="${k}"><span aria-hidden="true">${i}</span><span><b>${t}</b><small>${k === dich && v ? 'Bà nhờ việc này' : s}</small></span><u>${khoa ? '🎫' : '▶'}</u></button>`; }).join('')}</div>`;
    e.hidden = false; document.body.classList.add('pho-the');
    $('ptDoc').onclick = () => A.speak(c.zh, true); $('ptX').onclick = () => { Snd.play('ui'); ra(); };
    e.querySelectorAll('[data-lam]').forEach(b => { b.onclick = () => { Snd.unlock(); Snd.play('ui'); batDau(b.dataset.lam); }; });
  }
  function dongThe() { const e = $('phoThe'); dang = ''; if (e) e.hidden = true; document.body.classList.remove('pho-the'); }
  function batDau(k) { const v = viecNay(); if (v && (k === v.lam || k === 'hoc' && v.lam === 'sach' || v.lam === 'suoi' && /^(chill|xiao|arcade)$/.test(k))) lam = { n: v.n, t: Date.now() }; chay(k); }
  /** tới một cửa; viec: làm luôn việc đó khi tới nơi */
  function toi(id, viec, ngay) {
    const c = theoId(id), W = A.Scene.W; if (!c) return; if (A.Inside.open) A.Inside.close(); if (!$('drawer').hidden) A.closeDrawer(); dongThe(); A.hideTip();
    const den = () => { if (viec) batDau(viec); else { moThe(id); A.speak(c.zh, false); } }; if (!W) return viec ? batDau(viec) : moThe(id);
    document.body.classList.add('pho-di'); W.diToi(id, () => { document.body.classList.remove('pho-di'); den(); }, ngay);
  }
  /** ra phố, thấy mọi biển */
  function ra(cb) { dongThe(); const W = A.Scene.W; ui(); if (W) W.flyTo('pho', () => { ui(); if (cb) cb(); }); else if (cb) cb(); }

  /* ---------- thẻ dẫn đường: luôn đúng một việc nên làm tiếp ---------- */
  function ui() {
    const b = $('caChip'); if (!b) return; const P = Phim(), k = P.tapKe(), d = P.docDuoc(), v = viecNay(), W = A.Scene.W;
    const ba = chao ? [LOI.mo, 'Chạm một biển bất kỳ để tới nơi'] : hoan && Date.now() - hoan < 6000 ? [LOI.xong, k ? `Tiếp theo: Tập ${k}` : ''] : v ? [v.loi, `${theoId(v.cua).ico} ${theoId(v.cua).vi} · +${XU} 🪙`] : null;
    b.classList.toggle('ba', !!ba); $('caIco').innerHTML = ba ? '<img src="phim/ba.webp" alt="Bà" width="90" height="90">' : k ? `<img src="phim/tap${k}.webp" alt="" width="90" height="60">` : '🛎️';
    $('caTit').textContent = ba ? ba[0] : k ? `Tập ${k}. ${P.TAP[k - 1].vi}` : 'Ca trực hôm nay'; $('caTxt').textContent = ba ? ba[1] : k ? (d ? `Đọc được ${d}/${P.N} dòng thư` : 'Phim: Bức thư phòng 203') : 'Mỗi ngày một ca mới';
    if (W && W.cuaDich) W.cuaDich(v ? v.cua : 'hotel');
  }
  /** bấm thẻ dẫn đường */
  function di() {
    Snd.unlock(); Snd.play('ui'); if (chao) { chao = 0; ui(); const v = viecNay(); if (v) A.loiBa('v' + v.n); return; }
    if (hoan) hoan = 0; const v = viecNay(); if (v) return toi(v.cua, v.lam === 'sach' ? 'hoc' : v.lam); toi('hotel', Phim().tapKe() ? 'phim' : 'ca');
  }
  /** vừa hết một tập hay vừa đóng màn: ra phố. Lần đầu thì các biển bật lên, bà chào rồi mới nhờ */
  function sauTap() {
    const S = A.S, dau = !S.phoMo; S.phoMo = 1; if (S.ca && !S.caMo) S.caMo = 1; st(); A.save();
    if (dau) chao = 1;
    ra(() => { const v = viecNay(); if (dau) { A.Scene.W && A.Scene.W.cuaNo(); Snd.discover(); A.loiBa('mo'); setTimeout(() => { if (chao) { chao = 0; ui(); if (v && !Phim().mo && !A.Xiao.open) A.loiBa('v' + v.n); } }, 6200); } else if (v) A.loiBa('v' + v.n); });
  }
  /** nối với phố 3D khi dựng xong */
  function gan() { const W = A.Scene.W; if (!W || !W.setCua) return; W.setCua(CUA, id => { Snd.unlock(); Snd.play('ui'); if (chao) { chao = 0; } toi(id); }); ui();
    if (!A.S.phoMo && vuaXem() && !Phim().mo) { A.S.phoMo = 1; chao = 1; A.save(); ui(); setTimeout(() => { if (A.Scene.W) A.Scene.W.cuaNo(); }, 900); setTimeout(() => { chao = 0; ui(); }, 7000); } }
  const Phim = () => A.Phim();
  return { gan, ui, ra, toi, di, sauTap, kiem, veTuTrang, dongThe, viecNay, noiCua, CUA, get dang() { return dang; }, _: { st, vuaXem, chay, VIEC } };
};
