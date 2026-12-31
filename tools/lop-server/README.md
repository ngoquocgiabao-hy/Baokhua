# Máy chủ Ā Bǎo 抢答 (qiǎngdá – thi giành trả lời) trên Cloudflare, gói 0đ

Thư mục này chứa máy chủ cho `lop/index.html`:
- **Phòng chơi**: mỗi mã PIN là một Durable Object giữ WebSocket của cả lớp. Học sinh vào từ điện thoại của mình, quét QR hoặc nhập PIN.
- **Kho giáo trình** (D1): giáo trình của thầy cô **đã bấm đồng ý**, thống kê câu đúng/sai. Máy chủ **không lưu tên học sinh**.
- **Đơn hàng + kho mã thẻ** (D1, từ 27/11): người mua chọn gói ở `membership.html` → máy chủ tạo mã đơn `BKxxxxxx` → chuyển khoản đúng nội dung → tiền vào (SePay báo tự động, hoặc Bảo bấm "Đã nhận tiền") → mã thẻ hiện ngay trên trang. Mục F.
- Trang web phục vụ cùng tên miền với máy chủ (`assets` = thư mục `lop/`).

**Đang chạy (27/11/2026):** https://baokhua-lop.lop-server.workers.dev (tài khoản Cloudflare của Bảo, gói Workers Free). D1 `baokhua-lop` đã tạo bảng và nạp kho mã. **Chưa đặt** `ADMIN_KEY` và `SEPAY_API_KEY` (Bảo tự đặt, bước B5 và F2). Tên phụ `lop-server` đổi được trong Cloudflare → Workers → tên miền phụ; đổi thì sửa `SERVER_CF` ở `lop/index.html` **và** `membership.html` rồi deploy lại.

Mọi thứ nằm trong gói **Workers Free**, không cần thẻ:
| Dịch vụ | Mức 0đ (theo trang giá Cloudflare, kiểm 25/11/2026) |
|---|---|
| Durable Objects (SQLite) | 100.000 request/ngày, 13.000 GB-giây/ngày. Tin WebSocket gửi ra không tính; tin gửi vào tính 20 tin = 1 request. |
| D1 | 5 triệu dòng đọc/ngày, 100.000 dòng ghi/ngày, 500 MB/cơ sở dữ liệu, 5 GB/tài khoản |
| Workers | gói Free, tên miền `*.workers.dev` |

Ước tính: một buổi 30 học sinh × 10 câu tốn khoảng 50 request và tối đa khoảng 75 GB-giây, nên gói 0đ đủ cho khoảng 170 buổi mỗi ngày (chưa đo thật). Vượt mức thì Cloudflare chặn yêu cầu trong ngày, **không tự trừ tiền**.

Nguồn: https://developers.cloudflare.com/durable-objects/platform/pricing/ · https://developers.cloudflare.com/d1/platform/pricing/ · https://developers.cloudflare.com/d1/platform/limits/

## A. Thử ngay trên máy, chưa cần tài khoản (cả lớp dùng chung Wi-Fi)
```bash
cd tools/lop-server
npx wrangler@4.168.0 d1 execute baokhua-lop --local --file schema.sql
npx wrangler@4.168.0 dev --local --ip 0.0.0.0 --port 8787
```
Máy giáo viên mở `http://localhost:8787`. Điện thoại học sinh **cùng mạng Wi-Fi** quét QR trên màn giáo viên, hoặc mở `http://<IP của máy Mac>:8787` (xem IP: Cài đặt hệ thống → Wi-Fi → Chi tiết). Tắt máy là phòng tắt. Wrangler tải về khoảng 280 MB.

Muốn thử trang Kho dữ liệu khi chạy trên máy: thêm `--var ADMIN_KEY:<một chuỗi dài bất kỳ>` vào lệnh `dev`.

## B. Đưa lên Cloudflare 0đ (học sinh vào từ mọi nơi)
Bước 1–2 và bước 5 là **việc chủ tự làm**: tạo tài khoản, đăng nhập, đặt khoá bí mật. Bot không giữ mật khẩu hay khoá.

1. **Tạo tài khoản**: https://dash.cloudflare.com/sign-up (email + mật khẩu, xác nhận email). Không cần nhập thẻ.
2. **Đăng nhập trên máy Mac**: `cd tools/lop-server && npx wrangler@4.168.0 login` → trình duyệt mở trang Cloudflare → bấm **Allow**.
3. **Tạo cơ sở dữ liệu**: `npx wrangler@4.168.0 d1 create baokhua-lop` → chép `database_id` in ra, dán thay `THAY_BANG_ID_SAU_KHI_TAO_D1` trong `wrangler.jsonc`. ID này không phải bí mật.
4. **Tạo bảng**: `npx wrangler@4.168.0 d1 execute baokhua-lop --remote --file schema.sql`
5. **Đặt khoá quản trị** (để xem trang Kho dữ liệu): `npx wrangler@4.168.0 secret put ADMIN_KEY` → dán một chuỗi ngẫu nhiên dài ≥ 24 ký tự. Lưu khoá vào nơi riêng của chủ. **Không** dán vào chat, **không** commit.
6. **Đưa lên**: `npx wrangler@4.168.0 deploy` → in ra địa chỉ dạng `https://baokhua-lop.<tên>.workers.dev`.
7. **Thử**: mở địa chỉ đó trên máy tính (máy chiếu), mở phòng, dùng điện thoại quét QR.

`SERVER_CF` trong `lop/index.html` và `membership.html` đã trỏ tới địa chỉ trên, nên khi trang lên `baokhua.com/lop/` và `baokhua.com/membership.html` (GitHub Pages, cần Bảo gõ "duyệt đăng") sẽ dùng luôn máy chủ này. Nguồn `https://baokhua.com` có sẵn trong `ALLOWED_ORIGINS`.

**Trước mỗi lần deploy:** `node tools/test/js-syntax.mjs` (27/11 một dấu `)` thừa làm cả `lop/` không chạy trên máy chủ thật cho tới khi sửa).

## C. Lấy dữ liệu giáo trình về
- Trên web: mở `<địa chỉ>/#kho`, nhập ADMIN_KEY → bảng giáo trình và nút **Tải toàn bộ (JSON)**.
- Bằng lệnh: `curl -H "x-admin-key: <khoá>" https://baokhua-lop.<tên>.workers.dev/api/quan-tri/xuat > kho.json`
- Sao lưu D1: `npx wrangler@4.168.0 d1 export baokhua-lop --remote --output kho.sql`

## D. Kiểm thử
`node tools/lop-server/test.mjs` khi `wrangler dev` đang chạy ở cổng 8787 với `--var ADMIN_KEY:thu-nghiem-cuc-bo-khong-dung-that-1234 --var SEPAY_API_KEY:sepay-thu-cuc-bo` và kho mã cục bộ đã nạp (F3, dùng `--local`). Bài kiểm gồm 44 mục; 18 mục đơn hàng: giá lấy ở máy chủ (trình duyệt gửi giá giả không ăn), gói có lớp phải có liên hệ, sai khoá không xem được đơn, webhook không khoá bị chặn, chuyển thiếu tiền chưa cấp, mã đơn lẫn trong nội dung ngân hàng vẫn nhận, webhook gửi lại không cấp trùng, tiền ra bị bỏ qua, xác nhận tay cần khoá quản trị. 26 mục cũ: API giáo trình, chặn mã giả, không ghi đè giáo trình người khác, thống kê, khoá quản trị, chặn nguồn lạ, phòng WebSocket (PIN trùng, tin riêng/tin chung, chặn học sinh giả danh, ping/pong, giáo viên mất kết nối rồi nối lại, đóng phòng), xoá dữ liệu.

## E. An toàn và dữ liệu
- Học sinh chỉ gửi được `hello/join/ans` tới giáo viên. Mã học sinh bị khoá theo kết nối nên không trả lời thay bạn khác. Mỗi kết nối tối đa 40 tin mỗi 10 giây.
- Giáo viên đăng ký **phải tích đồng ý** (không mặc định). Máy chủ lưu thời điểm đồng ý và phiên bản điều khoản (`dong_y_luc`, `dong_y_ban`). Giáo viên tự xoá toàn bộ dữ liệu của mình được (`DELETE /api/gv`).
- Mã giáo viên chỉ lưu dạng băm SHA-256. Mã gốc chỉ nằm trên máy giáo viên.
- Điều khoản hiện là **bản nháp, chờ luật sư**. Máy chủ Cloudflare có thể đặt ngoài Việt Nam: xem mục rủi ro trong `docs/lop/BAO_CAO_LOP_DUA_TOP_25-11.md`.

## G. Số liệu phòng chơi (Hiến chương V7 mục 2, thêm 30/11)
Đếm **giáo viên mở ít nhất 1 phòng** và **lượt học sinh vào phòng** mỗi tuần (thứ Hai–Chủ nhật, giờ VN). Bảng `phien_phong`: mỗi lần mở phòng 1 dòng (mã ngẫu nhiên, không phải PIN), dấu băm của mã ngẫu nhiên trên máy giáo viên (`bk_lop_may`, không gắn tên hay tài khoản), giờ mở, số học sinh khác nhau đã vào. Không lưu PIN, biệt danh, mã học sinh. Giáo viên nối lại cùng phòng không tính phòng mới; học sinh vào lại không tính trùng. 1 thầy cô dùng 2 máy tính thì đếm là 2.

1. **Lần đầu (Bảo làm trên máy Mac):** `npx wrangler@4.168.0 d1 execute baokhua-lop --remote --file schema.sql` (chỉ tạo bảng mới, bảng cũ giữ nguyên) rồi `npx wrangler@4.168.0 deploy`. Số đếm bắt đầu từ lúc deploy; trước đó không có số.
2. **Xem:** trang `#kho` → "Số liệu phòng chơi" (7 ngày gần nhất + 6 tuần), hoặc `ADMIN_KEY=... node tools/lop-server/so-lieu.mjs 7` (chỉ in con số).
3. Trước khi mở phòng, giáo viên phải tích đồng ý 4 điều (luật 9 V7: biệt danh, không SĐT/ngày sinh, lớp từ 16 tuổi, điểm không đổi ra tiền/quà) – lưu trên máy (`bk_lop_dy_phong`), đổi `DY_PHONG` thì hỏi lại.

## F. Bán gói: trả tiền là nhận mã (thay Google Form)
Bảng giá nằm ở máy chủ (`GOI` trong `src/index.js`), trang chỉ hiển thị. Hiện là: Thẻ tự học 3 tháng 99.000đ (mã `BK3M`), 1 năm 299.000đ (`BK1Y`), trọn đời 990.000đ (`trondoi`: `BKTD`; trước khi deploy phải tạo và nạp một lô mã BKTD riêng bằng `--sql`, không dùng lô mã quà kèm 1-1), Lớp 8 buổi cùng Bảo 1.600.000đ (`lop8`: kèm `BK3M`, có lớp nên bắt buộc để lại Zalo/SĐT; lớp mở khi đủ 3 người đã trả tiền). Gói Đồng hành và Chuyên sâu đã bỏ ngày 29/11. Đổi giá thì sửa cùng lúc `GOI`, chữ trên `membership.html` và mục Gói học ở `index.html`, rồi deploy máy chủ **trước** khi đăng trang.

1. **Kho mã thẻ** (`kho_ma`): mã gốc chỉ nằm ở D1 và ở người mua, **không nằm trong repo**. Game kiểm mã bằng dấu băm (`CARD_HASHES` trong `hotel/index.html`). Tạo thêm mã:
   ```bash
   node tools/lop-server/tao-ma.mjs --loai BK1Y --so 200 --sql ~/Desktop/kho-moi.sql --them-vao-game
   npx wrangler@4.168.0 d1 execute baokhua-lop --remote --file ~/Desktop/kho-moi.sql
   ```
   Tệp `.sql` phải ở **ngoài** repo (công cụ từ chối đường dẫn trong repo); chạy xong thì xoá. `--them-vao-game` thêm dấu băm vào game, nên phải đăng game (duyệt đăng) **trước** khi bán mã mới. Trang quản trị báo đỏ khi kho còn dưới 20 mã.
2. **Tự động bằng SePay** (chủ tự làm, tài khoản ngân hàng của chủ): tạo tài khoản SePay, liên kết tài khoản nhận tiền, rồi
   - `npx wrangler@4.168.0 secret put SEPAY_API_KEY` → dán một chuỗi ngẫu nhiên dài (tự đặt, không phải mật khẩu SePay);
   - SePay → Webhooks → thêm: URL `https://baokhua-lop.lop-server.workers.dev/api/sepay`, kiểu xác thực **API Key**, dán đúng chuỗi trên; chỉ nhận tiền vào.
   Máy chủ chỉ cấp mã khi: đúng khoá, tiền **vào**, nội dung có mã đơn `BK` + 6 ký tự, đủ số tiền, mã giao dịch chưa dùng. Gửi lại cùng giao dịch không cấp trùng.
3. **Chưa có SePay**: mở `<địa chỉ>/#kho` → nhập ADMIN_KEY → **Đơn hàng & mã thẻ** → thấy tiền vào đúng mã đơn, đủ số tiền thì bấm **Đã nhận tiền**; người mua đang mở trang thấy mã ngay (trang tự hỏi mỗi 4 giây trong 30 phút đầu, sau đó 30 giây). Đơn chờ quá 3 ngày tự hết hạn; tiền về muộn vẫn xác nhận được.
4. **Dữ liệu người mua**: chỉ lưu mã đơn, gói, số tiền, liên hệ (gói có lớp), thời điểm. Liên hệ là dữ liệu cá nhân: chỉ Bảo xem qua khoá quản trị, không xuất ra repo.


## G. Tài khoản + bảng đua top (09/12/2026, chờ "duyệt đăng")

Đăng nhập bằng **@biệt danh + PIN 6 số** (không email, không số điện thoại), 3 vai: học viên · giáo viên · doanh nghiệp. XP tuần cộng từ điểm danh, trận Lớp đua top (phòng tự cộng khi hết trận) và tự học trong game; bảng tuần làm mới thứ Hai 00:00. Thiết kế và API: `docs/tai-khoan/THIET_KE.md`. Mã máy chủ: `src/tk.js`.

Bảo làm trên **máy Mac cá nhân** (không dùng máy công ty), theo thứ tự (trong thư mục `tools/lop-server`). Hướng dẫn từng bước cho người không lập trình (mở Terminal, cài Node, lỗi hay gặp, cách chạy bằng Codespaces khi không có Mac): `docs/lop/HUONG_DAN_DEPLOY_CHO_BAO.md`.

1. **Thêm bảng mới** (bảng cũ giữ nguyên): `npx wrangler@4.168.0 d1 execute baokhua-lop --remote --file schema.sql`
2. **Đặt bí mật PIN** (1 lần, không đổi về sau – đổi là mọi PIN cũ hết dùng): `npx wrangler@4.168.0 secret put PIN_PEPPER` → dán chuỗi ngẫu nhiên dài ≥ 32 ký tự, cất riêng. Không dán vào chat, không commit.
3. **Đưa lên**: `node ../../tools/test/js-syntax.mjs && npx wrangler@4.168.0 deploy`
4. Kiểm: mở `https://baokhua-lop.lop-server.workers.dev/api/suc-khoe` thấy `"tk":1` là xong.
5. Gõ "duyệt đăng" để đưa trang (`tai-khoan/`, `top/`, trang chủ, `lop/`) lên baokhua.com. Trang đăng trước bước 3 vẫn chạy, chỉ báo "máy chủ tài khoản đang cập nhật".

Quản trị ở `lop/#kho` (khoá `ADMIN_KEY`): duyệt/từ chối/khoá tài khoản giáo viên, doanh nghiệp; tạo mã mời `GV…`/`DN…` (người có mã được duyệt ngay).

Kiểm trên máy: `npx wrangler@4.168.0 d1 execute baokhua-lop --local --file schema.sql`, rồi `npx wrangler@4.168.0 dev --port 8787 --var ADMIN_KEY:thu-nghiem-cuc-bo-khong-dung-that-1234 --var DK_MOI_GIO:200`, rồi `node test-tk.mjs` (66 bài kiểm: đăng ký, khoá khi sai PIN, khôi phục, điểm danh, trần tự học, mã mời, nhóm, cộng XP sau trận và không cộng trùng, nửa XP ở phòng không chính thức, bảng tuần/tất cả/nhóm, tự xoá tài khoản).

Giới hạn gói 0đ: bảng công khai giữ trong bộ nhớ máy chủ 15 giây, "Vua tuần trước" 10 phút. PIN băm PBKDF2 10.000 vòng (gói 0đ giới hạn CPU) + `PIN_PEPPER` + khoá 15 phút sau 5 lần sai + giới hạn theo IP.

## Phễu bán thẻ (15/12)

Trang chủ gửi mốc `trang`, trang Gói học gửi `goi` (mở trang) và `qr` (thấy mã QR) tới `POST /api/dem`; máy chủ chỉ cộng 1 vào bảng `dem_ngay` (ngày giờ VN, mốc). Không cookie, không IP, không mã máy. Mốc "tạo đơn" và "đã trả" đếm từ `don_hang`. Xem ở `lop/#kho` → Đơn hàng (khung "Phễu bán thẻ · 14 ngày") hoặc `GET /api/quan-tri/pheu?ngay=14` với khoá quản trị.
Lần đầu: `npx wrangler@4.168.0 d1 execute baokhua-lop --remote --file schema.sql` (chỉ thêm bảng `dem_ngay`) rồi `npx wrangler@4.168.0 deploy`. Chỉ chạy trên baokhua.com (thử trên máy không cộng số, trừ khi có `?may_chu=`).
