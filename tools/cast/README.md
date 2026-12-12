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


## MV kiểu phim ngắn – `mv2.html` + `mv2.py` (12/12, Bảo: MV sảnh "quá đơn giản", làm theo kiểu video mẫu và hay hơn)
Câu chuyện "Ngày đầu làm lễ tân của Ā Bǎo" chạy theo đúng lời bài 1 (欢迎光临): sáng khách đầu tiên → cả đoàn ùa vào (mắt xoắn, 哇!) → thang máy kính chở quá tải (超重!) → khách đói hỏi giờ ăn sáng (咕噜咕噜, chồng tô mì) → điện thoại reo (叮铃铃) → tối 20:00 pháo hoa, Na dẫn đoàn trượt patin tới, khách sạn kín phòng (客满!), mưa 5 sao → thẻ cuối 10 câu (chữ Hán + pinyin + nghĩa, "Ôn tiếp trong game").
- Cắt cảnh theo nhịp: 2 phách = 1 cảnh (1,25 giây ở 96 BPM), ~55 cảnh; chuyển cảnh chớp trắng / lia nhoè / đẩy zoom; rung máy.
- Hiệu ứng: biểu cảm mắt (`expr`: sao, tim, xoắn, cười, sốc, mệt), miệng há, mồ hôi, biểu tượng trên đầu (? ! ♥), chữ hạt sáng (`ptext`: 叮, 7:00, 2F, 20:00, ★★★★★), tia sáng sau lưng, phát sáng 2 lớp (bloom), làm tối nền khi hiện chữ sáng.
- Chữ lời vẽ ngay trong cảnh: thẻ người nói (Ā BǍO · LỄ TÂN / KHÁCH / NA · HƯỚNG DẪN VIÊN), pinyin sáng theo từng tiếng, chữ Hán to (từ khoá tô màu, chữ đang hát nảy lên), nghĩa Việt; đoạn luân xướng có dòng "BÈ VIỆT · HÁT ĐUỔI". Chữ bật truyện tranh luôn kèm pinyin + nghĩa. Chừa góc trên phải cho khung mặt anh.
- Nhân vật không mấp máy môi theo giọng anh. Mọi thứ dựng bằng mã game, không ảnh/giọng/nhạc AI. Tiếng hiệu ứng (vút, bụp, pháo hoa, chuông điện thoại, bụng réo…) tự tổng hợp trong `mv2.py`, trộn nhỏ dưới nhạc.
- Phông: tải 1 lần vào `tools/cast/fonts/` (không commit): Noto Sans SC 900 → `notosanssc-900.ttf`, ZCOOL KuaiLe → `zcoolkuaile.ttf`, Baloo 2 800 → `baloo2-800.ttf` (Google Fonts, giấy phép OFL; lấy link .ttf bằng `curl "https://fonts.googleapis.com/css2?family=Baloo+2:wght@800&family=Noto+Sans+SC:wght@900&family=ZCOOL+KuaiLe"`). Thiếu phông thì trang dùng WenQuanYi/DejaVu.
- Soát vài giây: `python3 tools/cast/mv2.py <bản nhạc.json> --out-dir <ra> --only 3,10.5,24.4` → `<ra>/soat/t*.jpg`.
- Quay đủ + ghép MV: `python3 tools/cast/mv2.py <bản nhạc.json> --out-dir <ra> --jobs 3 --audio demo.m4a --guide --max-mb 7 --out mv.mp4` (bản thu thật: `--audio master.m4a --sync sync.json --face ban_thu.mov`). `render2.js` chia bài thành `--jobs` đoạn đúng chỗ cắt cảnh, mỗi tiến trình chạy đà 2,5 giây; máy 4 nhân quay 720×1280 bài 77 giây mất ~30–40 phút. Ra `scene.mp4` (cảnh không tiếng, dùng lại cho bản thu thật vì mốc giờ theo bài), `sfx.wav`, `cues.json`, rồi `tools/song/mv.py --bare` ghép âm thanh + khung mặt + móc câu 3 giây.
- Sửa cảnh: mảng cảnh trong `buildShots()` (mỗi `shot(giây bài, run, {punch|flash|whip})`), chữ bật trong `buildPops()`, từ khoá tô màu `KEY`, người nói `WHO`, thẻ cuối `VOCAB`.
