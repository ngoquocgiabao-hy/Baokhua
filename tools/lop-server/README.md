# Máy chủ Ā Bǎo 抢答 (qiǎngdá – thi giành trả lời) trên Cloudflare, gói 0đ

Thư mục này chứa máy chủ cho `lop/index.html`:
- **Phòng chơi**: mỗi mã PIN là một Durable Object giữ WebSocket của cả lớp. Học sinh vào từ điện thoại của mình, quét QR hoặc nhập PIN.
- **Kho giáo trình** (D1): giáo trình của thầy cô **đã bấm đồng ý**, thống kê câu đúng/sai. Máy chủ **không lưu tên học sinh**.
- Trang web phục vụ cùng tên miền với máy chủ (`assets` = thư mục `lop/`).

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

Sau này muốn đặt trang ở `baokhua.com/lop/` (GitHub Pages) thì điền địa chỉ ở bước 6 vào hằng `SERVER_CF` đầu script `lop/index.html`. Nguồn `https://baokhua.com` đã có sẵn trong `ALLOWED_ORIGINS`. Việc này cần chủ gõ "duyệt đăng".

## C. Lấy dữ liệu giáo trình về
- Trên web: mở `<địa chỉ>/#kho`, nhập ADMIN_KEY → bảng giáo trình và nút **Tải toàn bộ (JSON)**.
- Bằng lệnh: `curl -H "x-admin-key: <khoá>" https://baokhua-lop.<tên>.workers.dev/api/quan-tri/xuat > kho.json`
- Sao lưu D1: `npx wrangler@4.168.0 d1 export baokhua-lop --remote --output kho.sql`

## D. Kiểm thử
`node tools/lop-server/test.mjs` khi `wrangler dev` đang chạy ở cổng 8787 với `--var ADMIN_KEY:thu-nghiem-cuc-bo-khong-dung-that-1234`. Bài kiểm gồm 26 mục: API giáo trình, chặn mã giả, không ghi đè giáo trình người khác, thống kê, khoá quản trị, chặn nguồn lạ, phòng WebSocket (PIN trùng, tin riêng/tin chung, chặn học sinh giả danh, ping/pong, giáo viên mất kết nối rồi nối lại, đóng phòng), xoá dữ liệu.

## E. An toàn và dữ liệu
- Học sinh chỉ gửi được `hello/join/ans` tới giáo viên. Mã học sinh bị khoá theo kết nối nên không trả lời thay bạn khác. Mỗi kết nối tối đa 40 tin mỗi 10 giây.
- Giáo viên đăng ký **phải tích đồng ý** (không mặc định). Máy chủ lưu thời điểm đồng ý và phiên bản điều khoản (`dong_y_luc`, `dong_y_ban`). Giáo viên tự xoá toàn bộ dữ liệu của mình được (`DELETE /api/gv`).
- Mã giáo viên chỉ lưu dạng băm SHA-256. Mã gốc chỉ nằm trên máy giáo viên.
- Điều khoản hiện là **bản nháp, chờ luật sư**. Máy chủ Cloudflare có thể đặt ngoài Việt Nam: xem mục rủi ro trong `docs/lop/BAO_CAO_LOP_DUA_TOP_25-11.md`.
