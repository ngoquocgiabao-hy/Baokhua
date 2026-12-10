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
đạt khi tìm vỗ tay lệch ≤ 20 ms, −14 ± 1 LUFS, đỉnh thật ≤ −0,9 dBTP, MV đủ dài. Ra ở `tools/test/out/song` (không commit).
