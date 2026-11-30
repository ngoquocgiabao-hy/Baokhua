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
  goi       TEXT NOT NULL,             -- the3m | the1y | lop8 (donghanh, chuyensau: gói đã bỏ 29/11)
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
  ma      TEXT PRIMARY KEY,            -- BK1Y-XXXX-XXXX / BK3M-XXXX-XXXX
  loai    TEXT NOT NULL,               -- BK1Y | BK3M
  don     TEXT,                        -- mã đơn đã nhận
  cap_luc INTEGER
);
CREATE INDEX IF NOT EXISTS kho_ma_loai ON kho_ma(loai, don);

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
