/* ============================================================================
   Máy chủ Ā Bǎo 抢答 (qiǎngdá – thi giành trả lời) · Lớp đua top
   Cloudflare Workers + Durable Objects (SQLite) + D1 – chạy được trên gói 0đ.

   - /ws/<PIN>?vai=gv&khoa=<32 hex>  : giáo viên mở phòng (máy chiếu)
   - /ws/<PIN>?vai=hs                 : học sinh vào phòng
     Mỗi phòng là 1 Durable Object. Máy chủ chỉ CHUYỂN TIN có kiểm vai:
     học sinh chỉ gửi được hello/join/ans tới giáo viên, mã học sinh bị khoá
     theo kết nối (không giả danh người khác); giáo viên gửi cho cả lớp hoặc 1 em.
     Dùng WebSocket Hibernation: phòng ngủ giữa các tin, ping/pong trả tự động.
   - Số liệu phòng chơi (bảng phien_phong): mỗi lần mở phòng 1 dòng + số học sinh khác nhau đã vào.
     Chỉ con số, không PIN, không biệt danh. Quản trị xem ở /api/quan-tri/so-lieu.
   - /api/*  : kho giáo trình của giáo viên (D1), thống kê câu (không có dữ liệu học sinh),
               xuất dữ liệu cho quản trị (cần ADMIN_KEY đặt bằng `wrangler secret put`).
   Không lưu tên học sinh trên máy chủ.
   ============================================================================ */
import { DurableObject } from 'cloudflare:workers';
import { tkApi, xacMinh, xpTran, sauTran } from './tk.js';

const MAX_BODY = 300000;          // 300 KB mỗi giáo trình
const MAX_GT_PER_GV = 100;
const MAX_HS_PER_ROOM = 250;
const PIN_GIU_MS = 6 * 3600e3;    // PIN thuộc 1 giáo viên tối đa 6 giờ nếu không đóng phòng
const TZ_MS = 7 * 3600e3;          // giờ Việt Nam (UTC+7), tuần tính từ thứ Hai
const DIEU_KHOAN = '2026-11-25-nhap'; // phiên bản điều khoản giáo viên đã đồng ý

const enc = new TextEncoder();
async function sha256(s) {
  const b = await crypto.subtle.digest('SHA-256', enc.encode(s));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
}
function hex(n) { const a = new Uint8Array(n); crypto.getRandomValues(a); return [...a].map(x => x.toString(16).padStart(2, '0')).join(''); }
function json(data, status = 200) {
  return new Response(JSON.stringify(data), {status, headers: {'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store'}});
}
function corsHeaders(req, env) {
  const origin = req.headers.get('Origin');
  const self = new URL(req.url).origin;
  const allow = String(env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
  const ok = !origin || origin === self || allow.includes(origin);
  const h = {};
  if (ok && origin) {
    h['Access-Control-Allow-Origin'] = origin;
    h['Vary'] = 'Origin';
    h['Access-Control-Allow-Headers'] = 'content-type, authorization, x-admin-key';
    h['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, OPTIONS';
    h['Access-Control-Max-Age'] = '86400';
  }
  return {ok, h};
}
function withHeaders(res, h) {
  const r = new Response(res.body, res);
  for (const k in h) r.headers.set(k, h[k]);
  r.headers.set('X-Content-Type-Options', 'nosniff');
  return r;
}
async function readJson(req) {
  const len = +(req.headers.get('content-length') || 0);
  if (len > MAX_BODY) throw new HttpError(413, 'Dữ liệu quá lớn');
  const t = await req.text();
  if (t.length > MAX_BODY) throw new HttpError(413, 'Dữ liệu quá lớn');
  try { return JSON.parse(t); } catch (e) { throw new HttpError(400, 'JSON không hợp lệ'); }
}
class HttpError extends Error { constructor(s, m) { super(m); this.status = s; } }

async function teacher(req, env) {
  const m = (req.headers.get('Authorization') || '').match(/^Bearer ([a-f0-9]{16})\.([a-f0-9]{48})$/);
  if (!m) throw new HttpError(401, 'Chưa đăng ký giáo viên');
  const row = await env.DB.prepare('SELECT id, ten FROM giao_vien WHERE id = ?1 AND token_hash = ?2').bind(m[1], await sha256(m[2])).first();
  if (!row) throw new HttpError(401, 'Mã giáo viên không đúng');
  return row;
}
function countGt(d) {
  const bai = Array.isArray(d.bai) ? d.bai : [];
  let tu = 0, cau = 0;
  for (const b of bai) { tu += Array.isArray(b && b.tu) ? b.tu.length : 0; cau += Array.isArray(b && b.cau) ? b.cau.length : 0; }
  return {so_bai: bai.length, so_tu: tu, so_cau: cau};
}
const cleanText = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, n);

/* Gói bán (giá do máy chủ quyết). Giá lẻ có phép tính (31/12/2026): 1 năm = 3 × 99.000; trọn đời = 1.000 từ × 993đ;
   lớp 8 buổi = 8 × 197.000. Đổi một số thì sửa cả dòng phép tính trên membership.html và index.html.
   the: loại mã game cấp kèm. lop: gói có lớp với người thật (bắt buộc để lại liên hệ để xếp lớp).
   Đơn cũ mang gói đã bỏ (donghanh, chuyensau) vẫn đọc được: payOrder cấp mã theo GOI.the1y. */
const GOI = {
  the3m: {ten: 'Thẻ tự học 3 tháng', gia: 99000, the: 'BK3M', lop: false},
  the1y: {ten: 'Thẻ tự học 1 năm', gia: 297000, the: 'BK1Y', lop: false},
  trondoi: {ten: 'Thẻ tự học trọn đời', gia: 993000, the: 'BKTD', lop: false},   // cần nạp mã BKTD vào kho_ma TRƯỚC khi deploy (README mục F)
  lop8:  {ten: 'Lớp 8 buổi cùng Bảo', gia: 1576000, the: 'BK3M', lop: true}
};
const DEM_BUOC = ['trang', 'goi', 'qr'];   // mốc phễu trang gửi lên (tạo đơn, đã trả đếm từ don_hang)
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';   // không có O, I, 0, 1 (dễ nhầm)
function randCode(n) { const a = new Uint8Array(n); crypto.getRandomValues(a); let s = ''; for (const x of a) s += CODE_CHARS[x % CODE_CHARS.length]; return s; }
async function admin(req, env) {
  const key = req.headers.get('x-admin-key') || '';
  if (!env.ADMIN_KEY || env.ADMIN_KEY.length < 24 || (await sha256(key)) !== (await sha256(env.ADMIN_KEY))) throw new HttpError(403, 'Sai khoá quản trị');
}
/* Ghi nhận đã trả tiền và cấp 1 mã từ kho. Chạy được nhiều lần cho cùng đơn mà không cấp trùng. */
async function payOrder(env, ma, amount, nguon, maGd) {
  const d = await env.DB.prepare('SELECT ma, goi, so_tien, trang_thai FROM don_hang WHERE ma = ?1').bind(ma).first();
  if (!d) return 'khong_thay_don';
  if (d.trang_thai === 'da_tra') return 'da_tra_truoc';
  if (amount < d.so_tien) return 'thieu_tien';
  if (maGd) { const dup = await env.DB.prepare('SELECT ma FROM don_hang WHERE ma_gd = ?1').bind(maGd).first(); if (dup) return 'giao_dich_da_dung'; }
  const lock = await env.DB.prepare("UPDATE don_hang SET trang_thai = 'dang_cap' WHERE ma = ?1 AND trang_thai IN ('cho', 'huy')").bind(ma).run();
  if (!lock.meta || lock.meta.changes !== 1) return 'dang_xu_ly';
  const now = Date.now(), loai = (GOI[d.goi] || GOI.the1y).the;
  const got = await env.DB.prepare('UPDATE kho_ma SET don = ?1, cap_luc = ?2 WHERE ma = (SELECT ma FROM kho_ma WHERE loai = ?3 AND don IS NULL LIMIT 1) RETURNING ma').bind(ma, now, loai).first();
  await env.DB.prepare("UPDATE don_hang SET trang_thai = 'da_tra', ma_the = ?1, nguon = ?2, ma_gd = ?3, tra_luc = ?4 WHERE ma = ?5")
    .bind(got ? got.ma : null, nguon, maGd || null, now, ma).run();
  return got ? 'da_cap_ma' : 'het_kho_ma';
}

async function api(req, env, url) {
  const p = url.pathname.replace(/\/+$/, '');
  const M = req.method;
  if (!env.DB) throw new HttpError(503, 'Chưa gắn cơ sở dữ liệu D1');

  if (p === '/api/suc-khoe' && M === 'GET') return json({ok: true, luc: Date.now(), tk: 1});

  // Tài khoản @biệt danh + PIN, XP, bảng đua top, nhóm (src/tk.js).
  if (p === '/api/top' || p.startsWith('/api/tk') || p.startsWith('/api/nhom') || p === '/api/quan-tri/tk' || p.startsWith('/api/quan-tri/tk/') || p === '/api/quan-tri/ma-moi') {
    const r = await tkApi(req, env, url, p, M, admin);
    if (r) return r;
  }

  // Đăng ký giáo viên: bắt buộc đồng ý điều khoản (không mặc định đồng ý).
  if (p === '/api/gv' && M === 'POST') {
    const b = await readJson(req);
    const ten = cleanText(b.ten, 60);
    if (!ten) throw new HttpError(400, 'Thiếu tên giáo viên');
    if (b.dong_y !== true) throw new HttpError(400, 'Cần đồng ý điều khoản');
    const id = hex(8), token = hex(24), now = Date.now();
    await env.DB.prepare('INSERT INTO giao_vien (id, ten, token_hash, dong_y_luc, dong_y_ban, tao_luc) VALUES (?1, ?2, ?3, ?4, ?5, ?4)')
      .bind(id, ten, await sha256(token), now, DIEU_KHOAN).run();
    return json({id, token, ten, dieu_khoan: DIEU_KHOAN}, 201);
  }
  // Giáo viên tự xoá toàn bộ dữ liệu của mình.
  if (p === '/api/gv' && M === 'DELETE') {
    const g = await teacher(req, env);
    await env.DB.batch([
      env.DB.prepare('DELETE FROM thong_ke_cau WHERE gt_id IN (SELECT id FROM giao_trinh WHERE gv_id = ?1)').bind(g.id),
      env.DB.prepare('DELETE FROM giao_trinh WHERE gv_id = ?1').bind(g.id),
      env.DB.prepare('DELETE FROM giao_vien WHERE id = ?1').bind(g.id)
    ]);
    return json({ok: true});
  }
  if (p === '/api/giao-trinh' && M === 'GET') {
    const g = await teacher(req, env);
    const r = await env.DB.prepare('SELECT id, ten, ngon_ngu, so_bai, so_tu, so_cau, sua_luc FROM giao_trinh WHERE gv_id = ?1 ORDER BY sua_luc DESC').bind(g.id).all();
    return json({ds: r.results || []});
  }
  let m = p.match(/^\/api\/giao-trinh\/([a-z0-9]{6,40})$/);
  if (m) {
    const g = await teacher(req, env), id = m[1];
    if (M === 'GET') {
      const row = await env.DB.prepare('SELECT du_lieu, sua_luc FROM giao_trinh WHERE id = ?1 AND gv_id = ?2').bind(id, g.id).first();
      if (!row) throw new HttpError(404, 'Không thấy giáo trình');
      return json({du_lieu: JSON.parse(row.du_lieu), sua_luc: row.sua_luc});
    }
    if (M === 'PUT') {
      const b = await readJson(req);
      const d = b && b.du_lieu;
      if (!d || typeof d !== 'object' || !Array.isArray(d.bai)) throw new HttpError(400, 'Giáo trình không đúng định dạng');
      const ten = cleanText(d.ten || b.ten, 80) || 'Giáo trình';
      const nn = ['zh', 'en', 'vi'].includes(d.ngon_ngu) ? d.ngon_ngu : 'zh';
      const raw = JSON.stringify(d);
      if (raw.length > MAX_BODY) throw new HttpError(413, 'Giáo trình quá lớn');
      const c = countGt(d), now = Date.now();
      const n = await env.DB.prepare('SELECT COUNT(*) AS n FROM giao_trinh WHERE gv_id = ?1').bind(g.id).first();
      const exists = await env.DB.prepare('SELECT gv_id FROM giao_trinh WHERE id = ?1').bind(id).first();
      if (exists && exists.gv_id !== g.id) throw new HttpError(403, 'Mã giáo trình đã thuộc giáo viên khác');
      if (!exists && n && n.n >= MAX_GT_PER_GV) throw new HttpError(429, 'Đã đủ ' + MAX_GT_PER_GV + ' giáo trình');
      await env.DB.prepare(`INSERT INTO giao_trinh (id, gv_id, ten, ngon_ngu, so_bai, so_tu, so_cau, du_lieu, tao_luc, sua_luc)
        VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?9)
        ON CONFLICT(id) DO UPDATE SET ten = excluded.ten, ngon_ngu = excluded.ngon_ngu, so_bai = excluded.so_bai,
          so_tu = excluded.so_tu, so_cau = excluded.so_cau, du_lieu = excluded.du_lieu, sua_luc = excluded.sua_luc
        WHERE giao_trinh.gv_id = excluded.gv_id`)
        .bind(id, g.id, ten, nn, c.so_bai, c.so_tu, c.so_cau, raw, now).run();
      return json({ok: true, sua_luc: now});
    }
    if (M === 'DELETE') {
      await env.DB.batch([
        env.DB.prepare('DELETE FROM thong_ke_cau WHERE gt_id = ?1 AND ?1 IN (SELECT id FROM giao_trinh WHERE gv_id = ?2)').bind(id, g.id),
        env.DB.prepare('DELETE FROM giao_trinh WHERE id = ?1 AND gv_id = ?2').bind(id, g.id)
      ]);
      return json({ok: true});
    }
  }
  // Thống kê câu tự sinh (chỉ số lượt/đúng, không có tên học sinh).
  if (p === '/api/thong-ke' && M === 'POST') {
    const g = await teacher(req, env);
    const b = await readJson(req);
    const gt = cleanText(b.gt, 40);
    const own = gt && await env.DB.prepare('SELECT 1 AS x FROM giao_trinh WHERE id = ?1 AND gv_id = ?2').bind(gt, g.id).first();
    if (!own) throw new HttpError(403, 'Không phải giáo trình của bạn');
    const items = (Array.isArray(b.cau) ? b.cau : []).slice(0, 300)
      .map(x => ({k: cleanText(x && x.k, 100), luot: Math.max(0, Math.min(1000, x.luot | 0)), dung: Math.max(0, Math.min(1000, x.dung | 0))}))
      .filter(x => x.k.startsWith(gt + ':') && x.luot > 0 && x.dung <= x.luot);
    if (items.length) {
      const now = Date.now();
      await env.DB.batch(items.map(x => env.DB.prepare(`INSERT INTO thong_ke_cau (k, gt_id, luot, dung, sua_luc) VALUES (?1, ?2, ?3, ?4, ?5)
        ON CONFLICT(k) DO UPDATE SET luot = luot + excluded.luot, dung = dung + excluded.dung, sua_luc = excluded.sua_luc`).bind(x.k, gt, x.luot, x.dung, now)));
    }
    return json({ok: true, n: items.length});
  }
  if (p === '/api/thong-ke' && M === 'GET') {
    const g = await teacher(req, env);
    const gt = cleanText(url.searchParams.get('gt'), 40);
    const r = await env.DB.prepare('SELECT t.k, t.luot, t.dung FROM thong_ke_cau t JOIN giao_trinh g ON g.id = t.gt_id WHERE t.gt_id = ?1 AND g.gv_id = ?2').bind(gt, g.id).all();
    const out = {}; for (const x of r.results || []) out[x.k] = [x.luot, x.dung];
    return json({tk: out});
  }
  /* ----- Đơn mua thẻ / gói học: trả tiền là nhận mã -----
     Giá lấy ở máy chủ (không tin giá trình duyệt gửi lên). Nội dung chuyển khoản = mã đơn BKxxxxxx. */
  if (p === '/api/goi' && M === 'GET') return json({goi: GOI, tu_dong: !!env.SEPAY_API_KEY});
  if (p === '/api/don' && M === 'POST') {
    const b = await readJson(req);
    const g = GOI[b.goi]; if (!g) throw new HttpError(400, 'Gói không hợp lệ');
    const lien_he = g.lop ? cleanText(b.lien_he, 80) : '';
    if (g.lop && lien_he.length < 3) throw new HttpError(400, 'Gói có lớp cần tên Zalo hoặc số điện thoại để Bảo xếp lớp');
    const now = Date.now();
    await env.DB.prepare("UPDATE don_hang SET trang_thai = 'huy' WHERE trang_thai = 'cho' AND tao_luc < ?1").bind(now - 3 * 864e5).run();
    const cho = await env.DB.prepare("SELECT COUNT(*) AS n FROM don_hang WHERE trang_thai = 'cho'").first();
    if (cho && cho.n > 800) throw new HttpError(429, 'Đang có quá nhiều đơn chờ, thử lại sau');
    let ma = '';
    for (let i = 0; i < 5 && !ma; i++) { const m = 'BK' + randCode(6); const ex = await env.DB.prepare('SELECT 1 AS x FROM don_hang WHERE ma = ?1').bind(m).first(); if (!ex) ma = m; }
    if (!ma) throw new HttpError(500, 'Chưa tạo được mã đơn, thử lại');
    const khoa = hex(16);
    await env.DB.prepare("INSERT INTO don_hang (ma, khoa, goi, so_tien, lien_he, trang_thai, tao_luc) VALUES (?1, ?2, ?3, ?4, ?5, 'cho', ?6)")
      .bind(ma, khoa, b.goi, g.gia, lien_he || null, now).run();
    return json({ma, khoa, goi: b.goi, ten: g.ten, so_tien: g.gia, noi_dung: ma, tu_dong: !!env.SEPAY_API_KEY}, 201);
  }
  m = p.match(/^\/api\/don\/(BK[A-Z0-9]{6})$/);
  if (m && M === 'GET') {
    const row = await env.DB.prepare('SELECT ma, goi, so_tien, trang_thai, ma_the, tao_luc, tra_luc FROM don_hang WHERE ma = ?1 AND khoa = ?2')
      .bind(m[1], String(url.searchParams.get('k') || '')).first();
    if (!row) throw new HttpError(404, 'Không thấy đơn');
    return json(Object.assign(row, {ten: (GOI[row.goi] || {}).ten || row.goi, tu_dong: !!env.SEPAY_API_KEY}));
  }
  /* Phễu bán thẻ (15/12): trang gửi 1 mốc, máy chủ cộng 1 vào ô (ngày giờ VN, mốc). Body text/plain để sendBeacon không cần hỏi trước CORS. */
  if (p === '/api/dem' && M === 'POST') {
    const b = await readJson(req);
    const buoc = String(b && b.b || '');
    if (!DEM_BUOC.includes(buoc)) throw new HttpError(400, 'Mốc không hợp lệ');
    const ngay = new Date(Date.now() + TZ_MS).toISOString().slice(0, 10);
    await env.DB.prepare('INSERT INTO dem_ngay (ngay, buoc, n) VALUES (?1, ?2, 1) ON CONFLICT(ngay, buoc) DO UPDATE SET n = n + 1').bind(ngay, buoc).run();
    return new Response(null, {status: 204});
  }
  // Webhook SePay: ngân hàng báo tiền vào → khớp mã đơn trong nội dung → cấp mã ngay.
  if (p === '/api/sepay' && M === 'POST') {
    if (!env.SEPAY_API_KEY || (req.headers.get('Authorization') || '') !== 'Apikey ' + env.SEPAY_API_KEY) throw new HttpError(401, 'Sai khoá webhook');
    const b = await readJson(req);
    if (b.transferType !== 'in') return json({success: true, bo_qua: 'không phải tiền vào'});
    const noi = String(b.content || b.description || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    const mm = noi.match(/BK[A-HJ-NP-Z2-9]{6}/);
    if (!mm) return json({success: true, bo_qua: 'không có mã đơn'});
    const r = await payOrder(env, mm[0], Number(b.transferAmount) || 0, 'sepay', String(b.id || b.referenceCode || ''));
    return json({success: true, ket_qua: r});
  }
  // Quản trị: xem đơn, xác nhận đã nhận tiền (khi chưa nối SePay), xem kho mã.
  if (p.startsWith('/api/quan-tri/')) await admin(req, env);
  if (p === '/api/quan-tri/don' && M === 'GET') {
    const r = await env.DB.prepare('SELECT ma, goi, so_tien, lien_he, trang_thai, ma_the, nguon, tao_luc, tra_luc FROM don_hang ORDER BY tao_luc DESC LIMIT 200').all();
    const k = await env.DB.prepare('SELECT loai, COUNT(*) AS con FROM kho_ma WHERE don IS NULL GROUP BY loai').all();
    const con = {}; for (const x of k.results || []) con[x.loai] = x.con;
    return json({don: r.results || [], kho_con: con, tu_dong: !!env.SEPAY_API_KEY});
  }
  m = p.match(/^\/api\/quan-tri\/don\/(BK[A-Z0-9]{6})\/xac-nhan$/);
  if (m && M === 'POST') {
    const row = await env.DB.prepare('SELECT so_tien FROM don_hang WHERE ma = ?1').bind(m[1]).first();
    if (!row) throw new HttpError(404, 'Không thấy đơn');
    return json({ket_qua: await payOrder(env, m[1], row.so_tien, 'quan_tri', 'qt-' + m[1])});
  }
  // Quản trị: phễu bán thẻ theo ngày. ?ngay=14 → 14 ngày gần nhất: trang → goi → qr → tạo đơn → đã trả.
  if (p === '/api/quan-tri/pheu' && M === 'GET') {
    const ngay = Math.max(1, Math.min(90, +url.searchParams.get('ngay') || 14));
    const now = Date.now(), vn = t => new Date(t + TZ_MS).toISOString().slice(0, 10), tu = vn(now - (ngay - 1) * 864e5);
    const d = await env.DB.prepare('SELECT ngay, buoc, n FROM dem_ngay WHERE ngay >= ?1').bind(tu).all();
    const o = await env.DB.prepare('SELECT tao_luc, tra_luc, trang_thai FROM don_hang WHERE tao_luc >= ?1').bind(now - (ngay + 1) * 864e5).all();
    const rows = {};
    for (let i = ngay - 1; i >= 0; i--) rows[vn(now - i * 864e5)] = {trang: 0, goi: 0, qr: 0, don: 0, tra: 0};
    for (const x of d.results || []) if (rows[x.ngay]) rows[x.ngay][x.buoc] = x.n;
    for (const x of o.results || []) {
      const a = rows[vn(x.tao_luc)]; if (a) a.don++;
      if (x.trang_thai === 'da_tra' && x.tra_luc) { const b = rows[vn(x.tra_luc)]; if (b) b.tra++; }
    }
    const tong = {trang: 0, goi: 0, qr: 0, don: 0, tra: 0};
    for (const k in rows) for (const b in tong) tong[b] += rows[k][b];
    return json({ngay, tong, theo_ngay: Object.keys(rows).map(k => Object.assign({ngay: k}, rows[k]))});
  }
  // Quản trị: số liệu phòng chơi (V7 mục 2). ?ngay=7 → khoảng N ngày gần nhất + 6 tuần (thứ Hai–Chủ nhật, giờ VN).
  if (p === '/api/quan-tri/so-lieu' && M === 'GET') {
    const now = Date.now(), ngay = Math.max(1, Math.min(90, +url.searchParams.get('ngay') || 7));
    const d0 = new Date(now + TZ_MS); d0.setUTCHours(0, 0, 0, 0);
    const tuan0 = d0.getTime() - ((d0.getUTCDay() + 6) % 7) * 864e5 - TZ_MS;   // 00:00 thứ Hai tuần này (giờ VN)
    const tu = Math.min(now - ngay * 864e5, tuan0 - 5 * 7 * 864e5);
    const r = await env.DB.prepare('SELECT gv, mo_luc, so_hs FROM phien_phong WHERE mo_luc >= ?1').bind(tu).all();
    const rows = r.results || [];
    const gom = list => {
      const gv = new Set(), gvHs = new Set(); let hs = 0, coHs = 0;
      for (const x of list) { gv.add(x.gv); hs += x.so_hs; if (x.so_hs > 0) { coHs++; gvHs.add(x.gv); } }
      return {so_gv: gv.size, so_gv_co_hs: gvHs.size, so_phong: list.length, so_phong_co_hs: coHs, luot_hs: hs};
    };
    const vn = t => new Date(t + TZ_MS).toISOString().slice(0, 10);
    const tuan = [];
    for (let i = 5; i >= 0; i--) {
      const a = tuan0 - i * 7 * 864e5, b = a + 7 * 864e5;
      tuan.push(Object.assign({tu: vn(a), den: vn(b - 1)}, gom(rows.filter(x => x.mo_luc >= a && x.mo_luc < b))));
    }
    const kc = now - ngay * 864e5;
    return json({luc: now, ngay, gan_day: Object.assign({tu: vn(kc), den: vn(now)}, gom(rows.filter(x => x.mo_luc >= kc))), tuan});
  }
  // Quản trị: xuất toàn bộ kho giáo trình. Khoá đặt bằng `wrangler secret put ADMIN_KEY`.
  if (p === '/api/quan-tri/xuat' && M === 'GET') {
    const gv = await env.DB.prepare('SELECT id, ten, dong_y_luc, dong_y_ban, tao_luc FROM giao_vien ORDER BY tao_luc').all();
    const gt = await env.DB.prepare('SELECT id, gv_id, ten, ngon_ngu, so_bai, so_tu, so_cau, du_lieu, tao_luc, sua_luc FROM giao_trinh ORDER BY sua_luc DESC').all();
    const tk = await env.DB.prepare('SELECT k, gt_id, luot, dung FROM thong_ke_cau').all();
    return json({xuat_luc: Date.now(), giao_vien: gv.results || [], giao_trinh: (gt.results || []).map(x => Object.assign({}, x, {du_lieu: JSON.parse(x.du_lieu)})), thong_ke: tk.results || []});
  }
  throw new HttpError(404, 'Không có đường dẫn này');
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const {ok, h} = corsHeaders(req, env);
    if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/ws/')) {
      if (req.method === 'OPTIONS') return new Response(null, {status: ok ? 204 : 403, headers: h});
      if (!ok) return json({loi: 'Nguồn không được phép'}, 403);
      if (url.pathname.startsWith('/ws/')) {
        const pin = url.pathname.slice(4);
        if (!/^\d{6}$/.test(pin)) return json({loi: 'PIN gồm 6 số'}, 400);
        if (req.headers.get('Upgrade') !== 'websocket') return json({loi: 'Cần WebSocket'}, 426);
        return env.ROOM.get(env.ROOM.idFromName(pin)).fetch(req);
      }
      try { return withHeaders(await api(req, env, url), h); }
      catch (e) { return withHeaders(json({loi: e.status ? e.message : 'Lỗi máy chủ'}, e.status || 500), h); }
    }
    if (env.ASSETS) return env.ASSETS.fetch(req);
    return new Response('Không tìm thấy', {status: 404});
  }
};

/* ---------- Phòng chơi: 1 Durable Object / 1 PIN ---------- */
export class Room extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('{"t":"ping"}', '{"t":"pong"}'));
  }
  async fetch(req) {
    const url = new URL(req.url);
    const vai = url.searchParams.get('vai') === 'gv' ? 'gv' : 'hs';
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    if (vai === 'gv') {
      const khoa = url.searchParams.get('khoa') || '';
      if (!/^[a-f0-9]{32}$/.test(khoa)) return json({loi: 'Khoá phòng không hợp lệ'}, 400);
      const may = url.searchParams.get('may') || '';
      const saved = await this.ctx.storage.get('khoa');
      const luc = (await this.ctx.storage.get('luc')) || 0;
      this.ctx.acceptWebSocket(server, ['gv']);
      server.serializeAttachment({vai: 'gv'});
      if (saved && saved !== khoa && Date.now() - luc < PIN_GIU_MS) {
        server.send('{"t":"pin_trung"}');
        server.close(4001, 'pin');
        return new Response(null, {status: 101, webSocket: client});
      }
      for (const s of this.ctx.getWebSockets('gv')) if (s !== server) { try { s.close(4002, 'thay'); } catch (e) {} }
      if (saved !== khoa || !(await this.ctx.storage.get('phien'))) await this.newPhien(/^[a-f0-9]{32}$/.test(may) ? may : khoa);
      await this.ctx.storage.put({khoa, luc: Date.now()});
      server.send('{"t":"san_sang"}');
      this.toHs('{"t":"gv_lai"}');
      return new Response(null, {status: 101, webSocket: client});
    }
    this.ctx.acceptWebSocket(server, ['hs']);
    server.serializeAttachment({vai: 'hs', pid: null, w: 0, w0: 0});
    if (this.ctx.getWebSockets('hs').length > MAX_HS_PER_ROOM) { server.send('{"t":"day"}'); server.close(4003, 'day'); }
    return new Response(null, {status: 101, webSocket: client});
  }
  /* Số liệu: mỗi lần mở phòng mới (khoá mới) là 1 phiên. Lỗi D1 không làm hỏng phòng chơi. */
  async newPhien(may) {
    const id = hex(12);
    const cu = [...(await this.ctx.storage.list({prefix: 'hs:'})).keys()];
    for (let i = 0; i < cu.length; i += 128) await this.ctx.storage.delete(cu.slice(i, i + 128));
    await this.ctx.storage.put('phien', id);
    if (!this.env.DB) return;
    try { await this.env.DB.prepare('INSERT INTO phien_phong (id, gv, mo_luc, so_hs) VALUES (?1, ?2, ?3, 0)').bind(id, await sha256('bk-lop-gv:' + may), Date.now()).run(); } catch (e) {}
  }
  async countHs(pid) {
    const id = await this.ctx.storage.get('phien');
    if (!id || await this.ctx.storage.get('hs:' + pid)) return;
    await this.ctx.storage.put('hs:' + pid, 1);
    if (!this.env.DB) return;
    try { await this.env.DB.prepare('UPDATE phien_phong SET so_hs = so_hs + 1 WHERE id = ?1 AND so_hs < ?2').bind(id, MAX_HS_PER_ROOM).run(); } catch (e) {}
  }
  toHs(msg, pid) {
    for (const s of this.ctx.getWebSockets('hs')) {
      if (pid) { const a = s.deserializeAttachment(); if (!a || a.pid !== pid) continue; }
      try { s.send(msg); } catch (e) {}
    }
  }
  toGv(msg) { for (const s of this.ctx.getWebSockets('gv')) { try { s.send(msg); } catch (e) {} } }
  async webSocketMessage(ws, raw) {
    if (typeof raw !== 'string' || raw.length > 20000) return;
    let m; try { m = JSON.parse(raw); } catch (e) { return; }
    if (!m || typeof m !== 'object' || typeof m.t !== 'string') return;
    const a = ws.deserializeAttachment() || {};
    if (a.vai === 'gv') {
      // Tài khoản giáo viên/doanh nghiệp đã duyệt mở phòng → "phòng chính thức" (đủ XP). Không chuyển tin này cho học sinh.
      if (m.t === 'tk') {
        const t = await xacMinh(this.env, m.tk);
        const ct = !!(t && (t.vai === 'gv' || t.vai === 'dn') && t.trang_thai === 'ok');
        if (ct) await this.ctx.storage.put('gv_tk', t.id); else await this.ctx.storage.delete('gv_tk');
        try { ws.send(JSON.stringify({t: 'tk_ok', chinh_thuc: ct, handle: t ? t.handle : null})); } catch (e) {}
        return;
      }
      if (typeof m.to === 'string') this.toHs(raw, m.to); else this.toHs(raw);
      if (m.t === 'q' && !m.to && (m.qi | 0) === 0 && await this.ctx.storage.get('da_het')) {
        await this.ctx.storage.put({tran: ((await this.ctx.storage.get('tran')) || 0) + 1, da_het: false});
      }
      if (m.t === 'het' && !m.to) await this.ketThuc(m);
      if (m.t === 'dong') await this.ctx.storage.deleteAll();
      return;
    }
    if (m.t !== 'hello' && m.t !== 'join' && m.t !== 'ans') return;
    const pid = m.t === 'hello' ? m.from : m.pid;
    if (typeof pid !== 'string' || !/^[A-Za-z0-9_-]{4,40}$/.test(pid)) return;
    const now = Date.now();
    if (!a.w0 || now - a.w0 > 10000) { a.w0 = now; a.w = 0; }
    a.w++;
    if (!a.pid) a.pid = pid;
    ws.serializeAttachment(a);
    if (a.pid !== pid || a.w > 40) return;           // chặn giả danh, chặn gửi dồn
    // Học viên đã đăng nhập baokhua.com: gắn tài khoản vào kết nối để máy chủ tự cộng XP khi hết trận.
    if (m.t === 'hello' && typeof m.tk === 'string' && m.tk.length < 90 && a.tkf !== m.tk.slice(-16)) {
      const t = await xacMinh(this.env, m.tk);
      a.tk = t ? t.id : null; a.th = t ? t.handle : null; a.tkf = m.tk.slice(-16);
      ws.serializeAttachment(a);
      try { ws.send(JSON.stringify(t ? {t: 'tk_ok', handle: t.handle} : {t: 'tk_sai'})); } catch (e) {}
    }
    if (!this.ctx.getWebSockets('gv').length) { if (m.t === 'hello') ws.send('{"t":"khong_gv"}'); return; }
    const out = m.t === 'hello' ? {t: 'hello', from: pid}
      : m.t === 'join' ? Object.assign({t: 'join', pid, ten: String(m.ten == null ? '' : m.ten).slice(0, 40)}, a.th ? {th: a.th} : {})
      : {t: 'ans', pid, qi: m.qi | 0, chon: m.chon | 0};
    this.toGv(JSON.stringify(out));
    if (m.t === 'join') await this.countHs(pid);
  }
  /* Hết trận: cộng XP cho học viên đã đăng nhập (mỗi tài khoản 1 lần mỗi trận, có trần mỗi ngày). */
  async ketThuc(m) {
    if (!this.env.DB || !m.res || typeof m.res !== 'object') return;
    const s = await this.ctx.storage.get(['khoa', 'tran', 'gv_tk']);
    const khoa = s.get('khoa'); if (!khoa) return;
    const ref = 'lop:' + String(khoa).slice(0, 16) + ':' + (s.get('tran') || 0);
    await this.ctx.storage.put('da_het', true);
    const n = Math.min(MAX_HS_PER_ROOM, Object.keys(m.res).length), nq = Math.max(1, Math.min(40, m.nq | 0)), ct = !!s.get('gv_tk');
    const seen = new Set();
    for (const ws of this.ctx.getWebSockets('hs')) {
      let a; try { a = ws.deserializeAttachment() || {}; } catch (e) { continue; }
      if (!a.tk || seen.has(a.tk)) continue;
      const r = m.res[a.pid]; if (!Array.isArray(r)) continue;
      seen.add(a.tk);
      try { const out = await sauTran(this.env, a.tk, xpTran(r, n, nq, ct), ref); out.chinh_thuc = ct; ws.send(JSON.stringify(out)); } catch (e) {}
    }
  }
  async webSocketClose(ws, code) {
    const a = ws.deserializeAttachment() || {};
    if (a.vai === 'gv') {
      if (!this.ctx.getWebSockets('gv').some(s => s !== ws)) this.toHs('{"t":"gv_mat"}');
    } else if (a.pid) {
      // Học viên đã nối lại bằng kết nối mới (đổi mạng) thì không báo rời phòng.
      const con = this.ctx.getWebSockets('hs').some(s => { if (s === ws) return false; try { return (s.deserializeAttachment() || {}).pid === a.pid; } catch (e) { return false; } });
      if (!con) this.toGv(JSON.stringify({t: 'roi', pid: a.pid}));
    }
    try { ws.close(code === 1005 || code === 1006 ? 1000 : code, 'bye'); } catch (e) {}
  }
  async webSocketError(ws) { return this.webSocketClose(ws, 1011); }
}
