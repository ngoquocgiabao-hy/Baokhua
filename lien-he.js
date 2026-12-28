/* =====================================================================
   HỎI RIÊNG BẢO: link nhắn tin một người, dùng chung cho trang chủ, Gói học, game và cảnh nói. SỬA MỘT CHỖ NÀY là đổi khắp nơi.
   zaloRieng: link Zalo cá nhân lấy từ mã QR (dạng https://zaloapp.com/qr/p/…). Có thì mọi nút "Hỏi riêng Bảo" mở Zalo.
              KHÔNG dán link có số điện thoại (zalo.me/09…).
   messenger: tin nhắn riêng của fanpage, dùng khi zaloRieng còn trống. Số ở cuối là số của fanpage.
   ===================================================================== */
window.BKHoi = (() => {
  'use strict';
  const zaloRieng = '', messenger = 'https://m.me/61595253150679';
  return {
    url: zaloRieng || messenger,
    /** mở chat kèm lời viết sẵn. Messenger điền sẵn được; Zalo thì không, nên lời được chép vào bộ nhớ tạm để dán */
    viet: loi => zaloRieng || `${messenger}?text=${encodeURIComponent(loi)}`,
    canDan: !!zaloRieng,
    chep: loi => { try { return navigator.clipboard.writeText(loi).then(() => true, () => false); } catch (e) { return Promise.resolve(false); } }
  };
})();
