// Số liệu phòng chơi Lớp đua top (Hiến chương V7 mục 2) – chỉ in con số, không PIN, không biệt danh.
// Dùng: ADMIN_KEY=... node tools/lop-server/so-lieu.mjs [số ngày, mặc định 7] [địa chỉ máy chủ]
// Khoá đặt trong biến môi trường, KHÔNG dán vào chat, KHÔNG commit.
const ngay = +process.argv[2] || 7;
const B = process.argv[3] || process.env.LOP_SERVER || 'https://baokhua-lop.lop-server.workers.dev';
if (!process.env.ADMIN_KEY) { console.error('Thiếu biến môi trường ADMIN_KEY'); process.exit(2); }
const r = await fetch(B + '/api/quan-tri/so-lieu?ngay=' + ngay, {headers: {'x-admin-key': process.env.ADMIN_KEY}});
const j = await r.json().catch(() => ({}));
if (!r.ok) { console.error('Lỗi', r.status, j.loi || ''); process.exit(1); }
const g = j.gan_day;
console.log(`${ngay} ngày gần nhất (${g.tu} → ${g.den}): ${g.so_gv} giáo viên mở ít nhất 1 phòng (${g.so_gv_co_hs} có học sinh vào), ${g.so_phong} phòng, ${g.luot_hs} lượt học sinh vào phòng.`);
for (const t of j.tuan) console.log(`  Tuần ${t.tu} → ${t.den}: ${t.so_gv} GV · ${t.so_phong} phòng · ${t.luot_hs} lượt HS`);
