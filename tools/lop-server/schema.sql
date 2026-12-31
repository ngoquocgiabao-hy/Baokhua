-- Kho giáo trình Ā Bǎo 抢答 (Cloudflare D1). Không có bảng học sinh: máy chủ không lưu tên học sinh.
CREATE TABLE IF NOT EXISTS giao_vien (
  id          TEXT PRIMARY KEY,        -- 16 hex
  ten         TEXT NOT NULL,           -- tên hiển thị giáo viên tự nhập
  token_hash  TEXT NOT NULL,           -- SHA-256 của mã bí mật (mã gốc chỉ nằm trên máy giáo viên)
  dong_y_luc  INTEGER NOT NULL,        -- thời điểm bấm đồng ý điều khoản (bằng chứng đồng ý)
  dong_y_ban  TEXT NOT NULL,           -- phiên bản điều khoản đã đồng ý
  tao_luc     INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS giao_trinh (
  id        TEXT PRIMARY KEY,
  gv_id     TEXT NOT NULL,
  ten       TEXT NOT NULL,
  ngon_ngu  TEXT NOT NULL,
  so_bai    INTEGER NOT NULL DEFAULT 0,
  so_tu     INTEGER NOT NULL DEFAULT 0,
  so_cau    INTEGER NOT NULL DEFAULT 0,
  du_lieu   TEXT NOT NULL,             -- JSON giáo trình (bài, từ vựng, mẫu câu)
  tao_luc   INTEGER NOT NULL,
  sua_luc   INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS giao_trinh_gv ON giao_trinh(gv_id);
CREATE TABLE IF NOT EXISTS thong_ke_cau (
  k        TEXT PRIMARY KEY,           -- <mã giáo trình>:<mã mục>:<kiểu câu>
  gt_id    TEXT NOT NULL,
  luot     INTEGER NOT NULL DEFAULT 0, -- số lượt trả lời (cộng dồn)
  dung     INTEGER NOT NULL DEFAULT 0, -- số lượt đúng
  sua_luc  INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS thong_ke_gt ON thong_ke_cau(gt_id);

-- Đơn mua thẻ / gói học (trả tiền là nhận mã). Nội dung chuyển khoản = mã đơn.
CREATE TABLE IF NOT EXISTS don_hang (
  ma        TEXT PRIMARY KEY,          -- BK + 6 ký tự, ghi vào nội dung chuyển khoản
  khoa      TEXT NOT NULL,             -- khoá xem đơn, chỉ máy người mua giữ (không đoán được mã thẻ của người khác)
  goi       TEXT NOT NULL,             -- the3m | the1y | trondoi | lop8 (donghanh, chuyensau: gói đã bỏ 29/11)
  so_tien   INTEGER NOT NULL,
  lien_he   TEXT,                      -- tên Zalo / số điện thoại người mua tự nhập (chỉ gói có lớp)
  trang_thai TEXT NOT NULL,            -- cho | dang_cap | da_tra | huy
  ma_the    TEXT,                      -- mã thẻ game đã cấp
  nguon     TEXT,                      -- sepay | quan_tri
  ma_gd     TEXT UNIQUE,               -- mã giao dịch ngân hàng (chống cộng trùng)
  tao_luc   INTEGER NOT NULL,
  tra_luc   INTEGER
);
CREATE INDEX IF NOT EXISTS don_hang_tt ON don_hang(trang_thai, tao_luc);
-- Kho mã thẻ game đã tạo sẵn (mã gốc chỉ nằm ở đây, KHÔNG nằm trong repo; game chỉ giữ dấu băm).
CREATE TABLE IF NOT EXISTS kho_ma (
  ma      TEXT PRIMARY KEY,            -- BK1Y-XXXX-XXXX / BK3M-XXXX-XXXX / BKTD-XXXX-XXXX
  loai    TEXT NOT NULL,               -- BK1Y | BK3M | BKTD
  don     TEXT,                        -- mã đơn đã nhận
  cap_luc INTEGER
);
CREATE INDEX IF NOT EXISTS kho_ma_loai ON kho_ma(loai, don);

-- Phễu bán thẻ (15/12): mỗi ô chỉ là 1 con số theo (ngày giờ VN, mốc). Không cookie, không IP, không mã máy.
-- Mốc: trang (mở trang chủ) · goi (mở trang Gói học) · qr (thấy mã QR chuyển khoản). Mốc 'tạo đơn' và 'đã trả' đếm từ bảng don_hang.
CREATE TABLE IF NOT EXISTS dem_ngay (
  ngay TEXT NOT NULL,                  -- YYYY-MM-DD giờ Việt Nam
  buoc TEXT NOT NULL,
  n    INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (ngay, buoc)
);

-- Số liệu phòng chơi (Hiến chương V7 mục 2: giáo viên mở phòng mỗi tuần, lượt học sinh vào phòng).
-- Chỉ có con số: không PIN, không biệt danh, không mã học sinh. "gv" là dấu băm của mã ngẫu nhiên
-- trên máy giáo viên (không gắn với tên hay tài khoản), chỉ để đếm số giáo viên khác nhau.
CREATE TABLE IF NOT EXISTS phien_phong (
  id      TEXT PRIMARY KEY,            -- ngẫu nhiên mỗi lần mở phòng (không phải PIN)
  gv      TEXT NOT NULL,               -- SHA-256 của mã máy giáo viên
  mo_luc  INTEGER NOT NULL,
  so_hs   INTEGER NOT NULL DEFAULT 0   -- số học sinh khác nhau đã vào phòng
);
CREATE INDEX IF NOT EXISTS phien_phong_luc ON phien_phong(mo_luc);

-- ===== Tài khoản baokhua.com + bảng đua top (09/12/2026) =====
-- Định danh: @biệt danh + PIN 6 số. Không email, không số điện thoại, không họ tên thật.
-- Chạy lại cả tệp này trên D1 thật là đủ (mọi lệnh đều IF NOT EXISTS).
CREATE TABLE IF NOT EXISTS tai_khoan (
  id         TEXT PRIMARY KEY,           -- 16 hex
  handle     TEXT NOT NULL UNIQUE,       -- @biệt danh: a-z 0-9 . _ (3–20)
  ten        TEXT NOT NULL,              -- tên hiển thị (biệt danh có dấu)
  vai        TEXT NOT NULL,              -- hv học viên | gv giáo viên | dn doanh nghiệp
  trang_thai TEXT NOT NULL,              -- ok | cho (gv/dn chờ Bảo duyệt) | tu_choi | khoa
  ten_dn     TEXT,                       -- tên doanh nghiệp/nhóm đào tạo (chỉ vai dn)
  avatar     INTEGER NOT NULL DEFAULT 0, -- 0–11: 12 con giáp
  pin_hash   TEXT NOT NULL,              -- PBKDF2-SHA256 (+ PIN_PEPPER nếu đặt)
  pin_salt   TEXT NOT NULL,
  kp_hash    TEXT NOT NULL,              -- dấu băm mã khôi phục (mã gốc chỉ hiện 1 lần cho người dùng)
  sai        INTEGER NOT NULL DEFAULT 0, -- số lần sai PIN liên tiếp
  khoa_den   INTEGER NOT NULL DEFAULT 0, -- tạm khoá tới (sai 5 lần → 15 phút)
  xp_tong    INTEGER NOT NULL DEFAULT 0,
  xp_tuan    INTEGER NOT NULL DEFAULT 0,
  tuan       TEXT NOT NULL DEFAULT '',   -- tuần của xp_tuan, dạng 2026-W50 (giờ Việt Nam)
  chuoi      INTEGER NOT NULL DEFAULT 0, -- số ngày điểm danh liền
  ngay_cuoi  TEXT NOT NULL DEFAULT '',   -- ngày điểm danh gần nhất
  du_16      INTEGER NOT NULL,           -- tự xác nhận từ 16 tuổi
  dong_y_luc INTEGER NOT NULL,
  dong_y_ban TEXT NOT NULL,
  tao_luc    INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS tai_khoan_tuan ON tai_khoan(tuan, xp_tuan);
CREATE INDEX IF NOT EXISTS tai_khoan_tong ON tai_khoan(xp_tong);
CREATE TABLE IF NOT EXISTS phien_tk (
  token_hash TEXT PRIMARY KEY,
  tk_id      TEXT NOT NULL,
  tao_luc    INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS phien_tk_id ON phien_tk(tk_id);
-- Sổ XP: mỗi dòng 1 lần cộng; (tk_id, ref) chống cộng trùng.
CREATE TABLE IF NOT EXISTS xp_log (
  tk_id TEXT NOT NULL,
  ref   TEXT NOT NULL,                   -- chao | dd:<ngày> | lop:<phòng>:<trận> | th:<lúc>
  nguon TEXT NOT NULL,                   -- chao | dd | lop | th
  xp    INTEGER NOT NULL,
  ngay  TEXT NOT NULL,
  tuan  TEXT NOT NULL,
  luc   INTEGER NOT NULL,
  PRIMARY KEY (tk_id, ref)
);
CREATE INDEX IF NOT EXISTS xp_log_tuan ON xp_log(tuan, tk_id);
CREATE INDEX IF NOT EXISTS xp_log_ngay ON xp_log(tk_id, ngay, nguon);
CREATE INDEX IF NOT EXISTS xp_log_luc ON xp_log(luc);
-- Nhóm: lớp của giáo viên hoặc nhóm nhân viên của doanh nghiệp, vào bằng mã 6 ký tự.
CREATE TABLE IF NOT EXISTS nhom (
  id      TEXT PRIMARY KEY,
  ma      TEXT NOT NULL UNIQUE,
  ten     TEXT NOT NULL,
  loai    TEXT NOT NULL,                 -- lop | dn
  chu_id  TEXT NOT NULL,
  tao_luc INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS nhom_chu ON nhom(chu_id);
CREATE TABLE IF NOT EXISTS thanh_vien (
  nhom_id TEXT NOT NULL,
  tk_id   TEXT NOT NULL,
  vao_luc INTEGER NOT NULL,
  PRIMARY KEY (nhom_id, tk_id)
);
CREATE INDEX IF NOT EXISTS thanh_vien_tk ON thanh_vien(tk_id);
-- Mã mời giáo viên / doanh nghiệp (Bảo tạo ở lop/#kho, dùng 1 lần).
CREATE TABLE IF NOT EXISTS ma_moi (
  ma       TEXT PRIMARY KEY,
  vai      TEXT NOT NULL,
  tao_luc  INTEGER NOT NULL,
  dung_boi TEXT,
  dung_luc INTEGER
);
-- Giới hạn số lần thử theo IP (chỉ lưu dấu băm cắt ngắn, không lưu IP).
CREATE TABLE IF NOT EXISTS gioi_han (
  k       TEXT PRIMARY KEY,
  n       INTEGER NOT NULL,
  het_luc INTEGER NOT NULL
);
