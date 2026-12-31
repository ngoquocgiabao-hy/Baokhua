/* =====================================================================
   CẢNH NÓI · trường quay cho noi.html (v2)
   San  : bật phim trường 3D (noi-canh.js) phía sau giao diện, cắt cảnh theo diễn biến cuộc gọi, tự hạ chất lượng khi máy chậm.
          Máy không có WebGL2, bật ?phang=1 hoặc quá chậm thì tắt hẳn, trang quay về hình sếp vẽ sẵn (noi/sep.webp).
   Phim : "Phim của bạn": diễn lại cả cuộc gọi bằng chính giọng người học, khớp miệng theo từng chữ, quay thành phim dọc 720×1280.
          Dựng ngay trên máy, không gửi đi đâu; chỉ rời máy khi người học tự bấm gửi hoặc tải.
   ===================================================================== */
(function (root) {
  'use strict';
  const { QS } = BKMini, D = BKNoi, MAU = root.BKNoiMau || {}, $ = id => document.getElementById(id), kep = (x, a, b) => Math.max(a, Math.min(b, x)), cho = ms => new Promise(r => setTimeout(r, ms));
  const giay = k => Math.max(0, (k * 4 - 30) / 100);   // khung của máy chấm → giây trong đoạn thu
  /** khẩu hình của một câu đọc sẵn */
  const hinhMau = c => { const m = MAU[c.a || c.id]; return m && m.moc ? D.khauHinh(D.amCau(c), m.moc.map(x => x / 100), m.d) : [[0, 'm']]; };
  /** khẩu hình lời Việt chỉ hiện chữ: lấy theo nguyên âm */
  function hinhViet(t) { const ra = []; let s = 0; for (const w of t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/đ/g, 'd').split(/\s+/)) { const v = w.match(/[aeiouy]/g); if (/^[bmp]/.test(w)) ra.push([s, 'm']); (v || ['e']).slice(0, 2).forEach((c, i) => ra.push([s + .05 + i * .08, c === 'y' ? 'i' : c])); s += .19; if (/[.,…!?]$/.test(w)) { ra.push([s, 'm']); s += .22; } } ra.push([s, 'm']); return [ra, s]; }

  const San = (() => {
    const cv = $('san'), KHOA = QS.has('muc'), app = $('app'); let S = null, tat = QS.has('phang'), truoc = 0, che = 0, cheDich = 0, dem = 0, tong = 0, bo = 0, ban = false, dangMo = null; const C = { hien: null };
    const coGL = () => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch (e) { return false; } };
    const mucDau = () => { if (KHOA) return +QS.get('muc'); const n = navigator, ios = /iP(hone|ad)|Macintosh/.test(n.userAgent); return ios || (n.deviceMemory || 4) >= 6 ? 2 : (n.deviceMemory || 4) >= 4 ? 1 : 0; };
    function mo(canh) {
      if (tat || !coGL()) { tat = true; return Promise.resolve(false); } if (dangMo) return dangMo;
      return dangMo = Promise.all([import('./noi-canh.js'), canh.hoi ? import('./noi-truong.js') : null]).then(([m, them]) => { if (them) m.them(them); S = m.moTruong(cv, { muc: mucDau() }); xep(canh); co(); document.body.classList.add('co3d'); truoc = performance.now(); requestAnimationFrame(vong); return true; }).catch(e => { console.warn('[noi] không mở được cảnh 3D:', e && e.message); tatHan(); return false; });
    }
    function tatHan() { tat = true; document.body.classList.remove('co3d'); if (S) { try { S.bo(); } catch (e) {} } S = null; }
    /** xếp diễn viên của một cảnh */
    function xep(q) { if (!S) return; C.q = q; S.datChung(q.hoi ? q.noi : null, q.phu); if (q.nv) q.nv.forEach(([id, ten, x, z, g, d]) => S.dat(id, q.hoi && id === 'toi' && C.vai === 'nu' ? 'nu' : ten, q.noi, x, z, g, d)); else { S.dat('toi', C.vai === 'nu' ? 'nu' : 'abao', 'duong', 0, .8, -8, { cu: 'phone' }); S.dienThoai('toi'); S.dat('sep', 'sep', 'kho', 0, 0, 0); } }
    function co() { if (!S || ban) return; S.co(app.clientWidth, app.clientHeight); cheDich = doChe(); che = cheDich; S.che(che); }
    const doChe = () => { const e = $(C.hien); if (!e || e.hidden) return cheDich; const b = e.querySelector('[data-che]'); if (!b || !b.offsetHeight) return .1; const H = app.clientHeight; return kep((H - b.offsetTop) / H, 0, .74); };
    function vong(t) {
      if (!S) return; requestAnimationFrame(vong); if (document.hidden || ban || (C.hien === 'kq' && $('kq').scrollTop > app.clientHeight * .5)) { truoc = t; return; }
      const dt = Math.min(.05, (t - truoc) / 1000); if (S.muc === 0 && t - truoc < 30) return; const cham = t - truoc; truoc = t;
      cheDich = doChe(); che += (cheDich - che) * (1 - Math.exp(-dt * 9)); S.che(che); S.buoc(dt); S.ve();
      if (KHOA || bo-- > 0) return; tong += Math.min(400, cham); if (++dem >= 45) { const tb = tong / dem; dem = tong = 0; bo = 20; if (tb > 40) { if (S.muc > 0) { S.muc_(S.muc - 1); co(); } else if (tb > 120) tatHan(); } }
    }
    const nhanh = () => { cheDich = doChe(); che = cheDich; if (S) S.che(che); bo = Math.max(bo, 12); };
    addEventListener('resize', co);
    const o = {
      mo, get co3d() { return !!S; }, get S() { return S; }, C, xep, nhanh,
      /** đang ở màn nào (id của section): để biết bảng nào che phía dưới */
      man(id) { C.hien = id; requestAnimationFrame(nhanh); },
      vai(v) { C.vai = v; if (S && C.q && C.q.hoi) xep(C.q); else if (S && C.q && !C.q.nv) { S.dat('toi', v === 'nu' ? 'nu' : 'abao', 'duong', 0, .8, -8, { cu: 'phone' }); S.dienThoai('toi'); } },
      quay(m, lai) { if (S) { S.quay(m, { lai }); nhanh(); } },
      dien(id, d) { if (S) S.dien(id, d); },
      /** vào câu: đúng nét mặt, cử chỉ, góc máy ghi trong DIEN */
      vao(id, ma, gi = {}) { if (!S) return; const [mat, cu, may] = D.DIEN[ma] || []; if (may && !gi.giuMay) o.quay(gi.may || may, true); S.dien(id, { mat, cu: cu || (id === 'toi' && !C.q.nv ? 'phone' : null) }); if (mat === 'gian') { S.rung(.55); S.day(); } else if (mat === 'ngac') S.day(); },
      noi(id, hinh, dai) { if (S) S.noi_(id, hinh, dai); }, im(id) { if (S) S.im(id); }, song(id, v) { if (S) S.song(id, v); },
      no(id) { if (!S || !S.nv[id]) return; const r = S.nv[id].root.position; S.no(r.x, 1.75, r.z + .2); },
      hang(k) { if (S && !C.q.hoi) S.truong('kho').hangVe(k); }, xe(k) { if (S && !C.q.hoi) { const t = S.truong('duong'); t.xong(k); t.chay(k); } },
      /** ảnh tĩnh từ cảnh: vẽ một khung w×h rồi trả canvas */
      anh(may, w, h, d = {}) { if (!S) return null; ban = true; const t = S.may; S.co(w, h, 1); S.che(d.che || 0); if (d.truoc) d.truoc(S); S.quay(may, { lai: 1 }); for (let i = 0; i < (d.buoc || 24); i++) S.buoc(.05); const nv = S.nv[d.ai || 'sep']; if (nv && nv.guong) { nv.guong.cT = 0; nv.guong.chop = 9; S.buoc(.001); } S.ve(); const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(cv, 0, 0, w, h); ban = false; if (t) S.quay(t, { lai: 1 }); co(); return c; },
      giu(k) { ban = k; if (!k) { truoc = performance.now(); co(); } }, canvas: cv, hinhMau, hinhViet, tatHan
    };
    return o;
  })();

  /* ================= PHIM CỦA BẠN ================= */
  const W = 720, H = 1280, U = 'system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif', Z = '"PingFang SC","Hiragino Sans GB","Noto Sans SC","Noto Sans CJK SC","Microsoft YaHei",sans-serif';
  /* TikTok, Zalo nhận tốt nhất mp4 H.264 + AAC; Safari chỉ hiểu 'video/mp4' gọn; còn lại dùng webm */
  const SAFARI = /^((?!chrome|android|crios).)*safari/i.test(navigator.userAgent) || /iP(hone|ad)/.test(navigator.userAgent), LOAI = ['video/mp4;codecs="avc1.4D401F,mp4a.40.2"', 'video/mp4;codecs="avc1.42E01E,mp4a.40.2"', ...(SAFARI ? ['video/mp4'] : []), 'video/webm;codecs="vp9,opus"', 'video/webm;codecs="vp8,opus"', 'video/webm'];
  const Phim = {
    /** máy này quay được không */
    duoc() { try { return !!(San.co3d && root.MediaRecorder && HTMLCanvasElement.prototype.captureStream && LOAI.some(l => MediaRecorder.isTypeSupported(l))); } catch (e) { return false; } },
    /** kịch bản phim từ cuộc gọi vừa xong: [{ t, dai, ai, c, buf, hinh, may, mat, cu, diem }] */
    async kichBan(C, kq, tot, ctx) {
      const ds = []; let t = 0; const tai = async a => ctx.decodeAudioData(await (await fetch(`noi/tieng/${a}.mp3`)).arrayBuffer());
      const them = (o, nghi = .16) => { const d = D.DIEN[o.ma] || []; ds.push(Object.assign({ t, mat: d[0], cu: d[1], may: d[2] }, o)); t += o.dai + nghi; };
      const viec = []; C.luot.forEach((l, i) => { const k = kq[i]; if (l.sep) viec.push([l.sep, 'sep']); if (k && (k.pcm || k.mau)) viec.push([k, 'toi']); if (k && k.c && k.c.dap) viec.push([k.c.dap, 'sep']); }); if (C.ket) viec.push([tot ? C.ket.tot : C.ket.vua, 'sep', 1]);
      const bufs = await Promise.all(viec.map(([c, ai]) => ai === 'sep' ? tai(c.a) : c.mau ? tai(c.c.id) : null));
      them({ ai: 'ke', kieu: 'mo', dai: 1.9, may: C.hoi ? 'xa' : 'toiXa', mat: C.hoi ? 'hien' : 'lo' }, 0);
      viec.forEach(([c, ai, cuoi], i) => {
        if (ai === 'sep') them({ ai, ma: c.a, c, buf: bufs[i], dai: bufs[i].duration, hinh: hinhMau(c), cuoi }, cuoi ? .1 : .12);
        else if (c.mau) them({ ai, ma: c.c.id, c: c.c, buf: bufs[i], dai: bufs[i].duration, hinh: hinhMau(c.c), moc: ((MAU[c.c.id] || {}).moc || []).map(x => x / 100), mau: true }, .14);
        else {   // giọng người học: cắt phần im đầu cuối, khớp miệng theo mốc từng chữ máy chấm vừa canh
          const x = c.pcm, moc = c.am.map(a => giay(a.khung)), dau = Math.max(0, moc[0] - .16); let ket = x.length; while (ket > 0 && Math.abs(x[ket - 1]) < .02) ket--; const het = Math.min(x.length / 16000, Math.max(ket / 16000, moc[moc.length - 1] + .3) + .08), n = Math.max(1, Math.round((het - dau) * 16000)), b = ctx.createBuffer(1, n, 16000), y = b.getChannelData(0); let m = .04; const s0 = Math.round(dau * 16000); for (let j = 0; j < n; j++) { y[j] = x[s0 + j] || 0; m = Math.max(m, Math.abs(y[j])); } const g = Math.min(8, .82 / m); for (let j = 0; j < n; j++) y[j] *= g * Math.min(1, j / 160, (n - j) / 400);
          them({ ai, ma: c.c.id, c: c.c, buf: b, dai: n / 16000, hinh: D.khauHinh(D.amCau(c.c), moc.map(v => v - dau), n / 16000), moc: moc.map(v => v - dau), diem: c.diem }, .14);
        }
      });
      if (tot) them({ ai: 'ke', kieu: 'xe', dai: 1.6, may: C.hoi ? 'hai' : 'xeDi', mat: 'cuoi' }, 0); them({ ai: 'ke', kieu: 'ket', dai: 2.6 }, 0);
      return { ds, dai: t };
    },
    /** chữ trên phim, vẽ bằng canvas 2D */
    chu(g, k, u, p) {   // k: đoạn đang chiếu, u: giây trong đoạn, p: { diem, tot, vai }
      const mo = (a, b) => kep((u - a) / (b - a), 0, 1), vua = (s, f, w) => { let n = +f.match(/(\d+)px/)[1]; for (;;) { g.font = f.replace(/\d+px/, n + 'px'); if (g.measureText(s).width <= w || n < 18) return n; n -= 2; } };
      const vien = (s, x, y, m, d = 9) => { g.lineJoin = 'round'; g.lineWidth = d; g.strokeStyle = 'rgba(12,19,38,.88)'; g.strokeText(s, x, y); g.fillStyle = m; g.fillText(s, x, y); };
      let q = g.createLinearGradient(0, 860, 0, H); q.addColorStop(0, 'rgba(12,19,38,0)'); q.addColorStop(1, 'rgba(12,19,38,.82)'); g.fillStyle = q; g.fillRect(0, 860, W, H - 860); g.textAlign = 'center'; g.textBaseline = 'alphabetic';
      if (k.kieu === 'mo') { q = g.createLinearGradient(0, 0, 0, 420); q.addColorStop(0, 'rgba(12,19,38,.8)'); q.addColorStop(1, 'rgba(12,19,38,0)'); g.fillStyle = q; g.fillRect(0, 0, W, 420); g.save(); g.translate(W / 2, 0); const e = 1 - (1 - mo(0, .3)) ** 3; g.scale(.9 + .1 * e, .9 + .1 * e); g.globalAlpha = e; g.font = `900 74px ${U}`; const [t1, t2] = p.C && p.C.phim || ['Sếp Trung gọi', 'lúc 7:30 sáng']; vua(t1, `900 74px ${U}`, 640); vien(t1, 0, 168, '#fffdf5', 14); vua(t2, `900 74px ${U}`, 640); vien(t2, 0, 250, '#FFD91F', 14); g.font = `700 36px ${U}`; vien('Mình trả lời bằng tiếng Trung', 0, 312, '#fffdf5', 10); g.restore(); return; }
      if (k.kieu === 'ket') {
        const e = 1 - (1 - mo(0, .35)) ** 3; g.fillStyle = `rgba(12,19,38,${.93 * e})`; g.fillRect(0, 0, W, H); g.globalAlpha = e; g.font = `800 38px ${U}`; g.fillStyle = '#bcd0f5'; g.fillText(p.diem == null ? 'Lần tới, giọng trong phim là của bạn' : 'Điểm nói của mình', W / 2, 420); g.font = `900 250px ${U}`; g.fillStyle = '#FFD91F'; if (p.diem == null) { g.font = `900 120px ${Z}`; g.fillText('开口说', W / 2, 590); g.font = `800 44px ${U}`; g.fillText('kāikǒu shuō · mở miệng nói', W / 2, 656); } else g.fillText(String(Math.round(p.diem * (1 - (1 - mo(.1, .9)) ** 3))), W / 2, 650); g.font = `900 46px ${U}`; g.fillStyle = '#fffdf5'; g.fillText(p.C && p.C.xong ? p.C.xong[p.tot ? 0 : 1] : p.tot ? 'Sếp yên tâm cúp máy' : 'Sếp vẫn còn lo', W / 2, 736);
        g.fillStyle = '#FFD91F'; g.beginPath(); g.roundRect(W / 2 - 250, 900, 500, 104, 28); g.fill(); g.fillStyle = '#1D1640'; g.font = `900 50px ${U}`; g.fillText('baokhua.com', W / 2, 969); g.font = `600 27px ${U}`; g.fillStyle = '#bcd0f5'; g.fillText('Điểm máy chấm để tự luyện, không phải chứng chỉ', W / 2, 1070); g.globalAlpha = 1; return;
      }
      if (!k.c) return; const c = k.c, am = D.amCau(c), toi = k.ai === 'toi', moc = toi ? k.moc : ((MAU[c.a] || {}).moc || []).map(x => x / 100), Y = 1052;
      /* chữ Hán sáng dần theo giọng đọc */
      const n = vua(c.zh, `900 68px ${Z}`, 640), rong = g.measureText(c.zh).width; let x = (W - rong) / 2, i = 0; g.textAlign = 'left'; for (const ch of c.zh) { const la = /[\u4e00-\u9fff]/.test(ch), den = !la || u >= (moc[i] || 0) - .03; if (la) i++; const w = g.measureText(ch).width; vien(ch, x, Y, den ? toi ? '#FFD91F' : '#fffdf5' : 'rgba(255,253,245,.42)', 12); x += w; } g.textAlign = 'center';
      vua(c.py, `700 36px ${U}`, 650); vien(c.py, W / 2, Y + 54, '#bcd0f5', 8); vua(c.vi, `700 34px ${U}`, 650); vien(c.vi, W / 2, Y + 104, '#fffdf5', 8);
      g.font = `800 27px ${U}`; const ten = toi ? (k.mau ? 'Giọng mẫu' : 'Giọng mình') : p.C && p.C.hoi ? `${p.C.ai.zh} · ${p.C.ai.ten}` : '王经理 · Quản lý Vương', r = g.measureText(ten).width + 40; g.fillStyle = toi ? '#FFD91F' : '#c8102e'; g.beginPath(); g.roundRect(W / 2 - r / 2, Y - n - 72, r, 46, 23); g.fill(); g.fillStyle = toi ? '#1D1640' : '#fff'; g.font = `800 27px ${U}`; g.fillText(ten, W / 2, Y - n - 40);
      if (toi && k.diem != null) { const e = kep((u - k.dai + .42) / .22, 0, 1); if (e > 0) { const s = e < 1 ? .4 + .8 * e : 1; g.save(); g.translate(W - 118, 176); g.rotate(.1); g.scale(s, s); g.fillStyle = k.diem >= 80 ? '#19a45b' : k.diem >= 60 ? '#ff9a3d' : '#e2343a'; g.beginPath(); g.arc(0, 0, 74, 0, 7); g.fill(); g.lineWidth = 7; g.strokeStyle = '#fffdf5'; g.stroke(); g.fillStyle = '#fffdf5'; g.font = `900 66px ${U}`; g.fillText(String(k.diem), 0, 16); g.font = `800 22px ${U}`; g.fillText('điểm', 0, 46); g.restore(); } }
    },
    /** diễn viên và máy quay vào một đoạn */
    vaoDoan(k) {
      const S = San.S; if (k.kieu === 'xe') { San.xe(1); S.dien('toi', { mat: 'cuoi', cu: 'vay2', vui: 1.6 }); if (San.C.q.hoi) { S.dien('sep', { mat: 'cuoi', cu: 'vay2' }); San.no('toi'); } S.quay(k.may, { lai: 1 }); return; } if (k.kieu === 'ket') return;
      if (k.cuoi && k.may === 'hangVe') San.hang(1); S.dien(k.ai === 'sep' ? 'sep' : 'toi', { mat: k.mat, cu: k.cu || null }); S.quay(k.may, { lai: 1 }); if (k.mat === 'gian') { S.rung(.55); S.day(); } else if (k.mat === 'ngac') S.day(); if (k.hinh) S.noi_(k.ai, k.hinh, k.dai);
    },
    /** máy chiếu: trả hàm f(t, dt) vẽ khung ở giây t lên canvas 2D g (dùng chung cho quay trên điện thoại và tools/noi/phim-mau.js) */
    may(ds, g, p) { const S = San.S; let i = 0; Phim.vaoDoan(ds[0]); return (t, dt) => { while (i + 1 < ds.length && ds[i + 1].t <= t) Phim.vaoDoan(ds[++i]); S.buoc(Math.max(.001, dt)); S.ve(); g.drawImage(San.canvas, 0, 0, W, H); Phim.chu(g, ds[i], t - ds[i].t, p); }; },
    /** nối tiếng của kịch bản vào `ra`, bắt đầu ở giây t0 */
    tieng(ctx, ds, ra, t0) { return ds.filter(k => k.buf).map(k => { const s = ctx.createBufferSource(); s.buffer = k.buf; let d = s; if (k.ai === 'toi' && !k.mau) { const loc = ctx.createBiquadFilter(); loc.type = 'highpass'; loc.frequency.value = 95; s.connect(loc); d = loc; } d.connect(ra); s.start(t0 + k.t); return s; }); },
    /** chiếu và quay cùng lúc lên canvas 2D `man`; trả { blob, loai, dai } */
    async quay(man, C, kq, tot, diem, ctx, o = {}) {
      const { ds, dai } = await Phim.kichBan(C, kq, tot, ctx), S = San.S, g = man.getContext('2d', { alpha: false }); man.width = W; man.height = H; San.giu(true); San.hang(0); San.xe(0); S.co(W, H, 1); S.che(0);
      const ra = ctx.createMediaStreamDestination(), tong = ctx.createDynamicsCompressor(); tong.threshold.value = -14; tong.ratio.value = 3; const loa = ctx.createGain(); loa.gain.value = o.im ? 0 : 1; tong.connect(ra); tong.connect(loa).connect(ctx.destination);
      const nhac = Phim.nhac(ctx, tong, dai), t0 = ctx.currentTime + .25, src = Phim.tieng(ctx, ds, tong, t0);
      const lu = man.captureStream(30); ra.stream.getAudioTracks().forEach(a => lu.addTrack(a)); const loai = LOAI.find(l => MediaRecorder.isTypeSupported(l)), may = new MediaRecorder(lu, { mimeType: loai, videoBitsPerSecond: 5e6, audioBitsPerSecond: 128e3 }), phan = []; may.ondataavailable = e => { if (e.data.size) phan.push(e.data); }; const xong = new Promise(r => { may.onstop = r; });
      let truoc = ctx.currentTime, het = false; const chieu = Phim.may(ds, g, { diem, tot, C });
      const khung = () => { const t = Math.max(0, ctx.currentTime - t0), dt = Math.min(.08, ctx.currentTime - truoc); truoc = ctx.currentTime; chieu(t, dt); if (o.tien) o.tien(Math.min(1, t / dai)); return t; };
      khung(); may.start(1000);
      await new Promise(r => { const buoc = () => { if (het) return; if (o.huy && o.huy()) { het = true; r(); return; } const t = khung(); if (t >= dai) { het = true; r(); return; } requestAnimationFrame(buoc); }; requestAnimationFrame(buoc); });
      src.forEach(s => { try { s.stop(); } catch (e) {} }); nhac(); if (may.state !== 'inactive') may.stop(); await xong; lu.getTracks().forEach(t => t.stop()); tong.disconnect(); San.xe(0); San.giu(false);
      return o.huy && o.huy() ? null : { blob: new Blob(phan, { type: loai.split(';')[0] }), loai: loai.split(';')[0], dai };
    },
    /** nhạc nền rất nhỏ của game (bk-audio.js) và tiếng chuông mở đầu, xếp lịch sẵn một lần nên chạy được cả với OfflineAudioContext; trả hàm tắt */
    nhac(ctx, ra, dai) {
      const t = ctx.currentTime + .25, g = ctx.createGain(); g.connect(ra); for (const d of [0, .62]) [[880, 0], [1108, .1], [1318, .2]].forEach(([f, k]) => { const o = ctx.createOscillator(), v = ctx.createGain(), s = t + .25 + d + k; o.frequency.value = f; v.gain.setValueAtTime(0, s); v.gain.linearRampToValueAtTime(.07, s + .01); v.gain.exponentialRampToValueAtTime(.0004, s + .3); o.connect(v).connect(g); o.start(s); o.stop(s + .34); });
      if (root.BKAudio) try { const n = ctx.createGain(); n.gain.setValueAtTime(.0001, t); n.gain.linearRampToValueAtTime(.55, t + 1.2); n.gain.setValueAtTime(.55, t + dai - 1.4); n.gain.linearRampToValueAtTime(.0001, t + dai); n.connect(ra); root.BKAudio.engine(ctx, n, { lite: true }).music({ ids: ['chieu'], vol: .24, mood: () => 'day', sea: true }).render(t, t + Math.max(4, dai - .6), 1); return () => { n.gain.cancelScheduledValues(0); n.disconnect(); }; } catch (e) {}
      return () => {};
    }
  };
  root.BKSan = San; root.BKPhimBan = Phim;
})(window);
