/* =====================================================================
   CẢNH NÓI 开口说 (kāikǒu shuō) · giao diện của noi.html
   noi.html                → cảnh "Sếp gọi lúc 7:30"
   noi.html?canh=<mã>      → cảnh khác trong noi-data.js: letan, phongvan, nhahang, kiemhang, dondoan (cảnh theo nghề, biến MAT) hoặc cảnh ngắn của phim
   noi.html?chon=1         → mở sẵn bảng chọn cảnh. Cảnh nào không có mo1 thì cần thẻ (moCanh)
   noi.html?in=1&canh=sep730 | chao | quaylai | venha → mở trong khung của game (#evtFrame, Xiao.show); thêm &phim=1 khi đang giữa một tập phim
                            (có nút "Xem tiếp chuyện"; bước {noi:'mã'} trong phim-data.js); xong thì gửi
                             postMessage {type:'bk-xiao', kind:'noi', canh, diem} rồi {kind:'close'}
   Giọng nói chỉ nằm trong bộ nhớ của trang, tải lại là mất. Chỉ lưu điểm: localStorage bk_noi_v1.
   Cảnh 3D và "Phim của bạn" ở noi-san.js (San, Phim); thử không có 3D: ?phang=1; ép chất lượng: ?muc=0|1|2
   ===================================================================== */
(function () {
  'use strict';
  const { Store, Bridge, IN_FRAME, QS, esc, vib } = BKMini, D = BKNoi, San = window.BKSan, Phim = window.BKPhimBan, TRUYEN = IN_FRAME && QS.get('phim') === '1', MAU = window.BKNoiMau || {}, VIET = window.BKNoiViet || {}, $ = id => document.getElementById(id);
  const MA = D.CANH[QS.get('canh')] ? QS.get('canh') : 'sep730', C = D.CANH[MA], KHOA = 'bk_noi_v1', NGAN = !!C.ngan, MAT = !!C.hoi;   // MAT: cảnh theo nghề, hai người đứng trước mặt nhau
  const coThe = () => { const c = (BKMini.HS || {}).card; return !!(c && c.until > Date.now()); }, moCanh = k => k === 'sep730' || !!D.CANH[k].ngan || !!D.CANH[k].mo1 || coThe(), NGUOI = C.nguoi || 'Sếp';
  const ic = n => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`, zh = (t, c) => `<span lang="zh-CN"${c ? ` class="${c}"` : ''}>${esc(t)}</span>`, py = (t, c) => `<span lang="zh-Latn"${c ? ` class="${c}"` : ''}>${esc(t)}</span>`;
  const cho = ms => new Promise(r => setTimeout(r, ms)), kep = (x, a, b) => Math.max(a, Math.min(b, x));
  if (NGAN) document.body.classList.add('ngan'); if (MAT) document.body.classList.add('mat');
  const G = { vai: (Store.get(KHOA, {}).vai) || 'nam', i: 0, long: 50, kq: [], mic: true, t0: 0, an: false, chay: 0 };

  /* ---------- máy chấm (Worker) ---------- */
  const May = (() => {
    let w = null, san = null, ok, hong, p = 0, xong = null, ma = 0; const nghe = new Set();
    function tai() {
      if (san) return san;
      san = new Promise((a, b) => { ok = a; hong = b; });
      try { w = new Worker('noi-may.js'); } catch (e) { hong(e); return san; }
      w.onerror = e => { hong(new Error(e.message || 'worker')); if (xong) xong[1](e); };
      w.onmessage = e => { const d = e.data;
        if (d.t === 'tien') { p = d.p; nghe.forEach(f => f(p)); } else if (d.t === 'san') { p = 1; nghe.forEach(f => f(1)); ok(); }
        else if (d.t === 'kq') { if (xong && d.id === ma) { xong[0](d); xong = null; } }
        else if (d.t === 'loi') { hong(new Error(d.m)); if (xong) { xong[1](new Error(d.m)); xong = null; } } };
      w.postMessage({ t: 'tai' }); san.catch(() => {}); return san;
    }
    return { tai, get p() { return p; }, theo(f) { nghe.add(f); f(p); return () => nghe.delete(f); }, lai() { if (w) w.terminate(); w = null; san = null; return tai(); },
      bat(sr) { w.postMessage({ t: 'bat', sr }); }, am(d) { w.postMessage({ t: 'am', d }, [d.buffer]); }, huy() { if (w) w.postMessage({ t: 'huy' }); },
      xong(caus) { return new Promise((a, b) => { xong = [a, b]; w.postMessage({ t: 'xong', id: ++ma, caus }); }); } };
  })();

  /** câu chữ Hán tách từng chữ để sáng dần theo giọng đọc */
  const zhChu = (c, k) => `<span lang="zh-CN" class="${k}">${[...c.zh].map(x => /[\u4e00-\u9fff]/.test(x) ? `<s>${x}</s>` : esc(x)).join('')}</span>`;
  /** hàm nhận giây đang đọc, làm sáng chữ tương ứng; het = true: chữ đã đọc giữ sáng (phụ đề), false: chỉ chữ đang đọc (thẻ câu) */
  function sangChu(o, id, het) { const m = ((MAU[id] || {}).moc || []).map(x => x / 100), e = [...o.querySelectorAll('s')]; let cu = -2; return t => { let k = -1; while (k + 1 < m.length && t >= m[k + 1] - .03) k++; if (k === cu) return; cu = k; e.forEach((x, i) => x.classList.toggle('d', het ? i <= k : i === k)); }; }

  /* ---------- tiếng: một thẻ audio dùng chung (mở khoá ở lần chạm đầu) ---------- */
  const Tieng = (() => {
    const a = new Audio(); a.preload = 'auto'; let huy = null, url = null;
    const dung = () => { if (huy) { const h = huy; huy = null; h(); } a.pause(); };
    function chay(src, khung, toc = 1) {
      dung();
      return new Promise(r => {
        let het = false, raf = 0, hen = 0; const xong = () => { if (het) return; het = true; huy = null; cancelAnimationFrame(raf); clearTimeout(hen); a.onended = a.onerror = null; r(); }; huy = xong;
        a.onended = xong; a.onerror = xong; a.src = src; a.playbackRate = toc; a.preservesPitch = true; a.webkitPreservesPitch = true;
        const buoc = () => { if (het) return; if (khung) khung(a.currentTime); raf = requestAnimationFrame(buoc); }; buoc();
        const p = a.play(); if (p) p.catch(() => { clearTimeout(hen); hen = setTimeout(xong, khung ? 1600 : 200); });
        hen = setTimeout(xong, 14000);
      });
    }
    /** WAV 16 kHz từ giọng vừa thu */
    function wav(x) { const b = new ArrayBuffer(44 + x.length * 2), v = new DataView(b), s = (o, t) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); }; let m = .05; for (let i = 0; i < x.length; i++) m = Math.max(m, Math.abs(x[i])); const g = Math.min(6, .85 / m);
      s(0, 'RIFF'); v.setUint32(4, 36 + x.length * 2, true); s(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 16000, true); v.setUint32(28, 32000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); s(36, 'data'); v.setUint32(40, x.length * 2, true);
      for (let i = 0; i < x.length; i++) v.setInt16(44 + i * 2, kep(x[i] * g, -1, 1) * 32767, true); return new Blob([b], { type: 'audio/wav' }); }
    let ctx = null;
    const Ctx = () => { const K = window.AudioContext || window.webkitAudioContext; if (!ctx && K) ctx = new K(); if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {}); return ctx; };
    /** tiếng hiệu ứng: sóng sin nhỏ, có tắt dần */
    function ting(ds) { const c = Ctx(); if (!c) return; ds.forEach(([f, t, d, g = .12]) => { const o = c.createOscillator(), v = c.createGain(), t0 = c.currentTime + t; o.frequency.value = f; v.gain.setValueAtTime(0, t0); v.gain.linearRampToValueAtTime(g, t0 + .012); v.gain.exponentialRampToValueAtTime(.0004, t0 + d); o.connect(v).connect(c.destination); o.start(t0); o.stop(t0 + d + .02); }); }
    return { chay, dung, get dang() { return !!huy; }, wav, Ctx, ting, mau: (id, toc) => { const o = document.querySelector(`.cau[data-id="${id}"] .z`); return chay(`noi/tieng/${id}.mp3`, o ? sangChu(o, id) : null, toc).then(() => o && o.querySelectorAll('.d').forEach(e => e.classList.remove('d'))); }, giong(x) { if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(wav(x)); return chay(url); },
      moKhoa() { Ctx(); a.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA='; const p = a.play(); if (p) p.catch(() => {}); } };
  })();
  /* ---------- giọng Việt của người kể (noi-data.js VIET, noi/viet.js): dùng hạn chế ---------- */
  const Ke = (() => {
    let dem = 0, da = {}, nutDang = null; const tat = () => { if (nutDang) { nutDang.classList.remove('dang'); nutDang = null; } };
    const doc = (ma, nut, khung) => { if (!VIET[ma]) return Promise.resolve(); tat(); if (nut) { nutDang = nut; nut.classList.add('dang'); } return Tieng.chay(`noi/tieng/v-${ma}.mp3`, khung || null).then(() => { if (nutDang === nut) tat(); }); };
    return { co: ma => !!VIET[ma], dai: ma => (VIET[ma] || [0])[0], hinh: ma => (VIET[ma] || [0, []])[1], doc, moi() { dem = 0; da = {}; },
      /** tự giải thích một lỗi: mỗi loại lỗi một lần, cả cuộc gọi không quá D.VIET_TOI_DA câu */
      tuGiai(ma) { if (!VIET[ma] || da[ma] || dem >= D.VIET_TOI_DA) return false; da[ma] = 1; dem++; return true; } };
  })();
  const KEU = { mo: () => Tieng.ting([[880, 0, .12], [1320, .07, .16]]), tot: () => Tieng.ting([[784, 0, .3], [988, .09, .3], [1319, .18, .5]]), kem: () => Tieng.ting([[330, 0, .25], [262, .13, .35]]), cup: () => Tieng.ting([[480, 0, .28], [480, .42, .28], [480, .84, .28]]) };

  /* ---------- micro ---------- */
  const Mic = (() => {
    const LANG = `class T extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(2048);this.n=0}process(i){const x=i[0][0];if(x){for(let k=0;k<x.length;k++){this.b[this.n++]=x[k];if(this.n===2048){this.port.postMessage(this.b.slice(0));this.n=0}}}return true}}registerProcessor('bk-thu',T)`;
    let st = null, src = null, nut = null, ctx = null, coWk = null; const co = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && (window.AudioWorkletNode || window.AudioContext || window.webkitAudioContext));
    const kieu = t => { try { if (navigator.audioSession) navigator.audioSession.type = t; } catch (e) {} };   // iPhone: thu xong trả loa ngoài cho tiếng sếp
    const xin = () => { kieu('play-and-record'); return navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); };
    function dong() { try { if (nut) { nut.onaudioprocess = null; if (nut.port) nut.port.onmessage = null; nut.disconnect(); } if (src) src.disconnect(); if (st) st.getTracks().forEach(t => t.stop()); } catch (e) {} st = src = nut = null; kieu('playback'); }
    /** xin quyền một lần lúc bấm "Nghe máy" rồi đóng ngay */
    async function thuQuyen() { const s = await xin(); s.getTracks().forEach(t => t.stop()); kieu('playback'); }
    async function mo(f) {
      dong(); ctx = Tieng.Ctx(); st = await xin(); if (ctx.state !== 'running') await ctx.resume(); src = ctx.createMediaStreamSource(st);
      if (ctx.audioWorklet && window.AudioWorkletNode) try { if (coWk !== ctx) { const u = URL.createObjectURL(new Blob([LANG], { type: 'text/javascript' })); await ctx.audioWorklet.addModule(u); URL.revokeObjectURL(u); coWk = ctx; } nut = new AudioWorkletNode(ctx, 'bk-thu', { numberOfOutputs: 1 }); nut.port.onmessage = e => f(e.data); } catch (e) { nut = null; }
      if (!nut) { nut = ctx.createScriptProcessor(2048, 1, 1); nut.onaudioprocess = e => f(new Float32Array(e.inputBuffer.getChannelData(0))); }
      src.connect(nut); const im = ctx.createGain(); im.gain.value = 0; nut.connect(im).connect(ctx.destination);
      return ctx.sampleRate;
    }
    return { co, thuQuyen, mo, dong };
  })();
  const TRONG_APP = /musical_ly|Bytedance|trill|TikTok|Zalo|FBAN|FBAV|Instagram|Line\//i.test(navigator.userAgent);

  /* ---------- sếp: tấm ghép 3 hàng (thường, nóng, vui) × 5 cột (miệng 0..3, nhắm mắt) ---------- */
  const Sep = (() => {
    let mat = 0, mieng = 0, nham = false, noi = false;
    const ve = () => document.querySelectorAll('.sep i').forEach(e => { e.style.backgroundPosition = `${(nham && !mieng ? 4 : mieng) * 25}% ${mat * 50}%`; });
    (function chop() { setTimeout(() => { nham = true; ve(); setTimeout(() => { nham = false; ve(); chop(); }, 130); }, 1800 + Math.random() * 3200); })();
    const cu = t => { const e = $('sepGoi'); e.classList.remove('giat', 'gat'); void e.offsetWidth; e.classList.add(t); };
    async function doc(c, ai = 'sep') {
      const m = (MAU[c.a] || {}).m || '', o = $('loi').querySelector('.z'), s = o ? sangChu(o, c.a, true) : () => {}; let vao = false; noi = true;
      await Tieng.chay(`noi/tieng/${c.a}.mp3`, t => { if (!vao && t > 0) { vao = true; San.noi(ai, San.hinhMau(c), (MAU[c.a] || {}).d || 2); } s(t); const k = +(m[Math.floor(t / .07)] || 0); if (k !== mieng) { mieng = k; ve(); } });
      if (o) o.querySelectorAll('s').forEach(e => e.classList.add('d')); San.im(ai); mieng = 0; noi = false; ve();
    }
    return { mat(k) { const n = { thuong: 0, nong: 1, vui: 2 }[k]; if (n !== mat) { mat = n; ve(); if (n === 1) cu('giat'); if (n === 2) cu('gat'); } }, doc, cu, ve };
  })();

  /* ---------- lời khuyên phát âm cho người Việt ---------- */
  const THANH = ['nhẹ', 'thanh 1', 'thanh 2', 'thanh 3', 'thanh 4'];
  const MEO_T = [1, 2, 3, 4].reduce((o, t) => (o[t] = D.VIET['t' + t], o), { 0: 'Chữ này đọc nhẹ và ngắn, lướt theo chữ trước.' });
  /** hình thanh điệu theo sóng vịnh: 1 mặt nước phẳng · 2 thuyền leo sóng · 3 chìm xuống chân sóng · 4 thả neo */
  const DG_T = { 1: 'M0 28H136', 2: 'M0 58C44 58 84 46 136 14', 3: 'M0 24C26 24 34 56 66 56H136', 4: 'M16 12C44 16 92 38 114 62' }, YEN = matchMedia('(prefers-reduced-motion:reduce)').matches;
  function hinhThanh(t) {
    if (!DG_T[t]) return ''; const neo = t === 4, d = DG_T[t], cuoi = { 1: [106, 28, 0], 2: [106, 31, -27], 3: [106, 56, 0], 4: [112, 60, 0] }[t];
    const vat = neo ? '<g transform="translate(0 -2)" fill="none" stroke="#1D1640" stroke-width="3" stroke-linecap="round"><circle cy="-10" r="3"/><path d="M0-7V10M-5-3H5M-10 3C-9 9-4.6 11.5 0 11.5S9 9 10 3"/></g>' : '<g transform="translate(0 -2)"><path d="M-15-3H15L10 6H-9Z" fill="#C8252C"/><path d="M-1-5V-23L12-6Z" fill="#fff" stroke="#1D1640" stroke-width="1.5" stroke-linejoin="round"/><path d="M-4-5V-17L-12-6Z" fill="#FFD91F" stroke="#1D1640" stroke-width="1.5" stroke-linejoin="round"/></g>';
    return `<svg class="hthanh" viewBox="0 0 136 76" role="img" aria-label="Đường lên xuống của thanh ${t}"><path d="${neo ? 'M0 18H136V76H0Z' : d + 'V76H0Z'}" fill="#8cc4f2" opacity=".55"/><path d="${neo ? 'M0 40Q34 34 68 40T136 40V76H0Z' : 'M0 66Q34 60 68 66T136 66V76H0Z'}" fill="#5fa8e6" opacity=".45"/><path d="${d}" fill="none" stroke="#1E5AA8" stroke-width="5" stroke-linecap="round"${YEN ? '' : ' pathLength="1" class="ve"'}/><g${YEN ? ` transform="translate(${cuoi[0]} ${cuoi[1]}) rotate(${cuoi[2]})"` : ''}>${vat}${YEN ? '' : `<animateMotion path="${d}" dur="${neo ? .75 : 1.9}s" begin="indefinite" fill="freeze" calcMode="spline" keyPoints="${neo ? '0;1' : '.1;.78'}" keyTimes="0;1" keySplines="${neo ? '.6 0 1 .7' : '.35 0 .5 1'}"${neo ? '' : ' rotate="auto"'}/>`}</g></svg>`;
  }
  const chayHinh = goc => { const m = goc && goc.querySelector('.hthanh animateMotion'); if (m && m.beginElement) try { m.beginElement(); } catch (e) {} };
  const MEO_D = { zh: 'cong lưỡi lên vòm rồi bật nhẹ, không đọc như "ch" hay "tr" của mình', ch: 'cong lưỡi và bật hơi thật mạnh', sh: 'cong lưỡi, xì hơi dài, không đọc như "s" phẳng', r: 'cong lưỡi, để rung nhẹ, không rung đầu lưỡi như "r" Việt', z: 'đầu lưỡi thẳng chạm sau răng, bật gọn', c: 'như z nhưng bật hơi mạnh, giống "x" có hơi', s: 'lưỡi thẳng, xì hơi', j: 'mặt lưỡi áp vòm, môi bẹt, gần "ch" nhẹ', q: 'như j nhưng bật hơi mạnh', x: 'mặt lưỡi áp vòm, môi bẹt, hơi nhẹ', p: 'bật hơi mạnh, đặt tay trước miệng phải thấy gió', t: 'gần "th" bật hơi, không đọc như "t"', k: 'gần "kh" nhưng bật hơi, không xát', h: 'hơi ra từ cuống họng, nhẹ hơn "kh"', b: 'gần "p" nhẹ, không rung cổ', d: 'gần "t" không bật hơi', g: 'gần "c" không bật hơi', l: 'đầu lưỡi chạm lợi, đừng lẫn với n', n: 'hơi ra mũi, đừng lẫn với l', f: 'răng trên chạm môi dưới', w: 'tròn môi', y: 'môi bẹt', m: 'mím môi' };
  function loiAm(a) {
    if (!a.loi) return `${zh(a.zh)} ${py(a.py)}: rõ và đúng thanh.`;
    const dau = `<b class="k">${zh(a.zh)} ${py(a.py)}</b>`;
    if (a.loi === 'thanh') return `${dau}: ${THANH[a.t]} ${a.ra && a.ra !== a.t ? `nghe ra ${THANH[a.ra]}` : 'chưa rõ'}. ${MEO_T[a.t]}`;
    if (a.loi === 'dau') { const d = D.tach(a.py)[0]; return `${dau}: âm đầu <b>${esc(d)}</b>${a.ra ? ` nghe ra <b>${esc(a.ra)}</b>` : ' chưa rõ'}. Cách đọc: ${MEO_D[d] || 'nghe mẫu và nói chậm lại'}.`; }
    return `${dau}: vần <b>${py(D.tach(a.py).slice(-1)[0])}</b>${a.ra ? ` nghe ra <b>${esc(a.ra)}</b>` : ' chưa rõ'}. Mở miệng rõ và giữ vần tới hết chữ.`;
  }

  /** ô giải thích một chữ: lời, hình thanh điệu, nút nghe giọng Việt */
  function oGiai(a, them) { const ma = D.loiViet(a), h = a.t && (a.loi === 'thanh' || !a.loi) ? hinhThanh(a.t) : ''; const nut = ma && Ke.co(ma) ? `<button class="nghe-v" data-v="${ma}">${ic('loa')} Nghe giảng</button>` : ''; return `<div class="gl${h || nut ? ' coh' : ''}"><p>${them || loiAm(a)}</p>${h || nut ? `<div>${h}${nut}</div>` : ''}</div>`; }
  function ganGiai(o) { if (!o) return; chayHinh(o); const b = o.querySelector('[data-v]'); if (b) b.onclick = () => { if (G.dangThu) return; if (b.classList.contains('dang')) { Tieng.dung(); return; } chayHinh(o); Ke.doc(b.dataset.v, b); }; }

  const loiGon = a => loiAm(a).replace(/^<b class="k">.*?<\/b>: /, '').replace(/^./, s => s.toUpperCase());

  /* ---------- màn chuông ---------- */
  const kho = () => Store.get(KHOA, {}), BG = C.nen === 'sep' ? '../v4/bg/factory.jpg' : C.nen;
  function manMo() {
    const cu = kho()[MA];
    $('mo').innerHTML = `<div class="tren"><div class="nen" style="background-image:url(${BG})"></div>${NGAN ? '' : `<div class="sep"><i></i></div><div class="ai"><div class="gio">${C.gio}</div><b>${zh(C.ai.zh)}</b><span>${esc(C.ai.ten)}${MAT ? ` · ${esc(C.ten)}` : ' đang gọi <span class="chuong"><u></u><u></u><u></u></span>'}</span></div>`}
      <div class="dau"><button class="tron" id="moVe" aria-label="Ra phố">${ic('ve')}</button>${NGAN || TRUYEN ? '' : `<button class="doicanh" id="doiCanh" aria-label="Chọn cảnh khác">${D.NGHE.length} cảnh</button>`}</div></div>
      <div class="bang duoi" data-che><h1>${esc(C.mo)}</h1>${NGAN ? `<p>${zh(C.zh)} · ${py(C.py)} · ${esc(C.vi)}</p>` : `<p>Bạn trả lời bằng chính giọng của mình, tiếng Trung. ${esc(NGUOI)} hiểu tới đâu thì phản ứng tới đó.</p><ul class="viec">${C.viec.map(v => `<li>${esc(v)}</li>`).join('')}</ul>
      <div class="vai" role="group" aria-label="Bạn vào vai" id="vai" hidden>${[['nam', C.vaiTen ? C.vaiTen[0] : 'Vai anh tổ trưởng'], ['nu', C.vaiTen ? C.vaiTen[1] : 'Vai chị tổ trưởng']].map(([k, t]) => `<button data-vai="${k}" aria-pressed="${G.vai === k}">${t}</button>`).join('')}</div>`}
      <div class="hang"><button class="nut nghe" id="nghe">${ic(NGAN || MAT ? 'mic' : 'dt')} ${NGAN ? 'Nói thôi' : MAT ? 'Vào cảnh' : 'Nghe máy'}</button>${NGAN ? '<button class="nut phu" id="boqua">Để sau</button>' : ''}</div>${TRUYEN && !NGAN ? '<button class="nut toi" id="boqua" style="width:100%;margin-top:8px">Để sau, xem tiếp chuyện</button>' : ''}
      <p class="kin">${ic('khoa')}<span>Máy chấm giọng ngay trên điện thoại này. Giọng của bạn không gửi đi đâu.${cu ? ` Điểm cao nhất của bạn: <b>${cu.best}</b>.` : ''}</span></p><div class="tai" id="taiB"><i></i></div></div>`;
    Sep.ve(); $('moVe').onclick = roi; if ($('boqua')) $('boqua').onclick = roi; $('nghe').onclick = moCanh(MA) ? ngheMay : canThe; if ($('doiCanh')) $('doiCanh').onclick = chonCanh; San.man('mo');
    document.querySelectorAll('[data-vai]').forEach(b => b.onclick = () => { G.vai = b.dataset.vai; const k = kho(); k.vai = G.vai; Store.set(KHOA, k); document.querySelectorAll('[data-vai]').forEach(e => e.setAttribute('aria-pressed', e === b)); San.vai(G.vai); San.dien('toi', { mat: 'vui', cu: 'vay2' }); San.quay(MAT ? 'toi' : 'toiVua', true); clearTimeout(G.henVai); G.henVai = setTimeout(canhMo, 1800); });
    May.theo(p => { const b = $('taiB'); if (b) { b.firstChild.style.width = p * 100 + '%'; b.style.opacity = p >= 1 ? 0 : 1; } });
  }
  /** cảnh lúc máy đang đổ chuông: xe hỏng giữa đường, người học đứng nhìn điện thoại */
  function canhMo() { if ($('mo').hidden) return; if (NGAN) { San.quay('hienXa', true); return; } if (MAT) { San.dien('sep', { mat: 'hien', cu: null }); San.dien('toi', { mat: 'vui', cu: null }); San.quay('hai', true); return; } San.dien('toi', { mat: 'lo', cu: 'docthu' }); San.quay('toiXa', true); }
  const CUA = { letan: 'hotel', nhahang: 'cho', dondoan: 'ben' }[MA] || 'vp'; window.BK_CUA = CUA;   // ra phố thì đứng đúng toà nhà của cảnh này
  function roi() { G.huyPhim = true; Tieng.dung(); Mic.dong(); Bridge.close(); }
  async function ngheMay() {
    $('nghe').disabled = true; Tieng.moKhoa(); May.tai();
    if (!Mic.co()) { khongMic('khong'); return; }
    try { await Mic.thuQuyen(); } catch (e) { khongMic(/NotAllowed|Security/.test(e.name) ? 'cam' : 'khong'); return; }
    batDau();
  }
  /** không có micro: chỉ đường mở bằng trình duyệt, hoặc chơi bằng cách chạm */
  function khongMic(l) {
    const app = TRONG_APP;
    hop(`<h2>${app ? 'Mở bằng Chrome hoặc Safari để nói được' : l === 'cam' ? 'Trang chưa được phép dùng micro' : 'Máy này chưa mở được micro'}</h2>
      <p>${app ? 'Trình duyệt bên trong TikTok, Zalo, Facebook thường chặn micro. Chép đường dẫn rồi dán vào Chrome hoặc Safari.' : l === 'cam' ? 'Chạm vào biểu tượng bên trái thanh địa chỉ, chọn Quyền, bật Micro, rồi tải lại trang.' : 'Thử cắm tai nghe có micro, hoặc mở trang bằng điện thoại khác.'}</p>
      <div class="doc">${app ? '<button class="nut" id="chep">Chép đường dẫn</button>' : '<button class="nut" id="thuLai">Thử lại micro</button>'}<button class="nut phu" id="chamThoi">Chơi bằng cách chạm, không chấm giọng</button></div>`);
    if ($('chep')) $('chep').onclick = async () => { const u = location.origin + location.pathname + (MA === 'sep730' ? '' : '?canh=' + MA); let ok = false; try { await navigator.clipboard.writeText(u); ok = true; } catch (e) {} $('chep').textContent = ok ? 'Đã chép, dán vào Chrome hoặc Safari' : u; };
    if ($('thuLai')) $('thuLai').onclick = () => { dongHop(); $('nghe').disabled = false; ngheMay(); };
    $('chamThoi').onclick = () => { dongHop(); G.mic = false; batDau(); };
  }
  function hop(h) { delete $('hop').dataset.dong; $('hopTrong').innerHTML = h; $('hop').hidden = false; const b = $('hopTrong').querySelector('button'); if (b) b.focus({ preventScroll: true }); }
  function dongHop() { $('hop').hidden = true; $('hopTrong').innerHTML = ''; }
  $('hop').onclick = e => { if (e.target === $('hop') && $('hop').dataset.dong) dongHop(); };

  /* ---------- cuộc gọi ---------- */
  async function batDau() {
    G.i = 0; G.long = 50; G.kq = []; G.t0 = Date.now(); G.chay++; Ke.moi();
    $('mo').hidden = true; $('kq').hidden = true; $('goi').hidden = false; $('nenGoi').style.backgroundImage = `url(${BG})`;
    $('tenAi').innerHTML = NGAN ? '' : `<b>${zh(C.ai.zh)}</b><small>${esc(C.ai.ten)} · <span id="dongHo">00:00</span></small>`;
    $('ve').onclick = roi; clearTimeout(G.henVai); San.hang(0); San.xe(0); San.man('goi'); Sep.mat('thuong'); veLong();
    if (!NGAN && !MAT && Ke.co('mo') && !kho().nghe) {   // lần chơi đầu: người kể đặt bối cảnh bằng một câu tiếng Việt, chạm hình để qua
      const k = kho(), dot = G.chay; k.nghe = 1; Store.set(KHOA, k); bangGon(); San.dien('toi', { mat: 'lo', cu: 'docthu' }); $('goi').classList.add('ke'); await loiViet(['ke', D.VIET.mo, null, null, 'toiXa', 'mo']); $('goi').classList.remove('ke'); if (dot !== G.chay) return; G.t0 = Date.now(); KEU.mo(); await cho(260); }
    luot();
  }
  setInterval(() => { const e = $('dongHo'); if (e && !$('goi').hidden) { const s = Math.floor((Date.now() - G.t0) / 1000); e.textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); } }, 500);
  function veLong(d = 0) { G.long = kep(G.long + d, 5, 100); const u = $('long'); u.style.width = G.long + '%'; u.style.background = G.long < 40 ? '#ff6b5e' : G.long < 70 ? 'var(--gold)' : '#58e08e'; $('longChu').textContent = G.long < 40 ? 'Đang nóng' : G.long < 70 ? 'Sốt ruột' : 'Yên tâm'; Sep.mat(G.long < 40 ? 'nong' : G.long < 70 ? 'thuong' : 'vui'); }
  /** một câu tiếng Trung của người đối diện: cắt cảnh, phụ đề, đọc */
  function loi(c, ai = c.ai || 'sep') {
    $('loi').innerHTML = `${zhChu(c, 'z')}${py(c.py, 'p')}<span class="v">${esc(c.vi)}</span>`; $('loi').hidden = false; San.vao(ai, c.a); return Sep.doc(c, ai);
  }
  /** lời Việt trong cảnh ngắn: hiện chữ, nhân vật mấp máy; chạm vào hình để qua nhanh */
  async function loiViet([ai, t, mat, cu, may, ma]) {
    $('loi').innerHTML = `<span class="v" style="font-size:19px${ai === 'ke' ? ';font-style:italic' : ''}">${esc(t)}</span>`; $('loi').hidden = false; if (may) San.quay(may, true); const tieng = Ke.co(ma), [h, dai] = tieng ? [Ke.hinh(ma), Ke.dai(ma)] : San.hinhViet(t), h0 = document.querySelector('#goi .hinh'); if (ai !== 'ke') San.dien(ai, { mat, cu: cu || null });
    await new Promise(r => { let x = 0; const qua = () => { clearTimeout(x); if (tieng) Tieng.dung(); r(); }; h0.onclick = qua;
      if (tieng) { let vao = false; Tieng.chay(`noi/tieng/v-${ma}.mp3`, s => { if (!vao && s > 0) { vao = true; if (ai !== 'ke') San.noi(ai, h, dai); } }).then(() => { x = setTimeout(r, 420); }); } else { if (ai !== 'ke') San.noi(ai, h, dai); x = setTimeout(r, Math.max(1500, dai * 1000 + 900)); } });
    h0.onclick = null; if (ai !== 'ke') San.im(ai);
  }
  /** bảng dưới thu gọn khi người khác đang nói, nhường chỗ cho hình */
  function bangGon(h = '', chu = '') { $('ban').classList.add('gon'); $('ban').innerHTML = chamTien() + h + (chu ? `<p class="bao">${chu}</p>` : ''); }
  const chamTien = () => `<div class="cham" aria-hidden="true">${C.luot.map((_, i) => `<i class="${i < G.kq.length ? (G.kq[i].y === 2 ? 'x' : G.kq[i].y ? 'n' : 'd') : i === G.i ? 'n' : ''}" style="${i > G.i ? 'opacity:.55' : ''}"></i>`).join('')}</div>`;
  /** việc cần xong trong cuộc gọi, tích dần; mục cuối chỉ biết khi sếp cúp máy */
  const bangViec = tot => C.viec ? `<ul class="viec">${C.viec.map((v, i) => { const l = C.viecLuot[i], x = l === null ? tot : G.kq[l] && G.kq[l].y === 2; return `<li class="${x ? 'x' : ''}">${esc(v)}</li>`; }).join('')}</ul>` : '';
  const theCau = (c, chon) => `<div class="cau${G.an ? ' an' : ''}" data-id="${c.id}">${zhChu(c, 'z')}${py(c.py, 'p')}<span class="v">${esc(c.vi)}</span><button class="loa" data-mau="${c.id}" aria-label="Nghe mẫu: ${esc(c.vi)}">${ic('loa')}</button></div>${chon ? `<button class="nut phu" style="width:100%;margin:-2px 0 10px" data-chon="${c.id}">Chọn câu này</button>` : ''}`;
  const ganLoa = () => document.querySelectorAll('#ban [data-mau]').forEach(b => b.onclick = e => { e.stopPropagation(); if (!G.dangThu) Tieng.mau(b.dataset.mau); });

  async function luot() {
    const l = C.luot[G.i], dot = G.chay; G.lan = 0; G.hut = 0; G.tot = null;
    $('phieuBox').innerHTML = l.phieu ? `<div class="phieu"><h4>${C.phieu || 'PHIẾU HÀNG HÔM NAY'}</h4>${l.phieu.dong.map(d => `<div><span>${esc(d[0])}</span><b>${esc(d[1])}</b></div>`).join('')}</div>` : '';
    for (const v of l.truoc || []) { bangGon(); await loiViet(v); if (dot !== G.chay) return; }
    if (l.sep) { bangGon(); await loi(l.sep); if (dot !== G.chay) return; await cho(160); if (l.phieu) await cho(500); }
    G.tu = performance.now(); banNoi();
  }
  /** bảng câu + nút micro */
  function banNoi(chi) {
    const l = C.luot[G.i], cs = chi ? l.chon.filter(c => c.id === chi) : l.chon; G.chi = chi || null; $('goi').classList.remove('nx');
    $('ban').classList.remove('gon'); G.rong = l.chon[0].id; if (l.sep) { $('loi').innerHTML = `<button id="ngheLai">${ic('loa')} ${zh(l.sep.zh)}</button>`; $('ngheLai').onclick = () => { if (!G.dangThu) Tieng.mau(l.sep.a); }; } else $('loi').innerHTML = `<span class="v" style="font-size:16px">${esc(l.nhac)}</span>`;
    { const d = D.DIEN[l.chon[0].id] || []; San.dien('toi', { mat: 'thuong', cu: NGAN || MAT ? null : 'phone' }); San.quay(MAT ? 'hai' : d[2] || 'toiVua', true); }
    $('ban').innerHTML = chamTien() + `<h2>${!G.mic ? (cs.length > 1 ? 'Bạn trả lời thế nào?' : 'Chạm để nói câu này') : chi ? 'Nói lại câu này' : cs.length > 1 ? 'Bạn trả lời thế nào? Nói to một câu' : 'Nói to câu này'}</h2>` + cs.map(c => theCau(c, !G.mic)).join('') +
      (G.mic ? `<div class="chan"><div class="mic"><button id="mic" aria-label="Chạm để nói">${ic('mic')}</button><span id="micT" role="status">Chạm rồi nói</span></div></div>` : '');
    ganLoa(); $('ban').scrollTop = 0;
    if (G.mic) $('mic').onclick = () => thu(); else document.querySelectorAll('#ban [data-chon]').forEach(b => b.onclick = async () => {   // không có micro: nhân vật của mình nói hộ bằng giọng mẫu, cảnh vẫn chạy như phim
      const c = l.chon.find(x => x.id === b.dataset.chon), dot = G.chay; G.kq[G.i] = { c, y: c.y, diem: null, mau: true }; bangGon();
      $('loi').innerHTML = `${zhChu(c, 'z')}${py(c.py, 'p')}<span class="v">${esc(c.vi)}</span>`; San.vao('toi', c.id); const s = sangChu($('loi').querySelector('.z'), c.id, true); let vao = false; await Tieng.chay(`noi/tieng/${c.id}.mp3`, t => { if (!vao && t > 0) { vao = true; San.noi('toi', San.hinhMau(c), (MAU[c.id] || {}).d || 2); } s(t); }); San.im('toi'); if (dot === G.chay) { await cho(150); tiep(c); } });
  }

  /* ---------- thu một câu: tự dừng khi im 0,9 giây ---------- */
  /** o.cs: chỉ chấm các câu này · o.xong(kq): nơi nhận kết quả khi luyện riêng ngoài cuộc gọi */
  async function thu(o = {}) {
    if (G.dangThu === 'thu') { if (G.dungThu) G.dungThu(); return; } if (G.dangThu) return;
    const nut = $('mic'), chu = t => { const e = $('micT'); if (e) e.textContent = t; }, datLai = (t = 'Chạm rồi nói') => { if (o.cs) { nut.className = ''; nut.innerHTML = ic('mic'); nut.setAttribute('aria-label', 'Chạm để nói'); } else banNoi(G.chi); chu(t); }; G.dangThu = 'mo'; Tieng.dung(); nut.classList.add('cho'); nut.innerHTML = '<i class="xoay"></i>'; chu('Đang mở micro…');
    const cs = o.cs || C.luot[G.i].chon.filter(c => !G.chi || c.id === G.chi), nghi = performance.now() - G.tu; let sr = 48000, kq = null, coTieng = false, loiThu = null;
    try {
      May.tai(); let on = .006, dem = 0, noi = 0, lang = 0, n = 0, xong; const het = new Promise(r => { xong = r; }); G.dungThu = xong; const doi = []; let batRoi = false;
      const day = x => { if (batRoi) May.am(x); else doi.push(x); };
      sr = await Mic.mo(x => {
        if (G.dangThu !== 'thu') { if (G.dangThu !== 'mo') return; } let e = 0; for (let i = 0; i < x.length; i++) e += x[i] * x[i]; e = Math.sqrt(e / x.length); const s = x.length / sr; n += s;
        if (n < .25) on = Math.max(.004, Math.min(.03, dem++ ? (on + e) / 2 : e)); const co = e > Math.max(.012, on * 2.6);
        if (co) { noi += s; lang = 0; if (noi > .12) coTieng = true; } else { lang += s; if (!coTieng) on = on * .95 + e * .05; }
        nut.style.setProperty('--v', 1 + Math.min(.3, e * 3)); if (!o.cs) San.song('toi', co ? kep((e - on) / .11, .08, 1) : 0); day(new Float32Array(x));
        if ((coTieng && lang > .9 && noi > .2) || n > 10 || (!coTieng && n > 6)) xong();
      });
      May.bat(sr); batRoi = true; doi.forEach(x => May.am(x)); 
      G.dangThu = 'thu'; nut.classList.remove('cho'); nut.classList.add('dang'); nut.innerHTML = ic('dung'); nut.setAttribute('aria-label', 'Dừng'); chu('Đang nghe bạn nói…'); vib(12);
      await het; Mic.dong(); San.im('toi'); G.dangThu = 'cham'; nut.classList.remove('dang'); nut.classList.add('cho'); nut.innerHTML = '<i class="xoay"></i>'; nut.style.setProperty('--v', 1);
      if (coTieng) { const bo = May.theo(p => chu(p < 1 ? `Đang tải máy chấm ${Math.round(p * 100)}%` : 'Đang chấm…')); const t1 = performance.now(); try { kq = await May.xong(cs.map(D.cauCham)); G.ms = Math.round(performance.now() - t1); } finally { bo(); } } else May.huy();
    } catch (e) { loiThu = e; Mic.dong(); }
    G.dangThu = null; G.dungThu = null;
    if (loiThu) { console.warn('[noi]', loiThu.message || loiThu); if (/NotAllowed|NotFound|NotReadable|Security/.test(loiThu.name || '')) { khongMic('cam'); datLai(); return; } datLai('Máy chấm chưa tải được. Kiểm tra mạng rồi chạm lại.'); May.lai(); return; }
    if (!kq) { datLai('Chưa nghe thấy tiếng. Đưa máy lại gần và nói to hơn.'); return; }
    if (o.xong) { datLai(); o.xong(kq); } else await cham(kq, cs, nghi);
  }

  async function cham(r, cs, nghi) {
    const k = r.k.kq[r.k.chon], c = cs[r.k.chon], q = BKNoiCore.diemCau(k, (MAU[c.id] || {}).tin); G.lan++;
    if (!q.hieu) {   // sếp chưa nghe ra câu nào
      G.hut++; KEU.kem(); if (!NGAN) { veLong(-6); bangGon(); await loi((C.hoi || D.HOI_LAI)[(G.hut - 1) % 2]); }
      banNoi(G.chi); $('micT').innerHTML = r.k.nghe.length ? `Máy nghe được: ${py(r.k.nghe.join(' ').replace(/\b(zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw]) /g, '$1'))}` : 'Chưa nghe ra câu nào, nói chậm và to hơn.';
      if (G.hut >= 2) { const b = document.createElement('button'); b.className = 'nut phu'; b.textContent = G.hut >= 3 ? 'Bỏ qua câu này' : 'Nghe mẫu rồi nói theo'; b.onclick = () => { if (G.hut >= 3) { const m = C.luot[G.i].chon[0]; G.kq[G.i] = { c: m, y: 0, diem: 0, bo: true }; tiep(null); } else (Ke.tuGiai('cham') ? Ke.doc('cham') : Promise.resolve()).then(() => { if (!G.dangThu && b.isConnected) Tieng.mau((cs[0]).id); }); }; $('ban').querySelector('.mic').append(b); }
      return;
    }
    const x = { c, y: c.y, diem: q.tong, ro: q.ro, thanh: q.thanh, am: q.am, pcm: r.pcm, f0: r.f0, med: r.med, giay: Math.max(0, nghi / 1000), lan: G.lan };
    if (G.kq[G.i] && G.kq[G.i].giay !== undefined) x.giay = G.kq[G.i].giay;
    G.kq[G.i] = G.kq[G.i] && G.kq[G.i].c === c && G.kq[G.i].diem > x.diem ? Object.assign(G.kq[G.i], { lan: G.lan }) : x;
    if (q.tong >= 80) KEU.tot(); else KEU.mo(); vib(q.tong >= 80 ? [15, 40, 15] : 20); nhanXet(x);
    San.dien('toi', q.tong >= 80 ? { mat: 'sung', vui: .9 } : q.tong >= 60 ? { mat: 'hien' } : { mat: 'nghi' }); if (q.tong >= 80) setTimeout(() => San.no('toi'), 60);
  }

  const MAUM = d => d >= 80 ? 'var(--ok)' : d >= 60 ? 'var(--lo)' : 'var(--red)';
  /** khối nhận xét dùng chung cho lúc gọi và lúc luyện lại */
  function khoiNhanXet(x) {
    const hong = x.am.filter(a => a.loi).sort((a, b) => a.d - b.d), nang = hong[0];
    return `<div class="phan" style="--p:${x.diem};--m:${MAUM(x.diem)}"><div class="so"><b>${x.diem}</b></div><div><h3>${!nang ? 'Nghe rõ từng chữ' : x.diem >= 65 ? `Hiểu được, ${hong.length} chữ chưa chuẩn` : 'Người nghe phải đoán'}</h3><p>${esc(x.c.vi)}</p></div></div>
      <div class="amt">${x.am.map((a, i) => `<button class="c${a.muc}${a === nang ? ' on' : ''}" data-am="${i}"><b>${zh(a.zh)}</b>${py(a.py)}</button>`).join('')}</div>
      <div class="chi" id="chi">${nang ? oGiai(nang) : 'Các chữ đều rõ và đúng thanh. Giữ nhịp này.'}</div>
      <div class="duong"><p><span><i style="background:#FFD91F"></i>Đường giọng mẫu</span><span><i style="background:#7fd4ff"></i>Giọng bạn</span></p><canvas id="dg" aria-label="Đường lên xuống của giọng bạn so với giọng mẫu"></canvas></div>`;
  }
  function ganNhanXet(goc, x) {
    goc.querySelectorAll('[data-am]').forEach(b => b.onclick = () => { goc.querySelectorAll('[data-am]').forEach(e => e.classList.toggle('on', e === b)); goc.querySelector('#chi').innerHTML = oGiai(x.am[+b.dataset.am]); ganGiai(goc.querySelector('#chi')); });
    ganGiai(goc.querySelector('#chi'));
    veDuong(goc.querySelector('#dg'), x);
  }
  function nhanXet(x) {
    $('ban').innerHTML = chamTien() + khoiNhanXet(x) + `<div class="chan"><div class="nho"><button class="nut phu" id="ngBan">${ic('loa')} Giọng bạn</button><button class="nut phu" id="ngMau">${ic('loa')} Mẫu</button><button class="nut phu" id="ngLai">${ic('lai')} Nói lại</button></div>
      <button class="nut" id="ngTiep" style="width:100%">${NGAN ? 'Tiếp' : MAT ? 'Nghe trả lời' : 'Để sếp trả lời'}</button></div>`; $('goi').classList.add('nx'); $('ban').classList.remove('gon'); San.quay(NGAN ? 'hienNho' : 'toiNho', true);
    ganNhanXet($('ban'), x); $('ban').scrollTop = 0;
    $('ngBan').onclick = () => Tieng.giong(x.pcm); $('ngMau').onclick = () => Tieng.mau(x.c.id); $('ngLai').onclick = () => { Tieng.dung(); banNoi(x.c.id); }; $('ngTiep').onclick = () => tiep(x.c);
    const nang = x.am.filter(a => a.loi).sort((a, b) => a.d - b.d)[0], ma = nang && D.loiViet(nang), b = $('ban').querySelector('#chi [data-v]');   // lỗi nặng nhất: người kể giảng một câu, sau tiếng chuông
    if (b && Ke.tuGiai(ma)) { const dot = G.chay; setTimeout(() => { if (dot === G.chay && b.isConnected && !G.dangThu && !Tieng.dang) { chayHinh($('chi')); Ke.doc(ma, b); } }, 850); }
  }
  /** hai đường cao độ chồng lên nhau, canh theo từng chữ */
  function veDuong(cv, x) {
    const m = MAU[x.c.id]; if (!cv || !m || !m.f) return; const W = cv.clientWidth, H = cv.clientHeight, R = Math.min(3, devicePixelRatio || 1), g = cv.getContext('2d'); cv.width = W * R; cv.height = H * R; g.scale(R, R);
    const T = m.f.length, day = H - 20, X = t => 4 + t / (T - 1) * (W - 8), Y = s => 6 + (1 - (kep(s, -11, 9) + 11) / 20) * (day - 10), mo = m.moc, bn = x.am.map(a => a.khung * 4 - 30);
    g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 1; [-8, 0, 7].forEach(s => { g.beginPath(); g.moveTo(0, Y(s)); g.lineTo(W, Y(s)); g.stroke(); });
    const net = (ds, mau, day2) => { g.strokeStyle = mau; g.lineWidth = day2; g.lineCap = g.lineJoin = 'round'; g.beginPath(); let nho = null; ds.forEach(p => { if (!p) { nho = null; return; } nho && p[0] - nho[0] < 16 ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); nho = p; }); g.stroke(); };
    net(m.f.map((s, t) => s === null ? null : [X(t), Y(s)]), '#FFD91F', 5);
    const doi = t => { let i = 0; while (i < bn.length - 1 && t > bn[i + 1]) i++; if (bn.length < 2 || t < bn[0]) return mo[0] + (t - bn[0]); if (i >= bn.length - 1) return mo[mo.length - 1] + (t - bn[bn.length - 1]); return mo[i] + (t - bn[i]) / Math.max(1, bn[i + 1] - bn[i]) * (mo[i + 1] - mo[i]); };
    const ban = []; for (let t = 0; t < x.f0.length; t++) { const f = x.f0[t]; if (!f) { ban.push(null); continue; } const u = doi(t); ban.push(u < -4 || u > T + 6 ? null : [X(kep(u, 0, T - 1)), Y(12 * Math.log2(f / x.med))]); }
    net(ban, '#7fd4ff', 3); g.font = '700 13px "PingFang SC","Noto Sans SC","Microsoft YaHei",sans-serif'; g.textAlign = 'center'; x.am.forEach((a, i) => { g.fillStyle = a.muc === 2 ? '#fff' : a.muc === 1 ? '#ffc861' : '#ff8d84'; g.fillText(a.zh, X(kep(mo[i] - 6, 5, T - 5)), H - 4); });
  }

  /** sếp phản ứng rồi sang lượt sau */
  async function tiep(c) {
    Tieng.dung(); $('goi').classList.remove('nx'); const dot = G.chay, x = G.kq[G.i], l = C.luot[G.i]; $('phieuBox').innerHTML = ''; $('loi').innerHTML = ''; bangGon('', NGAN ? '' : x.bo ? 'Câu này để lần sau nói lại nhé.' : esc(x.c.sao));
    if (!NGAN) { const d = x.diem; veLong((x.y === 2 ? 12 : x.y === 1 ? -4 : -30) + (d === null || !x.y ? 0 : d >= 80 ? 5 : d < 55 ? -5 : 0)); }
    if (c && c.dap) { await loi(c.dap); if (dot !== G.chay) return; await cho(NGAN ? 700 : 420); } for (const v of l.sau || []) { await loiViet(v); if (dot !== G.chay) return; }
    if (++G.i < C.luot.length) return luot();
    if (NGAN) { const ds = G.kq.filter(k => k.diem != null), tb = ds.length ? Math.round(ds.reduce((a, k) => a + k.diem, 0) / ds.length) : 0; luu(tb); Bridge.reward(6, 2, 'noi-' + MA); if (IN_FRAME) Bridge.post({ kind: 'noi', canh: MA, diem: tb }); $('loi').innerHTML = `<span class="v" style="font-size:19px">${tb ? `Giọng của bạn được ${tb} điểm.` : 'Xong rồi.'}</span>`; await cho(1300); return roi(); }
    const tot = G.long >= 55; if (tot) San.hang(1); await loi(tot ? C.ket.tot : C.ket.vua); if (dot !== G.chay) return; if (!MAT) KEU.cup(); $('loi').innerHTML = `<span class="v" style="font-size:20px;font-weight:900">${MAT ? C.xong[tot ? 0 : 1] : 'Sếp đã cúp máy'}</span>`; bangGon(bangViec(tot)); San.dien('toi', tot ? { mat: 'cuoi', cu: 'vay2', vui: 1.5 } : { mat: 'met', cu: MAT ? null : 'phone' }); if (tot) San.xe(1); if (MAT && tot) San.no('toi'); San.quay(MAT ? (tot ? 'hai' : 'toi') : tot ? 'xeDi' : 'toiVua', true); await cho(tot ? 2100 : 1500); if (dot === G.chay) ketQua(tot);
  }
  function luu(d) { const k = kho(), m = k[MA] || { best: 0, lan: 0 }; m.lan++; m.best = Math.max(m.best, d); m.ngay = new Date().toISOString().slice(0, 10); k[MA] = m; Store.set(KHOA, k); return m; }

  /* ---------- kết quả nói ---------- */
  const tb = a => a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : 0;
  function tinh() {
    const n = G.kq.filter(k => k.diem != null), viec = Math.round(G.kq.reduce((a, k) => a + k.y, 0) / (2 * C.luot.length) * 100);
    if (!G.mic || !n.length) return { viec, tong: null };
    const ro = tb(n.map(k => k.ro || 0)), thanh = tb(n.map(k => k.thanh || 0)), nhanh = tb(n.map(k => k.giay === undefined ? 0 : Math.round(kep((14 - k.giay) / 11, 0, 1) * 100)));
    return { ro, thanh, viec, nhanh, tong: Math.round(tb(n.map(k => k.diem)) * .65 + viec * .25 + nhanh * .1) };
  }
  /** câu đáng khoe nhất: trả lời khéo trước, rồi tới điểm, rồi tới độ dài */
  const cauHay = () => G.kq.filter(k => k.pcm).sort((a, b) => (b.y === 2) - (a.y === 2) || b.diem - a.diem || b.am.length - a.am.length)[0];
  function ketQua(tot) {
    const t = tinh(), cu = kho()[MA], m = t.tong === null ? null : luu(t.tong); G.t = t; G.sepTot = tot; if (t.tong !== null) Bridge.reward(15, 5, 'noi-' + MA);
    const hay = cauHay(), sua = [], co = new Set(); G.kq.forEach(k => (k.am || []).forEach(a => { if (a.loi) sua.push([a, k]); })); sua.sort((a, b) => a[0].d - b[0].d);
    const ba = sua.filter(([a]) => !co.has(a.zh) && co.add(a.zh)).slice(0, 3); Sep.mat(tot ? 'vui' : 'thuong');
    const cau = MAT ? C.xong[tot ? 0 : 1] : tot ? 'Sếp yên tâm cúp máy' : 'Sếp cúp máy, vẫn còn lo', lk = MAT ? (tot ? 'Thế là xong việc. Nghỉ một tí rồi thử cảnh khác nhé.' : 'Mai làm lại lần nữa. Mỗi hôm khá lên một tí.') : D.VIET[tot ? 'tot' : 'vua'];
    $('goi').hidden = true; $('kq').hidden = false; $('kq').scrollTop = 0; San.xe(0); San.dien('sep', { mat: tot ? 'cuoi' : 'met', cu: tot ? 'chap' : 'chong' }); San.quay(MAT ? (tot ? 'hai' : 'kia') : tot ? 'hangVe' : 'sepVua', true); const coPhim = Phim.duoc() && !NGAN;
    $('kq').innerHTML = `<div class="kdau"><div class="nen" style="background-image:url(${BG})"></div><div class="sep"><i></i></div><div class="dau"><button class="tron" id="kVe" aria-label="Ra phố">${ic('ve')}</button></div><div class="diem">${t.tong === null ? '' : `<b id="so">0</b>`}<span>${cau}</span></div></div>
      <div class="kth" data-che><p class="lk">${esc(lk)}</p>${coPhim ? `<button class="phimb" id="kPhim" style="margin:0 0 18px"><canvas id="kPhimA" width="148" height="224"></canvas><span><b>Xem phim của bạn</b>${MAT ? 'Cả cảnh' : 'Cả cuộc gọi'} vừa rồi thành phim, ${G.mic ? 'nhân vật nói bằng chính giọng bạn. Lưu về đăng TikTok được.' : 'lần này nhân vật nói bằng giọng mẫu. Bật micro để vai này mang giọng bạn.'}</span></button>` : ''}${t.tong === null ? '<p>Lần này bạn chơi bằng cách chạm nên chưa có điểm giọng nói. Mở bằng Chrome hoặc Safari và bật micro để máy nghe bạn nói thật.</p>' : `<div class="cot">${[['Rõ tiếng', t.ro], ['Thanh điệu', t.thanh], ['Xử lý việc', t.viec], ['Phản xạ', t.nhanh]].map(c => `<div><span>${c[0]}</span><i><u data-w="${c[1]}"></u></i><em>${c[1]}</em></div>`).join('')}</div>${cu && m && t.tong > cu.best ? `<p style="margin-top:10px">Cao hơn lần tốt nhất trước đó ${t.tong - cu.best} điểm.</p>` : ''}`}
      ${hay ? `<h2>Câu bạn nói hay nhất</h2><div class="the">${zh(hay.c.zh, 'z')}<br>${py(hay.c.py, 'p')}<br>${esc(hay.c.vi)}<div class="hang" style="margin-top:10px"><button class="nut phu" id="kHay">${ic('loa')} Nghe lại · ${hay.diem} điểm</button></div></div>` : ''}
      ${ba.length ? `<h2>${ba.length} chữ nên sửa trước</h2>${ba.map(([a, k], i) => `<div class="the sua"><div class="chu">${zh(a.zh)}<small>${py(a.py)}</small></div><div>${loiGon(a)}</div><button class="nut phu" data-sua="${i}">Sửa</button></div>`).join('')}` : ''}
      ${NGAN || !window.BKHoi ? '' : `<div class="ban2 baonghe"><h2>Để Bảo nghe thử giọng bạn</h2><p>${t.tong === null ? 'Micro chưa bật nên máy chưa chấm được.' : 'Máy chấm được từng thanh, còn nói đã tự nhiên chưa thì phải tai người nghe.'} Gửi Bảo một tin thoại, Bảo chỉ cho bạn hai chỗ nên sửa trước.</p><button class="nut" id="kBao">${ic('mic')} Gửi giọng cho Bảo</button></div>`}
      ${NGAN || TRUYEN || IN_FRAME ? '' : `<a class="rapho" href="./#cua-${CUA}"><img src="phim/pho.webp" alt="" width="720" height="400" loading="lazy"><span><b>🏙️ Ra phố, còn cả thành phố</b>Khách sạn của bà, chợ đêm, hiệu sách, suối nóng, bến tàu. Chỗ nào cũng có người nói tiếng Trung với bạn.</span></a>`}
      <h2>Cách bạn xử lý việc</h2>${G.kq.map(k => `<div class="the xl c${k.y}"><div>${zh(k.c.zh)}<i>${esc(k.c.py)}</i><em>${esc(k.c.vi)}</em>${k.bo ? 'Bạn đã bỏ qua câu này.' : esc(k.c.sao)}</div></div>`).join('')}
      <div class="hang" style="margin-top:14px"><button class="nut" id="kLai">${ic('lai')} ${MAT ? 'Diễn lại' : 'Gọi lại'}</button>${t.tong === null ? '' : `<button class="nut phu" id="kKhoe">${ic('anh')} Lưu kết quả</button>`}</div>${TRUYEN ? '<button class="nut nghe" id="kTiep" style="width:100%;margin-top:10px">Xem tiếp chuyện</button>' : ''}
      ${NGAN || TRUYEN ? '' : `<h2>Cảnh khác</h2>${dsCanh(1)}`}
      ${coThe() ? '' : `<div class="ban2"><h2>${MAT ? 'Mai lại có khách thì sao?' : 'Mai sếp lại gọi thì sao?'}</h2><p>Muốn trả lời trơn thì phải có sẵn câu trong đầu. Trong game Khách sạn Vịnh Ā Bǎo, ngày nào bạn cũng gặp khách Trung. Có thẻ thì mở đủ 6 cảnh nói, đủ từ điển và cả game. Thẻ tự học 99.000đ dùng 3 tháng, 297.000đ dùng 1 năm.</p><a class="nut" href="../membership.html" target="_top">Xem thẻ tự học</a></div>`}
      <p class="ghi" style="margin-top:12px">Điểm do máy chấm theo giọng phổ thông, để bạn tự luyện, không phải chứng chỉ. Giọng nói không được lưu: đóng trang là mất.</p></div>`;
    Sep.ve(); { const dot = G.chay; setTimeout(() => { if (dot === G.chay && !$('kq').hidden && !Tieng.dang && $('phim').hidden && !MAT) Ke.doc(tot ? 'tot' : 'vua'); }, 700); ganCanh($('kq')); }
    $('kVe').onclick = roi; if ($('kTiep')) $('kTiep').onclick = roi; $('kLai').onclick = () => { G.chay++; batDau(); }; if ($('kHay')) $('kHay').onclick = () => Tieng.giong(hay.pcm); if ($('kKhoe')) $('kKhoe').onclick = khoe; if ($('kBao')) $('kBao').onclick = guiBao; San.man('kq');
    if (coPhim) { $('kPhim').onclick = xemPhim; const a = San.anh(MAT ? 'toi' : 'toiGan', 148, 224, { ai: 'toi', truoc: S => S.dien('toi', { mat: 'cuoi', cu: MAT ? null : 'phone' }) }); if (a) $('kPhimA').getContext('2d').drawImage(a, 0, 0); }
    document.querySelectorAll('#kq [data-sua]').forEach(b => b.onclick = () => luyen(...ba[+b.dataset.sua]));
    requestAnimationFrame(() => requestAnimationFrame(() => document.querySelectorAll('#kq [data-w]').forEach(u => { u.style.width = u.dataset.w + '%'; })));
    if (t.tong !== null) { const t0 = performance.now(), so = $('so'); (function dem(n) { const p = kep((n - t0) / 900, 0, 1); so.textContent = Math.round(t.tong * (1 - (1 - p) ** 3)); if (p < 1) requestAnimationFrame(dem); })(t0); if (tot) KEU.tot(); }
  }

  /* ---------- gửi giọng cho Bảo: mở chat riêng với lời viết sẵn, người học tự bấm giữ micro nói lại câu khó nhất. Trang không gửi giọng đi đâu ---------- */
  function guiBao() {
    const noi = G.kq.filter(k => k.pcm).sort((a, b) => a.diem - b.diem)[0], k = noi || G.kq.find(x => x.y === 2) || G.kq[0], hong = noi ? [...new Set((noi.am || []).filter(a => a.loi).map(a => `${a.zh} (${a.py})`))].slice(0, 4) : [];
    const loi = `Chào Bảo, mình ${C.ke || 'vừa nghe máy sếp Vương'} trên baokhua.com${G.t.tong === null ? '' : `, máy chấm ${G.t.tong} điểm`}. Nhờ Bảo nghe câu này giúp mình: ${k.c.zh} ${k.c.py} (${k.c.vi})${hong.length ? `. Máy bảo mình sai: ${hong.join(', ')}` : ''}. Mình gửi tin thoại ngay dưới đây.`;
    Tieng.dung();
    hop(`<h2>Gửi Bảo nghe câu này</h2><div class="the">${zh(k.c.zh, 'z')}<br>${py(k.c.py, 'p')}<br>${esc(k.c.vi)}</div>
      <ol class="buoc"><li><span>Mở chat riêng với Bảo. ${BKHoi.canDan ? 'Lời nhắn đã chép sẵn, bạn dán vào rồi gửi.' : 'Lời nhắn đã viết sẵn, bạn chỉ việc gửi.'}</span></li><li><span>Bấm giữ micro trong khung chat, nói lại đúng câu trên.</span></li><li><span>Bảo tự nghe rồi trả lời, nên có thể không có ngay.</span></li></ol>
      <div class="doc"><a class="nut" id="bMo" href="${esc(BKHoi.viet(loi))}" target="_blank" rel="noopener">Mở chat riêng với Bảo</a><button class="nut phu" id="bMau">${ic('loa')} Nghe mẫu trước</button><button class="nut toi" id="bThoi">Để sau</button></div>
      <p class="ghi" style="margin-top:12px">Giọng bạn thu trong cuộc gọi vẫn nằm trên máy này. Bảo chỉ nghe được tin bạn tự gửi.</p>`);
    $('bMo').onclick = () => { BKHoi.chep(loi); }; $('bMau').onclick = () => Tieng.mau(k.c.id); $('bThoi').onclick = () => { Tieng.dung(); dongHop(); };
  }

  /* ---------- luyện lại một chữ trong cả câu ---------- */
  function luyen(a, k) {
    let ban = k;
    const ve = moi => {
      hop(`<h2>Sửa chữ ${zh(a.zh)} ${py(a.py)}</h2><p>${loiGon(a)}</p>${moi ? khoiNhanXet(ban) : `<div class="cau" data-id="${k.c.id}">${zhChu(k.c, 'z')}${py(k.c.py, 'p')}<span class="v">${esc(k.c.vi)}</span></div>`}
        <div class="nho"><button class="nut phu" id="lMau">${ic('loa')} Mẫu</button><button class="nut phu" id="lCham">${ic('loa')} Mẫu chậm</button>${moi ? `<button class="nut phu" id="lBan">${ic('loa')} Giọng bạn</button>` : ''}</div>
        <div class="mic"><button id="mic" aria-label="Chạm để nói">${ic('mic')}</button><span id="micT" role="status">Nói lại cả câu</span></div><button class="nut toi" id="lXong" style="width:100%;margin-top:10px;">Xong</button>`);
      $('lMau').onclick = () => Tieng.mau(k.c.id); $('lCham').onclick = () => Tieng.mau(k.c.id, .7); if ($('lBan')) $('lBan').onclick = () => Tieng.giong(ban.pcm); $('lXong').onclick = () => { Tieng.dung(); dongHop(); };
      if (moi) ganNhanXet($('hopTrong'), ban);
      $('mic').onclick = () => thu({ cs: [k.c], xong: r => { const kq = r.k.kq[0], q = BKNoiCore.diemCau(kq, (MAU[k.c.id] || {}).tin); if (!q.hieu) { $('micT').textContent = 'Chưa nghe ra câu này, nói chậm và to hơn.'; return; } ban = { c: k.c, diem: q.tong, am: q.am, pcm: r.pcm, f0: r.f0, med: r.med }; const i = k.am.indexOf(a), b = q.am[i]; ve(true); $('micT').textContent = b && !b.loi ? `Chữ ${a.zh} đã đúng rồi!` : 'Gần được rồi, thử lại lần nữa'; if (b && !b.loi) KEU.tot(); else KEU.mo(); } });
    }; ve(false);
  }

  /* ---------- phim của bạn: diễn lại cuộc gọi bằng giọng người học, quay thành tệp ---------- */
  const taiMa = u => new Promise((a, b) => { if (document.querySelector(`script[src="${u}"]`)) return a(); const e = document.createElement('script'); e.src = u; e.onload = a; e.onerror = b; document.head.append(e); });
  async function xemPhim() {
    const h = $('phim'), ctx = Tieng.Ctx(); Tieng.dung(); let huy = false; G.huyPhim = false; h.hidden = false;
    h.innerHTML = `<div class="khung"><canvas id="phimC"></canvas></div><div class="day"><p id="phimT">Đang quay phim của bạn…</p><div class="tai"><i id="phimP"></i></div><button class="nut toi" id="phimH">Dừng</button></div>`; $('phimH').onclick = () => { huy = true; };
    let q = null; try { await taiMa('bk-audio.js').catch(() => {}); q = await Phim.quay($('phimC'), C, G.kq, G.sepTot, G.t.tong, ctx, { huy: () => huy || G.huyPhim, tien: p => { const e = $('phimP'); if (e) e.style.width = p * 100 + '%'; } }); } catch (e) { console.warn('[noi] phim:', e && e.message); San.giu(false); q = 'loi'; }
    San.dien('sep', { mat: G.sepTot ? 'cuoi' : 'met', cu: null }); San.quay(MAT ? (G.sepTot ? 'hai' : 'kia') : G.sepTot ? 'hangVe' : 'sepVua', true); San.man('kq');
    if (!q || q === 'loi') { h.hidden = true; h.innerHTML = ''; if (q) hop('<h2>Máy này chưa quay được phim</h2><p>Bạn vẫn lưu được ảnh kết quả ở dưới. Điểm của bạn không mất.</p><div class="doc"><button class="nut" onclick="document.getElementById(\'hop\').hidden=true">Đóng</button></div>'); return; }
    const duoi = /mp4/.test(q.loai) ? 'mp4' : 'webm', f = new File([q.blob], `phim-cua-toi.${duoi}`, { type: q.loai }), u = URL.createObjectURL(q.blob), chia = navigator.canShare && navigator.canShare({ files: [f] }); G.phim = q;
    h.innerHTML = `<div class="khung"><video src="${u}" controls playsinline loop></video></div><div class="day">${chia ? '<button class="nut" id="phimG">Gửi hoặc đăng phim</button>' : ''}<div class="hang"><a class="nut ${chia ? 'phu' : ''}" id="phimL" href="${u}" download="phim-cua-toi.${duoi}">Lưu về máy</a><button class="nut toi" id="phimD">Đóng</button></div><p>Phim nằm trên máy bạn. Chỉ ai được bạn gửi mới nghe thấy.</p></div>`;
    if (chia) $('phimG').onclick = () => navigator.share({ files: [f], title: 'Phim của tôi' }).catch(() => {}); $('phimD').onclick = () => { h.hidden = true; h.innerHTML = ''; URL.revokeObjectURL(u); };
  }

  /* ---------- ảnh kết quả 1080×1920 ---------- */
  async function khoe() {
    const nut = $('kKhoe'); nut.disabled = true; const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1920; const g = cv.getContext('2d'), tai = u => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = u; }), [bg, sp] = await Promise.all([tai(BG), tai('noi/sep.webp')]), U = 'system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif', Z = '"PingFang SC","Hiragino Sans GB","Noto Sans SC","Noto Sans CJK SC","Microsoft YaHei",sans-serif', t = G.t;
    const c3 = San.anh(MAT ? 'hai' : G.sepTot ? 'hangVe' : 'sepVua', 1080, 1060, { ai: 'sep', che: -.24 }); g.fillStyle = '#0c1326'; g.fillRect(0, 0, 1080, 1920); if (c3) g.drawImage(c3, 0, 0); else if (bg) { const s = Math.max(1080 / bg.width, 1060 / bg.height); g.save(); g.beginPath(); g.rect(0, 0, 1080, 1060); g.clip(); g.drawImage(bg, 540 - bg.width * s / 2, 0, bg.width * s, bg.height * s); g.restore(); }
    let q = g.createLinearGradient(0, 0, 0, 440); q.addColorStop(0, 'rgba(12,19,38,.9)'); q.addColorStop(.52, 'rgba(12,19,38,.7)'); q.addColorStop(1, 'rgba(12,19,38,0)'); g.fillStyle = q; g.fillRect(0, 0, 1080, 440);
    if (sp && !c3 && !MAT) g.drawImage(sp, 0, (G.sepTot ? 2 : 0) * 720, 660, 720, 195, 308, 690, 752);
    q = g.createLinearGradient(0, 860, 0, 1062); q.addColorStop(0, 'rgba(12,19,38,0)'); q.addColorStop(1, '#0c1326'); g.fillStyle = q; g.fillRect(0, 860, 1080, 204);
    const chu = (s, x, y, f, m = '#fff', al = 'left') => { g.font = f; g.fillStyle = m; g.textAlign = al; g.fillText(s, x, y); }, vua = (s, x, y, f, m, w) => { let n = +f.match(/(\d+)px/)[1]; for (;;) { g.font = f.replace(/\d+px/, n + 'px'); if (g.measureText(s).width <= w || n < 24) break; n -= 2; } g.fillStyle = m; g.textAlign = 'left'; g.fillText(s, x, y); };
    vua(C.phim ? C.phim.join(' ') : 'Sếp Trung gọi lúc 7:30', 72, 150, `900 68px ${U}`, '#fff', 936); chu('Mình trả lời bằng tiếng Trung', 72, 222, `700 42px ${U}`, '#e3ecff');
    vua(String(t.tong), 66, 1290, `900 300px ${U}`, '#FFD91F', 440); chu('điểm nói', 72, 1354, `800 44px ${U}`);
    [['Rõ tiếng', t.ro], ['Thanh điệu', t.thanh], ['Xử lý việc', t.viec], ['Phản xạ', t.nhanh]].forEach(([n, v], i) => { const y = 1106 + i * 70; chu(n, 548, y + 13, `700 35px ${U}`); g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.roundRect ? g.roundRect(770, y - 8, 150, 20, 10) : g.rect(770, y - 8, 150, 20); g.fill(); g.fillStyle = '#FFD91F'; g.beginPath(); g.roundRect ? g.roundRect(770, y - 8, Math.max(20, 1.5 * v), 20, 10) : g.rect(770, y - 8, 1.5 * v, 20); g.fill(); chu(String(v), 1014, y + 14, `900 36px ${U}`, '#fff', 'right'); });
    const h = cauHay(); if (h) { g.fillStyle = '#fffdf5'; g.beginPath(); g.roundRect ? g.roundRect(60, 1420, 960, 300, 36) : g.rect(60, 1420, 960, 300); g.fill(); chu('Câu nói hay nhất', 104, 1482, `800 34px ${U}`, '#6b6386'); vua(h.c.zh, 104, 1562, `900 70px ${Z}`, '#1D1640', 870); vua(h.c.py, 104, 1626, `700 42px ${U}`, '#1E5AA8', 870); vua(h.c.vi, 104, 1684, `600 38px ${U}`, '#4b4368', 870); }
    chu('baokhua.com', 540, 1812, `900 50px ${U}`, '#FFD91F', 'center'); chu('Điểm máy chấm để tự luyện, không phải chứng chỉ', 540, 1866, `600 30px ${U}`, '#bcd0f5', 'center');
    const b = await new Promise(r => cv.toBlob(r, 'image/png')), u = URL.createObjectURL(b), f = new File([b], 'ket-qua-noi.png', { type: 'image/png' }), chia = navigator.canShare && navigator.canShare({ files: [f] }); nut.disabled = false;
    hop(`<h2>Kết quả nói của bạn</h2><img src="${u}" alt="Ảnh kết quả nói ${t.tong} điểm"><div class="doc">${chia ? '<button class="nut" id="chia">Gửi hoặc đăng ảnh</button>' : ''}<a class="nut ${chia ? 'phu' : ''}" href="${u}" download="ket-qua-noi.png">Tải ảnh về máy</a><button class="nut toi" id="hDong">Đóng</button></div>`);
    if (chia) $('chia').onclick = () => navigator.share({ files: [f], title: 'Kết quả nói' }).catch(() => {}); $('hDong').onclick = () => { dongHop(); URL.revokeObjectURL(u); };
  }

  /* ---------- chọn cảnh ---------- */
  /** danh sách cảnh nói; bo = 1: bỏ cảnh đang chơi */
  function dsCanh(bo) {
    const k = kho(); return `<div class="dsc">${D.NGHE.filter(m => !bo || m !== MA).map(m => { const q = D.CANH[m], d = (k[m] || {}).best, mo = moCanh(m); return `<button data-canh="${m}"${m === MA ? ' aria-current="true"' : ''}><img src="${m === 'sep730' ? '../v4/home/noi-card.webp' : q.nen}" alt="" loading="lazy" width="84" height="84"><span><b>${esc(q.ten)}</b><i>${esc(q.nghe)} · ${q.muc}</i><em>${zh(q.zh)} ${py(q.py)} · ${esc(q.vi)}</em></span><u class="${d ? 'd' : mo ? '' : 'k'}">${d ? d : mo ? 'Vào' : 'Cần thẻ'}</u></button>`; }).join('')}</div>`;
  }
  const duongCanh = m => { const p = new URLSearchParams(); p.set('canh', m); for (const x of ['in', 'muc', 'phang']) if (QS.has(x)) p.set(x, QS.get(x)); return 'noi.html?' + p; };
  function ganCanh(goc) { goc.querySelectorAll('[data-canh]').forEach(b => b.onclick = () => { const m = b.dataset.canh; if (!moCanh(m)) { canThe(m); return; } if (m === MA) { dongHop(); return; } Tieng.dung(); Mic.dong(); location.href = duongCanh(m); }); }
  function chonCanh() { hop(`<h2>Chọn cảnh để nói</h2><p>Mỗi cảnh chừng 3 phút. Bạn nói, người trong cảnh trả lời.</p>${dsCanh()}<button class="nut toi" id="cDong" style="width:100%;margin-top:10px">Đóng</button>`); $('hop').dataset.dong = '1'; ganCanh($('hopTrong')); $('cDong').onclick = dongHop; }
  /** cảnh cần thẻ: nói rõ mở được gì, giá, và lối nhập mã cho người đã có thẻ */
  function canThe(m) {
    const q = D.CANH[typeof m === 'string' ? m : MA], c1 = q.luot[0].chon[0];
    hop(`<h2>${esc(q.ten)}</h2><div class="the">${zh(c1.zh, 'z')}<br>${py(c1.py, 'p')}<br>${esc(c1.vi)}</div><p>Cảnh này mở bằng thẻ tự học. Một thẻ mở đủ 6 cảnh nói, từ điển 1.000 từ và cả game: 99.000đ dùng 3 tháng, 297.000đ dùng 1 năm.</p>
      <div class="doc"><a class="nut" href="../membership.html" target="_top">Xem thẻ tự học</a>${IN_FRAME ? '' : '<a class="nut phu" href="./#the">Tôi có mã thẻ rồi</a>'}<button class="nut toi" id="cVe">Xem cảnh khác</button></div>`); $('cVe').onclick = chonCanh;
  }

  /* ---------- mở trang ---------- */
  window.__noi = { G, May, Mic, ketQua, D, khoe, San, Phim, xemPhim, nhanXet, Ke, Tieng };
  San.C.vai = G.vai; manMo(); San.mo(C).then(ok => { if (ok) { if ($('vai')) $('vai').hidden = false; San.man($('mo').hidden ? 'goi' : 'mo'); canhMo(); if (!NGAN && !MAT) setTimeout(() => San.S && San.S.truong('kho'), 60); } }); if (QS.get('chon') === '1' && !TRUYEN) chonCanh(); if (IN_FRAME) Bridge.post({ kind: 'ready' });
  // tải máy chấm khi trang đã rảnh; tiết kiệm dữ liệu thì đợi tới lúc bấm "Nghe máy"
  const cn = navigator.connection || {}; if (!cn.saveData && !/2g/.test(cn.effectiveType || '')) setTimeout(() => May.tai(), 500);
  addEventListener('pagehide', () => { Mic.dong(); Tieng.dung(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && G.dungThu) G.dungThu(); });
})();
