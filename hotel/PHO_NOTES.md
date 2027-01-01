# Một thành phố (v13 · 01/01/2027)

Lý do: người chơi thử xem hết tập 1 rồi hỏi "chỉ xem phim này thôi à". Bảo: mọi thứ phải "trong cùng một cái thành phố đấy, trong cùng cái mô phỏng đấy", giữ nguyên những gì đang có, chỉ nối lại cho hợp lý.
Trước v13 các trò nằm trong menu 📍 hay mở thành trang rời; sau phim không ai chỉ làm gì tiếp.

## Người chơi thấy gì
1. Hết tập phim: nút chính là **Ra phố giúp bà**, nút phụ là xem tập tiếp.
2. **Cả phố** (khung `pho`): 7 toà nhà, mỗi toà một biển chữ Hán + pinyin + nghĩa. Chạm biển hay toà nhà, Ā Bǎo chạy theo đường tới đó, máy quay theo, thẻ "ở đây làm gì" trượt lên.
3. **Thẻ dẫn đường** (`#caChip`): luôn đúng một việc. Việc bà nhờ → tập phim kế tiếp → ca trực mỗi ngày. Bấm là được đưa tới tận nơi và mở luôn.
4. Trang con (ca trực, cảnh nói, từ điển, trò chơi, Lớp đua top, Bảng đua top) mở ra từ đúng toà nhà, nút **🏙️ Về phố** ở góc trái đưa về đúng chỗ đó. Mở từ phim thì là 🎬 Về phim.
5. Trang chủ: mục `#pho`, ảnh cả thành phố, chạm toà nào vào thẳng toà đó.

## 7 cửa (`CUA` trong pho.js) và việc ở đó (`dsViec`)
| mã | nơi | việc |
|---|---|---|
| hotel | Khách sạn của bà 酒店 jiǔdiàn | phim tập kế, ca trực, đón khách, sảnh, cảnh nói lễ tân |
| vp | Văn phòng 办公楼 bàngōnglóu | sếp gọi 7:30, phỏng vấn 🎫, kiểm hàng 🎫 |
| cho | Chợ đêm 夜市 yèshì | đi chợ, sắm đồ, bàn số 5 gọi món 🎫 |
| sach | Hiệu sách 书店 shūdiàn | học 10 từ, từ điển, ôn thẻ |
| spa | Suối nóng 温泉 wēnquán | ngâm suối, ghép 3, khu trò chơi |
| ben | Bến tàu 码头 mǎtóu | bản đồ vịnh (Hành trình), đón đoàn 🎫 |
| vui | Khu vui chơi 游乐园 yóulèyuán | Lớp đua top, Bảng đua top (từ 16 tuổi) |

Thêm trò mới: thêm một dòng ở `dsViec`, một nhánh ở `chay`, và nếu là trang con thì thêm vào `noiCua` (màn chờ) và `BK_CUA`/`mini.js` (nút về khi mở riêng).

## Việc bà nhờ (`VIEC`)
Sau tập 1 tới 10, mỗi tập một việc, đều là trò đã có: sắm bàn, đón khách, học chữ, cảnh lễ tân, đi chợ, suối nóng, kiểm hàng, gọi món, đón đoàn, phỏng vấn (4 việc cuối cần thẻ). Xong +20 🪙, bà khen.
- Không khoá gì: lúc nào cũng xem tập tiếp được, việc cũ tự thôi.
- Đã làm = con số tăng so với lúc bà nhờ (`so`, mốc ở `S.viec.g`); ở lại trang con quá 40 giây cũng tính, để máy không có micro hay em nhỏ không bị kẹt.
- `S.viec.x[n]`: 1 đã làm · 2 bỏ qua (người chơi cũ). `S.phoMo`: đã thấy các biển bật lên lần đầu.
- Khách ở cửa không bỏ đi cho tới khi người chơi đón người đầu tiên. Không còn tự bật 10 bước hướng dẫn; hướng dẫn chia thành đoạn ngắn đúng lúc (`Tut.start('buy','inside')`, `Tut.start('serve','answer')`), bản đủ vẫn ở tab Của tôi.

## Giọng bà
12 câu ở `hotel/phim/ba/` (mo, xong, v1…v10), giọng máy VieNeu-TTS như trong phim. Sửa lời trong pho.js thì đọc lại: `tools/noi/viet.py doc|chon|xuat --chi pho/`. Thiếu tệp thì chỉ hiện chữ.

## 3D
`w-pho.js`: hiệu sách, bến tàu. `world.js`: `setCua`, `cuaDich` (biển vàng nhảy), `cuaNo` (biển bật lên), `diToi` (Ā Bǎo chạy), `flyTo('pho')`, `phoView` (tự tính khung cho mọi cỡ màn), `tam` = gan | pho | vinh. Màn hẹp hơn 380: biển nhỏ; hẹp hơn 340 hay điện thoại xoay ngang: biển chỉ còn tên Việt.
Máy không mở được 3D: menu 📍 có đủ 7 cửa.

## Đường dẫn
`hotel/#pho` cả phố · `hotel/#cua-hotel|cho|vp|sach|spa|ben|vui` đứng sẵn ở đó. Người mới vào bằng hai link này thì ra phố trước, không bật phim.

## Ảnh và kiểm
Đổi phố thì dựng lại ảnh trang chủ: `node tools/pho/anh.js` (in luôn vị trí biển để dán vào `index.html#pho`).
`node tools/test/pho.js tools/test/out 390 844 [moi|viec|con|chay|ngang]`.

## Chưa kiểm được
Chưa chạy trên điện thoại thật, chưa có ai chơi thử bản mới.
