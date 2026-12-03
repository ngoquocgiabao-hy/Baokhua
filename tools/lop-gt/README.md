# Khuôn nạp giáo trình song ngữ → Lớp đua top

Nạp bộ giáo trình mà **Gemini (Gem Biên tập giáo trình) đã chấm ĐẠT** vào Lớp đua top (`lop/`). Thẻ nào chưa ĐẠT bị từ chối và in ra danh sách.

## Tệp vào: `GIAO_TRINH_<tên bộ>_<dd-mm>`
Xuất từ Google Trang tính ra `.tsv` hoặc `.csv` (hoặc viết `.json`). Dòng đầu là tiêu đề, thứ tự cột tuỳ ý:

| STT | Câu gốc | Phiên âm | Nghĩa Việt | Ghi chú dạy | Nhiễu 1 | Nhiễu 2 | Nhiễu 3 | GEMINI |
|---|---|---|---|---|---|---|---|---|

- Câu gốc tiếng Trung (giản thể) hoặc tiếng Anh; ngôn ngữ tự nhận.
- Tiếng Trung bắt buộc có pinyin có dấu (gõ số `ni3 hao3` cũng được, tự đổi ra dấu).
- 3 đáp án nhiễu là nghĩa Việt sai, khác nhau, khác nghĩa đúng.
- GEMINI: chỉ `ĐẠT` (hoặc `DAT`) mới được nạp. `SỬA`, trống hay chữ khác → từ chối.
- Có chữ cấm theo V7 (miễn phí, không mất phí/tiền, hoàn tiền, S-VIP, HSK5) → từ chối.

JSON: `{"ten": "...", "the": [{"goc", "phien_am", "nghia", "ghi_chu", "nhieu": [3 câu], "gemini"}]}`.

## Chạy
```
node tools/lop-gt/nap.mjs GIAO_TRINH_khach-san_10-12.tsv --out bo.json
```
Ra một tệp "bộ câu hỏi" (mỗi thẻ thành 1 câu "nghĩa là gì?" 4 đáp án, ghi chú dạy hiện ở phần giải thích). Mở `lop/` → tab **Bộ câu hỏi** → **Nhập JSON**. Lệnh không gửi gì lên máy chủ, không ghi vào kho thật.

Kiểm: `node tools/test/lop-gt.mjs` (tệp mẫu `mau/` chỉ để kiểm thử: 2 thẻ ĐẠT, 1 thẻ SỬA; không nạp cho học sinh).
