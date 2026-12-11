/* ============================================================================
   BKAcc – tài khoản baokhua.com dùng chung (trang chủ, tai-khoan/, top/)
   Định danh: @biệt danh + PIN 6 số. Không email, không số điện thoại.
   Máy chủ: tools/lop-server (src/tk.js). Thiết kế: docs/tai-khoan/THIET_KE.md
   Lưu trên máy: localStorage
     bk_acc_v1   {token, tk: hồ sơ, luc}     – phiên đăng nhập
     bk_acc_sync {id, hotel, xiao}            – mốc tự học đã báo (không cộng lại lần 2)
     bk_acc_dd   "YYYY-MM-DD|id"              – đã điểm danh hôm nay trên máy này
   Sự kiện: window 'bk-acc' {detail: {type: 'doi'|'xp', ...}}
   XP chỉ dùng trong bảng đua top, không đổi ra tiền hay quà.
   ============================================================================ */
(function (root) {
  'use strict';
  const KEY = 'bk_acc_v1', SYNC = 'bk_acc_sync', DD = 'bk_acc_dd', AVAIL = 'bk_acc_avail';
  const LIVE = 'https://baokhua-lop.lop-server.workers.dev';
  const DEV = /^http:\/\/(127\.0\.0\.1|localhost):\d{2,5}$/;
  function pickApi() {
    if (typeof root.BK_ACC_API === 'string' && (DEV.test(root.BK_ACC_API) || root.BK_ACC_API === LIVE)) return root.BK_ACC_API;
    try { const v = localStorage.getItem('bk_acc_api'); if (v && DEV.test(v)) return v; } catch (e) {}
    if (location.port === '8787' || /\.workers\.dev$/.test(location.hostname)) return location.origin;
    return LIVE;
  }
  const API = pickApi();

  const VAI = {
    hv: {han: '学员', py: 'xuéyuán', vi: 'Học viên', e: '🎓'},
    gv: {han: '老师', py: 'lǎoshī', vi: 'Giáo viên', e: '🧑‍🏫'},
    dn: {han: '企业', py: 'qǐyè', vi: 'Doanh nghiệp', e: '🏢'}
  };
  const CON_GIAP = [
    {e: '🐭', han: '鼠', py: 'shǔ', vi: 'chuột', c: '#9AA7B8'}, {e: '🐮', han: '牛', py: 'niú', vi: 'trâu', c: '#8C6A4F'},
    {e: '🐯', han: '虎', py: 'hǔ', vi: 'hổ', c: '#F29C1F'}, {e: '🐱', han: '猫', py: 'māo', vi: 'mèo', c: '#E8A87C'},
    {e: '🐲', han: '龙', py: 'lóng', vi: 'rồng', c: '#22C993'}, {e: '🐍', han: '蛇', py: 'shé', vi: 'rắn', c: '#6BAF4F'},
    {e: '🐴', han: '马', py: 'mǎ', vi: 'ngựa', c: '#B5651D'}, {e: '🐐', han: '羊', py: 'yáng', vi: 'dê', c: '#C9B79C'},
    {e: '🐵', han: '猴', py: 'hóu', vi: 'khỉ', c: '#D08A4E'}, {e: '🐔', han: '鸡', py: 'jī', vi: 'gà', c: '#FF6B5B'},
    {e: '🐶', han: '狗', py: 'gǒu', vi: 'chó', c: '#C68E5A'}, {e: '🐷', han: '猪', py: 'zhū', vi: 'lợn', c: '#F49AC2'}
  ];
  // Cấp theo tổng XP (chỉ là danh hiệu trong bảng đua top)
  const CAP = [
    {xp: 0, han: '新手', py: 'xīnshǒu', vi: 'Người mới'},
    {xp: 200, han: '学徒', py: 'xuétú', vi: 'Học việc'},
    {xp: 800, han: '能手', py: 'néngshǒu', vi: 'Tay nghề'},
    {xp: 2000, han: '高手', py: 'gāoshǒu', vi: 'Cao thủ'},
    {xp: 5000, han: '大师', py: 'dàshī', vi: 'Bậc thầy'},
    {xp: 12000, han: '王者', py: 'wángzhě', vi: 'Vương giả'}
  ];
  const NGUON = {lop: 'Lớp đua top', th: 'tự học', dd: 'điểm danh', chao: 'gia nhập đường đua'};
  function cap(xp) {
    xp = Math.max(0, xp | 0); let i = 0; while (i + 1 < CAP.length && xp >= CAP[i + 1].xp) i++;
    const c = CAP[i], n = CAP[i + 1];
    return Object.assign({i, tiep: n || null, pct: n ? Math.round(100 * (xp - c.xp) / (n.xp - c.xp)) : 100, con: n ? n.xp - xp : 0}, c);
  }

  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  const ss = {
    get(k) { try { return JSON.parse(sessionStorage.getItem(k) || 'null'); } catch (e) { return null; } },
    set(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  function emit(detail) { try { root.dispatchEvent(new CustomEvent('bk-acc', {detail})); } catch (e) {} }
  function today() { return new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10); }

  function saved() { const s = ls.get(KEY, null); return s && typeof s.token === 'string' && s.tk && s.tk.handle ? s : null; }
  function save(token, tk) {
    const s = token ? {token, tk, luc: Date.now()} : null;
    ls.set(KEY, s); emit({type: 'doi', tk: s ? s.tk : null});
    return s;
  }
  function setTk(tk) { const s = saved(); if (s && tk && tk.handle) save(s.token, Object.assign({}, s.tk, tk)); }

  class AccError extends Error { constructor(st, m) { super(m); this.status = st; } }
  const OFF = 'Máy chủ tài khoản đang cập nhật, thử lại sau ít phút.';
  async function call(path, o) {
    o = o || {};
    const h = {'content-type': 'application/json'}, s = saved();
    if (s && o.auth !== false) h.Authorization = 'Bearer ' + s.token;
    let r;
    try { r = await fetch(API + path, {method: o.method || 'GET', headers: h, body: o.body ? JSON.stringify(o.body) : undefined, cache: 'no-store'}); }
    catch (e) { throw new AccError(0, 'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.'); }
    let j = null; try { j = await r.json(); } catch (e) {}
    if (r.status === 401 && s && o.auth !== false && /Phiên/.test((j && j.loi) || '')) save(null);
    if (!r.ok) throw new AccError(r.status, (j && j.loi) || (r.status === 404 ? OFF : 'Có lỗi, thử lại.'));
    return j;
  }

  // Máy chủ đã có tài khoản chưa (trước khi Bảo deploy bản mới thì chưa) – hỏi 1 lần, nhớ 10 phút.
  let availP = null;
  function avail() {
    const c = ss.get(AVAIL);
    if (c && Date.now() - c.t < 600e3 && c.api === API) return Promise.resolve(!!c.ok);
    if (!availP) availP = fetch(API + '/api/suc-khoe', {cache: 'no-store'}).then(r => r.ok ? r.json() : null).then(j => !!(j && j.tk))
      .catch(() => false).then(ok => { ss.set(AVAIL, {ok, t: Date.now(), api: API}); availP = null; return ok; });
    return availP;
  }
  async function need() { if (!(await avail())) throw new AccError(0, OFF); }

  const BKAcc = {
    API, KEY, VAI, CON_GIAP, CAP, NGUON, cap, AccError,
    me() { const s = saved(); return s ? s.tk : null; },
    token() { const s = saved(); return s ? s.token : null; },
    avail,
    on(fn) {
      const a = e => fn(e.detail || {}), b = e => { if (e.key === KEY) fn({type: 'doi', tk: BKAcc.me()}); };
      root.addEventListener('bk-acc', a); root.addEventListener('storage', b);
      return () => { root.removeEventListener('bk-acc', a); root.removeEventListener('storage', b); };
    },
    vai(tk) { return VAI[(tk && tk.vai) || 'hv'] || VAI.hv; },
    avatar(i) { return CON_GIAP[Math.max(0, Math.min(11, i | 0))]; },
    async checkHandle(handle) { await need(); return call('/api/tk/ten/' + encodeURIComponent(String(handle || '').toLowerCase().replace(/^@/, '')), {auth: false}); },
    async signup(d) {
      await need();
      const j = await call('/api/tk', {method: 'POST', auth: false, body: d});
      save(j.token, j.tk); ls.set(SYNC, null); ls.set(DD, null); BKAcc.syncStudy(true);
      emit({type: 'xp', xp: j.tk.xp_tong, ly_do: 'Chào mừng vào đường đua'});
      return j;
    },
    async login(handle, pin) {
      await need();
      const j = await call('/api/tk/dang-nhap', {method: 'POST', auth: false, body: {handle, pin}});
      save(j.token, j.tk); BKAcc.syncStudy(true); return j;
    },
    async recover(handle, ma_khoi_phuc, pin_moi) {
      await need();
      const j = await call('/api/tk/khoi-phuc', {method: 'POST', auth: false, body: {handle, ma_khoi_phuc, pin_moi}});
      save(j.token, j.tk); return j;
    },
    async logout() { try { if (saved()) await call('/api/tk/dang-xuat', {method: 'POST'}); } catch (e) {} save(null); },
    async refresh() { await need(); const j = await call('/api/tk/toi'); setTk(j.tk); return j; },
    async update(d) { await need(); const j = await call('/api/tk/toi', {method: 'PUT', body: d}); setTk(j.tk); return j; },
    async remove(pin) { await need(); await call('/api/tk/toi', {method: 'DELETE', body: {pin}}); save(null); ls.set(SYNC, null); },
    async checkin() {
      const me = BKAcc.me(); if (!me) return null;
      const mark = today() + '|' + me.id;
      if (ls.get(DD, '') === mark) return null;
      await need();
      const j = await call('/api/tk/diem-danh', {method: 'POST'});
      ls.set(DD, mark); setTk(j.tk);
      if (j.xp > 0) emit({type: 'xp', xp: j.xp, ly_do: j.thuong_chuoi ? 'Chuỗi ' + j.chuoi + ' ngày liền!' : 'Điểm danh hôm nay', chuoi: j.chuoi});
      return j;
    },
    // Tự học trên máy: chỉ ĐỌC tiến độ game (bk_hotel_v3.correct, bk_xiao_v1.plays), báo phần tăng thêm.
    async syncStudy(baselineOnly) {
      const me = BKAcc.me(); if (!me) return null;
      const g = ls.get('bk_hotel_v3', null) || {}, x = ls.get('bk_xiao_v1', null) || {};
      const cur = {hotel: Math.max(0, g.correct | 0), xiao: Math.max(0, x.plays | 0)};
      let b = ls.get(SYNC, null);
      if (!b || b.id !== me.id || baselineOnly) { ls.set(SYNC, Object.assign({id: me.id, t: Date.now()}, cur)); return null; }
      const d = {hotel: Math.max(0, cur.hotel - (b.hotel | 0)), xiao: Math.max(0, cur.xiao - (b.xiao | 0))};
      if (!d.hotel && !d.xiao) return null;
      if (Date.now() - (b.t || 0) < 120e3) return null;
      await need();
      const j = await call('/api/tk/tu-hoc', {method: 'POST', body: d});
      ls.set(SYNC, Object.assign({id: me.id, t: Date.now()}, cur)); setTk(j.tk);
      if (j.xp > 0) emit({type: 'xp', xp: j.xp, ly_do: 'Tự học trong game'});
      return j;
    },
    // Gọi khi mở trang: điểm danh + báo tự học + làm mới hồ sơ (không ném lỗi).
    async auto() {
      if (!BKAcc.me()) return null;
      try { if (!(await avail())) return null; await BKAcc.checkin(); await BKAcc.syncStudy(); return await BKAcc.refresh(); } catch (e) { return null; }
    },
    async top(o) {
      o = o || {}; await need();
      const q = new URLSearchParams({pham_vi: o.pham_vi || 'tuan'}); if (o.nhom) q.set('nhom', o.nhom);
      return call('/api/top?' + q, {auth: !!saved()});
    },
    async groupCreate(ten) { await need(); return call('/api/nhom', {method: 'POST', body: {ten}}); },
    async groupJoin(ma) { await need(); return call('/api/nhom/vao', {method: 'POST', body: {ma}}); },
    async groupLeave(ma) { await need(); return call('/api/nhom/roi', {method: 'POST', body: {ma}}); }
  };
  root.BKAcc = BKAcc;
})(window);
