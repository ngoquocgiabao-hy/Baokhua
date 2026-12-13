# Thu, mix, master – số liệu dùng ngay

## Thu bằng điện thoại (gửi nghệ sĩ trước buổi thu)
1. Phòng kín, nhiều vải (rèm, chăn), tắt quạt, điều hoà, tủ lạnh nếu gần.
2. Điện thoại thu tiếng cách miệng 20–30 cm, ngang ngực, hơi lệch khỏi luồng hơi (tránh tiếng "p", "b" bật). Đàn: micro điện thoại hướng vào chỗ cần đàn nối thân (guitar) hoặc giữa thân (ukulele), cách 20–30 cm.
3. Mức thu: đoạn to nhất không chạm đỏ (đỉnh khoảng −6 dBFS).
4. Một bên tai nghe máy đếm nhịp (hoặc nhạc dẫn `guide.py`), bên kia để nghe giọng mình.
5. Vỗ tay một cái trước khi vào bài (để khớp tiếng với hình và giữa các lượt).
6. Lượt cần có: chính (đàn + hát liền), bè, 20 giây gõ thân đàn theo nhịp, câu khó thu lại riêng.
7. Quay hình bằng điện thoại thứ hai, dọc, trên chân máy.

## Chuỗi xử lý giọng (gợi ý bắt đầu)
Lọc ồn (`afftdn` nhẹ) → cắt trầm 80–100 Hz → cắt 200–400 Hz nếu đục (−2 đến −4 dB) → nén 3:1, giảm 3–6 dB, attack 10–30 ms, release 60–120 ms → khử xì 5–8 kHz → sáng 3–5 kHz +1 đến +3 dB → "air" 10–12 kHz +1 đến +2 dB → vang plate 1,2–1,8 s, pre-delay 20–40 ms (gửi khoảng −18 dB) → delay 1/4 hoặc 1/8 chấm, rất nhỏ.

## Đàn
- Guitar thùng: cắt dưới 70–80 Hz, giảm 200–300 Hz nếu ù, +2 dB 5–8 kHz cho tiếng dây.
- Ukulele: cắt dưới 120–150 Hz, giảm 400–600 Hz nếu "hộp", +1 đến +2 dB 3–5 kHz.
- Tiếng gõ thân đàn: tách lượt riêng, nén mạnh, thêm một chút trầm 80–120 Hz làm "kick".

## Lớp phụ không đè lời
- Nhạc cụ dân tộc chơi **giữa** các câu hát, không chơi đè lên chữ.
- Nền (pad, dây) cắt 2–4 kHz nhẹ để nhường giọng; sidechain nền theo giọng hoặc kick.
- Đường năng lượng: lời 1 ít lớp, điệp khúc cuối nhiều nhất; luôn có một khoảng thở (bỏ nhịp 1 phách) trước điệp khúc.

## Âm lượng phát hành
- Master −14 LUFS tích hợp, đỉnh thật ≤ −1 dBTP (YouTube, Spotify chuẩn hoá về khoảng này). `tools/song/master.py` làm sẵn.
- TikTok, Reels: giữ −14 LUFS; to hơn không hay hơn sau khi nền tảng chuẩn hoá, chỉ mất độ động.
- Tệp gốc: WAV 48 kHz 24-bit; tệp đăng: m4a/AAC 192–256 kbps.

## Kiểm cuối (cổng ĐỦ HAY phần tiếng)
Nghe trên tai nghe điện thoại và loa điện thoại: lời nghe rõ từng chữ? Tiếng trầm có ù trên loa nhỏ? 3 giây đầu có lôi người nghe? Đoạn cuối có nối mượt về đầu khi video lặp?
