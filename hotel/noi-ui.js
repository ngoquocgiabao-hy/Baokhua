/* =====================================================================
   CẢNH NÓI 开口说 (kāikǒu shuō) · giao diện của noi.html
   noi.html                → cảnh "Sếp gọi lúc 7:30"
   noi.html?canh=<mã>      → cảnh khác trong noi-data.js
   noi.html?in=1&canh=chao → mở trong khung của phim (cần <iframe allow="microphone">); xong thì gửi
                             postMessage {type:'bk-xiao', kind:'noi', canh, diem} rồi {kind:'close'}
   Giọng nói chỉ nằm trong bộ nhớ của trang, tải lại là mất. Chỉ lưu điểm: localStorage bk_noi_v1.
   ===================================================================== */
(function () {
  'use strict';
  const { Store, Bridge, IN_FRAME, QS, esc, vib } = BKMini, D = BKNoi, MAU = window.BKNoiMau || {}, $ = id => document.getElementById(id);
  const MA = D.CANH[QS.get('canh')] ? QS.get('canh') : 'sep730', C = D.CANH[MA], KHOA = 'bk_noi_v1', NGAN = !!C.ngan;
  const ic = n => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`, zh = (t, c) => `<span lang="zh-CN"${c ? ` class="${c}"` : ''}>${esc(t)}</span>`, py = (t, c) => `<span lang="zh-Latn"${c ? ` class="${c}"` : ''}>${esc(t)}</span>`;
  const cho = ms => new Promise(r => setTimeout(r, ms)), kep = (x, a, b) => Math.max(a, Math.min(b, x));
  if (NGAN) document.body.classList.add('ngan');
  const G = { i: 0, long: 50, kq: [], mic: true, t0: 0, an: false, chay: 0 };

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
    return { chay, dung, wav, Ctx, ting, mau: (id, toc) => chay(`noi/tieng/${id}.mp3`, null, toc), giong(x) { if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(wav(x)); return chay(url); },
      moKhoa() { Ctx(); a.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA='; const p = a.play(); if (p) p.catch(() => {}); } };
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
    async function doc(c) { const m = (MAU[c.a] || {}).m || ''; noi = true; await Tieng.chay(`noi/tieng/${c.a}.mp3`, t => { const k = +(m[Math.floor(t / .07)] || 0); if (k !== mieng) { mieng = k; ve(); } }); mieng = 0; noi = false; ve(); }
    return { mat(k) { const n = { thuong: 0, nong: 1, vui: 2 }[k]; if (n !== mat) { mat = n; ve(); if (n === 1) cu('giat'); if (n === 2) cu('gat'); } }, doc, cu, ve };
  })();

  /* ---------- lời khuyên phát âm cho người Việt ---------- */
  const THANH = ['nhẹ', 'thanh 1', 'thanh 2', 'thanh 3', 'thanh 4'];
  const MEO_T = { 1: 'Thanh 1 giữ thật cao và phẳng, cao hơn giọng nói thường của mình, ngân đều tới hết.', 2: 'Thanh 2 đi từ giữa lên cao như hỏi "hả?", kéo hơi dài, đừng bật ngắn như dấu sắc.', 3: 'Thanh 3 hạ giọng xuống thật thấp rồi giữ ở đó, trong câu không cần vòng lên.', 4: 'Thanh 4 rơi mạnh từ cao xuống thấp, dứt khoát như ra lệnh, không kéo như dấu huyền.' };
  const MEO_D = { zh: 'cong lưỡi lên vòm rồi bật nhẹ, không đọc như "ch" hay "tr" của mình', ch: 'cong lưỡi và bật hơi thật mạnh', sh: 'cong lưỡi, xì hơi dài, không đọc như "s" phẳng', r: 'cong lưỡi, để rung nhẹ, không rung đầu lưỡi như "r" Việt', z: 'đầu lưỡi thẳng chạm sau răng, bật gọn', c: 'như z nhưng bật hơi mạnh, giống "x" có hơi', s: 'lưỡi thẳng, xì hơi', j: 'mặt lưỡi áp vòm, môi bẹt, gần "ch" nhẹ', q: 'như j nhưng bật hơi mạnh', x: 'mặt lưỡi áp vòm, môi bẹt, hơi nhẹ', p: 'bật hơi mạnh, đặt tay trước miệng phải thấy gió', t: 'gần "th" bật hơi, không đọc như "t"', k: 'gần "kh" nhưng bật hơi, không xát', h: 'hơi ra từ cuống họng, nhẹ hơn "kh"', b: 'gần "p" nhẹ, không rung cổ', d: 'gần "t" không bật hơi', g: 'gần "c" không bật hơi', l: 'đầu lưỡi chạm lợi, đừng lẫn với n', n: 'hơi ra mũi, đừng lẫn với l', f: 'răng trên chạm môi dưới', w: 'tròn môi', y: 'môi bẹt', m: 'mím môi' };
  function loiAm(a) {
    if (!a.loi) return `${zh(a.zh)} ${py(a.py)}: rõ và đúng thanh.`;
    const dau = `<b class="k">${zh(a.zh)} ${py(a.py)}</b>`;
    if (a.loi === 'thanh') return `${dau}: ${THANH[a.t]} ${a.ra && a.ra !== a.t ? `nghe ra ${THANH[a.ra]}` : 'chưa rõ'}. ${MEO_T[a.t]}`;
    if (a.loi === 'dau') { const d = D.tach(a.py)[0]; return `${dau}: âm đầu <b>${esc(d)}</b>${a.ra ? ` nghe ra <b>${esc(a.ra)}</b>` : ' chưa rõ'}. Cách đọc: ${MEO_D[d] || 'nghe mẫu và nói chậm lại'}.`; }
    return `${dau}: vần <b>${py(D.tach(a.py).slice(-1)[0])}</b>${a.ra ? ` nghe ra <b>${esc(a.ra)}</b>` : ' chưa rõ'}. Mở miệng rõ và giữ vần tới hết chữ.`;
  }

  const loiGon = a => loiAm(a).replace(/^<b class="k">.*?<\/b>: /, '').replace(/^./, s => s.toUpperCase());

  /* ---------- màn chuông ---------- */
  const kho = () => Store.get(KHOA, {}), BG = C.nen === 'sep' ? '../v4/bg/factory.jpg' : C.nen;
  function manMo() {
    const cu = kho()[MA];
    $('mo').innerHTML = `<div class="tren"><div class="nen" style="background-image:url(${BG})"></div>${NGAN ? '' : `<div class="sep"><i></i></div><div class="ai"><div class="gio">${C.gio}</div><b>${zh(C.ai.zh)}</b><span>${esc(C.ai.ten)} đang gọi <span class="chuong"><u></u><u></u><u></u></span></span></div>`}
      <div class="dau"><button class="tron" id="moVe" aria-label="Về khách sạn">${ic('ve')}</button></div></div>
      <div class="duoi"><h1>${esc(C.mo)}</h1>${NGAN ? `<p>${zh(C.zh)} · ${py(C.py)} · ${esc(C.vi)}</p>` : `<p>Bạn trả lời bằng chính giọng của mình, tiếng Trung. Sếp hiểu tới đâu thì phản ứng tới đó.</p><ul class="viec">${C.viec.map(v => `<li>${esc(v)}</li>`).join('')}</ul>`}
      <div class="hang"><button class="nut nghe" id="nghe">${ic(NGAN ? 'mic' : 'dt')} ${NGAN ? 'Nói thôi' : 'Nghe máy'}</button>${NGAN ? '<button class="nut phu" id="boqua">Để sau</button>' : ''}</div>
      <p class="kin">${ic('khoa')}<span>Máy chấm giọng ngay trên điện thoại này. Giọng của bạn không gửi đi đâu.${cu ? ` Điểm cao nhất của bạn: <b>${cu.best}</b>.` : ''}</span></p><div class="tai" id="taiB"><i></i></div></div>`;
    Sep.ve(); $('moVe').onclick = roi; if ($('boqua')) $('boqua').onclick = roi; $('nghe').onclick = ngheMay;
    May.theo(p => { const b = $('taiB'); if (b) { b.firstChild.style.width = p * 100 + '%'; b.style.opacity = p >= 1 ? 0 : 1; } });
  }
  function roi() { Tieng.dung(); Mic.dong(); Bridge.close(); }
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
  function hop(h) { $('hopTrong').innerHTML = h; $('hop').hidden = false; const b = $('hopTrong').querySelector('button'); if (b) b.focus({ preventScroll: true }); }
  function dongHop() { $('hop').hidden = true; $('hopTrong').innerHTML = ''; }
  $('hop').onclick = e => { if (e.target === $('hop') && $('hop').dataset.dong) dongHop(); };

  /* ---------- cuộc gọi ---------- */
  function batDau() {
    G.i = 0; G.long = 50; G.kq = []; G.t0 = Date.now(); G.chay++;
    $('mo').hidden = true; $('kq').hidden = true; $('goi').hidden = false; $('nenGoi').style.backgroundImage = `url(${BG})`;
    $('tenAi').innerHTML = NGAN ? '' : `<b>${zh(C.ai.zh)}</b><small>${esc(C.ai.ten)} · <span id="dongHo">00:00</span></small>`;
    $('ve').onclick = roi; Sep.mat('thuong'); veLong(); luot();
  }
  setInterval(() => { const e = $('dongHo'); if (e && !$('goi').hidden) { const s = Math.floor((Date.now() - G.t0) / 1000); e.textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); } }, 500);
  function veLong(d = 0) { G.long = kep(G.long + d, 5, 100); const u = $('long'); u.style.width = G.long + '%'; u.style.background = G.long < 40 ? '#ff6b5e' : G.long < 70 ? 'var(--gold)' : '#58e08e'; $('longChu').textContent = G.long < 40 ? 'Đang nóng' : G.long < 70 ? 'Sốt ruột' : 'Yên tâm'; Sep.mat(G.long < 40 ? 'nong' : G.long < 70 ? 'thuong' : 'vui'); }
  function loi(c, doc = true) {
    $('loi').innerHTML = `${zh(c.zh, 'z')}${py(c.py, 'p')}<span class="v">${esc(c.vi)}</span><button aria-label="Nghe lại">${ic('loa')}</button>`; $('loi').hidden = false;
    $('loi').querySelector('button').onclick = () => { if (!G.dangThu) Sep.doc(c); }; return doc ? Sep.doc(c) : Promise.resolve();
  }
  const chamTien = () => `<div class="cham" aria-hidden="true">${C.luot.map((_, i) => `<i class="${i < G.kq.length ? (G.kq[i].y === 2 ? 'x' : G.kq[i].y ? 'n' : 'd') : i === G.i ? 'n' : ''}" style="${i > G.i ? 'opacity:.55' : ''}"></i>`).join('')}</div>`;
  /** việc cần xong trong cuộc gọi, tích dần; mục cuối chỉ biết khi sếp cúp máy */
  const bangViec = tot => C.viec ? `<ul class="viec">${C.viec.map((v, i) => { const l = C.viecLuot[i], x = l === null ? tot : G.kq[l] && G.kq[l].y === 2; return `<li class="${x ? 'x' : ''}">${esc(v)}</li>`; }).join('')}</ul>` : '';
  const theCau = (c, chon) => `<div class="cau${G.an ? ' an' : ''}" data-id="${c.id}">${zh(c.zh, 'z')}${py(c.py, 'p')}<span class="v">${esc(c.vi)}</span><button class="loa" data-mau="${c.id}" aria-label="Nghe mẫu: ${esc(c.vi)}">${ic('loa')}</button></div>${chon ? `<button class="nut phu" style="width:100%;margin:-2px 0 10px" data-chon="${c.id}">Chọn câu này</button>` : ''}`;
  const ganLoa = () => document.querySelectorAll('#ban [data-mau]').forEach(b => b.onclick = e => { e.stopPropagation(); if (!G.dangThu) Tieng.mau(b.dataset.mau); });

  async function luot() {
    const l = C.luot[G.i], dot = G.chay; G.lan = 0; G.hut = 0; G.tot = null;
    $('phieuBox').innerHTML = l.phieu ? `<div class="phieu"><h4>PHIẾU HÀNG HÔM NAY</h4>${l.phieu.dong.map(d => `<div><span>${esc(d[0])}</span><b>${esc(d[1])}</b></div>`).join('')}</div>` : '';
    if (l.sep) { $('ban').innerHTML = chamTien() + `<h2>${esc(C.ai.ten)} đang nói…</h2>` + bangViec(); await loi(l.sep); if (dot !== G.chay) return; } else { $('loi').innerHTML = `<span class="v" style="font-size:16px;color:#fff">${esc(l.nhac)}</span>`; }
    G.tu = performance.now(); banNoi();
  }
  /** bảng câu + nút micro */
  function banNoi(chi) {
    const l = C.luot[G.i], cs = chi ? l.chon.filter(c => c.id === chi) : l.chon; G.chi = chi || null; $('goi').classList.remove('nx');
    $('ban').innerHTML = chamTien() + `<h2>${chi ? 'Nói lại câu này' : cs.length > 1 ? 'Bạn trả lời thế nào? Nói to một câu' : 'Nói to câu này'}</h2>` + cs.map(c => theCau(c, !G.mic)).join('') +
      (G.mic ? `<div class="chan"><div class="mic"><button id="mic" aria-label="Chạm để nói">${ic('mic')}</button><span id="micT" role="status">Chạm rồi nói</span></div></div>` : '');
    ganLoa(); $('ban').scrollTop = 0;
    if (G.mic) $('mic').onclick = () => thu(); else document.querySelectorAll('#ban [data-chon]').forEach(b => b.onclick = () => { const c = l.chon.find(x => x.id === b.dataset.chon); G.kq[G.i] = { c, y: c.y, diem: null }; tiep(c); });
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
        nut.style.setProperty('--v', 1 + Math.min(.3, e * 3)); day(new Float32Array(x));
        if ((coTieng && lang > .9 && noi > .2) || n > 10 || (!coTieng && n > 6)) xong();
      });
      May.bat(sr); batRoi = true; doi.forEach(x => May.am(x)); 
      G.dangThu = 'thu'; nut.classList.remove('cho'); nut.classList.add('dang'); nut.innerHTML = ic('dung'); nut.setAttribute('aria-label', 'Dừng'); chu('Đang nghe bạn nói…'); vib(12);
      await het; Mic.dong(); G.dangThu = 'cham'; nut.classList.remove('dang'); nut.classList.add('cho'); nut.innerHTML = '<i class="xoay"></i>'; nut.style.setProperty('--v', 1);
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
      G.hut++; KEU.kem(); if (!NGAN) { veLong(-6); await loi(D.HOI_LAI[(G.hut - 1) % 2]); }
      banNoi(G.chi); $('micT').innerHTML = r.k.nghe.length ? `Máy nghe được: ${py(r.k.nghe.join(' ').replace(/\b(zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw]) /g, '$1'))}` : 'Chưa nghe ra câu nào, nói chậm và to hơn.';
      if (G.hut >= 2) { const b = document.createElement('button'); b.className = 'nut phu'; b.textContent = G.hut >= 3 ? 'Bỏ qua câu này' : 'Nghe mẫu rồi nói theo'; b.onclick = () => { if (G.hut >= 3) { const m = C.luot[G.i].chon[0]; G.kq[G.i] = { c: m, y: 0, diem: 0, bo: true }; tiep(null); } else Tieng.mau((cs[0]).id); }; $('ban').querySelector('.mic').append(b); }
      return;
    }
    const x = { c, y: c.y, diem: q.tong, ro: q.ro, thanh: q.thanh, am: q.am, pcm: r.pcm, f0: r.f0, med: r.med, giay: Math.max(0, nghi / 1000), lan: G.lan };
    if (G.kq[G.i] && G.kq[G.i].giay !== undefined) x.giay = G.kq[G.i].giay;
    G.kq[G.i] = G.kq[G.i] && G.kq[G.i].c === c && G.kq[G.i].diem > x.diem ? Object.assign(G.kq[G.i], { lan: G.lan }) : x;
    if (q.tong >= 80) KEU.tot(); else KEU.mo(); vib(q.tong >= 80 ? [15, 40, 15] : 20); nhanXet(x);
  }

  const MAUM = d => d >= 80 ? 'var(--ok)' : d >= 60 ? 'var(--lo)' : 'var(--red)';
  /** khối nhận xét dùng chung cho lúc gọi và lúc luyện lại */
  function khoiNhanXet(x) {
    const hong = x.am.filter(a => a.loi).sort((a, b) => a.d - b.d), nang = hong[0];
    return `<div class="phan" style="--p:${x.diem};--m:${MAUM(x.diem)}"><div class="so"><b>${x.diem}</b></div><div><h3>${!nang ? 'Nghe rõ từng chữ' : x.diem >= 65 ? `Hiểu được, ${hong.length} chữ chưa chuẩn` : 'Người nghe phải đoán'}</h3><p>${esc(x.c.vi)}</p></div></div>
      <div class="amt">${x.am.map((a, i) => `<button class="c${a.muc}${a === nang ? ' on' : ''}" data-am="${i}"><b>${zh(a.zh)}</b>${py(a.py)}</button>`).join('')}</div>
      <div class="chi" id="chi">${nang ? loiAm(nang) : 'Các chữ đều rõ và đúng thanh. Giữ nhịp này.'}</div>
      <div class="duong"><p><span><i style="background:#FFD91F"></i>Đường giọng mẫu</span><span><i style="background:#7fd4ff"></i>Giọng bạn</span></p><canvas id="dg" aria-label="Đường lên xuống của giọng bạn so với giọng mẫu"></canvas></div>`;
  }
  function ganNhanXet(goc, x) {
    goc.querySelectorAll('[data-am]').forEach(b => b.onclick = () => { goc.querySelectorAll('[data-am]').forEach(e => e.classList.toggle('on', e === b)); goc.querySelector('#chi').innerHTML = loiAm(x.am[+b.dataset.am]); });
    veDuong(goc.querySelector('#dg'), x);
  }
  function nhanXet(x) {
    $('ban').innerHTML = chamTien() + khoiNhanXet(x) + `<div class="chan"><div class="nho"><button class="nut phu" id="ngBan">${ic('loa')} Giọng bạn</button><button class="nut phu" id="ngMau">${ic('loa')} Mẫu</button><button class="nut phu" id="ngLai">${ic('lai')} Nói lại</button></div>
      <button class="nut" id="ngTiep" style="width:100%">${NGAN ? 'Xong' : 'Để sếp trả lời'}</button></div>`; $('goi').classList.add('nx');
    ganNhanXet($('ban'), x); $('ban').scrollTop = 0;
    $('ngBan').onclick = () => Tieng.giong(x.pcm); $('ngMau').onclick = () => Tieng.mau(x.c.id); $('ngLai').onclick = () => { Tieng.dung(); banNoi(x.c.id); }; $('ngTiep').onclick = () => tiep(x.c);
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
    Tieng.dung(); $('goi').classList.remove('nx'); const dot = G.chay, x = G.kq[G.i]; $('ban').innerHTML = chamTien() + (NGAN ? '' : `<h2>${esc(C.ai.ten)} trả lời…</h2><div class="chi">${x.bo ? 'Câu này để lần sau nói lại nhé.' : esc(x.c.sao)}</div>`); $('phieuBox').innerHTML = '';
    if (!NGAN) { const d = x.diem; veLong((x.y === 2 ? 12 : x.y === 1 ? -4 : -30) + (d === null || !x.y ? 0 : d >= 80 ? 5 : d < 55 ? -5 : 0)); if (c && c.dap) { await loi(c.dap); if (dot !== G.chay) return; await cho(320); } }
    if (++G.i < C.luot.length) return luot();
    if (NGAN) { const ds = G.kq.filter(k => k.diem != null), tb = ds.length ? Math.round(ds.reduce((a, k) => a + k.diem, 0) / ds.length) : 0; luu(tb); Bridge.reward(6, 2, 'noi-' + MA); if (IN_FRAME) Bridge.post({ kind: 'noi', canh: MA, diem: tb }); $('loi').innerHTML = `<span class="v" style="font-size:17px;color:#fff">${tb ? `Giọng của bạn được ${tb} điểm.` : 'Xong rồi.'}</span>`; await cho(1300); return roi(); }
    const tot = G.long >= 55; await loi(tot ? C.ket.tot : C.ket.vua); if (dot !== G.chay) return; KEU.cup(); $('ban').innerHTML = chamTien() + '<h2>Sếp đã cúp máy</h2>' + bangViec(tot); await cho(1300); if (dot === G.chay) ketQua(tot);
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
    const cau = tot ? 'Sếp yên tâm cúp máy' : 'Sếp cúp máy, vẫn còn lo';
    $('goi').hidden = true; $('kq').hidden = false; $('kq').scrollTop = 0;
    $('kq').innerHTML = `<div class="kdau"><div class="nen" style="background-image:url(${BG})"></div><div class="sep"><i></i></div><div class="dau"><button class="tron" id="kVe" aria-label="Về khách sạn">${ic('ve')}</button></div><div class="diem">${t.tong === null ? '' : `<b id="so">0</b>`}<span>${cau}</span></div></div>
      <div class="kth">${t.tong === null ? '<p>Lần này bạn chơi bằng cách chạm nên chưa có điểm giọng nói. Mở bằng Chrome hoặc Safari và bật micro để sếp nghe bạn nói thật.</p>' : `<div class="cot">${[['Rõ tiếng', t.ro], ['Thanh điệu', t.thanh], ['Xử lý việc', t.viec], ['Phản xạ', t.nhanh]].map(c => `<div><span>${c[0]}</span><i><u data-w="${c[1]}"></u></i><em>${c[1]}</em></div>`).join('')}</div>${cu && m && t.tong > cu.best ? `<p style="margin-top:10px">Cao hơn lần tốt nhất trước đó ${t.tong - cu.best} điểm.</p>` : ''}`}
      ${hay ? `<h2>Câu bạn nói hay nhất</h2><div class="the">${zh(hay.c.zh, 'z')}<br>${py(hay.c.py, 'p')}<br>${esc(hay.c.vi)}<div class="hang" style="margin-top:10px"><button class="nut phu" id="kHay">${ic('loa')} Nghe lại · ${hay.diem} điểm</button></div></div>` : ''}
      ${ba.length ? `<h2>${ba.length} chữ nên sửa trước</h2>${ba.map(([a, k], i) => `<div class="the sua"><div class="chu">${zh(a.zh)}<small>${py(a.py)}</small></div><div>${loiGon(a)}</div><button class="nut phu" data-sua="${i}">Sửa</button></div>`).join('')}` : ''}
      <h2>Cách bạn xử lý việc</h2>${G.kq.map(k => `<div class="the xl c${k.y}"><div>${zh(k.c.zh)} <span style="color:#5a5275">${esc(k.c.vi)}</span><br>${k.bo ? 'Bạn đã bỏ qua câu này.' : esc(k.c.sao)}</div></div>`).join('')}
      <div class="hang" style="margin-top:14px"><button class="nut" id="kLai">${ic('lai')} Gọi lại</button>${t.tong === null ? '' : `<button class="nut phu" id="kKhoe">${ic('anh')} Lưu kết quả</button>`}</div>
      <div class="ban2"><h2>Mai sếp lại gọi thì sao?</h2><p>Muốn trả lời trơn thì phải có sẵn câu trong đầu. Trong game Khách sạn Vịnh Ā Bǎo, ngày nào bạn cũng gặp khách Trung. Thẻ tự học 99.000đ dùng 3 tháng, 299.000đ dùng 1 năm.</p><a class="nut" href="../membership.html" target="_top">Xem thẻ tự học</a></div>
      <p class="ghi" style="margin-top:12px">Điểm do máy chấm theo giọng phổ thông, để bạn tự luyện, không phải chứng chỉ. Giọng nói không được lưu: đóng trang là mất.</p></div>`;
    Sep.ve(); $('kVe').onclick = roi; $('kLai').onclick = () => { G.chay++; batDau(); }; if ($('kHay')) $('kHay').onclick = () => Tieng.giong(hay.pcm); if ($('kKhoe')) $('kKhoe').onclick = khoe;
    document.querySelectorAll('#kq [data-sua]').forEach(b => b.onclick = () => luyen(...ba[+b.dataset.sua]));
    requestAnimationFrame(() => requestAnimationFrame(() => document.querySelectorAll('#kq [data-w]').forEach(u => { u.style.width = u.dataset.w + '%'; })));
    if (t.tong !== null) { const t0 = performance.now(), so = $('so'); (function dem(n) { const p = kep((n - t0) / 900, 0, 1); so.textContent = Math.round(t.tong * (1 - (1 - p) ** 3)); if (p < 1) requestAnimationFrame(dem); })(t0); if (tot) KEU.tot(); }
  }

  /* ---------- luyện lại một chữ trong cả câu ---------- */
  function luyen(a, k) {
    let ban = k;
    const ve = moi => {
      hop(`<h2>Sửa chữ ${zh(a.zh)} ${py(a.py)}</h2><p>${loiGon(a)}</p>${moi ? khoiNhanXet(ban) : `<div class="cau">${zh(k.c.zh, 'z')}${py(k.c.py, 'p')}<span class="v">${esc(k.c.vi)}</span></div>`}
        <div class="nho"><button class="nut phu" id="lMau">${ic('loa')} Mẫu</button><button class="nut phu" id="lCham">${ic('loa')} Mẫu chậm</button>${moi ? `<button class="nut phu" id="lBan">${ic('loa')} Giọng bạn</button>` : ''}</div>
        <div class="mic"><button id="mic" aria-label="Chạm để nói">${ic('mic')}</button><span id="micT" role="status">Nói lại cả câu</span></div><button class="nut toi" id="lXong" style="width:100%;margin-top:10px;background:#efe6d6;color:var(--ink)">Xong</button>`);
      $('lMau').onclick = () => Tieng.mau(k.c.id); $('lCham').onclick = () => Tieng.mau(k.c.id, .7); if ($('lBan')) $('lBan').onclick = () => Tieng.giong(ban.pcm); $('lXong').onclick = () => { Tieng.dung(); dongHop(); };
      if (moi) ganNhanXet($('hopTrong'), ban);
      $('mic').onclick = () => thu({ cs: [k.c], xong: r => { const kq = r.k.kq[0], q = BKNoiCore.diemCau(kq, (MAU[k.c.id] || {}).tin); if (!q.hieu) { $('micT').textContent = 'Chưa nghe ra câu này, nói chậm và to hơn.'; return; } ban = { c: k.c, diem: q.tong, am: q.am, pcm: r.pcm, f0: r.f0, med: r.med }; const i = k.am.indexOf(a), b = q.am[i]; ve(true); $('micT').textContent = b && !b.loi ? `Chữ ${a.zh} đã đúng rồi!` : 'Gần được rồi, thử lại lần nữa'; if (b && !b.loi) KEU.tot(); else KEU.mo(); } });
    }; ve(false);
  }

  /* ---------- ảnh kết quả 1080×1920 ---------- */
  async function khoe() {
    const nut = $('kKhoe'); nut.disabled = true; const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1920; const g = cv.getContext('2d'), tai = u => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = u; }), [bg, sp] = await Promise.all([tai(BG), tai('noi/sep.webp')]), U = 'system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif', Z = '"PingFang SC","Hiragino Sans GB","Noto Sans SC","Noto Sans CJK SC","Microsoft YaHei",sans-serif', t = G.t;
    g.fillStyle = '#1D1640'; g.fillRect(0, 0, 1080, 1920); if (bg) { const s = Math.max(1080 / bg.width, 1060 / bg.height); g.save(); g.beginPath(); g.rect(0, 0, 1080, 1060); g.clip(); g.drawImage(bg, 540 - bg.width * s / 2, 0, bg.width * s, bg.height * s); g.restore(); }
    let q = g.createLinearGradient(0, 0, 0, 420); q.addColorStop(0, 'rgba(18,13,44,.85)'); q.addColorStop(1, 'rgba(18,13,44,0)'); g.fillStyle = q; g.fillRect(0, 0, 1080, 420);
    if (sp) g.drawImage(sp, 0, (G.sepTot ? 2 : 0) * 720, 660, 720, 195, 308, 690, 752);
    q = g.createLinearGradient(0, 860, 0, 1062); q.addColorStop(0, 'rgba(29,22,64,0)'); q.addColorStop(1, '#1D1640'); g.fillStyle = q; g.fillRect(0, 860, 1080, 204);
    const chu = (s, x, y, f, m = '#fff', al = 'left') => { g.font = f; g.fillStyle = m; g.textAlign = al; g.fillText(s, x, y); }, vua = (s, x, y, f, m, w) => { let n = +f.match(/(\d+)px/)[1]; for (;;) { g.font = f.replace(/\d+px/, n + 'px'); if (g.measureText(s).width <= w || n < 24) break; n -= 2; } g.fillStyle = m; g.textAlign = 'left'; g.fillText(s, x, y); };
    chu('Sếp Trung gọi lúc 7:30', 72, 150, `900 68px ${U}`); chu('Mình trả lời bằng tiếng Trung', 72, 222, `700 42px ${U}`, '#FFE98A');
    vua(String(t.tong), 66, 1290, `900 300px ${U}`, '#FFD91F', 440); chu('điểm nói', 72, 1354, `800 44px ${U}`);
    [['Rõ tiếng', t.ro], ['Thanh điệu', t.thanh], ['Xử lý việc', t.viec], ['Phản xạ', t.nhanh]].forEach(([n, v], i) => { const y = 1106 + i * 70; chu(n, 548, y + 13, `700 35px ${U}`); g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.roundRect ? g.roundRect(770, y - 8, 150, 20, 10) : g.rect(770, y - 8, 150, 20); g.fill(); g.fillStyle = '#FFD91F'; g.beginPath(); g.roundRect ? g.roundRect(770, y - 8, Math.max(20, 1.5 * v), 20, 10) : g.rect(770, y - 8, 1.5 * v, 20); g.fill(); chu(String(v), 1014, y + 14, `900 36px ${U}`, '#fff', 'right'); });
    const h = cauHay(); if (h) { g.fillStyle = '#FFF8EF'; g.beginPath(); g.roundRect ? g.roundRect(60, 1420, 960, 300, 36) : g.rect(60, 1420, 960, 300); g.fill(); chu('Câu nói hay nhất', 104, 1482, `800 34px ${U}`, '#6b6386'); vua(h.c.zh, 104, 1562, `900 70px ${Z}`, '#1D1640', 870); vua(h.c.py, 104, 1626, `700 42px ${U}`, '#1E5AA8', 870); vua(h.c.vi, 104, 1684, `600 38px ${U}`, '#4b4368', 870); }
    chu('baokhua.com', 540, 1812, `900 50px ${U}`, '#FFD91F', 'center'); chu('Điểm máy chấm để tự luyện, không phải chứng chỉ', 540, 1866, `600 30px ${U}`, '#b9b0dc', 'center');
    const b = await new Promise(r => cv.toBlob(r, 'image/png')), u = URL.createObjectURL(b), f = new File([b], 'ket-qua-noi.png', { type: 'image/png' }), chia = navigator.canShare && navigator.canShare({ files: [f] }); nut.disabled = false;
    hop(`<h2>Kết quả nói của bạn</h2><img src="${u}" alt="Ảnh kết quả nói ${t.tong} điểm"><div class="doc">${chia ? '<button class="nut" id="chia">Gửi hoặc đăng ảnh</button>' : ''}<a class="nut ${chia ? 'phu' : ''}" href="${u}" download="ket-qua-noi.png">Tải ảnh về máy</a><button class="nut toi" id="hDong" style="background:#efe6d6;color:var(--ink)">Đóng</button></div>`);
    if (chia) $('chia').onclick = () => navigator.share({ files: [f], title: 'Kết quả nói' }).catch(() => {}); $('hDong').onclick = () => { dongHop(); URL.revokeObjectURL(u); };
  }

  /* ---------- mở trang ---------- */
  window.__noi = { G, May, Mic, ketQua, D, khoe };
  manMo(); if (IN_FRAME) Bridge.post({ kind: 'ready' });
  // tải máy chấm khi trang đã rảnh; tiết kiệm dữ liệu thì đợi tới lúc bấm "Nghe máy"
  const cn = navigator.connection || {}; if (!cn.saveData && !/2g/.test(cn.effectiveType || '')) setTimeout(() => May.tai(), 500);
  addEventListener('pagehide', () => { Mic.dong(); Tieng.dung(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && G.dungThu) G.dungThu(); });
})();
