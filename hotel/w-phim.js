/* =====================================================================
   PHIM TƯƠNG TÁC trong phố 3D (v9 · 27/12/2026)
   Quay ngay trong thế giới của game Khách sạn: cùng phố, cùng khách sạn, cùng nét vẽ nhân vật,
   chỉ thêm máy quay phối cảnh, dàn diễn viên của truyện "Bức thư phòng 203", mưa, chớp, bầu trời,
   phòng 203 dựng riêng và chiếc thuyền chở khách.
   world.js gọi taoPhim(env) một lần; hotel/phim.js điều khiển qua BKWorld.phim (mọi toạ độ là toạ độ thế giới).
   ===================================================================== */
import * as THREE from 'three';
import { V3, clamp, lerp, sstep, easeIO, ZH, UI, INK, rb, cyl, sph, ol, M, put, planeG, sphG, rbox, canvasTex, signTex, TX, chibi, pose, walk, faceTo, hearts, sparkles, confetti, burst } from './w-kit.js';
import { DIENVIEN as VAI, tick as castTick } from './w-cast.js';
import { datMat, datHinh } from './w-mat.js';
import { datMuc } from './w-nguoi.js';

const RAD = Math.PI / 180;
const PHONG = new V3(0, -80, 0);   // phòng 203 dựng dưới lòng đất, máy quay chuyển cảnh tới đây
const GLOSS = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .85 });

/* ---------- phòng 203 ---------- */
function dungPhong(root) {
  const g = new THREE.Group(); g.position.copy(PHONG); root.add(g);
  const W = 5.4, D = 4.4, H = 3.7;
  // nền gạch bông
  const gach = canvasTex(128, 128, c => {
    c.fillStyle = '#efe2c6'; c.fillRect(0, 0, 128, 128);
    for (const [x, y] of [[0, 0], [64, 64]]) { c.fillStyle = '#c96f4a'; c.fillRect(x, y, 64, 64); }
    c.fillStyle = '#2f6d74'; for (const [x, y] of [[32, 32], [96, 96], [96, 32], [32, 96]]) { c.beginPath(); c.moveTo(x, y - 20); c.lineTo(x + 20, y); c.lineTo(x, y + 20); c.lineTo(x - 20, y); c.fill(); }
    c.strokeStyle = 'rgba(60,40,40,.35)'; c.lineWidth = 2; c.strokeRect(0, 0, 64, 64); c.strokeRect(64, 64, 64, 64);
  }, [5, 4]);
  const DAI = 11, giua = -D / 2 + DAI / 2;   // nền và tường bên kéo dài tới chỗ đặt máy, để màn dọc không hở nền đen
  gach.repeat.set(5, DAI * 4 / 4.4);
  const nen = new THREE.Mesh(planeG(W, DAI), new THREE.MeshToonMaterial({ map: gach })); nen.rotation.x = -Math.PI / 2; nen.position.z = giua; nen.receiveShadow = true; g.add(nen);
  const tran = new THREE.Mesh(planeG(W, DAI), new THREE.MeshToonMaterial({ color: '#cdbf98' })); tran.rotation.x = Math.PI / 2; tran.position.set(0, H, giua); g.add(tran); for (const z of [-.4, 2.2, 4.8]) g.add(rb(W, .16, .2, '#8a5a34', 0, H - .06, z, .02));
  // tường xanh cũ hai tông + chỉ gỗ
  const cua = { x: .35, y: 1.62, w: 1.7, h: 1.3 };
  const tuong = (w, x, z, ry) => { const t = new THREE.Group(); t.position.set(x, 0, z); t.rotation.y = ry; t.add(M(rbox(w, H - 1.1, .12, .01), '#e9dfb9', 0, 1.1 + (H - 1.1) / 2, 0)); t.add(M(rbox(w, 1.1, .13, .01), '#7fb0a2', 0, .55, 0)); t.add(rb(w, .07, .18, '#8a5a34', 0, 1.1, 0, .01)); g.add(t); return t; };
  tuong(W, 0, -D / 2, 0); tuong(DAI, -W / 2, giua, Math.PI / 2); tuong(DAI, W / 2, giua, -Math.PI / 2);
  // cửa sổ nhìn ra vịnh: tranh đổi theo ngày, đêm, mưa
  const troi = canvasTex(256, 200, () => {}); const cv = troi.userData.canvas;
  const kinh = new THREE.Mesh(planeG(cua.w, cua.h), new THREE.MeshBasicMaterial({ map: troi })); kinh.position.set(cua.x, cua.y, -D / 2 + .075); g.add(kinh);
  for (const [w, h, x, y] of [[cua.w + .2, .1, 0, cua.h / 2], [cua.w + .3, .14, 0, -cua.h / 2], [.1, cua.h, -cua.w / 2, 0], [.1, cua.h, cua.w / 2, 0], [.06, cua.h, 0, 0], [cua.w, .05, 0, .12]]) g.add(rb(w, h, .16, '#8a5a34', cua.x + x, cua.y + y, -D / 2 + .1, .02));
  const rem = []; for (const s of [-1, 1]) { const r = rb(.42, 1.75, .1, '#f0a7b5', cua.x + s * (cua.w / 2 + .16), cua.y - .02, -D / 2 + .2, .05); g.add(ol(r, .02)); rem.push(r); }
  // giường gỗ, chiếu, gối, chăn con công đỏ
  const gi = new THREE.Group(); gi.position.set(-1.45, 0, -.75); g.add(gi);
  gi.add(ol(rb(1.7, .3, 2.5, '#9b6a43', 0, .28, 0, .05), .03)); gi.add(rb(1.55, .16, 2.35, '#f6efdc', 0, .5, 0, .06)); gi.add(ol(rb(1.7, .95, .12, '#8a5a34', 0, .55, -1.25, .05), .03));
  const goi = ol(rb(.95, .18, .5, '#ffffff', 0, .66, -.85, .08), .02); gi.add(goi);
  const chan = ol(rb(1.62, .16, 1.35, '#d9485f', 0, .62, .42, .07), .02); gi.add(chan); for (let i = 0; i < 6; i++) { const h = sph(.1, i % 2 ? '#FFD91F' : '#ffb3c0', -.5 + (i % 3) * .5, .7, .12 + (i / 3 | 0) * .55, 10); h.scale.y = .25; gi.add(h); }
  // tủ đầu giường: đèn, điện thoại bàn đỏ
  const tu = new THREE.Group(); tu.position.set(-.2, 0, -1.75); g.add(tu); tu.add(ol(rb(.7, .62, .55, '#a8754a', 0, .31, 0, .04), .025)); tu.add(sph(.03, '#d4a72c', 0, .36, .29, 8));
  const chao = new THREE.MeshToonMaterial({ color: '#ffe3a0', emissive: '#ffb84a', emissiveIntensity: .2 });
  tu.add(cyl(.09, .12, .05, '#8a5a34', -.18, .65, -.05)); tu.add(cyl(.02, .02, .3, '#8a5a34', -.18, .8, -.05, 8)); tu.add(M(new THREE.CylinderGeometry(.1, .2, .22, 18, 1, true), chao, -.18, 1.02, -.05)); chao.side = THREE.DoubleSide;
  const quang = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); quang.position.set(-.18, 1, .1); quang.scale.setScalar(2.6); tu.add(quang);
  const dt = new THREE.Group(); dt.position.set(.17, .62, .02); tu.add(dt); dt.add(ol(rb(.24, .1, .22, '#d62839', 0, .06, 0, .03), .015)); const ong = ol(rb(.3, .06, .08, '#d62839', 0, .16, -.02, .03), .015); dt.add(ong); dt.add(cyl(.06, .06, .02, '#fffaf0', 0, .115, .05, 14));
  // bàn, ghế, cốc nước nóng, mắc áo
  const ban = new THREE.Group(); ban.position.set(1.75, 0, -1.15); g.add(ban); ban.add(ol(rb(1.1, .08, .7, '#a8754a', 0, .78, 0, .02), .02)); for (const [x, z] of [[-.48, -.28], [.48, -.28], [-.48, .28], [.48, .28]]) ban.add(rb(.07, .78, .07, '#8a5a34', x, .39, z, .01));
  const coc = new THREE.Group(); coc.position.set(-.1, .82, .08); ban.add(coc);
  const nh = canvasTex(256, 96, c => { c.fillStyle = '#fbfbf6'; c.fillRect(0, 0, 256, 96); c.fillStyle = '#1E5AA8'; c.fillRect(0, 8, 256, 8); c.fillRect(0, 80, 256, 8); c.fillStyle = '#c8102e'; c.font = '900 27px ' + UI; c.textAlign = 'center'; c.fillText('BÃI CHÁY', 64, 58); c.fillText('BÃI CHÁY', 192, 58); });
  coc.add(M(new THREE.CylinderGeometry(.085, .075, .2, 18), new THREE.MeshToonMaterial({ map: nh }), 0, .1, 0)); const quai = M(new THREE.TorusGeometry(.055, .014, 6, 14), '#fbfbf6', .1, .1, 0); coc.add(quai);
  const ao = new THREE.Group(); ao.visible = false; let theu = null;
  // móc áo của Hải: thanh gỗ khắc tên, một chiếc móc trống (cô gái áo mưa vàng đang mặc chiếc áo ấy)
  { const mo = new THREE.Group(); mo.position.set(-2.06, 1.78, -D / 2 + .1); g.add(mo);
    const go = canvasTex(256, 80, c => { c.fillStyle = '#8a5a34'; c.fillRect(0, 0, 256, 80); c.strokeStyle = 'rgba(40,20,8,.35)'; c.lineWidth = 2; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(0, 8 + i * 13); c.bezierCurveTo(80, 2 + i * 14, 170, 18 + i * 12, 256, 8 + i * 13); c.stroke(); } c.font = '900 46px ' + UI; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#2a1408'; c.fillText('HẢI', 130, 46); c.fillStyle = '#ffe9bf'; c.fillText('HẢI', 128, 43); });
    mo.add(ol(rb(.6, .2, .05, '#8a5a34', 0, 0, 0, .02), .015)); const ch = new THREE.Mesh(planeG(.56, .17), new THREE.MeshBasicMaterial({ map: go })); ch.position.z = .03; mo.add(ch);
    const dinh = cyl(.014, .014, .1, '#d4a72c', 0, -.1, .06, 8); dinh.rotation.x = Math.PI / 2; mo.add(dinh); mo.add(sph(.022, '#d4a72c', 0, -.1, .115, 8));
    const mc = new THREE.Group(); mc.position.set(0, -.12, .085); mo.add(mc); const hk = M(new THREE.TorusGeometry(.035, .008, 6, 14, Math.PI * 1.35), '#b9bec8', 0, -.02, 0); hk.rotation.z = -.5; mc.add(hk); mc.add(cyl(.008, .008, .07, '#b9bec8', 0, -.085, 0, 6));
    for (const s of [-1, 1]) { const v = ol(rb(.3, .035, .03, '#c98f5e', s * .13, -.165, 0, .014), .01); v.rotation.z = s * -.42; mc.add(v); } mc.add(rb(.5, .022, .022, '#c98f5e', 0, -.225, 0, .01));
    // ngày xưa chiếc áo mưa vàng của Hải còn treo ở đây (chỉ hiện trong cảnh hồi tưởng, trước khi bà cho cậu Lâm mặc)
    ao.position.set(0, -.12, .1); mo.add(ao); const V = '#FFCE1F', than = ol(M(new THREE.CylinderGeometry(.15, .27, .66, 18), V, 0, -.52, 0), .014); than.scale.z = .36; ao.add(than);
    for (const s of [-1, 1]) { const vai = ol(M(new THREE.CapsuleGeometry(.062, .36, 4, 10), V, s * .225, -.40, .0), .012); vai.rotation.z = s * .30; vai.scale.z = .75; ao.add(vai); const tui = rb(.13, .11, .02, '#f0b90f', s * .11, -.68, .088, .02); ao.add(tui); }
    const mu = ol(sph(.115, V, 0, -.17, -.005, 14), .012); mu.scale.set(1.1, .8, .6); ao.add(mu); ao.add(rb(.025, .5, .02, '#e0a800', 0, -.5, .092, .006)); for (let i = 0; i < 4; i++) ao.add(sph(.017, '#ffffff', 0, -.32 - i * .13, .108, 8));
    // chữ HẢI thêu chỉ đỏ trong cổ áo: chỉ thấy từ khi áo được trả về (tập 8)
    const th = canvasTex(192, 96, c => { c.fillStyle = '#fff6d6'; c.fillRect(0, 0, 192, 96); c.strokeStyle = '#d9a400'; c.setLineDash([9, 6]); c.lineWidth = 4; c.strokeRect(7, 7, 178, 82); c.setLineDash([]); c.font = '900 58px ' + UI; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#c8102e'; c.fillText('HẢI', 96, 52); c.strokeStyle = '#fff6d6'; c.lineWidth = 2; for (let x = 34; x < 170; x += 6) { c.lineWidth = .8; c.beginPath(); c.moveTo(x, 18); c.lineTo(x - 7, 86); c.stroke(); } });
    theu = new THREE.Mesh(planeG(.17, .085), new THREE.MeshBasicMaterial({ map: th })); theu.position.set(0, -.245, .112); ao.add(theu); }
  // lịch treo tường, biển số 203, mạng nhện và bụi
  const lich = new THREE.Mesh(planeG(.5, .66), new THREE.MeshToonMaterial({ map: canvasTex(128, 168, c => { c.fillStyle = '#fffdf5'; c.fillRect(0, 0, 128, 168); c.fillStyle = '#c8102e'; c.fillRect(0, 0, 128, 40); c.fillStyle = '#fff'; c.font = '900 24px ' + UI; c.textAlign = 'center'; c.fillText('THÁNG 7', 64, 28); c.fillStyle = '#2b2233'; c.font = '900 76px ' + UI; c.fillText('18', 64, 116); c.font = '700 17px ' + UI; c.fillText('mưa to', 64, 148); }) })); lich.position.set(1.85, 1.75, -D / 2 + .08); g.add(lich);
  const bien = new THREE.Mesh(planeG(.62, .3), new THREE.MeshToonMaterial({ map: signTex('203', '', { w: 200, h: 96, zs: 64, bg: '#8a5a34', r: 14 }) })); bien.position.set(-1.45, 2.05, -D / 2 + .08); g.add(bien);
  const bui = new THREE.Group(); g.add(bui);
  { const mn = canvasTex(128, 128, c => { c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1.6; for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI / 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 124, Math.sin(a) * 124); c.stroke(); } for (let r = 22; r < 124; r += 20) { c.beginPath(); for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI / 2, rr = r * (i % 2 ? .93 : 1); c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr); } c.stroke(); } });
    const m1 = new THREE.Mesh(planeG(1.1, 1.1), new THREE.MeshBasicMaterial({ map: mn, transparent: true, depthWrite: false })); m1.position.set(-W / 2 + .62, H - .56, -D / 2 + .1); bui.add(m1);
    const m2 = m1.clone(); m2.scale.x = -1; m2.position.x = W / 2 - .62; m2.material = m1.material.clone(); m2.material.side = THREE.DoubleSide; bui.add(m2);
    const phu = new THREE.Mesh(planeG(W, D), new THREE.MeshBasicMaterial({ color: '#6b5f52', transparent: true, opacity: .34, depthWrite: false })); phu.rotation.x = -Math.PI / 2; phu.position.y = .015; bui.add(phu);
    for (let i = 0; i < 9; i++) { const s = sph(.1 + (i % 3) * .04, '#9a8f80', -2.1 + i * .52, .05, .3 + Math.sin(i * 2.3) * .9, 8); s.scale.y = .4; s.castShadow = false; bui.add(s); } }
  // hộp tối bọc ngoài: màn ngang rộng hơn phòng vẫn không lộ khoảng trống
  const hop = new THREE.Mesh(new THREE.BoxGeometry(40, 24, 40), new THREE.MeshBasicMaterial({ color: '#0b0f1c', side: THREE.BackSide })); hop.position.y = 4; g.add(hop);
  let kv = '', nh2 = 0;
  function veTroi(dem, mua, chop) {
    const k = [dem > .5 ? 1 : 0, mua ? (nh2 = (nh2 + 1) % 3) : 9, chop ? 1 : 0].join(); if (k === kv) return; kv = k;
    const c = cv.getContext('2d'), gr = c.createLinearGradient(0, 0, 0, 200);
    if (chop) { gr.addColorStop(0, '#dfe8ff'); gr.addColorStop(1, '#8fa6d8'); } else if (dem > .5) { gr.addColorStop(0, '#0f1733'); gr.addColorStop(1, '#31487c'); } else if (mua) { gr.addColorStop(0, '#8ea3b8'); gr.addColorStop(1, '#c3d3df'); } else { gr.addColorStop(0, '#8fd6f5'); gr.addColorStop(1, '#fff1cf'); }
    c.fillStyle = gr; c.fillRect(0, 0, 256, 200);
    c.fillStyle = dem > .5 ? '#1b2a52' : '#5f9d92'; for (const [x, w, h] of [[30, 34, 74], [78, 26, 52], [190, 40, 92], [232, 26, 60]]) { c.beginPath(); c.moveTo(x - w, 160); c.quadraticCurveTo(x - w * .7, 160 - h, x, 160 - h); c.quadraticCurveTo(x + w * .8, 160 - h, x + w, 160); c.fill(); }
    c.fillStyle = dem > .5 ? '#22386b' : '#58bcd8'; c.fillRect(0, 158, 256, 42);
    if (mua) { c.strokeStyle = 'rgba(225,238,255,.6)'; c.lineWidth = 2; for (let i = 0; i < 40; i++) { const x = (i * 47 + nh2 * 31) % 270, y = (i * 71 + nh2 * 67) % 210; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 5, y + 20); c.stroke(); } }
    else if (dem > .5) { c.fillStyle = '#fff6d0'; for (let i = 0; i < 24; i++) c.fillRect((i * 61) % 256, (i * 37) % 96, 2, 2); }
    troi.needsUpdate = true;
  }
  return { g, bui, ao, theu, chao, quang, coc, goi, dt, ong, veTroi, rung: 0 };
}

/* ---------- thuyền chở khách trên vịnh ---------- */
function dungThuyen(root) {
  const g = new THREE.Group(); root.add(g); g.visible = false;
  g.add(ol(rb(7.4, .9, 2.7, '#9b5a34', 0, -.1, 0, .35), .05)); g.add(rb(7.0, .1, 2.4, '#d8a56a', 0, .37, 0, .03)); g.add(rb(7.5, .14, 2.8, '#e8c98a', 0, .3, 0, .05));
  const mui = ol(rb(1.5, .55, 1.9, '#9b5a34', 4.0, .25, 0, .25), .04); mui.rotation.z = .35; g.add(mui);
  for (const z of [-1.22, 1.22]) { g.add(rb(6.6, .05, .06, '#7a4526', -.2, .82, z, .02)); for (let i = 0; i < 7; i++) g.add(cyl(.03, .03, .45, '#7a4526', -3.2 + i, .6, z, 6)); }
  for (const x of [-3, -1]) for (const z of [-1.05, 1.05]) g.add(cyl(.05, .05, 1.9, '#7a4526', x, 1.3, z, 8));
  g.add(ol(rb(2.7, .1, 2.6, '#e8593c', -2, 2.28, 0, .04), .03)); g.add(rb(2.5, .08, .5, '#c98f5e', -2.2, .62, -.85, .03));
  for (const x of [-3, -1]) { const l = sph(.17, '#e8343a', x, 2.02, 1.2, 12, { emissive: '#e8343a', emissiveIntensity: .35 }); l.scale.y = .85; g.add(l); }
  const cot = cyl(.05, .06, 3.6, '#7a4526', 1.4, 2.1, 0, 8); g.add(cot); const buom = rb(1.9, 2.5, .04, '#e8593c', .4, 2.6, 0, .02); g.add(buom); for (let i = 0; i < 3; i++) g.add(rb(2, .05, .08, '#8a3a24', .4, 1.75 + i * .8, 0, .02));
  return { g, buom, v: 0, ph: 0 };
}

/* ---------- xe buýt của bến ---------- */
function dungXe(root) {
  const g = new THREE.Group(); root.add(g); g.visible = false;
  g.add(ol(rb(6.4, 2.4, 2.1, '#2a9d8f', 0, 1.55, 0, .3), .05)); g.add(rb(5.6, .8, 2.14, '#ffe7ab', .2, 2.0, 0, .05, { emissive: '#ffcf70', emissiveIntensity: .5 })); g.add(rb(6.5, .25, 2.2, '#ffffff', 0, .95, 0, .06));
  for (const x of [-2.2, 2.2]) { const w = cyl(.42, .42, 2.0, '#2b2233', x, .42, 0, 14); w.rotation.x = Math.PI / 2; g.add(w); }
  for (const z of [-.7, .7]) { g.add(sph(.14, '#fff6d0', -3.22, .95, z, 10, { emissive: '#fff1c0', emissiveIntensity: 1 })); const q = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .95 })); q.position.set(-3.5, .95, z); q.scale.setScalar(2.6); g.add(q); }
  return { g, v: 0 };
}

/* ---------- đèn trời mang từng dòng thư (cảnh kết) ---------- */
function denTroi(zh) {
  const g = new THREE.Group(), n = zh.length, co = Math.min(92, 250 / n);   // mỗi mặt đèn viết đủ chữ, xoay hướng nào cũng đọc được
  const t = canvasTex(512, 320, c => { const gr = c.createLinearGradient(0, 0, 0, 320); gr.addColorStop(0, '#ff8a3a'); gr.addColorStop(.6, '#ffc24a'); gr.addColorStop(1, '#fff0b0'); c.fillStyle = gr; c.fillRect(0, 0, 512, 320); c.fillStyle = '#7a1420'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 ${co}px ${ZH}`; for (let m = 0; m < 4; m++) [...zh].forEach((k, j) => c.fillText(k, 64 + m * 128, 160 + (j - (n - 1) / 2) * co * 1.04)); });
  const m = new THREE.MeshBasicMaterial({ map: t }); const than = new THREE.Mesh(new THREE.CylinderGeometry(.62, .48, 1.5, 4, 1), [m, new THREE.MeshBasicMaterial({ color: '#ff8a3a' }), new THREE.MeshBasicMaterial({ color: '#fff6c8' })]); than.rotation.y = Math.PI / 4; g.add(than);
  const q = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .5 })); q.scale.setScalar(2.7); q.position.y = -.2; g.add(q);
  return g;
}

export function taoPhim(env) {
  const { scene } = env, root = new THREE.Group(); root.name = 'phim'; scene.add(root);
  const cam = new THREE.PerspectiveCamera(34, 1, .1, 1500);
  /* bầu trời: nửa cầu đổi màu theo giờ + sao */
  const mau = { tren: { value: new THREE.Color() }, duoi: { value: new THREE.Color() } };
  const vom = new THREE.Mesh(new THREE.SphereGeometry(900, 24, 14), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: mau, vertexShader: 'varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying float h; uniform vec3 tren; uniform vec3 duoi; void main(){ gl_FragColor = vec4(mix(duoi, tren, smoothstep(-.02, .42, h)), 1.);\n#include <colorspace_fragment>\n}' })); vom.renderOrder = -10; vom.frustumCulled = false; root.add(vom);
  const sg = new THREE.BufferGeometry(), sp = new Float32Array(260 * 3); for (let i = 0; i < 260; i++) { const a = i * 2.399, y = .08 + (i % 53) / 53 * .85, r = Math.sqrt(1 - y * y); sp.set([Math.cos(a) * r * 850, y * 850, Math.sin(a) * r * 850], i * 3); } sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  const sao = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#fff6d8', size: 2.4, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false })); sao.frustumCulled = false; root.add(sao);
  const TROI = [[4, '#141c42', '#4a4f86'], [6, '#7fb4e6', '#ffc79a'], [8, '#58b6ee', '#cdeefc'], [16, '#58b6ee', '#d8f1fb'], [17.6, '#6d8fd8', '#ffb27a'], [19, '#33376f', '#ff8d6b'], [20.2, '#0f1638', '#3a4680'], [28, '#141c42', '#4a4f86']];
  const A = new THREE.Color(), B = new THREE.Color();
  function veTroi(h, mua) {
    if (h < 4) h += 24; let i = 0; while (i < TROI.length - 2 && h >= TROI[i + 1][0]) i++; const a = TROI[i], b = TROI[i + 1], t = clamp((h - a[0]) / (b[0] - a[0]), 0, 1);
    mau.tren.value.copy(A.set(a[1])).lerp(B.set(b[1]), t); mau.duoi.value.copy(A.set(a[2])).lerp(B.set(b[2]), t);
    if (mua > 0) { const d = env.dark(); mau.tren.value.lerp(A.set(d > .5 ? '#10142c' : '#66788c'), mua * .85); mau.duoi.value.lerp(A.set(d > .5 ? '#2a3154' : '#a5b4c0'), mua * .85); }
    if (F.chop > 0) { mau.tren.value.lerp(A.set('#dfe6ff'), F.chop * .8); mau.duoi.value.lerp(A.set('#ffffff'), F.chop * .8); }
    sao.material.opacity = sstep(.55, 1, env.dark()) * (1 - mua) * .95;
  }
  /* mưa: vạch rơi quanh máy quay */
  const N = env.low() ? 380 : 900, mg = new THREE.BufferGeometry(), mp = new Float32Array(N * 6), BOX = [22, 13, 22]; const giot = Array.from({ length: N }, () => [Math.random() * BOX[0], Math.random() * BOX[1], Math.random() * BOX[2], 15 + Math.random() * 7]);
  mg.setAttribute('position', new THREE.BufferAttribute(mp, 3)); const mua = new THREE.LineSegments(mg, new THREE.LineBasicMaterial({ color: '#d5e4ff', transparent: true, opacity: .5, depthWrite: false })); mua.frustumCulled = false; mua.visible = false; root.add(mua);
  const mod = (a, n) => ((a % n) + n) % n;
  function roiMua(dt) {
    const c = cam.position, dir = cam.getWorldDirection(new V3()), ox = c.x + dir.x * 9 - BOX[0] / 2, oy = c.y - BOX[1] * .5, oz = c.z + dir.z * 9 - BOX[2] / 2;
    for (let i = 0; i < N; i++) { const g = giot[i]; g[1] -= g[3] * dt; g[0] -= 1.6 * dt; const x = ox + mod(g[0] - ox, BOX[0]), y = oy + mod(g[1] - oy, BOX[1]), z = oz + mod(g[2] - oz, BOX[2]), k = i * 6; mp[k] = x; mp[k + 1] = y; mp[k + 2] = z; mp[k + 3] = x + .05; mp[k + 4] = y + .55; mp[k + 5] = z; }
    mg.attributes.position.needsUpdate = true;
  }

  let sanh = null;
  const F = { bat: false, gio: 12, tam: new V3(8, 0, 10), S: 16, dan: true, cua: 0, mua: 0, muaDen: 0, chop: 0, xua: 0, dien: 1, dienDen: 1, dienV: 9 };
  let phong = null, thuyen = null, xe = null, dien = {}, may = null, T = 0, den = [], hen = [];
  function vai(id) {
    if (dien[id]) return dien[id]; datMuc(env.low() ? 0 : 1); const f = VAI[id] || VAI.k1, c = f(root); c.id = id; c.root.traverse(m => { if (m.isMesh && m.userData.outline) m.castShadow = false; }); c.root.visible = false; dien[id] = c;
    return c;
  }
  function cha(id, ten) { const c = vai(id), p = ten === 'thuyen' ? thuyen.g : ten === 'phong' ? phong.g : root; if (c.root.parent !== p) p.add(c.root); c.o = ten || ''; return c; }
  const an = c => { c.root.visible = false; c.target = null; c.path = []; c.sit = false; c.act = null; c.nam = 0; c.speed = 0; c.wave = c.joy = c.sad = c.bow = c.noi = 0; c.cuchi = null; c.cui = c.nghieng = 0; c.nhinToi = null; c.nhin = c.nhinDau = null; if (c.den) c.den.visible = false; datMat(c, 'thuong'); };

  const nq = new V3();
  /** không dặn gì thì diễn viên tự nhìn: người nghe nhìn người nói, người nói nhìn người gần nhất trước mặt */
  function tuNhin(c) {
    if (!may || !may.vao.includes(c.id) || c.speed > .3) return null; if (F.noi && F.noi !== c.id && dien[F.noi] && dien[F.noi].root.visible && dien[F.noi].root.position.distanceTo(c.root.position) < 5) return F.noi;
    let g = null, d0 = 4.2; for (const id in dien) { const o = dien[id]; if (o === c || !o.root.visible || o.root.parent !== c.root.parent) continue; const d = o.root.position.distanceTo(c.root.position); if (d > d0) continue; let a = Math.atan2(o.root.position.x - c.root.position.x, o.root.position.z - c.root.position.z) - c.face; a = Math.atan2(Math.sin(a), Math.cos(a)); if (Math.abs(a) < 1.7) { d0 = d; g = id; } } return g;
  }
  /** diễn viên đứng "mở" về phía máy quay như trên sân khấu: thân xoay bớt ra ngoài để thấy mặt, mắt vẫn nhìn bạn diễn */
  function moMay(c, dt) {
    let k = 0; if (may && may.vao.includes(c.id) && !c.nam && c.speed < .2 && !c.path.length && !c.target) { c.root.getWorldPosition(nq); const dx = cam.position.x - nq.x, dz = cam.position.z - nq.z; if (dx * dx + dz * dz < 130) { let a = Math.atan2(dx, dz) - c.face - (c.o === 'thuyen' ? thuyen.g.rotation.y : 0); a = Math.atan2(Math.sin(a), Math.cos(a)); k = Math.abs(a) < 2.5 ? clamp(a * .62, -.98, .98) : 0; } }
    c.mo = c.mo == null || may && may.moi ? k : c.mo + (k - c.mo) * (1 - Math.exp(-dt * 4)); c.hips.rotation.y = c.mo;
  }
  function nhinTheo(c, dt, ai) {   // góc từ mặt tới người được nhìn, trong hệ của thân; quá 70° thì chỉ liếc hết cỡ
    const a = ai, d = typeof a === 'string' ? dien[a] : null; if (typeof a === 'string') { if (!d || !d.root.visible) return; d.head.getWorldPosition(nq); nq.y += .28 * d.root.scale.y; } else nq.set(a[0], a[1], a[2]);
    c.torso.worldToLocal(nq); nq.y -= .76; const g = Math.atan2(nq.x, nq.z), l = Math.atan2(nq.y, Math.hypot(nq.x, nq.z)), k = 1 - Math.exp(-dt * 14), n = c.nhin || (c.nhin = { x: 0, y: 0 }), h = c.nhinDau || (c.nhinDau = { x: 0, y: 0 });
    h.y += (clamp(g, -.95, .95) * (c.mo ? .34 : .72) - h.y) * (1 - Math.exp(-dt * 5)); h.x += (clamp(-l, -.45, .5) * .7 - h.x) * (1 - Math.exp(-dt * 5)); n.x += (clamp((g - h.y) * 1.7, -1, 1) - n.x) * k; n.y += (clamp((l + h.x) * 1.9, -.9, .9) - n.y) * k;
  }
  function buocMay(dt) {
    if (!may) return; may.t = Math.min(may.d || 1, may.t + dt); const k = may.d ? may.kieu === 'deu' ? may.t / may.d : easeIO(may.t / may.d) : 1;
    const p = may.p0.clone().lerp(may.p1, k), l = may.l0.clone().lerp(may.l1, k);
    if (may.theo) { const o = new V3(); may.theo.root.getWorldPosition(o); p.add(o); l.add(o); }
    if (may.tren) { const o = may.tren.g.position; p.add(o); l.add(o); }
    const r = may.lac * .02; p.x += Math.sin(T * .9) * r; p.y += Math.sin(T * 1.27 + 1) * r; l.y += Math.sin(T * .7) * r * .6;
    if (F.rung > 0) { p.x += (Math.random() - .5) * F.rung * .2; p.y += (Math.random() - .5) * F.rung * .2; }
    cam.position.copy(p); cam.lookAt(l); const fov = lerp(may.f0, may.f1, k); const asp = (env.wrap.clientWidth || 1) / (env.wrap.clientHeight || 1);
    /* màn ngang thấp: giữ nguyên góc dọc; màn dọc rất hẹp: mở góc thêm một chút để đủ hai người */
    cam.fov = asp < .8 ? Math.min(74, 2 * Math.atan(Math.tan(fov * Math.PI / 360) * (.55 + .36 / asp)) * 180 / Math.PI) : fov;   // màn dọc: mở góc theo chiều ngang để người không bị cắt nửa mặt
    cam.aspect = asp; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); if (may.vao.length) giuKhung(asp, dt);
    if (!may.giuTam) { F.tam.set(l.x, may.phong ? PHONG.y : 0, l.z); }
  }
  /** giữ người đang nói trong khung ở mọi cỡ màn: thu phóng rồi trượt ống kính (không xoay máy, nên cảnh không bị méo).
      Màn dọc: người vào giữa, chừa phía trên cho bong bóng lời, phía dưới cho nút chọn. Màn ngang: chỉ trượt khi sắp ra ngoài khung. */
  function giuKhung(asp, dt) {
    let x0 = 9, x1 = -9, y0 = 9, y1 = -9; const q = new V3(), ph = new V3().setFromMatrixColumn(cam.matrixWorld, 0);
    for (const id of may.vao) { const c = dien[id]; if (!c || !c.root.visible) continue; c.head.getWorldPosition(q); const k = c.root.scale.x, g = q.clone(); q.project(cam); if (q.z > 1 || Math.abs(q.x) > 2.4) continue;   // người nói ngoài cảnh: không kéo máy theo
     
      for (const [dx, dy] of [[-.46, .1], [.46, .1], [0, .62], [0, -.35]]) { q.copy(g).addScaledVector(ph, dx * k); q.y += dy * k; q.applyMatrix4(cam.matrixWorldInverse); if (q.z > -.2) continue; q.applyMatrix4(cam.projectionMatrix); x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); } }
    if (x1 < x0) return; const doc = asp < .8, z = Math.max(.55, Math.min(1, (doc ? 1.8 : 1.7) / (x1 - x0), .95 / (y1 - y0))), a = z * x0, b = z * x1; let sx, sy;
    if (doc) sx = b - a > 1.7 ? -(a + b) / 2 : clamp(-(a + b) / 2 * .8, -.86 - a, .86 - b); else sx = a < -.85 ? -.85 - a : b > .85 ? .85 - b : 0;
    const tren = doc ? .4 : .5, duoi = doc ? .02 : -.2; sy = z * y1 > tren ? tren - z * y1 : z * y1 < duoi ? duoi - z * y1 : 0;
    const m = may.ong, h = m ? Math.min(1, dt * 3) : 1, o = may.ong = m ? { z: lerp(m.z, z, h), x: lerp(m.x, sx, h), y: lerp(m.y, sy, h) } : { z, x: sx, y: sy };
    const e = cam.projectionMatrix.elements; e[0] *= o.z; e[5] *= o.z; e[8] = e[8] * o.z - o.x; e[9] = e[9] * o.z - o.y; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  }
  /** mỗi khung hình, world.js gọi trước khi tính sáng tối */
  function buoc(dt) {
    T += dt; F.rung = Math.max(0, (F.rung || 0) - dt * 2); F.chop = Math.max(0, F.chop - dt * 3.2); F.mua += (F.muaDen - F.mua) * Math.min(1, dt * 1.6); if (F.mua < .02 && !F.muaDen) F.mua = 0; if (F.dien !== F.dienDen) { const d = F.dienDen - F.dien, v = F.dienV * dt; F.dien = Math.abs(d) <= v ? F.dienDen : F.dien + Math.sign(d) * v; }
    for (let i = hen.length - 1; i >= 0; i--) { hen[i].t -= dt; if (hen[i].t <= 0) { const h = hen.splice(i, 1)[0]; h.f(); } }
    if (thuyen && thuyen.g.visible) { thuyen.ph += dt; thuyen.g.position.x += Math.cos(thuyen.g.rotation.y) * thuyen.v * dt; thuyen.g.position.z -= Math.sin(thuyen.g.rotation.y) * thuyen.v * dt; thuyen.g.position.y = -.12 + Math.sin(thuyen.ph * 1.3) * .06; thuyen.g.rotation.z = Math.sin(thuyen.ph * 1.1) * .02; thuyen.buom.rotation.y = Math.sin(thuyen.ph * .8) * .12; }
    if (xe && xe.g.visible && xe.dich != null) { const d = xe.dich - xe.g.position.x; if (Math.abs(d) < .05) { xe.dich = null; } else xe.g.position.x += Math.sign(d) * Math.min(Math.abs(d), Math.min(9, 1 + Math.abs(d) * 1.4) * dt); }
    for (const id in dien) { const c = dien[id]; if (!c.root.visible) continue;
      if (c.target || c.path.length) { const xong = walk(c, dt, c.spd || 1.7, false); if (xong && c.xong) { const f = c.xong; c.xong = null; c.speed = 0; f(); } }
      else { c.speed = 0; if (c.huong != null) faceTo(c, c.huong, dt); }
      const ai = c.nhinToi || tuNhin(c); if (ai && c.act !== 'phone' && c.act !== 'docthu' && !(c.bow > 0) && !(c.sad > 0)) nhinTheo(c, dt, ai); else if (c.nhinDau) c.nhin = c.nhinDau = null;
      moMay(c, dt);
      if (c.kind === 'abao') castTick(c, dt); else pose(c, dt);
      if (c.nam) { c.root.rotation.set(-Math.PI / 2, 0, 0); c.legL.rotation.x = c.legR.rotation.x = c.goiL.rotation.x = c.goiR.rotation.x = 0; } else if (c.root.rotation.x) c.root.rotation.set(0, c.face, 0);
      if (c.nhay > 0) { c.nhay -= dt; c.root.position.y = (c.y0 || 0) + Math.abs(Math.sin(c.nhay * 9)) * .3; if (c.nhay <= 0) c.root.position.y = c.y0 || 0; } }
    for (const d of den) { d.t += dt; if (d.t < 0) continue; d.g.visible = true; d.g.position.y = d.y0 + d.t * d.v; d.g.position.x = d.x0 + Math.sin(d.t * .5 + d.ph) * .7; d.g.rotation.y = Math.sin(d.t * .3 + d.ph) * .5; }
    if (F.phao > 0) { F.phao -= dt; F.phaoT = (F.phaoT || 0) - dt; if (F.phaoT <= 0) { F.phaoT = .28 + Math.random() * .4; const o = F.phaoO; burst(o.x + (Math.random() - .5) * o.r * 2, o.y + (Math.random() - .5) * o.r * .7, o.z + (Math.random() - .5) * 8, ['#ff7fa0', '#FFD91F', '#7fd6ff', '#7fffb0', '#ff5a5a', '#ffffff'][(Math.random() * 6) | 0], env.low() ? 18 : 34, 6.5); if (F.khiNo) F.khiNo(); } }
    /* cửa mở thì thấy sảnh ấm đèn phía trong, không nhìn xuyên ra đồi sau nhà */
    if (F.cua && !sanh) { const t = canvasTex(256, 320, g => { const n = g.createLinearGradient(0, 0, 0, 320); n.addColorStop(0, '#a8662e'); n.addColorStop(.45, '#e9b469'); n.addColorStop(1, '#8a4f28'); g.fillStyle = n; g.fillRect(0, 0, 256, 320); const d = g.createRadialGradient(128, 92, 4, 128, 92, 120); d.addColorStop(0, 'rgba(255,244,205,.95)'); d.addColorStop(1, 'rgba(255,214,130,0)'); g.fillStyle = d; g.fillRect(0, 0, 256, 320); g.fillStyle = '#6b3b1e'; g.fillRect(30, 196, 196, 70); g.fillStyle = '#c98a4a'; g.fillRect(24, 186, 208, 14); g.fillStyle = '#5a3119'; for (let i = 0; i < 4; i++) g.fillRect(58 + i * 38, 118, 26, 34); }); sanh = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 3.1), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); sanh.position.set(9.25, 1.62, 7.7); root.add(sanh); }
    if (sanh) { sanh.visible = !!F.cua && !(phong && phong.g.visible); sanh.material.color.setScalar(lerp(.16, 1, F.dien)); }
    if (may) may.moi = false; buocMay(dt);
    const p = phong && phong.g.visible; if (p) { const d = env.dark(), t = F.denPhong; phong.veTroi(d, F.mua > .3, F.chop > .4); phong.chao.emissiveIntensity = t ? .9 : .05; phong.quang.material.opacity = t ? .55 + d * .35 : 0; if (phong.rung > 0) { phong.rung -= dt; phong.ong.rotation.z = Math.sin(T * 50) * .12; phong.ong.position.y = .17 + Math.abs(Math.sin(T * 40)) * .02; } else { phong.ong.rotation.z = 0; } }
    mua.visible = F.mua > .04 && !p; if (mua.visible) { mua.material.opacity = .62 * F.mua; roiMua(dt); }
    vom.position.copy(cam.position); sao.position.copy(cam.position);
  }
  /** sau khi world.js tính sáng tối theo giờ: chớp, đèn phòng, trời */
  function anhSang(o) {
    veTroi(F.gio, F.mua); const p = phong && phong.g.visible;
    if (F.mua > 0) { o.hemi.intensity *= 1 - F.mua * .12; o.sun.intensity *= 1 - F.mua * .5; } if (F.dien < 1 && !p) { o.hemi.intensity *= lerp(.55, 1, F.dien); o.sun.intensity *= lerp(.6, 1, F.dien); o.lamp.intensity *= F.dien; }
    if (p) { o.hemi.intensity = lerp(1.35, F.denPhong ? .95 : .55, env.dark()); o.sun.intensity = lerp(1.35, .25, env.dark()); o.lamp.position.set(PHONG.x - .3, PHONG.y + 1.35, PHONG.z - 1.1); o.lamp.intensity = F.denPhong ? lerp(.35, 2.1, env.dark()) : 0; o.lamp.distance = 15; }
    else o.lamp.position.set(5, 3, 4.2);
    if (o.fill && may) { const ph = new V3().setFromMatrixColumn(cam.matrixWorld, 0), l = may.l1; o.fill.position.set(cam.position.x - l.x, 0, cam.position.z - l.z).normalize().multiplyScalar(6).addScaledVector(ph, -3.4).setY(3.2); if (o.fill.target.position.lengthSq()) o.fill.target.position.set(0, 0, 0); o.fill.color.set(p && F.denPhong ? '#ffdcae' : env.dark() > .5 ? '#ffe2c8' : '#fff2e2'); o.fill.intensity = lerp(.46, 1.15, env.dark()) * (p ? .85 : 1); }
    if (F.chop > 0) { o.hemi.intensity += F.chop * 1.5; }
  }
  const v = a => new V3(a[0], a[1], a[2]);
  const P = {
    F, cam, root,
    get bat() { return F.bat; },
    mo() { F.bat = true; root.visible = true; },
    dong() { F.bat = false; root.visible = false; P.xoa(); F.mua = F.muaDen = F.chop = F.phao = 0; may = null; },
    /** dọn cảnh: ẩn mọi diễn viên, thuyền, xe, phòng */
    xoa() { for (const id in dien) { an(dien[id]); dien[id].xong = null; } if (thuyen) thuyen.g.visible = false; if (xe) xe.g.visible = false; if (phong) phong.g.visible = false; for (const d of den) root.remove(d.g); den = []; hen = []; F.cua = 0; F.dien = F.dienDen = 1; F.denPhong = 0; F.phao = 0; F.khiNo = null; F.noi = null; },
    /** ống kính cho hậu kỳ: lấy nét vào người trong khung, cảnh càng gần phông càng nhoè */
    ongKinh() { let d = 0, n = 0; const q = new V3(); if (may) for (const id of may.vao) { const c = dien[id]; if (!c || !c.root.visible) continue; c.head.getWorldPosition(q); q.applyMatrix4(cam.matrixWorldInverse); if (q.z < -.4) { d = Math.max(d, -q.z); n++; } } if (!n && may) d = cam.position.distanceTo(may.l1); return { net: d + .35, xoa: n ? 1 - sstep(8, 16, d) : d < 5 ? .7 * (1 - sstep(3.5, 5, d)) : 0, xua: F.xua ? 1 : 0 }; },
    phong(on, bui, sang, ao) { if (!phong) phong = dungPhong(root); phong.g.visible = !!on; phong.bui.visible = !!bui; phong.ao.visible = !!ao; phong.theu.visible = ao > 1; F.denPhong = sang == null ? 1 : sang; return PHONG; },
    thuyen(x, z, goc, vt) { if (!thuyen) thuyen = dungThuyen(root); thuyen.g.visible = true; thuyen.g.position.set(x, 0, z); thuyen.g.rotation.y = (goc || 0) * RAD; thuyen.v = vt || 0; },
    xe(x, dich, z) { if (!xe) xe = dungXe(root); xe.g.visible = true; xe.g.position.set(x, 0, z || 13.0); xe.dich = dich; },
    dat(id, x, z, goc, o = {}) { const c = cha(id, o.tren); an(c); c.root.visible = true; c.y0 = o.y != null ? o.y : o.tren === 'thuyen' ? .42 : o.tren === 'phong' ? (o.ngoi ? .35 : 0) : env.nen(x, z); c.root.position.set(x, c.y0, z); c.face = (goc || 0) * RAD; c.huong = c.face; c.root.rotation.set(0, c.face, 0); c.sit = !!o.ngoi; c.nam = o.nam ? 1 : 0; if (c.suitcase) c.suitcase.visible = !o.khongvali; c.act = o.act || null; return c; },
    di(id, x, z, spd) { const c = vai(id); c.spd = spd || 1.7; c.path = []; c.target = new V3(x, c.y0 || 0, z); c.huong = null; return new Promise(r => { if (c.xong) c.xong(); c.xong = () => { c.huong = c.face; r(); }; }); },
    toi(id, x, z) { const c = vai(id); if (c.xong) { const f = c.xong; c.xong = null; f(); } c.target = null; c.path = []; c.root.position.x = x; c.root.position.z = z; },
    quay(id, goc) { const c = vai(id); c.huong = goc * RAD; },
    lam(id, k, s) { const c = vai(id); if (k === 'wave') c.wave = s || 1.6; else if (k === 'joy') c.joy = s || 1.2; else if (k === 'sad') c.sad = s || 2; else if (k === 'bow') { c.bow = 1; hen.push({ t: s || 1.2, f: () => { c.bow = 0; } }); } else if (k === 'ngoi') c.sit = true; else if (k === 'dung') { c.sit = false; c.nam = 0; c.act = null; } else if (k === 'nhay') c.nhay = s || 1; else if (k === 'an') an(c); else c.act = k; },
    /** nét mặt (bảng KIEU trong w-mat.js) và cử chỉ tay (bảng CU trong w-nguoi.js) */
    co(id) { return !!(dien[id] && dien[id].root.visible); },
    mat(id, k, giay) { datMat(vai(id), k, giay); }, cu(id, k) { vai(id).cuchi = k || null; }, nghieng(id, a) { vai(id).nghieng = a || 0; }, cui(id, a) { vai(id).cui = a || 0; },
    /** nhìn theo một người (hoặc điểm): mắt liếc trước, đầu quay theo sau */
    nhin(id, ai) { vai(id).nhinToi = ai || null; },
    /** mở miệng nói trong `giay` giây; ds là khẩu hình theo pinyin (phim.js tính) */
    noi(id, giay, ds) { const c = vai(id); F.noi = id; c.noi = giay; if (ds) datHinh(c, ds, giay); }, imNoi(id) { const c = vai(id); F.noi = null; c.noi = 0; if (c.guong) c.guong.hinh = null; },
    tim(id, n) { const c = vai(id), p = c.root.getWorldPosition(new V3()); hearts(p.x, p.y + 1.7, p.z, n || 5); },
    lapLanh(x, y, z, n) { sparkles(x, y, z, n || 14, .7, .3); },
    giay(x, y, z, n) { confetti(x, y, z, n || 60, 1.4); },
    may(p, l, fov, o = {}) { const p0 = v(p), l0 = v(l), of = o.phong ? PHONG : null; if (of) { p0.add(of); l0.add(of); } const p1 = o.p ? v(o.p) : p0.clone(), l1 = o.l ? v(o.l) : l0.clone(); if (of) { if (o.p) p1.add(of); if (o.l) l1.add(of); } may = { p0, l0, p1, l1, f0: fov || 34, f1: o.fov || fov || 34, d: o.s || 0, t: 0, lac: o.lac == null ? 1 : o.lac, kieu: o.kieu, vao: o.vao || [], ong: null, moi: true, theo: o.theo ? vai(o.theo) : null, tren: o.tren === 'thuyen' ? thuyen : null, phong: !!o.phong }; F.S = o.S || 16; buocMay(0); },
    lia(p, l, s, fov, vao) { if (!may) return; if (vao) may.vao = vao; const k = may.d ? easeIO(may.t / may.d) : 1, of = may.phong ? PHONG : null; may.p0 = may.p0.clone().lerp(may.p1, k); may.l0 = may.l0.clone().lerp(may.l1, k); may.f0 = lerp(may.f0, may.f1, k); may.p1 = v(p); may.l1 = v(l); if (of) { may.p1.add(of); may.l1.add(of); } may.f1 = fov || may.f0; may.d = s || 1; may.t = 0; },
    gio(h) { F.gio = h; }, datMua(k, ngay) { F.muaDen = k; if (ngay) F.mua = k; }, chop() { F.chop = 1; hen.push({ t: .32, f: () => { F.chop = .8; } }); }, rung(k) { F.rung = k || 1; },
    /** điện của cả phố: 0 mất điện, 1 có điện; s giây để sáng dần */
    dien(k, s) { F.dienDen = k; F.dienV = 1 / (s || .12); if (!s && k) F.dien = k; },
    /** đèn cầm tay: chiếc đèn lồng nhỏ trước ngực, hai tay nâng */
    denTay(id, on) { const c = vai(id); if (!c.den) { const g = c.den = new THREE.Group(); g.position.set(0, .17, .315); g.add(cyl(.045, .055, .02, '#8a5a34', 0, -.075, 0, 12)); g.add(cyl(.055, .045, .02, '#8a5a34', 0, .075, 0, 12)); g.add(M(new THREE.CylinderGeometry(.06, .06, .13, 14), new THREE.MeshBasicMaterial({ color: '#ffe9a8' }), 0, 0, 0)); const q = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.glow, color: '#ffd27a', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .95 })); q.scale.setScalar(1.15); q.position.z = .06; g.add(q); c.torso.add(g); } c.den.visible = !!on; c.cuchi = on ? 'cam' : null; },
    chuong(s) { if (phong) phong.rung = s || 2; }, denPhong(on) { F.denPhong = on ? 1 : 0; },
    phaoHoa(s, x, y, z, r) { F.phao = s; F.phaoO = { x, y, z, r: r || 16 }; },
    /** thả đèn trời; bat: đèn thứ mấy (thả từng chiếc theo từng dòng thư) */
    denTroi(ds, x, y, z, bat = 0) { ds.forEach((zh, k) => { const i = bat + k, g = denTroi(zh); g.visible = false; root.add(g); const x0 = x + ((i % 3) - 1) * 2.7 + Math.sin(i * 2.1) * .8, z0 = z + Math.cos(i * 1.7) * 3; g.position.set(x0, y, z0); den.push({ g, x0, y0: y, v: .52 + (i % 4) * .06, ph: i, t: -k * 1.5 }); }); },
    /** vị trí trên màn hình (tỉ lệ 0–1) của đầu diễn viên hoặc một điểm */
    diem(a) { const p = new V3(); if (typeof a === 'string') { const c = dien[a]; if (!c || !c.root.visible) return null; c.head.getWorldPosition(p); p.y += .74; } else { p.set(a[0], a[1], a[2]); if (may && may.phong) p.add(PHONG); if (may && may.tren) p.add(may.tren.g.position); } p.project(cam); return { x: (p.x + 1) / 2, y: (1 - p.y) / 2, thay: p.z < 1 && Math.abs(p.x) < 1.05 && Math.abs(p.y) < 1.05 }; },
    buoc, anhSang, get tenVai() { return Object.keys(VAI); }, _dien: dien
  };
  root.visible = false;
  return P;
}
