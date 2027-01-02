# Từ điển 词典 (cídiǎn) · `hotel/tu-dien.html`

Vì sao có: app trọn đời (tặng kèm gói học 1-1) cần từ điển tra trong app và đủ 1.000 từ HSK 3.0 cấp 1 tới 3 (Bảo, 30/12/2026).

## Người học thấy gì
- **Tra** bằng chữ Hán, pinyin (không cần dấu), tiếng Việt, âm Hán Việt. Dán cả câu tiếng Trung thì tách từng từ.
- **Tấm từ**: chữ trong ô tập viết, pinyin ở trên, Hán Việt ở dưới, nghĩa, từ loại, câu ví dụ có giọng, **Nói thử** (chấm trên máy như cảnh nói), **Tập viết** từng nét, từ cùng chữ.
- **Học 10 từ mỗi ngày**: 60 từ đầu xếp tay (`DAU` trong `tools/tudien/dung.py`), sau đó máy xếp sao cho mỗi từ mới nằm trong câu đã biết gần hết các từ khác. Năm từ một nhóm: xem, chọn nghĩa, nghe hoặc điền câu; chọn sai thì hỏi lại.
- **Ôn từ đến hạn**: Quên / Khó / Nhớ / Dễ, giãn ngày kiểu SM-2, ngày mới tính từ 4 giờ sáng. Từ đã quen thì đảo chiều: nhìn nghĩa, tự nói tiếng Trung.
- Ngoài 1.000 từ: từ nghề (lấy từ thư viện giáo trình của Lớp đua top), Tết, địa danh, 20 họ người Việt.

## Thẻ
Cấp 1 (300 từ), từ khách sạn, địa danh, họ người Việt mở cho mọi người. Cấp 2, 3 và từ nghề: ai cũng xem được chữ, pinyin, nghĩa, nghe từ; câu ví dụ, nói thử, tập viết, sổ học cần thẻ. Luật ở hàm `mo()` trong `tu-dien.js`. Thẻ đọc từ `bk_hotel_v3.card` (trang này chỉ đọc).

**Thẻ trọn đời** (mã `BKTD-XXXX-XXXX`): `CARD_DAYS.BKTD` = 36.525 ngày, hiện "Dùng trọn đời, suốt thời gian app còn hoạt động". Quà kèm gói 1-1; bán ở `membership.html` (gói `trondoi`), giá chỉ ghi ở trang Gói học và trang chủ. Mã gốc ở Google Sheet `MA_THE_HOC_VIEN_KHACH_SAN`, trang tính `TRON_DOI`; repo chỉ có dấu băm trong `CARD_HASHES`. Tạo thêm: `node tools/lop-server/tao-ma.mjs --loai BKTD --so 40 --ds <tệp ngoài repo> --them-vao-game`.

## Tệp
- `tu-dien.html`, `tu-dien.js` giao diện · `tu-noi.js` micro và chấm câu bất kỳ (dùng `noi-may.js`, `noi-core.js`, `noi-data.js`)
- `tu-dien-data.js` 1.000 từ + câu + thứ tự học, `tu-dien-nghe.js` từ nghề, `tu-dien-tieng.js` danh sách tiếng đã có: **tự sinh, đừng sửa tay**
- `tu/<khoá>.mp3` tiếng (c… câu, t… từ; khoá = băm của "chữ|pinyin" nên sửa câu là phải đọc lại câu đó) · `net/<mã chữ>.json` nét chữ (Hanzi Writer Data, giữ nguyên bản, giấy phép `net/ARPHICPL.TXT`) · `lib/hanzi-writer.min.js` (MIT)
- Tiến độ: `localStorage` `bk_tu_v1` = `{w: {khoá từ: [đến hạn, ngày, hệ số, số lần ôn, số lần quên]}, xu, cham}`

## Sửa nội dung
Nghĩa, Hán Việt: `tools/tudien/hsk1|2|3.txt`. Câu: `cau1|2|3.txt`. Pinyin từ ngoài đề cương: `them.tsv`. Danh sách từ gốc: `de-cuong.tsv` (đề cương 11/2025, đối chiếu hai nguồn, khớp 1.000/1.000). Sửa xong:
1. `python3 tools/tudien/dung.py` và `node tools/tudien/nghe.js`
2. `node tools/test/tu-dien-data.js`
3. Câu mới: `tools/tudien/giong.py` (Qwen3-TTS, giọng máy) → `node tools/tudien/chon.js <thư mục wav>` → `node tools/tudien/chon.js --muc-luc`

## Nằm trong game
Menu 📍 (mục đầu nhóm trò), nút ở tab Ôn tập (có từ đến hạn thì mở thẳng lượt ôn), số đỏ trên tab cộng cả từ điển, đường dẫn `hotel/#tudien`; trang riêng `tu-dien.html#tu=朋友|hoc|on`. Xong một lượt học hoặc ôn: +10 xu trong game, tối đa 3 lần một ngày.
Tab Của tôi có **Giữ tiến độ** (`TienDo`): lưu mọi tiến độ ra tệp `.json` để đổi máy; tệp không chứa thẻ.

## Kiểm
`node tools/test/tu-dien-data.js` · `node tools/test/tu-dien.js tools/test/out 390 844 [tra|viet|hoc|on|noi]` · `MA=<tệp mã BKTD ngoài repo> node tools/test/tu-dien-game.js tools/test/out 390 844`

## Chưa kiểm được
Điện thoại thật (micro, ngón tay viết), người bản ngữ nghe lại giọng, giáo viên soát lại nghĩa Việt.
