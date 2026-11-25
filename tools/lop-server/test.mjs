// Kiểm máy chủ: chạy khi `wrangler dev` đang chạy ở cổng 8787 với --var ADMIN_KEY:thu-nghiem-cuc-bo-khong-dung-that-1234
const B='http://127.0.0.1:8787', W='ws://127.0.0.1:8787';
let bad=0; const ok=(c,m)=>{ if(!c){bad++; console.log('FAIL',m)} else console.log('ok ',m) };
const j=async(p,o={})=>{const r=await fetch(B+p,{...o,headers:{'content-type':'application/json',...(o.headers||{})}});return [r.status, await r.json().catch(()=>null)]};
// API
let [s,b]=await j('/api/gv',{method:'POST',body:JSON.stringify({ten:'Cô Lan thử'})}); ok(s===400,'đăng ký thiếu đồng ý bị từ chối');
[s,b]=await j('/api/gv',{method:'POST',body:JSON.stringify({ten:'Cô Lan thử',dong_y:true})}); ok(s===201&&b.token,'đăng ký giáo viên');
const A={Authorization:'Bearer '+b.id+'.'+b.token};
const gt={id:'gtthu001',ten:'Giáo trình thử',ngon_ngu:'zh',bai:[{id:'b1',ten:'Bài 1',tu:[{id:'t1',han:'你好',py:'nǐ hǎo',nghia:'xin chào'}],cau:[]}]};
[s,b]=await j('/api/giao-trinh/gtthu001',{method:'PUT',headers:A,body:JSON.stringify({du_lieu:gt})}); ok(s===200,'lưu giáo trình');
[s,b]=await j('/api/giao-trinh',{headers:A}); ok(s===200&&b.ds.length===1&&b.ds[0].so_tu===1,'danh sách giáo trình');
[s,b]=await j('/api/giao-trinh',{headers:{Authorization:'Bearer 0000000000000000.'+'0'.repeat(48)}}); ok(s===401,'mã sai bị chặn');
let [s2,b2]=await j('/api/gv',{method:'POST',body:JSON.stringify({ten:'Thầy B',dong_y:true})}); const A2={Authorization:'Bearer '+b2.id+'.'+b2.token};
[s,b]=await j('/api/giao-trinh/gtthu001',{method:'PUT',headers:A2,body:JSON.stringify({du_lieu:gt})}); ok(s===403,'không ghi đè giáo trình người khác');
[s,b]=await j('/api/thong-ke',{method:'POST',headers:A,body:JSON.stringify({gt:'gtthu001',cau:[{k:'gtthu001:t1:nghia',luot:10,dung:7},{k:'khac:x',luot:1,dung:1}]})}); ok(s===200&&b.n===1,'thống kê câu');
[s,b]=await j('/api/thong-ke?gt=gtthu001',{headers:A}); ok(s===200&&b.tk['gtthu001:t1:nghia'][0]===10,'đọc thống kê');
[s,b]=await j('/api/quan-tri/xuat',{headers:{'x-admin-key':'sai'}}); ok(s===403,'quản trị sai khoá');
[s,b]=await j('/api/quan-tri/xuat',{headers:{'x-admin-key':'thu-nghiem-cuc-bo-khong-dung-that-1234'}}); ok(s===200&&b.giao_trinh.length>=1&&b.giao_trinh[0].du_lieu.bai,'quản trị xuất kho');
[s,b]=await j('/api/suc-khoe',{headers:{Origin:'https://evil.example'}}); ok(s===403,'chặn nguồn lạ');
// WebSocket
const open=(u)=>new Promise((res,rej)=>{const w=new WebSocket(u); const q=[]; w.q=q; w.onmessage=e=>q.push(JSON.parse(e.data)); w.onopen=()=>res(w); w.onerror=rej;});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const pin='4'+String(Math.floor(Math.random()*1e5)).padStart(5,'0'), key='a'.repeat(32), key2='b'.repeat(32);
const gv=await open(`${W}/ws/${pin}?vai=gv&khoa=${key}`); await wait(150); ok(gv.q.some(m=>m.t==='san_sang'),'giáo viên mở phòng');
const gv2=await open(`${W}/ws/${pin}?vai=gv&khoa=${key2}`); await wait(150); ok(gv2.q.some(m=>m.t==='pin_trung'),'PIN đang dùng thì báo trùng');
const h1=await open(`${W}/ws/${pin}?vai=hs`), h2=await open(`${W}/ws/${pin}?vai=hs`);
h1.send(JSON.stringify({t:'hello',from:'hs-aaaa1'})); h2.send(JSON.stringify({t:'hello',from:'hs-bbbb2'})); await wait(150);
ok(gv.q.filter(m=>m.t==='hello').length===2,'giáo viên nhận hello của 2 học sinh');
gv.send(JSON.stringify({t:'room',to:'hs-aaaa1',ten:'x'})); await wait(150);
ok(h1.q.some(m=>m.t==='room')&&!h2.q.some(m=>m.t==='room'),'tin riêng chỉ tới đúng 1 học sinh');
gv.send(JSON.stringify({t:'q',qi:0})); await wait(150); ok(h1.q.some(m=>m.t==='q')&&h2.q.some(m=>m.t==='q'),'tin chung tới cả lớp');
h2.send(JSON.stringify({t:'ans',pid:'hs-aaaa1',qi:0,chon:1})); await wait(150); ok(!gv.q.some(m=>m.t==='ans'&&m.pid==='hs-aaaa1'),'chặn học sinh giả danh bạn khác');
h2.send(JSON.stringify({t:'q',qi:9})); await wait(150); ok(!h1.q.some(m=>m.qi===9),'học sinh không gửi được tin của giáo viên');
h1.send(JSON.stringify({t:'ans',pid:'hs-aaaa1',qi:0,chon:2})); await wait(150); ok(gv.q.some(m=>m.t==='ans'&&m.pid==='hs-aaaa1'&&m.chon===2),'đáp án tới giáo viên');
h1.send('{"t":"ping"}'); await wait(150); ok(h1.q.some(m=>m.t==='pong'),'ping/pong tự động');
gv.close(); await wait(300); ok(h1.q.some(m=>m.t==='gv_mat'),'học sinh biết giáo viên mất kết nối');
const gv3=await open(`${W}/ws/${pin}?vai=gv&khoa=${key}`); await wait(200); ok(gv3.q.some(m=>m.t==='san_sang')&&h1.q.some(m=>m.t==='gv_lai'),'giáo viên nối lại cùng khoá');
h2.close(); await wait(200); ok(gv3.q.some(m=>m.t==='roi'&&m.pid==='hs-bbbb2'),'giáo viên biết học sinh rời');
gv3.send(JSON.stringify({t:'dong'})); await wait(200);
const gv4=await open(`${W}/ws/${pin}?vai=gv&khoa=${key2}`); await wait(200); ok(gv4.q.some(m=>m.t==='san_sang'),'đóng phòng thì PIN dùng lại được');
[gv4,h1,gv2].forEach(w=>{try{w.close()}catch(e){}});
// dọn dữ liệu thử
[s,b]=await j('/api/gv',{method:'DELETE',headers:A}); ok(s===200,'giáo viên tự xoá dữ liệu'); await j('/api/gv',{method:'DELETE',headers:A2});
[s,b]=await j('/api/giao-trinh',{headers:A}); ok(s===401,'sau khi xoá không còn tài khoản');
console.log(bad?('LỖI '+bad):'MÁY CHỦ OK'); process.exit(bad?1:0);
