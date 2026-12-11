# tools/cast – dàn nhân vật 3D dùng chung cho game và video (Bảo duyệt 11/12)

Nhân vật dựng bằng mã của chính bộ vẽ game Khách sạn (`hotel/w-kit.js`), không phải ảnh hay video AI.
Bảo duyệt sổ tay nhân vật ngày 11/12 (Drive `00_HIEN_CHUONG/SO_TAY_NHAN_VAT_A_BAO_11-12`), luật 1 Hiến chương V8 đã sửa theo. Game Khách sạn nạp `hotel/w-cast.js` trên nhánh làm việc: sảnh và bản đồ Hành trình dùng `abao('somi')`, ngoài vịnh Bãi Cháy có `abao('phao')` bơi ban ngày (`buildSwimmer` trong `world.js`, nhóm tên `abao-swim`, `userData.off = true` để tắt khi tự dựng cảnh). Đã lên trang thật tối 11/12 (Bảo "Duyệt đăng", main `bd4f518`).

- `hotel/w-cast.js` – `abao('somi' | 'phao' | 'game')`: Ā Bǎo sơ mi trắng 正装 zhèngzhuāng (trang phục chỉnh tề), phao hồng 游泳 yóuyǒng (bơi), bộ cũ trong game; `guide()`: Na 黑糖娜娜 Hēitáng Nàna, hướng dẫn viên 导游 dǎoyóu trượt patin (chuỗi hoạt hình kênh của chị); `tick(c, dt)` gọi mỗi khung; `ripples()` vòng sóng quanh người bơi; bảng màu `PAL`.
- `stage.html` – bảng xoay 4 phía (1920×1080). `?sheet=all|somi|phao|guide`.
- `world.html` – clip thử trong phố 3D (4 cảnh × 5 giây, ghi "NHÁP · KHÔNG ĐĂNG"), dùng máy quay phối cảnh riêng, không sửa mã game.
- `render.js` – quay từng khung: `node tools/cast/render.js <thư mục ra> [fps=30] [rộng=1080] [cao=1920]`, cần máy chủ tĩnh ở gốc repo cổng 8766 (`npx http-server -p 8766 -c-1 -s .`). Ghép bằng ffmpeg, nhạc lấy từ `node tools/test/audio.js <out> --demo`.

Ảnh, clip, sổ tay nhân vật ở Drive `03_VIDEO/NHAN_VAT` và `02_BAO_CAO`. Không đưa ảnh/giọng người thật vào repo.

## Cảnh sảnh cho MV bài hát (11/12)
- `lobby.html` – Ā Bǎo sơ mi trắng đứng trước quầy lễ tân, diễn đúng câu đang hát (bảng `ACT`: 你好 vẫy tay, 欢迎 cúi chào, 请进 mời vào, 预订 hỏi, 房卡 đưa thẻ phòng, 上楼/二楼 chỉ lên tầng, 电梯 chỉ thang máy, 七点 chỉ đồng hồ, 电话 cầm điện thoại, 谢谢 cúi chào, 不客气 mừng), gõ chuông trên kệ đúng mỗi tiếng chuông 叮 dīng (chữ 叮 bật lên góc trên trái), mỗi đoạn lời 1 khách kéo vali vào rồi đi thang máy. Không hát thay anh, không mấp máy môi.
- `mv_lobby.py <bản nhạc.json> <thư mục ra> [--w 720 --h 1280]` – tính mốc giờ từng câu và tiếng chuông từ bản nhạc (`tools/song/songlib`), quay cả bài (`CAST_PAGE=lobby.html CAST_CUES=cues.json node render.js`), xuất `lobby.mp4` và `spec_sanh.json` (bản nhạc có `scenes` trỏ tới cảnh sảnh). Rồi: `python3 tools/song/mv.py <ra>/spec_sanh.json --audio ... --out mv.mp4` (bản thu thật thêm `--sync`, `--face`). Cảnh dùng lại được cho bản thu thật vì mốc giờ tính theo bài, không theo tệp âm thanh. Quay 720×1280 khoảng 1 khung/giây (bài 75 giây ≈ 40 phút).

