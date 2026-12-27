/* Đo độ tin của máy chấm ở từng âm tiết bằng giọng bản ngữ: chỗ nào giọng chuẩn mà máy còn chấm sai thì noi.html không bắt lỗi người học.
   1) python3 tools/noi/tieng.py <thư mục kokoro> --tin <thư mục ra>     (7 giọng × mọi câu của người học, khoảng 5 phút)
   2) node tools/noi/do-tin.js <thư mục ra> [--them]   → tools/noi/tin.json (--them: chỉ thêm hoặc thay câu có trong thư mục)       3) node tools/noi/mau.js */
'use strict';
const fs = require('fs'), path = require('path'), { moMay, pcm, HOTEL } = require('./may.js');
(async () => {
  const D = require(path.join(HOTEL, 'noi-data.js')), C = require(path.join(HOTEL, 'noi-core.js')), m = await moMay(), DIR = process.argv[2], CAU = {}, T = {};
  for (const k in D.CANH) D.CANH[k].luot.forEach(l => l.chon.forEach(c => { CAU[c.id] = c; }));
  for (const f of fs.readdirSync(DIR).filter(f => /\.wav$/.test(f))) {
    const id = f.replace(/^ok_/, '').split('_')[0]; if (!CAU[id]) continue; const x = pcm(path.join(DIR, f)), l = m.luot(); l.day(x); const r = await l.xong(), k = await m.xet(r.E, r.T, [D.cauCham(CAU[id])], C.caoDo(x));
    (T[id] = T[id] || []).push(k.kq[0].am.map(a => [Math.min(a.dau === null ? 1 : a.dau, a.van), a.thanh === null ? 1 : a.thanh]));
  }
  const cu = path.join(__dirname, 'tin.json'), tb = a => +(a.reduce((x, y) => x + y, 0) / a.length).toFixed(2), out = process.argv.includes('--them') && fs.existsSync(cu) ? JSON.parse(fs.readFileSync(cu, 'utf8')) : {}; for (const id of Object.keys(out)) if (!CAU[id]) delete out[id]; for (const id in T) out[id] = T[id][0].map((_, i) => [tb(T[id].map(v => v[i][0])), tb(T[id].map(v => v[i][1]))]);
  fs.writeFileSync(path.join(__dirname, 'tin.json'), JSON.stringify(out).replace(/\]\],/g, ']],\n') + '\n'); console.log(Object.keys(out).length, 'câu');
})();
