# Dạy lớp nghe thanh điệu (`hotel/noi/thanh.bin`)

Bộ nghe chính học từ người bản ngữ nên hay tự "nghe hộ" thanh đúng theo ngữ cảnh: nói sai một thanh, nó vẫn ghi ra thanh đúng (chỉ bắt được khoảng 1 phần 4 số lỗi). Hai lớp nhỏ này học riêng việc nghe thanh, từ giọng đọc máy cố ý đọc sai thanh nên biết chắc đáp án.

1. `python3 sinh.py <phần> <số phần> <tổng số câu> <thư mục vits-icefall-zh-aishell3> <thư mục ra>`: câu ngẫu nhiên, 174 giọng, 0 tới 60% âm tiết bị đổi thanh. Chạy 4 phần song song.
2. `node dac-trung.js <phần> <thư mục>`: trải câu lên tiếng nói bằng máy chấm, lấy véc-tơ âm và đường cao độ từng âm tiết.
3. `python3 day.py <thư mục> <số phần>`: dạy, in độ chính xác trên người nói chưa gặp, ghi `hotel/noi/thanh.bin`.

Cần: pip install onnxruntime scikit-learn numpy pypinyin; `ORT` trỏ tới gói npm onnxruntime-web 1.18. Mô hình đọc `vits-icefall-zh-aishell3` tải ở github.com/k2-fsa/sherpa-onnx/releases/tag/tts-models. Chỉ dùng để dạy, không đưa vào trang.
