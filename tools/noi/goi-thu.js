/* Đóng gói bản chơi thử chung (phim + game + cảnh nói) ra một thư mục để mở riêng tư trên điện thoại, trước khi Bảo duyệt đăng.
   node tools/noi/goi-thu.js <thư mục mới>      → in danh sách tệp (JSON) ra <thư mục>.json
   Khác bản thật: trang đầu là tools/noi/thu/index.html (chọn cảnh), game thành khach-san.html, không service worker, không tệp máy chấm (micro bị khoá ở nơi xem thử). */
'use strict';
const fs = require('fs'), path = require('path'), H = path.resolve(__dirname, '../../hotel'), RA = path.resolve(process.argv[2] || '');
if (!process.argv[2] || fs.existsSync(RA)) { console.error('Cần tên một thư mục chưa có'); process.exit(1); }
const BO = /(\.gz|\.md|sw\.js|manifest\.webmanifest)$/, ds = [], ghi = (as, d) => { const f = path.join(RA, as); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, d); ds.push({ as, path: f }); };
const sua = s => s.replace(/\.\.\/(v4\/[a-z0-9/._-]+)/g, (m, p) => { if (!ds.some(x => x.as === p)) ghi(p, fs.readFileSync(path.join(H, '..', p))); return p; }).replace(/(["'`(])\.\.\/([a-z0-9_-]+\.html)/g, '$1https://baokhua.com/$2').replace(/<link rel="manifest"[^>]*>/, '');
(function di(d) {
  for (const t of fs.readdirSync(path.join(H, d))) {
    const p = path.join(d, t), f = path.join(H, p); if (fs.statSync(f).isDirectory()) { di(p); continue; } if (BO.test(t)) continue;
    let v = fs.readFileSync(f); if (/\.(html|js)$/.test(t) && !p.startsWith('lib')) v = sua(String(v)); if (p === 'index.html') v = v.replace("if ('serviceWorker' in navigator", "if (0 && 'serviceWorker' in navigator");
    if (p === 'noi-ui.js') { const a = v.indexOf('  function khongMic(l) {'), b = v.indexOf("$('chamThoi').onclick", a); if (a < 0 || b < 0) throw new Error('noi-ui.js đổi chỗ khongMic'); v = v.slice(0, a) + "  function khongMic() {\n    hop(`<h2>Bản chơi thử không mở được micro</h2><p>Bạn chọn câu bằng cách chạm, nhân vật nói bằng giọng mẫu. Trên baokhua.com thì nói thật và có chấm điểm.</p><div class=\"doc\"><button class=\"nut\" id=\"chamThoi\">Chơi bằng cách chạm</button></div>`);\n    " + v.slice(b); }
    ghi(p === 'index.html' ? 'khach-san.html' : p, v);
  }
})('');
ghi('index.html', fs.readFileSync(path.join(__dirname, 'thu/index.html'))); ghi('sep.webp', fs.readFileSync(path.join(H, '../v4/home/noi-card.webp')));
fs.writeFileSync(RA + '.json', JSON.stringify(ds)); console.log(ds.length, 'tệp,', (ds.reduce((a, x) => a + fs.statSync(x.path).size, 0) / 1e6).toFixed(1), 'MB');
