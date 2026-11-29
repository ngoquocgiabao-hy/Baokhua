# Gói học mới, trả tiền là nhận mã, trang chủ v4 và sửa lỗi người chơi báo (27/11/2026)

> **Cập nhật 29/11/2026:** anh Bảo chọn bảng giá theo **Hiến chương V7**: thẻ tự học 99.000đ/3 tháng, 299.000đ/năm, **lớp 8 buổi cùng Bảo 1.200.000đ** (mở khi đủ 3 người đã trả tiền). Gói Đồng hành 1.500.000đ và Chuyên sâu 3.550.000đ đã bỏ khỏi trang và máy chủ. Phần phân tích giá thị trường bên dưới giữ làm tư liệu; mục 2 không còn là bảng giá đang bán. Quy trình "trả tiền là nhận mã" và phần sửa lỗi "phải bấm 2 lần" giữ nguyên.

Nhánh `claude/lop-dua-top`. **Chưa lên baokhua.com**: chờ Bảo gõ "duyệt đăng".
Máy chủ Cloudflare (gói Workers Free, tài khoản của Bảo) **đã chạy**: https://baokhua-lop.lop-server.workers.dev

## 0. Tóm tắt
- **Trang chủ v4**: làm rõ 2 sản phẩm ngay sau phần đầu trang: **Game 3D** (Khách sạn Vịnh Ā Bǎo) và **Ā Bǎo 抢答 (qiǎngdá – thi giành trả lời) · Lớp đua top** (phần mềm cho thầy cô soạn giáo trình và cho lớp thi đua, tiếng Trung và tiếng Anh). Thêm mục `#lop-dua-top` (vòng thẻ 3D, điện thoại học sinh, bảng xếp hạng) và mục `#goi-hoc` (4 gói).
- **Gói học (`membership.html`)**: 4 gói 99.000đ · 299.000đ · **1.500.000đ Đồng hành** · **3.550.000đ Chuyên sâu**. Bỏ Google Form: bấm chọn gói → có mã đơn → chuyển khoản → **mã thẻ hiện ngay trên trang** khi tiền về.
- **Máy chủ**: thêm đơn hàng + kho mã thẻ (450 mã mới đã nạp vào kho trên Cloudflare, dấu băm đã thêm vào game). Tự động hoàn toàn khi Bảo nối SePay; trước đó Bảo bấm "Đã nhận tiền" trong trang quản trị.
- **Lỗi "trả lời đúng vẫn không mua được, phải bấm 2 lần"**: đã sửa trong game Khách sạn (v8.6).
- **Bài học hôm nay**: một dấu `)` thừa làm cả `lop/` không chạy trên máy chủ thật; đã sửa, đã thêm bài kiểm cú pháp `tools/test/js-syntax.mjs` vào `run-all.sh` và vào bước deploy.

## 1. Giá thị trường (tra 26–27/11/2026)
| Loại | Mức giá | Nguồn |
|---|---|---|
| App luyện phát âm tiếng Anh ELSA Pro 1 năm | giá niêm yết 1.595.000đ, thường bán 695.000–985.000đ theo đợt | vn.elsaspeak.com (trang báo giá, trang ELSA Pro) |
| Prep (học trực tuyến qua app) | từ 1.490.000đ/khoá | prepedu.com (blog của Prep, cần đối chiếu) |
| Luyện thi HSK có giáo viên (THANHMAIHSK) | HSK3 + HSKK 1.330.000đ; HSK4 + HSKK 1.600.000đ một khoá | thanhmaihsk.edu.vn/khoa-hoc-luyen-thi-hsk |
| Tiếng Anh trực tuyến có giáo viên Việt | 2–5 triệu/khoá; 3–8 triệu/3 tháng | prepedu.com (bài tổng hợp) |
| Lớp nhóm nhỏ trực tuyến | 50.000–90.000đ/buổi | bài so sánh trung tâm TP.HCM (zim.vn, hoc-ba.edu.vn) |
| Kèm 1-1 trực tuyến | 150.000–280.000đ/buổi; giao tiếp 250.000–300.000đ/buổi | như trên + trang trung tâm |
| Lệ phí thi HSK, HSKK | từ 530.000đ | prepedu.com/vi/blog/thi-hsk-bao-nhieu-tien |

Đọc bảng: 299.000đ/năm của mình rẻ hơn app phát âm (ELSA) và rẻ hơn mọi khoá có người dạy. Đó là đúng cho **tự học**, nhưng nếu chỉ có 1 mức giá thấp thì người cần người kèm sẽ nghĩ "rẻ thế chắc không ai dạy thật". Hai gói mới là để có chỗ cho nhóm người đó.

## 2. Thiết kế 4 gói và lý do
| Gói | Giá | Có gì | So với thị trường |
|---|---|---|---|
| Tự học 3 tháng | 99.000đ | Game 3D mở 3★ → 5★, Thử thách Boss, tài liệu + nhóm Zalo bài giảng | Cửa vào để thử nghiêm túc |
| Tự học 1 năm | 299.000đ (≈ 820đ/ngày) | Như trên, cả năm | Rẻ hơn app phát âm |
| **Đồng hành 1 năm** | **1.500.000đ** (≈ 4.100đ/ngày, khoảng 3 cốc trà sữa/tháng) | Tự học 1 năm + Bảo nghe và sửa **3 đoạn ghi âm/tuần** qua Zalo + **2 buổi ôn nhóm/tháng** (Google Meet 60 phút) + kiểm tra tiến độ mỗi tháng bằng Lớp đua top | 24 buổi nhóm × 50–90 nghìn = 1,2–2,2 triệu, chưa tính sửa ghi âm. Ngang ELSA niêm yết nhưng có **người thật** sửa |
| **Chuyên sâu 1 năm** | **3.550.000đ** (≈ 9.700đ/ngày, khoảng 7 cốc trà sữa/tháng) | Đồng hành + **nhóm theo nghề ≤ 6 người, 4 buổi/tháng** (60–90 phút) + **1 buổi kèm riêng 30 phút/tháng**. Nhóm: Lễ tân KS – du lịch · Nhà máy – kỹ thuật – QC · HSK3–HSK4 + HSKK · Tiếng Anh lễ tân | 48 buổi nhóm × 50–90 nghìn + 12 buổi kèm riêng ngắn ≈ 3,3–6 triệu. Ở mức dưới-giữa thị trường: đủ cao để tin, vẫn dễ chọn |

Tâm lý mua (theo skill chuyên gia sale):
- **Giá trị trước, giá sau**: mỗi thẻ ghi "có gì" và "ai sửa cho bạn" trước con số.
- **Gói giữa là lựa chọn hợp lý**: Đồng hành là bước nhảy rõ nhất (từ "tự học" sang "có người thật sửa"); Chuyên sâu cho người đi làm cần đúng nghề. Gói 99k giữ vai cửa thử.
- **Không tạo khan hiếm giả**: "tối đa 6 người" là giới hạn thật vì Bảo dạy từng buổi; "mở khi đủ 3 người" nói thẳng. Không gạch giá, không đếm ngược, không ghi "giảm giá" (chưa có giá gốc nào đã bán).
- **Quy ra ngày, ra cốc trà sữa**: theo đúng góp ý của người chơi thử (mục 4).
- **Không bị thiệt thời gian**: 12 tháng tính từ **buổi học nhóm đầu tiên**, không tính từ ngày chuyển khoản.
- **Giá nhất quán**: bảng giá nằm ở máy chủ (`GOI` trong `tools/lop-server/src/index.js`); trình duyệt gửi giá khác cũng không ăn (đã có bài kiểm).

Chưa làm (để không hứa quá sức): không bán 1-1 dài, không bán theo buổi lẻ, không ghi ngày mở nhóm.

## 3. Quy trình trả tiền là nhận mã
1. Người mua chọn gói trên `membership.html` → máy chủ tạo **mã đơn** `BK` + 6 ký tự (không có O/I/0/1 cho khỏi nhầm). Gói có lớp phải để lại Zalo/SĐT.
2. Trang hiện số tiền, nội dung chuyển khoản = mã đơn (bấm là chép), thông tin tài khoản và QR có sẵn.
3. Tiền về:
   - **Có SePay** (khi Bảo nối): SePay gọi máy chủ → kiểm khoá, tiền vào, đủ tiền, mã đơn có trong nội dung (ngân hàng chèn thêm chữ vẫn nhận), mã giao dịch chưa dùng → **cấp mã ngay**.
   - **Chưa có SePay**: Bảo mở `https://baokhua-lop.lop-server.workers.dev/#kho` → **Đơn hàng & mã thẻ** → thấy tiền đúng mã đơn, đủ số tiền → bấm **Đã nhận tiền**.
4. Trang người mua tự hỏi máy chủ (4 giây/lần trong 30 phút đầu, sau đó 30 giây) → hiện mã `BK1Y-XXXX-XXXX` + nút chép + nút "Mở game, dán mã" (`hotel/#the`). Đơn lưu trên máy người mua, quay lại vẫn thấy.
5. Lỗi mới cần liên hệ: chuyển thiếu, quên ghi mã đơn, kho hết mã → trang chỉ sang Zalo.

Các trường hợp đã thử (44 bài kiểm máy chủ đạt): webhook không khoá bị chặn · chuyển thiếu chưa cấp · gửi lại không cấp trùng · tiền ra bị bỏ qua · sai khoá không xem được đơn người khác · xác nhận tay phải có khoá quản trị. Thử thật trên trang: đơn → giả lập tiền về → mã hiện trên trang → mã đúng với dấu băm trong game.

**Bắt buộc đi cùng nhau khi đăng**: `membership.html` + `hotel/index.html` (dấu băm 450 mã mới). Nếu chỉ đăng trang gói học mà chưa đăng game thì mã mới sẽ bị game báo sai.

## 4. Góp ý của một người chơi thử (từ 5/11) → đã làm gì
| Góp ý | Việc đã làm | Trạng thái |
|---|---|---|
| Cuốn nhất là xây khách sạn, tiêu xu | Giữ nguyên trục chính; trang chủ đưa Game 3D lên đầu mục sản phẩm | Xong |
| Trả lời đúng vẫn không mua được, phải bấm 2 lần | Gốc lỗi: bảng mua được vẽ lại mỗi khi xu thay đổi, nên đúng lúc ngón tay đang chạm thì nút bị thay bằng nút mới, lần chạm đầu rơi vào nút cũ. Sửa: không vẽ lại khi đang giữ tay (tối đa 4 giây), vẽ bù 0,4 giây sau khi thả; nội dung không đổi thì không vẽ lại. `hotel/index.html` (`BuildGuard`), `sw.js` → `bk-hotel-v8-6` | Xong, đã thử trong game |
| Form + QR chờ xác nhận tay lâu, không yên tâm; muốn trả tiền là có mã | Quy trình mục 3 | Xong phần máy; tự động hoàn toàn cần SePay |
| Quy giá ra "vài cốc trà sữa" có chuyên gia sửa phát âm là hợp lý | Dùng trên thẻ Đồng hành, Chuyên sâu | Xong |
| Biến chơi game thành nội dung (highlight, livestream) | Ghi vào ĐỀ XUẤT CHO ĐỘI (mục 7) | Chờ Media/Tiếp thị |

## 5. Quy trình góp ý mới (đề xuất áp dụng từ nay)
1. Mỗi thư góp ý → tách thành dòng việc, xếp **CHẶN – KHÓ CHỊU – NHỎ** trong 24 giờ.
2. Lỗi CHẶN/KHÓ CHỊU: sửa trên nhánh, chạy `bash tools/test/run-all.sh` (nay có kiểm cú pháp), chờ "duyệt đăng".
3. Trong 48 giờ, Bảo trả lời người góp ý: đã sửa gì, khi nào lên trang (bản nháp thư ở ngoài repo, trong ghi chú bàn giao).
4. Hỏi người góp ý có đồng ý cho trích lời làm bằng chứng không. Chưa đồng ý thì không dùng tên, không dùng lời.
5. Mua bán: khách chỉ liên hệ khi có lỗi; Bảo xem trang quản trị đơn 2 lần/ngày cho tới khi nối SePay.

## 6. Đã kiểm
- Máy chủ trên máy (`wrangler dev`): 44/44 bài đạt. Máy chủ thật: `/api/goi` trả đúng 4 gói; phòng WebSocket: giáo viên mở phòng, học sinh vào, câu hỏi tới, đáp án về giáo viên trong 67 ms.
- Ván thật trên `https://baokhua-lop.lop-server.workers.dev`: giáo viên mở phòng (375×667) → học sinh vào bằng link QR (360×640) → bắt đầu → học sinh trả lời đúng, thấy điểm và hạng.
- Không tràn ngang: trang chủ, gói học, `lop/` ở 360×640, 375×667, 390×844, màn ngang 667×375, máy chiếu 1280×720.
- Cú pháp mọi trang: `node tools/test/js-syntax.mjs` đạt.
- Game Khách sạn, trang chủ, 消消乐: kết quả `tools/test/hotel-smoke.js`, `home.js`, `xiao.js` ghi ở khối bàn giao.

## 7. ĐỀ XUẤT CHO ĐỘI (không tự làm)
- **Media/Tiếp thị – game thành nội dung**: (1) "1 phút xây khách sạn 5★" quay màn hình tua nhanh, phụ đề chữ Hán + pinyin + nghĩa; (2) "Trả lời sai thì khách bỏ đi" – cắt khoảnh khắc thua/thắng có tiếng; (3) livestream 20 phút "Lớp đua top với người xem": Bảo mở phòng, người xem vào bằng PIN, bảng xếp hạng hiện trên màn (phòng chịu được vài chục người; chưa đo trên 100); (4) mỗi tuần 1 video "góp ý của người chơi → bản sửa" khi người đó đồng ý.
- **Thiết kế game**: thêm nút "Góp ý nhanh" trong menu game (mở Zalo kèm phiên bản game) để lỗi như "bấm 2 lần" tới sớm hơn.
- **Biên tập viên**: soát nội dung tiếng Anh cho nhóm "Tiếng Anh lễ tân" trước khi mở nhóm.

## 8. Checklist 5 phút trên điện thoại cho Bảo
1. Mở https://baokhua-lop.lop-server.workers.dev trên máy tính → Bộ câu hỏi → **Mở phòng**. Điện thoại quét QR → nhập tên → máy tính bấm **Bắt đầu** → trả lời 2 câu.
2. Đặt khoá quản trị (mục 9, câu 2) → mở `…/#kho` → **Đơn hàng & mã thẻ**: thấy chip "Kho BK1Y: còn …".
3. Sau khi duyệt đăng: điện thoại mở `baokhua.com/membership.html` → chọn Tự học 3 tháng → thấy mã đơn, số tiền, nút chép. (Không cần chuyển tiền; đơn chờ quá 3 ngày tự hết hạn.)
4. Trang chủ: cuộn tới "Hai sản phẩm, một người dạy", "Lớp đua top", "Gói học" – xoay ngang điện thoại, không vỡ.
5. Game: tab 🛒 Mua đồ – chọn món, trả lời đúng ở chợ đêm, bấm một lần là mua được.

## 9. CHỦ DUYỆT
Xem khối bàn giao trong phiên làm việc (tối đa 3 câu/ngày).

## Nguồn
- Cloudflare Workers/Durable Objects/D1 – giá và giới hạn: developers.cloudflare.com (đã dẫn ở `tools/lop-server/README.md`).
- ELSA: https://vn.elsaspeak.com/bao-gia-hoc-phi-elsa-speak/ · https://vn.elsaspeak.com/elsa-pro/
- Prep: https://prepedu.com/vi/blog/khoa-hoc-tieng-trung-bao-nhieu-tien · https://prepedu.com/vi/blog/khoa-hoc-tieng-anh-giao-tiep-bao-nhieu-tien · https://prepedu.com/vi/blog/thi-hsk-bao-nhieu-tien
- THANHMAIHSK: https://thanhmaihsk.edu.vn/khoa-hoc-luyen-thi-hsk/ · https://thanhmaihsk.edu.vn/mot-khoa-hoc-tieng-trung-bao-nhieu-tien/
- Lớp nhóm, kèm 1-1: https://zim.vn/trung-tam-hsk-tphcm · https://hoc-ba.edu.vn/cam-nang-hsk-hskk/hoc-phi-hsk3
- SePay (gói 0đ: 50 giao dịch/tháng; gói 120.000đ/tháng; có webhook – trang có thể cũ, kiểm lại khi đăng ký): https://sepay.vn/bang-gia.html
