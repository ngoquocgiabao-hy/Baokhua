# Hán Sở tranh hùng · 楚汉争霸 (Chǔ Hàn zhēngbà) – bản chạy thử

Làm 13/12/2026 theo yêu cầu của Bảo: game chiến lược kiểu bản đồ thiên hạ + nhập vai võ hiệp, chọn gia thế
Thương nhân / Nho gia / Võ tướng, đánh chiếm thành và kết hợp các phe, chơi thử Hạng Vũ thời Hán Sở.
**Phần 2** (cùng ngày, Bảo: "làm luôn phần hai… mở rộng thế giới… thăng quan, nghĩ sáng kiến… mật lệnh… quy mô châu Á… cả Nhật Bản"):
sa bàn châu Á 126 thành / 49 nước, phò tá thăng quan, sáng kiến, tước hiệu, mật lệnh, đấu tướng và nhạc mới.
Đây là **game phụ để học lịch sử** (Bảo xác nhận), không thay ưu tiên game Khách sạn.
**Chưa duyệt đăng** (Bảo: "chưa đăng vội, làm cho hoàn hảo trước") – chỉ ở nhánh làm việc và bản xem thử riêng tư trên claude.ai:
https://claude.ai/artifact/TFaqmwqKXJj6XDN1hdKAmx (bản xem thử tải Three.js r170 từ cdn.jsdelivr.net – đúng tệp npm three@0.170.0,
trùng SHA-256 với `hotel/lib`; bản trong repo tự host, không gọi ngoài).

Game làm theo thể loại (chiến lược bản đồ + nhập vai), luật, hình, nhạc đều tự làm; không lấy tên, nhân vật, hình,
nhạc, màn chơi của Age of History hay Võ Lâm Truyền Kỳ. Nhân vật, địa danh là lịch sử có thật.

## Chạy
```bash
python3 -m http.server 8765 --bind 127.0.0.1     # mở http://127.0.0.1:8765/hanso/
```
Three.js dùng chung `hotel/lib/three.module.min.js` (import map), nhạc cụ tổng hợp dùng chung `hotel/bk-audio.js`.
Không gọi máy chủ ngoài, không phông ngoài. Lưu ván trên máy: `localStorage` khoá `bk_hanso_v2` (ván phần 1 `bk_hanso_v1` không mở lại được vì bản đồ đã khác)
(cài đặt: `bk_hanso_snd`, `bk_hanso_mus`, `bk_hanso_speed`, `bk_hanso_diff`, `bk_hanso_coach`).

## Tệp
| Tệp | Việc |
|---|---|
| `index.html` | khung trang, CSS (sơn mài đen – son đỏ của đồ sơn nước Sở), màn chờ, thanh trên, dải tước hiệu/quân lệnh, khay dưới |
| `main.js` | giao diện: màn đầu (Hạng Vũ, Lưu Bang, Phò tá, Hào kiệt, 49 nước theo vùng), tấm thành/quân, giao chiến, sự kiện, các bảng (Sáng kiến, Quan hàm/Tước hiệu), mật lệnh, tóm tắt tháng |
| `map3d.js` | sa bàn 3D: nạp ảnh đã nướng, lãnh thổ + biên giới vẽ bằng shader, thành trì 9 kiểu văn hóa, tượng lính (bộ, nỏ, kỵ, chủ tướng cưỡi ngựa), nhãn, máy quay bám độ cao |
| `geo.js` | toạ độ thật (kinh/vĩ độ 66–146°Đ, 16–53°B), bờ biển lục địa + đảo, hồ, sông, núi, sa mạc, trường độ cao, chia vùng (Voronoi có trọng số + nhiễu + dọn mảnh vụn), vùng kề, trường biên giới |
| `world-data.js` | **sinh tự động** (`tools/hanso/bake-run.js`): vùng kề, diện tích, tâm vùng, địa hình, vượt sông |
| `v/` | **sinh tự động**: `terrain-3k|2k.webp` (địa hình tô sẵn + bóng núi), `ids-3k|2k.png` (R mã vùng, G vùng bên kia ranh, B khoảng cách tới ranh), `height.png` (độ cao 16 bit) |
| `data.js` | 3 gia thế, 49 phe (18 chư hầu + 28 nước châu Á + Tây Sở, Hán, hào cường), 126 thành, ~80 nhân vật, thành ngữ (`CY`), mưu kế, vật phẩm, chiêu đấu tướng, `REGIONS`, `TRAITS`, `ROUTES`, `STRAITS`, `TECHS`, `RANKS`, `GEN_RANKS` |
| `game.js` | luật: lượt tháng, kinh tế, chiêu binh, hành quân (eo biển, sạn đạo), giao chiến 3 hiệp, vây thành, ngoại giao, mưu kế, AI, sáng kiến, tước hiệu, phò tá, mật lệnh |
| `events.js` | sự kiện lịch sử có lựa chọn + sự kiện riêng của từng gia thế + sự kiện châu Á |
| `duel.js` | đấu tướng 3D thời gian thực trên lôi đài, 3 chiêu thành ngữ mỗi người |
| `audio.js` | bộ phát nhạc trận cổ phong + 4 bài tự soạn, tiếng trống trận, chiêng, binh khí |

## Lối chơi
- **Kịch bản:** tháng 4 năm 206 TCN, sau khi Bá Vương phân phong 18 nước. Mỗi lượt là một tháng. Sa bàn trải từ Ấn Độ, Trung Á tới Nhật Bản.
- **Chọn nhân vật:** Hạng Vũ (Võ tướng, ngựa Ô Truy đi 2 bước), Lưu Bang, **Phò tá**, **Hào kiệt tự lập** (Thương nhân ở Định Đào, Nho gia ở Khúc Phụ,
  Võ tướng ở Uyển cùng Vương Lăng) hoặc bất kỳ nước nào: 18 chư hầu, Hung Nô, Đông Hồ, Nguyệt Thị, Ô Tôn, các nước Tây Vực, Đại Uyển, Khang Cư,
  Đại Hạ (Hy Lạp), Khương, Nhã Lung, Tượng Hùng, Điền, Dạ Lang, Ai Lao, Nam Việt, Mân Việt, Đông Âu, **Âu Lạc** (An Dương Vương, Cổ Loa, nỏ thần),
  Cổ Triều Tiên, Thìn Quốc, Phù Dư, Nụy, Xuất Vân, Đại Hòa, Khổng Tước (Maurya), An Đạt La.
- **Phò tá (thăng quan):** theo một trong 9 vị chúa (`OFFICER_LORDS`), khởi đầu là quan nhỏ cầm vài nghìn bộ khúc. Bậc quan theo gia thế (`RANKS`):
  Võ: Bách phu trưởng → Đô úy → Hiệu úy → Tướng quân → Đại tướng quân → Phong vương; Nho: Thư lại → Huyện lệnh → Quận thủ → Ngự sử đại phu → Thừa tướng → Phong vương;
  Thương: Công sĩ → Đại phu → Ngũ đại phu → Trị túc đô úy → Quan nội hầu → Phong vương. Công trạng từ quân lệnh (军令 jūnlìng: đánh thành, dâng sáng kiến, nộp vàng, luyện quân),
  thắng trận, hạ thành, thắng đấu tướng. Trễ quân lệnh mất ân sủng, ân sủng về 0 bị giáng chức. Phong vương thì được cắt đất lập nước chư hầu;
  từ bậc thứ 3 có thể **tự lập**. Chúa mất nước thì chọn minh chủ mới (良禽择木而栖 liáng qín zé mù ér qī · chim khôn chọn cây mà đậu). Quân của người phò tá do chúa nuôi, bổng lộc theo bậc.
- **Tước hiệu của chúa:** Hào kiệt → Hầu → Vương → Bá vương → Hoàng đế (xưng đế khi nắm 45/59 thành Trung Nguyên); mỗi bậc vàng +4%/tháng.
- **Sáng kiến (创新 chuàngxīn · đổi mới):** 24 sáng kiến, 6 nhánh (luyện kim, giao thông, thủy lợi, nông nghiệp, binh khí, văn minh), 4 thời kỳ: Đương thời → Sắp tới → Vượt thời đại → Vượt rất xa
  (cần 3/6/10 sáng kiến trước). Mỗi thẻ có chú thích sử thật (năm, người làm). Lâu thuyền (hoặc la bàn, hoặc nước giỏi đi biển) mới vượt được eo biển sang Nhật Bản.
  Sạn đạo mở lại đường Hán Trung – Quan Trung. Máy cũng nghĩ sáng kiến (thường tới thời kỳ 1, khó tới thời kỳ 2).
- **Đặc tính nước:** kỵ xạ thảo nguyên (kỵ +30%), ngựa hãn huyết Đại Uyển (+35%), nỏ thần Âu Lạc (nỏ +20%, giữ Cổ Loa ×1,5 – mất khi lẫy nỏ bị lấy), voi chiến (bộ +15%), phalanx Đại Hạ (bộ +20%).
- **Đất lạ:** quân đánh ở phương nam (chướng khí 瘴气 zhàngqì), sa mạc, cao nguyên hao 2–3%/tháng (trừ quân bản địa); thành khác vùng văn hóa dân tâm thấp hơn; đất quá 14 thành thu bị hao dần.
- **Quân, thành, bang giao, mưu kế** như phần 1 (bộ khắc kỵ, kỵ khắc nỏ, nỏ khắc bộ; 16 mưu kế là thành ngữ).
- **Sự kiện lịch sử có lựa chọn:** phần 1 (Hàn Tín, Trương Lương, Điền Vinh, Bành Việt, Ám độ Trần Thương, Liên quân năm nước, Hồng Câu, Cai Hạ…) +
  Mặc Đốn và Đông Hồ (地者国之本也 dì zhě guó zhī běn yě · đất là gốc của nước), Mỵ Châu – Trọng Thủy và mất lẫy nỏ thần, Vệ Mãn sang Triều Tiên, Dạ Lang tự đại, Từ Phúc đông độ, Con đường tơ lụa,
  Vây ở Bạch Đăng (hòa thân), Tứ đại phát minh, Thống nhất Trung Nguyên, Xưng đế.
- **Thắng:** mọi nước bị diệt hoặc thần phục (nhất thống châu Á); gom 59 thành Trung Nguyên là cột mốc giữa ván. **Thua:** mất hết thành – thơ Đỗ Mục 卷土重来 (juǎn tǔ chóng lái · cuốn đất trở lại).

## Mật lệnh 密令 (mìlìng) – để thử game, không ghi trong phần hướng dẫn trong game
Cài đặt (nút ≡) → **Mật lệnh**, gõ:
| Mã | Việc |
|---|---|
| `bao1 <số>` | đặt quân số đạo quân đang chọn (không chọn thì đạo quân chủ tướng): số < 1000 tính bằng nghìn (`bao1 80` = 8 vạn), từ 1000 tính bằng người (`bao1 50000`); không số = 10 vạn |
| `bao2 <số>` | đặt vàng (không số = 99.999) |
| `bao3 [thời kỳ]` | mở mọi sáng kiến: luyện sắt thép, đường sá, thủy lợi, lương thực… cả vượt thời đại; `bao3 0` chỉ mở thời kỳ đương thời, `bao3 1`… |
| `bao4 <số>` | đặt lương (kho nới theo) |
| `bao5` | danh vọng 100, tước hiệu lên một bậc (người phò tá: đủ công để cuối tháng thăng chức) |
Ván có dùng mật lệnh được ghi chú ở màn kết thúc (`S.cheat`).

## Nướng sa bàn (khi sửa `geo.js` hoặc vị trí/trọng số thành trong `data.js`)
```bash
node tools/hanso/bake-run.js [--debug <thư mục>]     # ~8 giây; --debug thêm ảnh tô màu từng vùng có tên thành
```
Ra `hanso/v/*` và `hanso/world-data.js`, in số liệu soát: vùng quá nhỏ, vùng không kề ai, vùng không tới được (tính cả `ROUTES` đèo/đường sa mạc và `STRAITS` eo biển).
Trọng số chia vùng mỗi thành: `w` (lớn thì vùng rộng), `r` (bán kính tối đa, vượt ra là đất hoang); núi cao hơn `HIGH_WILD` là đất hoang không qua được.

## Thông số hay chỉnh
`game.js`: `COST`, `FOODC`, `UPG`/`UPF`, `BASE`/`CTR`, `BUILD`, `TERR`, `BLOCK`, `START_TECH` (sáng kiến có sẵn), `ERA_NEED`, `OFFICER_LORDS`,
`skRate` (điểm sáng kiến), `offCap` (quân theo quân hàm), `newOrder` (quân lệnh), `titleCheck` (điều kiện tước hiệu), `overK` (hao thu khi đất rộng), chướng khí trong `world()`,
ngưỡng máy tấn công người chơi theo độ khó (`need` trong `aiTurn`: 1,45 / 1,2 / 1,02), `cardEvery`, `foodCap`, `hegemon`.
`data.js`: `FACTIONS` (vàng, lương, danh vọng, `agg`, `mix`, `rg` vùng, `trait`, `culture`, `sea`), `PROVS` (`w`, `r`), `GENS`, `CARDS`, `ITEMS`, `TECHS`, `RANKS`, `GEN_RANKS`, `ROUTES`, `STRAITS`.
`map3d.js`: `VS` (phóng đại độ cao), góc máy quay (`camApply`), `STYLE` (kiểu thành theo văn hóa), tượng lính (`figure`).
`duel.js`: máu, sát thương (`hpMax`, `dmg`), `DUR`, AI (`aiThink`), sân đấu (`build`), võ tướng (`fighter`). `audio.js`: `SONGS` (bài nhạc), `LIST` (bài theo màn).

## Kiểm thử
- `node tools/test/hanso-sim.mjs 40 so 7` – máy tự chơi (không trình duyệt); chế độ: `custom:thuong|nho|vo`, `officer:<gia thế>:<chúa>`, nước bất kỳ (`30 aulac 6`), thêm `--cheat` để thử mật lệnh.
- `node tools/test/hanso.js tools/test/out 390 844` – trình duyệt: sa bàn châu Á, hành quân, đánh thành + đấu tướng tự động, mọi bảng, sáng kiến, mật lệnh, hết 2 tháng,
  3 gia thế, phò tá (2 tháng, quân lệnh), Âu Lạc. Đạt ở 360×640, 390×844, 1280×800.
- Móc kiểm thử: `window.__hanso` (`g`, `S`, `map`, `ui.doMove`, `ui.endTurn`, `duel._run().autoA = true` cho máy tự đấu, `duel._press('ult')`).
- Đóng gói bản xem thử: `CDN=1 bash tools/hanso/artifact.sh <thư mục>` (chép cả `v/`).

## Còn có thể làm (chưa làm)
- Trận đánh dàn quân 3D (nhiều đạo quân trên một bãi), giọng đọc thành ngữ, chơi nhiều người, kịch bản khác (Chiến Quốc, Tam Quốc).
- Bản đồ nhỏ góc màn hình cho máy tính; chú thích sáng kiến bằng tranh minh hoạ.
