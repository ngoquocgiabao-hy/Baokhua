/* Cầu nối bình luận LIVE → màn Ā Bǎo LIVE (live/index.html) và Khách sạn LIVE (live/khachsan.html). Chạy trên Mac của Bảo, không chạy trên máy chủ nào khác.
   - Mở http://127.0.0.1:8790/live/ (chỉ máy này vào được) và WebSocket ws://127.0.0.1:8790/ws cho trang.
   - Có tên kênh TikTok thì đọc bình luận LIVE của kênh đó bằng thư viện cộng đồng tiktok-live-connector (KHÔNG phải API chính thức
     của TikTok; chỉ cần tên kênh công khai, không cần mật khẩu; thư viện gọi máy chủ ký Euler Stream). TikTok đổi giao thức thì
     có thể ngừng chạy: màn LIVE vẫn chạy, chỉ không nhận bình luận.
   - Gõ vào cửa sổ Terminal rồi Enter = gửi thử một bình luận tên "Bảo".
   Cài 1 lần:  cd tools/live && npm install
   Chạy:       node tools/live/bridge.mjs tenkenh        (không có tên kênh: chỉ mở trang, bình luận gõ từ Terminal)
   Tuỳ chọn:   --port 8790   · biến môi trường EULER_API_KEY (nếu có, KHÔNG ghi vào repo)
   Kiểm thử:   node tools/test/live.js tools/test/out --bridge                                                          */
import http from 'http';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import readline from 'readline';
import { fileURLToPath } from 'url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..');
const args = process.argv.slice(2);
const opt = k => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const PORT = +(opt('--port') || 8790);
const USER = (args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--port') || '').replace(/^@/, '').replace(/^https?:\/\/(www\.)?tiktok\.com\/@/, '').split(/[/?]/)[0];
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css',
  '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.mp4': 'video/mp4', '.webm': 'video/webm' };

/* ---------- máy chủ tĩnh (chỉ đọc tệp trong repo, chỉ nghe 127.0.0.1) ---------- */
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p === '/') { res.writeHead(302, { Location: '/live/' }); return res.end(); }
  if (p.endsWith('/')) p += 'index.html';
  const f = path.normalize(path.join(ROOT, p));
  if (!f.startsWith(ROOT + path.sep) || /[\\/]\.(git|env)/.test(f) || f.includes(`${path.sep}node_modules${path.sep}`)) { res.writeHead(403); return res.end(); }
  fs.readFile(f, (err, buf) => {
    if (err) { res.writeHead(404); return res.end('404'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(buf);
  });
});

/* ---------- WebSocket tối giản (chỉ khung chữ), khỏi cài thêm gói ---------- */
const clients = new Set();
function frame(str) {
  const b = Buffer.from(str), n = b.length;
  const head = n < 126 ? Buffer.from([0x81, n]) : n < 65536 ? Buffer.from([0x81, 126, n >> 8, n & 255]) : (() => { const h = Buffer.alloc(10); h[0] = 0x81; h[1] = 127; h.writeBigUInt64BE(BigInt(n), 2); return h; })();
  return Buffer.concat([head, b]);
}
function broadcast(obj) { const f = frame(JSON.stringify(obj)); for (const s of clients) try { s.write(f); } catch (e) {} }
server.on('upgrade', (req, sock) => {
  if (new URL(req.url, 'http://x').pathname !== '/ws' || !req.headers['sec-websocket-key']) return sock.destroy();
  const acc = crypto.createHash('sha1').update(req.headers['sec-websocket-key'] + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
  sock.write(`HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${acc}\r\n\r\n`);
  clients.add(sock);
  sock.write(frame(JSON.stringify(status)));
  let buf = Buffer.alloc(0);
  sock.on('data', d => {
    buf = Buffer.concat([buf, d]);
    while (buf.length >= 2) {
      const op = buf[0] & 15, masked = buf[1] & 128; let len = buf[1] & 127, off = 2;
      if (len === 126) { if (buf.length < 4) return; len = buf.readUInt16BE(2); off = 4; } else if (len === 127) { if (buf.length < 10) return; len = Number(buf.readBigUInt64BE(2)); off = 10; }
      const need = off + (masked ? 4 : 0) + len; if (buf.length < need) return;
      const mask = masked ? buf.slice(off, off + 4) : null, data = buf.slice(off + (masked ? 4 : 0), need);
      if (mask) for (let i = 0; i < data.length; i++) data[i] ^= mask[i & 3];
      buf = buf.slice(need);
      if (op === 8) { clients.delete(sock); return sock.end(); }
      if (op === 9) { sock.write(Buffer.concat([Buffer.from([0x8a, data.length]), data])); continue; }
      if (op === 1) {   // trang hoặc bài kiểm thử gửi bình luận thử: {t:'inject', n, c}
        try { const m = JSON.parse(data.toString()); if (m.t === 'inject' && m.c) chat('local_' + (m.n || 'bao'), m.n || 'Bảo', String(m.c).slice(0, 120)); } catch (e) {}
      }
    }
  });
  const bye = () => clients.delete(sock); sock.on('close', bye); sock.on('error', bye);
});

let status = { t: 'status', ok: !USER, msg: USER ? 'đang vào LIVE @' + USER : 'gõ thử từ Terminal' };
const setStatus = (ok, msg) => { status = { t: 'status', ok, msg }; broadcast(status); console.log((ok ? '● ' : '○ ') + msg); };
function chat(id, n, c) { broadcast({ t: 'chat', id, n, c }); if (process.env.BK_LIVE_LOG) console.log(`${n}: ${c}`); }

/* ---------- đọc bình luận TikTok LIVE (thư viện cộng đồng, cài bằng npm install) ---------- */
async function tiktok() {
  let lib;
  try { lib = await import('tiktok-live-connector'); }
  catch (e) { setStatus(false, 'chưa cài thư viện: cd tools/live && npm install'); return; }
  const { TikTokLiveConnection, WebcastEvent } = lib;
  const ev = k => (WebcastEvent && WebcastEvent[k]) || k.toLowerCase();
  const who = d => { const u = d.user || d; return { id: u.uniqueId || u.userId || 'an', n: u.nickname || u.uniqueId || 'bạn' }; };
  let wait = 15000;
  const go = () => {
    const conn = new TikTokLiveConnection(USER, process.env.EULER_API_KEY ? { signApiKey: process.env.EULER_API_KEY, apiKey: process.env.EULER_API_KEY } : {});
    conn.on(ev('CHAT'), d => { const u = who(d); if (d.comment) chat(u.id, u.n, String(d.comment).slice(0, 120)); });
    conn.on(ev('FOLLOW'), d => { const u = who(d); broadcast({ t: 'follow', id: u.id, n: u.n }); });
    conn.on(ev('SHARE'), d => { const u = who(d); broadcast({ t: 'share', id: u.id, n: u.n }); });
    conn.on(ev('GIFT'), d => { if (d.giftType === 1 && !d.repeatEnd) return; const u = who(d); broadcast({ t: 'gift', id: u.id, n: u.n }); });   // quà chỉ để cảm ơn, không cộng điểm
    conn.on(ev('STREAM_END'), () => { setStatus(false, 'LIVE đã tắt, chờ mở lại'); setTimeout(go, wait); });
    conn.on('disconnected', () => { setStatus(false, 'mất nối, thử lại sau ' + wait / 1000 + ' giây'); setTimeout(go, wait); });
    conn.connect().then(s => { wait = 15000; setStatus(true, `đang đọc bình luận LIVE @${USER} (phòng ${s.roomId})`); })
      .catch(e => { setStatus(false, `chưa vào được LIVE @${USER}: ${String(e && e.message || e).slice(0, 80)}`); wait = Math.min(120000, wait * 1.5); setTimeout(go, wait); });
  };
  go();
}

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Ā Bǎo LIVE: mở http://127.0.0.1:${PORT}/live/  (OBS: Nguồn trình duyệt 1080×1920, đúng địa chỉ này)`);
  console.log(`Khách sạn LIVE (phố 3D): http://127.0.0.1:${PORT}/live/khachsan.html  (OBS: bật tăng tốc phần cứng cho nguồn trình duyệt)`);
  console.log('Gõ một dòng rồi Enter để gửi thử bình luận tên "Bảo". Ctrl+C để dừng.');
  if (USER) tiktok();
});
readline.createInterface({ input: process.stdin }).on('line', l => { l = l.trim(); if (l) chat('local_bao', 'Bảo', l); });
