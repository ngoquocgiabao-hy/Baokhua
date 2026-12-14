# Ā Bǎo LIVE tự động · đố từ theo bình luận + Vịnh Bẫy + Khách sạn LIVE

Bản 13/12/2026, nhánh làm việc, **chưa duyệt đăng**.

| Tệp | Việc |
|---|---|
| `live/index.html` | Màn LIVE dọc 9:16. Vòng chạy: 6 câu đố → 1 màn Vịnh Bẫy → 6 câu đố → bảng vinh danh, lặp mãi |
| `live/troll.js` | Vịnh Bẫy 陷阱湾 xiànjǐng wān: 5 màn, bẫy ẩn (sàn sập, chông, đá rơi, cua nhảy, cờ chạy) |
| `live/abao.js` | Linh vật Ā Bǎo 2D vẽ bằng canvas theo sổ tay nhân vật (`AbaoArt.draw`) + bộ điều khiển dáng và bong bóng lời (`Mascot`). Dùng chung cho màn LIVE, Vịnh Bẫy, bản tự chơi |
| `live/fx.js` | Một vòng vẽ chung (`Loop`), nền nhiều lớp (`Bg`), đèn lồng bay (`Lanterns`), hạt pháo giấy/pháo hoa/tim/chữ bay (`Fx`) |
| `live/choi.html` | Bản người xem tự chơi Vịnh Bẫy trên điện thoại (chết thì trả lời 1 câu để hồi sinh) |
| `live/words.js` | Vốn từ tự sinh từ `game/anki_hsk1-3.json` bằng `node tools/live/build-words.mjs` |
| `tools/live/bridge.mjs` | Cầu nối: đọc bình luận TikTok LIVE, đưa vào màn LIVE qua WebSocket |

## 5 trò đố (người xem gõ vào bình luận)

| Trò | Màn hình | Người xem gõ |
|---|---|---|
| Nghĩa là gì? | chữ Hán + pinyin, 4 nghĩa | `A` `B` `C` `D` |
| Điền chỗ trống | câu có ô trống + pinyin + nghĩa Việt, 4 từ | `A`–`D` |
| Đoán từ | nghĩa Việt, gợi ý mở dần (chữ cái đầu, rồi chữ Hán) | pinyin không dấu (`binguan`) hoặc chữ Hán |
| Thanh điệu | chữ Hán + pinyin bỏ dấu | số thanh, vd `31` |
| Ghép câu | nghĩa Việt + 3–4 mảnh câu đánh số | thứ tự, vd `2314` |

Điểm: đúng nhanh nhất +5, nhì +4, ba +3, còn lại +2 (Đoán từ: +6/+4/+2 theo gợi ý). Mỗi người chỉ được tính lần trả lời đầu (Đoán từ được đoán tiếp). Gõ `điểm` để xem điểm và hạng. Bảng tuần làm mới thứ Hai 00:00 giờ VN, lưu trên máy phát (`localStorage` `bk_live_v1`: biệt danh TikTok + điểm). Điểm chỉ để xếp hạng, quà TikTok chỉ được cảm ơn, không cộng điểm.

**Vịnh Bẫy trên LIVE:** Ā Bǎo tự chạy. Chết vì bẫy thì hiện 1 câu (Nghĩa hoặc Thanh điệu) 15 giây: bình luận đúng đầu tiên cứu Ā Bǎo (+6), hồi sinh ở đèn lồng; không ai cứu thì về đầu màn. Bẫy đã giết một lần thì Ā Bǎo nhớ cách né, nên màn nào cũng qua được. Qua màn thì mời người xem tự chơi ở `baokhua.com/live/choi`.

## Chạy trên Mac

1. Cài Node.js 20+ (một lần). Trong thư mục repo: `cd tools/live && npm install`.
2. `node tools/live/bridge.mjs tenkenh` (tên kênh TikTok đang LIVE, không có @). Terminal báo `● đang đọc bình luận LIVE`.
3. OBS Studio: Cảnh dọc 1080×1920 → Nguồn **Trình duyệt** địa chỉ `http://127.0.0.1:8790/live/`, rộng 1080, cao 1920, bật "Điều khiển âm thanh qua OBS" để phát nhạc.
4. Phát lên TikTok bằng khoá phát (stream key) của kênh, nếu TikTok cấp cho kênh đó.
5. Thử không cần TikTok: mở `http://127.0.0.1:8790/live/`, gõ đáp án vào Terminal rồi Enter. Hoặc mở `live/?demo=1` để xem người xem ảo chơi.

Tham số trang: `?demo=1` người xem ảo · `?music=0` tắt nhạc · `?voice=0` tắt giọng đọc tiếng Trung · `?q=20` giây mỗi câu · `?only=quiz|troll|spot` · `?lite=1` hiệu ứng nhẹ. Phím `/` gõ thử bình luận, `N` sang phần sau.

## Linh vật và các lớp hiệu ứng mời bình luận (v2, 13/12 tối)

- **Ā Bǎo dẫn chương trình** (góc phải dưới, đứng trên đảo đá giữa vịnh): chỉ vào câu hỏi khi câu mới hiện, vẫy gọi và nói lời mời bình luận mỗi ~7 giây, lo lắng ở 5 giây cuối, nhảy mừng khi có người đúng nhanh nhất, buồn khi không ai đúng, hoảng khi chết ở Vịnh Bẫy, nhảy múa khi qua màn và ở bảng vinh danh, cúi chào khi có người theo dõi. Gõ `chào` / `hi` / `你好` → Ā Bǎo chào đúng tên. Lời có tiếng Trung luôn kèm pinyin + nghĩa (加油 jiāyóu · cố lên, 救命 jiùmìng · cứu với, 过关 guòguān · qua màn…).
- **Mời bình luận:** nút đỏ "💬 BÌNH LUẬN NGAY" có phím mẫu nhảy theo câu đang hỏi (A B C D, số thanh, thứ tự – ví dụ không bao giờ trùng đáp án), mũi tên chỉ xuống ô bình luận; chữ chạy; tường người trả lời (vòng tròn chữ cái đầu của từng người, lộ ✓ khi công bố); băng rôn "⚡ NHANH NHẤT"; điểm bay từ thẻ xuống bảng tuần; "📈 lên hạng"; **Nhiệt LIVE** (bình luận/phút: Ấm → Nóng → Bùng nổ, lên mức thì pháo hoa + than hồng bay); 25 giây không ai bình luận thì Ā Bǎo vẫy gọi; Vịnh Bẫy: gõ `cố lên` thì tim bay quanh Ā Bǎo.
- **Chuyển cảnh:** vòng tròn màu + con dấu 宝 + tên phần (抢答 qiǎngdá · thi giành trả lời, 陷阱湾 xiànjǐng wān · Vịnh Bẫy, 排行榜 páihángbǎng · bảng xếp hạng); câu hỏi lật thẻ 3D; bảng vinh danh là bục 3 hạng có vương miện, mưa pháo giấy.
- **Mượt khi LIVE:** chỉ một `requestAnimationFrame`; nền vẽ 15 khung/giây, linh vật 30; thanh thời gian chạy bằng CSS; lớp hạt tự ẩn khi không có hạt; hạt có trần. Máy chậm (dưới 26 khung/giây 5 giây liền, thường là máy không có card đồ hoạ) thì tự sang **chế độ nhẹ**: bỏ cực quang, đèn lồng, chữ chạy, viền nhấp nháy; ít hạt hơn. Trong OBS để bật "Browser Source Hardware Acceleration" (Cài đặt → Nâng cao), FPS nguồn trình duyệt 30 là đủ.
- Đo trên máy ảo không card đồ hoạ, khung 1080×1920: lúc vắng ~40 khung/giây (bản cũ ~50), lúc đông bình luận tự sang chế độ nhẹ ~30 khung/giây. Máy có card đồ hoạ (Mac) không bị giới hạn này.

## Khách sạn LIVE 直播酒店 zhíbō jiǔdiàn (14/12, chưa duyệt đăng)

Bảo 14/12: bản đố từ "giống các live stream bây giờ, đột phá hơn, kết hợp với dự án baokhua". `live/khachsan.html` chạy LIVE **ngay trong thế giới 3D của game Khách sạn Vịnh Ā Bǎo** (`hotel/world.js`): cùng phố Bãi Cháy, cùng Ā Bǎo sơ mi trắng (`hotel/w-cast.js`), cùng giáo trình.

| Tệp | Việc |
|---|---|
| `live/khachsan.html` | Màn LIVE dọc 9:16 trong phố 3D (máy quay xoay nhẹ, ngày đêm theo giờ Việt Nam) |
| `live/ks-data.js` | Tự sinh bằng `node tools/live/build-ks.mjs` từ `hotel/index.html`: 6 bài khách sạn HSK0 → HSK4 (36 thẻ, mỗi thẻ có câu mẫu Trung + pinyin + nghĩa), công trình `ITEMS`, từ phố `WORDS`. Sửa giáo trình trong game rồi chạy lại |
| `live/core.js` | Đồ nghề chung: bảng tuần, bình luận (WebSocket), âm thanh, nhiệt LIVE |

- **Ai bình luận là thành khách 3D mang tên mình**, xếp hàng trước cửa khách sạn (người xem đứng trước khách vãng lai; đông quá thì "+N đang tới"; mỗi người vào hàng tối đa 1 lần mỗi 6 phút).
- **Tới lượt**, khách nói 1 câu trong giáo trình khách sạn, cả LIVE làm lễ tân. 4 kiểu: *Khách nói gì?* (chọn nghĩa câu), *Điền từ còn thiếu*, *Khách cần gì?* (nghĩa của từ), *Gõ pinyin không dấu* (gõ chữ Hán cũng được; sai thì gõ tiếp). Đáp `A`–`D` (`đáp án B`, `chọn 2` cũng nhận). Đúng đầu tiên +5, đúng sau +2, khách tự hiểu câu của mình thêm +1. 16 giây mỗi khách (`?q=`).
- **Phục vụ được:** khách đi vào khách sạn, Ā Bǎo đáp câu lễ tân của bài (好的，请稍等。…), **cửa sổ phòng sáng đèn và hiện tên người xem** (khách vãng lai thì phòng ghi tên lễ tân đúng đầu tiên). Hết phòng thì khách ở lâu nhất trả phòng. **Không ai đáp kịp:** khách của người xem bỏ đi; khách vãng lai thì Ā Bǎo làm mẫu, không tính vào mùa.
- **Mùa khách sạn** (lưu trên máy phát, `localStorage` `bk_live_ks_v1`): mỗi lượt phục vụ của cả LIVE cộng dồn qua mọi buổi. Bắt đầu 1★ 2 tầng; mốc 4 cây dừa, 10 ô che nắng, 18 đèn trang trí, 28 tầng 3, 40 lên 2★ + biển hiệu, 55 đèn lồng, 72 nhân viên đứng cửa, 90 thang máy, 110 tầng 4, 135 lên 3★ + bể bơi, 165 nhà hàng, 200 lên 4★ + vườn trên mái, 240 du thuyền, 285 tầng 5, 335 đèn vòng quay, 400 lên 5★ + pháo hoa trên vịnh 20:00–21:30. Tới mốc: máy quay bay quanh khách sạn, công trình mới hiện ra kèm chữ Hán + pinyin + nghĩa. **Sao càng cao câu càng khó** (1★ HSK0–1 … 5★ tới HSK4, như game).
- **Tour cùng cô Na** (mỗi 7 khách): bình luận `1` `2` `3` chọn khu phố, máy quay bay tới (chợ đêm, khu vui chơi, cầu Bãi Cháy, bảo tàng…), đố 1 từ của khu (+3). Mỗi 12 khách: bảng **Lễ tân xuất sắc tuần** + ai đang ở phòng nào.
- Bảng tuần dùng chung khoá `bk_live_v1` với màn đố từ. Quà TikTok chỉ được cảm ơn (pháo hoa), không cộng điểm, không chen hàng.
- Bố cục tránh vùng TikTok che: thẻ câu hỏi ở trên, khách sạn và hàng khách ở giữa, bảng tuần cột phải; thông báo ở góc trái dưới (dưới khung bình luận TikTok cũng không sao).
- Chạy: `node tools/live/bridge.mjs tenkenh` rồi OBS mở `http://127.0.0.1:8790/live/khachsan.html` (1080×1920). **Bắt buộc bật tăng tốc phần cứng cho nguồn trình duyệt** (phố 3D cần card đồ hoạ; máy không có card thì tự sang đồ hoạ nhẹ 30 khung/giây). Tham số: `?demo=1`, `?q=16`, `?low=1`, `?music=0`, `?voice=0`, `?tour=7`, `?reset=1` (xoá mùa trên máy này). Phím `/` gõ thử, `N` khách tiếp, `T` tour ngay.

## Lưu ý

- `tiktok-live-connector` là thư viện cộng đồng, không phải API chính thức; nó đi qua máy chủ ký của Euler Stream và có thể hỏng khi TikTok đổi giao thức. Chỉ cần tên kênh công khai, không đăng nhập. Khoá `EULER_API_KEY` (nếu dùng) đặt bằng biến môi trường, không ghi vào repo.
- Cầu nối chỉ nghe `127.0.0.1`: máy khác trong mạng không vào được.
- LIVE vắng chủ phòng có rủi ro với luật LIVE của TikTok: xem tài liệu "Lịch LIVE TikTok có người".

## Kiểm thử

```
node tools/live/build-words.mjs --check
node tools/test/live-troll.js                      # Ā Bǎo tự chạy qua 5 màn, mỗi bẫy giết tối đa 1 lần
node tools/test/live.js tools/test/out 390 844 --bridge   # cần máy chủ tĩnh cổng 8765
node tools/live/build-ks.mjs --check               # giáo trình Khách sạn LIVE khớp game
node tools/test/live-ks.js tools/test/out 390 844  # Khách sạn LIVE: chấm điểm, vào hàng, phòng sáng tên, mở khoá, tour
```
