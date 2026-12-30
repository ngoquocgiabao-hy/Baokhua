/* Soát giọng mẫu và ghi hotel/noi/mau.js: mốc từng chữ (moc, để khớp miệng và sáng chữ), độ mở miệng của sếp theo thời gian (m, cho máy không có 3D), đường cao độ của câu mẫu (f, nửa cung),
   độ tin của máy chấm ở từng âm tiết (tin, đo trên các giọng bản ngữ; tệp JSON do tools/noi/do-tin.js ghi, không có thì coi như 1).
   Chạy sau tools/noi/tieng.py:   node tools/noi/mau.js     (cần ffmpeg; onnxruntime-web tải bằng npm, chỉ ra bằng biến ORT nếu không ở node_modules) */
'use strict';
const fs = require('fs'), path = require('path'), { moMay, pcm, HOTEL } = require('./may.js');
(async () => {
  const D = require(path.join(HOTEL, 'noi-data.js')), C = require(path.join(HOTEL, 'noi-core.js')), m = await moMay(), out = {}, xau = [];
  const tinF = path.join(__dirname, 'tin.json'), TIN = fs.existsSync(tinF) ? JSON.parse(fs.readFileSync(tinF, 'utf8')) : {};
  const doc = async (ma, c, sep) => {
    const x = pcm(path.join(HOTEL, 'noi/tieng', ma + '.mp3')), l = m.luot(); l.day(x); const r = await l.xong(), k = (await m.xet(r.E, r.T, [D.cauCham(c)])), kq = k.kq[0], o = { d: +(x.length / 16000).toFixed(2) };
    if (kq.lech < -1.6) xau.push(`${ma} ${c.zh} lệch ${kq.lech.toFixed(2)} máy nghe: ${k.nghe.join(' ')}`);
    o.moc = kq.am.map(a => a.khung * 4 - 30);
    if (sep) { const W = 1120, e = []; for (let i = 0; i < x.length; i += W) { let s = 0, z = 0; for (let j = i; j < Math.min(x.length, i + W); j++) { s += x[j] * x[j]; if (j > i && (x[j] > 0) !== (x[j - 1] > 0)) z++; } e.push([Math.sqrt(s / W), z / W]); } const M = Math.max(...e.map(a => a[0])); o.m = e.map(([a, z], i) => a < M * .12 ? 0 : z > .22 ? 1 : a > M * .55 ? 2 : i % 2 ? 1 : 3).join(''); }
    else { const q = C.caoDo(x); o.f = [...q.f].map(f => f ? +(12 * Math.log2(f / q.med)).toFixed(1) : null); if (TIN[ma]) o.tin = TIN[ma]; }
    out[ma] = o;
  };
  for (const k in D.CANH) { const q = D.CANH[k]; for (const l of q.luot) { if (l.sep) await doc(l.sep.a, l.sep, 1); for (const c of l.chon) { await doc(c.id, c, 0); if (c.dap) await doc(c.dap.a, c.dap, 1); } } for (const c of Object.values(q.ket || {})) await doc(c.a, c, 1); }
  for (const c of new Set([...D.HOI_LAI, ...Object.values(D.CANH).flatMap(q => q.hoi || [])])) await doc(c.a, c, 1);
  fs.writeFileSync(path.join(HOTEL, 'noi/mau.js'), '/* tự sinh bằng node tools/noi/mau.js, đừng sửa tay */\nvar BKNoiMau = {\n' + Object.entries(out).map(([k, v]) => `${JSON.stringify(k)}:${JSON.stringify(v)}`).join(',\n') + '\n};\n');
  console.log(Object.keys(out).length, 'câu', fs.statSync(path.join(HOTEL, 'noi/mau.js')).size, 'byte'); if (xau.length) console.log('Nên nghe lại:\n' + xau.join('\n'));
})();
