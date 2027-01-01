// Kiểm tài khoản + XP + bảng đua top. Chạy khi `wrangler dev` đang chạy ở cổng 8787 với
//   --var ADMIN_KEY:thu-nghiem-cuc-bo-khong-dung-that-1234 --var DK_MOI_GIO:200
// (DK_MOI_GIO nới giới hạn đăng ký theo IP cho bài kiểm; trên máy chủ thật mặc định 8/giờ).
const B = 'http://127.0.0.1:8787', W = 'ws://127.0.0.1:8787', AK = {'x-admin-key': 'thu-nghiem-cuc-bo-khong-dung-that-1234'};
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('ok  ', m); };
const j = async (p, o = {}) => { const r = await fetch(B + p, {...o, body: o.body && JSON.stringify(o.body), headers: {'content-type': 'application/json', ...(o.headers || {})}}); return [r.status, await r.json().catch(() => null)]; };
const auth = t => ({Authorization: 'Bearer ' + t});
const wait = ms => new Promise(r => setTimeout(r, ms));
const rnd = () => Math.random().toString(36).slice(2, 7).replace(/\d/g, 'x');
const H = n => 'thu' + n + rnd();

let [s, b] = await j('/api/suc-khoe'); ok(s === 200 && b.tk === 1, 'máy chủ báo có tài khoản');
[s, b] = await j('/api/tk/ten/ab'); ok(s === 200 && !b.con_trong, 'biệt danh quá ngắn bị từ chối');
[s, b] = await j('/api/tk/ten/baokhua_fake'); ok(!b.con_trong, 'biệt danh giả Bảo bị chặn');
[s, b] = await j('/api/tk/ten/an0912345678'); ok(!b.con_trong, 'biệt danh chứa số điện thoại bị chặn');
const base = {ten: 'Lan Thử', pin: '482913', vai: 'hv', avatar: 3, du_16: true, dong_y: true};
[s, b] = await j('/api/tk', {method: 'POST', body: {...base, handle: H('a'), pin: '123456'}}); ok(s === 400, 'PIN dễ đoán bị từ chối');
[s, b] = await j('/api/tk', {method: 'POST', body: {...base, handle: H('a'), du_16: false}}); ok(s === 400, 'thiếu xác nhận 16+ bị từ chối');
[s, b] = await j('/api/tk', {method: 'POST', body: {...base, handle: H('a'), ten: 'Gọi 0912345678'}}); ok(s === 400, 'tên hiển thị có số điện thoại bị từ chối');
const hv = [];
for (let i = 0; i < 4; i++) {
  [s, b] = await j('/api/tk', {method: 'POST', body: {...base, handle: H('hv' + i), ten: 'Học viên ' + i, avatar: i}});
  ok(s === 201 && /^tk_[a-f0-9]{16}\.[a-f0-9]{48}$/.test(b.token) && /^[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/.test(b.ma_khoi_phuc) && b.tk.xp_tong === 20 && b.tk.trang_thai === 'ok', 'tạo học viên ' + i + ' (+20 XP chào mừng)');
  hv.push(b);
}
[s, b] = await j('/api/tk/ten/' + hv[0].tk.handle); ok(!b.con_trong, 'biệt danh đã dùng báo bận');
[s, b] = await j('/api/tk', {method: 'POST', body: {...base, handle: hv[0].tk.handle}}); ok(s === 409, 'trùng biệt danh 409');
// Đăng nhập, khoá khi sai 5 lần
[s, b] = await j('/api/tk/dang-nhap', {method: 'POST', body: {handle: '@' + hv[1].tk.handle, pin: '482913'}}); ok(s === 200 && b.token && b.tk.handle === hv[1].tk.handle, 'đăng nhập bằng @biệt danh + PIN');
for (let i = 0; i < 5; i++) [s, b] = await j('/api/tk/dang-nhap', {method: 'POST', body: {handle: hv[3].tk.handle, pin: '000001'}});
ok(s === 401 && /15 phút/.test(b.loi), 'sai 5 lần thì tạm khoá');
[s, b] = await j('/api/tk/dang-nhap', {method: 'POST', body: {handle: hv[3].tk.handle, pin: '482913'}}); ok(s === 423, 'đang khoá thì PIN đúng cũng chưa vào được');
// Khôi phục bằng mã khôi phục
[s, b] = await j('/api/tk/khoi-phuc', {method: 'POST', body: {handle: hv[3].tk.handle, ma_khoi_phuc: hv[3].ma_khoi_phuc.toLowerCase(), pin_moi: '739182'}});
ok(s === 200 && b.token && b.ma_khoi_phuc !== hv[3].ma_khoi_phuc, 'khôi phục PIN bằng mã khôi phục (mở khoá, đổi mã)');
[s] = await j('/api/tk/toi', {headers: auth(hv[3].token)}); ok(s === 401, 'phiên cũ hết hiệu lực sau khôi phục');
hv[3].token = b.token;
// Hồ sơ, điểm danh, tự học
[s, b] = await j('/api/tk/toi', {headers: auth(hv[0].token)}); ok(s === 200 && b.tk.handle === hv[0].tk.handle && Array.isArray(b.nhom), 'đọc hồ sơ của tôi');
[s, b] = await j('/api/tk/diem-danh', {method: 'POST', headers: auth(hv[0].token)}); ok(s === 200 && b.xp === 10 && b.chuoi === 1, 'điểm danh +10');
[s, b] = await j('/api/tk/diem-danh', {method: 'POST', headers: auth(hv[0].token)}); ok(b.xp === 0, 'điểm danh lần 2 trong ngày không cộng');
[s, b] = await j('/api/tk/tu-hoc', {method: 'POST', headers: auth(hv[0].token), body: {hotel: 40, xiao: 3}}); ok(s === 200 && b.xp === 110, 'tự học +110 (40 câu ×2 + 3 ván ×10)');
[s, b] = await j('/api/tk/tu-hoc', {method: 'POST', headers: auth(hv[0].token), body: {hotel: 100}}); ok(b.xp === 40, 'tự học chạm trần 150/ngày');
[s, b] = await j('/api/tk/toi', {method: 'PUT', headers: auth(hv[0].token), body: {ten: 'Lan Đổi Tên', avatar: 11}}); ok(s === 200 && b.tk.ten === 'Lan Đổi Tên' && b.tk.avatar === 11, 'đổi tên hiển thị + con giáp');
// Giáo viên chờ duyệt, mã mời
[s, b] = await j('/api/tk', {method: 'POST', body: {...base, handle: H('gv'), vai: 'gv', ten: 'Cô Mai'}}); ok(s === 201 && b.tk.trang_thai === 'cho', 'giáo viên không mã mời → chờ duyệt');
const gvCho = b;
[s, b] = await j('/api/nhom', {method: 'POST', headers: auth(gvCho.token), body: {ten: 'Lớp tối'}}); ok(s === 403, 'giáo viên chờ duyệt chưa tạo nhóm');
[s, b] = await j('/api/quan-tri/ma-moi', {method: 'POST', headers: AK, body: {vai: 'gv', so: 2}}); ok(s === 201 && b.ma.length === 2 && /^GV/.test(b.ma[0]), 'quản trị tạo mã mời giáo viên');
const moi = b.ma;
[s, b] = await j('/api/quan-tri/ma-moi', {method: 'POST', headers: {'x-admin-key': 'sai'}, body: {vai: 'gv'}}); ok(s === 403, 'sai khoá quản trị');
[s, b] = await j('/api/tk', {method: 'POST', body: {...base, handle: H('gv'), vai: 'gv', ten: 'Thầy Nam', ma_moi: moi[0]}}); ok(s === 201 && b.tk.trang_thai === 'ok' && b.tk.vai === 'gv', 'giáo viên có mã mời → duyệt ngay');
const gv = b;
[s, b] = await j('/api/tk', {method: 'POST', body: {...base, handle: H('gv'), vai: 'gv', ma_moi: moi[0]}}); ok(s === 400, 'mã mời dùng rồi bị từ chối');
[s, b] = await j('/api/tk', {method: 'POST', body: {...base, handle: H('dn'), vai: 'dn', ten: 'Chị Hoa', ten_dn: 'Khách sạn Thử'}}); ok(s === 201 && b.tk.trang_thai === 'cho' && b.tk.ten_dn === 'Khách sạn Thử', 'doanh nghiệp chờ duyệt');
const dn = b;
[s, b] = await j('/api/quan-tri/tk?trang_thai=cho', {headers: AK}); ok(s === 200 && b.ds.some(x => x.handle === dn.tk.handle), 'quản trị thấy danh sách chờ duyệt');
[s, b] = await j('/api/quan-tri/tk/' + dn.tk.id, {method: 'POST', headers: AK, body: {trang_thai: 'ok'}}); ok(s === 200, 'quản trị duyệt doanh nghiệp');
// Nhóm
[s, b] = await j('/api/nhom', {method: 'POST', headers: auth(gv.token), body: {ten: 'Lớp tối thứ 3'}}); ok(s === 201 && /^[A-Z2-9]{6}$/.test(b.nhom.ma) && b.nhom.loai === 'lop', 'giáo viên tạo lớp');
const lop = b.nhom.ma;
[s, b] = await j('/api/nhom', {method: 'POST', headers: auth(dn.token), body: {ten: 'Tổ lễ tân'}}); ok(s === 201 && b.nhom.loai === 'dn', 'doanh nghiệp tạo nhóm');
const to = b.nhom.ma;
[s, b] = await j('/api/nhom', {method: 'POST', headers: auth(hv[0].token), body: {ten: 'x'}}); ok(s === 403, 'học viên không tạo nhóm');
for (const x of hv.slice(0, 3)) [s, b] = await j('/api/nhom/vao', {method: 'POST', headers: auth(x.token), body: {ma: lop.toLowerCase()}});
ok(s === 200 && b.nhom.ten === 'Lớp tối thứ 3', '3 học viên vào lớp bằng mã');
await j('/api/nhom/vao', {method: 'POST', headers: auth(hv[0].token), body: {ma: to}});
await j('/api/nhom/vao', {method: 'POST', headers: auth(hv[3].token), body: {ma: to}});
[s, b] = await j('/api/nhom/vao', {method: 'POST', headers: auth(hv[0].token), body: {ma: 'ZZZZZZ'}}); ok(s === 404, 'mã nhóm sai 404');
[s, b] = await j('/api/tk/toi', {headers: auth(hv[0].token)}); ok(b.nhom.length === 2, 'hồ sơ liệt kê 2 nhóm đã vào');
// Phòng Lớp đua top: giáo viên đã duyệt mở phòng, 3 học viên đăng nhập + 1 khách
const open = u => new Promise((res, rej) => { const w = new WebSocket(u); w.q = []; w.onmessage = e => w.q.push(JSON.parse(e.data)); w.onopen = () => res(w); w.onerror = rej; });
const pin = '5' + String(Math.floor(Math.random() * 1e5)).padStart(5, '0'), key = 'c'.repeat(32);
const g = await open(`${W}/ws/${pin}?vai=gv&khoa=${key}`); await wait(150);
g.send(JSON.stringify({t: 'tk', tk: gv.token})); await wait(250);
ok(g.q.some(m => m.t === 'tk_ok' && m.chinh_thuc), 'phòng của giáo viên đã duyệt là phòng chính thức');
const ws = [];
for (let i = 0; i < 3; i++) { const w = await open(`${W}/ws/${pin}?vai=hs`); w.send(JSON.stringify({t: 'hello', from: 'hs-acc' + i, tk: hv[i].token})); ws.push(w); }
const khach = await open(`${W}/ws/${pin}?vai=hs`); khach.send(JSON.stringify({t: 'hello', from: 'hs-khach', tk: 'tk_' + '0'.repeat(16) + '.' + '0'.repeat(48)}));
await wait(400);
ok(ws.every(w => w.q.some(m => m.t === 'tk_ok')) && khach.q.some(m => m.t === 'tk_sai'), 'phòng nhận ra học viên đã đăng nhập, từ chối mã giả');
ok(!ws[0].q.some(m => m.t === 'tk'), 'tin tài khoản giáo viên không tới học viên');
ws[0].send(JSON.stringify({t: 'join', pid: 'hs-acc0', ten: 'Lan'})); await wait(200);
ok(g.q.some(m => m.t === 'join' && m.th === hv[0].tk.handle), 'giáo viên thấy @biệt danh của học viên đã đăng nhập');
const het = {t: 'het', n: 4, nq: 10, top: [], res: {'hs-acc0': [1, 9000, 9], 'hs-acc1': [2, 7000, 7], 'hs-acc2': [3, 5000, 999], 'hs-khach': [4, 100, 1], 'hs-ma': [1, 1, 1]}};
g.send(JSON.stringify({t: 'q', qi: 0})); await wait(100);
g.send(JSON.stringify(het)); await wait(800);
const xp = ws.map(w => (w.q.find(m => m.t === 'xp') || {}).xp);
ok(xp[0] === 5 + 90 + 30 && xp[1] === 5 + 70 + 20 && xp[2] === 5 + 100 + 10, 'hết trận cộng XP đúng luật (câu đúng bị chặn ở số câu): ' + xp.join(','));
ok(ws.every(w => w.q.find(m => m.t === 'het') && w.q.findIndex(m => m.t === 'het') < w.q.findIndex(m => m.t === 'xp')), 'học viên nhận kết quả trước rồi mới nhận XP');
ok(!khach.q.some(m => m.t === 'xp'), 'khách không đăng nhập không có XP');
g.send(JSON.stringify(het)); await wait(500);
ok(ws[0].q.filter(m => m.t === 'xp').length === 2 && ws[0].q.filter(m => m.t === 'xp')[1].xp === 0, 'gửi lại kết quả cùng trận không cộng lần 2');
g.send(JSON.stringify({t: 'q', qi: 0})); await wait(100); g.send(JSON.stringify(het)); await wait(600);
ok(ws[0].q.filter(m => m.t === 'xp')[2].xp > 0, 'trận mới trong cùng phòng được cộng');
// Phòng không chính thức: nửa XP
const pin2 = '6' + String(Math.floor(Math.random() * 1e5)).padStart(5, '0');
const g2 = await open(`${W}/ws/${pin2}?vai=gv&khoa=${'d'.repeat(32)}`); await wait(150);
const w3 = await open(`${W}/ws/${pin2}?vai=hs`); w3.send(JSON.stringify({t: 'hello', from: 'hs-acc3', tk: hv[3].token})); await wait(300);
g2.send(JSON.stringify({t: 'het', n: 1, nq: 10, res: {'hs-acc3': [1, 100, 4]}})); await wait(500);
ok((w3.q.find(m => m.t === 'xp') || {}).xp === Math.ceil((5 + 40) / 2), 'phòng không phải giáo viên đã duyệt: nửa XP, 1 người không có thưởng bục');
[g, g2, khach, w3, ...ws].forEach(w => w.close());
// Bảng đua top
[s, b] = await j('/api/top'); ok(s === 200 && b.pham_vi === 'tuan' && b.ds.length >= 4 && b.ds[0].xp >= b.ds[1].xp && !('id' in b.ds[0]), 'bảng tuần xếp giảm dần, không lộ mã tài khoản');
ok(!b.ds.some(x => x.vai !== 'hv'), 'bảng học viên không có giáo viên/doanh nghiệp');
ok(b.race && b.race.ngay.length === 7 && b.race.ds.length >= 3 && b.race.ds[0].theo_ngay.length === 7, 'dữ liệu đua theo ngày cho top');
ok(Array.isArray(b.gan_day) && b.gan_day.some(x => x.nguon === 'lop'), 'hoạt động gần đây có trận Lớp đua top');
[s, b] = await j('/api/top', {headers: auth(hv[1].token)}); ok(b.toi && b.toi.hang >= 1 && b.toi.handle === hv[1].tk.handle, 'bảng tuần trả hạng của tôi');
ok(b.toi.hang === 1 || (b.toi.tren && b.toi.can > 0), 'biết cần bao nhiêu XP để vượt người phía trên');
[s, b] = await j('/api/top?pham_vi=tat_ca'); ok(s === 200 && b.ds.length >= 4, 'bảng tất cả');
[s, b] = await j('/api/top?pham_vi=nhom&nhom=' + lop, {headers: auth(hv[0].token)}); ok(s === 200 && b.ds.length === 3 && b.nhom.ten === 'Lớp tối thứ 3', 'bảng lớp cho thành viên');
[s, b] = await j('/api/top?pham_vi=nhom&nhom=' + lop, {headers: auth(hv[3].token)}); ok(s === 403, 'người ngoài lớp không xem bảng lớp');
[s, b] = await j('/api/top?pham_vi=nhom&nhom=' + lop, {headers: auth(gv.token)}); ok(s === 200 && b.nhom.la_chu, 'giáo viên xem bảng lớp mình');
[s, b] = await j('/api/top?pham_vi=cac_nhom'); ok(s === 200 && b.ds.some(x => x.ten === 'Lớp tối thứ 3') && !('ma' in (b.ds[0] || {})), 'bảng các nhóm, không lộ mã nhóm');
// Rời nhóm, đăng xuất, xoá tài khoản
[s, b] = await j('/api/nhom/roi', {method: 'POST', headers: auth(hv[2].token), body: {ma: lop}}); ok(s === 200 && !b.da_xoa_nhom, 'học viên rời lớp');
[s, b] = await j('/api/tk/dang-xuat', {method: 'POST', headers: auth(hv[1].token)}); [s] = await j('/api/tk/toi', {headers: auth(hv[1].token)}); ok(s === 401, 'đăng xuất xoá phiên');
[s, b] = await j('/api/tk/toi', {method: 'DELETE', headers: auth(hv[2].token), body: {pin: '111112'}}); ok(s === 401, 'xoá tài khoản cần PIN đúng');
[s, b] = await j('/api/tk/toi', {method: 'DELETE', headers: auth(hv[2].token), body: {pin: '482913'}}); ok(s === 200, 'tự xoá tài khoản');
[s, b] = await j('/api/tk/ten/' + hv[2].tk.handle); ok(b.con_trong, 'biệt danh trống lại sau khi xoá');
[s, b] = await j('/api/quan-tri/tk/' + hv[0].tk.id, {method: 'POST', headers: AK, body: {trang_thai: 'khoa'}}); [s] = await j('/api/tk/toi', {headers: auth(hv[0].token)}); ok(s === 401, 'quản trị khoá tài khoản thì phiên hết');
console.log(bad ? bad + ' LỖI' : 'TẤT CẢ ĐẠT');
process.exit(bad ? 1 : 0);
