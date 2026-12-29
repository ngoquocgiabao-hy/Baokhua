# v11 · Phim tương tác "Bức thư phòng 203" 二零三号房的信 èr líng sān hào fáng de xìn

Bảo 27/12: game đang có đã hay, hãy kết hợp với cốt truyện và cái mới; không ai đọc hết 7 trang giới thiệu; muốn sản phẩm hoàn chỉnh và một cái kết hoành tráng.
Cách làm: bỏ hẳn trang giới thiệu. Người mới mở game là thấy màn tên phim, chạm một cái (để trình duyệt cho phát tiếng) rồi phim chạy ngay trong phố 3D của game.
Bảo 27/12 tối (18:50): ưng ý tưởng phim và cách mỗi tập dẫn vào game; chưa ưng nhân vật 3D (mặt thiếu cảm xúc), giọng đọc (muốn chất bản địa, có diễn cảm), kết cấu truyện. v10 làm lại ba thứ đó. Tập 1 tới 6 xong 28/12. **v11 (29/12): Tập 7 tới 12 dựng xong theo truyện mới, bản nháp, chờ Bảo duyệt mở.**

## Đang chiếu mấy tập: `CHIEU` = 6 (28/12 chiều)
Sáng 28/12 chỉ mở Tập 1. Chiều 28/12 Bảo dặn "nâng cấp tổng bộ hết tất cả đi, sau đó update lên trang chính": **Tập 1 tới 6** đủ theo truyện mới, có giọng. Tập 7 tới 12 hiện "Đang quay" vì lời và giọng còn theo truyện cũ. Mở thêm tập thì sửa `CHIEU` ở **hai chỗ**: đầu `hotel/phim.js` và dòng `const CHIEU` cuối `index.html`, cùng dải tập `.eps` và câu chữ "6 tập" trong mục `#game` của trang chủ. `CHIEU` > 6 thì màn thẻ tự học mới nhắc "6 tập cuối". Hết các tập đang chiếu: nút chính thành "Ca trực hôm nay", Hành trình đi tiếp bằng chương chuyện, màn hết tập mời nghe máy cảnh nói; hết Tập 6 mà chưa có thẻ thì có thêm nút "🎫 Thẻ tự học", ghi rõ thẻ mở ngay ca 7 tới 12, còn Tập 7 xem được khi quay xong.
Thử đủ 12 tập trên máy: đặt `window.BK_CHIEU = 12` trước khi trang chạy (bài kiểm `phim.js`, `noi-phim.js` làm vậy); đúng bản đang đăng: `CHIEU=6 node tools/test/phim.js <ảnh> 390 844 moi` và `node tools/test/phim-chieu.js <ảnh> 390 844` (số tập tự lấy từ `index.html`, soát cả việc câu thoại nào cũng có tệp tiếng).

## Đường dây truyện v10
Trên tàu, cậu Lâm hét một câu bà không hiểu (我一定回来 wǒ yídìng huílái · cháu nhất định quay lại). Bà nhớ âm thanh ấy hơn hai mươi năm và đang quên dần mọi thứ; người chơi phải học kịp để dịch cho bà. Năm bí mật mở ở tập 1: câu trên tàu (đóng tập 9), Hải là ai (con trai bà đi biển không về, tập 10), cô gái là ai (tập 6, 7), tên cô ấy (tập 11), cậu Lâm có về kịp không (tập 12). Vật nối: **áo mưa vàng** của Hải, bà cho cậu Lâm (vai `lamao`), con gái cậu mặc lại; **nốt ruồi** giống nhau của hai cha con. Kết: bão làm tắt đèn 203, cả phố bật đèn dẫn tàu về, bà quên hết nhưng nói đúng 欢迎回家 (huānyíng huí jiā · mừng con về nhà).
**Câu của bà** (`['manh', n]`, bảng `MANH` ở cuối `phim-data.js`): câu trên tàu tách bốn mảnh, bà bắt chước thành "ủa, í-tinh, huấy, lái". Tập 2 nghe ra 来, tập 4 ra 我 (bà: "Ủa? Cháu tên là Ủa à?"), tập 6 ra 回, còn 一定 để tập 9. Màn hết tập hiện bốn ô này để người xem tự đoán.
Tập 2 tới 6 đã theo truyện này: bà quên mình vừa bật đèn (2), chìa khoá để đâu (3), pha trà hai lần (4), gọi cô gái là cậu Lâm (5), không nhớ hôm nay thứ mấy (6). Phòng 203 có móc áo khắc tên HẢI: nay để trống, cảnh hồi tưởng (`aomua: 1`) còn treo áo mưa vàng.
Trước tập 9, câu trên tàu luôn dùng lệnh `kin` (chỉ nghe tiếng, không hiện chữ Hán). Mỗi tập bà quên thêm một thứ; ít lời dẫn; tập dừng đúng chỗ người chơi phải ra tay.

### Tập 7 tới 12 (v11, 29/12)
| Tập | Chuyện | Bà quên gì, bí mật nào mở |
|---|---|---|
| 7 Con gái cậu Lâm 女儿 nǚ'ér | Nốt ruồi giống bố. Sang nhà máy Cẩm Phả, sếp Vương nhận ra bạn cũ, cảnh nói `sep730`. Hồi tưởng: điện thoại đổ chuông, con gái chào đời | vừa nhận ra cô gái xong lại hỏi "cháu ở đâu đến chơi thế?" |
| 8 Món nợ ba ngày 不要钱 bú yào qián | Cô gái trả ba ngày tiền phòng của bố, bà không lấy. Hồi tưởng: bà cho cậu Lâm áo mưa vàng | áo thêu tên HẢI. Hải là ai? |
| 9 Câu bà sợ quên 一定 yídìng | Trên cầu, bạn nghe ra 一定, ghép đủ 我一定回来 (wǒ yídìng huílái · cháu nhất định quay lại), cảnh nói `quaylai` | bạn dịch cho bà nghe, một lúc sau bà quên cả câu. Ông Lâm đang trên tàu sang, bão đổi hướng |
| 10 Đêm bão ấy 照顾 zhàogù | Bà ốm, gọi bạn là Hải | Hải là con trai bà, đi biển không về; đêm cậu Lâm gõ cửa bà tưởng là con |
| 11 Tên của mưa 你叫什么名字？ Nǐ jiào shénme míngzi? | Cô ấy là 小雨 Xiǎoyǔ (mưa nhỏ). Cả phố mất điện, đèn 203 tắt | bà không nhận ra bức thư |
| 12 Mừng con về nhà 欢迎回家 huānyíng huí jiā | Bạn cầm đèn ra cửa, cả phố ra theo, tàu thấy đường vào bến. Bà không nhận ra ông Lâm, nhưng nói tiếp câu trên tàu: "…回来". Cảnh nói `venha`, ca 12, đọc trọn thư, 12 đèn trời | "Cứ để đèn đấy cháu. Nhỡ đâu còn ai chưa về." |

Bước nối cảnh nói giữ nguyên ở tập 7, 9, 12.

## Nhân vật, máy quay, giọng (v10)
- `w-nguoi.js` tạc người (`nguoi(o, cha, q)`, q = 1 kỹ cho phim, 0 nhẹ cho khách trong game và máy yếu), cử chỉ tay theo đích bàn tay (`CU`). `w-mat.js` vẽ mặt bằng shader: nét mặt `KIEU`, khẩu hình `HINH`. `w-cast.js` `DIENVIEN`: từng vai. `chibi()` trong `w-kit.js` tự chuyển sang người mới nên khách, nhân viên trong game cũng đổi theo.
- `w-hauky.js`: xoá phông, sáng loang, tối góc khi chiếu phim. Tự tắt khi máy yếu (`low`) hoặc bật giảm chuyển động.
- Diễn viên trong `vao` tự mở thân về phía máy, mắt nhìn bạn diễn; muốn khác thì `nhin`.
- Giọng: `phim/giong/*.mp3` + `phim-giong.js` do `python3 tools/phim/giong.py --tap n` tạo (Qwen3-TTS, Apache 2.0, chạy trên CPU). Là **giọng máy**, đừng quảng cáo là người thật thu. Câu chưa có tệp thì dùng giọng đọc của điện thoại. Sửa một câu tiếng Trung trong kịch bản thì chạy lại lệnh này. Chữ đơn (很, 大, 雨…) Whisper hay nghe nhầm: chấm lại bằng máy chấm của cảnh nói (`tools/noi/may.js`, từng âm đầu, vần, thanh), dưới 0,5 thì đọc lại nhiều lần rồi lấy bản điểm cao nhất. Không dùng giọng CapCut trong game: giấy phép chỉ cho dùng trong video xuất từ CapCut.
- Giọng Việt (28/12, Bảo: thêm giọng bản địa thân thuộc để diễn giải, dùng hạn chế): chỉ **bà** có giọng Việt, cả thoại (`viet`, vai `ba`, `batre`) lẫn lời kể (`['ke', câu, 'ba']`, ngôi thứ nhất, lời quê vùng biển). Lời dẫn khác và Ā Bǎo chỉ có phụ đề. Có tệp tiếng (máy đọc hoặc người thật thu) thì `python3 tools/phim/giong_viet.py <thư mục 01.wav, 02.wav…> --tap n`; `--in` in danh sách câu. Chưa có tệp thì im, không dùng giọng của điện thoại. Tập 1 có 10 câu, tập 2 tới 6 có 18 câu, tập 7 tới 12 có 32 câu, đọc bằng `tools/noi/viet.py` (VieNeu-TTS v3 Turbo, Apache 2.0, giọng máy), cùng giọng với cảnh nói.

## Khớp với game
12 tập trùng 12 chương Hành trình (`STORY`) và 12 ca trực (`BKCa.CA`): xem xong tập n là xong chương n, được từ của chương vào Sổ ôn, xu và sao như trước.

## Một tập
`buoc` trong `phim-data.js`: `{phim:[lệnh…]}` → `{ca:n}` (ca trực thật, `ca.html?tap=n`) → `{phim}` → `{thu:n}` (soi từng từ, chọn nghĩa, dòng thư sáng lên) → bìa tập sau. Tập 3 có 消消乐, tập 4 có Ngâm chill (`{tro}`), bỏ qua được. Rời giữa chừng thì lần sau vào lại đúng bước (`S.phim.t`, `S.phim.b`). Mở đường dẫn: `hotel/#phim` (danh sách tập và bức thư), `hotel/#tap3`.
Tập 1 tới 6 mở sẵn (chặng 1, 2 như `FREE_PARTS`); tập 7 tới 12 cần thẻ. Tập 6 dừng ở chỗ tấm ảnh giống hệt nhau, tập 7 mới nói cô gái là ai.

## Tệp
- `phim-data.js`: lời thoại, góc máy, bức thư (`THU`), chữ trên đèn trời (`DEN`). Sửa lời, thêm tập ở đây. Chạy `node tools/test/phim-data.js` sau khi sửa; thêm `--in` để in toàn bộ câu cho người soát.
- `phim.js`: giao diện (bong bóng lời, câu chọn, màn thư, hết tập, thẻ khoe 1080×1920), bộ lệnh `L`, đồng hồ riêng.
- `w-phim.js`: diễn viên (`VAI`), máy quay phối cảnh, phòng 203, mưa, sấm, thuyền, đèn trời. Khung hình tự nới, tự dời để người trong `vao` luôn lọt màn hình dọc lẫn ngang (`giuKhung`).
- `world.js`: `World.phimMo()` / `phimDong()` mượn phố của game làm phim trường, đóng phim thì trả lại nguyên trạng. `World._phimBuoc(dt, n, ve)` bước tay từng khung cho công cụ.
- `phim/`: ảnh bìa (`node tools/phim/khung.js bia` dựng lại), phông chữ viết tay `thu.woff2` cắt từ Ma Shan Zheng (giấy phép OFL, `thu-OFL.txt`; thêm chữ mới vào thư thì phải cắt lại phông).

## Lệnh phim
`canh` nơi (`pho`, `phong`, `thuyen`) và giờ, mưa, trạng thái khách sạn · `dat` `di` `doi` `quay` `lam` diễn viên · `may` máy quay [vị trí, nhìn vào, góc mở, {p, l, s: trôi tới đâu trong mấy giây, vao}] · `lia` · `ke` lời dẫn · `viet` nói tiếng Việt · `noi` nói tiếng Trung · `kin` câu nhân vật chưa hiểu · `mat` nét mặt · `cu` cử chỉ · `nhin` nhìn ai · `moMan` màn tên phim · `moThu` chạm chữ đầu tiên · `chon` câu trả lời (câu đầu là đúng, máy tự xáo) kèm câu phản ứng khi sai · `cham` chạm vật · `chu` chữ lớn · `manh` nghe ra thêm một mảnh câu của bà · `anh` tấm ảnh cũ · `den` đèn ô cửa thứ i · `dien` k, giây: điện cả phố từ 0 (tắt) tới 1, `canh` cũng nhận `dien` · `dentay` vai, 1: cầm đèn dầu soi sáng quanh người · `mua` `gio` `set` `tieng` `fx` `ks` `xe` `docThu`.
Máy yếu, không có WebGL: phim vẫn chạy trên ảnh bìa, đủ lời và câu chọn. Giảm chuyển động: máy quay đứng yên.

## Công cụ
- `node tools/phim/khung.js 1,2,3 <thư mục> [rộng cao]`: mỗi góc máy một ảnh.
- `node tools/phim/quay.js <tệp .mp4> <tập>`: quay cả tập đúng như người chơi thấy, có giọng (khoảng 8 phút).
- `node tools/cast/nguoi.js <ảnh> …`: bảng nhân vật, nét mặt.
- `node tools/phim/trailer.js <tệp .mp4>`: trailer dọc 1080×1920; sửa cảnh ở `tools/phim/trailer-canh.js`, xem trước chữ bằng `--anh <thư mục>`.
- Kiểm: `node tools/test/phim-data.js`, `node tools/test/phim.js tools/test/out 390 844`.

## Chưa kiểm được
Chưa chạy trên điện thoại thật. Giọng chỉ được máy nghe soát đúng chữ (Whisper), chưa có người bản xứ nghe; Bảo nghe giúp. Trailer cũ (`trailer.js`) còn hình nhân vật cũ.
