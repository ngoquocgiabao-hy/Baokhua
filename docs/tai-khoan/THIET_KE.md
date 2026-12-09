# Tài khoản baokhua.com + Bảng đua top (09/12/2026)

Bản thiết kế và hợp đồng API cho tính năng đăng nhập, phân vai và đua top. Máy chủ: `tools/lop-server/src/tk.js`. Thư viện dùng chung trên trình duyệt: `acc.js` (gốc repo). Kiểm máy chủ: `node tools/lop-server/test-tk.mjs` khi `wrangler dev` chạy.

## 1. Định danh: @biệt danh + PIN 6 số

| Chọn | Lý do |
|---|---|
| **@biệt danh** kiểu TikTok (3–20 ký tự `a-z 0-9 . _`) | Người học quen TikTok, dễ nhớ, dễ khoe trên bảng. Hiến chương V8: "Học viên chỉ ghi biệt danh". |
| **PIN 6 số** | Gõ nhanh trên điện thoại, không cần email hay SMS (SMS tốn tiền, email gom dữ liệu cá nhân). |
| **Mã khôi phục** `XXXX-XXXX-XXXX` hiện 1 lần lúc đăng ký | Quên PIN vẫn lấy lại được mà không cần email/SĐT. Máy chủ chỉ giữ dấu băm. |
| **Không** email, SĐT, họ tên thật, ảnh | Giảm dữ liệu cá nhân phải bảo vệ (NĐ 13/2023, Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15). Ảnh đại diện là 12 con giáp có chữ Hán. |
| Từ 16 tuổi (tự xác nhận) | Lớp dưới 16 tuổi chờ luật sư (Hiến chương V8). |

Bảo vệ: PIN băm PBKDF2-SHA256 + muối + `PIN_PEPPER` (bí mật máy chủ); sai 5 lần khoá 15 phút; giới hạn số lần đăng ký/đăng nhập/khôi phục theo IP (chỉ lưu dấu băm IP). Chặn PIN dễ đoán (123456, 000000…), chặn biệt danh giả Bảo/quản trị, chặn số điện thoại, link mạng xã hội trong tên. Người dùng tự xoá tài khoản (cần PIN) – xoá luôn sổ XP và nhóm.

## 2. Ba vai

| Vai | Chữ Hán | Vào thế nào | Làm được gì |
|---|---|---|---|
| Học viên `hv` | 学员 xuéyuán | Tự đăng ký, dùng ngay | Đua top tuần, vào lớp/nhóm bằng mã 6 ký tự |
| Giáo viên `gv` | 老师 lǎoshī | Mã mời `GV…` của Bảo → dùng ngay; không có mã → **chờ duyệt** | Tạo lớp (mã 6 ký tự), bảng đua top riêng của lớp; mở phòng Lớp đua top thành **phòng chính thức** (học viên nhận đủ XP) |
| Doanh nghiệp `dn` | 企业 qǐyè | Như giáo viên (mã `DN…`), ghi tên doanh nghiệp/nhóm đào tạo | Tạo nhóm nhân viên, bảng đua top nội bộ, đua giữa các nhóm |

Bảo duyệt/khoá tài khoản và tạo mã mời ở `lop/#kho` (khoá `ADMIN_KEY`). Dòng C "Giáo viên" (đi tìm giáo viên) vẫn đóng băng tới sau Tết: vai giáo viên chỉ mở sẵn cửa, không chạy tiếp cận.

## 3. XP (chỉ để xếp hạng – không đổi ra tiền, quà – NĐ 147/2024 Đ57)

| Nguồn | XP | Trần |
|---|---|---|
| Tạo tài khoản | +20 | 1 lần |
| Điểm danh (mở web khi đã đăng nhập) | +10/ngày, ngày thứ 7, 14, 21… liền +30 | 1 lần/ngày |
| Trận Lớp đua top (máy chủ phòng tự cộng khi giáo viên công bố kết quả) | 5 + 10 × câu đúng + bục 30/20/10 (trận ≥ 3 người) | 250/trận, 600/ngày; phòng không phải giáo viên/doanh nghiệp đã duyệt mở: ½ |
| Tự học trên máy: game Khách sạn (`bk_hotel_v3.correct`), 消消乐 (`bk_xiao_v1.plays`) | 2/câu đúng, 10/ván | 150/ngày |

Chống gian lận: XP trận do Durable Object của phòng cộng (học viên không tự báo); mỗi tài khoản 1 lần/trận (`xp_log` khoá `(tk_id, ref)`); số câu đúng bị chặn ở số câu của trận. Tự học là số máy tự báo nên trần thấp. Game Khách sạn **không sửa** (đóng băng V8) – `acc.js` chỉ đọc tiến độ đã lưu.

Danh hiệu theo tổng XP: 新手 xīnshǒu Người mới (0) · 学徒 xuétú Học việc (200) · 能手 néngshǒu Tay nghề (800) · 高手 gāoshǒu Cao thủ (2000) · 大师 dàshī Bậc thầy (5000) · 王者 wángzhě Vương giả (12000).

Bảng tuần làm mới **thứ Hai 00:00 giờ Việt Nam**. Không đếm ngược kiểu khuyến mãi.

## 4. API (máy chủ `https://baokhua-lop.lop-server.workers.dev`)

Xác thực: `Authorization: Bearer tk_<16 hex>.<48 hex>`. Lỗi: `{loi: "…"}` + mã HTTP.

| Đường dẫn | Vào | Ra |
|---|---|---|
| `GET /api/suc-khoe` | – | `{ok, luc, tk: 1}` (`tk` có nghĩa máy chủ đã có tài khoản) |
| `GET /api/tk/ten/:handle` | – | `{con_trong, ly_do}` |
| `POST /api/tk` | `{handle, ten, pin, vai, avatar, du_16: true, dong_y: true, ma_moi?, ten_dn?}` | 201 `{tk, token, ma_khoi_phuc, dieu_khoan}` |
| `POST /api/tk/dang-nhap` | `{handle, pin}` | `{tk, token}` · 401 sai · 423 đang khoá |
| `POST /api/tk/khoi-phuc` | `{handle, ma_khoi_phuc, pin_moi}` | `{tk, token, ma_khoi_phuc}` (mã mới; mọi phiên cũ hết) |
| `GET /api/tk/toi` 🔒 | – | `{tk, hang: {hang, xp, can, tren}, nhom: [{ma, ten, loai, la_chu, so_nguoi}]}` |
| `PUT /api/tk/toi` 🔒 | `{ten?, avatar?}` | `{tk}` |
| `DELETE /api/tk/toi` 🔒 | `{pin}` | `{ok}` |
| `POST /api/tk/dang-xuat` 🔒 | – | `{ok}` |
| `POST /api/tk/diem-danh` 🔒 | – | `{xp, chuoi, thuong_chuoi, tk}` |
| `POST /api/tk/tu-hoc` 🔒 | `{hotel: số câu đúng mới, xiao: số ván mới}` | `{xp, tk}` |
| `POST /api/nhom` 🔒 gv/dn đã duyệt | `{ten}` | 201 `{nhom: {ma, ten, loai}}` |
| `POST /api/nhom/vao` 🔒 | `{ma}` | `{nhom}` |
| `POST /api/nhom/roi` 🔒 | `{ma}` | `{ok, da_xoa_nhom}` (chủ rời = xoá nhóm) |
| `GET /api/top?pham_vi=tuan\|tat_ca\|nhom\|cac_nhom&nhom=MA` (🔒 tuỳ chọn, bắt buộc với `nhom`) | – | xem dưới |
| `GET /api/quan-tri/tk?trang_thai=cho` 🔑 | – | `{ds, dem, ma_moi}` |
| `POST /api/quan-tri/tk/:id` 🔑 | `{trang_thai: ok\|tu_choi\|khoa}` | `{ok}` |
| `POST /api/quan-tri/ma-moi` 🔑 | `{vai: gv\|dn, so: 1–20}` | `{ma: [...]}` |

`tk` (hồ sơ của tôi): `{id, handle, ten, vai, trang_thai, ten_dn, avatar, xp_tong, xp_tuan, tuan, chuoi, diem_danh_hom_nay, tao_luc}`.

`/api/top` trả: `{pham_vi, tuan, ngay, lam_moi (ms), xp_luat, tong_nguoi, ds: [{hang, handle, ten, avatar, vai, xp, chuoi, xp_tong?}], race?: {ngay: [7 ngày], ds: [{handle, ten, avatar, theo_ngay: [7 số]}]}, tuan_truoc?: {tuan, ds}, nhom?: {ma, ten, loai, la_chu}, gan_day: [{handle, ten, avatar, xp, nguon, luc}], toi?: {handle, ten, avatar, hang, xp, can, tren, xp_tong, chuoi}}`. Bảng `cac_nhom`: `ds: [{hang, ten, loai, so_nguoi, xp}]` (không lộ mã nhóm). Bảng công khai chỉ có học viên đã duyệt; không có mã tài khoản.

## 5. Lớp đua top (phòng chơi)

- Học viên đã đăng nhập: `hello` gửi thêm `tk: <token>` → phòng trả `{t:'tk_ok', handle}` hoặc `{t:'tk_sai'}`; tin `join` tới giáo viên có thêm `th: '<handle>'`.
- Giáo viên/doanh nghiệp đã duyệt: sau khi mở phòng gửi `{t:'tk', tk: <token>}` → phòng trả `{t:'tk_ok', chinh_thuc: true|false, handle}` (tin này không tới học viên).
- Giáo viên công bố kết quả `het` (gửi cả lớp) → phòng cộng XP và gửi riêng từng học viên đã đăng nhập `{t:'xp', xp, xp_tuan, hang_tuan, chinh_thuc}` (sau tin `het`). Gửi lại `het` cùng trận không cộng thêm; trận mới (câu 0 sau khi đã có kết quả) được cộng.

## 6. Trên trình duyệt (`acc.js` → `window.BKAcc`)

`me()`, `token()`, `avail()` (máy chủ đã có tài khoản chưa), `on(fn)`, `signup(d)`, `login(handle, pin)`, `recover(handle, kp, pin)`, `logout()`, `refresh()`, `update({ten, avatar})`, `remove(pin)`, `checkin()`, `syncStudy()`, `auto()` (gọi khi mở trang), `top({pham_vi, nhom})`, `checkHandle(h)`, `groupCreate(ten)`, `groupJoin(ma)`, `groupLeave(ma)`. Hằng: `VAI`, `CON_GIAP` (12 con giáp: emoji, chữ Hán, pinyin, nghĩa), `CAP` + `cap(xp)`, `NGUON`. Sự kiện `bk-acc` trên `window`: `{type: 'doi', tk}` khi đăng nhập/xuất, `{type: 'xp', xp, ly_do}` khi vừa được cộng.

Kiểm thử trên máy: `window.BK_ACC_API = 'http://127.0.0.1:8787'` (chỉ nhận địa chỉ 127.0.0.1/localhost) trước khi tải `acc.js`, chạy `wrangler dev` ở `tools/lop-server`.

## 7. Đưa lên (Bảo làm, theo thứ tự)

1. `cd tools/lop-server && npx wrangler@4.168.0 d1 execute baokhua-lop --remote --file schema.sql` (thêm bảng mới, bảng cũ giữ nguyên).
2. `npx wrangler@4.168.0 secret put PIN_PEPPER` → dán 1 chuỗi ngẫu nhiên dài ≥ 32 ký tự, cất riêng. **Đặt 1 lần, không đổi** (đổi là mọi PIN cũ hết dùng).
3. `node ../../tools/test/js-syntax.mjs && npx wrangler@4.168.0 deploy`.
4. Gõ "duyệt đăng" cho trang web (trang chủ, `tai-khoan/`, `top/`, `lop/`). Trước bước 3, trang vẫn chạy: thấy máy chủ chưa có tài khoản thì báo "đang cập nhật", không lỗi.

## 8. Việc chưa làm

- Điều khoản sử dụng là bản nháp (chờ luật sư cùng điều khoản giáo viên).
- Đua giữa các doanh nghiệp mới là bảng xếp hạng nhóm theo tổng XP tuần.
- Chưa có thông báo đẩy khi bị vượt hạng.
- Dữ liệu tài khoản nằm trên Cloudflare D1 (có thể đặt ngoài Việt Nam): hỏi luật sư về chuyển dữ liệu ra nước ngoài, dù chỉ có biệt danh.
