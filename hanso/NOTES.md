# Hán Sở tranh hùng · 楚汉争霸 (Chǔ Hàn zhēngbà) – bản chạy thử

Làm 13/12/2026 theo yêu cầu của Bảo: game chiến lược kiểu bản đồ thiên hạ + nhập vai võ hiệp, chọn gia thế
Thương nhân / Nho gia / Võ tướng, đánh chiếm thành và kết hợp các phe, chơi thử Hạng Vũ thời Hán Sở.
**Phần 2** (cùng ngày, Bảo: "làm luôn phần hai… mở rộng thế giới… thăng quan, nghĩ sáng kiến… mật lệnh… quy mô châu Á… cả Nhật Bản"):
sa bàn châu Á 126 thành / 49 nước, phò tá thăng quan, sáng kiến, tước hiệu, mật lệnh, đấu tướng và nhạc mới.
**Phần 3** (cùng ngày, Bảo: "cải tiến thêm đoạn điều quân điều tướng… quân đội riêng lẻ quá nhiều… phong tướng phong tước cho bất kì ai…
bộ máy nhà nước… bệnh viện, trường học… ban bố quận huyện, đặt tên… đội rèn, kĩ sư cải tiến cầu đường… chế ra súng… bom… nhớ lưu bản vừa chơi"):
điều quân (gộp, tách, bổ sung, giữ thành, quân đoàn theo chủ lực), triều đình Tam công Cửu khanh, chức võ và tước, chiêu hiền, quận huyện,
y quán, học cung, công xưởng, đội rèn – quân giới tới bom/súng, công binh làm đường bắc cầu, ván cũ chơi tiếp được + sao lưu ra mã.
**Phần 4** (14/12, Bảo: "theo tư liệu lịch sử có thật… thiên tai, hạn hán, dịch bệnh… thay được chế độ nhà nước (XHCN, dân chủ, phát xít, hoặc đảng tự soạn)… phân quyền… tướng vừa cầm quân vừa giữ chức… khoa học… súng, máy bay, thuyền, khoáng sản… thời Minh, Tam Quốc, Càn Long… mở rộng map… Việt Nam, Ấn Độ, Nga… toàn vẹn châu lục… người đánh nhau tự nhiên hơn, cảnh chuyển mượt… nhớ cho tôi chơi tiếp tiến trình cũ"):
sa bàn toàn châu Á (bờ biển thật), bốn thời đại, thể chế – đảng – phân quyền – chính sách, thiên tai theo ghi chép thật, khoa học vượt thời đại, tài nguyên – mỏ, đấu tướng và chuyển cảnh mượt hơn.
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

## Phần 3: điều quân, triều đình, quận huyện, đội rèn, công binh
- **Ván cũ:** khoá lưu vẫn là `bk_hanso_v2`; `S.v = 3` (`SAVE_V`). `migrate(S)` trong `game.js` nâng ván v2 lên v3 (thêm `S.gov`, `S.xg`, `S.proj`,
  `S.bridge`, `forge/eng/arm` mỗi nước, `road` mỗi thành, `wnd` mỗi đạo quân) – màn đầu nhận cả v2 và v3, "Chơi tiếp" mở thẳng ván đang chơi.
  Cài đặt ☰ → **Sao lưu ván ra mã** (JSON nén gzip → base64, tiền tố `HANSO-Z:`; máy không có CompressionStream thì `HANSO-J:` không nén)
  và **Khôi phục ván từ mã** (giải mã → `migrate` → ghi đè ván trên máy → tải lại trang). Dùng để giữ ván khi đổi máy/trình duyệt
  hoặc khi bản xem thử đổi địa chỉ.
- **Điều quân 调兵:** chạm một đạo quân → mục Điều quân: gộp từng đạo / gộp tất cả cùng chỗ (`mergeInto`, tướng giỏi nhất cầm quân),
  tách 1/2, 1/3, tách riêng kỵ / bộ / nỏ (`splitArmy`), bổ sung quân thẳng vào đạo (`recruit(p, type, k, f, into)`), để lại quân giữ thành
  (`garrison`, trần `garrisonCap`). Mục **Quân đoàn 军团**: đạo nhỏ theo một chủ lực (`setLead`, `a.lead`) – chủ lực đi đâu các đạo theo kéo tới
  (`gather`), đánh thì cùng vào trận và cùng tiến vào thành. Số đạo theo được (`cmdCap`): Hiệu úy 1, Trung lang tướng 1, Tướng quân 2,
  Đại tướng quân 3, chúa/nhân vật chính 3, +1 khi có Thái úy. Bảng Quân xếp đạo theo nơi đóng, có "Gộp mọi đạo đứng cùng chỗ".
  Thương binh: 35% quân mất trong trận thành thương binh (`a.wnd`), có y quán thì chữa lại được.
- **Triều đình 朝** (nút thứ 3 ở thanh dưới; người phò tá chỉ xem ghi chú): thẻ Bộ máy – 12 chức Tam công Cửu khanh (`OFFICES` trong `data.js`,
  mỗi chức có chú thích sử). Hiệu lực `offK` theo chỉ số đúng việc (Chính/Trí/Thống). Người giữ chức rời quân, ở lại triều.
  Chiêu hiền đãi sĩ 招贤: 3 tháng một lần, giá 150 + 40×số người đã chiêu, tối đa 16, người tài sinh ngẫu nhiên từ `XG_SUR`/`XG_GIV`
  (tên hư cấu, không phải nhân vật lịch sử). Thẻ Chức tước – chức võ (`GEN_RANKS`) và tước (`NOBLE`: Quan nội hầu, Liệt hầu có đất phong,
  Vương từ bậc Bá vương) cho bất kỳ ai. Thẻ Quận huyện – "Ban bố quận huyện" gom thành chưa có quận thành quận (tối đa 6 huyện),
  đổi tên quận, đặt tên thành (`renameProv`, tên mới hiện trên sa bàn qua `map.setNames`), chuyển huyện sang quận khác, cử Quận thủ 郡守.
- **Công trình mới:** Y quán 医馆 (chữa thương binh, tướng hồi nhanh), Học cung 学宫 (+sáng kiến, +dân tâm), Công xưởng 工坊 (cần cho đội rèn và công binh).
- **Đội rèn 铁匠营:** 4 bậc (`FORGE`: Lò rèn → Xưởng binh khí → Xưởng luyện thép → Hỏa khí cục, cần số công xưởng và sáng kiến Luyện sắt, Bách luyện cương, Hỏa dược).
  Quân giới (`ARMORY`) 4 dòng: bộ binh (tới Chấn thiên lôi 震天雷 – bom, công thành ×1,2), cung nỏ (tới Hỏa súng 火铳 – nỏ binh thành súng thủ),
  kỵ binh (tới Trọng giáp kỵ), công thành (Xe phá thành, Thang mây, Hỏa pháo 火炮 – giảm tường địch). Bom, súng là chuyện "vượt thời đại"
  có chú thích năm thật (hỏa tiễn đời Tống, bom chấn thiên lôi ở Biện Kinh năm 1232, hỏa súng đời Nguyên – khoảng 1288–1298).
- **Công binh 工兵:** số đội tối đa = 1 + số công xưởng (≤ 4). Làm đường đất nện 夯土路 / lát đá 石板路 (cần sáng kiến Trì đạo), bắc cầu 桥 qua sông lớn.
  Chặng mà hai đầu đều có đường: 0,7 bước (đường đá 0,5) – `stepCost`, `roadLv`, `reach` (Dijkstra theo chi phí). Có cầu thì vượt sông không bị trừ sức khi đánh.
  Đường và cầu vẽ trên sa bàn (`map.setRoads`).
- Máy cũng mua quân giới (thỉnh thoảng khi dư vàng) và vẫn tự gộp quân như trước.

## Phần 4: toàn châu Á, bốn thời đại, thể chế, thiên tai, khoa học vượt thời đại
- **Sa bàn:** kinh độ 26–170°Đ, vĩ độ −11–75°B (`geo.js`). Bờ biển lấy từ Natural Earth land 50m (phạm vi công cộng, gói npm `world-atlas`), chuyển bằng
  `tools/hanso/coast.cjs` (cách tải dữ liệu ghi ở đầu tệp) thành `tools/hanso/land.json` (chỉ dùng lúc nướng). Chukotka vắt qua kinh tuyến 180° nên kinh độ âm phải cộng 360.
  Sông núi sa mạc hồ của vùng mới thêm ở cuối `geo.js`. Châu Phi, châu Âu ở mép bản đồ tô mờ (`outsideK` trong `bake.js`), không có thành.
  Ảnh: địa hình 4096 px (máy tính) / 2560 px (điện thoại), lưới độ cao 1024. Thành mới nối đuôi `PROVS` (thứ tự 126 thành cũ giữ nguyên để ván cũ vẫn đúng).
- **Ván cũ:** `S.v = 4`, khoá vẫn `bk_hanso_v2`. `migrate()` thêm thành, nước, nhân vật mới (chủ năm 206 TCN) vào ván đang chơi, đặt thể chế mặc định.
  Màn đầu có nút "Mở ván từ mã sao lưu". Đã thử bằng mã sao lưu Bảo gửi 14/12 (Hào kiệt tự lập, tháng thứ 22, 104 thành) – mã không đưa vào repo.
- **Thời đại** (`scen.js`, `scen-*.js`, `story.js`): `S.scen`; Hán Sở dùng dữ liệu gốc; Tam Quốc (200), Nguyên mạt – Minh sơ (1363), Càn Long (1771) nạp khi chọn.
  Mỗi thời đại: phe, tướng, chủ thành (`own`), tên thành theo thời (`names`), quan hệ, sáng kiến có sẵn (`tech`, viết tắt `all0`…`all3`),
  sự kiện cốt truyện dạng khai báo (`events`, hiệu ứng `fx` như `['gold','actor',100]`, xem đầu `story.js`), mỗi sự kiện có `hist` hiện thành mục **Sử thật**.
  Chủ đất ngoài 126 thành cũ ghi theo ô kinh–vĩ độ (`ownBox`), thủ đô/vị trí tướng/tên thành có thể ghi bằng toạ độ (`nearProv` trong `scen.js`).
  Số liệu (14/12, trợ lý soạn, đã kiểm mọi lựa chọn sự kiện): **Tam Quốc** 33 phe, 96 nhân vật, 25 sự kiện (Quan Độ → Xích Bích → Di Lăng → Bắc phạt, Sĩ Nhiếp ở Giao Chỉ);
  **Minh** 33 phe, 78 nhân vật, 25 sự kiện (Bà Dương hồ, Hồng Vũ, Chế Bồng Nga đánh Thăng Long, Đồ Bàn, nhà Hồ, Tĩnh Nạn, Trịnh Hòa);
  **Càn Long** 30 phe, 55 nhân vật, 25 sự kiện (Tây Sơn dựng cờ, Rạch Gầm – Xoài Mút, Quang Trung đại phá quân Thanh, Thổ Nhĩ Hỗ Đặc trở về, Macartney).
  Hán Sở toàn châu Á: 235 thành, 81 nước (32 nước mới: Seleukos/Điều Chi, An Tức, Armenia, Pergamon, Saba, Sa Huỳnh, Phiêu, Sư Tử quốc…), 123 nhân vật.
  Bảng chữ cờ hiệu 256 chữ, dựng lại theo thời đại (`map.setFactions(list, chars)`).
- **Thể chế** (`polity.js`, Triều đình → thẻ Thể chế): 7 thể chế truyền thống + 5 hiện đại (cần 12–16 sáng kiến; Phát xít có cảnh báo và cái giá lớn),
  đảng tự soạn (tên, chữ, 3 điều cương lĩnh `PLANKS`), 3 kiểu phân quyền, 18 chính sách (3 chỗ, thêm chỗ với Tam tỉnh lục bộ / Dân chủ / Lập hiến / Thừa tướng giỏi).
  Hiệu ứng cộng dồn ở `Game.gk(f)`. Đổi thể chế 300 vàng, dân tâm −10, 12 tháng mới đổi tiếp. Tướng giữ chức vẫn cầm quân.
- **Thiên tai** (`history.js` do trợ lý soạn: 78 ghi chép có nguồn, 41 vùng rủi ro; `disaster.js` luật chơi): hạn, lũ, dịch (lây sang thành bên), châu chấu,
  động đất (phá tường), bão, rét hại, nạn đói. Cứu tế 6 cách (`ACTS`), máy tự cứu tế. Giảm nhẹ: chính sách Thường bình / Y tế, sáng kiến Thường bình thương, Chủng đậu, Vắc-xin, y quán.
- **Khoa học vượt thời đại** (`data-modern.js`): 17 sáng kiến thời Cận đại – Hiện đại (đại bác, súng hỏa mai, bảo thuyền, chủng đậu, than, vận hà, ngô khoai,
  máy hơi nước, đường sắt 0,3 bước/chặng, tàu hơi nước, điện báo, máy bay +1 bước, súng máy, phân bón, dầu mỏ, xe tăng, vắc-xin), đội rèn bậc 5–6,
  quân giới mới + dòng Không quân. Tài nguyên 17 loại (`RESOURCES`, `PROVS[i].res`), công trình Khai mỏ / Bến cảng (thành ven biển, `WD.coast`) / Nhà máy.
  Mật lệnh `bao3` giờ mở cả sáng kiến hiện đại.
- **Đồ hoạ:** đấu tướng dùng khớp lò xo có giảm chấn (tay vung quá đà rồi về), chiêu có lấy đà – ra đòn – giữ thế – thu thế, đứng thở và dồn trọng tâm,
  trúng đòn giật đầu ngẫu nhiên; vào trận có vòng tròn mở dần, về bản đồ có lóe sáng; hộp thoại/bảng trượt vào; kéo bản đồ có quán tính, con lăn thu phóng êm,
  bay máy quay theo quãng đường; nhãn tên tự tránh chồng nhau khi nhìn xa. Thêm 5 kiểu thành: Ba Tư, Ả Rập, Đông Nam Á, rừng phương Bắc, châu Âu.

## Phần 5: tỉnh/bang theo thể chế, xây hàng loạt, thống kê, biên niên sử từng tháng
- **Hành chính ba cấp theo thể chế** (`ADMIN`, `ADMIN_ERA`, `admOf` trong `polity.js`): cấp lớn (Tỉnh / Bang / Châu / Đạo / Hành tỉnh / Phong quốc / Bộ / Trấn)
  > cấp vừa (Quận / Huyện / Hạt / Phủ) > thành. Mỗi cấp lớn có **hai ghế đứng đầu** đổi tên theo thể chế: XHCN Bí thư tỉnh ủy 省委书记 + Chủ tịch tỉnh 省长;
  Dân chủ Thống đốc bang 州长 + Chủ tịch nghị viện bang; Lập hiến Tri sự + Nghị trưởng; Quận huyện thời Hán Thứ sử 刺史 + Đô úy;
  thời Minh Bố chính sứ 布政使 + Đô chỉ huy sứ; thời Thanh Tổng đốc 总督 + Tuần phủ 巡抚… Đổi thể chế thì tên cấp và chức đổi theo, người giữ ghế giữ nguyên.
  Tướng giữ ghế vẫn cầm quân. Hiệu lực tỉnh `tinhK(p)` (năng lực người giữ ghế × hệ số thể chế `k` × chính sách) cộng thu, lòng dân, bớt nổi loạn, thêm quân chiêu được.
- Triều đình › **Hành chính**: ban bố cả nước (tự gom quận kề nhau thành tỉnh ≤ 4 quận / 18 thành, đặt tên theo thành lớn nhất), đổi tên, lập tỉnh/quận mới
  (nút Chuyển → "lập mới"), chuyển quận giữa tỉnh, cử/bãi hai ghế, cử quận thủ, xây cả tỉnh hoặc cả quận.
- **Xây hàng loạt** (`BULK`, `bulkInfo`/`bulkBuild`): chợ, ruộng, trại lính, tường, y quán, học cung, công xưởng, mỏ, cảng, nhà máy cho cả nước / một tỉnh / một quận,
  chỉ xây ở thành còn thiếu và xây được; tỉnh có người đứng đầu được bớt tới 15% giá. **Làm đường cả vùng**: `queueRoads` xếp hàng chờ `S.queue`, công binh rảnh tự nhận việc (`queueTick`).
- Triều đình › **Thống kê** (`statsOf`): vàng, lương, lòng dân (thấp nhất), quân giữ, đường, bất ổn, thiên tai, tài nguyên; tỉnh **yếu nhất xếp trước** kèm chip "thiếu chợ / thiếu y quán…"
  và nút xây bù ngay; **bản đồ nhiệt** (phát triển, lòng dân, đường, thu) tô đỏ → xanh thành của mình (`setHeat` trong `map3d.js`).
- **Biên niên sử từng tháng** (`chron.js` + `chron-<thời đại>.js`): mỗi mục `{ y, m, k, vi, text, zh, py, mean, at, src, die, approx }`; hết tháng hiện "📜 Tháng này năm xưa"
  ở thẻ tháng (chữ nổi trên sa bàn ở nơi xảy ra), Sử ký › **Biên niên** xem lại theo năm. Mục có `die`: nhân vật mất đúng tháng ghi trong sử
  (tắt được ở Cài đặt "Nhân vật mất theo sử"; không áp cho nhân vật người chơi và chúa của người chơi; chúa nước máy mất thì tướng giỏi nhất lên thay).
- Ván lưu `S.v = 5`: `migrate()` thêm `S.gov.tinh`, `S.queue`, `S.opt.histDeath`; ván phần 2–4 (cả ván của Bảo) mở tiếp được.
- Đỡ lag: sa bàn đứng yên chỉ vẽ lại ~6–9 khung/giây (trước ~22), lưới địa hình nhẹ hơn trên điện thoại, nhãn thành chỉ đổi kiểu khi màu/trạng thái đổi,
  bộ định dạng số tạo một lần. Kiểm: `node tools/test/hanso-p5.mjs [ván cũ.json…]`, `node tools/test/hanso-monkey.js tools/test/out 120 1` (bấm loạn 4 thời đại, đạt khi không lỗi console).

## Phần 6: châu Âu – Bắc Phi, bộ máy tự vận hành, khoa cử, kiêm nhiệm, bang giao, tự chạy
- **Sa bàn Á – Âu**: kinh độ −12 → 170°Đ (`geo.js`), bờ biển Natural Earth cắt lại (`tools/hanso/coast.cjs`, BOX −13…171), sông núi châu Âu – Bắc Phi
  (Alps, Pyrénées, Karpaty, Atlas, Danube, Rhine, Dnepr, Volga thật, Nile…), sương chỉ còn phủ châu Phi hạ Sahara (`outsideK` trong `tools/hanso/bake.js`).
  **Mã vùng 9 bit** (tối đa 510 thành): ảnh `ids-*.png` R = 8 bit thấp mã vùng, G = 8 bit thấp mã vùng bên kia ranh, B = bit 9 mã vùng (128) + bit 9 mã bên kia (64)
  + khoảng cách tới ranh 6 bit (¼ ô); `WATER = 510`, `WILD = 511`; `map3d.js` giải mã trong shader (`idOf`, `nbOf`), bảng chủ thành/cờ 512 ô.
- **139 thành châu Âu – Bắc Phi** nối đuôi (`data-eu.js`: `PROVS_EU`, `FACTIONS_EU`, `GENS_EU`, `TRAITS_EU` legio/numidia/hiepsi/cungdai/janissary/tercio/linhbo/cossack/viking,
  `ROUTES_EU`, `STRAITS_EU`, `RES_EU`, `PATCH_EU` (Ai Cập dời đô Alexandria), quan hệ đầu ván `REG_EU/WAR_EU/ALLY_EU/REL_EU` qua `HANSO_DIPLO`).
  Các thời đại khác khai báo nước, tướng, chủ thành, tên thành châu Âu trong `scen-*.js`. Thiên tai châu Âu: `dis-eu-<thời đại>.js` nối vào `history.js`.
  Kiến trúc thành theo chủ thành đầu mỗi thời đại (`map.setCultures`); 6 kiểu mới: celt, norse, castle, rus, baroque, egypt.
- **Kiêm nhiệm 兼任** (`bomay.js`): một người giữ tối đa 1–4 chức (`maxPosts`: Chính ≥ 60, ≥ 78, Trí ≥ 85), hiệu lực mỗi chức × `jianK` (2 chức .82, 3 chức .69, 4 chức .6).
  Bổ nhiệm không còn tự bãi chức cũ; quá số chức thì báo lỗi.
- **Ban lãnh đạo đảng** (`PARTY` trong `polity.js`, thể chế xhcn, dangta, phatxit, danchu, laphien): 3 ghế Tổ chức (bộ máy cử người giỏi hơn, thi ra nhiều người),
  Tuyên giáo (dân tâm), Kiểm tra (bớt hao đất rộng). Thể chế hiện đại gọi Tam công Cửu khanh theo tên bộ ngành (`OFFICE_MODERN`: Thủ tướng, Bộ trưởng Quốc phòng…).
- **Kỳ thi** (`EXAMS`, `examOf`): Sát cử hiếu liêm (Hán), Cửu phẩm trung chính (Tam Quốc), Khoa cử văn + võ (Minh, Thanh), Tuyển chọn nhân tài (văn hóa ngoài chữ Hán),
  Thi tuyển công chức (thể chế hiện đại). Mỗi năm một kỳ, 1–5 người, học cung + Thái thường + Ban Tổ chức càng mạnh càng giỏi, có khi gặp kỳ tài. Tên người tài theo
  văn hóa (`names.js`). Số người tài tối đa `staffCap` = 16 + số thành / 3.
- **Ủy quyền 委任** (`uq`, `autoGov` chạy trong `endTurn`): Thừa tướng / Thủ tướng (hoặc Trưởng ban Tổ chức) tự ban bố tỉnh – quận cho đất mới, tự cử người vào ghế tỉnh, quận
  còn trống (chức vua tự cử không đụng), tự mở kỳ thi khi thiếu quan, tự xây công trình còn thiếu ở thành yếu trước theo ngân sách (% thu + một phần tiền dư, giữ lại
  `reserve`), tự xếp việc làm đường, tự cứu tế (`autoRelief`). Sức bộ máy `uyK`. Báo cáo `S.gov.rep` {done, ask, warn}; lời xin bị "Để sau" thì 6 tháng mới tâu lại.
- **Buổi chầu / buổi họp hằng tháng** (`MEETING`: Buổi chầu 上朝, Họp Bộ Chính trị, Họp Nội các, Viện Nguyên lão, Kurultai…) hiện lúc hết tháng (cùng lúc lưu ván):
  ngân khố, tin trong tháng, việc đã làm, việc xin quyết (Chuẩn / Để sau), điều đáng lo, tháng này năm xưa. Tuỳ chọn `S.opt.trieu`: mỗi tháng / khi có việc / tắt.
- **Bang giao 邦交** (`bangGiao`, `known`, `facStats`): đặt bang giao (60 vàng), đồng minh, chư hầu, thương lộ thì xem được thu nhập, kho, sáng kiến, phát triển nước đó;
  bảng **So sánh các nước** ở đầu thẻ Bang giao.
- **Tự chạy** (nút ▶ cạnh Hết tháng, `autoSet`): đếm ngày 1–30 rồi tự hết tháng; sự kiện, sứ giả, giao chiến, bắt tướng do bộ máy tự quyết; dừng khi mất thành,
  bị tuyên chiến, mở bảng hay hộp thoại. Tốc độ trong Cài đặt (9 / 4,5 / 2 giây mỗi tháng, `bk_hanso_auto`).
- Ván lưu `S.v = 6`: `migrate()` thêm 139 thành, nước, nhân vật châu Âu vào ván cũ (cả ván của Bảo), `S.gov.dang`, `S.opt.trieu`, `F.bg`.
- Kiểm: `node tools/test/hanso-p6.mjs [ván cũ.json…]`; máy tự chơi chơi nước châu Âu: `node tools/test/hanso-sim.mjs 25 lama 5`.

## Nướng sa bàn (khi sửa `geo.js` hoặc vị trí/trọng số thành trong `data.js`)
```bash
node tools/hanso/bake-run.js [--debug <thư mục>]     # ~8 giây; --debug thêm ảnh tô màu từng vùng có tên thành
```
Ra `hanso/v/*` và `hanso/world-data.js`, in số liệu soát: vùng quá nhỏ, vùng không kề ai, vùng không tới được (tính cả `ROUTES` đèo/đường sa mạc và `STRAITS` eo biển).
Trọng số chia vùng mỗi thành: `w` (lớn thì vùng rộng), `r` (bán kính tối đa, vượt ra là đất hoang); núi cao hơn `HIGH_WILD` là đất hoang không qua được.

## Thông số hay chỉnh
`game.js`: `COST`, `FOODC`, `UPG`/`UPF`, `BASE`/`CTR`, `BUILD`, `TERR`, `BLOCK`, `START_TECH` (sáng kiến có sẵn), `ERA_NEED`, `OFFICER_LORDS`,
`skRate` (điểm sáng kiến), `offCap` (quân theo quân hàm), `cmdCap` (số đạo theo chủ lực), `garrisonCap`, `offK` (hiệu lực chức quan), `hireCost`, `govK`,
`forgeCost`, `armCost`, `engMax`, `engCost`, `workInfo` (giá, thời gian đường/cầu), `stepCost` (bước đi theo đường), `newOrder` (quân lệnh), `titleCheck` (điều kiện tước hiệu), `overK` (hao thu khi đất rộng), chướng khí trong `world()`,
ngưỡng máy tấn công người chơi theo độ khó (`need` trong `aiTurn`: 1,45 / 1,2 / 1,02), `cardEvery`, `foodCap`, `hegemon`.
`data.js`: `FACTIONS` (vàng, lương, danh vọng, `agg`, `mix`, `rg` vùng, `trait`, `culture`, `sea`), `PROVS` (`w`, `r`), `GENS`, `CARDS`, `ITEMS`, `TECHS`, `RANKS`, `GEN_RANKS` (có `cmd`), `ROUTES`, `STRAITS`,
`OFFICES` (Tam công Cửu khanh), `NOBLE` (tước), `GOV_TITLE`, `FORGE`, `ARMORY`, `WORKS`, `XG_SUR`/`XG_GIV` (tên người tài chiêu hiền).
`map3d.js`: `VS` (phóng đại độ cao), góc máy quay (`camApply`), `STYLE` (kiểu thành theo văn hóa), tượng lính (`figure`).
`duel.js`: máu, sát thương (`hpMax`, `dmg`), `DUR`, AI (`aiThink`), sân đấu (`build`), võ tướng (`fighter`). `audio.js`: `SONGS` (bài nhạc), `LIST` (bài theo màn).

## Kiểm thử
- `node tools/test/hanso-sim.mjs 40 so 7` – máy tự chơi (không trình duyệt); chế độ: `custom:thuong|nho|vo`, `officer:<gia thế>:<chúa>`, nước bất kỳ (`30 aulac 6`), thêm `--cheat` để thử mật lệnh.
- `node tools/test/hanso.js tools/test/out 390 844` – trình duyệt: sa bàn châu Á, hành quân, đánh thành + đấu tướng tự động, mọi bảng, sáng kiến, mật lệnh, hết 2 tháng,
  3 gia thế, phò tá (2 tháng, quân lệnh), Âu Lạc. Đạt ở 360×640, 390×844, 1280×800.
- Phần 4: `node tools/test/hanso-p4.mjs tools/test/out/hanso-old-so.json` – ván cũ lên v4, bốn thời đại máy tự chơi, thể chế, khoa học, tài nguyên, thiên tai, cứu tế.
- Phần 3: `node tools/test/hanso-oldsave.mjs tools/test/out` dựng ván lưu của bản phần 2 (lấy mã từ commit `b8d4618` bằng `git archive`),
  rồi `node tools/test/hanso-p3.mjs tools/test/out/hanso-old-so.json tools/test/out/hanso-old-off.json` – mở ván cũ chơi tiếp 4 tháng, rồi
  thử tách/gộp/quân đoàn/giữ thành, bổ nhiệm, ban bố quận huyện, đặt tên, chiêu hiền, phong tước, đội rèn tới bom và súng, công binh, y quán.
  `hanso.js` (trình duyệt) có thêm: "Chơi tiếp" ván cũ, nút tách/gộp, quân đoàn, bảng Triều đình, sao lưu ra mã rồi khôi phục.
- Móc kiểm thử: `window.__hanso` (`g`, `S`, `map`, `ui.doMove`, `ui.endTurn`, `duel._run().autoA = true` cho máy tự đấu, `duel._press('ult')`).
- Đóng gói bản xem thử: `CDN=1 bash tools/hanso/artifact.sh <thư mục>` (chép cả `v/`).

## Còn có thể làm (chưa làm)
- Trận đánh dàn quân 3D (nhiều đạo quân trên một bãi), giọng đọc thành ngữ, chơi nhiều người, kịch bản khác (Chiến Quốc, Tam Quốc).
- Bản đồ nhỏ góc màn hình cho máy tính; chú thích sáng kiến bằng tranh minh hoạ.
- Máy (AI) chưa tự lập quân đoàn, chưa làm đường; triều đình của máy chưa có người giữ chức.
