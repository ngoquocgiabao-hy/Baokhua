# Ā Bǎo 抢答 (qiǎngdá – thi giành trả lời) · Lớp đua top
Nghiên cứu đối thủ, MVP, phương án kỹ thuật và bản chạy thử · 25/11/2026

**Trạng thái:** đề xuất, chờ chủ duyệt. Nằm trên nhánh `claude/lop-dua-top`, tách từ `main` đang chạy (36bae52). Chưa merge, chưa push, chưa đăng.
**Cập nhật 25/11 tối – bản v2:** chủ trả lời "Chưa đăng", yêu cầu đẹp và mượt hơn, thêm giáo trình 3D tự xây, câu hỏi tự cập nhật theo giáo trình, học sinh dùng được thật, thu thập được giáo trình của thầy cô, làm Cloudflare 0đ trước. Xem **mục 11**. Các mục 1–10 là bản v1 (giữ để đối chiếu).
**Người soạn:** Claude Code (Xưởng Game và Web).
**GIẢ ĐỊNH:** tên tạm "Ā Bǎo 抢答 · Lớp đua top" và đường dẫn tạm `baokhua.com/lop/`. Chủ chốt tên thật.

> Repo này công khai. Báo cáo không ghi sổ sách, doanh thu, giá vốn hay hiến chương nội bộ. Nếu đẩy nhánh lên GitHub thì ai cũng đọc được báo cáo này. Nên chép báo cáo sang Drive `02_BAO_CAO/05_KINH_DOANH_TIEP_THI` rồi mới push.

---

## 0. Tóm tắt
1. **Khoảng trống rõ nhất:** chưa thấy nền tảng đua top trực tiếp nào hiểu tiếng Trung. Các nền tảng quốc tế coi chữ Hán chỉ là chữ thường. Pinyin phải tự gõ dấu. Không tô màu thanh điệu, không tự sinh câu hỏi thanh điệu, không có đọc mẫu chuẩn giọng Phổ thông. Các nền tảng Việt (Azota, OLM) mạnh về giao bài, chấm bài, chương trình phổ thông, nhưng không làm sâu tiếng Trung.
2. **MVP nhỏ nhất:** giáo viên tạo bộ câu → mở phòng (PIN + QR) → học sinh vào bằng trình duyệt, chỉ nhập tên gọi, không cần tài khoản → đua top theo tốc độ và chuỗi đúng → bảng xếp hạng → báo cáo theo học sinh, theo câu, xuất CSV. Điểm khác biệt: gõ pinyin bằng số tự ra dấu, màu thanh điệu, câu "chọn thanh điệu" tự sinh đáp án, đọc mẫu, pinyin dưới đáp án bật/tắt theo trình độ, chế độ chơi theo tổ cho lớp không có điện thoại.
3. **Kỹ thuật đề xuất:** giữ trang tĩnh trên GitHub Pages như hiện nay, thêm máy chủ phòng chơi trên Cloudflare Workers + Durable Objects. Ước tính 0đ/tháng ở mức thử nghiệm, khoảng 130.000đ ở mức 300 giáo viên, khoảng 740.000đ ở mức 3.000 giáo viên. Đây là ước tính chưa đo.
4. **Pháp lý:** Nghị định 13/2023 đã hết hiệu lực từ 01/01/2026. Nay áp dụng Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15 và Nghị định 356/2025/NĐ-CP. Rủi ro chính: dữ liệu trẻ em, chuyển dữ liệu ra nước ngoài, lưu trữ dữ liệu tại Việt Nam. Cách giảm rủi ro: học sinh không có tài khoản, chỉ có biệt danh. Vẫn cần luật sư xác nhận trước khi chạy thử với lớp có học sinh dưới 16 tuổi.
5. **Bản chạy thử đã có:** `lop/index.html`, một tệp 92 KB, không thư viện, không máy chủ. Đã chạy thử ở 375×667, 667×375, 360×640 và 1280×720. Giới hạn: máy học sinh phải là tab của cùng trình duyệt với máy giáo viên, vì bản thử chưa có máy chủ.

---

## 1. Hiện trạng baokhua.com (kiểm 25/11/2026)
| Mục | Kết quả | Cách kiểm |
|---|---|---|
| Đăng ký | Hostinger, tạo 01/11/2026, hết hạn 01/11/2029 | `whois baokhua.com` |
| DNS | Máy chủ tên Hostinger (`aster/helios.dns-parking.com`). Bản ghi A trỏ về IP GitHub Pages 185.199.109.153, .110.153, .111.153. `www` là CNAME về `baokhua.com`. | `dig` |
| Trang trả về | `Server: GitHub.com`, HTTPS chạy. `ngoquocgiabao-hy.github.io/Baokhua/` chuyển 301 về `baokhua.com` | `curl -I` |
| Repo | Nhánh `main` có tệp `CNAME` = `baokhua.com`. Trang đang chạy là `index.html` (trang chủ v3.1), `hotel/` (game chính), `game.html`, `membership.html`. | `git show origin/main` |

**Kết luận:** baokhua.com đang chạy GitHub Pages từ chính repo này. Sản phẩm mới đặt ở `baokhua.com/lop/` không tốn thêm tên miền. GitHub Pages chỉ phục vụ trang tĩnh, nên phần chơi nhiều máy cùng lúc cần một dịch vụ riêng (mục 5).

**Khớp định hướng đội:**
- `CLAUDE.md` hiện ghi dự án chính là game Khách sạn. 抢答 là nhánh sản phẩm mới, nên cần chủ duyệt thứ tự ưu tiên (mục 10).
- Lớp Zoom đang hoãn. 抢答 dùng được ngay khi lớp mở lại, trên Google Meet chia sẻ màn hình hoặc máy chiếu ở lớp thật.
- Mọi chữ tiếp thị theo luật đội: không ghi "miễn phí / không mất phí", không nhắc hoàn tiền hay S-VIP, ghi HSK6, không hứa ngày khai giảng. Bản chạy thử đã theo các luật này.
- Câu hỏi dùng định dạng chung (mục 3 hồ sơ đội), thêm vài trường phụ. Bộ mẫu lấy nguyên 9 câu `bc-01` → `bc-09` từ game Đánh Boss đang chạy.

---

## 2. Bảng đối thủ
Giá là giá niêm yết khi kiểm, chưa thuế. "Nguồn thứ ba" nghĩa là không đọc được trang chính thức, nên số liệu chưa chắc.

| Nền tảng | Giá cho giáo viên | Giáo viên tạo bài | Học sinh vào chơi | Báo cáo cho giáo viên | Chữ Hán · pinyin · phát âm | Điểm yếu với giáo viên Việt dạy Trung/Anh |
|---|---|---|---|---|---|---|
| **Kahoot!** | Bảng trên trang: Go 0đ tối đa 40 người/trận; Bronze $3, Silver $7, Gold $10, One $19 mỗi tháng (trả theo năm), tối đa 50/100/200/800 người. Một số nguồn thứ ba ghi gói 0đ chỉ 10 người. [1][2] | Trình soạn câu hỏi, kho bài có sẵn | Nhập PIN trên trình duyệt hoặc app, không cần tài khoản [3] | Có, bản trả phí đầy đủ hơn (chi tiết chưa kiểm chứng) | Gõ chữ Hán được. "Read aloud" dùng Azure TTS cho 37 ngôn ngữ, chưa xác nhận có tiếng Trung [4]. Giáo viên không tạo được âm thanh từ chữ câu hỏi [5]. Pinyin phải tự gõ dấu. | Giá USD, trả theo năm bằng thẻ quốc tế. Không có gì riêng cho tiếng Trung. |
| **Wayground** (Quizizz cũ) | Gói Basic 0đ. Giới hạn học sinh mỗi phiên: nguồn thứ ba ghi 100, nguồn khác ghi 30 (chưa kiểm chứng). Gói trường báo giá riêng. [6][7] | Trình soạn, kho bài, AI | `joinmyquiz.com` hoặc `wayground.com/join`, nhập mã [6] | Mạnh (theo câu, theo học sinh). Chưa đọc được trang giá chính thức (404). | Read Aloud có nhiều ngôn ngữ, chưa xác nhận tiếng Trung [8]. Pinyin tự gõ. | Đổi tên từ 11/2025 nên giáo viên dễ lẫn. Gói trường giá USD. |
| **Blooket** | 0đ tối đa khoảng 60 người. Plus khoảng $4,99/tháng trả theo năm, khoảng 300 người. (nguồn thứ ba) [9] | Bộ câu hỏi + nhiều chế độ game | Nhập Game ID | Có, cơ bản | Không thấy tài liệu về TTS hay pinyin | Game hoá nặng tính may rủi, ít tập trung luyện ngôn ngữ. Giao diện tiếng Anh. |
| **Gimkit** | Pro $14,99/tháng hoặc $59,88/năm (nguồn thứ ba). Basic có 3 chế độ xoay vòng; tải ảnh và âm thanh chỉ có ở Pro. [10] | Bộ câu hỏi ("kit") | Nhập mã | Có | Âm thanh phải tự tải lên (Pro) | Như Blooket. Bản 0đ hạn chế chế độ chơi. |
| **Quizlet Live** | Giáo viên đánh dấu tài khoản là giáo viên mới mở phòng được. Giá Plus cho giáo viên khoảng $7,99–9,99/tháng (nguồn thứ ba, chưa kiểm chứng). [11][12] | Từ bộ thẻ từ vựng | Nhập mã, chơi theo đội | Cơ bản | Có TTS tiếng Trung Phổ thông [13] | Chỉ dạng ghép thẻ từ vựng, ít loại câu. Không có pinyin dưới đáp án hay câu thanh điệu. |
| **Mentimeter** | Tài khoản tạo trước 04/11/2026: tối đa 50 người/tháng. Tạo sau ngày đó: không giới hạn người nhưng giới hạn xem kết quả. [14] | Slide trình chiếu + câu hỏi | Nhập mã ở menti.com | Kết quả theo slide | Không chuyên ngôn ngữ | Thiên về khảo sát, trình chiếu, ít chất "đua top". |
| **Wordwall** | Basic: 3 hoạt động. Standard 66.000–110.000đ/tháng (880.000đ/năm); Pro 99.000–165.000đ/tháng (1.320.000đ/năm). Trang hiện giá bằng VND. [15] | Hơn 30 mẫu trò chơi, in được | Chủ yếu chơi trên máy chiếu hoặc giao bài qua link | Bảng xếp hạng bài giao | Pinyin tự gõ, không đọc mẫu | Chế độ nhiều máy cùng lúc theo thời gian thực hạn chế (chưa kiểm chứng). |
| **Azota** (Việt Nam) | Gói 0đ: không giới hạn lượt thi, lớp, học sinh; 1 tệp tải về mỗi tháng. VIP từ 149.000đ/tháng hoặc 999.000đ/năm. Gói tổ chức (50 giáo viên, 1 TB) báo giá riêng. [16] | Tạo đề, giao bài, chấm bài, thi online | Link hoặc mã, có tài khoản học sinh | Mạnh: điểm, thống kê, chấm tự động | Không thấy tính năng riêng cho tiếng Trung | Thiên về kiểm tra và chấm bài, không phải đua top trực tiếp. |
| **OLM** (Việt Nam) | VIP giáo viên 1.400.000đ/năm mọi môn hoặc 800.000đ/năm một môn. Gói trường 3–5 triệu đồng/năm. (theo kết quả tìm kiếm, cần kiểm lại trên trang) [17][18] | Ngân hàng câu theo chương trình phổ thông, tạo đề theo ma trận | Tài khoản học sinh | Thống kê, báo cáo | Không chuyên tiếng Trung | Bám chương trình phổ thông. Tiếng Trung thực chiến (khách sạn, nhà máy) không phải trọng tâm. |
| **ClassIn** (có bản Việt) | App có gói Pro 399.000đ (App Store VN), gói trung tâm báo giá riêng [19] | Lớp học trực tuyến, bảng trắng | Tài khoản | Có | Không chuyên | Là phòng học trực tuyến, không phải đua top. |
| **Chuyên tiếng Trung** | Arch Chinese: tạo phiếu quiz in PDF, tự thêm pinyin, không có chơi trực tiếp [20]. BeMoFun: trò chơi lớp học trên trình duyệt (Pinyin Match, Pinyin Wheel, Hanzi Blocks), học sinh không cần tài khoản, không thấy chế độ nhiều máy [21]. Migii HSK, Hanzii (sản phẩm Việt): tự học, luyện thi HSK, không thấy công cụ lớp học cho giáo viên [22]. | | | | | |

**Đọc nhanh:** đua top trực tiếp thì có Kahoot, Wayground, Blooket, Gimkit, Quizlet Live, nhưng không bên nào hiểu tiếng Trung. Hiểu tiếng Trung thì có Arch Chinese, BeMoFun, nhưng không có chơi nhiều máy và không có báo cáo. Ở Việt Nam, Azota và OLM là thói quen của giáo viên phổ thông, nhưng không phải trò chơi đua top và không làm sâu tiếng Trung.

---

## 3. Khoảng trống mình chiếm được
1. **Đua top cho tiếng Trung, làm từ gốc.** Gõ `ni3 hao3` ra `nǐ hǎo`. Tô màu thanh điệu cho cả pinyin và chữ Hán. Câu "chọn thanh điệu" tự sinh 3 đáp án nhiễu. Đọc mẫu giọng Phổ thông. Pinyin dưới đáp án bật/tắt theo trình độ (HSK0–1 bật, HSK3 tắt). Chưa thấy đối thủ nào có đủ các thứ này trong chế độ chơi trực tiếp.
2. **Tiếng Việt và giá VND.** Giao diện, hướng dẫn và thanh toán bằng tiếng Việt, chuyển khoản hoặc QR, không cần thẻ quốc tế hay trả cả năm bằng USD.
3. **Lớp không có điện thoại, mạng yếu.** Chế độ "tổ giơ thẻ" (giáo viên bấm thay cho từng tổ), một máy chiếu là đủ. Trang nhẹ: một tệp 92 KB, không tải thư viện.
4. **Nội dung thực chiến có sẵn.** Bộ câu lễ tân khách sạn, nhà máy, HSK0–4, tiếng Anh khách sạn. Đây là thế mạnh nội dung của Bảo Khựa, giáo viên mới có thể dùng ngay.
5. **Ít dữ liệu cá nhân.** Học sinh không cần tài khoản, chỉ nhập tên gọi. Rủi ro dữ liệu trẻ em thấp hơn các nền tảng bắt học sinh tạo tài khoản (Azota, OLM).
6. **Đường về phễu bán hàng.** Học sinh chơi xong thấy lời mời ôn tiếp bằng game Khách sạn và thẻ tự học (chỉ thêm khi chủ duyệt chữ).

Lưu ý: "chưa thấy" không có nghĩa là "không có". Tìm kiếm có giới hạn. Quy mô thị trường giáo viên tiếng Trung ở Việt Nam: **chưa kiểm chứng**, chưa có số liệu có nguồn.

---

## 4. MVP đề xuất
**Người dùng đầu tiên:** lớp của chính Bảo khi mở lại, và 3–5 giáo viên tiếng Trung/Anh tư nhân hoặc trung tâm nhỏ (dùng thử, chủ duyệt việc liên hệ).

**Luồng chính**
1. Giáo viên đăng nhập (Google hoặc email). Bản chạy thử chưa có bước này: dữ liệu lưu ngay trên máy.
2. Tạo bộ câu hỏi: gõ tay, dán JSON theo định dạng chung, nhập từ Google Trang tính (CSV, làm sau MVP). Ba loại câu: Trắc nghiệm, Nghe rồi chọn, Chọn thanh điệu.
3. Mở phòng: PIN 6 số + mã QR trên máy chiếu.
4. Học sinh mở `baokhua.com/lop/#vao`, nhập PIN và tên gọi. Không cần tài khoản, không cài app.
5. Đua top: câu hỏi hiện trên máy chiếu và điện thoại, có đếm giờ. Điểm theo tốc độ và chuỗi đúng. Sau mỗi câu: đáp án, giải thích, đọc mẫu, rồi bảng xếp hạng 5 người đầu.
6. Kết thúc: bục 3 người đầu, mỗi học sinh thấy hạng và số câu đúng của mình.
7. Báo cáo cho giáo viên: tỉ lệ đúng chung, câu dưới 50% đúng ("nên dạy lại"), đáp án sai chọn nhiều nhất, từng học sinh từng câu, xuất CSV. MVP thật lưu báo cáo trên máy chủ để xem lại từ máy khác.

**Không làm trong MVP:** tài khoản học sinh, giao bài về nhà, AI soạn câu, app di động, thanh toán trong app, bảng xếp hạng toàn quốc.

**Khác biệt cho tiếng Trung:** chữ Hán to, rõ, dùng phông Trung chỉ cho chữ Hán (chữ Việt vẫn phông hệ thống); pinyin gõ số tự ra dấu; màu thanh (đỏ thanh 1, cam thanh 2, xanh lá thanh 3, xanh dương thanh 4, xám thanh nhẹ); câu thanh điệu tự sinh đáp án; đọc mẫu; pinyin dưới đáp án bật/tắt. Sau MVP: **giọng thật của giáo viên** (thu 3–5 giây mỗi câu ngay trong trình soạn) thay cho giọng máy. Đây cũng là điểm "người thật dạy" của Bảo Khựa.

**Khác biệt cho tiếng Anh:** đọc mẫu giọng Anh, câu nghe, bộ Hotel English. Sau MVP: phiên âm IPA tuỳ chọn, chọn giọng Anh–Anh hoặc Anh–Mỹ.

**Đo pilot 2 tuần:** tỉ lệ phiên chạy hết, số học sinh mỗi phiên, giáo viên quay lại ở tuần 2, số lần rớt kết nối, câu hỏi bị báo lỗi.

---

## 5. Phương án kỹ thuật và chi phí mỗi tháng
**Giả định để tính** (chưa đo thật): mỗi phiên có 30 học sinh, 10 câu, khoảng 10 phút. Mỗi phiên khoảng 1.600 lượt gửi tin (máy chủ gửi câu, kết quả, bảng xếp hạng cho từng học sinh; học sinh gửi đáp án), khoảng 0,8 MB. Tỷ giá giả định 26.300đ/USD. Giá chưa thuế.

| Mức | Giáo viên | Phiên/tháng | Lượt học sinh | Tin/tháng | Kết nối cùng lúc lúc đông nhất |
|---|---|---|---|---|---|
| 1 · Thử nghiệm | 20 | 200 | 6.000 | khoảng 0,3 triệu | khoảng 150 (5 lớp cùng giờ) |
| 2 · Tăng trưởng | 300 | 3.000 | 90.000 | khoảng 4,8 triệu | khoảng 1.550 (50 lớp) |
| 3 · Phủ rộng | 3.000 | 30.000 | 900.000 | khoảng 48 triệu | khoảng 15.500 (500 lớp) |

| Phương án | Cách làm | Mức 1 | Mức 2 | Mức 3 | Ưu | Nhược |
|---|---|---|---|---|---|---|
| **A. Cloudflare Workers + Durable Objects** (đề xuất) | Mỗi phòng là một Durable Object giữ WebSocket của cả lớp và lưu kết quả vào SQLite của nó. Trang tĩnh vẫn ở GitHub Pages. | **0đ** (gói Workers Free có Durable Objects: 100.000 request/ngày, 13.000 GB-s/ngày) | **khoảng $5 ≈ 130.000đ** (gói Paid: 1 triệu request và 400.000 GB-s mỗi tháng) | **khoảng $28 ≈ 740.000đ** (vượt khoảng 1,85 triệu GB-s × $12,5/triệu) | Rẻ, mở rộng theo từng phòng. Tin WebSocket gửi ra không tính tiền, tin gửi vào tính tỉ lệ 20:1. [23] | Phải viết mã máy chủ (JS). Dữ liệu lưu ngoài Việt Nam. Gói Paid cần thẻ. |
| **B. Supabase** (Realtime + Postgres + Auth) | Kênh Realtime Broadcast cho phòng, Postgres lưu kết quả, Auth cho giáo viên | 0đ, nhưng dự án tự tạm dừng sau 1 tuần không dùng và tối đa 200 kết nối. Chạy thật nên dùng Pro $25 ≈ 660.000đ. | **khoảng $36 ≈ 950.000đ** (Pro $25 + 1.050 kết nối vượt × $10/1.000) | **khoảng $283 ≈ 7,4 triệu đồng** (tin vượt 43 triệu × $2,5/triệu + kết nối vượt 15.000 × $10/1.000) | Có sẵn đăng nhập, cơ sở dữ liệu SQL, làm báo cáo nhanh [24] | Giá tăng nhanh theo số học sinh cùng lúc. Bản 0đ dễ bị tạm dừng giữa kỳ nghỉ. |
| **C. Firebase Realtime Database** (+ Auth) | Phòng là một nhánh dữ liệu, học sinh nghe thay đổi | Gói Spark 0đ chỉ cho 100 kết nối cùng lúc, nên giờ đông cần gói Blaze (trả theo dùng, cần thẻ). Khoảng 0đ. | khoảng 0đ (2,4 GB tải xuống, dưới mức 10 GB/tháng không tính tiền) | **khoảng $15–40 ≈ 0,4–1 triệu đồng** (tải xuống $1/GB sau 10 GB, lưu trữ $5/GB sau 1 GB; chưa tính phần đệm giao thức) [25] | Rẻ ở mức nhỏ, thư viện có sẵn, tự nối lại khi mạng chập chờn | Cần thẻ ngay từ đầu (Blaze). Truy vấn viết sai dễ làm tiền tăng vọt. Làm báo cáo khó hơn SQL. |
| **D. Máy chủ ảo tự quản** (Node.js + WebSocket + SQLite) | Một máy chủ ảo, sau thêm máy | khoảng $5–10 (chưa kiểm chứng giá cụ thể) | khoảng $5–10 | khoảng $40–60 (2–3 máy + cân bằng tải, chưa kiểm chứng) | Chi phí cố định. Có thể đặt máy chủ ở Việt Nam để đáp ứng việc lưu dữ liệu trong nước. | Phải tự vá bảo mật, sao lưu, theo dõi. Nặng với đội một người. |
| *(loại)* P2P WebRTC, máy giáo viên làm máy chủ | | | | | Gần như 0đ | Vẫn cần máy chủ báo hiệu và TURN. Hay hỏng trên Wi-Fi trường và 4G. Điện thoại giáo viên tắt màn hình là sập phòng. |

**Đề xuất:** phương án **A** cho phòng chơi, giữ trang tĩnh trên GitHub Pages. Đăng nhập giáo viên dùng Google Sign-In (cần tạo dự án Google Cloud, chủ duyệt). Bản chạy thử đã tách sẵn lớp nối `openNet()`. Khi có máy chủ chỉ cần thay lớp này bằng WebSocket, giữ nguyên các tin `hello/room, join/joined, q, ans/got, kq, bang, het, kick, dong`. Mức 1 và mức 2 của A và C đều nằm dưới trần chi hiện hành của đội. B không phù hợp khi đông học sinh.

---

## 6. Rủi ro pháp lý về dữ liệu học sinh
**Thay đổi quan trọng:** Nghị định 13/2023/NĐ-CP **hết hiệu lực từ 01/01/2026**. Nay áp dụng **Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15** (thông qua 26/6/2025, hiệu lực 01/01/2026) và **Nghị định 356/2025/NĐ-CP** (ban hành 31/12/2025, hiệu lực 01/01/2026). [26][27][28] Các điểm dưới đây lấy từ bài phân tích của các hãng luật, **chưa đối chiếu văn bản gốc**. Cần luật sư xác nhận.

| # | Rủi ro | Mức | Cách giảm |
|---|---|---|---|
| 1 | **Dữ liệu trẻ em.** Trẻ em là người dưới 16 tuổi (Luật Trẻ em 2016). Xử lý dữ liệu trẻ em cần đồng ý của cha mẹ hoặc người giám hộ; với trẻ từ 7 tuổi, một số trường hợp cần thêm đồng ý của trẻ; phải dừng khi rút đồng ý. Nghị định 356 cấm "mặc định đồng ý" và yêu cầu lưu bằng chứng đồng ý. [29][30][27] | Cao | Học sinh không tài khoản, chỉ nhập **tên gọi hoặc biệt danh** (bản thử đã nhắc trên màn vào phòng). Không thu số điện thoại, email, ảnh, giọng học sinh. Giáo viên hoặc trung tâm là bên quản lý lớp và chịu trách nhiệm xin đồng ý phụ huynh khi cần; Bảo Khựa là bên xử lý, có điều khoản rõ. Có thời hạn lưu (ví dụ 12 tháng) và nút xoá phiên. |
| 2 | **Học sinh 16–18 tuổi** là người chưa thành niên. Quy định riêng trong luật mới: chưa kiểm chứng. | Trung bình | Áp cùng mức tối thiểu hoá dữ liệu như mục 1. |
| 3 | **Chuyển dữ liệu ra nước ngoài.** Cloudflare, Supabase, Firebase đặt máy chủ ngoài Việt Nam. Phải lập hồ sơ đánh giá tác động. Theo EY, phạt tối đa 5% doanh thu năm trước hoặc 3 tỷ đồng, lấy mức cao hơn. Vi phạm khác tối đa 3 tỷ đồng (cần đối chiếu Điều 8). [31][32] | Cao | Không đưa dữ liệu định danh ra nước ngoài (chỉ biệt danh và điểm). Hỏi luật sư mẫu hồ sơ. |
| 4 | **Miễn trừ cho doanh nghiệp nhỏ.** Doanh nghiệp nhỏ và khởi nghiệp được miễn đánh giá tác động và chưa phải cử người phụ trách bảo vệ dữ liệu trong 5 năm, **trừ khi** xử lý dữ liệu nhạy cảm, dữ liệu số lượng lớn hoặc làm dịch vụ xử lý dữ liệu. Hộ kinh doanh và doanh nghiệp siêu nhỏ được miễn rộng hơn. [29][30] | Cần xác nhận | Hỏi luật sư dữ liệu học sinh có làm mất miễn trừ không. Cũng cần xác định Bảo Khựa đang hoạt động dưới hình thức nào (cá nhân, hộ kinh doanh hay công ty): chưa rõ trong tài liệu đội. |
| 5 | **Lưu dữ liệu tại Việt Nam.** Luật An ninh mạng 2018 Điều 26 và Nghị định 53/2022: doanh nghiệp trong nước cung cấp dịch vụ trên không gian mạng phải lưu tại Việt Nam thông tin cá nhân và dữ liệu do người dùng Việt Nam tạo ra, tối thiểu 24 tháng. Phạm vi áp dụng còn rộng và chưa rõ. [33][34][35] | Trung bình | Thu tối thiểu dữ liệu. Khi lớn lên, cân nhắc phương án D với máy chủ đặt tại Việt Nam. |
| 6 | **Thông báo tên miền** baokhua.com tại thongbaotenmien.vn (theo hiến chương đội; không làm thì phạt cá nhân). | Trung bình | Hoàn tất việc đang có trong hàng đợi của đội. |
| 7 | **Điểm và bảng xếp hạng.** Chỉ dùng trong lớp, không đổi ra tiền hay quà có giá trị (Nghị định 147/2024, Điều 57, theo `CLAUDE.md`). | Thấp | Bản thử không có quà, không có xu. |
| 8 | **Bản quyền nội dung giáo viên tải lên** (ví dụ chép nguyên giáo trình có bản quyền). | Trung bình | Điều khoản trách nhiệm người dùng. Bộ mẫu của Bảo Khựa tự soạn. |
| 9 | **Thu phí giáo viên:** hoá đơn, thuế. | Theo thời điểm | Chủ quyết, hỏi kế toán khi bắt đầu thu. |

---

## 7. Bản chạy thử `lop/index.html`
**Có gì**
- Thư viện bộ câu hỏi: 3 bộ mẫu (Lễ tân khách sạn HSK1 với 9 câu lấy từ game đang chạy; Thanh điệu với 8 từ, đáp án tự sinh; Hotel English với 6 câu mẫu thử). Tạo mới, sửa, nhân bản, xoá, nhập và xuất JSON theo định dạng chung của đội.
- Trình soạn tự lưu khi gõ. Pinyin gõ số tự ra dấu, xem trước màu thanh. Ba loại câu. Đọc mẫu bằng giọng có sẵn trong máy. Pinyin dưới đáp án.
- Phòng chơi: PIN 6 số, danh sách người vào (bấm tên để mời ra), "＋ Học sinh ảo" để thử phòng đông, "＋ Tổ" cho lớp không có điện thoại. Đếm giờ, đếm số người đã trả lời, phân bố đáp án, giải thích, bảng xếp hạng có mũi tên lên hạng và chuỗi đúng, bục 3 người đầu. Bật/tắt pinyin, màu thanh, nền sáng (cho phòng sáng), toàn màn hình. Phím tắt cho bút trình chiếu: Space, Enter, →, PageDown để sang bước tiếp; F toàn màn hình; P pinyin; S đọc mẫu.
- Màn học sinh: vào bằng PIN và tên gọi, 4 nút lớn, rung nhẹ khi chọn, kết quả từng câu, hạng, tải lại trang thì tự vào lại đúng chỗ.
- Báo cáo: số người chơi, tỉ lệ đúng, điểm trung bình, câu nên dạy lại, câu không ai kịp trả lời, bảng từng câu và từng học sinh. Xuất 2 tệp CSV (học sinh, câu hỏi), có BOM UTF-8 để Excel đọc đúng dấu, chặn ô bắt đầu bằng `= + - @`. Phiên có học sinh ảo được ghi rõ là dữ liệu thử.
- An toàn: mọi chữ người dùng nhập đi qua `textContent`, không chèn HTML. Tên học sinh bị lọc ký tự điều khiển và `< >`, tối đa 20 ký tự. Trang có `noindex`. Không tải thư viện, không gọi dịch vụ ngoài. Giọng đọc dùng Web Speech API có sẵn trong trình duyệt.

**Đã chạy thử (25/11/2026, trình duyệt trong ứng dụng Claude, giả lập kích thước màn)**
| Kiểm | Kết quả |
|---|---|
| Học sinh 375×667: vào phòng, trả lời, xem kết quả, bảng xếp hạng, màn cuối | Đạt |
| Giáo viên trên điện thoại dọc 375×667: soạn bộ mới (gõ `bu2 ke4qi5` ra `bú kèqi`, tô màu đúng), mở phòng, chơi theo tổ, bục | Đạt |
| Màn ngang 667×375: giáo viên và học sinh, câu thanh điệu | Đạt, không vỡ bố cục |
| Máy chiếu 1280×720: phòng chờ 22 người, câu hỏi, phân bố đáp án, bảng xếp hạng, bục; nền sáng | Đạt |
| 360×640: 9 màn không tràn ngang | Đạt |
| Bấm liên tục 3 lần vào 2 đáp án | Chỉ ghi đáp án đầu |
| Tải lại trang học sinh giữa trận | Tự vào lại, đúng điểm và đúng câu |
| Nhập JSON theo định dạng chung, kèm câu có `<img onerror>` | Câu hợp lệ vào bộ; câu lỗi bị đánh dấu và bỏ qua khi chơi; không tạo thẻ HTML nào |
| CSV | Có BOM, đúng cột, ghi rõ học sinh ảo |
| Lỗi console, gọi mạng ngoài | 0 lỗi; chỉ tải chính trang |
| Kiểm tự động phần pinyin (Node) | 12 ca đổi số → dấu, 10 câu tách âm tiết, câu thanh điệu sinh đủ 4 đáp án khác nhau (5 từ × 200 lần): đạt |

**Đã sửa sau lượt thử đầu:** chữ Việt nằm cạnh chữ Hán bị vẽ bằng phông Trung (lỗi giống v13 của game Đánh Boss); thanh trên màn học sinh xuống dòng khi tên dài; mũi tên "lên hạng" hiện sai ở câu 1; bục bị nút che ở máy chiếu; báo cáo gọi câu không ai trả lời là "nên dạy lại"; tóm tắt câu thanh điệu trong trình soạn không phân biệt được.

**Chưa kiểm / giới hạn**
- Chưa thử trên điện thoại thật (iPhone, Android tầm trung), chưa thử trình đọc màn hình.
- Phòng chơi chỉ nối các tab của **cùng một trình duyệt** (BroadcastChannel). Điện thoại học sinh thật chưa vào được phòng trên máy giáo viên. Cần phương án A để chạy thật.
- Giọng đọc phụ thuộc giọng có sẵn trong máy. Máy không có giọng tiếng Trung thì báo và hiện pinyin. Trình duyệt dùng khi kiểm có giọng hay không: chưa xác nhận bằng tai.
- Chưa có mã QR (cần tự viết bộ tạo QR hoặc dùng thư viện; để vào MVP).
- Dữ liệu chỉ ở localStorage của máy giáo viên. Xoá dữ liệu trình duyệt là mất.

**Chạy thử trên máy:** `python3 -m http.server 8765 --bind 127.0.0.1`, mở `http://127.0.0.1:8765/lop/`. Bấm ▶ Mở phòng, rồi "🙋 Mở tab học sinh" vài lần, hoặc "＋20 học sinh ảo".

---

## 8. Checklist 5 phút trên điện thoại cho chủ
Sau khi chủ gõ "duyệt đăng" cho bản thử, hoặc mở bản cục bộ.
1. Mở `baokhua.com/lop/` trên điện thoại. Bấm ▶ Mở phòng ở bộ "Lễ tân khách sạn". Thấy PIN to, rõ.
2. Bấm "＋20 học sinh ảo", rồi ▶ Bắt đầu. Xoay ngang điện thoại: câu hỏi và 4 đáp án không bị cắt.
3. Bấm "🔊 Đọc mẫu". Có nghe tiếng Trung không? Nếu không, ghi lại tên máy.
4. Bấm "Hết giờ, xem đáp án" → "Bảng xếp hạng" → "Câu tiếp theo" vài lần. Bấm nhanh liên tục: không nhảy cóc 2 bước.
5. Chơi hết, bấm "📊 Báo cáo & CSV", tải "CSV học sinh", mở bằng Google Trang tính: chữ Việt và chữ Hán không lỗi.
6. Về thư viện, "＋ Bộ câu hỏi mới", gõ một câu với pinyin `xie4xie5`. Thấy `xièxie` và màu.
7. Mở tab mới cùng trình duyệt, vào `baokhua.com/lop/#vao`, nhập PIN của phòng đang mở. Thấy tên mình hiện trên màn giáo viên.

Ghi lỗi theo mẫu: bước số mấy, máy gì, thấy gì.

---

## 9. ĐỀ XUẤT CHO ĐỘI (không tự đổi, chờ bộ phận phụ trách)
- **THIẾT KẾ GAME:** công thức điểm tạm: đúng được 500–1.000 điểm theo tốc độ, chuỗi đúng từ câu thứ 2 cộng thêm 100 mỗi câu, tối đa +400. Đề nghị duyệt hoặc chỉnh. Thêm chế độ "đồng đội" (cộng điểm theo tổ) và "không đồng hồ" cho lớp mới học.
- **BIÊN TẬP VIÊN:** kiểm bộ "Thanh điệu" (8 từ, nghĩa đã lấy theo game đang chạy) và bộ "Hotel English" (6 câu, mẫu thử) trước khi dùng thật.
- **MEDIA:** bộ hình con dấu 宝 và màn bục vinh quang theo nhận diện Bảo Khựa. Kịch bản video 30 giây "giáo viên tiếng Trung tạo trò đua top trong 3 phút".
- **TIẾP THỊ:** khi pilot, chữ mời giáo viên tuân thủ luật chữ của đội (không "miễn phí", HSK6, không hứa ngày).
- **Giọng đọc:** thay giọng máy bằng giọng thật của Bảo (thu lô) cho bộ mẫu, đúng điểm khác biệt "người thật dạy".

---

## 10. Quyết định cần chủ duyệt (xếp theo thứ tự nên quyết)
1. **Ưu tiên:** mở nhánh sản phẩm 抢答 song song với game Khách sạn (dự án chính theo `CLAUDE.md`)?
2. **Đăng trang:** "duyệt đăng" bản thử lên `baokhua.com/lop/` (trang có `noindex`, chưa quảng bá, chưa có máy chủ)?
3. **Tài khoản, tiền thật:** tạo tài khoản Cloudflare gói 0đ, chưa nhập thẻ, để làm bản pilot nhiều máy (phương án A)? Khi vượt mức 0đ thì xin duyệt lại.
4. **Pháp lý:** hỏi luật sư về dữ liệu học sinh dưới 16 tuổi, hồ sơ chuyển dữ liệu ra nước ngoài, lưu dữ liệu tại Việt Nam và hình thức pháp nhân, trước khi pilot với lớp có trẻ em?
5. **Liên hệ người thật:** mời 3–5 giáo viên tiếng Trung/Anh dùng thử pilot 2 tuần?
6. **Tên và đường dẫn:** giữ "Ā Bǎo 抢答 · Lớp đua top" và `/lop/`?
7. **Giá (GIẢ ĐỊNH để bàn):** gói cơ bản 0đ (tối đa 40 học sinh mỗi phòng, 5 bộ câu); gói giáo viên trả theo tháng hoặc năm bằng VND; gói trung tâm theo số giáo viên. Mức giá cụ thể chủ chốt sau pilot.
8. **Đăng nhập giáo viên:** Google Sign-In (cần tạo dự án Google Cloud) hay email?

Theo luật đội, mỗi ngày chỉ hỏi tối đa 3 câu. Khối CHỦ DUYỆT hôm nay gồm câu 1, 2, 3. Các câu khác hỏi sau khi có câu trả lời.

---

## 11. Bản v2 (25/11 tối): giáo trình 3D, máy chủ thật, thu thập giáo trình
**Chủ yêu cầu:** chưa đăng; đẹp và mượt hơn, nhiều hiệu ứng; giáo viên tự xây giáo trình; câu hỏi tự cập nhật theo giáo trình; giáo trình 3D; thu thập được dữ liệu giáo trình của thầy cô; học sinh dùng được thật; làm Cloudflare 0đ trước.

### 11.1 Đã làm
| Phần | Nội dung | Tệp |
|---|---|---|
| Giáo trình | Thầy cô tự tạo nhiều giáo trình: bài → mục tiêu, từ vựng (từ, phiên âm, nghĩa), mẫu câu, ghi chú. Dán thẳng nhiều dòng từ Excel / Google Trang tính (3 cột, hoặc `từ \| phiên âm \| nghĩa`). Pinyin gõ số tự ra dấu. Tự lưu khi gõ. Nhập/xuất JSON. 2 giáo trình mẫu (tiếng Trung lễ tân 3 bài lấy từ và câu của game đang chạy; Hotel English 2 bài mẫu thử). | `lop/index.html` |
| Câu hỏi tự sinh | Mỗi từ, mỗi mẫu câu sinh nhiều kiểu: nghĩa của từ, từ ← nghĩa (kèm pinyin dưới đáp án), thanh điệu (tự sinh 4 pinyin), nghe chọn nghĩa, nghĩa của câu, nghe câu. Đáp án nhiễu lấy từ chính giáo trình, ưu tiên cùng bài. Sửa giáo trình là ngân hàng câu cập nhật ngay (ví dụ giáo trình mẫu: 74 câu; thêm 4 từ thành 89). | `lop/index.html` (`gtBank`, `gtGenerate`) |
| Tự cập nhật theo lớp | Mỗi câu có mã cố định `<giáo trình>:<mục>:<kiểu>`. Hết phiên, số lượt và số đúng cộng dồn (bỏ học sinh ảo). Lần sau, câu lớp sai từ 50% trở lên được hỏi lại trước, tối đa nửa số câu; còn lại xen kẽ đều các kiểu, không hỏi trùng từ. Trang giáo trình có mục "Điểm yếu của lớp". | `lop/index.html` |
| Giáo trình 3D | Các bài xếp thành vòng cung 3D (ít hơn 8 thẻ) hoặc vòng tròn kín (từ 8 thẻ). Vuốt có quán tính, phím ← →, nút ◀ ▶. Từ vựng là thẻ lật 3D: mặt trước chữ Hán tô màu thanh điệu + pinyin, mặt sau nghĩa + câu ví dụ tự tìm trong bài, lật thì đọc mẫu. Toàn màn hình để giảng trên máy chiếu. Chỉ dùng CSS 3D (transform, opacity), không thư viện. | `lop/index.html` (`Ring`, `GtView`) |
| Giao diện, hiệu ứng | Nền chuyển động chậm, thẻ giáo trình nghiêng theo chuột, chuyển trang mượt (View Transitions), nút gợn khi chạm, đồng hồ vòng tròn đổi đỏ và đập ở 5 giây cuối, đáp án trồi lên lần lượt, cột phân bố đáp án, bảng xếp hạng trượt hàng theo hạng cũ → mới và đếm điểm, bục vinh quang mọc lên + pháo giấy, màn học sinh nháy xanh/đỏ, rung, đếm điểm. Âm thanh tự tổng hợp (chỉ sóng sin/tam giác, nhỏ, có nút tắt). Tắt toàn bộ hiệu ứng khi máy bật "giảm chuyển động". | `lop/index.html` |
| Mã QR | Tự viết bộ tạo QR (không thư viện). Đã đọc lại bằng bộ đọc mã vạch của trình duyệt: đúng ở 6 độ dài (phiên bản 1–8, có chữ Việt và chữ Hán). | `lop/index.html` (`QR`) |
| Máy chủ thật, 0đ | Cloudflare Workers + Durable Objects (1 phòng = 1 đối tượng, WebSocket ngủ đông) + D1. Học sinh vào từ điện thoại của mình bằng QR hoặc PIN. Học sinh mất mạng thì tự nối lại; giáo viên tải lại trang thì phòng được khôi phục (cùng PIN, đủ người, đúng câu). | `tools/lop-server/` |
| Thu thập giáo trình | Thầy cô đăng ký bằng tên hiển thị, **bắt buộc tích đồng ý điều khoản** (không mặc định), không cần email/mật khẩu. Giáo trình tự lưu lên máy chủ khi sửa. Chủ dự án xem và tải toàn bộ ở trang `#kho` bằng khoá quản trị. Thầy cô tự xoá được toàn bộ dữ liệu của mình. **Không lưu tên học sinh trên máy chủ**; chỉ lưu số lượt/đúng của từng câu. | `lop/index.html` (`Cloud`, `Account`, `Admin`), `tools/lop-server/src/index.js` |

### 11.2 Đã kiểm (máy chủ chạy thật trên máy bằng `wrangler dev`, cùng mã sẽ chạy trên Cloudflare)
| Kiểm | Kết quả |
|---|---|
| Bài kiểm máy chủ `tools/lop-server/test.mjs` (26 mục) | Đạt 26/26 |
| Kiểm pinyin `tools/test/lop-py.js` | Đạt |
| Giáo viên ở tab 1280×720, học sinh ở tab khác 375×667, nối **qua WebSocket của máy chủ** | Vào phòng, nhận câu, chọn đáp án, nhận điểm/hạng, màn cuối: đạt |
| Học sinh tải lại trang giữa trận | Tự vào lại, giữ 567 điểm, đúng câu 3: đạt |
| Giáo viên tải lại trang giữa trận | Phòng khôi phục: cùng PIN, 14 người, câu 3 hỏi lại; học sinh vẫn nối: đạt |
| Học sinh vào giữa câu hỏi (màn ngang 667×375) | Nhận ngay câu đang hỏi: đạt |
| 3 tổ trả lời sai một câu → thống kê | Lên máy chủ `luot 3, dung 0`; trang giáo trình hiện ở "Điểm yếu của lớp"; lần sinh câu sau luôn có câu đó (3/3 lần thử) |
| Đăng ký giáo viên | Nút chỉ bấm được sau khi tích đồng ý; 2 giáo trình lên máy chủ; sửa trên điện thoại tự đồng bộ (18 từ) |
| Trang Kho dữ liệu | 1 giáo viên, 2 giáo trình, 23 từ, 16 mẫu câu, tải JSON: đạt |
| Dán nhiều dòng | `xie4xie5` → `xièxie`, dòng cách bằng Tab đọc đúng, `<b>x</b>` lưu thành chữ, không thành thẻ HTML |
| Bộ sinh câu (3 lần × 10 câu) | Đủ 6 kiểu, 10 từ khác nhau, đáp án không trùng; tiếng Anh không sinh câu thanh điệu |
| 360×640: 16 màn (trang chủ, giáo trình 3D, bài, soạn, tài khoản, kho, vào phòng, báo cáo, phòng chờ, câu hỏi, đáp án, bảng xếp hạng, bục…) | Không tràn ngang (đã sửa 4 px tràn ở trang chủ) |
| Màn ngang 667×375 giáo viên và học sinh; máy chiếu 1280×720 nền tối và nền sáng | Không vỡ bố cục |
| Lỗi console, gọi mạng ngoài | Không có lỗi mới; chỉ gọi máy chủ của chính trang |

**Lỗi đã sửa trong lượt v2:** mã bài/từ bị `null` (kiểm mã bằng regex trên `undefined` vẫn khớp chữ "undefined"); vòng 3D chỉ có 3 bài thì 2 thẻ bên bị khuất (đổi sang vòng cung); hiệu ứng trồi lên giữ trạng thái cuối nên đáp án "mờ" không mờ; chuyển trang lúc tab ẩn báo lỗi promise; thẻ xếp chồng làm tràn 4 px ở 360; bộ chọn câu lệch kiểu.

**Chưa kiểm:** điện thoại thật (iPhone, Android), mạng 4G yếu, lớp đông thật (> 30 máy), trình đọc màn hình, Cloudflare thật (chưa có tài khoản, mới chạy giả lập cục bộ của chính Cloudflare). Giọng đọc phụ thuộc giọng có sẵn trong máy.

### 11.3 Cloudflare 0đ: cách làm
Hướng dẫn từng bước ở `tools/lop-server/README.md`.
- **Thử ngay hôm nay, chưa cần tài khoản:** chạy máy chủ trên máy Mac (`wrangler dev --ip 0.0.0.0`), điện thoại học sinh cùng Wi-Fi quét QR. Lớp thật dùng được ngay, 0đ.
- **Đưa lên mạng:** chủ tự tạo tài khoản Cloudflare (không cần thẻ), đăng nhập `wrangler login`, tự đặt khoá quản trị; sau đó 4 lệnh (tạo D1, tạo bảng, deploy). Địa chỉ dạng `https://baokhua-lop.<tên>.workers.dev`.
- **Giới hạn gói 0đ:** Durable Objects 100.000 request/ngày và 13.000 GB-giây/ngày; D1 5 triệu dòng đọc và 100.000 dòng ghi mỗi ngày, 500 MB mỗi cơ sở dữ liệu. Ước tính đủ khoảng 170 buổi 30 học sinh mỗi ngày (chưa đo). Vượt mức thì bị chặn trong ngày, không tự trừ tiền. [23][36][37]

### 11.4 Thu thập giáo trình: rủi ro và cách đang làm
- **Dữ liệu thu là gì:** tên hiển thị giáo viên, giáo trình (bài, từ, câu, ghi chú), thời điểm và phiên bản điều khoản đã đồng ý, thống kê câu đúng/sai. Không có tên, ảnh, giọng hay số điện thoại học sinh.
- **Đồng ý:** giáo viên phải tự tích, điều khoản nói rõ Bảo Khựa được dùng nội dung (không kèm tên) để làm ngân hàng câu chung, máy chủ có thể ở ngoài Việt Nam, và giáo viên tự xoá được dữ liệu. Nghị định 356/2025 cấm mặc định đồng ý và yêu cầu lưu bằng chứng đồng ý: đã lưu `dong_y_luc`, `dong_y_ban`.
- **Còn thiếu (cần chủ quyết):** điều khoản chính thức do luật sư duyệt (quyền dùng nội dung giáo viên, bản quyền giáo trình họ đưa lên, chuyển dữ liệu ra nước ngoài); hình thức pháp nhân đứng tên bên kiểm soát dữ liệu; trang chính sách quyền riêng tư công khai trước khi mời giáo viên ngoài dùng.

### 11.5 CHỦ DUYỆT cho bản v2 (thay 3 câu ở mục 10)
1. **Tài khoản, tiền thật:** chủ tự tạo tài khoản Cloudflare gói 0đ (không nhập thẻ) và chạy `wrangler login`, để Xưởng đưa bản thử lên `*.workers.dev` cho học sinh dùng thật?
2. **Đăng công khai:** khi đã lên `*.workers.dev`, chỉ gửi link cho lớp của Bảo và 3–5 giáo viên quen để thử (chưa gắn vào baokhua.com)?
3. **Pháp lý:** dùng điều khoản nháp hiện tại cho giai đoạn thử với người quen, và hỏi luật sư trước khi mở cho giáo viên ngoài?

---

## Nguồn
1. Kahoot – gói cho trường: https://kahoot.com/schools/plans
2. Kahoot – bảng giá theo nguồn thứ ba: https://brighterly.com/blog/kahoot-pricing · https://nibble-app.com/blog/kahoot-cost
3. Kahoot – tham gia bằng PIN, không cần cài app: https://kahoot.com/home/mobile-app/
4. Kahoot – Read aloud (Azure TTS, 37 ngôn ngữ): https://kahoot.com/blog/2021/05/05/read-aloud-game-option-kahoot-app/
5. Kahoot – đề nghị thêm TTS cho câu hỏi: https://support.kahoot.com/hc/en-us/community/posts/36589557345565-Built-in-Text-to-Speech-for-Questions
6. Wayground – đổi tên từ Quizizz: https://help.wayground.com/support/solutions/articles/158000403867-quizizz-is-now-wayground-what-s-changing-and-what-s-not
7. Wayground – gói 0đ theo nguồn thứ ba: https://pricingsaas.com/companies/quizizz/diffs/2026Q1 · https://rigorousthemes.com/blog/is-quizizz-actually-free-teacher-pricing-breakdown/
8. Wayground – Read Aloud: https://help.wayground.com/support/solutions/articles/158000404940-setting-up-and-using-read-aloud
9. Blooket – giá theo nguồn thứ ba: https://nibble-app.com/blog/blooket-pricing · https://pricingsaas.com/companies/blooket
10. Gimkit – giá theo nguồn thứ ba: https://nibble-app.com/blog/gimkit-pricing-cost · https://climbtheladder.com/how-does-gimkit-work-modes-setup-free-vs-pro/
11. Quizlet Live – tham gia bằng mã: https://help.quizlet.com/hc/en-us/articles/360031249731-Helping-students-join-a-game-of-Quizlet-Live
12. Quizlet – giá theo nguồn thứ ba: https://brighterly.com/blog/quizlet-cost
13. Quizlet – ngôn ngữ có TTS: https://help.quizlet.com/hc/en-au/articles/360030514232-Troubleshooting-audio-playback
14. Mentimeter – gói 0đ: https://help.mentimeter.com/en/articles/1258367-what-is-included-in-the-free-account
15. Wordwall – bảng giá: https://wordwall.net/en/price-plans
16. Azota – báo giá: https://azota.vn/bao-gia/
17. OLM – cho giáo viên và nhà trường: https://olm.vn/gioi-thieu/giao-vien-va-nha-truong
18. OLM – giá VIP: https://olm.vn/cau-hoi/gia-mua-vip-olm-hien-tai-va-cach-tinh-chi-phi.9434733129456 · gói trường: https://olm.vn/tin-tuc/olm-chinh-thuc-trien-khai-cac-goi-svip-danh-cho-truong-hoc-643585435
19. ClassIn – App Store Việt Nam: https://apps.apple.com/vn/app/classin/id1226361488?l=vi
20. Arch Chinese Quiz Maker: https://www.archchinese.com/chinese_quiz_maker.html
21. BeMoFun: https://bemofun.com/en
22. Migii HSK – App Store: https://apps.apple.com/vn/app/chinese-hsk-learn-test-migii/id6444041413
23. Cloudflare Durable Objects – giá: https://developers.cloudflare.com/durable-objects/platform/pricing/
24. Supabase – giá: https://supabase.com/pricing
25. Firebase – giá: https://firebase.google.com/pricing
26. Luật Bảo vệ dữ liệu cá nhân có hiệu lực 01/01/2026: https://dhcsnd.edu.vn/article/tu-ngay-112026-luat-bao-ve-du-lieu-ca-nhan-chinh-thuc-co-hieu-luc
27. Nghị định 356/2025/NĐ-CP: https://thuvienphapluat.vn/van-ban/Quyen-dan-su/Nghi-dinh-356-2025-ND-CP-huong-dan-Luat-Bao-ve-du-lieu-ca-nhan-687428.aspx · https://vanban.chinhphu.vn/?pageid=27160&docid=216387
28. Luật 91/2025/QH15 (bản tiếng Anh): https://thuvienphapluat.vn/van-ban/EN/Bo-may-hanh-chinh/Law-91-2025-QH15-Personal-Data-Protection/665440/tieng-anh.aspx
29. Mondaq – phân tích luật mới: https://www.mondaq.com/privacy-protection/1671290/vietnams-new-personal-data-protection-law-a-closer-look
30. CookieScript – hướng dẫn luật Việt Nam: https://cookie-script.com/privacy-laws/vietnam-personal-data-protection-law
31. EY – điểm tin luật (tháng 7/2025): https://www.ey.com/content/dam/ey-unified-site/ey-com/vi-vn/technical/tax/documents/legal-alert-july-2025-personal-data-protection-law-vn.pdf
32. Mức phạt tối đa 5% doanh thu: https://lsvn.vn/xam-pham-du-lieu-ca-nhan-co-the-bi-phat-toi-da-den-5-doanh-thu-nam-lien-ke-a160152.html
33. Nghị định 53/2022 – KPMG: https://advisory.kpmg.us:443/content/dam/kpmg/vn/pdf/Legal-Update/2022/9/legal-alert-for-decree-53-guiding-cybersecurity-law-vn.pdf
34. Dữ liệu phải lưu tại Việt Nam: https://lsvn.vn/tu-01102022-du-lieu-nguoi-dung-internet-tai-viet-nam-se-duoc-luu-tru1661052929-a122807.html
35. Thời hạn lưu 24 tháng: https://viettimes.vn/nhung-loai-du-lieu-nao-phai-duoc-luu-tru-tai-viet-nam-post159713.html
36. Cloudflare D1 – giá: https://developers.cloudflare.com/d1/platform/pricing/
37. Cloudflare D1 – giới hạn: https://developers.cloudflare.com/d1/platform/limits/
