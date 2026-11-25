/* ============================================================================
   Máy chủ Ā Bǎo 抢答 (qiǎngdá – thi giành trả lời) · Lớp đua top
   Cloudflare Workers + Durable Objects (SQLite) + D1 – chạy được trên gói 0đ.

   - /ws/<PIN>?vai=gv&khoa=<32 hex>  : giáo viên mở phòng (máy chiếu)
   - /ws/<PIN>?vai=hs                 : học sinh vào phòng
     Mỗi phòng là 1 Durable Object. Máy chủ chỉ CHUYỂN TIN có kiểm vai:
     học sinh chỉ gửi được hello/join/ans tới giáo viên, mã học sinh bị khoá
     theo kết nối (không giả danh người khác); giáo viên gửi cho cả lớp hoặc 1 em.
     Dùng WebSocket Hibernation: phòng ngủ giữa các tin, ping/pong trả tự động.
   - /api/*  : kho giáo trình của giáo viên (D1), thống kê câu (không có dữ liệu học sinh),
               xuất dữ liệu cho quản trị (cần ADMIN_KEY đặt bằng `wrangler secret put`).
   Không lưu tên học sinh trên máy chủ.
   ============================================================================ */
import { DurableObject } from 'cloudflare:workers';

const MAX_BODY = 300000;          // 300 KB mỗi giáo trình
const MAX_GT_PER_GV = 100;
const MAX_HS_PER_ROOM = 250;
const PIN_GIU_MS = 6 * 3600e3;    // PIN thuộc 1 giáo viên tối đa 6 giờ nếu không đóng phòng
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

async function api(req, env, url) {
  const p = url.pathname.replace(/\/+$/, '');
  const M = req.method;
  if (!env.DB) throw new HttpError(503, 'Chưa gắn cơ sở dữ liệu D1');

  if (p === '/api/suc-khoe' && M === 'GET') return json({ok: true, luc: Date.now()});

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
  // Quản trị: xuất toàn bộ kho giáo trình. Khoá đặt bằng `wrangler secret put ADMIN_KEY`.
  if (p === '/api/quan-tri/xuat' && M === 'GET') {
    const key = req.headers.get('x-admin-key') || '';
    if (!env.ADMIN_KEY || env.ADMIN_KEY.length < 24 || (await sha256(key)) !== (await sha256(env.ADMIN_KEY))) throw new HttpError(403, 'Sai khoá quản trị');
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
      if (typeof m.to === 'string') this.toHs(raw, m.to); else this.toHs(raw);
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
    if (!this.ctx.getWebSockets('gv').length) { if (m.t === 'hello') ws.send('{"t":"khong_gv"}'); return; }
    const out = m.t === 'hello' ? {t: 'hello', from: pid}
      : m.t === 'join' ? {t: 'join', pid, ten: String(m.ten == null ? '' : m.ten).slice(0, 40)}
      : {t: 'ans', pid, qi: m.qi | 0, chon: m.chon | 0};
    this.toGv(JSON.stringify(out));
  }
  async webSocketClose(ws, code) {
    const a = ws.deserializeAttachment() || {};
    if (a.vai === 'gv') {
      if (!this.ctx.getWebSockets('gv').some(s => s !== ws)) this.toHs('{"t":"gv_mat"}');
    } else if (a.pid) {
      this.toGv(JSON.stringify({t: 'roi', pid: a.pid}));
    }
    try { ws.close(code === 1005 || code === 1006 ? 1000 : code, 'bye'); } catch (e) {}
  }
  async webSocketError(ws) { return this.webSocketClose(ws, 1011); }
}
