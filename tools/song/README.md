# tools/song – xưởng bài hát dạy từ (suất 3 của lịch video V9)

Anh Bảo **tự đàn và tự hát**. Xưởng chỉ lo phần còn lại: sửa lời, giai điệu, hợp âm (producer), nhạc dẫn
để thu cho đúng nhịp, mix/master, MV karaoke 9:16 với cảnh lấy từ chính game Khách sạn Vịnh Ā Bǎo.

## Luật (bắt buộc)
- Giai điệu chỉ được là **của anh** hoặc **dân ca chắc chắn thuộc phạm vi công cộng** (ví dụ *Frère Jacques*, thế kỷ 18).
  Không dùng giai điệu bài hát có bản quyền, kể cả khi đổi lời. Không rõ thì coi như có bản quyền.
- Không giọng AI, không nhạc AI, không mặt AI. Nhạc dẫn do `guide.py` tạo **chỉ để anh nghe khi thu**, không đăng.
- Bản thu, ảnh, video của anh và MV **không commit** (repo công khai). Để ở Drive `03_VIDEO/BAI_HAT/<dd-mm thứ Hai tuần thu>/`:
  `LOI` (lời + bản nhạc .json) · `THO` (bản thu) · `MASTER` (master.m4a, bao_cao.txt) · `VIDEO` (MV).
  Repo chỉ giữ `vi-du.json` (1 lời mẫu).
- Tiếng Trung luôn có pinyin **đọc thật** (đã biến điệu: 你好 → ní hǎo, 不客气 → bú kèqi, 请打 → qíng dǎ) và nghĩa Việt.
  Không ghi "miễn phí", không hứa đỗ HSK, không hứa việc làm.

## Quy trình 1 bài (tuần T thu → tuần T+1 đăng 21:00)
1. **Lời + bản nhạc** (Xưởng, thứ Sáu tuần T−1): viết `bai-XX.json` theo mục "Bản nhạc", kiểm:
   `python3 tools/song/songlib.py bai-XX.json` (sai số chữ/nốt/pinyin là báo ngay).
2. **Nhạc dẫn** (Xưởng): `python3 tools/song/guide.py bai-XX.json nhac_dan.m4a`
   (+ bản tập chậm `--bpm 80`, chỉ để tập). Gửi anh qua Drive `LOI`.
3. **Thu** (anh, thứ Sáu tuần T) – xem "Cách thu" dưới đây. Tải lên `THO`.
4. **Master** (Xưởng): `python3 tools/song/master.py ban_thu.mov ra/ --spec bai-XX.json`
   → `master.wav`, `master.m4a`, `sync.json`, `bao_cao.txt` (âm lượng, vỡ tiếng, ồn phòng, nhịp – dùng để góp ý buổi sau).
5. **MV** (Xưởng): `python3 tools/song/mv.py bai-XX.json --audio ra/master.m4a --sync ra/sync.json --face ban_thu.mov --out MV.mp4`
   Soát nhanh thêm `--preview`. Tải lên Drive thì thêm `--max-mb 7` (tự hạ 720×1280 cho nét).
6. **Cổng ĐỦ HAY** Chủ nhật: nghe đủ bài trên điện thoại có tai nghe, xem chữ chạy khớp miệng, đọc lại pinyin/nghĩa.

Nháp chưa có bản thu (để duyệt lời và hình): `python3 tools/song/mv.py bai-XX.json --audio nhac_dan.m4a --guide --out nhap.mp4`

**Kiểm thanh điệu khớp giai điệu** (làm ở bước 1, trước khi gửi anh):
`python3 tools/song/tones.py bai-XX.json` – mỗi âm tiết so dấu thanh với hướng đi của giai điệu (thanh 4 nằm đáy,
thanh 2 bị kéo xuống, thanh 3 ở nốt cao nhất câu, thanh 1 ở nốt thấp nhất, thanh nhẹ ngân dài) → "Khớp thanh: x/y".
Câu bị báo thì đổi nốt (giai điệu của anh) hoặc thêm 1 đoạn "anh đọc lại cho chuẩn" trong video (dân ca, không đổi nốt).
Sáng tác giai điệu mới: `python3 tools/song/tones.py --text "请问您贵姓|qǐng-wèn nín guì-xìng"` in đường thanh
(‾ ngang · ↗ lên · ↓ trũng · ↘ xuống · · nhẹ) để anh đặt nốt theo.

**Giai điệu anh tự sáng tác** (khung có nốt `x`): Xưởng gửi nhạc dẫn chỉ có vòng hợp âm (`guide.py khung.json vong.m4a`,
nốt `x` không kêu). Anh đeo tai nghe, vỗ tay như lúc thu, **chỉ hát** (không đàn), tải memo lên `LOI`. Xưởng chạy
`python3 tools/song/memo.py khung.json memo.m4a --out bai-XX.json` – đo cao độ, tách nốt theo lưới nửa phách, điền vào
từng câu (giữ tổng phách của câu, gộp/chia nốt khi lệch số chữ, có báo), Lượt bạn tự chép nốt câu chính, báo độ chênh phô.
Rồi `tones.py` kiểm thanh điệu, sửa nốt lệch cùng anh, làm nhạc dẫn thật.

## Nhiều lượt thu: bè, luân xướng, chuông, hát đáp
Lượt chính **luôn thu liền 1 lần** (đàn + hát), không ghép câu. Bè và tiếng chuông thu thành **lượt riêng**, Xưởng xếp chồng.
- `"takes"` trong JSON: `[{"ten": "Lượt 1 · đàn + hát tiếng Trung", "lead": "a", "others": 0},
  {"ten": "Lượt 2 · bè tiếng Việt", "lead": "vi", "others": 0.6}, {"ten": "Lượt 3 · chuông", "bell": true}]`.
  Nhạc dẫn từng lượt: `guide.py bai-XX.json luot2.m4a --take 2` (sáo = giọng mình hát, kèn nhỏ bên phải = giọng kia).
- Bè trong 1 đoạn: `"voices": [{"voice": "vi", "melody": "A", "delay_bars": 2, "lines": [{"vi": "Xin chào xin chào", "sing": "vi"}, …]}]`
  (`delay_bars` = luân xướng/canon đuổi sau N ô nhịp; 0 = hát bè cùng lúc). Hợp âm đoạn canon nên quanh chủ âm để hai giọng đều khớp.
- Bè `"voice": "ban"` = **Lượt bạn**: chỗ trống cho người xem hát đáp (không thu, MV hiện chữ trắng "Lượt bạn:").
- `"hits": [{"bar": 8, "beat": 4, "kind": "bell"}]` – tiếng chuông lễ tân 叮 dīng; MV hiện chữ 叮 nảy lên.
- Mix: `python3 tools/song/mix.py bai-XX.json ra/ --take luot1.mov --take luot2.m4a --bell chuong.m4a`
  (mỗi lượt tự tìm tiếng vỗ tay; lượt bè chỉ giữ đoạn có lời của bè, hạ dưới giọng chính 2 dB, lệch phải; chuông lấy cú gõ rõ nhất
  đặt vào mọi `hits`) → `master.m4a`, `sync.json` (giờ bắt đầu từng lượt), `bao_cao.txt`.
  Tuỳ chỉnh từng lượt: `--take luot2.m4a:gain=-3:pan=0.4`.
- MV 2 khung mặt: `mv.py … --sync ra/sync.json --face luot1.mov --face2 luot2.mov` (khung nhỏ bên trái chỉ hiện trong đoạn có bè,
  nhãn "Tiếng Trung" / "Tiếng Việt"). Dòng bè hiện dưới dòng chính, màu xanh nước biển, câu dài tự thu cỡ chữ.

## Cách thu (gửi anh)
- Điện thoại **dọc**, thấy rõ **mặt và cây đàn**, máy cách miệng 20–30 cm, cao ngang ngực. Phòng yên: tắt quạt, điều hoà;
  rèm/chăn giúp bớt vang.
- **Tai nghe có dây** nghe nhạc dẫn (Bluetooth trễ nhịp). Nhạc dẫn phát từ máy khác hoặc cùng máy nhưng không lọt ra mic.
- Bấm quay → giữ im → nghe 4 tiếng đếm → **vỗ tay 1 cái cùng lúc với tiếng vỗ tay mẫu** (ngay sau tiếng đếm thứ 4)
  → nghe tiếp 3 tiếng đếm → vào đàn từ ô nhịp 1. Không đàn/hát trước tiếng vỗ. Hết bài giữ im 2 giây rồi mới tắt.
- 3 giây đầu: nhìn thẳng máy, cầm đàn (đoạn này thành móc câu phủ kín màn hình).
- Gửi: video gốc (Mac) hoặc 720p dưới 5 MB nếu gửi qua Drive bằng điện thoại. Âm thanh m4a ≥ 192 kbps nếu thu riêng.

## Bản nhạc (JSON)
```json
{ "title": {"zh": "欢迎光临", "py": "huān-yíng guāng-lín", "vi": "Kính chào quý khách"},
  "series": "Bài 1 · Lễ tân khách sạn", "bpm": 96, "beats": 4, "count_in": 2, "key": "C",
  "melodies": { "A": ["C4:1 D4:1 E4:1 C4:1", "G4:.5 A4:.5 G4:.5 F4:.5 E4:1 C4:1"] },
  "form": [ {"part": "Dạo đầu", "bars": 2, "chords": ["C", "Am"]},
            {"part": "Lời 1", "melody": "A", "chords": ["C", "G7 C"],
             "lines": [{"zh": "你好你好", "py": "ní hǎo ní hǎo", "vi": "Xin chào, xin chào"}, …]} ] }
```
- Mỗi chuỗi trong `melodies` là 1 câu nhạc = 1 dòng lời. Nốt `C4`, `Bb3`, `F#4`; `r` nghỉ; `x` = chữ không có cao độ
  (giai điệu anh tự sáng tác: chỉ ghi nhịp để chữ karaoke chạy đúng). Số sau `:` là số phách.
- Hợp âm mỗi ô nhịp: `"G7 C"` chia đều, `"C:1 G:1 C:2"` ghi rõ phách. Có: trưởng, `m`, `7`, `maj7`, `m7`, `sus2`, `sus4`, `dim`, `aug`, `6`, `add9`, `/bass`.
- Pinyin: cách nhau theo từ, gạch nối âm tiết trong 1 từ (`huān-yíng`); khi hiện sẽ bỏ gạch.
- Dòng hát tiếng Việt: bỏ `zh`/`py`, thêm `"sing": "vi"` (chữ Việt chạy karaoke). Hát tự do không theo nhịp:
  thêm `"t": [giây bắt đầu, giây kết thúc]` tính từ ô nhịp 1.
- `scenes` (tuỳ chọn): `[{"bar": 1, "clip": "v4/home/city-tour-9x16.mp4", "from": 0}]` – cảnh nền theo ô nhịp.
  Không ghi thì mỗi đoạn bài (`part`) tự lấy một cảnh từ `--bg`.

## Cảnh nền từ game
Mặc định dùng `v4/home/city-tour-9x16.mp4`. Cảnh riêng cho cốt truyện bài (sảnh lễ tân, phòng, nhà hàng, cầu…):
quay bằng `tools/film` (sửa `path.js`, khung 1920² → `crop=1080:1920:420:0`), rồi đưa vào `--bg` hoặc `scenes`.
Clip cảnh để ở Drive, không commit (trừ khi Bảo duyệt dùng cho trang).

## Máy Mac của anh
```bash
brew install ffmpeg && pip3 install numpy pillow
```
Phông tự chọn: Mac dùng `PingFang SC` (chữ Hán) + `Arial` (Việt/pinyin); Linux dùng Noto CJK / WenQuanYi + DejaVu Sans.
Bản đăng thật dựng không `--max-mb` (1080×1920, `--crf 22`, khoảng 30–50 MB/phút) – dựng trên Mac rồi AirDrop sang điện thoại.

## Kiểm
`python3 tools/song/selftest.py` – giả một bản thu (lệch đầu, ồn phòng, vỗ tay) rồi chạy master + MV soát:
đạt khi tìm vỗ tay lệch ≤ 20 ms, −14 ± 1 LUFS, đỉnh thật ≤ −0,9 dBTP, MV đủ dài. Phần 2 giả 2 lượt thu lệch giờ khác nhau
+ 1 lượt chuông cho bản luân xướng `vi-du-be` (tạo từ `vi-du.json`), chạy `mix.py` và MV 2 khung mặt.
Phần 3 giả voice memo (lệch phô 20 cent, rung giọng) → `memo.py` phải chép lại đúng ≥ 95% nốt. Ra ở `tools/test/out/song` (không commit).
