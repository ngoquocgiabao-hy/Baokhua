# Hán Sở tranh hùng · 楚汉争霸 (Chǔ Hàn zhēngbà) – bản chạy thử

Làm 13/12/2026 theo yêu cầu của Bảo: game chiến lược kiểu bản đồ thiên hạ + nhập vai võ hiệp, chọn gia thế
Thương nhân / Nho gia / Võ tướng, trước mắt là đánh chiếm thành và kết hợp các phe, chơi thử Hạng Vũ thời Hán Sở.
**Chưa duyệt đăng** – chỉ ở nhánh làm việc và bản xem thử riêng tư trên claude.ai: https://claude.ai/artifact/TFaqmwqKXJj6XDN1hdKAmx
(bản xem thử tải Three.js r170 từ cdn.jsdelivr.net – đúng tệp npm three@0.170.0, trùng SHA-256 với `hotel/lib`; bản trong repo tự host, không gọi ngoài).

Game làm theo thể loại (chiến lược bản đồ + nhập vai), luật, hình, nhạc đều tự làm; không lấy tên, nhân vật, hình,
nhạc, màn chơi của Age of History hay Võ Lâm Truyền Kỳ. Nhân vật, địa danh là lịch sử có thật.

## Chạy
```bash
python3 -m http.server 8765 --bind 127.0.0.1     # mở http://127.0.0.1:8765/hanso/
```
Three.js dùng chung `hotel/lib/three.module.min.js` (import map), âm thanh dùng chung `hotel/bk-audio.js`.
Không gọi máy chủ ngoài, không phông ngoài. Lưu ván trên máy: `localStorage` khoá `bk_hanso_v1`
(cài đặt: `bk_hanso_snd`, `bk_hanso_mus`, `bk_hanso_speed`, `bk_hanso_diff`, `bk_hanso_coach`).

## Tệp
| Tệp | Việc |
|---|---|
| `index.html` | khung trang, CSS (sơn mài đen – son đỏ của đồ sơn nước Sở), màn chờ, thanh trên, khay dưới |
| `main.js` | giao diện: màn đầu, chọn gia thế, tấm thành/quân, hộp giao chiến, sự kiện, các bảng, hết tháng, lưu ván |
| `map3d.js` | sa bàn 3D: địa hình, sông, Trường Thành, lãnh thổ + biên giới, thành trì, quân cờ cắm cờ, nhãn, máy quay |
| `geo.js` | toạ độ thật (kinh/vĩ độ), bờ biển thời Hán, sông, núi, trường độ cao, chia 59 vùng (Voronoi có nhiễu), vùng kề |
| `data.js` | 3 gia thế, 21 phe, 59 thành, ~50 nhân vật, thành ngữ (`CY`), mưu kế (`CARDS`), vật phẩm, chiêu đấu tướng |
| `game.js` | luật: lượt tháng, kinh tế, chiêu binh, hành quân, giao chiến 3 hiệp, vây thành, ngoại giao, mưu kế, AI |
| `events.js` | sự kiện lịch sử có lựa chọn + sự kiện riêng của từng gia thế |
| `duel.js` | đấu tướng 3D thời gian thực (tay chân cử động bằng mã), 3 chiêu thành ngữ mỗi người |
| `audio.js` | 2 bài tự soạn (Sở ca 楚歌 Chǔ gē, Hồng Câu 鸿沟 Hónggōu) + tiếng trống, chiêng, binh khí |

## Lối chơi
- **Kịch bản:** tháng 4 năm 206 TCN, sau khi Bá Vương phân phong 18 nước. Mỗi lượt là một tháng.
- **Chọn nhân vật:** Hạng Vũ (Võ tướng, ngựa Ô Truy đi 2 bước), Lưu Bang (áo vải), chư hầu bất kỳ, hoặc **Hào kiệt tự lập**:
  Thương nhân dấy nghĩa ở Định Đào (vàng nhiều, mua chuộc tướng/thành, chợ lương giá tốt, thương lộ),
  Nho gia ở Khúc Phụ (du thuyết mở cổng thành, dân tâm cao, nhiều mưu kế), Võ tướng ở Uyển cùng Vương Lăng (quân mạnh, đấu tướng mạnh).
- **Quân:** bộ binh khắc kỵ binh, kỵ binh khắc cung nỏ, cung nỏ khắc bộ binh. Tường, núi, cửa ải giúp bên thủ; vượt Hoàng Hà, Trường Giang, Hoài Thủy bị trừ sức.
- **Đấu tướng:** có tướng hai bên thì đấu tay đôi; thắng thì địch mất sĩ khí. Tướng địch yếu hơn hẳn có thể không dám ra.
- **Thành:** chiêu binh, xây chợ, ruộng, trại lính, tường. Dân tâm thấp + ít quân giữ thì dễ nổi dậy theo chủ cũ (Bá Vương "mạnh đánh, yếu giữ").
- **Bang giao:** tặng lễ, kết minh, giảng hòa, đòi thần phục, sáp nhập chư hầu, mở thương lộ (nhà buôn), tuyên chiến (bội ước mất danh vọng).
- **Mưu kế:** 16 thẻ, mỗi thẻ là một thành ngữ (chữ Hán + pinyin + Hán Việt + nghĩa + tích). Sổ thành ngữ trong Sử ký.
- **Sự kiện lịch sử có lựa chọn:** Hàn Tín dâng kế (giữ hay để mất Hàn Tín), số phận Hàn vương (Trương Lương), Điền Vinh dấy binh,
  Bành Việt, Trần Dư, Ám độ Trần Thương, Á phụ can gián, Trần Bình bỏ đi, Liên quân năm nước, Kế ly gián, Tùy Hà thuyết Anh Bố,
  Hồng Câu nghị hòa (楚河汉界), Cai Hạ (四面楚歌), Hung Nô.
- **Thắng:** mọi chư hầu bị diệt hoặc thần phục. **Thua:** mất hết thành – màn thua là bài thơ Đỗ Mục 卷土重来.

## Thông số hay chỉnh
`game.js`: `COST` (vàng chiêu 1.000 quân), `FOODC` (lương khi chiêu), `UPG`/`UPF` (nuôi quân mỗi tháng), `BASE`/`CTR` (sức binh chủng, khắc chế),
`BUILD`, `TERR`, `BLOCK` (đường bị chặn: sạn đạo đã đốt), ngưỡng máy tấn công người chơi theo độ khó (`need` trong `aiTurn`: 1,45 / 1,2 / 1,02),
`cardEvery` (nhịp có mưu kế), `foodCap`, `hegemon` (nước chiếm từ 30% thì các nước khác chống).
`data.js`: `FACTIONS` (vàng, lương, danh vọng đầu ván, độ hiếu chiến `agg`, cơ cấu quân `mix`), `PROVS`, `GENS` (chỉ số, quân đầu ván), `CARDS`, `ITEMS`.
`map3d.js`: `VS` (phóng đại độ cao), góc máy quay (`camApply`). `duel.js`: máu, sát thương (`hpMax`, `dmg`), `DUR` (thời lượng đòn), AI (`aiThink`).

## Kiểm thử
- `node tools/test/hanso-sim.mjs 40 so 7` – máy tự chơi (không trình duyệt) 40 tháng; thêm `custom:thuong|nho|vo` để thử Hào kiệt.
- `node tools/test/hanso.js tools/test/out 390 844` – trình duyệt: sa bàn, hành quân, đánh thành + đấu tướng tự động, mọi bảng, hết 2 tháng, 3 gia thế.
- Móc kiểm thử: `window.__hanso` (`g`, `S`, `ui.doMove`, `ui.endTurn`, `duel._run().autoA = true` cho máy tự đấu).
- Đóng gói bản xem thử: `bash tools/hanso/artifact.sh <thư mục>`.

## Phần 2 (đã bàn, chưa làm)
- Nhân vật tự tạo lớn lên từ con nhà thương nhân / nho gia / võ tướng: thi cử, làm quan (Nho), buôn bán (Thương), tòng quân (Võ) trước khi làm chủ một phương.
- Làm quan hoặc làm tướng dưới trướng một chúa, được giao binh, lập công để thăng chức.
- Dẫn binh chinh phục thế giới: bản đồ rộng hơn (thảo nguyên, Tây Vực, phương Nam), nhiều kịch bản (Chiến Quốc, Tam Quốc).
- Trận đánh dàn quân 3D (nhiều đạo quân trên một bãi), giọng đọc thành ngữ, chơi nhiều người.
