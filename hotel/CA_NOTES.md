# v8.8 · Ca trực lễ tân 前台值班 qiántái zhíbān

Lối chơi chính cho người mới của game Khách sạn: khách nói tiếng Trung, người chơi hiểu và đưa đúng món trước khi khách hết kiên nhẫn. Người mới bấm "Vào ca đầu tiên" là chơi ngay, xong ca 1 khách sạn mở cửa.

- Tệp: `ca.html` (trò chơi), `ca-data.js` (12 ca, 39 từ, câu khách nói), `ca/` (hình khách, đồ vật, Ā Bǎo).
- Hình dựng lại: `tools/cast/ca.html` → `node tools/cast/ca.js` → `python3 tools/cast/ca_ghep.py`.
- Độ thuộc từng từ (0–5): 0 có nghĩa và gợi ý sáng, 1–2 chữ Hán + pinyin, 3–4 chỉ chữ Hán, 5 chỉ nghe (cần máy có giọng tiếng Trung, không có thì hiện chữ).
- Ca 1–6 mở sẵn (`THU`), ca 7–12 cần thẻ tự học. "Ca hôm nay" không có điểm dừng, cả ngày mọi người gặp cùng một chuỗi khách; có kỷ lục, chuỗi ngày, link thách bạn `ca.html?dau=<điểm>`. Điểm chỉ dùng trong game.
- Độ khó: `pat` (giây kiên nhẫn), `nhip` (giây giữa hai khách), `conc` (số khách cùng lúc) trong `ca-data.js`. Thua một ca thì lần sau khách kiên nhẫn thêm 30%, tối đa 90% (`G.de`); thắng thì về bình thường. Đo bằng `node tools/test/ca-bot.js 5 1.2 .15`.
- Lưu ở `bk_ca_v1`. Xu và Sổ ôn đi qua `mini.js` như các trò khác.
- Kiểm: `node tools/test/ca-data.js` (`--in` in mọi câu để soát), `node tools/test/ca.js tools/test/out 390 844`.
