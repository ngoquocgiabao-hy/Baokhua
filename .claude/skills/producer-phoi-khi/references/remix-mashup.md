# Remix, mashup, bài đáp – và chuỗi "một bài một mùa"

Anh Bảo muốn mỗi bài hát sống thành một chuỗi video nối nhau: cover → học từ → hậu trường phối → bài đáp hoàn cảnh mới → mashup Trung – Việt. Tài liệu này là cách làm từng tập cho hay và đúng luật.

## Trước hết: bài này của ai?

| Nguồn giai điệu | Remix (phối mới) | Đổi lời, đổi hoàn cảnh | Mashup | Phát hành nhạc số |
| --- | --- | --- | --- | --- |
| Của anh Bảo hoặc của chị | Thoải mái | Thoải mái | Thoải mái | Được |
| Dân ca chắc chắn thuộc phạm vi công cộng (茉莉花 Mòlìhuā, quan họ "Trống cơm"…) | Thoải mái, dùng giai điệu dân gian, không dùng bản phối hiện đại của người khác | Thoải mái | Thoải mái | Được |
| Bài còn bản quyền (ví dụ 十年人间) | Chỉ trong bản cover anh đã cho phép, giữ nguyên lời và giai điệu | KHÔNG, trừ khi có giấy phép tác giả (đổi lời là làm tác phẩm phái sinh) | KHÔNG ghép với bài khác | KHÔNG |

Muốn "phiên bản hoàn cảnh mới" của một bài còn bản quyền → viết **bài đáp** (对歌 duìgē – hát đối): cùng chủ đề, cùng cảm xúc, giai điệu và lời hoàn toàn mới. Không dùng lại câu hook, đoạn giai điệu đặc trưng hay lời của bài gốc.

## Remix bài của mình – đổi gì để nghe như bài mới

1. **Đổi nhịp và thể loại, giữ hook.** Ballad 72 BPM → lofi 84 BPM (half-time) → dance-pop 120 BPM (gấp đôi). Hook giai điệu giữ nguyên để người nghe nhận ra.
2. **Đổi hoà âm dưới giai điệu.** Cùng giai điệu, thay vòng I–V–vi–IV bằng vi–IV–I–V (buồn hơn) hoặc thêm hợp âm mượn (iv thứ, bVII) cho đoạn bridge. Kiểm từng nốt giai điệu nằm trong hợp âm mới ở phách mạnh.
3. **Đổi màu nhạc cụ theo hoàn cảnh.** Khách sạn: piano điện + bass ấm; nhà máy: trống điện tử, tiếng gõ kim loại nhẹ; chợ đêm: mõ, shaker, đàn tranh vuốt; biển: sáo trúc, guitar rải, sóng (tiếng thật).
4. **Đổi lời theo hoàn cảnh, giữ khuôn âm tiết.** Mỗi câu giữ đúng số âm tiết và chỗ ngắt; chạy `tools/song/tones.py` để thanh điệu tiếng Trung không bị hát lệch nghĩa. Từ học mới đặt ở phách mạnh, cuối câu.
5. **Thêm "lượt bạn".** Một câu ngắn để người xem hát đáp (bè `ban` trong `tools/song`), tạo bình luận và duet.

## Mashup Trung – Việt

- **Chọn cặp cùng giọng hoặc cách nhau quãng 4/5.** Nếu không, dịch giọng bài phụ cho khớp; không dịch giọng hát người thật quá ±2 cung (giọng sẽ méo).
- **Cùng tốc độ hoặc tỉ lệ 1:2.** Bài 70 BPM ghép bài 140 BPM là hợp.
- **Ba kiểu ghép:**
  - *Nối*: hết đoạn bài A vào điệp khúc bài B, chuyển bằng một câu đệm chung hoặc tiếng chuông 叮 dīng.
  - *Chồng*: điệp khúc A hát trên vòng hợp âm của B. Chỉ làm khi giai điệu A nằm trong hợp âm B ở phách mạnh.
  - *Đối đáp*: câu Trung – câu Việt luân phiên (hơi hướng hát đối quan họ, 对歌 duìgē), anh chị mỗi người một câu.
- **Một khung nhạc chung** (trống, bass, pad) chạy suốt để hai bài nghe như một.
- Chỉ ghép bài của mình với dân ca công cộng hoặc bài khác của mình.

## Năm tập của một mùa – mỗi tập cần gì từ producer

| Tập | Producer làm |
| --- | --- |
| 1 · Cover / bản gốc | Phối nền nhẹ đỡ tiếng đàn thật, mix giọng rõ, bản 60 giây cắt đúng điệp khúc |
| 2 · Học từ trong bài | Tách 5 câu ngắn (≤ 2 câu mỗi từ), làm bản không lời cho đoạn đọc mẫu |
| 3 · Hậu trường phối | 3 bản phối của cùng 1 câu (loop guitar kiểu Ed Sheeran · 中国风 zhōngguófēng · lofi Việt), xuất riêng từng lớp để video "bật dần từng lớp" |
| 4 · Bài đáp hoàn cảnh mới | Khung bài mới (BPM, giọng, vòng hợp âm, cấu trúc), lời song ngữ nháp đã qua `tones.py`; giai điệu để anh chị viết (`memo.py` chép từ bản ngân nga) |
| 5 · Mashup Trung – Việt | Chọn cặp bài, giọng, tốc độ; nhạc dẫn từng lượt cho 2 người thu; mix song ca |

Nối tập: 3 giây cuối mỗi tập là một câu hỏi hoặc một nốt treo; tập sau mở bằng câu trả lời hoặc nốt giải. Giữ cùng một "chữ ký âm thanh" (ví dụ tiếng chuông 叮 + 3 nốt đàn tranh) ở đầu mọi tập của một mùa.

## Phần thật, phần AI

Giọng hát, tiếng đàn chính, mặt người, câu chuyện: thật. AI chỉ làm lời nháp, phân tích, phối nhạc cụ phụ bằng bộ tổng hợp của game (`hotel/bk-audio.js`), hoạt hình Ā Bǎo/Na bằng mã. Không nhân bản giọng, không tạo giọng hát hay giai điệu bằng AI. Phần AI dưới 20% thời lượng, bật nhãn AI trên nền tảng.
