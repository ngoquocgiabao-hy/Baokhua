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
