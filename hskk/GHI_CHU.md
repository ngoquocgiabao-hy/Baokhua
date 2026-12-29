# hskk/ · Luyện nói HSK 3 (口试 kǒushì – thi nói)

Buổi học nói tương tác 3D cho giáo viên và học sinh. **CHƯA duyệt đăng** (29/12/2026, nhánh `claude/project-thread-ioljiv`). Trang đặt `noindex`, chưa có link nào từ trang chủ.

## Vì sao theo khuôn 8/5/2
Từ 13/12/2026 đề thi nói cấp 3 là một phần của HSK 3.0: 15 câu, khoảng 15 phút, 8 câu nghe rồi nhắc lại + 5 câu mô tả tranh + 2 câu trả lời, thang 100, đạt 60 (chinesetest.cn/HSKK/1). Thời lượng 10 giây, 15 giây, 1 phút rưỡi và 3 phút chuẩn bị lấy từ graphchinese.com và mandarinbean.com. Khuôn HSKK sơ cấp cũ (27 câu) không dùng ở đây. Câu trong bài tự soạn, không phải đề thật.

## Bốn chặng
- **Nhắc lại** (`song.js`): chiều cao sóng là cao độ thanh, thuyền chạy theo đúng mốc từng chữ của tệp giọng (`moc.js`). Chạm chữ sai thì thẻ chìm và đỏ, chạm lần nữa là đã sửa.
- **Xem tranh** (`canh.js`): 5 bè, mỗi bè 4 điểm chạm, bấm đủ thì ghép ra một câu. Có câu ngắn, câu đầy đủ, tìm lỗi.
- **Trả lời** (`cau.js`): mỗi câu nói thêm là một nhịp cầu, mặt trời lặn là hết 90 giây.
- **Kết quả**: 15 đèn sáng theo điểm thầy chấm, gom chữ cần nói lại, chép lời dặn gửi Zalo.
- **Màn của thầy** (nút hoặc phím N): kịch bản, chỗ cần nghe kỹ, câu mẫu, gọi tên ngẫu nhiên. "Tách cửa sổ" để lớp không thấy.
- **Thi thử**: chạy đúng nhịp đề, 15 câu.

## Sửa bài
Nội dung ở `bai.js`. Thêm câu mới thì làm trong một thư mục nháp ngoài repo: `node tools/hskk/cau.mjs`, rồi `giong.py 1`, `nghe.py 1`, `xuat.py`, `phong.py` (tất cả ở `tools/hskk/`), rồi `node tools/test/hskk-bai.js`. Câu nhắc lại mới phải khai thanh khi nói trong `TH` của `xuat.py` và cột thanh trong `bai.js`.
Cần: `pip install qwen-tts sherpa-onnx pypinyin praat-parselmouth soundfile fonttools brotli`, mô hình nghe `sherpa-onnx-paraformer-zh` để ở `pf/`, `npm i lxgw-wenkai-webfont @fontsource/be-vietnam-pro @fontsource/noto-sans`.

## Gộp một tệp
`npm i --prefix /tmp/hskk esbuild && NODE_PATH=/tmp/hskk/node_modules node tools/hskk/gop.mjs <tệp ra>` ra một tệp HTML khoảng 1,6 MB, mở là chạy, không cần mạng.

## Kiểm
`node tools/test/hskk-bai.js` · `node tools/test/hskk.js tools/test/out 390 844 nut` · thay `nut` bằng `thi` để chạy trọn bài thi (đồng hồ chạy nhanh bằng `__hskk.TUA.k`). `GOC=file:///…` để kiểm bản một tệp, `GIAM=1` để kiểm khi máy tắt chuyển động.

## Riêng tư
Tiếng trò thu chỉ nằm trong bộ nhớ trang, tải lại là mất. Điểm và danh sách tên lưu trên máy của thầy (`localStorage` `bk_noi_hsk3`), không gửi đi đâu.
Giọng trong `tieng/` là giọng máy, không ghi là người thật.
