# Cảnh nói 开口说 (kāikǒu shuō) · "Sếp gọi lúc 7:30"

Bảo 27/12: vẫn làm app, phải khác biệt, phải hơn app lớn, phải bán được, và kết hợp cả hai hướng. Hướng đã chọn: một app, cửa vào là game và phim, lõi là mở miệng nói với sếp Trung, khách Trung, đầu ra là "kết quả nói".
Trạng thái: bản 1 (hình ghép) ĐÃ ĐĂNG 27/12, Bảo "duyệt đăng đi nha", `main` 076576c. **Bản 2 (trường quay 3D, giọng có cảm xúc, "Phim của bạn", giọng Việt của bà, cảnh `quaylai`) ĐÃ ĐĂNG 28/12 cùng phim "Bức thư phòng 203", `main` a1f7060**, Bảo: "sau đó đăng đồng bộ đi".

## Bản 2: người học là diễn viên
- Cùng dàn nhân vật, gương mặt, ống kính với phim (`w-nguoi.js`, `w-mat.js`, `w-cast.js`, `w-hauky.js`). `noi-canh.js` dựng ba phim trường nhỏ riêng, không tải cả phố: `kho` (nhà kho của sếp, ô A-07 trống, hàng về khi kết đẹp), `duong` (đường ven vịnh, xe tải hỏng), `hien` (hiên nhà nghỉ ban đêm).
- Cuộc gọi cắt cảnh như phim: sếp hỏi thì thấy sếp, tới lượt mình thì thấy mình; miệng nhân vật mở theo micro lúc đang nói, sếp đổi nét mặt, cử chỉ theo từng câu. Sửa diễn xuất ở bảng `DIEN` trong `noi-data.js` (nét mặt, cử chỉ, góc máy), góc máy ở `MAY` trong `noi-canh.js`.
- Chọn vai anh hoặc chị tổ trưởng ở màn chuông.
- **Phim của bạn** (`noi-san.js`, `Phim`): xong cuộc gọi, máy diễn lại cả cảnh bằng chính giọng người học, khớp miệng theo mốc từng chữ, quay phim dọc 720×1280 ngay trên điện thoại (MediaRecorder). Phim chỉ rời máy khi người học bấm gửi hoặc tải.
- Máy yếu tự hạ: xoá phông + bóng (2) → vẽ thẳng (1) → nhẹ nhất (0) → tắt 3D, dùng `noi/sep.webp`. Thử: `?muc=0|1|2`, `?phang=1`.

## 6 cảnh đi làm (30/12, app trọn đời; ĐÃ ĐĂNG 31/12, Bảo chọn "Đăng luôn")
- Bảng chọn cảnh (`noi.html?chon=1`, nút "6 cảnh" ở màn mở đầu, menu 📍 trong game, hàng thẻ ở trang chủ). Thứ tự ở `NGHE` trong `noi-data.js`: `sep730`, `letan` (khách tới quầy 22:40), `phongvan` (phỏng vấn tìm việc), `nhahang` (khách dị ứng đậu phộng), `kiemhang` (khách bắt lỗi thùng hàng), `dondoan` (đón đoàn ở bến tàu).
- `sep730` và `letan` mở sẵn (`mo1`); 4 cảnh kia cần thẻ còn hạn (`moCanh` trong `noi-ui.js`, đọc thẻ của game Khách sạn). Cảnh ngắn trong phim không bị khoá.
- Cảnh mặt đối mặt là cảnh có `hoi` (ba câu hỏi lại khi người học nói không ra, mỗi người một giọng); biến `MAT` trong `noi-ui.js`. Không có điện thoại, không có bà nói chen; phần còn lại dùng chung với cảnh gọi điện: chấm, phiếu, kết quả, phim của bạn.
- Phim trường và người: `noi-truong.js` (chỉ tải khi vào cảnh mặt đối mặt) `sanh`, `vanphong`, `quan`, `ben`, cộng bàn kiểm hàng đặt trong `kho`; người `chen`, `ly`, `chu`, `trieu`, `luu`. Góc máy chung `MAY_CHUNG` trong `noi-canh.js`, chỉnh cao thấp từng phim trường bằng `dy`. Người đối diện luôn mang mã `sep`, người học là `toi`.
- Ảnh nền cho máy không có 3D: `noi/nen/<mã>.webp`, dựng bằng `node tools/noi/nen.js`.
- Lời thoại là tình huống chung của nghề, không tên công ty, không tài liệu nội bộ. Người nói tiếng Trung là giọng máy (Qwen3-TTS): anh Trần, quản lý Lý, chị Chu, anh Triệu, trưởng đoàn Lưu; ba giọng `nam`, `nu`, `namlon` (`giong` của từng cảnh).
- Giới hạn: câu hỏi lại dùng chung cho mọi lượt của một cảnh; chưa có cảnh nào do người bản ngữ soát.

## Người học thấy gì
Điện thoại đổ chuông lúc 7:30, Quản lý Vương 王经理 (Wáng jīnglǐ) hỏi vì sao hàng trễ. Sáu lượt, mỗi lượt hiện hai câu trả lời, người học **nói to một câu**, không phải chạm chọn. Máy tự nhận ra họ nói câu nào, chấm từng chữ (âm đầu, vần, thanh), vẽ đường giọng của họ chồng lên giọng mẫu. Sếp phản ứng theo câu đã chọn: "không biết" thì nổi nóng, hẹn giờ rõ thì dịu lại. Nói không ra thì sếp hỏi lại 你说什么？ (nǐ shuō shénme). Cuối cuộc gọi có điểm nói, câu hay nhất, ba chữ nên sửa trước (bấm Sửa để nói lại), cách xử lý việc, ảnh 1080×1920 để khoe.
Điểm = 65% điểm nói các câu + 25% xử lý việc + 10% phản xạ. Gọi là "kết quả nói", không gọi là chứng chỉ.

## Máy chấm chạy trên điện thoại người học
Không máy chủ, không tốn tiền theo lượt, giọng không rời khỏi máy. Lần đầu tải khoảng 6,7 MB, lưu lại trong bộ nhớ trình duyệt (`bk-noi-may-1`), lần sau mở là có.
1. `noi-core.js`: đổi về 16 kHz, 80 dải mel, bộ nghe zipformer 3,3 triệu tham số (tính ngay trong lúc người ta nói), trải câu đúng lên tiếng nói, xác suất từng âm đầu, vần.
2. Hai lớp nghe thanh (`noi/thanh.bin`, 92 KB) do mình dạy: bộ nghe gốc hay tự sửa hộ thanh sai theo ngữ cảnh nên cần lớp chỉ nghe cao độ. Cách dạy: `tools/noi/day-thanh/`.
3. `diemCau()` và `NGUONG`: đổi xác suất ra điểm và lỗi. Muốn chấm gắt hay nhẹ hơn thì sửa `NGUONG`.
4. `tin` trong `noi/mau.js`: chữ nào giọng chuẩn mà máy còn chấm nhầm thì không bắt lỗi người học.

### Đo được (giọng đọc máy, 27/12)
- 8 giọng chuẩn × 15 câu: nhận đúng câu 120/120. Bắt nhầm lỗi ở chữ đúng: 2,1% (7 giọng; giọng thứ 8 đọc thanh không chuẩn nên bỏ). Con số này hơi đẹp vì độ tin cũng đo trên chính 7 giọng đó.
- 129 câu cố ý sai một thanh: bắt được 74% ở những chữ máy tin được, 58% tính hết. Bộ nghe gốc chỉ khoảng 24%, ở mức báo nhầm 5%.
- 29 người nói để riêng khi dạy: báo nhầm 5% thì bắt được 61 tới 64% lỗi thanh.
- **Chưa đo trên người Việt thật.** Việc cần làm trước khi bán: 10 người nói thử, Bảo nghe lại và so với máy.

## Giọng Việt của bà (28/12)
Bảo: thêm giọng Việt bản địa thân thuộc để diễn giải, nếu cần, nhưng hạn chế. Quy tắc: cả app chỉ MỘT người nói tiếng Việt là bà, cùng một giọng với phim; mọi chỗ khác là chữ.
- Bà nói ở đâu: câu mở lần đầu tiên (`bk_noi_v1.nghe`), nhắc khi sai (`VIET` trong `noi-data.js`, chọn bằng `loiViet(a)`), một câu ở màn kết quả, và lời của bà trong `quaylai`, `venha`. Mỗi loại lỗi bà tự nói một lần, tối đa `VIET_TOI_DA = 2` lần một cuộc gọi; muốn nghe nữa thì bấm "Nghe giảng".
- Thanh điệu có hình: mặt vịnh phẳng (thanh 1), thuyền leo sóng (2), lòng sóng (3), mỏ neo rơi (4); vẽ ở `hinhThanh()` trong `noi-ui.js`.
- Giọng: VieNeu-TTS v3 Turbo (Apache 2.0), giọng "Quỳnh Anh" miền Bắc hạ già bằng WORLD, là **giọng máy**, không ghi "người thật". Công cụ `tools/noi/viet.py doc | chon | xuat` (đọc nhiều lần, máy nghe tiếng Việt chọn lần đúng chữ, ghi `noi/tieng/v-*.mp3` và `noi/viet.js`). Cách cài ở đầu tệp. Lời đổi thì đọc lại đúng câu đó.
- Vai con gái nhà nghỉ thuở trẻ (`batre` trong phim) dùng bản không hạ già của cùng giọng.

## Tệp
- `noi.html` giao diện · `noi-ui.js` cuộc gọi, micro, kết quả · `noi-san.js` bật 3D, cắt cảnh, Phim của bạn · `noi-canh.js` phim trường, góc máy · `w-sep.js` sếp Vương, một bản dùng chung với phim · `noi-data.js` lời thoại · `noi-may.js` Worker · `noi-core.js` máy chấm
- `noi/`: mô hình `.gz`, `sep.webp` (3 mặt × 5 miệng), `tieng/*.mp3`, `mau.js`, `GIAY_PHEP.txt`

## Thêm cảnh mới
1. Viết lời trong `noi-data.js` (câu khéo đứng đầu mỗi lượt), thêm dòng `DIEN`; cảnh theo nghề thì viết bằng `C()`, `T()` như `letan`, diễn xuất đi kèm từng câu, thêm mã vào `NGHE`. 2. Thêm lời dặn diễn xuất ở `LOI_DAN` trong `tools/noi/giong.py` rồi chạy: đọc mỗi câu nhiều lần. 3. `node tools/noi/chon-giong.js <thư mục>` chọn lần đúng âm, đúng thanh nhất, ghi mp3. 4. Câu người học phải nói thì đo độ tin: `tools/noi/tieng.py … --tin <thư mục> <mã>` rồi `node tools/noi/do-tin.js <thư mục> --them`. 5. `node tools/noi/mau.js`. 6. `node tools/test/noi-data.js --in` để người soát đọc.
Xem góc máy: `node tools/noi/canh.js` (cách dùng ở đầu tệp). Vẽ lại hình ghép dự phòng: `node tools/noi/sep.js`.

## Ghép vào phim "Bức thư phòng 203"
Mở trong khung: `noi.html?in=1&canh=chao` (Tập 1, chào khách: 你好 nǐ hǎo, 再见 zàijiàn) , `noi.html?in=1&canh=quaylai` (Tập 9: nói lại câu cậu Lâm hét trên tàu 我一定回来 wǒ yídìng huílái, rồi nhắn 奶奶一直在等您 nǎinai yìzhí zài děng nín), `noi.html?in=1&canh=venha` (Tập 12: 欢迎回家 huānyíng huí jiā) và `noi.html?in=1` (Tập 7: sếp gọi lúc 7:30). Khung phải có `allow="microphone"`. Trang gửi `{type:'bk-xiao', kind:'done', coins, pts, room:'noi-<mã>'}`, `{kind:'noi', canh, diem}` (0 tới 100) rồi `{kind:'close'}`. Có nút "Để sau"; không có micro thì chơi bằng cách chạm nên phim không bao giờ bị kẹt.
Khi ghép cần sửa ở phía game: `#evtFrame` thêm `allow="microphone"`; `sw.js` bỏ qua `/noi/*.gz` (trang tự lưu rồi, khỏi lưu hai lần).

## Kiểm
`node tools/test/noi-data.js` · `node tools/test/noi.js tools/test/out 390 844` (thêm `--giong <thư mục wav>` để đóng vai người nói sai, `--q phang=1` cho lối không 3D, `--phim` quay thử phim) · `node tools/test/noi-loi.js tools/test/out` (chặn micro, nói câu khác, im lặng, mất mạng, trong khung phim).

## Chưa kiểm được
Điện thoại thật (iPhone, Android máy yếu), giọng người Việt thật, tai nghe có micro, chỗ ồn.

## Nằm trong game và phim (27/12)
- Phim gọi bằng một bước `{ noi: 'mã' }` trong `phim-data.js` (đọc trong `chayTap` của `phim.js` → `A.moNoi` → `Xiao.noi(mã, true)` → khung `#evtFrame`). Khung có `&phim=1` nên cảnh nói hiện thêm "Để sau, xem tiếp chuyện" và "Xem tiếp chuyện".
- Hết Tập 1 (khi `CHIEU` = 1 trong `phim.js`): màn hết tập ghi Tập 2 "Đang quay", nút "📞 Nghe máy, nói tiếng Trung" mở `sep730`.
- Gắn trong truyện (chờ mở các tập sau): Tập 7 `sep730` (sếp Vương nhờ đi cùng chuyến hàng, xe hỏng, 7:30 gọi) · Tập 9 `quaylai` (ngay sau dòng thư 9: nói câu ấy cho bà nghe, nhắn ông Lâm; cảnh sau là "Bố cháu đã lên đường rồi") · Tập 12 `venha` (nói hộ bà câu cuối, thay cho câu chọn cũ). Cảnh `chao` chưa gắn: Tập 1 không nên xin micro và tải 6,7 MB. Tên cô gái là bí mật tới Tập 11 nên cảnh nói không được nói ra.
- Lối vào ngoài phim: trang chủ (thẻ trong mục `#game`), menu 📍 "Sếp Trung gọi lúc 7:30", đường dẫn `hotel/#noi`.
- Xong cảnh thì thưởng xu trong game qua `Bridge.reward` như 消消乐. `sw.js` không lưu tệp `.gz` (Worker đã tự lưu trong kho riêng).
- Kiểm: `node tools/test/noi-phim.js <ảnh> 390 844 [7|9|12]` (nói thật bằng giọng giả lập rồi truyện chạy tiếp) · `node tools/test/phim.js` (bấm Để sau).
- Phim mẫu để gửi duyệt: `node tools/noi/phim-mau.js ra.mp4 --chon 2b` (vẽ từng khung, khoảng 8 phút trên máy không có card đồ hoạ; `--anh 1,8,20` chỉ chụp vài giây).

## Mời gửi giọng cho Bảo (28/12)
Màn kết quả có khối "Để Bảo nghe thử giọng bạn" (`ketQua`, nút `#kBao` → `guiBao`), không hiện ở cảnh ngắn trong phim (`NGAN`). Chọn câu máy chấm thấp nhất, viết sẵn lời nhắn (điểm, câu, chữ sai), mở chat riêng theo `../lien-he.js`. Messenger điền sẵn lời qua `?text=`; Zalo không điền được nên lời được chép vào bộ nhớ tạm. Giọng thu trong cuộc gọi không gửi đi: người học bấm giữ micro trong khung chat nói lại. Không ghi giá, không ghi ngày mở nhóm ở đây.
