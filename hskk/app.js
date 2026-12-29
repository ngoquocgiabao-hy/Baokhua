/* =====================================================================
   ĐẠO DIỄN BUỔI HỌC: trạng thái, máy quay, tiếng, đồng hồ, nút bấm, màn của thầy.
   Mọi nút đều là data-a="việc", bấm ở trang chính hay ở cửa sổ của thầy đều vào bảng VIEC.
   ===================================================================== */
import * as THREE from 'three';
import { NHAC, TRANH, HOI, tach, moiCau } from './bai.js';
import { MOC } from './moc.js';
import { REDUCED, V3, clamp, lerp, fxRoot, stepFx, setSeg } from '../hotel/w-kit.js';
import { datMuc } from '../hotel/w-nguoi.js';
import { taoVinh } from './vinh.js';
import { taoSong, MAU } from './song.js';
import { taoBe, GOC, CACH, TO } from './canh.js';
import { taoCau, taoDen, CX, NHIP, CAO, DX } from './cau.js';

const $ = s => document.querySelector(s), esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const zh = (t, k = '') => `<span lang="zh-CN" class="${k}">${t}</span>`;
const CHU = NHAC.map(tach), DEN = ['今', '护', '附', '七', '茶', '房', '雨', '海', '雨', '话', '船', '客', '生', '友', '周'];
const TEN = { nhac: 'Nhắc lại', tranh: 'Xem tranh', hoi: 'Trả lời', ket: 'Kết quả' }, SO = { nhac: NHAC.length, tranh: TRANH.length, hoi: HOI.length, ket: 1 };
const MUI = { t: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>', p: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>' };

/* ---------- trạng thái ---------- */
let kho = {}; try { kho = JSON.parse(localStorage.getItem('bk_noi_hsk3') || '{}') || {}; } catch (e) { }
const S = { tram: 'mo', i: 0, kq: kho.kq || {}, ten: kho.ten || '', che: false, mo: {}, loi: 0, chon: [0, 0], cheMau: false, thi: null, goi: '', thay: false };
const luu = () => { try { localStorage.setItem('bk_noi_hsk3', JSON.stringify({ kq: S.kq, ten: S.ten })); } catch (e) { } };
const khoa = (t = S.tram, i = S.i) => t[0] + i, KQ = k => S.kq[k] || (S.kq[k] = { d: 0, sai: [], dung: [] });

/* ---------- tiếng ---------- */
const may = new Audio(); may.preservesPitch = true; let hetDoan = null, AC = null;
const nguon = m => (window.HSKK_TIENG && window.HSKK_TIENG[m]) || `tieng/${m}.mp3`;
const moc = (m, n) => { const q = MOC[m]; if (q && q.m && q.m.length === n) return q.m; const d = q ? q.d : n * .32 + .3; return Array.from({ length: n }, (_, i) => [.1 + i * (d - .2) / n, .1 + (i + .92) * (d - .2) / n]); };
function im() { may.pause(); hetDoan = null; may.onended = null; song.dung_(); }
function doc(m, o = {}) {
  im(); if (may.dataset.m !== m) { may.src = nguon(m); may.dataset.m = m; } may.playbackRate = (o.nhanh || 1) * Math.min(TUA.k, 8); const den = o.den; try { may.currentTime = o.tu || 0; } catch (e) { }
  return new Promise(ra => { hetDoan = () => { hetDoan = null; ra(); }; may.onended = () => hetDoan && hetDoan(); may.dataset.den = den || ''; if (o.tu) may.onloadedmetadata = () => { may.currentTime = o.tu; may.onloadedmetadata = null; }; const p = may.play(); if (p) p.catch(() => { bao('Bấm lại lần nữa để nghe tiếng.'); ra(); }); });
}
function bip(cao = 880, dai = .16) { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); AC.resume(); const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime; o.type = 'sine'; o.frequency.value = cao; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.16, t + .015); g.gain.exponentialRampToValueAtTime(.0008, t + dai); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + dai + .02); } catch (e) { } }

/* ---------- thu tiếng trò (chỉ nằm trên máy này) ---------- */
const Thu = { luong: null, ghi: null, bang: {}, async mo() { if (this.luong) return true; if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) { bao('Chỗ này không mở được micro. Mở trang bằng Chrome hoặc Safari rồi thử lại.'); return false; } try { this.luong = await navigator.mediaDevices.getUserMedia({ audio: true }); return true; } catch (e) { bao('Chưa được phép dùng micro ở đây, nên không thu được.'); return false; } },
  batDau(k) { if (!this.luong || this.ghi) return; const m = [], r = this.ghi = new MediaRecorder(this.luong); r.ondataavailable = e => m.push(e.data); r.onstop = () => { if (this.bang[k]) URL.revokeObjectURL(this.bang[k]); this.bang[k] = URL.createObjectURL(new Blob(m, { type: r.mimeType })); this.ghi = null; ve(); }; r.start(); ve(); },
  xong() { if (this.ghi && this.ghi.state !== 'inactive') this.ghi.stop(); }, nghe(k) { if (!this.bang[k]) return; im(); may.dataset.m = ''; may.playbackRate = 1; may.src = this.bang[k]; may.play().catch(() => { }); } };

/* ---------- đồng hồ ---------- */
let dem = null; const TUA = { k: 1 };   // TUA.k chỉ dùng khi chạy thử máy: 30 là đồng hồ và tiếng chạy nhanh hơn
function hen(giay, nhan, thu) { huyHen(); return new Promise(ra => { dem = { het: giay, tong: giay, ra, thu, giayCu: -1, luc: performance.now() }; $('#dem').hidden = false; $('#dem').classList.toggle('thu', !!thu); $('#dem span').textContent = nhan; }); }
function huyHen(xong) { if (!dem) return; const d = dem; dem = null; $('#dem').hidden = true; vinh && vinh.matTroi(null); d.ra(!!xong); }
/* tính theo giờ thật, nên cửa sổ bị che hay máy chậm thì đồng hồ vẫn đúng */
function buocDem() { if (hetDoan && may.dataset.den && may.currentTime >= +may.dataset.den) { may.pause(); hetDoan(); } if (!dem) return; const nay_ = performance.now(); dem.het -= (nay_ - dem.luc) / 1000 * TUA.k; dem.luc = nay_; const c = Math.max(0, Math.ceil(dem.het)); if (c !== dem.giayCu) { dem.giayCu = c; $('#dem b').textContent = c >= 60 ? `${Math.floor(c / 60)}:${String(c % 60).padStart(2, '0')}` : c; if (c <= 3 && c > 0) bip(660, .07); } $('#dem .k').style.strokeDashoffset = 1 - clamp(dem.het / dem.tong, 0, 1); if (S.tram === 'hoi' && dem.thu) vinh.matTroi(clamp(dem.het / dem.tong, 0, 1)); if (dem.het <= 0) { bip(520, .3); huyHen(true); } }

let tBao; function bao(t) { const b = $('#bao'); b.textContent = t; b.classList.add('hien'); clearTimeout(tBao); tBao = setTimeout(() => b.classList.remove('hien'), 3200); }

/* ---------- cảnh ---------- */
let vinh, song, beX, cau, den, R, scene, cam, W = 1, H = 1, T = 0;
const tam = new V3(), tw = { t: 1, T: 1, p: new V3(), l: new V3(), f: 38 }, dP = new V3(), dL = new V3(), nayL = new V3(); let cheD = 0, cheT = 0, cheP = 0, xoay = 0, xoayD = 0, keo = 0, keoD = 0, khoaMay = '';
/** máy quay: khung cần thấy {c: tâm, w, h, huong} → đặt máy vừa phần màn hình còn trống */
function khung() {
  const doc_ = W / H < 1, o = { c: new V3(), w: 14, h: 7, d: new V3(0, .22, 1), f: 36 };
  if (S.tram === 'mo') { o.c.set(doc_ ? 1.9 : 1.4, 1.9, 0); o.w = doc_ ? 7 : 11; o.h = 6.4; o.d.set(-.16, .13, 1); o.khongBu = !doc_; if (!doc_) o.c.x -= 2.2; }
  else if (S.tram === 'nhac') { const w = song.dai + 2.6; o.h = 5.6; o.d.set(0, .17, 1); if (doc_) { o.w = 7.4; const nua = 2.5; o.c.x = song.dai <= 5 ? song.dai / 2 : clamp((song.x < 0 && !song.dangChay ? nua : song.x + .4) + keo, nua, Math.max(nua, song.dai - 2.9)); } else { o.w = w; o.c.x = song.dai / 2 - .3; } o.c.y = 2.2; }
  else if (S.tram === 'tranh') { o.c.set(GOC + S.i * CACH, 3.15, 0); o.w = doc_ ? 12.4 : 14.8; o.h = 9.0; o.d.set(.10, .20, 1); }
  else if (S.tram === 'hoi') { if (doc_) { o.c.set(clamp(cau.x() + 2.5, CX - 12, CX + 13), 5.4, 0); o.w = 15; o.h = 11; } else { o.c.set(CX + .5, 5.9, 0); o.w = NHIP * 5 + 6; o.h = 13.4; } o.d.set(-.20, .035, 1); }
  else { o.c.set(DX, 6.2, 0); o.w = doc_ ? 13.5 : 25; o.h = 13; o.d.set(0, -.03, 1); }
  return o;
}
function mayQuay(dt) {
  const o = khung(), f = o.f * Math.PI / 180, tan = Math.tan(f / 2), hR = Math.max(120, H - (o.khongBu ? 0 : cheD + cheT)), wR = Math.max(120, W - cheP), dist = Math.max(o.h / 2 / tan * H / hR, o.w / 2 / tan * H / wR);
  xoayD *= Math.exp(-dt * (giu ? 0 : 1.6)); xoay = lerp(xoay, xoayD, 1 - Math.exp(-dt * 8)); const a = Math.atan2(o.d.x, o.d.z) + xoay + (REDUCED ? 0 : Math.sin(T * .23) * .018), n = Math.hypot(o.d.x, o.d.z); dP.set(Math.sin(a) * n, o.d.y + (REDUCED ? 0 : Math.sin(T * .31) * .008), Math.cos(a) * n).normalize().multiplyScalar(dist).add(o.c); if (dP.y < .7) dP.y = .7; dL.copy(o.c);
  const k = S.tram + (S.tram === 'tranh' ? S.i : ''); if (k !== khoaMay) { const xa = khoaMay && khoaMay.replace(/\d/, '') !== S.tram; khoaMay = k; if (S.tram !== 'mo') { tw.t = 0; tw.T = REDUCED ? .01 : xa ? 2.3 : 1.5; tw.cao = xa ? 7 : 1.2; tw.p.copy(cam.position); tw.l.copy(nayL); } }
  if (tw.t < 1) { tw.t = Math.min(1, tw.t + dt / tw.T); const e = tw.t < .5 ? 4 * tw.t ** 3 : 1 - Math.pow(-2 * tw.t + 2, 3) / 2; cam.position.lerpVectors(tw.p, dP, e); cam.position.y += Math.sin(e * Math.PI) * tw.cao; nayL.lerpVectors(tw.l, dL, e); }
  else { const q = 1 - Math.exp(-dt * 4.2); cam.position.lerp(dP, q); nayL.lerp(dL, q); }
  cam.lookAt(nayL); cam.fov = o.f; cam.aspect = W / H; oy = lerp(oy, o.khongBu ? 0 : (cheD - cheT) / 2, 1 - Math.exp(-dt * 6)); ox = lerp(ox, cheP / 2, 1 - Math.exp(-dt * 6)); cam.setViewOffset(W, H, ox, oy, W, H); cam.updateProjectionMatrix();
}
let ox = 0, oy = 0, giu = null, dpr = 1.5, mucBong = true;
function co() { W = innerWidth; H = innerHeight; R.setPixelRatio(Math.min(dpr, devicePixelRatio || 1)); R.setSize(W, H, false); doChe(); }
function doChe() { const b = $('#bang'); cheD = b.hidden ? 0 : b.offsetHeight + 14; if (S.tram === 'mo') { const m = $('#mo'); cheD = W / H < 1 ? m.offsetHeight + 12 : 0; } cheT = $('#dau').hidden ? 0 : (W < 821 ? 92 : 100); cheP = S.thay && W > 820 ? 380 : 0; document.body.style.setProperty('--bd', cheD + 'px'); document.body.dataset.tram = S.tram; document.body.dataset.nhip = S.tram === 'hoi' && cau && cau.xong ? 1 : 0; if (vinh) { vinh.lech = W / H < 1 ? .05 : 0; vinh.thap = W / H < 1 ? .72 : 1; } }

/* nhịp vẽ và tự hạ độ nét khi máy yếu */
let cu = 0, dem_ = 0, tong = 0;
function nhip(t) {
  requestAnimationFrame(nhip); const th = Math.min(200, t - cu); cu = t; const dt = Math.min(.05, th / 1000); T += dt;
  if (th < 200 && T > 4) { tong += th; if (++dem_ >= 50) { const tb = tong / dem_; dem_ = tong = 0; if (tb > 24) { if (dpr > .8) { dpr = Math.max(.75, Math.min(dpr, devicePixelRatio || 1) * .8); co(); } else if (mucBong) { mucBong = false; R.shadowMap.enabled = false; vinh.nang.castShadow = false; } } } }
  buocDem(); const S_ = S.tram; tam.copy(S_ === 'tranh' ? tmp.set(GOC + S.i * CACH, 2, 0) : S_ === 'hoi' ? tmp.set(cau.x(), CAO, 0) : S_ === 'ket' ? tmp.set(DX, 4, 0) : tmp.set(song.dai / 2, 2, 0));
  mayQuay(dt); vinh.buoc(dt, cam, tam); const gan = Math.abs(cam.position.x) < 60; song.g.visible = gan; if (gan) { const n = song.buoc(dt, vinh); if (n !== chuNay) { chuNay = n; for (const g of goc()) g.querySelectorAll('.chu button').forEach(b => b.classList.toggle('nay', +b.dataset.i === n)); } }
  beX.buoc(dt, T); cau.buoc(dt, T); den.buoc(dt, T); stepFx(dt); veCham(); R.render(scene, cam); window.__ve = R.info.render;
}
let chuNay = -1; const tmp = new V3(), v2 = new V3();
function veCham() { const ds = $('#cham').children; if (!ds.length) return; const c = TRANH[S.i], an = tw.t < .8; for (const b of ds) { beX.diem(c.canh, b.dataset.k, v2).project(cam); const co_ = b.classList.contains('co') ? 58 : 26; b.style.transform = `translate(${clamp((v2.x * .5 + .5) * W, co_, W - cheP - co_).toFixed(1)}px,${clamp((-v2.y * .5 + .5) * H, cheT + 30, H - cheD - 24).toFixed(1)}px)`; b.style.opacity = an ? 0 : 1; } }

/* ---------- đi tới một mục ---------- */
function toi(tram, i = 0) {
  im(); huyHen(); Thu.xong(); const doi = tram !== S.tram; S.tram = tram; S.i = i; S.loi = 0; keo = keoD = 0; $('#mo').classList.toggle('di', tram !== 'mo'); $('#mo').inert = tram !== 'mo'; $('#dau').hidden = $('#bang').hidden = tram === 'mo'; $('#cham-muc').hidden = tram === 'mo' || tram === 'ket';
  vinh.buoi({ mo: 'sang', nhac: 'sang', tranh: 'trua', hoi: 'chieu', ket: 'toi' }[tram]);
  if (tram === 'nhac') { song.che(S.che); const k = KQ(khoa()); song.dat(CHU[i], k); }
  if (tram === 'tranh') { beX.dung(TRANH[i].canh, i); beX.mo(TRANH[i].canh); } else if (doi) setTimeout(() => { if (S.tram !== 'tranh') beX.dong(); }, 1200);
  if (tram === 'hoi') { cau.g.visible = true; cau.dat(HOI[i].nhip); } else if (doi) setTimeout(() => { if (S.tram !== 'hoi') cau.g.visible = false; }, 1600);
  den.g.visible = tram === 'ket'; if (tram === 'ket') den.dat(DEN.map((c, n) => ({ chu: c, d: (S.kq[n < 8 ? 'n' + n : n < 13 ? 't' + (n - 8) : 'h' + (n - 13)] || {}).d })), W / H < 1);
  dungCham(); ve();
}
const THU_TU = ['nhac', 'tranh', 'hoi', 'ket'];
function ke(n) { let t = THU_TU.indexOf(S.tram), i = S.i + n; if (i >= SO[S.tram]) { if (t === 3) return; t++; i = 0; } else if (i < 0) { if (t === 0) return; t--; i = SO[THU_TU[t]] - 1; } toi(THU_TU[t], i); }
function dungCham() { const o = $('#cham'); o.innerHTML = ''; if (S.tram !== 'tranh' || S.thi) return; const m = S.mo[S.i] || (S.mo[S.i] = []); o.innerHTML = TRANH[S.i].diem.map(([k, z, p, , vai], n) => `<button data-a="diem" data-i="${n}" data-k="${k}" class="${m.includes(n) ? 'co' : ''}" aria-label="${esc(vai)}">${m.includes(n) ? `<i><b lang="zh-CN">${z}</b><small>${p}</small></i>` : '<i></i>'}</button>`).join(''); }

/* ---------- vẽ bảng ---------- */
const nutDay = () => { const d = KQ(khoa()).d; return `<div class="day" role="group" aria-label="Thầy chấm">${[['1', 'Chưa'], ['2', 'Được'], ['3', 'Tốt']].map(([k, t]) => `<button data-a="cham" data-d="${k}" class="${d == k ? 'bat' : ''}">${t}</button>`).join('')}</div>`; };
const nutThu = () => `<button class="nut ${Thu.ghi ? 'bat' : ''}" data-a="thu">${Thu.ghi ? 'Dừng thu' : 'Thu tiếng'}</button>${Thu.bang[khoa()] && !Thu.ghi ? '<button class="nut" data-a="nghelai">Nghe lại trò</button>' : ''}`;
const chuNut = () => { const k = KQ(khoa()); return `<div class="chu ${S.che ? 'che' : ''}">${CHU[S.i].map((c, i) => `<button data-a="sua" data-i="${i}" class="${k.sai.includes(i) ? 'sai' : k.dung.includes(i) ? 'dung' : ''}"><i style="color:var(--t${c.th})">${c.p}</i><b lang="zh-CN">${c.z}</b></button>`).join('')}</div>`; };
const tren = giua => `<div class="tren"><button class="mt" data-a="truoc" aria-label="Câu trước" ${S.tram === 'nhac' && !S.i ? 'disabled' : ''}>${MUI.t}</button><div class="giua">${giua}</div><button class="mt" data-a="sau" aria-label="Câu sau">${MUI.p}</button></div>`;
const cauHtml = c => `<p class="zh" lang="zh-CN">${c.zh}</p><p class="py">${c.py} <span class="vi">${c.vi}</span></p>`;
const BANG = {
  nhac() { const c = NHAC[S.i]; return tren(`<p class="nghia">${c.vi}</p><p class="meo">${S.i || KQ(khoa()).d ? zhHoa(c.meo) : 'Sóng cao là giọng cao, sóng đổ là giọng rơi. Nhìn thuyền mà nói theo. Chạm vào chữ nào trò nói chưa đúng.'}</p>`) + chuNut() + `<div class="manh ${S.che ? 'che' : ''}">${c.manh.map((m, i) => { const [z, , , v] = m.split('|'); return `<button data-a="manh" data-i="${i}"><b lang="zh-CN">${z}</b><span>${v}</span></button>`; }).join('')}</div><div class="viec"><button class="nut chinh" data-a="mau">Nghe mẫu</button><button class="nut" data-a="cham_">Nghe chậm</button><button class="nut" data-a="tro">Trò nói</button><button class="nut ${S.che ? 'bat' : ''}" data-a="che">Che chữ</button><button class="nut" data-a="gio">Thi 10 giây</button>${nutThu()}${nutDay()}</div>`; },
  tranh() { const c = TRANH[S.i], m = S.mo[S.i] || []; 
    return tren(`<p class="zh" lang="zh-CN">${c.hoi[0]}</p><p class="py">${c.hoi[1]} <span class="vi">${c.hoi[2]}</span></p>`) + `<div class="o ${S.xem && S.xem.i === S.i || S.loi ? 'lui' : ''}">${c.diem.map(([, z, p, v, vai], n) => m.includes(n) ? `<button class="co" data-a="diem" data-i="${n}"><b lang="zh-CN">${z}</b><i>${p}</i><span>${v}</span></button>` : `<button data-a="diem" data-i="${n}">${vai}?</button>`).join('')}</div>` +
      (S.xem && S.xem.i === S.i ? `<div>${cauHtml(c[S.xem.k])}</div>` : '') + (S.loi ? `<div class="loi"><p class="zh" lang="zh-CN">${S.loi > 1 ? `<s>${c.sai[0]}</s>` : c.sai[0]}</p><p class="vi">${S.loi > 1 ? c.sai[1].replace(/([\u4e00-\u9fff…，。+ ]*[\u4e00-\u9fff][\u4e00-\u9fff…，。]*)/g, s => zh(s)) : 'Câu này sai một chỗ. Trò tìm giúp thầy.'}</p></div>` : '') +
      `<div class="viec"><button class="nut chinh" data-a="gio">Trò nói 15 giây</button><button class="nut" data-a="cau" data-k="dat">Câu ngắn</button><button class="nut" data-a="cau" data-k="tot">Câu đầy đủ</button><button class="nut ${S.loi ? 'bat' : ''}" data-a="loi">${S.loi === 1 ? 'Xem chỗ sai' : 'Tìm lỗi'}</button>${nutThu()}${nutDay()}</div>`; },
  hoi() { const h = HOI[S.i], n = cau.xong, q = h.nhip[Math.min(n, 4)], c = q.cach[Math.min(S.chon[S.i], q.cach.length - 1)];
    return tren(`<p class="zh" lang="zh-CN">${h.zh}</p><p class="py">${h.py} <span class="vi">${h.vi}</span></p>`) + `<div class="nhip"><div><h3>${n > 4 ? 'Xong năm nhịp' : `Nhịp ${n + 1} trên 5: ${q.viec.toLowerCase()}, ${q.viecVi.toLowerCase()}`}</h3>${n > 4 ? '<p class="cho">Cầu đã nối. Giờ che câu mẫu, bấm 90 giây và nói liền một mạch.</p>' : S.cheMau ? '<p class="cho">Trò tự nói câu của mình.</p>' : cauHtml(c)}</div>${n > 4 || S.cheMau ? '' : `<button class="nut" data-a="nghenhip">Nghe</button><div class="chon" role="group" aria-label="Đổi câu chuyện">${h.chon.map((t, i) => `<button data-a="chon" data-i="${i}" class="${S.chon[S.i] === i ? 'bat' : ''}">${zhHoa(t)}</button>`).join('')}</div>`}</div>
      <div class="viec"><button class="nut chinh" data-a="${n > 4 ? 'lai' : 'nhip'}">${n > 4 ? 'Dựng lại cầu' : 'Nói xong, thêm nhịp'}</button>${n && n < 5 ? '<button class="nut" data-a="bot">Bớt nhịp</button>' : ''}<button class="nut ${S.cheMau ? 'bat' : ''}" data-a="chemau">Che câu mẫu</button><button class="nut" data-a="gio">Thi 90 giây</button>${nutThu()}${nutDay()}</div>`; },
  ket() { const { dem: d, sai } = tongKet(), tot = d[3], cham = 15 - d[0]; return `<div class="kq"><div><h2>${cham ? `Hôm nay chấm ${cham} mục, ${tot} mục tốt` : 'Chưa chấm mục nào'}</h2><p>${cham ? 'Đèn càng sáng là mục đó càng vững. Đèn tối là mục chưa học hoặc chưa chấm.' : 'Ở mỗi câu, thầy bấm Chưa, Được hoặc Tốt. Mỗi mục sáng một đèn.'}</p><div class="viec"><button class="nut chinh" data-a="chep">Chép lời dặn gửi trò</button><button class="nut" data-a="tuNhac">Học lại từ đầu</button><button class="nut" data-a="xoa">${S.hoiXoa ? 'Bấm lần nữa để xoá' : 'Xoá điểm, lớp mới'}</button></div></div><div><h2>${sai.length ? 'Chữ cần nói lại' : 'Chưa có chữ nào phải sửa'}</h2>${sai.length ? `<div class="suachu">${sai.slice(0, 12).map(q => `<button data-a="veCau" data-i="${q.n}"><b lang="zh-CN">${q.c.z}</b><i>${q.c.p}</i></button>`).join('')}</div>` : '<p>Lúc trò nhắc lại, chạm vào chữ nói chưa đúng để gom về đây.</p>'}</div></div>`; }
};
function tongKet() { const dem = [0, 0, 0, 0], sai = []; for (const [t, n] of [['n', 8], ['t', 5], ['h', 2]]) for (let i = 0; i < n; i++) { const q = S.kq[t + i]; dem[q ? q.d : 0]++; if (q && t === 'n') for (const s of q.sai) { const c = CHU[i][s], cu = sai.find(x => x.c.z === c.z && x.c.p === c.p); if (cu) cu.lan++; else sai.push({ n: i, c, lan: 1 }); } } return { dem, sai: sai.sort((a, b) => b.lan - a.lan) }; }
function loiDan() { const { dem: d, sai } = tongKet(); const yeu = []; NHAC.forEach((c, i) => { const q = S.kq['n' + i]; if (q && (q.d === 1 || q.sai.length)) yeu.push(`- ${CHU[i].map(x => x.z).join('')} (${CHU[i].map(x => x.p).join(' ')}): ${c.vi}${q.sai.length ? ' Chú ý: ' + q.sai.map(s => CHU[i][s].z + ' ' + CHU[i][s].p).join(', ') + '.' : ''}`); }); TRANH.forEach((c, i) => { const q = S.kq['t' + i]; if (q && q.d === 1) yeu.push(`- ${c.tot.zh} (${c.tot.py}): ${c.tot.vi}`); }); HOI.forEach((h, i) => { const q = S.kq['h' + i]; if (q && q.d === 1) yeu.push(`- ${h.zh} (${h.py}): ${h.vi} Nói lại đủ năm câu.`); });
  return `Buổi luyện nói HSK 3 hôm nay: ${d[3]} mục tốt, ${d[2]} mục được, ${d[1]} mục cần nói lại.\n${yeu.length ? 'Nói lại những câu này, mỗi câu ba lần rồi gửi mình một tin thoại:\n' + yeu.join('\n') : 'Về nhà tự nói lại câu trả lời 90 giây một lần rồi gửi mình một tin thoại.'}`; }

/* ---------- màn của thầy ---------- */
const HD = {
  nhac: () => `<h3>Cách dẫn, khoảng 2 phút một câu</h3><ul><li>Nghe mẫu một lần, trò chỉ nhìn thuyền.</li><li>Bấm từng mảnh, trò lặp lại từng mảnh.</li><li>Trò nói: thuyền chạy chậm, trò nói cả câu.</li><li>Che chữ, nghe một lần, trò nhắc lại trong 10 giây.</li></ul><h3>Nghe kỹ chỗ này</h3><p>${zhHoa(NHAC[S.i].bay)}</p><h3>Chạm chữ trò nói chưa đúng</h3>${chuNut()}<p>Chạm lần nữa khi trò đã sửa được. Mỗi lượt chỉ sửa hai chữ.</p>`,
  tranh: () => { const c = TRANH[S.i]; return `<h3>Cách dẫn, khoảng 2 phút một tranh</h3><ul><li>Hỏi: ${zh(c.hoi[0])} (${c.hoi[1]})</li><li>Trò chạm bốn chấm trong tranh để lấy mảnh câu.</li><li>Trò ghép thành một câu, nói trong 15 giây.</li><li>Tìm lỗi: đưa câu sai, trò sửa.</li></ul><h3>Câu ngắn là đủ</h3><p class="to" lang="zh-CN">${c.dat.zh}</p><p>${c.dat.py}</p><h3>Câu đầy đủ</h3><p class="to" lang="zh-CN">${c.tot.zh}</p><p>${c.tot.py}</p><p>${c.tot.vi}</p><h3>Lỗi người Việt hay mắc</h3><p>${zh(c.sai[0])}</p><p>${zhHoa(c.sai[1])}</p>`; },
  hoi: () => { const h = HOI[S.i]; return `<h3>Cách dẫn, khoảng 5 phút một câu hỏi</h3><ul><li>Lượt một: trò nói theo câu mẫu, mỗi câu thêm một nhịp cầu.</li><li>Lượt hai: che câu mẫu, trò nói chuyện của mình.</li><li>Lượt ba: 90 giây liền một mạch, mặt trời lặn là hết giờ.</li></ul><h3>Để ý</h3><p>${zhHoa(h.luu)}</p><h3>Câu mẫu cả bài</h3>${h.nhip.map(n => { const c = n.cach[Math.min(S.chon[S.i], n.cach.length - 1)]; return `<p>${zh(c.zh)}<br>${c.py}</p>`; }).join('')}`; },
  ket: () => `<h3>Chốt buổi, 3 phút</h3><ul><li>Cho trò nói lại hai chữ sai nhiều nhất.</li><li>Khen một câu cụ thể trò nói tốt.</li><li>Chép lời dặn, dán vào Zalo cho trò.</li></ul>`
};
const zhHoa = s => esc(s).replace(/[\u4e00-\u9fff][\u4e00-\u9fff，。？！… ]*/g, m => zh(m));
let cuaSo = null;
const goc = () => [document, ...(cuaSo && !cuaSo.closed ? [cuaSo.document] : [])];
function thayHtml(rieng) {
  const ds = S.ten.split(/[\n,;]+/).map(s => s.trim()).filter(Boolean);
  return `<div><h2>${S.thi ? 'Đang thi thử' : S.tram === 'ket' ? 'Kết quả' : `${TEN[S.tram] || ''} ${S.i + 1} trên ${SO[S.tram] || ''}`}</h2>${rieng ? '' : `<div class="hang" style="margin-top:8px"><button class="nut so" data-a="tach">Tách cửa sổ</button>${S.thi ? '' : '<button class="nut gon" data-a="thi">Thi thử</button>'}<button class="nut" data-a="thay">Đóng</button></div>`}</div>${rieng ? `<div class="viec"><button class="nut" data-a="truoc">Trước</button><button class="nut chinh" data-a="sau">Tiếp</button>${S.tram === 'ket' ? '' : nutDay()}</div>` : ''}${(HD[S.tram] || (() => ''))()}
  <h3>Gọi tên trò</h3><textarea id="ds" aria-label="Danh sách trò, mỗi dòng một tên" placeholder="Mỗi dòng một tên">${esc(S.ten)}</textarea><div class="viec"><button class="nut" data-a="goi">${ds.length ? 'Ai nói tiếp?' : 'Điền tên rồi bấm gọi'}</button></div>
  <h3>Cả buổi 45 phút</h3><p>Nhắc lại 16 phút, xem tranh 12 phút, trả lời 12 phút, chốt 5 phút. Lớp yếu thì tách làm hai buổi, buổi đầu chỉ học phần nhắc lại và hai tranh.</p><h3>Phím tắt</h3><p>Phím cách nghe mẫu hoặc thêm nhịp, mũi tên đổi câu, H che chữ, T bấm giờ, G gọi tên, N mở màn này, 1 2 3 chấm.</p>`;
}
function veThay() { const t = $('#thay'); t.hidden = !S.thay; document.body.classList.toggle('cothay', S.thay); if (S.thay && !(document.activeElement && document.activeElement.id === 'ds')) { const y = t.scrollTop; t.className = 'thay'; t.innerHTML = thayHtml(false); t.scrollTop = y; } if (cuaSo && !cuaSo.closed) { const d = cuaSo.document; if (!(d.activeElement && d.activeElement.id === 'ds')) { const y = d.body.scrollTop; d.body.innerHTML = thayHtml(true); d.body.scrollTop = y; } } }

let mucCu = '';
function ve() {
  if (S.tram === 'mo') return doChe();
  $('#tram').innerHTML = THU_TU.map(t => `<button data-a="tram" data-t="${t}" aria-current="${t === S.tram}">${TEN[t]}</button>`).join('');
  $('#phai').innerHTML = (S.goi ? `<button class="ten" data-a="goi">${esc(S.goi)}</button>` : '') + `<button data-a="${S.thi ? 'thoithi' : 'thi'}" class="so ${S.thi ? 'bat' : ''}">${S.thi ? 'Dừng thi' : 'Thi thử'}</button><button data-a="thay" aria-pressed="${S.thay}"><span class="so">Màn của thầy</span><span class="gon">Thầy</span></button>`;
  $('#cham-muc').innerHTML = S.tram === 'ket' ? '' : Array.from({ length: SO[S.tram] }, (_, i) => `<button data-a="muc" data-i="${i}" class="d${(S.kq[khoa(S.tram, i)] || {}).d || 0}" aria-current="${i === S.i}" aria-label="Mục ${i + 1}"><i></i></button>`).join('');
  $('#bang').innerHTML = S.thi ? bangThi() : BANG[S.tram](); if (mucCu !== khoa() + S.tram) { mucCu = khoa() + S.tram; $('#bang').scrollTop = 0; } veThay(); doChe();
}
const bangThi = () => { const c = S.tram === 'hoi' ? HOI[S.i] : null, n = { nhac: S.i, tranh: 8 + S.i, hoi: 13 + S.i }[S.tram] + 1; return `<div class="tren"><div class="giua">${c ? cauHtml(c) : `<p class="nghia">${S.tram === 'nhac' ? 'Nghe rồi nhắc lại' : 'Nhìn tranh nói một câu'}</p>`}<p class="meo">Câu ${n} trên 15. ${S.thi.nhan || ''}</p></div>${S.thi.boqua ? `<button class="nut chinh" data-a="boqua">${S.thi.boqua}</button>` : ''}<button class="nut" data-a="thoithi">Dừng thi</button></div>`; };

/* ---------- thi thử: đúng nhịp đề thật ---------- */
async function thi() {
  if (S.tram === 'mo') vaoHoc(); const me = S.thi = { nhan: '' }; const song_ = () => S.thi === me; S.che = true; const nghi = ms => new Promise(r => setTimeout(r, ms / Math.min(TUA.k, 8))), noi = async (giay, k) => { bip(); Thu.batDau(k); const x = await hen(giay, 'Trò nói', true); Thu.xong(); return x; };
  for (let i = 0; i < 8 && song_(); i++) { me.nhan = 'Nghe kỹ, nghe một lần.'; toi('nhac', i); await nghi(REDUCED ? 300 : 1700); if (!song_()) return; await chayMau(1); if (!song_()) return; me.nhan = 'Nhắc lại đúng câu vừa nghe.'; ve(); await noi(10, 'n' + i); }
  for (let i = 0; i < 5 && song_(); i++) { me.nhan = 'Mỗi tranh một câu.'; toi('tranh', i); await nghi(REDUCED ? 300 : 2200); if (!song_()) return; await noi(15, 't' + i); }
  for (let i = 0; i < 2 && song_(); i++) { me.nhan = 'Chuẩn bị 3 phút, ghi vài ý ra giấy.'; me.boqua = 'Nói luôn'; toi('hoi', i); await hen(180, 'Chuẩn bị'); if (!song_()) return; me.nhan = 'Nói trong một phút rưỡi.'; me.boqua = 'Nói xong'; ve(); await noi(90, 'h' + i); me.boqua = ''; }
  if (song_()) { S.thi = null; S.che = false; toi('ket'); bao('Thi xong 15 câu. Thầy mở lại từng câu để chấm.'); }
}
function chayMau(nhanh, tu = 0, den) { const m = NHAC[S.i].t, M = moc(m, CHU[S.i].length), n = den == null ? M.length : den; const p = doc(m, { nhanh, tu: tu ? Math.max(0, M[tu][0] - .05) : 0, den: n < M.length ? (M[n - 1][1] + M[n][0]) / 2 + .02 : null }); song.chay(M, () => may.currentTime, tu, n); return p.then(() => song.dung_()); }

/* ---------- mọi việc ---------- */
const boThi = () => { if (S.thi) { S.thi = null; S.che = false; } };
function vaoHoc() { $('#mo').classList.add('di'); }
const VIEC = {
  vao() { toi('nhac', 0); }, thi() { if (!S.thi) { if (W < 821) S.thay = false; thi(); } }, thoithi() { S.thi = null; S.che = false; huyHen(); Thu.xong(); toi(S.tram, S.i); }, boqua() { huyHen(true); },
  tram(b) { boThi(); toi(b.dataset.t, 0); }, muc(b) { boThi(); toi(S.tram, +b.dataset.i); }, truoc() { if (!S.thi) ke(-1); }, sau() { if (!S.thi) ke(1); },
  mau() { if (S.tram === 'nhac') chayMau(1); else if (S.tram === 'tranh') VIEC.cau({ dataset: { k: 'tot' } }); else VIEC.nghenhip(); }, cham_() { chayMau(.7); }, manh(b) { let a = 0; for (let k = 0; k < +b.dataset.i; k++) a += [...NHAC[S.i].manh[k].split('|')[0]].length; chayMau(.9, a, a + [...NHAC[S.i].manh[+b.dataset.i].split('|')[0]].length); },
  tro() { im(); const M = moc(NHAC[S.i].t, CHU[S.i].length), t0 = performance.now(), het = (M[M.length - 1][1] + .2) * 1.45; bip(); song.chay(M, () => (performance.now() - t0) / 1450 - .25); const k = khoa(); setTimeout(() => { if (S.tram === 'nhac' && khoa() === k && !hetDoan) song.dung_(); }, (het + .4) * 1000); },
  che() { S.che = !S.che; song.che(S.che); ve(); },
  async gio() { if (dem) return huyHen(); im(); const k = khoa(); if (S.tram === 'nhac') { if (!S.che) { S.che = true; song.che(true); ve(); } await chayMau(1); if (khoa() !== k) return; bip(); Thu.batDau(k); await hen(10, 'Trò nhắc lại', true); } else if (S.tram === 'tranh') { bip(); Thu.batDau(k); await hen(15, 'Một câu', true); } else if (S.tram === 'hoi') { S.cheMau = true; ve(); bip(); Thu.batDau(k); await hen(90, 'Nói tới lúc mặt trời lặn', true); } Thu.xong(); },
  async thu() { if (Thu.ghi) return Thu.xong(); if (await Thu.mo()) Thu.batDau(khoa()); }, nghelai() { Thu.nghe(khoa()); },
  cham(b) { const k = KQ(khoa()), d = +b.dataset.d; k.d = k.d === d ? 0 : d; luu(); ve(); if (k.d) bip([0, 392, 523, 784][k.d], .2); },
  sua(b) { if (S.tram !== 'nhac') return; const i = +b.dataset.i, k = KQ(khoa()); if (k.sai.includes(i)) { k.sai = k.sai.filter(x => x !== i); k.dung.push(i); song.dau(i, 'dung'); bip(784, .2); } else if (k.dung.includes(i)) { k.dung = k.dung.filter(x => x !== i); song.dau(i, 'thuong'); } else { k.sai.push(i); song.dau(i, 'sai'); bip(300, .14); } luu(); ve(); },
  diem(b) { const m = S.mo[S.i], n = +b.dataset.i; if (!m.includes(n)) { m.push(n); bip(560 + m.length * 90, .12); } dungCham(); ve(); }, cau(b) { const k = b.dataset.k, c = TRANH[S.i][k]; S.xem = { i: S.i, k }; S.loi = 0; ve(); doc(c.t); }, loi() { S.loi = (S.loi + 1) % 3; S.xem = null; ve(); },
  nhip() { cau.them(); bip(440 + cau.xong * 88, .18); ve(); }, bot() { cau.bot(); ve(); }, lai() { S.cheMau = true; cau.dat(HOI[S.i].nhip); ve(); }, chemau() { S.cheMau = !S.cheMau; ve(); }, chon(b) { S.chon[S.i] = +b.dataset.i; ve(); }, nghenhip() { const q = HOI[S.i].nhip[Math.min(cau.xong, 4)]; doc(q.cach[Math.min(S.chon[S.i], q.cach.length - 1)].t); },
  thay() { S.thay = !S.thay; ve(); if (S.tram === 'mo') veThay(); }, tach() { let w = null; try { w = window.open('', 'thay_hsk3', 'width=430,height=780'); } catch (e) { } if (!w) return bao('Trình duyệt chặn cửa sổ mới. Dùng ngay khung bên phải này.'); cuaSo = w; w.document.title = 'Màn của thầy'; w.document.body.className = 'thay rieng'; w.document.documentElement.lang = 'vi'; w.document.head.querySelectorAll('style,link').forEach(e => e.remove()); document.querySelectorAll('style,link[rel=stylesheet]').forEach(e => { const n = w.document.importNode(e, true); if (n.href) n.href = e.href; w.document.head.append(n); }); if (!w.__bk) { w.__bk = 1; noiNut(w.document); } S.thay = false; ve(); },
  goi() { const ds = S.ten.split(/[\n,;]+/).map(s => s.trim()).filter(Boolean); if (!ds.length) { S.thay = true; ve(); const o = $('#ds'); if (o) o.focus(); return bao('Điền tên trò vào màn của thầy trước đã.'); } if (!S.vong || !S.vong.length) S.vong = ds.slice().sort(() => Math.random() - .5); let t = S.vong.pop(); if (t === S.goi && S.vong.length) { S.vong.unshift(t); t = S.vong.pop(); } S.goi = t; bip(660, .12); ve(); bao(`Mời ${t} nói.`); },
  async chep() { const t = loiDan(); try { await navigator.clipboard.writeText(t); bao('Đã chép. Dán vào Zalo gửi trò.'); } catch (e) { const o = document.createElement('textarea'); o.value = t; o.style.cssText = 'width:100%;min-height:120px;font-size:16px;border-radius:12px;padding:10px;border:1.5px solid #dfd0b3'; $('#bang').append(o); o.select(); doChe(); bao('Bôi đen rồi chép đoạn này.'); } },
  tuNhac() { toi('nhac', 0); }, veCau(b) { toi('nhac', +b.dataset.i); }, xoa() { if (!S.hoiXoa) { S.hoiXoa = true; ve(); setTimeout(() => { S.hoiXoa = false; if (S.tram === 'ket') ve(); }, 3500); return; } S.hoiXoa = false; S.kq = {}; S.mo = {}; S.goi = ''; Thu.bang = {}; luu(); toi('ket'); }
};
function noiNut(d) {
  d.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled && VIEC[b.dataset.a]) { if (d === document && b.closest('#thay') === null) b.blur(); VIEC[b.dataset.a](b); } });
  d.addEventListener('input', e => { if (e.target.id === 'ds') { S.ten = e.target.value; S.vong = null; luu(); } });
  d.addEventListener('keydown', e => { if (/TEXTAREA|INPUT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return; if (S.tram === 'mo') return; if (S.thi) { if (e.key === 'Escape') VIEC.thoithi(); return; } const k = e.key.toLowerCase(), f = { ' ': () => S.tram === 'hoi' ? (cau.xong > 4 ? VIEC.lai() : VIEC.nhip()) : S.tram !== 'ket' && VIEC.mau(), arrowright: VIEC.sau, arrowleft: VIEC.truoc, h: () => S.tram === 'hoi' ? VIEC.chemau() : S.tram === 'nhac' && VIEC.che(), t: () => S.tram !== 'ket' && VIEC.gio(), g: VIEC.goi, n: VIEC.thay, escape: () => { huyHen(); im(); if (S.thay) VIEC.thay(); } }[k]; if (k === ' ' && e.target.closest && e.target.closest('button')) return; if (f) { e.preventDefault(); f(); } else if (/^[123]$/.test(k) && S.tram !== 'ket') VIEC.cham({ dataset: { d: k } }); });
}
/* kéo để ngó quanh, chạm vào thẻ chữ để đánh dấu */
function noiKeo(cv) { const ray = new THREE.Raycaster(), p = new THREE.Vector2(); cv.addEventListener('pointerdown', e => { giu = { x: e.clientX, y: e.clientY, x0: e.clientX, d: 0, k0: keo }; try { cv.setPointerCapture(e.pointerId); } catch (_) { } }); cv.addEventListener('pointermove', e => { if (!giu) return; const dx = e.clientX - giu.x; giu.x = e.clientX; giu.d += Math.abs(dx); if (S.tram === 'nhac' && W / H < 1) keo -= dx / W * 7; else xoayD = clamp(xoayD - dx / W * 1.6, -.55, .55); });
  cv.addEventListener('pointerup', e => { const g = giu; giu = null; if (!g || g.d > 8 || S.tram !== 'nhac' || S.thi) return; p.set(e.clientX / W * 2 - 1, -(e.clientY / H * 2 - 1)); ray.setFromCamera(p, cam); const i = song.chon(ray); if (i != null) VIEC.sua({ dataset: { i } }); }); cv.addEventListener('pointercancel', () => { giu = null; }); }

/* ---------- mở máy ---------- */
const nghiMay = () => new Promise(r => setTimeout(r, 0));
async function moMay() {
  const cv = $('#cv'); noiNut(document); noiKeo(cv);
  try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); } catch (e) { $('#vao').textContent = 'Máy này không chạy được 3D'; bao('Trình duyệt chưa bật WebGL. Mở bằng Chrome hoặc Safari mới.'); return; }
  R.toneMapping = THREE.NoToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(36, 1, .3, 700); scene.add(fxRoot); setSeg(2); datMuc(W > 820 || innerWidth > 820 ? 1 : 0);
  dpr = innerWidth > 820 ? 1.5 : 1.75;
  try { const tat = [...new Set(Object.values(moiCau()).join('') + DEN.join(''))].join(''); await Promise.race([Promise.all([document.fonts.load('190px "BK Kai"', tat), document.fonts.load('600 54px "BK Py"', 'ǎaz'), document.fonts.load('700 62px "Be Vietnam Pro"', 'Vì sao'), document.fonts.load('500 38px "Be Vietnam Pro"', 'Vì sao')]), new Promise(r => setTimeout(r, 4000))]); } catch (e) { }
  vinh = taoVinh(scene); await nghiMay(); song = taoSong(scene); beX = taoBe(scene); cau = taoCau(scene); den = taoDen(scene); await nghiMay();
  song.dat([{ z: '开', p: 'kāi', th: 1, m: 0 }, { z: '口', p: 'kǒu', th: 3, m: 0 }, { z: '说', p: 'shuō', th: 1, m: 0 }]); vinh.buoi('sang', true); co(); { const f = khung(); cam.position.copy(f.c).add(new V3(-3, 3, 20)); nayL.copy(f.c); } addEventListener('resize', co); new ResizeObserver(doChe).observe($('#bang')); new ResizeObserver(doChe).observe($('#mo')); requestAnimationFrame(nhip);
  const lap = () => { if (S.tram !== 'mo') return; const t0 = performance.now(); song.chay([[.3, .9], [1.0, 1.6], [1.7, 2.4]], () => (performance.now() - t0) / 1000 / 1.5); setTimeout(lap, 6500); }; setTimeout(lap, 1400);
  $('#vao').disabled = $('#vaothi').disabled = false; $('#vao').textContent = 'Bắt đầu học';
  for (let i = 0; i < TRANH.length; i++) { await new Promise(r => (window.requestIdleCallback || setTimeout)(r, { timeout: 700 })); beX.dung(TRANH[i].canh, i); }
  for (const q of ['cau']) { cau.g.visible = true; try { await R.compileAsync(scene, cam); } catch (e) { } if (S.tram !== 'hoi') cau.g.visible = false; }
  window.__xong = true;
}
setInterval(buocDem, 250);
window.__hskk = { may, dangDoc: () => !!hetDoan, get scene() { return scene; }, S, VIEC, TUA, toi, loiDan, get song() { return song; }, get cau() { return cau; }, get R() { return R; }, huyHen };
moMay();
