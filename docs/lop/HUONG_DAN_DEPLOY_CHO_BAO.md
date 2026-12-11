
# Hướng dẫn chạy máy chủ tài khoản (deploy), từng bước

Bản cho anh Bảo · 11/12/2026 · Claude – Xưởng Claude Code viết theo câu anh hỏi "tôi chưa biết nhập ở đâu? có dùng máy công ty được không?". Làm 1 lần, khoảng 30–45 phút. Ghi chú cho việc A1 trong VIEC_CAN_LAM_SAU.

## 0. Trả lời nhanh

- **Nhập ở đâu?** Trong ứng dụng **Terminal** trên **máy Mac cá nhân** của anh. Terminal là ô gõ lệnh: anh dán từng dòng lệnh, bấm Enter, đợi chạy xong rồi dán dòng tiếp.
- **Dùng máy công ty được không?** **Không.** Lịch V9 và Hiến chương V8 (luật 10) ghi: máy công ty không đăng nhập tài khoản Bảo Khựa nào. Lệnh deploy cần đăng nhập Cloudflare của Bảo Khựa và đặt khoá bí mật `PIN_PEPPER`; mạng công ty có máy chủ ở nước ngoài và có thể bị giám sát, nên khoá đó có thể lộ.
- **Không có Mac cá nhân?** Xem mục 6 (chạy hoàn toàn trên trình duyệt, bằng máy cá nhân).
- **Chạy lúc nào cũng được.** Lệnh tạo bảng chạy lại nhiều lần vẫn an toàn (chỉ tạo bảng còn thiếu, không xoá dữ liệu). Trang nào chưa có máy chủ thì chỉ hiện "đang cập nhật", không lỗi.

## 1. Chuẩn bị (5 phút)

1. Mac cá nhân, cắm sạc, mạng nhà hoặc 4G điện thoại.
2. Biết mật khẩu tài khoản Cloudflare của Bảo Khựa (tài khoản đang chạy `baokhua-lop.lop-server.workers.dev`).
3. Một chỗ ghi bí mật riêng của anh: ứng dụng **Mật khẩu** của iPhone/Mac hoặc sổ tay giấy cất kỹ. **Không** ghi vào Drive "BAO KHUA - SO CAI", không gửi qua chat, không gửi Zalo.

## 2. Mở Terminal

1. Bấm **Command (⌘) + Space** → gõ `Terminal` → Enter.
2. Cửa sổ trắng hoặc đen hiện ra, dòng cuối có dấu `%` hoặc `$`. Đó là chỗ dán lệnh.
3. Cách dán: copy dòng lệnh trong tài liệu này → bấm vào cửa sổ Terminal → **⌘ + V** → **Enter**.
4. Lệnh nào đang chạy thì chưa dán lệnh tiếp. Xong khi dấu `%` hiện lại ở dòng cuối.

## 3. Kiểm tra máy có đủ công cụ (2 phút)

Dán lần lượt:

```
node -v
```

Hiện số dạng `v20.x` hoặc `v22.x` là được. Báo "command not found" thì cài Node: mở https://nodejs.org → tải bản **LTS** cho macOS → mở tệp `.pkg` → Tiếp tục đến hết. Đóng Terminal, mở lại, gõ lại `node -v`.

```
git --version
```

Hiện số là được. Nếu Mac hỏi "cài Command Line Developer Tools" thì bấm **Cài đặt**, đợi 5–10 phút, rồi gõ lại.

## 4. Lấy mã nguồn mới nhất (3 phút)

**Lần đầu** (máy chưa có thư mục Baokhua):

```
cd ~ && git clone https://github.com/ngoquocgiabao-hy/Baokhua.git
```

```
cd ~/Baokhua && git checkout game-dev
```

**Máy đã có thư mục Baokhua** (ví dụ anh từng chạy Claude Code trên Mac). Thư mục cũ có thể chưa biết nhánh game-dev (lỗi `pathspec 'game-dev' did not match`), nên lấy nhánh về trước:

```
cd ~/Baokhua && git fetch origin +game-dev:refs/remotes/origin/game-dev
```

```
git checkout game-dev && git pull origin game-dev
```

Kiểm tra:

```
git log -1 --oneline
```

Hiện đúng mã commit mới nhất Claude báo (7 ký tự đầu) là được.

Báo lỗi "local changes" hoặc "would be overwritten" thì dừng lại, chụp màn hình gửi Claude, chưa làm tiếp.

Vào thư mục máy chủ:

```
cd ~/Baokhua/tools/lop-server
```

## 5. Bốn lệnh deploy (15–20 phút)

### 5.1 Đăng nhập Cloudflare

```
npx wrangler@4.168.0 login
```

- Lần đầu máy hỏi "Need to install … Ok to proceed? (y)" → gõ `y` → Enter.
- Trình duyệt tự mở trang Cloudflare → đăng nhập → bấm **Allow**. Thấy "Successfully logged in" là xong. Quay lại Terminal.

### 5.2 Tạo các bảng mới trong kho dữ liệu

```
npx wrangler@4.168.0 d1 execute baokhua-lop --remote --file schema.sql
```

- Máy hỏi "Ok to proceed?" → gõ `y`.
- Thấy dòng có chữ "success" hoặc "Executed … commands" là được.

### 5.3 Đặt khoá PIN_PEPPER (chỉ làm 1 lần trong đời máy chủ)

Khoá này trộn vào mã PIN 6 số của người dùng trước khi lưu. **Đặt rồi thì không bao giờ đổi**: đổi là mọi tài khoản không đăng nhập được nữa.

1. Tạo một chuỗi ngẫu nhiên dài:

```
openssl rand -hex 24
```

Máy in ra 48 ký tự (chữ a–f và số). Bôi đen, copy, **lưu ngay vào chỗ bí mật riêng** ở mục 1 với tên "PIN_PEPPER Bảo Khựa".

2. Đặt khoá lên máy chủ:

```
npx wrangler@4.168.0 secret put PIN_PEPPER
```

Máy hỏi "Enter a secret value" → dán chuỗi vừa copy → Enter. Chữ dán vào sẽ **không hiện** trên màn hình, vẫn bình thường. Thấy "Success" là xong.

Không dán chuỗi này vào chat Claude, Zalo, Drive hay email.

### 5.4 Kiểm tra mã rồi đưa máy chủ lên

```
node ../../tools/test/js-syntax.mjs && npx wrangler@4.168.0 deploy
```

- Dòng đầu phải báo OK (kiểm cú pháp). Có lỗi thì máy dừng, không deploy: chụp màn hình gửi Claude.
- Xong sẽ thấy địa chỉ `https://baokhua-lop.lop-server.workers.dev` và "Deployed".

## 6. Kiểm tra máy chủ đã chạy (1 phút)

Mở trình duyệt điện thoại hoặc Mac:

`https://baokhua-lop.lop-server.workers.dev/api/suc-khoe`

Thấy có `"tk":1` là phần tài khoản đã chạy. Chụp màn hình gửi Claude.

Sau đó Claude chạy thử trọn vòng (đăng ký @biệt danh, đăng nhập, bảng đua top, Lớp đua top) trên bản thật, rồi mới xin anh gõ **"duyệt đăng Lớp đua top, Gói học"**.

## 7. Không có Mac cá nhân: chạy trên trình duyệt (máy cá nhân, không dùng máy công ty)

1. Trên Cloudflare (dash.cloudflare.com) → biểu tượng người góc phải → **My Profile** → **API Tokens** → **Create Token** → mẫu **Edit Cloudflare Workers** → thêm quyền **D1: Edit** → Create → copy mã (chỉ hiện 1 lần; lưu vào chỗ bí mật riêng).
2. Trên GitHub (đăng nhập tài khoản của anh) → mở repo Baokhua → đổi nhánh sang `game-dev` → nút xanh **Code** → tab **Codespaces** → **Create codespace on game-dev**. Đợi 1–2 phút, màn hình giống VS Code hiện ra, có ô Terminal ở dưới.
3. Trong ô Terminal đó, gõ (thay chữ DAN_MA_VAO_DAY bằng mã ở bước 1):

```
export CLOUDFLARE_API_TOKEN=DAN_MA_VAO_DAY
```

4. Làm tiếp từ mục 5.2 (bỏ bước login 5.1), đường dẫn bắt đầu bằng `cd tools/lop-server`.
5. Xong thì tắt Codespace (menu ☰ → **Stop Current Codespace**), và vào Cloudflare **xoá API token** vừa tạo.

## 8. Gặp lỗi thường gặp

| Thấy chữ | Nghĩa | Làm gì |
|---|---|---|
| `command not found: node` | Chưa cài Node | Mục 3 |
| `Authentication error` / `not logged in` | Hết phiên đăng nhập | Chạy lại 5.1 |
| `Couldn't find a D1 DB with the name` | Đang ở sai tài khoản Cloudflare | `npx wrangler@4.168.0 whoami` xem tên tài khoản, đăng nhập đúng tài khoản Bảo Khựa |
| `js-syntax` báo lỗi | Mã có chỗ hỏng | Không deploy; gửi ảnh cho Claude |
| Trang `/api/suc-khoe` không có `"tk":1` | Mã cũ hoặc chưa deploy xong | Kiểm lại đang ở nhánh `game-dev` (`git branch`), chạy lại 5.4 |

## 9. Những thứ KHÔNG làm

- Không chạy trên máy công ty, không đăng nhập Cloudflare hay GitHub Bảo Khựa trên máy công ty.
- Không gửi `PIN_PEPPER`, `ADMIN_KEY`, khoá SePay hay API token cho ai, kể cả Claude.
- Không đổi `PIN_PEPPER` sau khi đã đặt.
- Không chạy lệnh nào có chữ `delete` hay `drop` nếu Claude chưa giải thích.
