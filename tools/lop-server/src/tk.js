/* ============================================================================
   Tài khoản baokhua.com · bảng đua top (09/12/2026)
   - Định danh: @biệt danh (kiểu TikTok) + PIN 6 số. KHÔNG email, KHÔNG số điện thoại,
     KHÔNG họ tên thật. Mã khôi phục hiện 1 lần lúc đăng ký (chỉ lưu dấu băm).
   - 3 vai: hv (học viên, mặc định) · gv (giáo viên) · dn (doanh nghiệp).
     gv/dn cần mã mời của Bảo, không có mã thì "chờ duyệt" (Bảo duyệt ở lop/#kho).
   - XP chỉ dùng trong bảng đua top (không đổi ra tiền/quà – NĐ 147/2024 Đ57).
     Nguồn: điểm danh hằng ngày, trận Lớp đua top (máy chủ phòng tự cộng khi hết trận),
     tự học trên máy (game Khách sạn, 消消乐) có trần mỗi ngày.
   - Bảng tuần làm mới thứ Hai 00:00 giờ Việt Nam.
   Thiết kế đầy đủ: docs/tai-khoan/THIET_KE.md
   ============================================================================ */

export const XP = {
  chao: 20,            // chào mừng khi tạo tài khoản
  diem_danh: 10,       // mỗi ngày đầu tiên mở web khi đã đăng nhập
  chuoi7: 30,          // thưởng thêm mỗi 7 ngày liền
  lop_vao: 5,          // mỗi trận Lớp đua top có mặt tới cuối
  lop_cau: 10,         // mỗi câu đúng
  lop_buc: [30, 20, 10], // hạng 1–3 khi trận có từ 3 người
  lop_tran: 250,       // trần 1 trận
  lop_ngay: 600,       // trần Lớp đua top mỗi ngày
  hotel_cau: 2,        // mỗi câu đúng trong game Khách sạn (tự báo từ máy)
  xiao_van: 10,        // mỗi ván 消消乐 (tự báo từ máy)
  tu_hoc_ngay: 150     // trần tự học mỗi ngày
};
const VAI = ['hv', 'gv', 'dn'];
const PBKDF2_LAN = 10000;              // gói 0đ giới hạn CPU, PIN còn có khoá sai 5 lần + giới hạn theo IP
const PHIEN_HAN = 180 * 864e5;         // phiên đăng nhập 180 ngày
const MAX_PHIEN = 6;                   // tối đa 6 máy đăng nhập cùng lúc
const MAX_NHOM_CHU = 10, MAX_NHOM_VAO = 5, MAX_NHOM_NGUOI = 300;
const DIEU_KHOAN_TK = '2026-12-09-nhap';
const CODE = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

const enc = new TextEncoder();
const toHex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
async function sha256(s) { return toHex(await crypto.subtle.digest('SHA-256', enc.encode(s))); }
function hex(n) { const a = new Uint8Array(n); crypto.getRandomValues(a); return toHex(a); }
function code(n) { const a = new Uint8Array(n); crypto.getRandomValues(a); let s = ''; for (const x of a) s += CODE[x % CODE.length]; return s; }
class TkError extends Error { constructor(s, m) { super(m); this.status = s; } }
function json(data, status = 200, cache) {
  return new Response(JSON.stringify(data), {status, headers: {'content-type': 'application/json; charset=utf-8', 'cache-control': cache || 'no-store'}});
}
const clean = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001F\u007F​-‏‪-‮⁦-⁩]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const bo_dau = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();

/* ---------- Ngày, tuần theo giờ Việt Nam (UTC+7) ---------- */
const VN = 7 * 3600e3;
export function ngayVN(lech = 0, t = Date.now()) { return new Date(t + VN + lech * 864e5).toISOString().slice(0, 10); }
export function tuanVN(t = Date.now()) {
  const d = new Date(t + VN); d.setUTCHours(0, 0, 0, 0);
  const thu = (d.getUTCDay() + 6) % 7;                 // 0 = thứ Hai
  d.setUTCDate(d.getUTCDate() - thu + 3);              // thứ Năm của tuần (chuẩn ISO)
  const nam = d.getUTCFullYear(), t1 = new Date(Date.UTC(nam, 0, 4));
  const so = 1 + Math.round(((d - t1) / 864e5 - 3 + ((t1.getUTCDay() + 6) % 7)) / 7);
  return nam + '-W' + String(so).padStart(2, '0');
}
function dauTuanVN(t = Date.now()) { const d = new Date(t + VN); const thu = (d.getUTCDay() + 6) % 7; return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - thu) - VN).getTime(); }
function ngayTrongTuan(t = Date.now()) { const s = dauTuanVN(t); return Array.from({length: 7}, (_, i) => ngayVN(0, s + i * 864e5 + 3600e3)); }

/* ---------- Biệt danh ---------- */
const HANDLE_RE = /^[a-z0-9](?:[a-z0-9._]{1,18})[a-z0-9]$/;
const CAM_DAU = ['baokhua', 'bao_khua', 'bao.khua', 'abao', 'a_bao', 'admin', 'quantri', 'quan_tri', 'support', 'cskh', 'moderator', 'mod_', 'official', 'chinhthuc', 'giaovien_', 'system', 'root'];
const CAM_CHUA = ['fuck', 'shit', 'porn', 'sex', 'dmm', 'dcm', 'dkm', 'vcl', 'vkl', 'clmm', 'cailon', 'dit_', 'ditme', 'lozz', 'buoi_', 'nazi', 'hitler'];
function handleLoi(hd) {
  if (!HANDLE_RE.test(hd)) return 'Biệt danh 3–20 ký tự: chữ thường không dấu, số, dấu chấm hoặc gạch dưới (không đứng đầu/cuối).';
  if (/[._]{2}/.test(hd)) return 'Không dùng 2 dấu chấm/gạch dưới liền nhau.';
  if (/^\d+$/.test(hd)) return 'Biệt danh cần có ít nhất 1 chữ cái.';
  if (/\d{8,}/.test(hd)) return 'Không dùng dãy số dài (tránh để lộ số điện thoại).';
  if (CAM_DAU.some(x => hd.startsWith(x)) || CAM_CHUA.some(x => hd.includes(x))) return 'Biệt danh này không dùng được, chọn tên khác.';
  return '';
}
function tenLoi(t) {
  if (t.length < 2) return 'Tên hiển thị cần ít nhất 2 ký tự.';
  const b = bo_dau(t).replace(/[^a-z0-9]/g, '');
  if (CAM_CHUA.some(x => b.includes(x.replace(/_/g, ''))) || /baokhua|quantri|admin/.test(b)) return 'Tên hiển thị này không dùng được.';
  if (/\d{8,}/.test(t.replace(/\D+/g, m => m.length > 2 ? '|' : ''))) return 'Không ghi số điện thoại vào tên hiển thị.';
  if (/@|https?:|www\.|\.com|zalo|facebook/i.test(t)) return 'Không ghi liên kết hay tài khoản mạng xã hội vào tên hiển thị.';
  return '';
}

/* ---------- PIN ---------- */
async function bamPin(pin, salt, pepper, lan = PBKDF2_LAN) {
  const k = await crypto.subtle.importKey('raw', enc.encode(pin + '|' + (pepper || '')), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations: lan}, k, 256);
  return 'p1$' + lan + '$' + toHex(bits);
}
async function dungPin(pin, row, env) {
  const [, lan] = String(row.pin_hash).split('$');
  const h = await bamPin(pin, row.pin_salt, env.PIN_PEPPER, +lan || PBKDF2_LAN);
  if (h.length !== row.pin_hash.length) return false;
  let d = 0; for (let i = 0; i < h.length; i++) d |= h.charCodeAt(i) ^ row.pin_hash.charCodeAt(i);
  return d === 0;
}
const PIN_YEU = new Set(['000000', '111111', '222222', '333333', '444444', '555555', '666666', '777777', '888888', '999999', '123456', '654321', '123123', '112233', '121212', '696969']);
function pinLoi(pin) {
  if (!/^\d{6}$/.test(pin)) return 'PIN gồm đúng 6 số.';
  if (PIN_YEU.has(pin)) return 'PIN quá dễ đoán, chọn 6 số khác.';
  return '';
}

/* ---------- Giới hạn theo IP (không lưu IP, chỉ lưu dấu băm cắt ngắn) ---------- */
async function gioiHan(req, env, loai, toiDa, msCua) {
  const ip = req.headers.get('CF-Connecting-IP') || '0';
  const k = loai + ':' + (await sha256('ip|' + ip + '|' + (env.PIN_PEPPER || ''))).slice(0, 20), now = Date.now();
  const r = await env.DB.prepare(`INSERT INTO gioi_han (k, n, het_luc) VALUES (?1, 1, ?2)
    ON CONFLICT(k) DO UPDATE SET n = CASE WHEN het_luc < ?3 THEN 1 ELSE n + 1 END, het_luc = CASE WHEN het_luc < ?3 THEN ?2 ELSE het_luc END
    RETURNING n`).bind(k, now + msCua, now).first();
  if (Math.random() < 0.02) await env.DB.prepare('DELETE FROM gioi_han WHERE het_luc < ?1').bind(now).run();
  if (r && r.n > toiDa) throw new TkError(429, 'Thử quá nhiều lần, đợi một lúc rồi thử lại.');
}

/* ---------- Phiên đăng nhập ---------- */
const TOKEN_RE = /^tk_([a-f0-9]{16})\.([a-f0-9]{48})$/;
export async function xacMinh(env, tok) {
  const m = TOKEN_RE.exec(String(tok || ''));
  if (!m || !env.DB) return null;
  const row = await env.DB.prepare('SELECT t.* FROM phien_tk p JOIN tai_khoan t ON t.id = p.tk_id WHERE p.token_hash = ?1 AND p.tk_id = ?2 AND p.tao_luc > ?3')
    .bind(await sha256(m[2]), m[1], Date.now() - PHIEN_HAN).first();
  if (!row || row.trang_thai === 'khoa') return null;
  return row;
}
async function canDangNhap(req, env) {
  const a = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/, '');
  const row = await xacMinh(env, a);
  if (!row) throw new TkError(401, 'Phiên đăng nhập đã hết, đăng nhập lại.');
  return row;
}
async function moPhien(env, id) {
  const tok = hex(24), now = Date.now();
  await env.DB.batch([
    env.DB.prepare('INSERT INTO phien_tk (token_hash, tk_id, tao_luc) VALUES (?1, ?2, ?3)').bind(await sha256(tok), id, now),
    env.DB.prepare('DELETE FROM phien_tk WHERE tk_id = ?1 AND token_hash NOT IN (SELECT token_hash FROM phien_tk WHERE tk_id = ?1 ORDER BY tao_luc DESC LIMIT ?2)').bind(id, MAX_PHIEN)
  ]);
  return 'tk_' + id + '.' + tok;
}

/* ---------- Hồ sơ ---------- */
function chuoiSong(t) { return t.ngay_cuoi === ngayVN() || t.ngay_cuoi === ngayVN(-1) ? t.chuoi : 0; }
function hoSo(t) {
  const tuan = tuanVN();
  return {id: t.id, handle: t.handle, ten: t.ten, vai: t.vai, trang_thai: t.trang_thai, ten_dn: t.ten_dn || '', avatar: t.avatar,
    xp_tong: t.xp_tong, xp_tuan: t.tuan === tuan ? t.xp_tuan : 0, tuan, chuoi: chuoiSong(t), diem_danh_hom_nay: t.ngay_cuoi === ngayVN(), tao_luc: t.tao_luc};
}
const congKhai = t => ({handle: t.handle, ten: t.ten, avatar: t.avatar | 0, vai: t.vai});
async function docTk(env, id) { return env.DB.prepare('SELECT * FROM tai_khoan WHERE id = ?1').bind(id).first(); }

/* ---------- Cộng XP (chống cộng trùng bằng khoá (tk_id, ref), có trần mỗi ngày) ---------- */
export async function congXp(env, id, nguon, xp, ref, tranNgay) {
  const ngay = ngayVN(), tuan = tuanVN();
  xp = Math.max(0, Math.floor(+xp || 0));
  if (tranNgay) {
    const s = await env.DB.prepare('SELECT COALESCE(SUM(xp), 0) AS s FROM xp_log WHERE tk_id = ?1 AND ngay = ?2 AND nguon = ?3').bind(id, ngay, nguon).first();
    xp = Math.min(xp, Math.max(0, tranNgay - (s ? s.s : 0)));
  }
  if (!xp) return 0;
  const r = await env.DB.prepare('INSERT OR IGNORE INTO xp_log (tk_id, ref, nguon, xp, ngay, tuan, luc) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)')
    .bind(id, ref, nguon, xp, ngay, tuan, Date.now()).run();
  if (!r.meta || !r.meta.changes) return 0;
  await env.DB.prepare('UPDATE tai_khoan SET xp_tong = xp_tong + ?2, xp_tuan = CASE WHEN tuan = ?3 THEN xp_tuan + ?2 ELSE ?2 END, tuan = ?3 WHERE id = ?1')
    .bind(id, xp, tuan).run();
  return xp;
}
const HV = "vai = 'hv' AND trang_thai = 'ok'";
async function hangTuan(env, t) {
  const tuan = tuanVN(), xp = t.tuan === tuan ? t.xp_tuan : 0;
  if (t.vai !== 'hv' || t.trang_thai !== 'ok' || !xp) return {hang: 0, xp, can: 0, tren: null};
  const c = await env.DB.prepare(`SELECT COUNT(*) AS n FROM tai_khoan WHERE tuan = ?1 AND ${HV} AND xp_tuan > ?2`).bind(tuan, xp).first();
  const tr = await env.DB.prepare(`SELECT handle, ten, avatar, vai, xp_tuan FROM tai_khoan WHERE tuan = ?1 AND ${HV} AND xp_tuan > ?2 ORDER BY xp_tuan ASC LIMIT 1`).bind(tuan, xp).first();
  return {hang: (c ? c.n : 0) + 1, xp, can: tr ? tr.xp_tuan - xp + 1 : 0, tren: tr ? congKhai(tr) : null};
}

/* ---------- Lớp đua top: phòng tự cộng XP khi giáo viên công bố kết quả ---------- */
export function xpTran(r, n, nq, chinhThuc) {
  const hang = Math.max(1, r[0] | 0), dung = Math.max(0, Math.min(nq, r[2] | 0));
  let xp = XP.lop_vao + XP.lop_cau * dung + (n >= 3 ? (XP.lop_buc[hang - 1] || 0) : 0);
  if (!chinhThuc) xp = Math.ceil(xp / 2);       // phòng không do giáo viên/doanh nghiệp đã duyệt mở: nửa XP
  return Math.min(XP.lop_tran, xp);
}
export async function sauTran(env, id, xp, ref) {
  const got = await congXp(env, id, 'lop', xp, ref, XP.lop_ngay);
  const t = await docTk(env, id);
  const h = t ? await hangTuan(env, t) : {hang: 0, xp: 0};
  return {t: 'xp', xp: got, xp_tuan: h.xp, hang_tuan: h.hang};
}

/* ---------- Bảng đua top ----------
   Phần công khai (không có "toi") giữ trong bộ nhớ của máy chủ 15 giây để gói 0đ không đọc D1 quá nhiều;
   "Vua tuần trước" giữ 10 phút. Chạy thử trên máy (127.0.0.1) thì không giữ. */
const DEM = new Map();
async function nho(k, ms, fn) {
  const c = DEM.get(k), now = Date.now();
  if (ms && c && now - c.t < ms) return c.v;
  const v = await fn();
  if (ms) { DEM.set(k, {t: now, v}); if (DEM.size > 50) DEM.delete(DEM.keys().next().value); }
  return v;
}
async function bangTop(env, url, me) {
  const pv = ['tuan', 'tat_ca', 'nhom', 'cac_nhom'].includes(url.searchParams.get('pham_vi')) ? url.searchParams.get('pham_vi') : 'tuan';
  const may = /^(127\.0\.0\.1|localhost)$/.test(url.hostname), ttl = may ? 0 : 15000;
  const out = pv === 'nhom' ? await bangTopCK(env, url, me, pv, 0) : Object.assign({}, await nho('top:' + pv, ttl, () => bangTopCK(env, url, null, pv, may ? 0 : 600e3)));
  if (me) out.toi = Object.assign(congKhai(me), await hangTuan(env, me), {xp_tong: me.xp_tong, chuoi: chuoiSong(me)});
  return json(out, 200, me ? 'no-store' : 'public, max-age=15');
}
async function bangTopCK(env, url, me, pv, ttlTruoc) {
  const tuan = tuanVN(), out = {pham_vi: pv, tuan, ngay: ngayVN(), lam_moi: dauTuanVN() + 7 * 864e5, xp_luat: XP};
  const xep = rows => { let h = 0, last = null; return rows.map((r, i) => { if (r.xp !== last) { h = i + 1; last = r.xp; } return Object.assign(congKhai(r), {hang: h, xp: r.xp, chuoi: chuoiSong(r)}, r.xp_tong != null ? {xp_tong: r.xp_tong} : {}); }); };
  if (pv === 'tuan') {
    const r = await env.DB.prepare(`SELECT handle, ten, avatar, vai, xp_tuan AS xp, xp_tong, chuoi, ngay_cuoi, id FROM tai_khoan WHERE tuan = ?1 AND ${HV} AND xp_tuan > 0 ORDER BY xp_tuan DESC, tao_luc ASC LIMIT 50`).bind(tuan).all();
    const rows = r.results || [];
    out.ds = xep(rows);
    const n = await env.DB.prepare(`SELECT COUNT(*) AS n FROM tai_khoan WHERE tuan = ?1 AND ${HV} AND xp_tuan > 0`).bind(tuan).first();
    out.tong_nguoi = n ? n.n : 0;
    // Đua theo ngày cho top 6 (thanh đua kiểu "bar race")
    const top = rows.slice(0, 6), ngay = ngayTrongTuan();
    out.race = {ngay, ds: []};
    if (top.length) {
      const q = await env.DB.prepare(`SELECT tk_id, ngay, SUM(xp) AS s FROM xp_log WHERE tuan = ?1 AND tk_id IN (${top.map((_, i) => '?' + (i + 2)).join(',')}) GROUP BY tk_id, ngay`)
        .bind(tuan, ...top.map(x => x.id)).all();
      const by = {}; for (const x of q.results || []) (by[x.tk_id] = by[x.tk_id] || {})[x.ngay] = x.s;
      out.race.ds = top.map(x => Object.assign(congKhai(x), {theo_ngay: ngay.map(d => (by[x.id] || {})[d] || 0)}));
    }
    // Vua tuần trước
    const tt = tuanVN(dauTuanVN() - 3 * 864e5);
    out.tuan_truoc = await nho('truoc:' + tt, ttlTruoc, async () => {
      const v = await env.DB.prepare(`SELECT t.handle, t.ten, t.avatar, t.vai, SUM(l.xp) AS xp FROM xp_log l JOIN tai_khoan t ON t.id = l.tk_id WHERE l.tuan = ?1 AND t.${HV.replace(/ AND /, ' AND t.')} GROUP BY l.tk_id ORDER BY xp DESC LIMIT 3`).bind(tt).all();
      return {tuan: tt, ds: xep(v.results || [])};
    });
  } else if (pv === 'tat_ca') {
    const r = await env.DB.prepare(`SELECT handle, ten, avatar, vai, xp_tong AS xp, chuoi, ngay_cuoi FROM tai_khoan WHERE ${HV} AND xp_tong > 0 ORDER BY xp_tong DESC, tao_luc ASC LIMIT 50`).all();
    out.ds = xep(r.results || []);
    const n = await env.DB.prepare(`SELECT COUNT(*) AS n FROM tai_khoan WHERE ${HV} AND xp_tong > 0`).first();
    out.tong_nguoi = n ? n.n : 0;
  } else if (pv === 'nhom') {
    if (!me) throw new TkError(401, 'Đăng nhập để xem bảng nhóm.');
    const ma = clean(url.searchParams.get('nhom'), 8).toUpperCase();
    const g = await env.DB.prepare('SELECT * FROM nhom WHERE ma = ?1').bind(ma).first();
    if (!g) throw new TkError(404, 'Không thấy nhóm.');
    const tv = await env.DB.prepare('SELECT 1 AS x FROM thanh_vien WHERE nhom_id = ?1 AND tk_id = ?2').bind(g.id, me.id).first();
    if (!tv && g.chu_id !== me.id) throw new TkError(403, 'Bạn chưa vào nhóm này.');
    const r = await env.DB.prepare(`SELECT t.handle, t.ten, t.avatar, t.vai, CASE WHEN t.tuan = ?2 THEN t.xp_tuan ELSE 0 END AS xp, t.xp_tong, t.chuoi, t.ngay_cuoi
      FROM thanh_vien v JOIN tai_khoan t ON t.id = v.tk_id WHERE v.nhom_id = ?1 AND t.trang_thai = 'ok' ORDER BY xp DESC, t.tao_luc ASC LIMIT 300`).bind(g.id, tuan).all();
    out.nhom = {ma: g.ma, ten: g.ten, loai: g.loai, la_chu: g.chu_id === me.id};
    out.ds = xep(r.results || []); out.tong_nguoi = out.ds.length;
  } else {
    const r = await env.DB.prepare(`SELECT n.ten, n.loai, COUNT(t.id) AS so_nguoi, SUM(CASE WHEN t.tuan = ?1 THEN t.xp_tuan ELSE 0 END) AS xp
      FROM nhom n JOIN thanh_vien v ON v.nhom_id = n.id JOIN tai_khoan t ON t.id = v.tk_id AND t.trang_thai = 'ok'
      GROUP BY n.id HAVING so_nguoi >= 2 AND xp > 0 ORDER BY xp DESC LIMIT 20`).bind(tuan).all();
    let h = 0, last = null;
    out.ds = (r.results || []).map((x, i) => { if (x.xp !== last) { h = i + 1; last = x.xp; } return {hang: h, ten: x.ten, loai: x.loai, so_nguoi: x.so_nguoi, xp: x.xp}; });
    out.tong_nguoi = out.ds.length;
  }
  // Hoạt động gần đây (chỉ biệt danh + nguồn XP)
  const g = await env.DB.prepare(`SELECT t.handle, t.ten, t.avatar, t.vai, l.xp, l.nguon, l.luc FROM xp_log l JOIN tai_khoan t ON t.id = l.tk_id
    WHERE l.nguon != 'dd' AND t.${HV.replace(/ AND /, ' AND t.')} ORDER BY l.luc DESC LIMIT 12`).all();
  out.gan_day = (g.results || []).map(x => Object.assign(congKhai(x), {xp: x.xp, nguon: x.nguon, luc: x.luc}));
  return out;
}

/* ---------- Đường dẫn /api/tk/*, /api/top, /api/nhom/*, /api/quan-tri/tk* ---------- */
export async function tkApi(req, env, url, p, M, admin) {
  const body = async () => {
    const t = await req.text();
    if (t.length > 4000) throw new TkError(413, 'Dữ liệu quá lớn');
    try { return JSON.parse(t || '{}') || {}; } catch (e) { throw new TkError(400, 'JSON không hợp lệ'); }
  };
  let m;
  if (p === '/api/top' && M === 'GET') {
    const me = await xacMinh(env, (req.headers.get('Authorization') || '').replace(/^Bearer\s+/, ''));
    return bangTop(env, url, me);
  }
  if ((m = p.match(/^\/api\/tk\/ten\/([^/]{1,40})$/)) && M === 'GET') {
    const hd = decodeURIComponent(m[1]).toLowerCase(), loi = handleLoi(hd);
    if (loi) return json({con_trong: false, ly_do: loi});
    const ex = await env.DB.prepare('SELECT 1 AS x FROM tai_khoan WHERE handle = ?1').bind(hd).first();
    return json({con_trong: !ex, ly_do: ex ? 'Biệt danh đã có người dùng.' : ''});
  }
  if (p === '/api/tk' && M === 'POST') {
    await gioiHan(req, env, 'dk', +env.DK_MOI_GIO || 8, 3600e3);
    const b = await body();
    const hd = clean(b.handle, 20).toLowerCase(), ten = clean(b.ten, 24), pin = String(b.pin || ''), vai = VAI.includes(b.vai) ? b.vai : 'hv';
    const loi = handleLoi(hd) || tenLoi(ten) || pinLoi(pin);
    if (loi) throw new TkError(400, loi);
    if (b.du_16 !== true) throw new TkError(400, 'Tài khoản dành cho người từ 16 tuổi.');
    if (b.dong_y !== true) throw new TkError(400, 'Cần đồng ý điều khoản.');
    const ten_dn = vai === 'dn' ? clean(b.ten_dn, 60) : '';
    if (vai === 'dn' && ten_dn.length < 2) throw new TkError(400, 'Ghi tên doanh nghiệp hoặc tên nhóm đào tạo.');
    if (vai === 'dn' && /\d{8,}|@/.test(ten_dn)) throw new TkError(400, 'Tên doanh nghiệp không ghi số điện thoại hay email.');
    const avatar = Math.max(0, Math.min(11, b.avatar | 0));
    let trang_thai = vai === 'hv' ? 'ok' : 'cho', maMoi = null;
    if (vai !== 'hv' && b.ma_moi) {
      const mm = clean(b.ma_moi, 20).toUpperCase().replace(/[^A-Z0-9]/g, '');
      const row = await env.DB.prepare('SELECT ma FROM ma_moi WHERE ma = ?1 AND vai = ?2 AND dung_boi IS NULL').bind(mm, vai).first();
      if (!row) throw new TkError(400, 'Mã mời không đúng hoặc đã dùng. Bỏ trống để chờ Bảo duyệt.');
      trang_thai = 'ok'; maMoi = row.ma;
    }
    const ex = await env.DB.prepare('SELECT 1 AS x FROM tai_khoan WHERE handle = ?1').bind(hd).first();
    if (ex) throw new TkError(409, 'Biệt danh đã có người dùng.');
    const id = hex(8), salt = hex(16), kp = code(4) + '-' + code(4) + '-' + code(4), now = Date.now();
    const st = [env.DB.prepare(`INSERT INTO tai_khoan (id, handle, ten, vai, trang_thai, ten_dn, avatar, pin_hash, pin_salt, kp_hash, du_16, dong_y_luc, dong_y_ban, tao_luc)
      VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, 1, ?11, ?12, ?11)`)
      .bind(id, hd, ten, vai, trang_thai, ten_dn || null, avatar, await bamPin(pin, salt, env.PIN_PEPPER), salt, await sha256('kp|' + kp.replace(/-/g, '')), now, DIEU_KHOAN_TK)];
    if (maMoi) st.push(env.DB.prepare('UPDATE ma_moi SET dung_boi = ?2, dung_luc = ?3 WHERE ma = ?1 AND dung_boi IS NULL').bind(maMoi, id, now));
    try { await env.DB.batch(st); } catch (e) { throw new TkError(409, 'Biệt danh đã có người dùng.'); }
    await congXp(env, id, 'chao', XP.chao, 'chao');
    const token = await moPhien(env, id);
    return json({tk: hoSo(await docTk(env, id)), token, ma_khoi_phuc: kp, dieu_khoan: DIEU_KHOAN_TK}, 201);
  }
  if (p === '/api/tk/dang-nhap' && M === 'POST') {
    await gioiHan(req, env, 'dn', 30, 15 * 60e3);
    const b = await body();
    const hd = clean(b.handle, 20).toLowerCase().replace(/^@/, ''), pin = String(b.pin || '');
    const t = await env.DB.prepare('SELECT * FROM tai_khoan WHERE handle = ?1').bind(hd).first();
    if (!t) throw new TkError(401, 'Sai biệt danh hoặc PIN.');
    if (t.trang_thai === 'khoa') throw new TkError(403, 'Tài khoản đang bị khoá. Nhắn Bảo qua Zalo nếu cần mở lại.');
    if (t.khoa_den > Date.now()) throw new TkError(423, 'Sai PIN nhiều lần, tài khoản tạm khoá 15 phút.');
    if (!(await dungPin(pin, t, env))) {
      const sai = t.sai + 1;
      await env.DB.prepare('UPDATE tai_khoan SET sai = ?2, khoa_den = ?3 WHERE id = ?1').bind(t.id, sai >= 5 ? 0 : sai, sai >= 5 ? Date.now() + 15 * 60e3 : 0).run();
      throw new TkError(401, sai >= 5 ? 'Sai PIN 5 lần, tài khoản tạm khoá 15 phút.' : 'Sai biệt danh hoặc PIN.');
    }
    if (t.sai) await env.DB.prepare('UPDATE tai_khoan SET sai = 0 WHERE id = ?1').bind(t.id).run();
    return json({tk: hoSo(t), token: await moPhien(env, t.id)});
  }
  if (p === '/api/tk/khoi-phuc' && M === 'POST') {
    await gioiHan(req, env, 'kp', 8, 3600e3);
    const b = await body();
    const hd = clean(b.handle, 20).toLowerCase().replace(/^@/, ''), kp = clean(b.ma_khoi_phuc, 20).toUpperCase().replace(/[^A-Z0-9]/g, ''), pin = String(b.pin_moi || '');
    const loi = pinLoi(pin); if (loi) throw new TkError(400, loi);
    const t = await env.DB.prepare('SELECT * FROM tai_khoan WHERE handle = ?1').bind(hd).first();
    if (!t || t.trang_thai === 'khoa' || (await sha256('kp|' + kp)) !== t.kp_hash) throw new TkError(401, 'Sai biệt danh hoặc mã khôi phục.');
    const salt = hex(16), kpMoi = code(4) + '-' + code(4) + '-' + code(4);
    await env.DB.batch([
      env.DB.prepare('UPDATE tai_khoan SET pin_hash = ?2, pin_salt = ?3, kp_hash = ?4, sai = 0, khoa_den = 0 WHERE id = ?1')
        .bind(t.id, await bamPin(pin, salt, env.PIN_PEPPER), salt, await sha256('kp|' + kpMoi.replace(/-/g, ''))),
      env.DB.prepare('DELETE FROM phien_tk WHERE tk_id = ?1').bind(t.id)
    ]);
    return json({tk: hoSo(t), token: await moPhien(env, t.id), ma_khoi_phuc: kpMoi});
  }
  if (p === '/api/tk/toi' && M === 'GET') {
    const t = await canDangNhap(req, env);
    const g = await env.DB.prepare(`SELECT n.ma, n.ten, n.loai, n.chu_id = ?1 AS la_chu, (SELECT COUNT(*) FROM thanh_vien x WHERE x.nhom_id = n.id) AS so_nguoi
      FROM nhom n WHERE n.chu_id = ?1 OR n.id IN (SELECT nhom_id FROM thanh_vien WHERE tk_id = ?1) ORDER BY n.tao_luc`).bind(t.id).all();
    return json({tk: hoSo(t), hang: await hangTuan(env, t), nhom: (g.results || []).map(x => Object.assign(x, {la_chu: !!x.la_chu}))});
  }
  if (p === '/api/tk/toi' && M === 'PUT') {
    const t = await canDangNhap(req, env), b = await body();
    const ten = b.ten != null ? clean(b.ten, 24) : t.ten, avatar = b.avatar != null ? Math.max(0, Math.min(11, b.avatar | 0)) : t.avatar;
    const loi = tenLoi(ten); if (loi) throw new TkError(400, loi);
    await env.DB.prepare('UPDATE tai_khoan SET ten = ?2, avatar = ?3 WHERE id = ?1').bind(t.id, ten, avatar).run();
    return json({tk: hoSo(await docTk(env, t.id))});
  }
  if (p === '/api/tk/toi' && M === 'DELETE') {
    const t = await canDangNhap(req, env), b = await body();
    if (!(await dungPin(String(b.pin || ''), t, env))) throw new TkError(401, 'PIN không đúng.');
    await env.DB.batch([
      env.DB.prepare('DELETE FROM thanh_vien WHERE tk_id = ?1 OR nhom_id IN (SELECT id FROM nhom WHERE chu_id = ?1)').bind(t.id),
      env.DB.prepare('DELETE FROM nhom WHERE chu_id = ?1').bind(t.id),
      env.DB.prepare('DELETE FROM xp_log WHERE tk_id = ?1').bind(t.id),
      env.DB.prepare('DELETE FROM phien_tk WHERE tk_id = ?1').bind(t.id),
      env.DB.prepare('DELETE FROM tai_khoan WHERE id = ?1').bind(t.id)
    ]);
    return json({ok: true});
  }
  if (p === '/api/tk/dang-xuat' && M === 'POST') {
    const a = TOKEN_RE.exec((req.headers.get('Authorization') || '').replace(/^Bearer\s+/, ''));
    if (a) await env.DB.prepare('DELETE FROM phien_tk WHERE token_hash = ?1 AND tk_id = ?2').bind(await sha256(a[2]), a[1]).run();
    return json({ok: true});
  }
  if (p === '/api/tk/diem-danh' && M === 'POST') {
    const t = await canDangNhap(req, env), hom = ngayVN();
    if (t.ngay_cuoi === hom) return json({xp: 0, chuoi: t.chuoi, tk: hoSo(t)});
    const chuoi = t.ngay_cuoi === ngayVN(-1) ? t.chuoi + 1 : 1;
    const r = await env.DB.prepare('UPDATE tai_khoan SET chuoi = ?2, ngay_cuoi = ?3 WHERE id = ?1 AND ngay_cuoi != ?3').bind(t.id, chuoi, hom).run();
    const xp = r.meta && r.meta.changes ? await congXp(env, t.id, 'dd', XP.diem_danh + (chuoi % 7 === 0 ? XP.chuoi7 : 0), 'dd:' + hom) : 0;
    return json({xp, chuoi, thuong_chuoi: chuoi % 7 === 0, tk: hoSo(await docTk(env, t.id))});
  }
  if (p === '/api/tk/tu-hoc' && M === 'POST') {
    const t = await canDangNhap(req, env), b = await body();
    const hotel = Math.max(0, Math.min(500, b.hotel | 0)), xiao = Math.max(0, Math.min(50, b.xiao | 0));
    const xp = await congXp(env, t.id, 'th', hotel * XP.hotel_cau + xiao * XP.xiao_van, 'th:' + Date.now() + ':' + hex(3), XP.tu_hoc_ngay);
    return json({xp, tk: hoSo(await docTk(env, t.id))});
  }
  if (p === '/api/nhom' && M === 'POST') {
    const t = await canDangNhap(req, env), b = await body();
    if (t.vai === 'hv' || t.trang_thai !== 'ok') throw new TkError(403, t.vai === 'hv' ? 'Chỉ tài khoản giáo viên hoặc doanh nghiệp tạo được nhóm.' : 'Tài khoản đang chờ Bảo duyệt.');
    const ten = clean(b.ten, 40); if (ten.length < 2) throw new TkError(400, 'Đặt tên nhóm (ít nhất 2 ký tự).');
    const n = await env.DB.prepare('SELECT COUNT(*) AS n FROM nhom WHERE chu_id = ?1').bind(t.id).first();
    if (n && n.n >= MAX_NHOM_CHU) throw new TkError(429, 'Đã đủ ' + MAX_NHOM_CHU + ' nhóm.');
    let ma = '';
    for (let i = 0; i < 5 && !ma; i++) { const c = code(6); if (!(await env.DB.prepare('SELECT 1 AS x FROM nhom WHERE ma = ?1').bind(c).first())) ma = c; }
    if (!ma) throw new TkError(500, 'Chưa tạo được mã nhóm, thử lại.');
    await env.DB.prepare('INSERT INTO nhom (id, ma, ten, loai, chu_id, tao_luc) VALUES (?1, ?2, ?3, ?4, ?5, ?6)').bind(hex(8), ma, ten, t.vai === 'dn' ? 'dn' : 'lop', t.id, Date.now()).run();
    return json({nhom: {ma, ten, loai: t.vai === 'dn' ? 'dn' : 'lop', la_chu: true, so_nguoi: 0}}, 201);
  }
  if (p === '/api/nhom/vao' && M === 'POST') {
    const t = await canDangNhap(req, env), b = await body();
    const ma = clean(b.ma, 8).toUpperCase().replace(/[^A-Z0-9]/g, '');
    const g = await env.DB.prepare('SELECT * FROM nhom WHERE ma = ?1').bind(ma).first();
    if (!g) throw new TkError(404, 'Mã nhóm không đúng.');
    const c = await env.DB.prepare('SELECT (SELECT COUNT(*) FROM thanh_vien WHERE tk_id = ?1) AS cua_toi, (SELECT COUNT(*) FROM thanh_vien WHERE nhom_id = ?2) AS cua_nhom').bind(t.id, g.id).first();
    if (c.cua_toi >= MAX_NHOM_VAO) throw new TkError(429, 'Mỗi người vào tối đa ' + MAX_NHOM_VAO + ' nhóm.');
    if (c.cua_nhom >= MAX_NHOM_NGUOI) throw new TkError(429, 'Nhóm đã đủ người.');
    await env.DB.prepare('INSERT OR IGNORE INTO thanh_vien (nhom_id, tk_id, vao_luc) VALUES (?1, ?2, ?3)').bind(g.id, t.id, Date.now()).run();
    return json({nhom: {ma: g.ma, ten: g.ten, loai: g.loai, la_chu: g.chu_id === t.id}});
  }
  if (p === '/api/nhom/roi' && M === 'POST') {
    const t = await canDangNhap(req, env), b = await body();
    const ma = clean(b.ma, 8).toUpperCase();
    const g = await env.DB.prepare('SELECT * FROM nhom WHERE ma = ?1').bind(ma).first();
    if (!g) throw new TkError(404, 'Không thấy nhóm.');
    if (g.chu_id === t.id) await env.DB.batch([env.DB.prepare('DELETE FROM thanh_vien WHERE nhom_id = ?1').bind(g.id), env.DB.prepare('DELETE FROM nhom WHERE id = ?1').bind(g.id)]);
    else await env.DB.prepare('DELETE FROM thanh_vien WHERE nhom_id = ?1 AND tk_id = ?2').bind(g.id, t.id).run();
    return json({ok: true, da_xoa_nhom: g.chu_id === t.id});
  }
  // Quản trị (cần ADMIN_KEY): duyệt vai, khoá tài khoản, tạo mã mời.
  if (p === '/api/quan-tri/tk' && M === 'GET') {
    await admin(req, env);
    const tt = ['cho', 'ok', 'tu_choi', 'khoa'].includes(url.searchParams.get('trang_thai')) ? url.searchParams.get('trang_thai') : null;
    const r = await env.DB.prepare(`SELECT id, handle, ten, vai, trang_thai, ten_dn, avatar, xp_tong, tao_luc FROM tai_khoan ${tt ? 'WHERE trang_thai = ?1' : "WHERE vai != 'hv' OR trang_thai != 'ok'"} ORDER BY tao_luc DESC LIMIT 200`)
      .bind(...(tt ? [tt] : [])).all();
    const d = await env.DB.prepare("SELECT vai, trang_thai, COUNT(*) AS n FROM tai_khoan GROUP BY vai, trang_thai").all();
    const mm = await env.DB.prepare('SELECT ma, vai, tao_luc FROM ma_moi WHERE dung_boi IS NULL ORDER BY tao_luc DESC LIMIT 50').all();
    return json({ds: r.results || [], dem: d.results || [], ma_moi: mm.results || []});
  }
  if ((m = p.match(/^\/api\/quan-tri\/tk\/([a-f0-9]{16})$/)) && M === 'POST') {
    await admin(req, env);
    const b = await body();
    const tt = ['ok', 'tu_choi', 'khoa'].includes(b.trang_thai) ? b.trang_thai : null;
    if (!tt) throw new TkError(400, 'Trạng thái không hợp lệ');
    const st = [env.DB.prepare('UPDATE tai_khoan SET trang_thai = ?2 WHERE id = ?1').bind(m[1], tt)];
    if (tt === 'khoa') st.push(env.DB.prepare('DELETE FROM phien_tk WHERE tk_id = ?1').bind(m[1]));
    await env.DB.batch(st);
    return json({ok: true});
  }
  if (p === '/api/quan-tri/ma-moi' && M === 'POST') {
    await admin(req, env);
    const b = await body();
    const vai = b.vai === 'dn' ? 'dn' : 'gv', so = Math.max(1, Math.min(20, b.so | 0 || 1)), now = Date.now();
    const ds = Array.from({length: so}, () => (vai === 'dn' ? 'DN' : 'GV') + code(6));
    await env.DB.batch(ds.map(ma => env.DB.prepare('INSERT OR IGNORE INTO ma_moi (ma, vai, tao_luc) VALUES (?1, ?2, ?3)').bind(ma, vai, now)));
    return json({ma: ds, vai}, 201);
  }
  return null;
}
