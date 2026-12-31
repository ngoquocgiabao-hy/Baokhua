/* TỪ ĐIỂN 词典 (cídiǎn) · 1.000 từ HSK 3.0 cấp 1–3 và từ nghề: tra, học 10 từ mỗi ngày, ôn từ đến hạn, tập viết, nói thử có chấm.
   Dữ liệu: tu-dien-data.js, tu-dien-nghe.js (tự sinh). Tiến độ: localStorage bk_tu_v1 (trang này không ghi vào bk_hotel_v3). Ghi chú: TU_DIEN_NOTES.md */
(() => {
'use strict';
const { Store, Bridge, Voice, IN_FRAME, QS, esc, vib } = window.BKMini, X = window.BKTuDien, N = window.BKTuNghe, D = window.BKNoi, Noi = window.BKTuNoi;
const $ = id => document.getElementById(id), COTIENG = new Set(window.BKTuTieng.CO), KHOA = 'bk_tu_v1', NHOM = 5, MOI = 10, ON = 30, XU = 10, XU_LAN = 3;
const TRONG_APP = /musical_ly|Bytedance|trill|TikTok|Zalo|FBAN|FBAV|Instagram|Line\//i.test(navigator.userAgent);
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${{ loa: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4.5 4.5 0 010 6M18 6.5a8 8 0 010 11"/>', mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0013 0M12 18v3"/>', dung: '<rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor"/>', but: '<path d="M4 20l1-4.5L16.5 4a2 2 0 012.8 0l.7.7a2 2 0 010 2.8L8.5 19z"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', so: '<path d="M6 4h11a1 1 0 011 1v15l-6-3.5L6 20z"/>', tich: '<path d="M5 12.5l4.5 4.5L19 7"/>' }[n]}</svg>`;
const zh = s => `<span lang="zh-CN">${esc(s)}</span>`, so = n => Math.round(n).toLocaleString('vi-VN');
const LOAI = { 名: 'danh từ', 动: 'động từ', 形: 'tính từ', 副: 'phó từ', 代: 'đại từ', 数: 'số từ', 量: 'lượng từ', 介: 'giới từ', 连: 'liên từ', 助: 'trợ từ', 叹: 'thán từ' };
const tenLoai = p => /缀/.test(p) ? 'từ ghép vào từ khác' : [...p].map(c => LOAI[c]).filter(Boolean).join(', ');

/* ---------- mọi từ về một khuôn: k khoá · zh · py · vi · hv · loai · lv (cấp) hoặc bo (bộ nghề) · cau [[zh, py, vi]] ---------- */
const HSK = X.TU.map(t => ({ k: String(t[0]), n: t[0], lv: t[1], zh: t[2], py: t[3], vi: t[4], hv: t[5], loai: tenLoai(t[6]), cau: t[7].map(i => X.CAU[i]) }));
const theoZh = new Map(); HSK.forEach(t => { if (!theoZh.has(t.zh)) theoZh.set(t.zh, t); });
const NGHE = N.TU.map(t => { const c = t[5].map(i => N.CAU[i]), h = N.BO[t[0]] !== 'Họ người Việt' && theoZh.get(t[1]); return h ? Object.assign(Object.create(h), { bo: t[0], goc: h }) : { k: 'z' + t[1], bo: t[0], zh: t[1], py: t[2], vi: t[3], hv: t[4], loai: '', cau: c }; });
NGHE.forEach(t => { if (!t.goc && !theoZh.has(t.zh)) theoZh.set(t.zh, t); });
const TAT = HSK.concat(NGHE.filter(t => !t.goc)), theoK = new Map(TAT.map(t => [t.k, t])), HOC = X.HOC.map(n => theoK.get(String(n)));
const CAU = X.CAU.concat(N.CAU), boDau = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[’']/g, ''), coDau = s => boDau(s) !== s.toLowerCase().replace(/[’']/g, '');
TAT.forEach(t => { t.sp = boDau(t.py).replace(/[^a-z/]/g, ''); t.sv = ' ' + boDau(t.vi + ' ').replace(/[;,()/.]/g, ' ').replace(/\s+/g, ' '); t.sh = ' ' + boDau(t.hv) + ' '; t.rv = ' ' + (t.vi + ' ').toLowerCase().replace(/[;,()/.]/g, ' ').replace(/\s+/g, ' '); t.rh = ' ' + t.hv.toLowerCase() + ' '; t.nr = t.vi.toLowerCase().replace(/\(.*?\)/g, '').split(/[;,]/).map(x => x.trim()); t.ns = t.nr.map(boDau); });

/* ---------- sổ học: w[k] = [đến hạn (ms), khoảng cách (ngày), hệ số, số lần ôn, số lần quên] ---------- */
const SV = Object.assign({ w: {}, xu: { d: '', n: 0 }, cham: 0, nut: 0 }, Store.get(KHOA, {})); const luu = () => Store.set(KHOA, SV);
const ngay = () => { const d = new Date(Date.now() - 4 * 36e5); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const han = n => { const d = new Date(Date.now() - 4 * 36e5); d.setHours(4, 0, 0, 0); d.setDate(d.getDate() + n); return d.getTime(); };
const coThe = () => { const c = (window.BKMini.HS || {}).card; return !!(c && c.until > Date.now()); };
const mo = t => t.lv === 1 || t.bo >= N.MO || coThe();
const denHan = () => Object.keys(SV.w).filter(k => theoK.has(k) && SV.w[k][0] <= Date.now()).sort((a, b) => SV.w[a][0] - SV.w[b][0]).map(k => theoK.get(k)).filter(mo);
const buoc = (k, g) => { const [, i = 1, e = 2.3] = SV.w[k] || []; return g === 0 ? 0 : g === 1 ? Math.max(1, Math.round(i * 1.2)) : g === 2 ? (i <= 1 ? 3 : Math.min(180, Math.round(i * e))) : Math.min(365, Math.max(5, Math.round(i * e * 1.3))); };
function cham(k, g) { const c = SV.w[k] || [0, 1, 2.3, 0, 0], n = buoc(k, g); SV.w[k] = [n ? han(n) : han(1), n || 1, Math.max(1.4, Math.min(2.8, c[2] + [-.2, -.12, 0, .1][g])), c[3] + 1, c[4] + (g ? 0 : 1)]; luu(); }
const moiHoc = k => { SV.w[k] = [han(1), 1, 2.3, 1, 0]; luu(); };
const nn = n => n < 1 ? 'hôm nay' : n < 30 ? n + ' ngày' : n < 360 ? Math.round(n / 30) + ' tháng' : '1 năm';
const xao = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- tiếng ---------- */
const loa = new Audio(); let nutKeu = null, tiep = null;
const im = () => { Noi.huy(); loa.pause(); if (nutKeu) nutKeu.classList.remove('keu'); nutKeu = null; };
loa.onended = () => { const f = tiep; tiep = null; im(); if (f) f(); }; loa.onerror = () => im();
function phat(kieu, z, p, nut, xong) {
  im(); const k = kieu + Noi.khoa(z + '|' + p); if (!COTIENG.has(k)) { Voice.say(z.replace(/\/.*/, '')); if (!Voice.ok && !xong) bao('Máy này chưa có giọng tiếng Trung cho từ này.'); if (xong) setTimeout(xong, 900); return; }
  tiep = xong || null; nutKeu = nut || null; if (nut) nut.classList.add('keu'); loa.src = `tu/${k}.mp3`; loa.preservesPitch = true; loa.playbackRate = SV.cham && kieu === 'c' ? .75 : 1; loa.play().catch(() => im());
}
const docTu = (t, nut, x) => phat('t', t.zh, t.py.split('/')[0], nut, x);
let kenh = null; const keu = dung => { if ((window.BKMini.HS || {}).muted) return; try { kenh = kenh || new (window.AudioContext || window.webkitAudioContext)(); if (kenh.state !== 'running') kenh.resume(); const t = kenh.currentTime; (dung ? [784, 1175] : [220]).forEach((f, i) => { const o = kenh.createOscillator(), g = kenh.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t + i * .08); g.gain.linearRampToValueAtTime(.09, t + i * .08 + .01); g.gain.exponentialRampToValueAtTime(.001, t + i * .08 + .35); o.connect(g).connect(kenh.destination); o.start(t + i * .08); o.stop(t + i * .08 + .4); }); } catch (e) {} };
let hbao; function bao(s) { $('bao').textContent = s; $('bao').classList.remove('off'); clearTimeout(hbao); hbao = setTimeout(() => $('bao').classList.add('off'), 2600); }

/* ---------- tra ---------- */
/** cắt câu tiếng Trung thành từ có trong từ điển, dài nhất trước */
function cat(s) { const r = []; let i = 0; while (i < s.length) { let t = null; for (let l = Math.min(5, s.length - i); l > 0; l--) { t = theoZh.get(s.substr(i, l)); if (t) break; } if (t) { r.push(t); i += t.zh.length; } else { const c = s[i++], q = r[r.length - 1]; if (typeof q === 'string') r[r.length - 1] = q + c; else r.push(c); } } return r; }
function tra(q) {
  q = q.trim().normalize('NFC').replace(/ü/g, 'v').replace(/Ü/g, 'V'); const han = /[\u4e00-\u9fff]/.test(q), l = q.toLowerCase().normalize('NFC'), b = boDau(q).replace(/\s+/g, ' '), p = b.replace(/[^a-z]/g, '').replace(/v/g, 'u'), dau = coDau(q), ds = [];
  if (han) { const z = q.replace(/[^\u4e00-\u9fffA-Za-z]/g, ''); for (const t of TAT) { const d = t.zh === z ? 0 : t.zh.startsWith(z) ? 1 : t.zh.includes(z) ? 2 : -1; if (d >= 0) ds.push([d, t]); } if (!ds.length || (z.length > 1 && ds[0][1].zh !== z)) { const c = cat(z).filter(x => x !== null); if (c.length > 1 || typeof c[0] === 'object') return { cat: c, tu: ds.sort((a, b) => a[0] - b[0]).map(x => x[1]), cau: timCau(z) }; } return { tu: ds.sort((a, b) => a[0] - b[0]).map(x => x[1]), cau: timCau(z) }; }
  for (const t of TAT) { let d = 99; const v = dau ? t.rv : t.sv, h = dau ? t.rh : t.sh, k = dau ? l : b;
    if (p && p === b.replace(/[^a-z]/g, '').replace(/v/g, 'u') && (!dau || t.py.toLowerCase().replace(/\s/g, '').startsWith(l.replace(/\s/g, '')))) { const s = t.sp.split('/'); if (s.includes(p)) d = 0; else if (p.length > 1 && s.some(x => x.startsWith(p))) d = 3; }
    const y = (dau ? t.nr : t.ns).indexOf(k); if (y >= 0) d = Math.min(d, y ? .6 : 0); else if (v.startsWith(' ' + k + ' ')) d = Math.min(d, 1); else if (v.includes(' ' + k + ' ')) d = Math.min(d, 2); else if (k.length > 2 && v.includes(' ' + k)) d = Math.min(d, 5);
    if (h.trim() === k) d = Math.min(d, 1); else if (h.includes(' ' + k + ' ')) d = Math.min(d, 4); if (d < 99) ds.push([d + (t.lv ? t.lv / 10 : .5), t]); }
  return { tu: ds.sort((a, b) => a[0] - b[0]).map(x => x[1]), cau: b.length > 2 ? timCau(null, dau ? l : b, dau) : [] };
}
const CAU_MO = new Set(HSK.filter(t => t.lv === 1).flatMap(t => t.cau)), cauMo = c => CAU_MO.has(c) || coThe();
const timCau = (z, k, dau) => CAU.filter(c => cauMo(c) && (z ? c[0].includes(z) : (' ' + (dau ? c[2].toLowerCase() : boDau(c[2])).replace(/[.,?!“”]/g, ' ') + ' ').includes(' ' + k + ' '))).slice(0, 12);

/* ---------- danh sách ---------- */
let LOC = '1', dsHien = [], daVe = 0;
const LOCS = [['1', 'Cấp 1'], ['2', 'Cấp 2'], ['3', 'Cấp 3'], ['hoc', 'Sổ của tôi'], ...N.BO.map((b, i) => ['b' + i, b])];
const hangTu = t => `<div class="t${SV.w[t.k] ? ' hoc' : ''}${t.zh.length > 3 ? ' dai' : ''}"><button class="mo" data-tu="${t.k}" aria-label="${esc(t.zh)}, ${esc(t.vi)}"></button><span class="z" lang="zh-CN">${esc(t.zh)}</span><span class="n"><b>${esc(t.py)}</b><span>${esc(t.vi)}</span>${t.hv ? `<small>${esc(t.hv)}</small>` : ''}</span><button class="loa" data-loa="${t.k}" aria-label="Nghe ${esc(t.zh)}">${ic('loa')}</button></div>`;
function them() { const g = $('ds'); if (!g || daVe >= dsHien.length) return; const x = dsHien.slice(daVe, daVe += 60); g.insertAdjacentHTML('beforeend', x.map(hangTu).join('')); }
new IntersectionObserver(e => { if (e[0].isIntersecting) them(); }, { rootMargin: '900px' }).observe(document.querySelector('footer'));
function veLoc() { $('loc').innerHTML = LOCS.map(([k, t]) => `<button data-loc="${k}" aria-pressed="${k === LOC}">${t}</button>`).join(''); }
function veDs() {
  const q = $('q').value.trim(); $('xoa').hidden = !q; $('nay').hidden = !!q; $('loc').hidden = !!q; daVe = 0;
  if (q) {
    const r = tra(q); dsHien = r.tu; let h = '';
    if (r.cat) { const la = r.cat.filter(x => typeof x === 'string'); h += `<div class="nhom">Từng từ trong câu</div><div class="ds">${[...new Set(r.cat.filter(x => typeof x === 'object'))].map(hangTu).join('')}</div>${la.length ? `<p class="trong">Chưa có trong từ điển: <b>${zh(la.join(' · '))}</b></p>` : ''}`; }
    if (r.tu.length) h += `<div class="nhom"><span>${r.tu.length > 60 ? 'Hơn 60' : r.tu.length} từ</span></div><div class="ds" id="ds"></div>`;
    if (r.cau.length) h += `<div class="nhom">Trong câu ví dụ</div>${r.cau.map(c => theCau(c)).join('')}`;
    $('kq').innerHTML = h || `<p class="trong" style="margin-top:16px"><b>Chưa có “${esc(q)}”.</b> Từ điển này gồm 1.000 từ HSK 3.0 cấp 1 tới 3 và ${N.TU.length} từ nghề. Thử gõ pinyin không dấu, ví dụ <b>pengyou</b>, hoặc một từ tiếng Việt ngắn hơn.</p>`; them(); return;
  }
  const bo = LOC[0] === 'b' ? +LOC.slice(1) : -1; dsHien = LOC === 'hoc' ? Object.keys(SV.w).map(k => theoK.get(k)).filter(Boolean).sort((a, b) => SV.w[a.k][0] - SV.w[b.k][0]) : bo >= 0 ? NGHE.filter(t => t.bo === bo) : HSK.filter(t => t.lv === +LOC);
  const con = dsHien.filter(t => !SV.w[t.k]).length;
  $('kq').innerHTML = `<div class="nhom"><span>${dsHien.length} từ <small>${LOC === 'hoc' ? 'sắp đến hạn đứng trước' : `đã học ${dsHien.length - con}`}</small></span>${LOC !== 'hoc' && con ? `<button data-hocbo="${LOC}">Học ${Math.min(MOI, con)} từ ở đây</button>` : ''}</div><div class="ds" id="ds"></div>${dsHien.length ? '' : '<p class="trong">Sổ còn trống. Bấm <b>Học 10 từ mới</b> ở trên, hoặc mở một từ rồi chạm <b>Thêm vào sổ</b>.</p>'}`; them();
}
function veNay() {
  const d = denHan().length, dem = l => HSK.filter(t => t.lv === l && SV.w[t.k]).length, c = [1, 2, 3].map(dem), tong = c[0] + c[1] + c[2], het = !ke().length;
  $('nay').innerHTML = `<h2>${tong ? `Bạn đã học ${so(tong)} trong 1.000 từ` : '10 từ đầu tiên, khoảng 5 phút'}</h2><p>${d ? `${d} từ đến hạn ôn hôm nay. Ôn trước rồi hãy học từ mới.` : tong ? 'Hôm nay không còn từ nào phải ôn.' : 'Từ mới luôn nằm trong câu mà bạn đã biết gần hết các chữ khác.'}</p>
    <div class="cap">${[300, 200, 500].map((n, i) => `<div><i style="width:${c[i] / n * 100}%"></i></div>`).join('')}</div><div class="capt">${[300, 200, 500].map((n, i) => `<span>Cấp ${i + 1}: ${c[i]}/${n}</span>`).join('')}</div>
    <div class="nuts">${d ? `<button class="nut" id="on">Ôn ${Math.min(d, ON)} từ</button>` : ''}<button class="nut${d ? ' p' : ''}" id="hoc">${het ? 'Đã học hết 1.000 từ' : `Học ${MOI} từ mới`}</button></div>`;
  if ($('on')) $('on').onclick = () => phienOn(); $('hoc').disabled = het; $('hoc').onclick = () => batDauHoc();
}
/** từ mới kế tiếp theo thứ tự học */
const ke = (n = MOI, ds = HOC) => ds.filter(t => !SV.w[t.k]).slice(0, n);
function batDauHoc(ds) { const k = ke(MOI, ds), m = k.filter(mo); if (!k.length) return; if (!m.length) return khoa(k[0]); phienHoc(m, ds); }

/* ---------- câu mẫu, nói thử ---------- */
const theCau = (c, day) => `<div class="cau" data-cau="${CAU.indexOf(c)}"><div class="z" lang="zh-CN">${cat(c[0]).map(x => typeof x === 'string' ? esc(x) : `<button data-tu="${x.k}"${x.zh === day ? ' class="day"' : ''}>${esc(x.zh)}</button>`).join('')}</div><div class="p">${esc(c[1])}</div><div class="v">${esc(c[2])}</div><div class="hang"><button class="vien" data-cloa>${ic('loa')}Nghe</button><button class="vien" data-noi>${ic('mic')}Nói thử</button></div><div class="kq" hidden></div></div>`;
let pcmUrl = null;
async function noiThu(the) {
  const c = CAU[+the.dataset.cau], nut = the.querySelector('[data-noi]'), kq = the.querySelector('.kq'); if (!cauMo(c)) return khoa();
  im(); kq.hidden = false; const viet = s => { kq.innerHTML = `<p style="margin:0" role="status">${s}</p>`; };
  try {
    const r = await Noi.thu({ zh: c[0], py: c[1], bao: viet, trang: (t, v) => { nut.classList.toggle('keu', t === 'dang'); if (t === 'dang') nut.style.boxShadow = v ? `0 0 0 ${Math.round(v * 9)}px rgba(216,38,45,.18)` : ''; else nut.style.boxShadow = ''; const n = t === 'dang' ? ic('dung') + 'Xong' : ic('mic') + 'Nói thử'; if (nut.dataset.n !== t) { nut.dataset.n = t; nut.innerHTML = n; } } });
    if (r === undefined) return; if (!r) return viet('Chưa nghe thấy tiếng. Đưa máy lại gần và nói to hơn.');
    if (!r.hieu) return viet('Máy chưa nghe ra câu này. Nghe mẫu một lần rồi nói chậm từng từ.');
    if (pcmUrl) URL.revokeObjectURL(pcmUrl); pcmUrl = Noi.wav(r.pcm); SV.nut++; luu(); keu(r.tong >= 60); vib(r.tong >= 80 ? [12, 40, 20] : 12);
    kq.innerHTML = `<p class="d ${r.tong >= 80 ? 'a2' : r.tong >= 60 ? 'a1' : 'a0'}">${r.tong} điểm${r.tong >= 90 ? ', rõ từng chữ' : ''}</p><div class="am">${r.am.map(a => `<span class="a${a.muc}" lang="zh-CN">${esc(a.zh)}<i lang="vi">${esc(a.py)}</i></span>`).join('')}</div>${r.loi.slice(0, 2).map(l => `<p><b lang="zh-CN">${esc(l.zh)}</b> <b>${esc(l.py)}</b>: ${esc(l.chu)}</p>`).join('')}<div class="hang"><button class="vien" data-minh>${ic('loa')}Nghe lại giọng bạn</button></div>`;
  } catch (e) { console.warn('[noi]', e.message || e); viet(e.ma ? (TRONG_APP ? 'Ứng dụng này chặn micro. Mở trang bằng Safari hoặc Chrome rồi nói lại.' : e.ma === 'cam' ? 'Trình duyệt chưa cho dùng micro. Bấm biểu tượng ổ khoá cạnh địa chỉ trang rồi cho phép micro.' : 'Máy này chưa dùng được micro trong trình duyệt.') : 'Máy chấm chưa tải được. Kiểm tra mạng rồi bấm lại.'); }
}

/* ---------- tấm từ ---------- */
const amChu = t => { try { return D.cauCham(Noi.cauNoi(t.zh, t.py.split('/')[0])).map(a => a.py); } catch (e) { return [t.py]; } };
const oChu = t => { const c = [...t.zh], a = amChu(t), h = t.hv ? t.hv.split(' ') : [], hop = a.length === c.length; return `${hop ? '' : `<div class="o"><div class="p" style="width:auto">${esc(t.py)}</div></div>`}<div class="o" style="--k:${Math.max(3, c.length)}">${c.map((x, i) => `<div>${hop ? `<div class="p">${esc(a[i])}</div>` : ''}<div class="mi" lang="zh-CN"><span>${esc(x)}</span></div>${h.length === c.length ? `<div class="h">${esc(h[i])}</div>` : ''}</div>`).join('')}</div>`; };
let tuMo = null, truoc = null;
function moTu(k, lui) {
  const t = theoK.get(k); if (!t) return; im(); if (tuMo && !lui) truoc = tuMo; tuMo = t; const w = SV.w[t.k], m = mo(t);
  const cung = []; for (const c of new Set(t.zh)) for (const x of TAT) if (x !== t && x.zh.includes(c) && !cung.includes(x)) cung.push(x); cung.sort((a, b) => (a.lv || 4) - (b.lv || 4));
  $('tamN').innerHTML = `<div class="tdau">${truoc ? `<button class="nk" id="tLui" aria-label="Từ trước"><svg class="i" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>` : ''}<span>${t.lv ? `HSK 3.0 cấp ${t.lv}` : esc(N.BO[t.bo])}</span><button class="nk" id="tDong" aria-label="Đóng">${ic('x')}</button></div>
    ${oChu(t)}<p class="nghia">${esc(t.vi)}</p><div class="loai">${esc(t.loai)}${t.py.includes('/') ? ` · đọc ${esc(t.py.replace('/', ' hoặc '))}` : ''}</div>
    <div class="hang"><button class="vien" id="tNghe">${ic('loa')}Nghe</button>${m && /[\u4e00-\u9fff]/.test(t.zh) ? `<button class="vien" id="tViet">${ic('but')}Tập viết</button>` : ''}${m ? `<button class="vien${w ? ' on' : ''}" id="tSo">${ic(w ? 'tich' : 'so')}${w ? 'Trong sổ, ôn ' + (w[0] <= Date.now() ? 'hôm nay' : 'sau ' + nn(Math.max(1, Math.round((w[0] - Date.now()) / 864e5)))) : 'Thêm vào sổ'}</button>` : ''}</div>
    ${m ? (t.cau.length ? `<h3>Câu ví dụ <button id="tCham" aria-pressed="${!!SV.cham}">${SV.cham ? 'Đang đọc chậm' : 'Đọc chậm lại'}</button></h3>${t.cau.map(c => theCau(c, t.zh)).join('')}` : '') : hopKhoa()}
    ${cung.length ? `<h3>Từ cùng chữ</h3><div class="hvb">${cung.slice(0, 8).map(x => `<button data-tu="${x.k}"><b lang="zh-CN">${esc(x.zh)}</b><i>${esc(x.py)}</i><span>${esc(x.vi)}</span></button>`).join('')}</div>` : ''}`;
  hienTam(); $('tDong').onclick = dongTam; if ($('tLui')) $('tLui').onclick = () => { const x = truoc; truoc = null; moTu(x.k, true); };
  $('tNghe').onclick = e => docTu(t, e.currentTarget); if ($('tViet')) $('tViet').onclick = () => tapViet(t);
  if ($('tSo')) $('tSo').onclick = () => { if (SV.w[t.k]) { delete SV.w[t.k]; luu(); bao('Đã bỏ khỏi sổ.'); } else { SV.w[t.k] = [Date.now(), 1, 2.3, 0, 0]; luu(); bao('Đã thêm. Từ này có trong lượt ôn hôm nay.'); } const y = $('tamN').scrollTop; moTu(t.k, true); $('tamN').scrollTop = y; };
  if ($('tCham')) $('tCham').onclick = e => { SV.cham = SV.cham ? 0 : 1; luu(); e.currentTarget.textContent = SV.cham ? 'Đang đọc chậm' : 'Đọc chậm lại'; e.currentTarget.setAttribute('aria-pressed', !!SV.cham); };
}
const hopKhoa = () => `<div class="khoa"><b>Phần này mở bằng thẻ tự học</b><p>Câu ví dụ có giọng đọc, nói thử được chấm điểm, tập viết từng nét và sổ ôn cho 700 từ cấp 2, cấp 3 cùng từ nghề. Thẻ mở luôn toàn bộ game Khách sạn.</p><a class="nut" href="../membership.html"${IN_FRAME ? ' target="_top"' : ''}>99.000đ / 3 tháng, 297.000đ / năm</a>${IN_FRAME ? '' : '<p class="ghi">Đã có thẻ? <a href="./#the">Nhập mã trong game Khách sạn</a></p>'}</div>`;
function khoa(t) { im(); const n = HSK.filter(x => SV.w[x.k]).length; truoc = null; tuMo = null; $('tamN').innerHTML = `<div class="tdau"><span></span><button class="nk" id="tDong" aria-label="Đóng">${ic('x')}</button></div>${t ? `<p class="nghia" style="margin-top:0">${n >= 300 ? 'Bạn đã học hết 300 từ cấp 1' : 'Từ tiếp theo nằm ở phần mở bằng thẻ'}</p>${oChu(t)}<p class="nghia">${esc(t.vi)}</p>` : ''}${hopKhoa()}`; hienTam(); $('tDong').onclick = dongTam; }
let cuon = 0, lich = false;
function hienTam() { if ($('tam').hidden) { $('tam').hidden = false; document.body.style.overflow = 'hidden'; if (!IN_FRAME) { history.pushState({ tam: 1 }, ''); lich = true; } } $('tam').firstElementChild.scrollTop = 0; $('tDong').focus({ preventScroll: true }); }
function dongTam() { if ($('tam').hidden) return; im(); $('tam').hidden = true; tuMo = truoc = null; if ($('phien').hidden) { document.body.style.overflow = ''; veNay(); const y = scrollY; if (!$('q').value) capNhatDau(); scrollTo(0, y); } if (lich) { lich = false; history.back(); } }
addEventListener('popstate', () => { if (lich) { lich = false; dongTam(); } });
const capNhatDau = () => document.querySelectorAll('#ds .t').forEach(e => e.classList.toggle('hoc', !!SV.w[e.querySelector('.mo').dataset.tu]));
$('tam').onclick = e => { if (e.target === $('tam')) dongTam(); };
addEventListener('keydown', e => { if (e.key === 'Escape') { if (!$('tam').hidden) dongTam(); else if (P) P.thoat(); } });

/* ---------- tập viết từng nét ---------- */
let napHW = null; const hw = () => napHW = napHW || new Promise((a, b) => { const s = document.createElement('script'); s.src = 'lib/hanzi-writer.min.js'; s.onload = a; s.onerror = () => { napHW = null; b(new Error('hanzi-writer')); }; document.head.append(s); });
function tapViet(t) {
  im(); const cs = [...t.zh].filter(c => /[\u4e00-\u9fff]/.test(c)); let i = 0, W = null; const luiVe = () => moTu(t.k, true);
  $('tamN').innerHTML = `<div class="tdau"><button class="nk" id="tLui" aria-label="Quay lại"><svg class="i" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><span>Tập viết ${zh(t.zh)} ${esc(t.py)}</span><button class="nk" id="tDong" aria-label="Đóng">${ic('x')}</button></div>
    ${cs.length > 1 ? `<div class="chuv">${cs.map((c, k) => `<button data-c="${k}" lang="zh-CN">${c}</button>`).join('')}</div>` : ''}<div class="mi" id="net"></div><p class="loai" id="nbao" role="status">Đang tải nét chữ…</p><div class="nuts"><button class="nut p" id="nXem">Xem thứ tự nét</button><button class="nut" id="nViet">Tự viết</button></div>`;
  $('tLui').onclick = luiVe; $('tDong').onclick = dongTam;
  const viet = s => { if ($('nbao')) $('nbao').textContent = s; };
  const chon = async k => {
    i = k; document.querySelectorAll('.chuv button').forEach((b, j) => b.setAttribute('aria-pressed', j === k)); const o = $('net'); o.innerHTML = '';
    try { await hw(); const w = o.clientWidth; W = window.HanziWriter.create(o, cs[k], { width: w, height: w, padding: w * .07, strokeColor: '#1D1640', outlineColor: '#e4dccf', drawingColor: '#1E5AA8', drawingWidth: 22, highlightColor: '#f2a51a', strokeAnimationSpeed: 1.1, delayBetweenStrokes: 180, showHintAfterMisses: 2, charDataLoader: (c, ok, hong) => fetch(`net/${c.codePointAt(0).toString(16)}.json`).then(r => { if (!r.ok) throw 0; return r.json(); }).then(ok).catch(hong), onLoadCharDataError: () => viet('Chưa tải được nét chữ này. Kiểm tra mạng rồi thử lại.') }); xem(); } catch (e) { viet('Chưa tải được phần tập viết. Kiểm tra mạng rồi thử lại.'); }
  };
  const xem = () => { if (!W) return; W.cancelQuiz(); viet('Nhìn thứ tự nét, rồi bấm Tự viết.'); W.animateCharacter(); };
  $('nXem').onclick = xem; $('nViet').onclick = () => { if (!W) return; viet('Viết bằng ngón tay, đúng thứ tự nét.'); W.quiz({ onMistake: () => viet('Chưa đúng nét này, thử lại.'), onCorrectStroke: s => viet(s.strokesRemaining ? `Còn ${s.strokesRemaining} nét` : ''), onComplete: s => { keu(true); vib(15); viet(s.totalMistakes ? `Xong, sai ${s.totalMistakes} lần.` : 'Đúng hết các nét.'); if (i < cs.length - 1) setTimeout(() => { if ($('net') && i < cs.length - 1) chon(i + 1).then(() => $('nViet') && $('nViet').click()); }, 900); } }); };
  document.querySelectorAll('.chuv button').forEach(b => b.onclick = () => chon(+b.dataset.c)); chon(0);
}

/* ---------- phiên học và phiên ôn ---------- */
let P = null;
function moPhien(o) { P = o; $('phien').hidden = false; document.body.style.overflow = 'hidden'; }
function dongPhien() { im(); P = null; $('phien').hidden = true; document.body.style.overflow = ''; veNay(); veDs(); scrollTo(0, 0); }
const khungPhien = (phan, chu, than) => { $('phien').innerHTML = `<div class="w"><div class="pd"><button class="nk" id="pX" aria-label="Thoát">${ic('x')}</button><div><i style="width:${phan * 100}%"></i></div><span>${chu}</span></div><div class="pt">${than}</div></div>`; $('pX').onclick = () => P && P.thoat(); $('phien').scrollTop = 0; };
const daiZ = z => z.length > 3 ? ' dai' : '';
function nhieu(t, n, khac) { const g = TAT.filter(x => x !== t && x.zh !== t.zh && x.vi !== t.vi && x.sp !== t.sp && !x.sv.includes(t.sv) && !t.sv.includes(x.sv) && (t.lv ? x.lv && x.lv <= Math.max(t.lv, 1) : !x.lv)), r = []; const gan = xao(g).sort((a, b) => diemGan(b, t) - diemGan(a, t)); for (const x of gan) { if (r.length >= n) break; if (!r.some(y => y.vi === x.vi || y.zh === x.zh)) r.push(x); } return r; }
/** ưu tiên phương án nhiễu cùng loại từ, cùng số chữ, đã học rồi */
const diemGan = (x, t) => (x.loai === t.loai ? 2 : 0) + (x.zh.length === t.zh.length ? 1.5 : 0) + (SV.w[x.k] ? 1 : 0) + Math.random() * 1.5;

function phienHoc(ds, nguon) {
  const daXong = [], loiCua = {}; let nhom = [], hang = [], tongBuoc = ds.length * 3, lam = 0, i = 0;
  moPhien({ thoat: dongPhien });
  const tien = () => Math.min(1, lam / tongBuoc);
  const nhomMoi = () => { if (i >= ds.length) return ket(); nhom = ds.slice(i, i + NHOM); i += NHOM; gioiThieu(0); };
  function gioiThieu(j) {
    if (j >= nhom.length) { hang = xao(nhom).map(t => [t, 'nghia']).concat(xao(nhom).map((t, k) => [t, k % 2 && cauTrong(t) ? 'cau' : COTIENG.has('t' + Noi.khoa(t.zh + '|' + t.py.split('/')[0])) || Voice.ok ? 'nghe' : 'han'])); return hoi(); }
    const t = nhom[j], c = t.cau[0]; khungPhien(tien(), `${daXong.length}/${ds.length}`, `<p class="hoi">Từ mới</p>${oChu(t)}<p class="nghia">${esc(t.vi)}</p><div class="hang"><button class="vien" id="pN">${ic('loa')}Nghe lại</button></div>${c ? theCau(c, t.zh) : ''}`);
    $('phien').querySelector('.w').insertAdjacentHTML('beforeend', `<div class="nuts"><button class="nut p" id="pBiet">Biết rồi</button><button class="nut" id="pT">Tiếp</button></div>`);
    $('pN').onclick = e => docTu(t, e.currentTarget); docTu(t, $('pN')); $('pT').onclick = () => { lam++; gioiThieu(j + 1); };
    $('pBiet').onclick = () => { SV.w[t.k] = [han(14), 14, 2.5, 1, 0]; luu(); lam += 3; daXong.push(t); nhom.splice(j, 1); gioiThieu(j); };
  }
  const cauTrong = t => t.cau.find(c => c[0].split(t.zh).length === 2);
  function hoi() {
    if (!hang.length) return nhomMoi(); const [t, kieu] = hang.shift(); P.dap = t.k; const lua = xao([t, ...nhieu(t, 3)]); let de, h2 = kieu !== 'nghia';
    if (kieu === 'nghia') de = `<p class="hoi">Từ này nghĩa là gì?</p><div class="to${daiZ(t.zh)}" lang="zh-CN">${esc(t.zh)}</div><div class="py" id="pp"></div>`;
    else if (kieu === 'nghe') de = `<p class="hoi">Bạn nghe thấy từ nào?</p><button class="loat" id="pL" aria-label="Nghe lại">${ic('loa')}</button><div class="py" id="pp"></div>`;
    else if (kieu === 'cau') { const c = cauTrong(t); de = `<p class="hoi">Chọn từ còn thiếu</p><div class="to dai" lang="zh-CN" style="font-size:clamp(24px,7vw,34px)">${esc(c[0]).replace(esc(t.zh), '<u style="text-decoration-thickness:3px;text-underline-offset:6px;color:var(--red)">&emsp;&emsp;</u>')}</div><p style="margin:8px 0 0">${esc(c[2])}</p><div class="py" id="pp"></div>`; }
    else de = `<p class="hoi">Tiếng Trung nói thế nào?</p><p class="nghia" style="font-size:26px">${esc(t.vi)}</p><div class="py" id="pp"></div>`;
    khungPhien(tien(), `${daXong.length}/${ds.length}`, de); $('phien').querySelector('.w').insertAdjacentHTML('beforeend', `<div class="lc${h2 ? ' h2' : ''}">${lua.map(x => `<button data-k="${x.k}"${h2 ? ' lang="zh-CN"' : ''}>${esc(h2 ? x.zh : x.vi)}</button>`).join('')}</div><div class="nuts" id="pS" style="min-height:54px"></div>`);
    if ($('pL')) { $('pL').onclick = e => docTu(t, e.currentTarget); docTu(t, $('pL')); }
    document.querySelectorAll('.lc button').forEach(b => b.onclick = () => {
      const dung = b.dataset.k === t.k; document.querySelectorAll('.lc button').forEach(x => { x.disabled = true; const y = theoK.get(x.dataset.k); if (h2) x.innerHTML = `${esc(y.zh)}<small lang="vi">${esc(y.py)}</small>`; if (y === t) x.classList.add('dung'); else if (x !== b) x.classList.add('nhat'); });
      $('pp').textContent = t.py + (kieu === 'nghia' ? '' : ' · ' + t.vi); keu(dung); vib(dung ? 10 : [30, 40, 30]);
      const sang = () => { if (P) hoi(); };
      if (dung) { lam++; if (!hang.some(x => x[0] === t)) { if (!SV.w[t.k]) { moiHoc(t.k); if ((loiCua[t.k] || 0) > 1) { SV.w[t.k][2] = 2; luu(); } } if (!daXong.includes(t)) daXong.push(t); } if (kieu === 'nghe') setTimeout(sang, 1000); else { let r = false; const mot = () => { if (!r) { r = true; setTimeout(sang, 350); } }; docTu(t, null, mot); setTimeout(mot, 2200); } }
      else { b.classList.add('sai'); loiCua[t.k] = (loiCua[t.k] || 0) + 1; hang.push([t, kieu]); docTu(t); $('pS').innerHTML = '<button class="nut" id="pT">Nhớ rồi, tiếp</button>'; $('pT').onclick = sang; }
    });
  }
  function ket() {
    const x = thuong(daXong.length >= NHOM), con = ke(1, nguon).length, sai = Object.keys(loiCua).length, t = daXong.find(t => t.cau.length && mo(t));
    khungPhien(1, `${daXong.length}/${ds.length}`, `<h2>${daXong.length} từ đã vào sổ</h2><p style="margin:0;color:var(--mo)">${sai ? `${sai} từ bạn chọn sai sẽ được hỏi lại sớm hơn. ` : ''}Mai ôn lại lần đầu.${x ? ` Bạn được ${x} xu trong game.` : ''}</p><div class="tk">${daXong.map(t => `<button data-tu="${t.k}"><b lang="zh-CN">${esc(t.zh)}</b><i>${esc(t.py)}</i><span>${esc(t.vi)}</span></button>`).join('')}</div>${t ? `<p class="hoi" style="margin:8px 0 0">Nói thử một câu có từ vừa học</p>${theCau(t.cau[0], t.zh)}` : ''}`);
    $('phien').querySelector('.w').insertAdjacentHTML('beforeend', `<div class="nuts"><button class="nut p" id="pXong">Nghỉ</button>${con ? '<button class="nut" id="pNua">Học 10 từ nữa</button>' : ''}</div>`); $('pXong').onclick = dongPhien; if ($('pNua')) $('pNua').onclick = () => { dongPhien(); batDauHoc(nguon); };
  }
  nhomMoi();
}
function thuong(du) { if (!du) return 0; const d = ngay(); if (SV.xu.d !== d) SV.xu = { d, n: 0 }; if (SV.xu.n >= XU_LAN) return 0; SV.xu.n++; luu(); Bridge.reward(XU, 5, 'tudien'); return XU; }

function phienOn() {
  const hang = denHan().slice(0, ON), tong = hang.length; let xong = 0, quen = 0; if (!tong) return; const daCham = new Set(); moPhien({ thoat: dongPhien });
  const mat = () => {
    if (!hang.length) return ket(); const t = hang.shift(), w = SV.w[t.k] || [0, 1], nguoc = w[1] >= 3 && w[3] % 2 === 1;   // từ đã quen: nhìn nghĩa, tự nói ra tiếng Trung
    khungPhien(xong / tong, `${xong}/${tong}`, nguoc ? `<p class="hoi">Nói to bằng tiếng Trung</p><p class="nghia" style="font-size:28px">${esc(t.vi)}</p>` : `<p class="hoi">Đọc to và nhớ nghĩa</p><div class="to${daiZ(t.zh)}" lang="zh-CN">${esc(t.zh)}</div>`);
    $('phien').querySelector('.w').insertAdjacentHTML('beforeend', '<div class="nuts"><button class="nut" id="pLat">Xem đáp án</button></div>'); $('pLat').onclick = () => lat(t);
  };
  const lat = t => {
    khungPhien(xong / tong, `${xong}/${tong}`, `${oChu(t)}<p class="nghia">${esc(t.vi)}</p><div class="hang"><button class="vien" id="pN">${ic('loa')}Nghe lại</button></div>${t.cau.length ? theCau(t.cau[(SV.w[t.k] || [])[3] % t.cau.length || 0], t.zh) : ''}`); docTu(t, $('pN')); $('pN').onclick = e => docTu(t, e.currentTarget);
    $('phien').querySelector('.w').insertAdjacentHTML('beforeend', `<p class="hoi" style="text-align:center;margin:4px 0 8px;color:var(--mo);font-weight:700;font-size:15px">Bạn nhớ từ này tới đâu?</p><div class="gr">${['Quên', 'Khó', 'Nhớ', 'Dễ'].map((n, g) => `<button data-g="${g}">${n}<small>${g ? nn(daCham.has(t.k) ? 1 : buoc(t.k, g)) : 'hỏi lại'}</small></button>`).join('')}</div>`);
    document.querySelectorAll('.gr button').forEach(b => b.onclick = () => { const g = +b.dataset.g; if (!daCham.has(t.k)) { cham(t.k, g); daCham.add(t.k); if (!g) quen++; } if (g) xong++; else hang.splice(Math.min(4, hang.length), 0, t); vib(8); mat(); });
  };
  const ket = () => { const x = thuong(tong >= 5), con = denHan().length; khungPhien(1, `${tong}/${tong}`, `<h2>Đã ôn ${tong} từ</h2><p style="margin:0;color:var(--mo)">${quen ? `${quen} từ quên sẽ gặp lại ngày mai.` : 'Không quên từ nào.'}${x ? ` Bạn được ${x} xu trong game.` : ''}</p>`); $('phien').querySelector('.w').insertAdjacentHTML('beforeend', `<div class="nuts"><button class="nut p" id="pXong">Nghỉ</button><button class="nut" id="pNua">${con ? `Ôn tiếp ${Math.min(con, ON)} từ` : 'Học 10 từ mới'}</button></div>`); $('pXong').onclick = dongPhien; $('pNua').onclick = () => { dongPhien(); if (con) phienOn(); else batDauHoc(); }; };
  mat();
}

/* ---------- nối nút ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.loa) { e.stopPropagation(); docTu(theoK.get(d.loa), b); } else if (d.tu) { moTu(d.tu); }
  else if ('cloa' in d) { const c = CAU[+b.closest('.cau').dataset.cau]; phat('c', c[0], c[1], b); } else if ('noi' in d) noiThu(b.closest('.cau')); else if ('minh' in d && pcmUrl) { im(); tiep = null; nutKeu = b; b.classList.add('keu'); loa.src = pcmUrl; loa.playbackRate = 1; loa.play().catch(im); }
  else if (d.loc) { LOC = d.loc; veLoc(); veDs(); const n = document.querySelector(`[data-loc="${LOC}"]`); n.scrollIntoView({ inline: 'center', block: 'nearest' }); n.focus({ preventScroll: true }); } else if (d.hocbo) batDauHoc(dsHien);
});
let hq; $('q').oninput = () => { clearTimeout(hq); hq = setTimeout(() => { veDs(); scrollTo(0, 0); }, 90); }; $('q').onkeydown = e => { if (e.key === 'Enter') $('q').blur(); }; $('xoa').onclick = () => { $('q').value = ''; veDs(); $('q').focus(); };
$('ve').onclick = () => { im(); Bridge.close(); };
window.onHotelState = () => { if ($('phien').hidden && $('tam').hidden) { veNay(); veDs(); } };
veLoc(); veNay(); veDs(); if (IN_FRAME) Bridge.post({ kind: 'ready' });
const h = decodeURIComponent(location.hash.slice(1)); if (h === 'hoc') batDauHoc(); else if (h === 'on') { if (denHan().length) phienOn(); } else if (h.startsWith('tu=')) { const t = theoZh.get(h.slice(3)); if (t) moTu(t.k); else { $('q').value = h.slice(3); veDs(); } }
window.__tuDien = { get dap() { return P && P.dap; }, SV, tra, cat, TAT, HSK, denHan, HOC, moTu };
})();
