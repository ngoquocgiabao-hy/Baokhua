/* Kiểm trang Tài khoản (tai-khoan/index.html): @biệt danh + PIN 6 số, 3 vai, mã khôi phục, hồ sơ, nhóm.
   node tools/test/tai-khoan.js <thư mục ảnh> <rộng> <cao>
   Cần: máy chủ tĩnh http://127.0.0.1:8765 (gốc repo) + `wrangler dev` ở tools/lop-server cổng 8787 với
        --var ADMIN_KEY:thu-nghiem-cuc-bo-khong-dung-that-1234 --var DK_MOI_GIO:200
   A. Chọn vai: 3 thẻ 3D, link Đăng nhập. B. Biệt danh đã có người dùng → báo bận + gợi ý.
   C. Đăng ký học viên → mã khôi phục (chép, tải .txt, phải tích "đã lưu") → hồ sơ (điểm danh +10, hạng tuần).
   D. Link mời #nhom/MA điền sẵn mã → vào nhóm. E. Đổi tên + con giáp. F. Đăng xuất → sai PIN báo lỗi → đăng nhập.
   G. Giáo viên có mã mời → tạo lớp (mã to, link mời, link bảng lớp). H. Doanh nghiệp chờ duyệt → thấy thông báo chờ → tự xoá tài khoản.
   I. Khôi phục PIN bằng mã → mã MỚI → đăng nhập bằng PIN mới.
   J. Máy chủ chưa có tài khoản (bản cũ trả /api/suc-khoe không có tk; và 404) → báo "đang cập nhật", khoá form, không lỗi console.
   Mỗi màn: 0 lỗi console, 0 gọi ra ngoài (trừ Google Fonts), không tràn ngang, chữ Việt không dùng phông Trung, chữ Hán có lang="zh-CN".
   In JSON, thoát 1 nếu hỏng. */
'use strict';
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = process.argv[2] || 'tools/test/out', W = +process.argv[3] || 390, H = +process.argv[4] || 844;
const SITE = 'http://127.0.0.1:8765', PAGE = SITE + '/tai-khoan/', API = 'http://127.0.0.1:8787';
const AK = { 'x-admin-key': 'thu-nghiem-cuc-bo-khong-dung-that-1234' };
const OK_HOSTS = /^(http:\/\/127\.0\.0\.1[:/]|data:|blob:|about:|https:\/\/fonts\.(googleapis|gstatic)\.com\/)/;
const rnd = () => Array.from({ length: 6 }, () => 'abcdefghijkmnpqrstuvwxyz'[Math.floor(Math.random() * 24)]).join('');
async function api(p, o = {}) {
  const r = await fetch(API + p, { method: o.method || 'GET', headers: { 'content-type': 'application/json', ...(o.headers || {}) }, body: o.body && JSON.stringify(o.body) });
  return [r.status, await r.json().catch(() => null)];
}
const tk = t => ({ Authorization: 'Bearer ' + t });
const audit = p => p.evaluate(() => {
  const bad = [], VI = /[ăâđêôơưàảãáạằẳẵắặầẩẫấậèẻẽéẹềểễếệìỉĩíịòỏõóọồổỗốộờởỡớợùủũúụừửữứựỳỷỹýỵ]/i, HAN = /[㐀-鿿]/;
  const CJK = /Noto Serif SC|Songti|SimSun|PingFang|Hiragino|Noto Sans (CJK|SC)|Source Han|YaHei/i;
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    const t = n.nodeValue, e = n.parentElement; if (!t.trim() || !e || e.closest('script,style,[hidden]')) continue;
    const r = e.getBoundingClientRect(); if (!r.width || !r.height) continue;
    const fam = getComputedStyle(e).fontFamily.split(',')[0].replace(/["']/g, '').trim();
    if (VI.test(t) && CJK.test(fam)) bad.push('vi-in-cjk: ' + t.slice(0, 40));
    if (HAN.test(t) && !e.closest('[lang^="zh"]')) bad.push('han-no-lang: ' + t.slice(0, 40));
  }
  return { bad, hscroll: document.documentElement.scrollWidth > innerWidth + 1 };
});
(async () => {
  const r = { size: `${W}x${H}`, screens: {} }, errs = [], ext = [];
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: W, height: H }, acceptDownloads: true });
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: SITE });
  await ctx.addInitScript(a => { window.BK_ACC_API = a; }, API);
  ctx.on('request', q => { if (!OK_HOSTS.test(q.url())) ext.push(q.url()); });
  const p = await ctx.newPage(); let expectFail = null; r.expectedFails = [];
  // Lỗi mạng do bài kiểm CỐ Ý gây ra (gõ sai PIN → máy chủ trả 401) thì trình duyệt ghi "Failed to load resource"; chỉ chấp nhận đúng lúc đó.
  p.on('console', m => { if (m.type() !== 'error') return; if (expectFail && expectFail.test(m.text())) r.expectedFails.push(m.text()); else errs.push(m.text()); }); p.on('pageerror', e => errs.push('PAGE ' + e.message));
  const vis = s => p.waitForSelector(s, { state: 'visible', timeout: 15000 });
  const shot = async (name, full) => { const a = await audit(p); r.screens[name] = a; await p.screenshot({ path: `${OUT}/${name}-${W}.png`, fullPage: !!full }); };
  const hash = h => p.evaluate(h => { location.hash = h; }, h);
  const contAfterKp = async () => {
    await vis('#kpOv'); const code = (await p.textContent('#kpCode')).trim();
    const dis = await p.isDisabled('#kpNext');
    await p.check('#kpSaved'); await p.click('#kpNext'); await vis('#v-hs');
    return { code, dis };
  };

  /* A. Chọn vai */
  await p.goto(PAGE); await vis('#v-chon'); await p.waitForTimeout(1300);
  r.roles = await p.$$eval('.role', a => a.map(x => x.dataset.vai));
  r.loginLink = await p.$eval('#v-chon a[href="#dang-nhap"]', a => a.textContent.trim());
  await shot('tk-chon');

  /* B + C. Đăng ký học viên */
  const taken = 'tkb' + rnd();
  await api('/api/tk', { method: 'POST', body: { handle: taken, ten: 'Người Có Trước', pin: '482913', vai: 'hv', avatar: 1, du_16: true, dong_y: true } });
  await p.click('.role.r-hv'); await vis('#v-dk'); await p.waitForTimeout(700);
  await p.fill('#dkHandle', taken); await p.waitForSelector('#dkHandleSt.bad', { timeout: 8000 });
  r.takenMsg = await p.textContent('#dkHandleSt'); r.suggest = await p.$$eval('#dkSug button', a => a.length);
  const hv = 'tkhv' + rnd(); r.hv = hv;
  await p.fill('#dkHandle', 'TK HV ' + hv.slice(4)); // tự đổi thành chữ thường, khoảng trắng thành dấu chấm
  r.normalized = await p.inputValue('#dkHandle');
  await p.fill('#dkHandle', hv); await p.waitForSelector('#dkHandleSt.ok', { timeout: 8000 });
  await p.fill('#dkTen', 'Lan Thử');
  await p.click('#dkZ label:nth-child(3)');
  await p.fill('#dkPin', '482913'); await p.fill('#dkPin2', '482913');
  await p.check('#dk16');
  r.blockNoTerms = await (async () => { await p.click('#dkGo'); await p.waitForTimeout(300); return (await p.isVisible('#dkErr')) && /điều khoản/.test(await p.textContent('#dkErr')); })();
  await p.check('#dkOk'); await p.click('details.terms summary');
  r.terms = await p.textContent('details.terms');
  r.preview = await p.textContent('#pvHandle');
  await shot('tk-dangky', true);
  await p.click('#dkGo');
  await vis('#kpOv'); await p.waitForTimeout(900);
  const code1 = (await p.textContent('#kpCode')).trim(); r.code1 = /^[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/.test(code1);
  r.kpLocked = await p.isDisabled('#kpNext');
  await shot('tk-makhoiphuc');
  await p.click('#kpCopy'); await p.waitForTimeout(200);
  r.copied = (await p.evaluate(() => navigator.clipboard.readText().catch(() => ''))) === code1;
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#kpDl')]);
  r.txtName = dl.suggestedFilename(); r.txtHasCode = fs.readFileSync(await dl.path(), 'utf8').includes(code1);
  await p.check('#kpSaved'); await p.click('#kpNext'); await vis('#v-hs');
  await p.waitForFunction(() => document.querySelector('#stTong').textContent === '30' && /^#\d+$/.test(document.querySelector('#stHang').textContent), null, { timeout: 15000 });
  r.profile = await p.evaluate(() => ({ name: document.querySelector('#hsName').textContent, handle: document.querySelector('#hsHandle').textContent, tuan: document.querySelector('#stTuan').textContent, hang: document.querySelector('#stHang').textContent, chase: document.querySelector('#hsChase').textContent, chips: document.querySelector('#hsChips').textContent, next: document.querySelector('#hsNext').textContent, quick: [...document.querySelectorAll('.quick a:not([hidden])')].map(a => a.getAttribute('href')) }));
  await p.waitForTimeout(1600);
  await shot('tk-hoso');

  /* D. Nhóm: giáo viên (tạo qua API) mời bằng link #nhom/MA */
  let [, mm] = await api('/api/quan-tri/ma-moi', { method: 'POST', headers: AK, body: { vai: 'gv', so: 2 } });
  const [, gvA] = await api('/api/tk', { method: 'POST', body: { handle: 'tkgva' + rnd(), ten: 'Cô Mai Thử', pin: '482913', vai: 'gv', avatar: 4, du_16: true, dong_y: true, ma_moi: mm.ma[0] } });
  const [, g1] = await api('/api/nhom', { method: 'POST', headers: tk(gvA.token), body: { ten: 'Lớp thử tối thứ 5' } });
  await hash('#nhom/' + g1.nhom.ma); await p.waitForTimeout(400);
  r.joinPrefill = await p.inputValue('#joinMa') === g1.nhom.ma;
  await p.click('#joinGo'); await p.waitForFunction(t => document.querySelector('#grpList').textContent.includes(t), g1.nhom.ten, { timeout: 10000 });
  r.joined = true; r.boardLink = await p.$eval('#grpList a.btn', a => a.getAttribute('href'));

  /* E. Đổi tên + con giáp */
  await p.click('#edBox summary'); await p.fill('#edTen', 'Lan Đổi Tên'); await p.click('#edZ label:nth-child(6)'); await p.click('#edGo');
  await p.waitForFunction(() => document.querySelector('#hsName').textContent === 'Lan Đổi Tên', null, { timeout: 10000 });
  r.edited = await p.evaluate(() => JSON.parse(localStorage.getItem('bk_acc_v1')).tk.avatar === 5);

  /* F. Đăng xuất → sai PIN → đăng nhập */
  await p.click('#btnOut'); await vis('#v-dn');
  expectFail = /status of 401/;
  await p.fill('#dnHandle', '@' + hv); await p.fill('#dnPin', '111112'); await p.click('#dnGo');
  await vis('#dnErr'); r.loginErr = await p.textContent('#dnErr'); await p.waitForTimeout(200); expectFail = null;
  await shot('tk-dangnhap');
  await p.fill('#dnPin', '482913'); await p.click('#dnGo'); await vis('#v-hs');
  await p.waitForFunction(h => document.querySelector('#hsHandle').textContent === '@' + h, hv, { timeout: 10000 }); r.loginOk = true;

  /* G. Giáo viên đăng ký bằng mã mời → tạo lớp */
  await p.click('#btnOut'); await vis('#v-dn');
  await hash('#dang-ky'); await vis('#v-chon'); await p.click('.role.r-gv'); await vis('#v-dk'); await p.waitForTimeout(600);
  r.gvMoiField = await p.isVisible('#dkMoi');
  const gv = 'tkgv' + rnd();
  await p.fill('#dkHandle', gv); await p.fill('#dkTen', 'Thầy Nam Thử'); await p.click('#dkZ label:nth-child(5)');
  await p.fill('#dkPin', '582914'); await p.fill('#dkPin2', '582914'); await p.fill('#dkMoi', mm.ma[1].toLowerCase());
  await p.check('#dk16'); await p.check('#dkOk'); await p.click('#dkGo');
  await contAfterKp();
  await vis('#fNew'); r.gvPending = await p.isVisible('#hsPend');
  await p.fill('#newTen', 'Lớp HSK1 tối thứ 3'); await p.click('#newGo');
  await p.waitForSelector('#newOut .bigcode span', { timeout: 10000 }); await p.waitForTimeout(1200);
  r.newCode = await p.$$eval('#newOut .bigcode span', a => a.map(x => x.textContent).join(''));
  r.newShare = await p.textContent('#newOut .link2');
  r.newBoard = await p.$eval('#newOut a.btn', a => a.getAttribute('href'));
  await p.waitForFunction(c => [...document.querySelectorAll('#grpList .gcode')].some(x => x.textContent === c), r.newCode, { timeout: 10000 });
  await p.locator('#newOut').scrollIntoViewIfNeeded();
  await shot('tk-nhom');

  /* H. Doanh nghiệp chờ duyệt → tự xoá */
  const dnH = 'tkdn' + rnd();
  const [, dn] = await api('/api/tk', { method: 'POST', body: { handle: dnH, ten: 'Chị Hoa Thử', pin: '672915', vai: 'dn', avatar: 9, du_16: true, dong_y: true, ten_dn: 'Khách sạn Thử Nghiệm' } });
  await p.evaluate(d => localStorage.setItem('bk_acc_v1', JSON.stringify({ token: d.token, tk: d.tk, luc: Date.now() })), dn);
  await p.goto(PAGE); await vis('#v-hs'); await vis('#hsPend');
  r.dnPend = await p.textContent('#hsPend'); r.dnNoCreate = await p.isHidden('#fNew');
  await p.waitForTimeout(800); await shot('tk-chouyet');
  await p.click('#delBox summary'); await p.fill('#delPin', '672915'); await p.check('#delOk'); await p.click('#delGo');
  await vis('#v-chon');
  const [, chk] = await api('/api/tk/ten/' + dnH); r.deleted = chk.con_trong === true;

  /* I. Khôi phục PIN */
  await hash('#khoi-phuc'); await vis('#v-khoi');
  await p.fill('#khHandle', hv); await p.fill('#khCode', code1.replace(/-/g, '').toLowerCase()); await p.fill('#khPin', '739182'); await p.fill('#khPin2', '739182');
  await p.click('#khGo');
  const k2 = await contAfterKp(); r.code2New = /^[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/.test(k2.code) && k2.code !== code1; r.kp2Locked = k2.dis;
  await p.click('#btnOut'); await vis('#v-dn');
  await p.fill('#dnHandle', hv); await p.fill('#dnPin', '739182'); await p.click('#dnGo'); await vis('#v-hs');
  r.newPinLogin = (await p.textContent('#hsHandle')) === '@' + hv;
  // dọn: xoá tài khoản thử (trừ học viên để top.js không cần)
  await api('/api/tk/toi', { method: 'DELETE', headers: tk(gvA.token), body: { pin: '482913' } });

  /* J. Máy chủ chưa cập nhật */
  const ctx2 = await b.newContext({ viewport: { width: W, height: H } });
  await ctx2.addInitScript(() => { window.BK_ACC_API = 'http://127.0.0.1:8765'; });
  ctx2.on('request', q => { if (!OK_HOSTS.test(q.url())) ext.push(q.url()); });
  const errs2 = [], q = await ctx2.newPage();
  q.on('console', m => { if (m.type() === 'error') errs2.push(m.text()); }); q.on('pageerror', e => errs2.push('PAGE ' + e.message));
  await q.route('http://127.0.0.1:8765/api/suc-khoe', rt => rt.fulfill({ json: { ok: true, luc: Date.now() } })); // giống máy chủ thật trước khi deploy bản mới
  await q.goto(PAGE + '#dang-ky/hv'); await q.waitForSelector('#off', { state: 'visible', timeout: 10000 });
  r.offDisabled = await q.$eval('#fDk fieldset', f => f.disabled);
  r.offText = await q.textContent('#off');
  await q.evaluate(() => localStorage.setItem('bk_acc_v1', JSON.stringify({ token: 'tk_' + '0'.repeat(16) + '.' + '0'.repeat(48), tk: { id: '0'.repeat(16), handle: 'ban.cu', ten: 'Bạn Cũ', vai: 'hv', trang_thai: 'ok', avatar: 2, xp_tong: 240, xp_tuan: 30, chuoi: 3 }, luc: Date.now() })));
  await q.goto(PAGE); await q.waitForSelector('#off', { state: 'visible' }); await q.waitForSelector('#v-hs', { state: 'visible' });
  r.offProfile = await q.textContent('#hsName');
  await q.waitForTimeout(1200);
  r.screens['tk-off'] = await audit(q); await q.screenshot({ path: `${OUT}/tk-off-${W}.png` });
  await q.unroute('http://127.0.0.1:8765/api/suc-khoe');
  const q2 = await ctx2.newPage(), errs404 = [];
  q2.on('console', m => { if (m.type() === 'error') errs404.push(m.text()); }); q2.on('pageerror', e => errs404.push('PAGE ' + e.message));
  await q2.evaluate(() => 0); await q2.goto(PAGE); await q2.waitForSelector('#off', { state: 'visible', timeout: 10000 });
  r.off404 = true; r.errs404 = errs404.filter(t => !/Failed to load resource.*404/.test(t));
  await ctx2.close();

  r.errs = errs.concat(errs2); r.ext = ext;
  const scr = Object.entries(r.screens).filter(([, a]) => a.bad.length || a.hscroll);
  r.badScreens = scr;
  r.ok = r.roles.join() === 'hv,gv,dn' && /đã có/.test(r.takenMsg) && r.suggest > 0 && r.normalized === 'tk.hv.' + hv.slice(4) && r.blockNoTerms && /email/.test(r.terms) && r.preview === '@' + hv
    && r.code1 && r.kpLocked && r.copied && /\.txt$/.test(r.txtName) && r.txtHasCode
    && r.profile.handle === '@' + hv && r.profile.tuan === '30' && /Đã điểm danh/.test(r.profile.chips) && r.profile.quick.includes('../lop/#vao') && r.profile.quick.includes('../top/')
    && r.joinPrefill && r.boardLink === '../top/#nhom/' + g1.nhom.ma && r.edited && /Sai/.test(r.loginErr) && r.loginOk
    && r.gvMoiField && !r.gvPending && /^[A-Z2-9]{6}$/.test(r.newCode) && r.newShare.includes('https://baokhua.com/tai-khoan/#nhom/' + r.newCode) && r.newBoard === '../top/#nhom/' + r.newCode
    && /chờ Bảo duyệt/.test(r.dnPend) && r.dnNoCreate && r.deleted && r.code2New && r.kp2Locked && r.newPinLogin
    && r.offDisabled && /đang cập nhật/.test(r.offText) && r.offProfile === 'Bạn Cũ' && !r.errs404.length
    && r.expectedFails.length <= 1 && !scr.length && !r.errs.length && !ext.length;
  console.log(JSON.stringify(r)); await b.close(); process.exit(r.ok ? 0 : 1);
})().catch(e => { console.error(e); process.exit(1); });
