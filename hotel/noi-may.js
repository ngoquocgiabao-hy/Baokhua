/* Worker của cảnh nói: tải máy chấm (khoảng 6,5 MB, lưu lại trên máy) và chấm giọng. Giọng nói không rời khỏi máy.
   Vào: {t:'tai'} · {t:'bat', sr} · {t:'am', d} · {t:'xong', caus} · {t:'huy'}
   Ra : {t:'tien', p} · {t:'san'} · {t:'kq', …} · {t:'loi', m} */
importScripts('noi/ort.wasm.min.js', 'noi-core.js');
const KHO = 'bk-noi-may-1', TEP = [['wasm', 'noi/ort-wasm-simd.wasm.gz', 2797], ['enc', 'noi/nghe-enc.onnx.gz', 2950], ['dec', 'noi/nghe-dec.onnx.gz', 628], ['joi', 'noi/nghe-joi.onnx.gz', 53], ['thanh', 'noi/thanh.bin', 93], ['bang', 'noi/nghe-bang.txt', 2]];
let may = null, hen = null, luot = null, doi = null;
const TONG = TEP.reduce((a, x) => a + x[2], 0), da = {};
const tien = () => postMessage({ t: 'tien', p: Math.min(.98, Object.values(da).reduce((a, b) => a + b, 0) / TONG) });
/** tệp lưu dạng .gz cho nhẹ (GitHub Pages không nén .onnx); máy chủ lỡ giải nén sẵn thì để nguyên */
async function moNen(b) {
  const u = new Uint8Array(b); if (u[0] !== 0x1f || u[1] !== 0x8b) return b;
  if (typeof DecompressionStream === 'function') return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  if (typeof fflate === 'undefined') importScripts('noi/fflate.min.js'); const r = fflate.gunzipSync(u); return r.buffer.slice(r.byteOffset, r.byteOffset + r.length);   // iPhone trước iOS 16.4
}
/** lấy từ bộ nhớ máy trước; chưa có thì tải và lưu */
async function lay([k, u, kb]) {
  let kho = null; try { kho = await caches.open(KHO); const h = await kho.match(u); if (h) { da[k] = kb; tien(); return await h.arrayBuffer(); } } catch (e) { kho = null; }
  const r = await fetch(u); if (!r.ok) throw new Error('Không tải được ' + u + ' (' + r.status + ')');
  let b;
  if (r.body && r.body.getReader) {
    const rd = r.body.getReader(), ms = []; let n = 0;
    for (;;) { const { done, value } = await rd.read(); if (done) break; ms.push(value); n += value.length; da[k] = kb * Math.min(1, n / kb / 1000); tien(); }
    const o = new Uint8Array(n); let i = 0; for (const m of ms) { o.set(m, i); i += m.length; } b = o.buffer;
  } else b = await r.arrayBuffer();
  da[k] = kb; tien(); b = await moNen(b);
  if (kho) try { await kho.put(u, new Response(b.slice(0), { headers: { 'Content-Type': 'application/octet-stream' } })); } catch (e) {}
  return b;
}
function tai() {
  return hen = hen || (async () => {
    const r = await Promise.all(TEP.map(lay)), [wasm, enc, dec, joi, thanh, bang] = r;
    ort.env.wasm.numThreads = 1; ort.env.wasm.proxy = false; ort.env.wasm.wasmPaths = { 'ort-wasm-simd.wasm': URL.createObjectURL(new Blob([wasm], { type: 'application/wasm' })) };
    may = await BKNoiCore.tao(ort, { enc: new Uint8Array(enc), dec: new Uint8Array(dec), joi: new Uint8Array(joi), thanh: new Uint8Array(thanh) }, new TextDecoder().decode(bang));
    // chạy nháp một mẩu để lần nói đầu không khựng
    const l = may.luot(); l.day(new Float32Array(1600)); await l.xong(); postMessage({ t: 'san' });
  })().catch(e => { hen = null; postMessage({ t: 'loi', m: String(e && e.message || e) }); });
}
onmessage = async ev => {
  const d = ev.data;
  if (d.t === 'tai') return tai();
  if (d.t === 'bat') { luot = { rs: BKNoiCore.Resample(d.sr), l: may ? may.luot() : null, cho: [] }; return; }
  if (d.t === 'am' && luot) { const x = luot.rs(d.d); if (!luot.l && may) { luot.l = may.luot(); luot.cho.forEach(y => luot.l.day(y)); luot.cho = []; } if (luot.l) luot.l.day(x); else luot.cho.push(x); return; }
  if (d.t === 'huy') { luot = null; return; }
  if (d.t === 'xong' && luot) {
    const L = luot; luot = null;
    try {
      if (!may) await tai(); if (!may) return;
      if (!L.l) { L.l = may.luot(); L.cho.forEach(y => L.l.day(y)); }
      const r = await L.l.xong(), f = BKNoiCore.caoDo(r.pcm), k = await may.xet(r.E, r.T, d.caus, f);
      postMessage({ t: 'kq', id: d.id, k, f0: f.f, med: f.med, pcm: r.pcm }, [r.pcm.buffer, f.f.buffer]);
    } catch (e) { postMessage({ t: 'loi', m: String(e && e.message || e) }); }
  }
};
