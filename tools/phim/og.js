/* Ảnh xem trước khi gửi link (Zalo, Facebook) 1200×630: v4/og-phim.jpg cho hotel/, v4/og-noi.jpg cho hotel/noi.html
   1) node tools/phim/khung.js 1 <thư mục> 1200 630
   2) node tools/noi/canh.js <thư mục>/sep.png 1200 630 1 '[{"may":"sepGan","dien":{"sep":{"mat":"gian","cu":"goi"}},"noi":{"sep":"a"},"muc":2,"buoc":30}]'
   3) node tools/phim/og.js <thư mục>
   Chữ to, ít, vì trên Zalo ảnh chỉ rộng bằng nửa màn điện thoại. */
'use strict';
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), T = path.resolve(process.argv[2] || 'tools/test/out'), RA = path.join(__dirname, '../../v4');
const du = f => `data:image/${f.endsWith('png') ? 'png' : 'jpeg'};base64,` + fs.readFileSync(path.join(T, f)).toString('base64');
const BAN = [
  { ra: 'og-phim.jpg', nen: 't1-21.jpg', doi: 'translateX(210px)', goc: '50% 50%', toi: '10,14,30', nho: 'Phim tương tác · đang chiếu Tập 1', to: 'Bức thư<br>phòng 203', zh: '二零三号房的信', py: 'èr líng sān hào fáng de xìn', duoi: 'Hơn hai mươi năm không ai đọc được. Bạn đọc thử nhé?' },
  { ra: 'og-noi.jpg', nen: 'sep.png', doi: 'translateX(270px) scale(1)', goc: '50% 50%', toi: '12,19,38', nho: '7:30 sáng · Quản lý Vương gọi', to: 'Sếp Trung gọi,<br>bạn trả lời sao?', zh: '开口说', py: 'kāikǒu shuō · mở miệng nói', duoi: 'Nói bằng giọng của bạn, máy chấm từng thanh điệu.' }
];
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  for (const o of BAN) {
    await p.setContent(`<style>*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;overflow:hidden;background:rgb(${o.toi});color:#fff;font-family:Inter,"Be Vietnam Pro",system-ui,sans-serif;position:relative}
      img{position:absolute;inset:0;width:1200px;height:630px;transform-origin:${o.goc};transform:${o.doi}}.m{position:absolute;inset:0;background:linear-gradient(90deg,rgb(${o.toi}) 22%,rgba(${o.toi},.82) 42%,rgba(${o.toi},0) 68%)}
      .c{position:absolute;left:60px;top:0;bottom:0;width:640px;display:flex;flex-direction:column;justify-content:center}.n{font-size:27px;font-weight:700;color:#ffd35a}h1{font-size:80px;line-height:1.08;font-weight:900;letter-spacing:-1.5px;margin:12px 0 18px}
      .z{font:700 40px/1.2 "Noto Sans SC","Noto Sans CJK SC",sans-serif;color:#ffd35a}.p{font-size:25px;font-weight:600;color:#b9cdf5;margin:4px 0 22px}.d{font-size:28px;line-height:1.35;font-weight:600;max-width:520px}.w{position:absolute;right:36px;bottom:28px;font-size:25px;font-weight:800;text-shadow:0 2px 10px rgba(0,0,0,.6)}</style>
      <img src="${du(o.nen)}"><div class="m"></div><div class="c"><div class="n">${o.nho}</div><h1>${o.to}</h1><div class="z" lang="zh-CN">${o.zh}</div><div class="p">${o.py}</div><div class="d">${o.duoi}</div></div><div class="w">baokhua.com</div>`);
    await p.evaluate(() => Promise.all([document.fonts.ready, document.querySelector('img').decode()])); await p.screenshot({ path: path.join(RA, o.ra), type: 'jpeg', quality: 86 }); console.log(o.ra, fs.statSync(path.join(RA, o.ra)).size);
  }
  await b.close();
})();
