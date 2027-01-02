#!/usr/bin/env node
/* Tạo kho mã thẻ game mới cho luồng "trả tiền là nhận mã".
   - Mã gốc (BK1Y-XXXX-XXXX / BK3M-XXXX-XXXX) chỉ ghi ra tệp SQL ở NGOÀI repo, rồi nạp lên D1:
       node tools/lop-server/tao-ma.mjs --loai BK1Y --so 200 --sql /duong/dan/ngoai/repo/kho.sql
       npx wrangler d1 execute baokhua-lop --remote --file /duong/dan/ngoai/repo/kho.sql   (rồi XOÁ tệp kho.sql)
   - Game chỉ giữ dấu băm (SHA-256 của CARD_SALT + mã, 16 ký tự đầu) – thêm `--them-vao-game` để
     chèn dấu băm mới vào CARD_HASHES trong hotel/index.html (giống 300 mã cũ).
   - Mã trọn đời BKTD (từ 30/12/2026): mã quà kèm gói 1-1 do Bảo gửi tay thì KHÔNG nạp D1 (mã bán trên trang thì tạo lô riêng bằng --sql như trên). Mã quà dùng `--ds <tệp ngoài repo>`
     thay cho --sql để lấy danh sách mã, mỗi dòng một mã, rồi chép vào Google Sheet riêng của Bảo và xoá tệp.
   Bộ chữ không có O, I, 0, 1 – khớp lời nhắc trong game. */
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash, randomInt } from 'node:crypto';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const GAME = resolve(ROOT, 'hotel/index.html');
const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const loai = arg('--loai') || 'BK1Y', so = Math.min(2000, parseInt(arg('--so') || '100', 10)), dsPath = arg('--ds'), sqlPath = arg('--sql') || dsPath;
if (!['BK1Y', 'BK3M', 'BKTD'].includes(loai)) { console.error('Loại mã: BK1Y, BK3M hoặc BKTD (trọn đời)'); process.exit(1); }
if (!sqlPath) { console.error('Cần --sql <tệp ngoài repo> hoặc --ds <tệp ngoài repo>'); process.exit(1); }
const sqlAbs = resolve(sqlPath);
if (sqlAbs.startsWith(ROOT + '/')) { console.error('Không ghi mã gốc vào trong repo. Chọn đường dẫn ngoài ' + ROOT); process.exit(1); }

let game = readFileSync(GAME, 'utf8');
const salt = (game.match(/const CARD_SALT = '([0-9a-f]+)'/) || [])[1];
const setM = game.match(/const CARD_HASHES = new Set\('([0-9a-f ]+)'\.split\(' '\)\);/);
if (!salt || !setM) { console.error('Không đọc được CARD_SALT / CARD_HASHES trong hotel/index.html'); process.exit(1); }
const have = new Set(setM[1].split(' '));
const hash = c => createHash('sha256').update(salt + c).digest('hex').slice(0, 16);
const part = () => Array.from({length: 4}, () => CHARS[randomInt(CHARS.length)]).join('');
const codes = [], hashes = [];
while (codes.length < so) {
  const c = `${loai}-${part()}-${part()}`, h = hash(c);
  if (have.has(h)) continue;
  have.add(h); codes.push(c); hashes.push(h);
}
writeFileSync(sqlAbs, dsPath ? codes.join('\n') + '\n' : codes.map(c => `INSERT OR IGNORE INTO kho_ma (ma, loai) VALUES ('${c}', '${loai}');`).join('\n') + '\n', {mode: 0o600});
console.log(`Đã tạo ${codes.length} mã ${loai}. Mã gốc, giữ kín: ${sqlAbs}`);
if (process.argv.includes('--them-vao-game')) {
  game = game.replace(setM[0], `const CARD_HASHES = new Set('${setM[1]} ${hashes.join(' ')}'.split(' '));`);
  writeFileSync(GAME, game);
  console.log(`Đã thêm ${hashes.length} dấu băm vào hotel/index.html (tổng ${have.size}).`);
} else console.log('Chưa sửa game. Thêm --them-vao-game để chèn dấu băm.');
