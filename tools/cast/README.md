# tools/cast – dàn nhân vật 3D dùng chung cho game và video (NHÁP, chờ duyệt)

Nhân vật dựng bằng mã của chính bộ vẽ game Khách sạn (`hotel/w-kit.js`), không phải ảnh hay video AI.
Game **chưa** nạp `hotel/w-cast.js`; chỉ đổi trong game khi sổ tay nhân vật được duyệt và có "duyệt đăng".

- `hotel/w-cast.js` – `abao('somi' | 'phao' | 'game')`: Ā Bǎo sơ mi trắng 正装 zhèngzhuāng (trang phục chỉnh tề), phao hồng 游泳 yóuyǒng (bơi), bộ cũ trong game; `guide()`: cô hướng dẫn viên 导游 dǎoyóu trượt patin; `tick(c, dt)` gọi mỗi khung; `ripples()` vòng sóng quanh người bơi; bảng màu `PAL`.
- `stage.html` – bảng xoay 4 phía (1920×1080). `?sheet=all|somi|phao|guide`.
- `world.html` – clip thử trong phố 3D (4 cảnh × 5 giây, ghi "NHÁP · KHÔNG ĐĂNG"), dùng máy quay phối cảnh riêng, không sửa mã game.
- `render.js` – quay từng khung: `node tools/cast/render.js <thư mục ra> [fps=30] [rộng=1080] [cao=1920]`, cần máy chủ tĩnh ở gốc repo cổng 8766 (`npx http-server -p 8766 -c-1 -s .`). Ghép bằng ffmpeg, nhạc lấy từ `node tools/test/audio.js <out> --demo`.

Ảnh, clip, sổ tay nhân vật ở Drive `03_VIDEO/NHAN_VAT` và `02_BAO_CAO`. Không đưa ảnh/giọng người thật vào repo.
