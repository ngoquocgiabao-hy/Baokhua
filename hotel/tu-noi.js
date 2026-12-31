/* Nói thử một câu bất kỳ và chấm ngay trên máy (từ điển, bài học từ). Dùng chung máy chấm với cảnh nói: noi-may.js, noi-core.js, noi-data.js.
   Giọng không rời khỏi máy. Lần đầu tải máy chấm khoảng 6,5 MB, sau đó lưu lại.
   BKTuNoi.thu({ zh, py, bao(chữ), trang(tên) }) → { tong, am:[{zh, py, muc, loi, ra, t}], loi:[…], pcm } hoặc null (không nghe thấy). Gọi lại lúc đang thu là dừng sớm. */
(function (root) {
  'use strict';
  const HAN = /[\u4e00-\u9fff]/;
  /** khoá tệp tiếng: băm FNV-1a, giống tools/tudien/ds.js */
  const khoa = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(36); };
  /** âm uốn lưỡi (一点儿 yìdiǎnr) chỉ là một âm tiết: bỏ chữ 儿 và chữ r cuối để số chữ khớp số âm */
  function cauNoi(zh, py) {
    (zh.match(/[A-Za-z]+/g) || []).forEach(l => { py = py.replace(new RegExp(l, 'i'), ' '); });   // WiFi, VIP: không chấm
    if (!/儿/.test(zh)) return { zh, py, doc: py };
    const z = zh.replace(/([^\u4e00-\u9fff]|^)?([\u4e00-\u9fff]?)儿(?!子)/g, (m, a, b) => b === '女' ? m : (a || '') + b);
    return { zh: z, py, doc: py.replace(/([^\s'“”,.?!:]{2,})r(?=[\s,.?!:”]|$)/g, '$1') };
  }
  const nap = src => new Promise((a, b) => { const s = document.createElement('script'); s.src = src; s.onload = a; s.onerror = () => b(new Error('Không tải được ' + src)); document.head.append(s); });
  let san = null; const chuanBi = () => san = san || Promise.all([root.BKNoi ? 0 : nap('noi-data.js'), root.BKNoiCore ? 0 : nap('noi-core.js')]).catch(e => { san = null; throw e; });

  const May = (() => {
    let w = null, cho = null, ok, hong, p = 0, xong = null, ma = 0, nghe = null;
    function tai() {
      if (cho) return cho; cho = new Promise((a, b) => { ok = a; hong = b; }); cho.catch(() => {});
      try { w = new Worker('noi-may.js'); } catch (e) { hong(e); return cho; }
      const loi = e => { hong(e); if (xong) { xong[1](e); xong = null; } cho = null; };
      w.onerror = e => loi(new Error(e.message || 'worker'));
      w.onmessage = e => { const d = e.data;
        if (d.t === 'tien') { p = d.p; if (nghe) nghe(p); } else if (d.t === 'san') { p = 1; if (nghe) nghe(1); ok(); }
        else if (d.t === 'kq') { if (xong && d.id === ma) { xong[0](d); xong = null; } } else if (d.t === 'loi') loi(new Error(d.m)); };
      w.postMessage({ t: 'tai' }); return cho;
    }
    return { tai, theo(f) { nghe = f; if (f) f(p); }, bat(sr) { w.postMessage({ t: 'bat', sr }); }, am(d) { w.postMessage({ t: 'am', d }, [d.buffer]); }, huy() { if (w) w.postMessage({ t: 'huy' }); },
      xong(cs) { return new Promise((a, b) => { xong = [a, b]; w.postMessage({ t: 'xong', id: ++ma, caus: cs }); }); } };
  })();

  const Mic = (() => {
    const LANG = `class T extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(2048);this.n=0}process(i){const x=i[0][0];if(x){for(let k=0;k<x.length;k++){this.b[this.n++]=x[k];if(this.n===2048){this.port.postMessage(this.b.slice(0));this.n=0}}}return true}}registerProcessor('bk-thu',T)`;
    let st = null, src = null, nut = null, ctx = null, coWk = false;
    const kieu = t => { try { if (navigator.audioSession) navigator.audioSession.type = t; } catch (e) {} };
    const co = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && (root.AudioContext || root.webkitAudioContext) && root.Worker && root.WebAssembly);
    function dong() { try { if (nut) { nut.onaudioprocess = null; if (nut.port) nut.port.onmessage = null; nut.disconnect(); } if (src) src.disconnect(); if (st) st.getTracks().forEach(t => t.stop()); } catch (e) {} st = src = nut = null; kieu('playback'); }
    async function mo(f) {
      dong(); if (!ctx) ctx = new (root.AudioContext || root.webkitAudioContext)(); kieu('play-and-record');
      st = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); if (ctx.state !== 'running') await ctx.resume(); src = ctx.createMediaStreamSource(st);
      if (ctx.audioWorklet && root.AudioWorkletNode) try { if (!coWk) { const u = URL.createObjectURL(new Blob([LANG], { type: 'text/javascript' })); await ctx.audioWorklet.addModule(u); URL.revokeObjectURL(u); coWk = true; } nut = new AudioWorkletNode(ctx, 'bk-thu', { numberOfOutputs: 1 }); nut.port.onmessage = e => f(e.data); } catch (e) { nut = null; }
      if (!nut) { nut = ctx.createScriptProcessor(2048, 1, 1); nut.onaudioprocess = e => f(new Float32Array(e.inputBuffer.getChannelData(0))); }
      src.connect(nut); const im = ctx.createGain(); im.gain.value = 0; nut.connect(im).connect(ctx.destination); return ctx.sampleRate;
    }
    return { co, mo, dong };
  })();

  /** một câu khuyên ngắn cho từng loại lỗi */
  const THANH = ['nhẹ', 'thanh 1', 'thanh 2', 'thanh 3', 'thanh 4'];
  function khuyen(a) {
    const D = root.BKNoi, V = D.VIET, ma = D.loiViet(a), dau = D.tach(a.py)[0];
    if (a.loi === 'thanh') return `${THANH[a.t]}${a.ra && a.ra !== a.t ? `, máy nghe ra ${THANH[a.ra]}` : ' chưa rõ'}. ${V[ma] || ''}`;
    if (a.loi === 'dau') return `âm đầu ${dau}${a.ra ? `, máy nghe ra ${a.ra}` : ' chưa rõ'}. ${V[ma] || 'Nghe mẫu rồi nói chậm lại.'}`;
    return `vần chưa rõ${a.ra ? `, máy nghe ra ${a.ra}` : ''}. ${V.van}`;
  }
  let dang = null, bo = false;
  /** bỏ lần thu đang dở (người dùng bấm nghe, đóng tấm từ…) */
  const huy = () => { if (dang) { bo = true; dang(); } };
  async function thu({ zh, py, bao = () => {}, trang = () => {} }) {
    if (dang) { dang(); return undefined; }
    if (!Mic.co()) throw Object.assign(new Error('khong-mic'), { ma: 'khong' });
    let dung; const het = new Promise(r => { dung = r; }); dang = dung; bo = false;
    try {
      trang('cho'); bao('Đang mở micro…'); await chuanBi(); May.tai();
      const c = cauNoi(zh, py), cau = root.BKNoi.cauCham(c); let on = .006, dem = 0, noi = 0, lang = 0, n = 0, coTieng = false, bat = false, nghe = true; const doi = [];
      const sr = await Mic.mo(x => {
        if (!nghe) return; let e = 0; for (let i = 0; i < x.length; i++) e += x[i] * x[i]; e = Math.sqrt(e / x.length); const s = x.length / srThat(); n += s;
        if (n < .25) on = Math.max(.004, Math.min(.03, dem++ ? (on + e) / 2 : e)); const co = e > Math.max(.012, on * 2.6);
        if (co) { noi += s; lang = 0; if (noi > .12) coTieng = true; } else { lang += s; if (!coTieng) on = on * .95 + e * .05; }
        trang('dang', Math.min(1, e * 8)); const y = new Float32Array(x); if (bat) May.am(y); else doi.push(y);
        if ((coTieng && lang > .9 && noi > .2) || n > 10 || (!coTieng && n > 6)) dung();
      });
      SR = sr; May.bat(sr); bat = true; doi.forEach(x => May.am(x)); trang('dang', 0); bao('Đang nghe bạn nói…');
      await het; nghe = false; Mic.dong(); if (bo) { May.huy(); return undefined; } trang('cho');
      if (!coTieng) { May.huy(); return null; }
      May.theo(p => bao(p < 1 ? `Đang tải máy chấm ${Math.round(p * 100)}%` : 'Đang chấm…')); const r = await May.xong([cau]); May.theo(null);
      const q = root.BKNoiCore.diemCau(r.k.kq[0]); return { hieu: q.hieu, tong: q.tong, am: q.am, loi: q.am.filter(a => a.loi).sort((a, b) => a.d - b.d).map(a => ({ zh: a.zh, py: a.py, chu: khuyen(a) })), pcm: r.pcm };
    } catch (e) { Mic.dong(); May.theo(null); if (/NotAllowed|Security|NotFound|NotReadable/.test(e.name || '')) e.ma = 'cam'; throw e; }
    finally { dang = null; trang(''); }
  }
  let SR = 48000; const srThat = () => SR;
  function wav(x) {
    const b = new ArrayBuffer(44 + x.length * 2), v = new DataView(b), s = (o, t) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); }; let m = .05; for (let i = 0; i < x.length; i++) m = Math.max(m, Math.abs(x[i])); const g = Math.min(6, .85 / m);
    s(0, 'RIFF'); v.setUint32(4, 36 + x.length * 2, true); s(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 16000, true); v.setUint32(28, 32000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); s(36, 'data'); v.setUint32(40, x.length * 2, true);
    for (let i = 0; i < x.length; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x[i] * g)) * 32767, true); return URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
  }
  const api = { khoa, cauNoi, thu, huy, wav, co: Mic.co, HAN };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.BKTuNoi = api;
})(typeof self !== 'undefined' ? self : this);
