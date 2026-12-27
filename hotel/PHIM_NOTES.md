# v9 · Phim tương tác "Bức thư phòng 203" 二零三号房的信 èr líng sān hào fáng de xìn

Bảo 27/12: game đang có đã hay, hãy kết hợp với cốt truyện và cái mới; không ai đọc hết 7 trang giới thiệu; muốn sản phẩm hoàn chỉnh và một cái kết hoành tráng.
Cách làm: bỏ hẳn trang giới thiệu. Người mới mở game là thấy bức thư, chạm một chữ, rồi phim chạy ngay trong phố 3D của game.

## Truyện (hư cấu)
Hơn hai mươi năm trước, một đêm bão, anh Lâm (小林 Xiǎo Lín) ở phòng 203 nhà nghỉ của bà ba ngày rồi đi, để lại bức thư tiếng Trung không ai trong nhà đọc được. Đêm mưa nào bà cũng bật đèn phòng ấy. Nay người chơi (Ā Bǎo) giữ chìa khoá và bức thư. Cô gái áo mưa vàng tới thuê đúng phòng 203: cô là 小雨 Xiǎoyǔ, đứa con sinh ra trong ba ngày đó. Tập 12 ông Lâm quay lại; cả nhà thả 12 đèn trời khi người chơi đọc to bức thư.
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
`canh` nơi (`pho`, `phong`, `thuyen`) và giờ, mưa, trạng thái khách sạn · `dat` `di` `doi` `quay` `lam` diễn viên · `may` máy quay [vị trí, nhìn vào, góc mở, {p, l, s: trôi tới đâu trong mấy giây, vao}] · `lia` · `ke` lời dẫn · `viet` nói tiếng Việt · `noi` nói tiếng Trung · `chon` câu trả lời (câu đầu là đúng, máy tự xáo) kèm câu phản ứng khi sai · `cham` chạm vật · `chu` chữ lớn · `anh` tấm ảnh cũ · `den` đèn ô cửa thứ i · `mua` `gio` `set` `tieng` `fx` `ks` `xe` `docThu`.
Máy yếu, không có WebGL: phim vẫn chạy trên ảnh bìa, đủ lời và câu chọn. Giảm chuyển động: máy quay đứng yên.

## Công cụ
- `node tools/phim/khung.js 1,2,3 <thư mục> [rộng cao]`: mỗi góc máy một ảnh.
- `node tools/phim/trailer.js <tệp .mp4>`: trailer dọc 1080×1920; sửa cảnh ở `tools/phim/trailer-canh.js`, xem trước chữ bằng `--anh <thư mục>`.
- Kiểm: `node tools/test/phim-data.js`, `node tools/test/phim.js tools/test/out 390 844`.

## Chưa kiểm được
Chưa chạy trên điện thoại thật và chưa nghe giọng tiếng Trung thật (máy thử không có giọng đọc).
