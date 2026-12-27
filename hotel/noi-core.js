/* =====================================================================
   MÁY CHẤM NÓI TIẾNG TRUNG · chạy trọn trên máy người học, không gửi giọng đi đâu
   Mô hình: zipformer 3,3 triệu tham số (k2-fsa/sherpa-onnx, học từ WenetSpeech, giấy phép Apache 2.0),
   ký hiệu là phụ âm đầu + vần CÓ THANH ĐIỆU nên chấm được từng thanh. Chạy bằng onnxruntime-web (MIT).
   Cách chấm: trải câu đúng lên tiếng nói (forced alignment), ở mỗi âm tiết so xác suất
   phụ âm đầu / vần / thanh điệu đúng với những âm khác mà tai người Trung có thể nghe ra.
   Dùng trong Worker (noi-may.js) và trong Node (tools/noi, tools/test/noi-cham.js).
   ===================================================================== */
(function (root) {
  'use strict';
  const SR = 16000, HOP = 160, WIN = 400, NFFT = 512, NMEL = 80, CHUNK = 45, SHIFT = 32, V = 197;

  /* ---------- đổi tần số lấy mẫu về 16 kHz (lọc sinc có cửa sổ, chạy theo từng mẩu) ---------- */
  function Resample(from) {
    const r = from / SR, half = 16, cut = Math.min(1, 1 / r) * .94, w = Math.ceil(half * Math.max(1, r));
    let buf = new Float32Array(w), pos = w, base = 0;   // đệm w mẫu 0 ở đầu
    return function (x) {
      const b = new Float32Array(buf.length + x.length); b.set(buf); b.set(x, buf.length); buf = b;
      const out = []; if (from === SR) { const y = buf.slice(w); buf = buf.slice(buf.length - w); return y; }
      while (pos + w + 1 < buf.length) {
        const i0 = Math.floor(pos), f = pos - i0; let s = 0, n = 0;
        for (let k = -w + 1; k <= w; k++) { const d = k - f, a = Math.PI * d * cut, h = (Math.abs(d) < 1e-9 ? 1 : Math.sin(a) / a) * (.5 + .5 * Math.cos(Math.PI * Math.max(-1, Math.min(1, d / w)))); s += buf[i0 + k] * h; n += h; }
        out.push(s / n); pos += r;
      }
      const cutN = Math.max(0, Math.floor(pos) - w - 1); if (cutN) { buf = buf.slice(cutN); pos -= cutN; }
      return Float32Array.from(out);
    };
  }

  /* ---------- 80 dải mel kiểu Kaldi ---------- */
  const PV = new Float64Array(WIN).map((_, i) => Math.pow(.5 - .5 * Math.cos(2 * Math.PI * i / (WIN - 1)), .85));
  const COS = new Float64Array(NFFT / 2).map((_, i) => Math.cos(2 * Math.PI * i / NFFT)), SIN = new Float64Array(NFFT / 2).map((_, i) => -Math.sin(2 * Math.PI * i / NFFT));
  const REV = new Uint16Array(NFFT); for (let i = 0, b = Math.log2(NFFT); i < NFFT; i++) { let r = 0; for (let k = 0; k < b; k++) if (i >> k & 1) r |= 1 << (b - 1 - k); REV[i] = r; }
  const MEL = (() => {
    const m = f => 1127 * Math.log(1 + f / 700), lo = m(20), hi = m(SR / 2 - 400), d = (hi - lo) / (NMEL + 1), bins = [];
    for (let j = 0; j < NMEL; j++) { const L = lo + j * d, C = L + d, R = C + d, a = []; let s = -1; for (let i = 0; i < NFFT / 2; i++) { const x = m(i * SR / NFFT); if (x > L && x < R) { if (s < 0) s = i; a.push(x <= C ? (x - L) / (C - L) : (R - x) / (R - C)); } } bins.push([s, Float64Array.from(a)]); }
    return bins;
  })();
  const re = new Float64Array(NFFT), im = new Float64Array(NFFT), pw = new Float64Array(NFFT / 2);
  /** x: 400 mẫu bắt đầu ở i0 của mảng a → ghi 80 số vào out[o..] */
  function melFrame(a, i0, out, o) {
    let mean = 0; for (let i = 0; i < WIN; i++) mean += a[i0 + i]; mean /= WIN;
    re.fill(0); im.fill(0);
    for (let i = 0; i < WIN; i++) { const c = a[i0 + i] - mean, p = (i ? a[i0 + i - 1] : a[i0]) - mean; re[REV[i]] = (c - .97 * p) * PV[i]; }
    for (let n = 2; n <= NFFT; n <<= 1) { const h = n >> 1, st = NFFT / n; for (let i = 0; i < NFFT; i += n) for (let j = 0; j < h; j++) { const wr = COS[j * st], wi = SIN[j * st], q = i + j + h, tr = re[q] * wr - im[q] * wi, ti = re[q] * wi + im[q] * wr, p = i + j; re[q] = re[p] - tr; im[q] = im[p] - ti; re[p] += tr; im[p] += ti; } }
    for (let i = 0; i < NFFT / 2; i++) pw[i] = re[i] * re[i] + im[i] * im[i];
    for (let j = 0; j < NMEL; j++) { const [s, w] = MEL[j]; let e = 0; for (let k = 0; k < w.length; k++) e += w[k] * pw[s + k]; out[o + j] = Math.log(Math.max(e, 1.1920929e-7)); }
  }

  /* ---------- đường giọng (cao độ) để vẽ so với mẫu ---------- */
  function caoDo(x) {
    const W = 512, lo = 36, hi = 228, H = HOP, n = Math.max(0, Math.floor((x.length - W - hi) / H)), f = new Float32Array(n), d = new Float32Array(hi + 1); let max = 1e-9;
    const en = new Float32Array(n); for (let t = 0; t < n; t++) { let e = 0; for (let i = 0; i < W; i++) e += x[t * H + i] ** 2; en[t] = e; if (e > max) max = e; }
    for (let t = 0; t < n; t++) {
      if (en[t] < max * .004) continue;
      const s = t * H; let cum = 0, best = 0, bv = .22;
      for (let l = 1; l <= hi; l++) { let v = 0; for (let i = 0; i < W; i += 2) { const q = x[s + i] - x[s + i + l]; v += q * q; } cum += v; d[l] = cum ? v * l / cum : 1; }
      for (let l = lo; l < hi; l++) if (d[l] < bv && d[l] <= d[l + 1]) { best = l; break; }
      if (!best) continue;
      const a = d[best - 1], b = d[best], c = d[best + 1], k = a - 2 * b + c, off = k ? .5 * (a - c) / k : 0; f[t] = SR / (best + Math.max(-.5, Math.min(.5, off)));
    }
    // bỏ điểm lẻ nhảy quãng tám
    const v = [...f].filter(Boolean).sort((a, b) => a - b), med = v[v.length >> 1] || 0; if (med) for (let t = 0; t < n; t++) if (f[t] && (f[t] > med * 2.1 || f[t] < med / 2.1)) f[t] = 0;
    return { f, med };
  }

  const lsm = (a, o) => { let m = -1e30, s = 0; for (let i = 0; i < V; i++) if (a[o + i] > m) m = a[o + i]; for (let i = 0; i < V; i++) s += Math.exp(a[o + i] - m); s = m + Math.log(s); const r = new Float32Array(V); for (let i = 0; i < V; i++) r[i] = a[o + i] - s; return r; };
  const DAU = /[\u0304\u0301\u030c\u0300]/g, bo = s => s.normalize('NFD').replace(DAU, '').normalize('NFC'), th = s => { const m = s.normalize('NFD').match(DAU); return m ? '\u0304\u0301\u030c\u0300'.indexOf(m[0]) + 1 : 0; };

  /* ---------- tai nghe thanh điệu ----------
     Bộ nghe ở trên học từ người bản ngữ nên hay "nghe hộ" thanh đúng theo ngữ cảnh. Hai lớp nhỏ này chỉ nghe thanh:
     một lớp đọc véc-tơ âm của bộ nghe, một lớp đọc đường cao độ. Dạy bằng 5.600 câu cố ý sai thanh của 174 giọng (hotel/NOI_NOTES.md). */
  const lop = (v, o, nI, nH) => { const s = n => v.subarray(o, o += n); return { nI, nH, tb: s(nI), co: s(nI), W: s(nI * nH), b: s(nH), U: s(nH * 4), c: s(4), het: o }; };
  function chayLop(m, x) {
    const z = new Float32Array(m.nI); for (let i = 0; i < m.nI; i++) z[i] = Math.max(-4, Math.min(4, (x[i] - m.tb[i]) / m.co[i]));
    const h = new Float32Array(m.nH); for (let j = 0; j < m.nH; j++) { let s = m.b[j]; for (let i = 0, k = j * m.nI; i < m.nI; i++) s += m.W[k + i] * z[i]; h[j] = s > 0 ? s : 0; }
    const y = [0, 0, 0, 0]; let M = -1e9; for (let t = 0; t < 4; t++) { let s = m.c[t]; for (let j = 0; j < m.nH; j++) s += m.U[t * m.nH + j] * h[j]; y[t] = s; if (s > M) M = s; }
    let T = 0; for (let t = 0; t < 4; t++) T += (y[t] = Math.exp(y[t] - M)); return y.map(a => a / T);
  }
  const NP = 8, noiSuy = (a, x) => { const i = Math.min(a.length - 1, Math.floor(x)), f = x - i; return f ? a[i] * (1 - f) + a[i + 1] * f : a[i]; };
  /** 42 số tả đường cao độ của từng âm tiết (khớp với lúc dạy) */
  function taCaoDo(q, k0, k) {
    const n = k.length, trong = () => k.map(() => new Float32Array(42)); if (!q || !q.med) return trong();
    const s = Array.from(q.f, f => f ? 12 * Math.log2(f / q.med) : null), K0 = k0.map(x => x * 4 - 30), K = k.map(x => x * 4 - 30), co = s.filter(x => x !== null), xep = co.slice().sort((a, b) => a - b); if (!co.length) return trong();
    const tb = co.reduce((a, b) => a + b, 0) / co.length, sd = Math.max(1.5, Math.sqrt(co.reduce((a, b) => a + (b - tb) ** 2, 0) / co.length)), hi = noiSuy(xep, .9 * (xep.length - 1)), lo = noiSuy(xep, .1 * (xep.length - 1));
    const D = k.map((_, i) => { let a = i ? (K[i - 1] + K0[i]) / 2 : K0[0] - 16, b = i + 1 < n ? (K[i] + K0[i + 1]) / 2 : K[i] + 20; a = Math.trunc(Math.max(0, a)); b = Math.trunc(Math.min(s.length, Math.max(b, a + 1))); const y = s.slice(a, b).filter(x => x !== null); return y.length < 4 ? null : { y: Array.from({ length: NP }, (_, j) => noiSuy(y, j * (y.length - 1) / (NP - 1))), L: y.length, du: b - a }; });
    return D.map((d, i) => { if (!d) return new Float32Array(42); const y = d.y, p = i ? D[i - 1] : null, x = i + 1 < n ? D[i + 1] : null;
      return Float32Array.from([...y, ...y.map(v => (v - lo) / (hi - lo + 1)), ...y.slice(1).map((v, j) => v - y[j]), y.reduce((a, b) => a + b, 0) / NP, Math.max(...y) - Math.min(...y), d.L / 20, d.L / Math.max(1, d.du), d.du / 20, sd, hi, lo, ...(p ? p.y.slice(-3) : [0, 0, 0]), ...(x ? x.y.slice(0, 3) : [0, 0, 0]), +!p, +!x, +(i === 0), +(i === n - 1), i / n]); });
  }

  /** ort: onnxruntime-web · mh: {enc, dec, joi, thanh} là ArrayBuffer/Uint8Array · bang: nội dung tokens.txt */
  async function tao(ort, mh, bang) {
    const tv = mh.thanh ? new Float32Array(mh.thanh.buffer ? mh.thanh.buffer.slice(mh.thanh.byteOffset, mh.thanh.byteOffset + mh.thanh.byteLength) : mh.thanh) : null, tA = tv && lop(tv, 0, 320, 64), tC = tv && lop(tv, tA.het, 42, 32);
    const op = { executionProviders: ['wasm'], graphOptimizationLevel: 'all' };
    const enc = await ort.InferenceSession.create(mh.enc, op), dec = await ort.InferenceSession.create(mh.dec, op), joi = await ort.InferenceSession.create(mh.joi, op);
    const T = {}, I = []; bang.split('\n').forEach(l => { const p = l.trim().split(/\s+/); if (p.length === 2 && +p[1] < V) { T[p[0].normalize('NFC')] = +p[1]; I[+p[1]] = p[0].normalize('NFC'); } });
    const INI = new Set('zh ch sh b p m f d t n l g k h j q x r z c s y w'.split(' ')), FAM = {}, VAN = [], DAUAM = [];
    I.forEach((s, i) => { if (!s || /^[<#A-Z○]/.test(s)) return; if (INI.has(s)) { DAUAM.push(i); return; } VAN.push(i); (FAM[bo(s)] = FAM[bo(s)] || []).push(i); });
    const dims = [[64, 96, 48, 128, 15], [32, 96, 48, 128, 15], [16, 96, 48, 128, 7], [8, 96, 96, 256, 7], [16, 96, 48, 128, 7], [32, 96, 48, 128, 15]];
    const f32 = d => new ort.Tensor('float32', new Float32Array(d.reduce((a, b) => a * b, 1)), d);
    function trangThai() {
      const s = {}; dims.forEach(([L, na, v, k, c], i) => { s['cached_key_' + i] = f32([L, 1, k]); s['cached_nonlin_attn_' + i] = f32([1, 1, L, na]); s['cached_val1_' + i] = f32([L, 1, v]); s['cached_val2_' + i] = f32([L, 1, v]); s['cached_conv1_' + i] = f32([1, 128, c]); s['cached_conv2_' + i] = f32([1, 128, c]); });
      s.embed_states = f32([1, 128, 3, 19]); s.processed_lens = new ort.Tensor('int64', new BigInt64Array(1), [1]); return s;
    }
    const decCtx = async cs => { const y = new BigInt64Array(cs.length * 2); cs.forEach((c, i) => { y[2 * i] = BigInt(c[0]); y[2 * i + 1] = BigInt(c[1]); }); return (await dec.run({ [dec.inputNames[0]]: new ort.Tensor('int64', y, [cs.length, 2]) }))[dec.outputNames[0]].data; };
    const noi = async (E, D, n) => (await joi.run({ encoder_out: new ort.Tensor('float32', E, [n, 320]), decoder_out: new ort.Tensor('float32', D, [n, 320]) }))[joi.outputNames[0]].data;

    /** một lượt nói: đẩy tiếng vào dần, máy tính luôn trong lúc người ta đang nói */
    function luot() {
      let st = trangThai(), pcm = [], len = 0, buf = new Float32Array(120 + 4800), feats = [], nF = 0, used = 0, outs = [], chain = Promise.resolve(), offs = 0;
      // buf bắt đầu ở mẫu −120 (khung đầu của Kaldi khi snip_edges = false), kèm 0,3 giây lặng trước tiếng nói
      function frames() { const list = []; while (nF * HOP - offs + WIN <= buf.length) { const o = new Float32Array(NMEL); melFrame(buf, nF * HOP - offs, o, 0); list.push(o); nF++; } feats.push(...list); const cut = nF * HOP - offs; if (cut > 16000) { buf = buf.slice(cut); offs += cut; } }
      function chunks() { while (used + CHUNK <= feats.length) { const x = new Float32Array(CHUNK * NMEL); for (let i = 0; i < CHUNK; i++) x.set(feats[used + i], i * NMEL); used += SHIFT; chain = chain.then(async () => { const r = await enc.run(Object.assign({ x: new ort.Tensor('float32', x, [1, CHUNK, NMEL]) }, st)); outs.push(r.encoder_out.data); const n = {}; for (const k in st) n[k] = r['new_' + k]; st = n; }); } }
      function them(x) { const b = new Float32Array(buf.length + x.length); b.set(buf); b.set(x, buf.length); buf = b; frames(); chunks(); }
      return {
        day(x) { pcm.push(x); len += x.length; them(x); },
        async xong() {
          them(new Float32Array(12800)); await chain;
          const E = new Float32Array(outs.reduce((a, b) => a + b.length, 0)); let o = 0; for (const a of outs) { E.set(a, o); o += a.length; }
          const p = new Float32Array(len); o = 0; for (const a of pcm) { p.set(a, o); o += a.length; }
          return { E, T: E.length / 320, pcm: p };
        },
      };
    }
    /** máy tự nghe, không biết trước câu nào */
    async function nghe(E, T) {
      const out = []; let c = [0, 0], D = (await decCtx([c])).slice(0, 320), G = 0;
      for (let t = 0; t < T; t++) {
        let l = lsm(await noi(E.slice(t * 320, t * 320 + 320), D, 1), 0), b = 0; for (let i = 1; i < V; i++) if (l[i] > l[b]) b = i;
        G += l[b]; if (b !== 0 && b !== 2) { out.push([t, I[b]]); c = [c[1], b]; D = (await decCtx([c])).slice(0, 320); }
      }
      return { ds: out, G };
    }
    /** trải câu (dãy ký hiệu) lên tiếng nói; trả về điểm khớp và khung của từng ký hiệu */
    async function trai(E, T, ids, nhan) {
      const U = ids.length, h = [0, 0].concat(ids), D = await decCtx(Array.from({ length: U + 1 }, (_, u) => [h[u], h[u + 1]])), L = [];
      for (let u = 0; u <= U; u++) { const d = new Float32Array(T * 320), s = D.slice(u * 320, u * 320 + 320); for (let t = 0; t < T; t++) d.set(s, t * 320); const z = await noi(E, d, T); L.push(Array.from({ length: T }, (_, t) => lsm(z, t * V))); }
      const S = Array.from({ length: T + 1 }, () => new Float64Array(U + 1).fill(-1e9)), B = Array.from({ length: T + 1 }, () => new Uint8Array(U + 1)); S[0][0] = 0;
      for (let t = 0; t < T; t++) for (let u = 0; u <= U; u++) {
        const a = S[t][u] + L[u][t][0]; let b = -1e9; if (u) { let m = -1e9; for (const k of nhan[u - 1]) m = Math.max(m, L[u - 1][t][k]); b = S[t][u - 1] + m; }
        if (a >= b) S[t + 1][u] = a; else { S[t + 1][u] = b; B[t + 1][u] = 1; }
      }
      const em = Array(U); let u = U; for (let t = T; t > 0; t--) if (B[t][u]) em[--u] = t - 1;
      return { S: S[T][U], em, L };
    }
    /** chấm 1 câu. cau: kết quả BKNoi.cauCham() */
    async function cham(E, T, cau, q) {
      const ids = [], nhan = [], ref = [];
      cau.forEach((a, i) => a.kh.forEach((k, j) => {
        const cuoi = j === a.kh.length - 1; if (T0(k) === undefined && !(cuoi && FAM[bo(k)])) throw new Error('Thiếu ký hiệu ' + k);
        ids.push(T0(k) === undefined ? FAM[bo(k)][0] : T0(k)); ref.push([i, cuoi]);
        nhan.push(cuoi ? (a.t === 0 ? FAM[bo(k)] : FAM[bo(k)].filter(x => a.nhan.includes(th(I[x])))) : [T0(k)]);
      }));
      const r = await trai(E, T, ids, nhan), am = cau.map(a => ({ zh: a.zh, py: a.py, t: a.t, dau: null, van: 0, thanh: null, khung: 0 }));
      ids.forEach((id, j) => {
        const t = r.em[j], row = r.L[j][t], [i, cuoi] = ref[j], A = am[i], p = k => Math.exp(row[k]); let nb = 0; for (let k = 1; k < V; k++) nb += p(k);
        A.khung = t;
        if (!cuoi) { let b = id; for (const k of DAUAM) if (row[k] > row[b]) b = k; A.dau = p(id) / nb; if (b !== id) A.dauNghe = I[b]; if (A.khung0 === undefined) A.khung0 = t; return; }
        if (A.khung0 === undefined) A.khung0 = t;
        const fam = FAM[bo(I[id])]; let f = 0; for (const k of fam) f += p(k); A.van = f / nb;
        let bv = null; for (const k of VAN) if (!fam.includes(k) && (bv === null || row[k] > row[bv])) bv = k; if (p(bv) > f) A.vanNghe = bo(I[bv]);
        const pt = [0, 0, 0, 0, 0]; for (const k of fam) pt[th(I[k])] += p(k) / f; A.pt = pt.map(x => +x.toFixed(3));
        if (A.t) { A.thanh = cau[i].nhan.reduce((s, q) => s + pt[q], 0); const m = pt.indexOf(Math.max(...pt)); if (!cau[i].nhan.includes(m)) A.thanhNghe = m; }
      });
      if (tv) {
        const cd = taCaoDo(q, am.map(a => a.khung0), am.map(a => a.khung));
        am.forEach((a, i) => {
          if (!a.t) return; const p = chayLop(tA, E.subarray(a.khung * 320, a.khung * 320 + 320)), c = chayLop(tC, cd[i]);
          let g = p.map((v, t) => .7 * Math.log(v + 1e-3) + .3 * Math.log(c[t] + 1e-3)).map(Math.exp), S = g.reduce((a, b) => a + b, 0);
          g = g.map((v, t) => Math.exp(.8 * Math.log(v / S + 1e-3) + .2 * Math.log(a.pt[t + 1] + 1e-3))); S = g.reduce((a, b) => a + b, 0); g = g.map(v => v / S);
          a.thanh = cau[i].nhan.reduce((s, t) => s + g[t - 1], 0); const m = g.indexOf(Math.max(...g)) + 1; if (cau[i].nhan.includes(m)) delete a.thanhNghe; else a.thanhNghe = m;
        });
      }
      return { S: r.S, n: ids.length, am };
    }
    const T0 = k => T[k.normalize('NFC')];
    /** nghe xong, so với vài câu có thể: trả về câu khớp nhất, chi tiết từng âm tiết, và máy đã nghe ra gì */
    async function xet(E, n, caus, q) {
      const g = await nghe(E, n), kq = []; for (const c of caus) kq.push(Object.assign(await cham(E, n, c, q), {}));
      kq.forEach(k => { k.lech = (k.S - g.G) / k.n; });   // 0 = khớp hoàn toàn, càng âm càng xa
      let b = 0; kq.forEach((k, i) => { if (k.lech > kq[b].lech) b = i; });
      return { nghe: g.ds.map(x => x[1]), so: g.ds.length, chon: b, kq };
    }
    return { luot, nghe, cham, xet, T, I };
  }
  /* ---------- từ xác suất ra điểm và lỗi ----------
     tin: độ tin của từng âm tiết [âm, thanh] đo trên 8 giọng bản ngữ (noi/mau.js); chỗ máy chấm không chắc thì không bắt lỗi. */
  const NGUONG = { lech: -3.2, dau: [.04, .5], thanh: [.08, .5], sai: .3, lo: .72 };
  const kep = x => Math.max(0, Math.min(1, x));
  function diemCau(k, tin) {
    const f = (p, [a, b]) => kep((p - a) / (b - a)), am = k.am.map((a, i) => {
      const t = (tin && tin[i]) || [1, 1], d = a.dau === null ? null : f(a.dau, NGUONG.dau), v = f(a.van, NGUONG.dau), th = a.thanh === null || t[1] < .7 ? null : f(a.thanh, NGUONG.thanh);
      let am = d === null ? v : Math.min(d, v) * .7 + (d + v) / 2 * .3; const chac = t[0] >= .7; if (!chac) am = Math.max(am, .75);
      const x = { zh: a.zh, py: a.py, t: a.t, khung: a.khung, amS: am, thS: th, d: Math.min(am, th === null ? 1 : th) };
      if (x.d < NGUONG.lo) { if (th !== null && th <= am) { x.loi = 'thanh'; x.ra = a.thanhNghe; } else if (d !== null && d <= v) { x.loi = 'dau'; x.ra = a.dauNghe; } else { x.loi = 'van'; x.ra = a.vanNghe; } }
      x.muc = x.d < NGUONG.sai ? 0 : x.d < NGUONG.lo ? 1 : 2; return x;
    });
    const tb = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 1, ro = tb(am.map(a => a.amS)), thanh = tb(am.filter(a => a.thS !== null).map(a => a.thS));
    return { hieu: k.lech > NGUONG.lech, tong: Math.max(0, Math.round(100 * (ro * .5 + thanh * .5) - 4 * am.filter(a => a.muc === 0).length)), ro: Math.round(ro * 100), thanh: Math.round(thanh * 100), am };
  }
  const api = { tao, Resample, caoDo, diemCau, NGUONG, SR };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.BKNoiCore = api;
})(typeof self !== 'undefined' ? self : this);
