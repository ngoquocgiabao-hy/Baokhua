# Phương án sửa HTTP 500 và SSL www (LENH_30-11 Việc 5) – chỉ là phương án, CHƯA sửa

Triệu chứng (Hà kiểm 29/11): `http://baokhua.com` và `http://www.baokhua.com` trả 500; `https://www.baokhua.com` lỗi chứng chỉ; `https://baokhua.com` vẫn 200, mua thẻ và vào game không bị chặn.
Xưởng không mở được baokhua.com từ máy chủ đám mây (mạng chặn), nên dưới đây là chẩn đoán theo triệu chứng + các bước kiểm trên máy Mac.

## Vì sao
- GitHub Pages tự trả **301** từ `http://` sang `https://`, không bao giờ trả 500. Có 500 ở `http://` nghĩa là **có một lớp khác đứng trước GitHub Pages** cho cổng 80: thường là dịch vụ "chuyển hướng / forwarding" của nhà đăng ký tên miền, hoặc Cloudflare bật proxy (đám mây cam) với SSL "Flexible".
- `https://www` lỗi chứng chỉ: chứng chỉ GitHub Pages chỉ phủ `www` khi bản ghi `www` là **CNAME trỏ thẳng `ngoquocgiabao-hy.github.io`**. Nếu `www` đang là A record trỏ IP khác, hoặc trỏ dịch vụ chuyển hướng của nhà đăng ký, trình duyệt nhận chứng chỉ của dịch vụ đó → lỗi.

## Kiểm (Mac, 2 phút, không đổi gì)
```bash
dig +short baokhua.com A          # đúng: 185.199.108.153 / 109 / 110 / 111 (đủ 4, không có IP lạ)
dig +short www.baokhua.com        # đúng: ngoquocgiabao-hy.github.io. rồi 4 IP 185.199.x.153
curl -sI http://baokhua.com | head -3     # đúng: 301, Location: https://baokhua.com/
curl -sI https://www.baokhua.com | head -3 # đúng: 301 → https://baokhua.com/
```

## Sửa (cần anh Có cho câu 2 GOI_TOI_29-11 – đây là sửa trang đang chạy)
1. Vào trang quản lý DNS của tên miền. **Xoá** mọi bản ghi "URL forwarding / chuyển hướng / Redirect" và mọi A/AAAA lạ cho `@` và `www`.
2. `@` (baokhua.com): 4 bản ghi A `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` (thêm AAAA `2606:50c0:8000::153` … `8003::153` nếu nhà đăng ký cho).
3. `www`: 1 bản ghi **CNAME** → `ngoquocgiabao-hy.github.io` (không có A record nào khác cho `www`).
4. Nếu dùng Cloudflare: để 2 bản ghi trên ở chế độ **DNS only** (đám mây xám); muốn giữ proxy thì SSL/TLS phải là **Full**, không dùng Flexible.
5. GitHub → repo → Settings → Pages: Custom domain `baokhua.com` (giữ như tệp `CNAME`), đợi dòng "DNS check successful", rồi tích **Enforce HTTPS**. Nếu ô bị xám: xoá tên miền, Save, nhập lại `baokhua.com`, Save để GitHub cấp lại chứng chỉ (phủ cả `www`), chờ tối đa 24 giờ.
6. Kiểm lại 4 lệnh ở trên; Hà kiểm lại lượt 06:00 hôm sau.

Repo không cần đổi dòng code nào: tệp `CNAME` (`baokhua.com`) đã đúng. Rủi ro: trong lúc đổi DNS trang có thể chập chờn vài phút đến vài giờ → làm buổi tối, không làm trước giờ học thử.
