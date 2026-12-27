/* =====================================================================
   CẢNH NÓI · trường quay 3D (v2 · 27/12/2026)
   Bảo: "đẹp hơn nữa, móc nối với bản cập nhật game". Cảnh nói dùng cùng dàn nhân vật (w-nguoi.js, w-cast.js), cùng gương mặt
   (w-mat.js) và cùng ống kính (w-hauky.js) với phim "Bức thư phòng 203". Ba phim trường nhỏ dựng riêng, không cần tải cả phố:
     kho   nhà kho buổi sáng của Quản lý Vương: kệ hàng, băng chuyền, xe nâng, ô A-07 đang trống
     duong đường ven vịnh: chiếc xe tải hỏng, người chơi đứng nghe điện thoại
     hien  hiên nhà nghỉ ban đêm: bà, ông Lâm, khách
   Dùng:  const S = moTruong(canvas, { ai: 'abao' });  S.quay('sepGan'); S.dien('sep', { mat: 'gian', cu: 'chong' }); S.noi('sep', hinh, giây)
   S.buoc(dt) + S.ve() để bước tay từng khung (kiểm thử, quay phim). sepVuong(parent) xuất riêng cho phim dùng.
   ===================================================================== */
import * as THREE from 'three';
import { V3, clamp, lerp, easeIO, rng, ZH, UI, rb, cyl, sph, ol, M, planeG, rbox, canvasTex, TX, sprite, stepFx, fxRoot, puff, sparkles, confetti, chibi, pose, bake, REDUCED } from './w-kit.js';
import { nguoi } from './w-nguoi.js';
import { DIENVIEN, tick } from './w-cast.js';
import { datMat, datHinh } from './w-mat.js';
import { taoHauKy } from './w-hauky.js';

const RAD = Math.PI / 180, V = (x, y, z) => new V3(x, y, z);
const NO = { kho: V(0, 0, 0), duong: V(80, 0, 0), hien: V(160, 0, 0) };
const basic = (c, o) => new THREE.MeshBasicMaterial(Object.assign({ color: c }, o));
const sang = (o, x, y, z, s, m, a = .8) => { const q = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: a, color: m || '#ffffff' })); q.position.set(x, y, z); q.scale.setScalar(s); o.add(q); return q; };
/** bảng chữ Hán luôn kèm pinyin và nghĩa */
const bang = (zh, py, vi, w, h, o = {}) => canvasTex(w, h, g => { g.fillStyle = o.nen || '#1E5AA8'; g.fillRect(0, 0, w, h); if (o.vien) { g.strokeStyle = o.vien; g.lineWidth = h * .05; g.strokeRect(h * .05, h * .05, w - h * .1, h - h * .1); } g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = o.chu || '#fff'; g.font = `900 ${h * .46}px ${ZH}`; g.fillText(zh, w / 2, h * .36); g.font = `800 ${h * .17}px ${UI}`; g.fillText(`${py} · ${vi}`, w / 2, h * .78); });

/* ---------- Quản lý Vương 王经理 Wáng jīnglǐ ---------- */
export function sepVuong(parent) {
  const c = nguoi({ skin: '#efc6a0', hair: '#25232b', toc: 're', glasses: true, kinh: '#26222a', ao: 'dongphuc', shirt: '#3d5f96', tie: '#c8102e', pants: '#27324a', shoes: '#2b2430', gia: .28, day: 1.45, mi: .2, coMat: .88, mong: ['#24130c', '#6e4526'], cao: 1.02, dau: { rx: .322, ham: .06, ma: .034, duoi: .322, cam: .034 } }, parent);
  /* mũ bảo hộ trắng úp sát đầu, chữ 王 trên trán */
  const mu = new THREE.Group(); mu.position.set(0, .434, -.010); mu.rotation.x = -.13; mu.scale.set(1.0, 1.04, 1.0); c.head.add(mu); c.mu = mu;
  const vom = ol(M(new THREE.SphereGeometry(.388, 36, 16, 0, 6.2832, 0, Math.PI / 2), '#fbfbfd', 0, 0, 0), .014); vom.scale.set(1, .93, 1.06); mu.add(vom);
  const ganh = M(new THREE.TorusGeometry(.392, .017, 8, 44), '#ffffff', 0, .002, 0); ganh.rotation.x = Math.PI / 2; ganh.scale.y = 1.06; mu.add(ganh);
  const vanh = ol(M(new THREE.CylinderGeometry(.300, .315, .020, 32, 1, false, -1.15, 2.3), '#ffffff', 0, .000, .185), .007); mu.add(vanh);
  for (const x of [-.10, 0, .10]) { const g = M(new THREE.TorusGeometry(.366, .014, 6, 24, 2.3), '#eceff5', x, .006, 0); g.rotation.set(0, Math.PI / 2, 0); g.rotateZ(.42); g.scale.set(1.075, .95, 1); mu.add(g); }
  const dau = new THREE.Mesh(new THREE.CircleGeometry(.070, 30), new THREE.MeshToonMaterial({ map: canvasTex(128, 128, g => { g.fillStyle = '#1E5AA8'; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); g.lineWidth = 7; g.strokeStyle = '#fff'; g.beginPath(); g.arc(64, 64, 55, 0, 7); g.stroke(); g.fillStyle = '#fff'; g.font = `900 70px ${ZH}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('王', 64, 68); }), transparent: true })); dau.position.set(0, .176, .398); dau.rotation.x = -.46; mu.add(dau);
  /* ria mép hai cánh, nằm giữa mũi và miệng */
  const ria = new THREE.Group(); ria.position.set(0, .156, .323); c.head.add(ria); for (const s of [-1, 1]) { const r = M(new THREE.CapsuleGeometry(.0125, .052, 4, 8), '#25232b', s * .035, 0, -.004); r.rotation.set(.1, 0, s * (Math.PI / 2 - .26)); r.scale.z = .7; ria.add(r); }
  /* sọc phản quang trên áo, thẻ tên */
  for (const s of [-1, 1]) { const d = rb(.022, .30, .010, '#FFD91F', s * .098, .185, .108, .004); d.rotation.set(-.02, s * .52, s * .05); c.torso.add(d); }
  const the = new THREE.Mesh(planeG(.074, .054), new THREE.MeshToonMaterial({ map: canvasTex(96, 70, g => { g.fillStyle = '#fff'; g.fillRect(0, 0, 96, 70); g.fillStyle = '#1E5AA8'; g.fillRect(0, 0, 96, 20); g.fillStyle = '#2b2233'; g.font = `900 30px ${ZH}`; g.textAlign = 'center'; g.fillText('王经理', 48, 55); }) })); the.position.set(-.060, .235, .128); the.rotation.set(-.05, -.34, 0); c.torso.add(the);
  /* tai nghe có mic: gọi điện mà hai tay vẫn rảnh */
  const tn = new THREE.Group(); c.head.add(tn); const op = cyl(.060, .066, .040, '#2b2d3a', .345, .235, .02, 20); op.rotation.z = Math.PI / 2; tn.add(op); const cg = cyl(.034, .034, .012, '#FFD91F', .370, .235, .02, 16); cg.rotation.z = Math.PI / 2; tn.add(cg);
  const can = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(.352, .205, .05), V(.335, .125, .17), V(.250, .062, .285), V(.165, .058, .345)]), 18, .0085, 7), new THREE.MeshToonMaterial({ color: '#2b2d3a' })); tn.add(can); const mic = sph(.024, '#2b2d3a', .160, .060, .350, 12); mic.scale.set(1.25, .9, .9); tn.add(mic);
  /* kính và mũ không in vệt bóng lên mặt: đầu đổ bóng bằng một khối tròn nằm gọn bên trong */
  c.head.traverse(m => { m.castShadow = false; }); bongDau(c); c.kind = 'sep'; return c;
}

function bongDau(c) { const b = new THREE.Mesh(new THREE.SphereGeometry(.30, 16, 10), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); b.position.set(0, .28, -.02); b.castShadow = true; c.head.add(b); }

/* ---------- người chơi: Ā Bǎo, hoặc chị tổ trưởng kho ---------- */
export function toTruong(parent) { return nguoi({ nu: true, skin: '#f7d6b8', hair: '#2a1f26', toc: 'duoi', ao: 'dongphuc', shirt: '#2a9d8f', tie: '#FFD91F', pants: '#2f3a56', shoes: '#ffffff', mong: ['#2f160c', '#b06a34'], son: .6, mauSon: '#dd5468', mi: .9, cao: .98 }, parent); }

/* ---------- đảo đá vịnh Hạ Long (cùng cách nặn với world.js) ---------- */
function daoGeo(seed) {
  const r = rng(seed), g = new THREE.CylinderGeometry(.60, 1, 2, 22, 12); g.translate(0, 1, 0); const p = g.attributes.position, n = p.count, col = new Float32Array(n * 3), v = new V3(), b = Array.from({ length: 7 }, () => r() * 6.283), c = new THREE.Color(), C = k => new THREE.Color(k), top = C('#4f9e5f'), co = C('#7dbb6e'), da = C('#cdd0b8'), chan = C('#93a08f');
  for (let i = 0; i < n; i++) { v.fromBufferAttribute(p, i); const a = Math.atan2(v.z, v.x), y = v.y, R = Math.hypot(v.x, v.z), k = 1 + .19 * Math.sin(a * 3 + b[0]) + .12 * Math.sin(a * 5 + b[1]) + .05 * Math.sin(a * 11 + b[5] + y * 2) + .10 * Math.sin(y * 3.1 + b[2]) - .10 * Math.sin(y * 1.6 + .5); v.x *= k; v.z *= k; if (y > 1.99) v.y += R < .01 ? .52 : .12 + .14 * Math.sin(a * 2 + b[3]); p.setXYZ(i, v.x, v.y, v.z);
    const t = v.y / 2.4 + .07 * Math.sin(a * 7 + b[6]); if (t > .68) c.copy(top).lerp(co, Math.sin(a * 4 + b[4]) * .5 + .5); else if (t > .52) c.copy(da).lerp(co, (t - .52) / .16); else if (t > .1) c.copy(da).lerp(chan, .25 + .25 * Math.sin(y * 6 + a * 3)); else c.copy(chan); col.set([c.r, c.g, c.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
}

/* ---------- phim trường 1: nhà kho ---------- */
const THUNG = ['#d9a566', '#cf9654', '#e2b47a', '#c58a4b', '#dcae74'];
function thung(w, h, d, mau, x, y, z) { const g = new THREE.Group(); g.position.set(x, y + h / 2, z); g.add(rb(w, h, d, mau, 0, 0, 0, .018)); g.add(rb(w * .16, h + .004, d + .006, '#f0d6a6', 0, 0, 0, .004)); g.add(rb(w * .30, h * .24, .006, '#fffaf0', w * .27, -h * .12, d / 2 + .003, .002)); return g; }
function dungKho(root) {
  const g = new THREE.Group(); g.position.copy(NO.kho); root.add(g); const t = new THREE.Group(), R = rng(730);
  const san = canvasTex(512, 512, c => { c.fillStyle = '#b9c0c8'; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(${R() > .5 ? '255,255,255' : '70,80,95'},${.03 + R() * .05})`; c.fillRect(R() * 512, R() * 512, 3 + R() * 26, 2 + R() * 6); } c.strokeStyle = 'rgba(80,92,110,.35)'; c.lineWidth = 3; for (const k of [0, 256]) { c.strokeRect(k, -5, 256, 530); c.strokeRect(-5, k, 530, 256); } }, [4, 4]);
  const nen = new THREE.Mesh(planeG(17, 19), new THREE.MeshToonMaterial({ map: san })); nen.rotation.x = -Math.PI / 2; nen.position.z = -1.5; nen.receiveShadow = true; g.add(nen);
  /* tường tôn hai tông, kèo thép */
  for (const [w, x, z, r] of [[17, 0, -9, 0], [18, -7.4, -1, Math.PI / 2], [18, 7.4, -1, -Math.PI / 2]]) { const q = new THREE.Group(); q.position.set(x, 0, z); q.rotation.y = r; q.add(rb(w, 5.2, .12, '#dfe6ee', 0, 3.8, 0, .01)); q.add(rb(w, 1.25, .16, '#4f77b3', 0, .62, 0, .01)); q.add(rb(w, .07, .2, '#FFD91F', 0, 1.27, 0, .01)); for (let i = 0; i < w / 1.1; i++) q.add(rb(.05, 5, .05, '#c9d3de', -w / 2 + .5 + i * 1.1, 3.8, .08, .01)); t.add(q); }
  for (const z of [-7, -4, -1]) { t.add(rb(15, .16, .2, '#8796ab', 0, 5.1, z, .02)); for (let i = -6; i < 7; i++) { const x = rb(.06, 1.05, .06, '#9aa8bb', i * 1.05, 5.55, z, .01); x.rotation.z = i % 2 ? .75 : -.75; t.add(x); } }
  /* cửa cuốn mở nửa, nắng sớm rọi vào */
  const troi = canvasTex(256, 256, c => { const q = c.createLinearGradient(0, 0, 0, 256); q.addColorStop(0, '#ffe9bd'); q.addColorStop(.55, '#fff7e2'); q.addColorStop(1, '#ffd79a'); c.fillStyle = q; c.fillRect(0, 0, 256, 256); c.fillStyle = 'rgba(120,160,190,.55)'; for (const [x, w, h] of [[40, 46, 80], [120, 34, 52], [200, 58, 96]]) { c.beginPath(); c.moveTo(x - w, 190); c.quadraticCurveTo(x - w * .7, 190 - h, x, 190 - h); c.quadraticCurveTo(x + w * .8, 190 - h, x + w, 190); c.fill(); } c.fillStyle = 'rgba(160,205,220,.8)'; c.fillRect(0, 188, 256, 68); });
  const ngoai = new THREE.Mesh(planeG(3.7, 3.1), basic('#ffffff', { map: troi })); ngoai.material.color.setScalar(1.22); ngoai.position.set(-2.35, 1.55, -8.9); g.add(ngoai);
  for (const s of [-1, 1]) t.add(rb(.24, 3.4, .3, '#6a7a92', -2.35 + s * 1.95, 1.7, -8.85, .03)); t.add(rb(4.2, .62, .5, '#8a99af', -2.35, 3.38, -8.8, .1)); for (let i = 0; i < 3; i++) t.add(rb(3.7, .05, .06, '#71829b', -2.35, 3.0 - i * .12, -8.76, .01));
  const loa = sang(g, -2.35, 1.9, -8.3, 6.8, '#ffe3a8', .55), vet = new THREE.Mesh(planeG(3.4, 6.4), basic('#fff0c4', { transparent: true, opacity: .26, depthWrite: false, map: canvasTex(64, 128, c => { const q = c.createLinearGradient(0, 0, 0, 128); q.addColorStop(0, '#fff'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(0, 0, 64, 128); }) })); vet.rotation.set(-Math.PI / 2, 0, .12); vet.position.set(-1.9, .012, -5.7); g.add(vet);
  /* kệ hàng hai bên: khung xanh, dầm cam, đầy thùng */
  const ke = (x, z, dai, ho) => { for (const zz of [-dai / 2, dai / 2]) for (const xx of [-.45, .45]) t.add(rb(.09, 4.1, .09, '#1E5AA8', x + xx, 2.05, z + zz, .01)); for (const y of [.16, 1.42, 2.68, 3.94]) { for (const xx of [-.45, .45]) t.add(rb(.07, .13, dai, '#ff8a3a', x + xx, y, z, .01)); t.add(rb(.9, .04, dai - .1, '#c9b48c', x, y + .07, z, .01)); if (y > 3) continue; let p = -dai / 2 + .12; while (p < dai / 2 - .35) { const w = .42 + R() * .3, h = .34 + R() * .3; if (p + w > dai / 2 - .05) break; if (R() > ho) { t.add(thung(.72, h, w, THUNG[R() * 5 | 0], x, y + .1, p + w / 2)); if (R() > .45 && h < .52) t.add(thung(.6, .3, w * .85, THUNG[R() * 5 | 0], x, y + .1 + h, p + w / 2)); } p += w + .06; } } };
  ke(-4.9, -4.2, 3.6, .08); ke(-4.9, -.2, 3.6, .12); ke(4.9, -5.6, 3.6, .1); ke(4.9, -1.6, 3.6, .08);
  /* băng chuyền chạy ngang phía sau */
  t.add(rb(5.0, .14, .62, '#39465c', 3.0, .80, -3.9, .03)); t.add(rb(5.0, .05, .52, '#23293a', 3.0, .885, -3.9, .01)); for (const x of [.8, 2.4, 4.0, 5.2]) for (const z of [-4.12, -3.68]) t.add(rb(.09, .78, .09, '#FFD91F', x, .39, z, .01));
  /* ô A-07 đang trống: thứ sếp đang chờ */
  for (const [w, d, x, z] of [[1.72, .07, 1.35, -.55], [1.72, .07, 1.35, -2.0], [.07, 1.45, .52, -1.28], [.07, 1.45, 2.18, -1.28]]) t.add(rb(w, .012, d, '#FFD91F', x, .008, z, .002));
  t.add(rb(.05, 1.15, .05, '#6a7a92', 2.22, .58, -2.0, .01)); const bienA = new THREE.Mesh(planeG(.52, .30), basic('#fff', { map: canvasTex(256, 148, c => { c.fillStyle = '#FFD91F'; c.fillRect(0, 0, 256, 148); c.fillStyle = '#1D1640'; c.font = `900 84px ${UI}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('A-07', 128, 78); }) })); bienA.position.set(2.22, 1.25, -1.97); g.add(bienA);
  const pl = rb(1.35, .10, 1.1, '#b98a55', 1.35, .06, -1.28, .02); t.add(pl);
  /* đồng hồ 7:30, khẩu hiệu, bảng xuất hàng */
  const dh = new THREE.Mesh(new THREE.CircleGeometry(.52, 40), basic('#fff', { map: canvasTex(256, 256, c => { c.fillStyle = '#1D1640'; c.beginPath(); c.arc(128, 128, 126, 0, 7); c.fill(); c.fillStyle = '#fffdf5'; c.beginPath(); c.arc(128, 128, 108, 0, 7); c.fill(); c.strokeStyle = '#1D1640'; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; c.lineWidth = i % 3 ? 5 : 10; c.beginPath(); c.moveTo(128 + Math.cos(a) * 98, 128 + Math.sin(a) * 98); c.lineTo(128 + Math.cos(a) * 82, 128 + Math.sin(a) * 82); c.stroke(); } }) })); dh.position.set(.95, 3.55, -8.86); g.add(dh);
  const kim = (w, l, m) => { const p = new THREE.Group(); p.position.set(.95, 3.55, -8.82); const k = new THREE.Mesh(planeG(w, l), basic(m)); k.position.y = l / 2 - .04; p.add(k); g.add(p); return p; }, kGio = kim(.05, .27, '#1D1640'), kPhut = kim(.035, .38, '#1D1640'), kGiay = kim(.016, .40, '#e2343a');
  const kh = new THREE.Mesh(planeG(3.5, .74), new THREE.MeshToonMaterial({ map: bang('安全第一', 'ānquán dì yī', 'an toàn là trên hết', 700, 148, { nen: '#c8102e' }) })); kh.position.set(3.35, 3.55, -8.87); g.add(kh);
  const bx = new THREE.Mesh(planeG(1.55, .95), new THREE.MeshToonMaterial({ map: canvasTex(400, 245, c => { c.fillStyle = '#fdfdfb'; c.fillRect(0, 0, 400, 245); c.fillStyle = '#1E5AA8'; c.textAlign = 'center'; c.font = `900 46px ${ZH}`; c.fillText('今日出货', 200, 56); c.font = `800 21px ${UI}`; c.fillText('jīnrì chūhuò · hàng xuất hôm nay', 200, 86); c.textAlign = 'left'; [['A-05', '#178a4c', '✓'], ['A-06', '#178a4c', '✓'], ['A-07', '#e2343a', '?']].forEach(([a, m, d], i) => { c.fillStyle = '#2b2233'; c.font = `800 30px ${UI}`; c.fillText(a, 96, 130 + i * 42); c.fillStyle = m; c.fillText(d, 270, 130 + i * 42); }); }) })); bx.position.set(1.5, 1.95, -8.86); g.add(bx); t.add(rb(1.7, 1.1, .05, '#8a99af', 1.5, 1.95, -8.93, .02));
  /* đèn trần */
  for (const [x, z] of [[-1.6, -2.6], [2.2, -2.6], [-1.6, -6], [2.4, -6]]) { t.add(cyl(.015, .015, .8, '#5b6880', x, 4.75, z, 6)); t.add(cyl(.10, .34, .2, '#41506b', x, 4.3, z, 18)); const b = new THREE.Mesh(new THREE.CircleGeometry(.3, 24), basic('#fff3cf')); b.material.color.setScalar(1.35); b.rotation.x = Math.PI / 2; b.position.set(x, 4.195, z); g.add(b); sang(g, x, 4.15, z, 1.7, '#ffeab8', .5); }
  t.add(thung(.62, .46, .5, THUNG[0], -1.95, 0, -2.4)); t.add(thung(.5, .38, .44, THUNG[2], -1.92, .46, -2.42)); t.add(thung(.56, .5, .5, THUNG[3], -2.62, 0, -2.6));
  bake(t, g, { vc: true });
  /* đồ chuyển động: thùng trên băng chuyền, xe nâng, hàng về ô A-07 */
  const bc = []; for (let i = 0; i < 4; i++) { const b = thung(.42, .32, .36, THUNG[i], 0, .91, -3.9); g.add(b); bc.push(b); }
  const xe = new THREE.Group(); xe.position.set(-6, 0, -5.6); g.add(xe);
  { const x = new THREE.Group(); x.add(rb(1.15, .52, .8, '#FFC21F', -.15, .52, 0, .1)); x.add(rb(.5, .46, .78, '#e0a400', -.55, .82, 0, .1)); for (const a of [-.42, .28]) for (const b of [-.34, .34]) x.add(rb(.05, 1.15, .05, '#2b2d3a', a, 1.35, b, .01)); x.add(rb(.95, .06, .82, '#2b2d3a', -.07, 1.94, 0, .02)); for (const b of [-.2, .2]) x.add(rb(.07, 1.7, .08, '#4a5268', .52, .95, b, .01)); for (const b of [-.17, .17]) x.add(rb(.75, .05, .1, '#4a5268', .92, .28, b, .01)); bake(x, xe, { vc: true }); xe.banh = []; for (const a of [-.52, .34]) for (const b of [-.4, .4]) { const w = cyl(.2, .2, .13, '#23232c', a, .2, b, 14); w.rotation.x = Math.PI / 2; xe.add(w); } const hang = thung(.66, .5, .62, THUNG[1], .95, .31, 0); xe.add(hang); xe.hang = hang; const l = chibi({ skin: '#e9be96', hair: '#1c1a20', helm: '#FFD91F', shirt: '#3a6ea5', pants: '#2b2d42' }, xe, true); l.root.position.set(-.18, .42, 0); l.root.rotation.y = Math.PI / 2; l.root.scale.setScalar(.8); xe.lai = l; }
  const ve = []; for (const [x, y, z, w, h, d] of [[1.02, .11, -1.5, .6, .44, .5], [1.68, .11, -1.5, .6, .44, .5], [1.02, .11, -.98, .6, .44, .46], [1.68, .11, -.98, .6, .44, .46], [1.02, .55, -1.45, .58, .42, .5], [1.68, .55, -1.45, .58, .42, .5], [1.35, .55, -.98, .6, .42, .46], [1.35, .97, -1.35, .58, .42, .5]]) { const b = thung(w, h, d, THUNG[ve.length % 5], x, y, z); b.visible = false; b.y0 = b.position.y; g.add(b); ve.push(b); }
  let T = 0, ht = -1; const P = { g, loa, hangVe(k) { ht = k ? 0 : -1; ve.forEach(b => { b.visible = false; }); }, buoc(dt) {
    T += dt; const gi = 7 * 3600 + 30 * 60 + T; kGiay.rotation.z = -(gi % 60 | 0) / 60 * 6.2832; kPhut.rotation.z = -(gi % 3600) / 3600 * 6.2832; kGio.rotation.z = -(gi % 43200) / 43200 * 6.2832;
    bc.forEach((b, i) => { b.position.x = 5.3 - ((T * .42 + i * 1.18) % 4.72); }); loa.material.opacity = .5 + .06 * Math.sin(T * .7);
    const k = T % 15; if (k < 6) { xe.position.x = -5.4 + k * 1.5; xe.rotation.y = 0; } else if (k < 7) xe.rotation.y = (k - 6) * Math.PI; else if (k < 13) { xe.position.x = 3.6 - (k - 7) * 1.5; xe.rotation.y = Math.PI; } else if (k < 14) xe.rotation.y = Math.PI * (k - 12); xe.hang.visible = k < 6.5; xe.lai.idle += dt;
    if (ht >= 0) { ht += dt; ve.forEach((b, i) => { const q = clamp((ht - i * .13) / .34, 0, 1); b.visible = q > 0; b.position.y = b.y0 + (1 - q * q) * 1.5; if (q >= 1 && !b.xong) { b.xong = 1; puff(g.position.x + b.position.x, b.y0 - .1, b.position.z + .3, .5); } if (q < 1) b.xong = 0; }); }
  } }; P.anh = { nen: '#cfd9e4', xa: '#dfe7ee', mu: [14, 34], h1: '#fff6e6', h2: '#8f9dbb', hs: 1.35, d: '#fff0d2', ds: 1.9, dv: V(2.6, 4.4, 4.2), f: '#ffd79a', fs: 1.15, fv: V(-3.2, 2.4, -4.5) }; return P;
}

/* ---------- phim trường 2: đường ven vịnh, xe tải hỏng ---------- */
function dungDuong(root) {
  const g = new THREE.Group(); g.position.copy(NO.duong); root.add(g); const t = new THREE.Group();
  const vom = new THREE.Mesh(new THREE.SphereGeometry(46, 28, 14, 0, 6.2832, 0, 1.75), basic('#fff', { side: THREE.BackSide, fog: false, map: canvasTex(8, 256, c => { const q = c.createLinearGradient(0, 0, 0, 256); q.addColorStop(0, '#5fa9e6'); q.addColorStop(.55, '#a9d8f2'); q.addColorStop(.80, '#ffe6c0'); q.addColorStop(.92, '#ffd1a0'); q.addColorStop(1, '#ffc48c'); c.fillStyle = q; c.fillRect(0, 0, 8, 256); }) })); vom.position.y = -3; g.add(vom);
  const bien = new THREE.Mesh(planeG(110, 60), basic('#fff', { map: canvasTex(64, 256, c => { const q = c.createLinearGradient(0, 0, 0, 256); q.addColorStop(0, '#ffd9ae'); q.addColorStop(.12, '#9bdbe6'); q.addColorStop(.6, '#46b3cd'); q.addColorStop(1, '#2f9cbd'); c.fillStyle = q; c.fillRect(0, 0, 64, 256); }) })); bien.rotation.x = -Math.PI / 2; bien.position.set(0, -.75, -36); g.add(bien);
  /* đảo đá vôi: khối đá dựng đứng, đầu tròn phủ cây */
  const DG = [11, 23, 37, 51].map(daoGeo), dao = (x, z, h, r, k) => { const d = new THREE.Mesh(DG[Math.abs(Math.round(x * 3)) % 4], new THREE.MeshToonMaterial({ vertexColors: true, color: ['#ffffff', '#e6eef2', '#d4e4ee'][k], fog: true })); d.position.set(x, -.8, z); d.scale.set(r, h / 2, r * .85); d.rotation.y = x * 1.7; g.add(d); };
  for (const [x, z, h, r, k] of [[-15, -28, 6, 2.6, 1], [-9.5, -34, 9, 3, 2], [-3.5, -30, 4, 2, 1], [3, -37, 8.5, 3.2, 2], [9, -29, 5.4, 2.5, 1], [15, -34, 8, 3.3, 2], [21, -30, 5, 2.6, 1], [-22, -33, 8, 3, 2], [-1, -19, 1.7, 1.1, 0], [10.5, -20, 2.5, 1.3, 0]]) dao(x, z, h, r, k);
  const nang = sang(g, 7, 2.2, -31, 17, '#ffdf9e', .9); nang.material.fog = false;
  /* mặt nước lấp lánh */
  const lap = new THREE.InstancedMesh(planeG(.9, .045), basic('#fff6da', { transparent: true, opacity: .75, depthWrite: false }), 60), R = rng(12), ma = new THREE.Matrix4(), dsL = []; for (let i = 0; i < 60; i++) dsL.push([7 + (R() - .5) * 14 * (.4 + R()), -10 - R() * 18, R() * 6.28, .5 + R()]); lap.frustumCulled = false; g.add(lap);
  /* đường, vỉa hè, lan can */
  const nhua = new THREE.Mesh(planeG(70, 7), new THREE.MeshToonMaterial({ color: '#6d7382' })); nhua.rotation.x = -Math.PI / 2; nhua.position.set(0, 0, -.6); nhua.receiveShadow = true; g.add(nhua);
  for (let i = -10; i < 11; i++) t.add(rb(1.5, .012, .12, '#fff6dc', i * 3 + 1.5, .008, 1.55, .002)); t.add(rb(70, .16, 1.5, '#d9d2c4', 0, .02, -4.6, .02)); t.add(rb(70, .2, .16, '#f0ebe0', 0, .03, -3.86, .02)); t.add(rb(70, .1, 9, '#7fb76f', 0, -.06, 7.4, .02));
  for (let i = -16; i < 17; i++) { t.add(rb(.12, .78, .12, '#ffffff', i * 1.6, .5, -5.2, .03)); } for (const y of [.52, .82]) t.add(rb(52, .07, .07, '#ffffff', 0, y, -5.2, .02));
  for (const x of [-7.5, 6.6]) { t.add(cyl(.07, .1, 3.6, '#8a6a4a', x, 1.8, -4.6, 8)); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28, l = rb(1.5, .05, .26, i % 2 ? '#3f9a5c' : '#57b06f', x + Math.cos(a) * .62, 3.55, -4.6 + Math.sin(a) * .62, .02); l.rotation.set(0, -a, -.42); t.add(l); } }
  /* xe tải nhỏ chở thùng A-07, nắp máy mở */
  const xe = new THREE.Group(); xe.position.set(1.25, 0, -1.9); xe.rotation.y = -.30; g.add(xe); const x = new THREE.Group();
  x.add(rb(3.5, .20, 1.55, '#39465c', .25, .52, 0, .04)); x.add(ol(rb(2.35, 1.6, 1.7, '#f7f4ea', .95, 1.45, 0, .06), .012)); x.add(rb(2.37, .30, 1.72, '#1E5AA8', .95, 1.02, 0, .03)); x.add(rb(2.37, .07, 1.73, '#FFD91F', .95, 1.24, 0, .01));
  x.add(ol(rb(1.10, 1.02, 1.6, '#e8483f', -.92, 1.13, 0, .16), .012)); x.add(rb(.86, .16, 1.5, '#d03a33', -.88, 1.68, 0, .07)); x.add(rb(.46, .56, 1.56, '#e8483f', -1.62, .84, 0, .10)); x.add(rb(.40, .06, 1.36, '#20232e', -1.62, 1.12, 0, .02));
  x.add(rb(.05, .48, 1.30, '#bfe6f5', -1.46, 1.38, 0, .02)); for (const s of [-1, 1]) { x.add(rb(.56, .44, .03, '#bfe6f5', -.95, 1.38, s * .80, .02)); x.add(rb(.12, .035, .04, '#f4f4f4', -.64, 1.06, s * .82, .01)); x.add(rb(.06, .20, .28, '#fff3c0', -1.86, .84, s * .56, .03)); x.add(rb(.05, .26, .13, '#2b2d3a', -1.42, 1.48, s * .94, .02)); } x.add(rb(.12, .22, 1.66, '#f2f2f2', -1.86, .54, 0, .04)); x.add(rb(.03, .18, .55, '#2b2d3a', -1.865, .82, 0, .01));
  bake(x, xe, { vc: true }); const bien2 = new THREE.Mesh(planeG(1.75, .58), new THREE.MeshToonMaterial({ map: bang('阿宝运输', 'Ā Bǎo yùnshū', 'chở hàng', 440, 146, { nen: '#f7f4ea', chu: '#c8102e' }) })); bien2.position.set(.95, 1.72, .861); xe.add(bien2);
  const banh = []; for (const a of [-1.28, 1.35]) for (const b of [-.72, .72]) { const w = new THREE.Group(); w.position.set(a, .37, b); const l = cyl(.37, .37, .24, '#23232c', 0, 0, 0, 20); l.rotation.x = Math.PI / 2; w.add(l); const m = cyl(.17, .17, .26, '#d7dbe4', 0, 0, 0, 10); m.rotation.x = Math.PI / 2; w.add(m); xe.add(w); banh.push(w); }
  const nap = new THREE.Group(); nap.position.set(-1.40, 1.13, 0); xe.add(nap); nap.add(ol(rb(.48, .05, 1.44, '#e8483f', -.24, 0, 0, .02), .008));
  /* tam giác cảnh báo, hộp đồ nghề */
  const tg = new THREE.Group(); tg.position.set(-1.65, 0, -.2); tg.rotation.y = .3; for (let i = 0; i < 3; i++) { const a = i * 2.0944 + Math.PI / 2, k = rb(.56, .07, .03, '#ff4a3a', Math.cos(a) * -.16, .19 - Math.sin(a) * .16, 0, .02); k.rotation.z = a + Math.PI / 2; tg.add(k); } g.add(tg);
  t.add(rb(.42, .2, .24, '#e2343a', -.75, .1, -.75, .03)); t.add(rb(.2, .035, .04, '#2b2d3a', -.75, .235, -.75, .01));
  bake(t, g, { vc: true });
  let T = 0, khoi = 1, chay = 0, kt = 0; const hai = []; for (let i = 0; i < 4; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.gull, transparent: true, depthWrite: false, opacity: .85 })); s.scale.setScalar(.7); g.add(s); hai.push([s, i * 1.7, 5 + i]); }
  const P = { g, xe, xong(k) { khoi = k ? 0 : 1; }, chay(k) { chay = k ? .001 : 0; if (!k) xe.position.set(1.25, 0, -1.9); }, buoc(dt) {
    T += dt; dsL.forEach(([a, b, c, s], i) => { const k = Math.max(.02, Math.sin(T * 1.6 * s + c)); ma.makeScale(k * (1.4 + -b * .05), 1, 1); ma.setPosition(a + Math.sin(T * .3 + c) * .3, -.70, b); lap.setMatrixAt(i, ma); }); lap.instanceMatrix.needsUpdate = true;
    hai.forEach(([s, a, r], i) => { const q = T * .16 + a; s.position.set(Math.cos(q) * r - 1, 5.2 + i * .5 + Math.sin(T * .8 + a) * .2, -15 + Math.sin(q) * 4); s.scale.y = .7 * (.7 + .3 * Math.sin(T * 7 + a)); });
    nap.rotation.z = lerp(nap.rotation.z, khoi ? -1.05 : 0, 1 - Math.exp(-dt * 5)); if (khoi && !REDUCED && (kt -= dt) < 0) { kt = .16; const p = V(-1.62, 1.25, (Math.random() - .5) * .5); xe.localToWorld(p); sprite(TX.puff, p.x, p.y, p.z, .22, 1.7, V(-.10 + Math.random() * .1, .62, .02), { grow: 3.4, color: '#dfe3ea' }); }
    if (chay) { chay += dt; const v = Math.min(4.6, chay * 3); xe.position.x -= Math.cos(xe.rotation.y) * v * dt; xe.position.z += Math.sin(xe.rotation.y) * v * dt * .9; xe.rotation.y = lerp(xe.rotation.y, 0, dt * 1.2); banh.forEach(b => { b.rotation.z += v * dt / .37; }); } else xe.position.y = khoi ? 0 : Math.abs(Math.sin(T * 26)) * .006;
  } }; P.anh = { nen: '#bfe3f2', xa: '#dbe9ea', mu: [24, 74], h1: '#fff3dc', h2: '#9fb3c4', hs: 1.45, d: '#ffeac4', ds: 1.95, dv: V(2.2, 3.8, 4.6), f: '#ffcf96', fs: 1.2, fv: V(3.4, 2.4, -5) }; return P;
}

/* ---------- phim trường 3: hiên nhà nghỉ ban đêm ---------- */
function dungHien(root) {
  const g = new THREE.Group(); g.position.copy(NO.hien); root.add(g); const t = new THREE.Group(), R = rng(203);
  const vom = new THREE.Mesh(new THREE.SphereGeometry(40, 24, 12, 0, 6.2832, 0, 1.8), basic('#fff', { side: THREE.BackSide, fog: false, map: canvasTex(256, 256, c => { const q = c.createLinearGradient(0, 0, 0, 256); q.addColorStop(0, '#0b1230'); q.addColorStop(.6, '#22356f'); q.addColorStop(1, '#5c6aa6'); c.fillStyle = q; c.fillRect(0, 0, 256, 256); c.fillStyle = '#fff6d0'; for (let i = 0; i < 130; i++) { c.globalAlpha = .3 + R() * .7; c.fillRect(R() * 256, R() * 190, 1, 1); } c.globalAlpha = 1; }) })); vom.position.y = -2; g.add(vom);
  const san = new THREE.Mesh(planeG(16, 12), new THREE.MeshToonMaterial({ map: canvasTex(128, 128, c => { c.fillStyle = '#c46a45'; c.fillRect(0, 0, 128, 128); c.strokeStyle = 'rgba(70,30,20,.45)'; c.lineWidth = 3; c.strokeRect(0, 0, 64, 64); c.strokeRect(64, 64, 64, 64); c.strokeRect(0, 64, 64, 64); c.strokeRect(64, 0, 64, 64); }, [12, 9]) })); san.rotation.x = -Math.PI / 2; san.position.z = .5; san.receiveShadow = true; g.add(san);
  /* mặt nhà: tường vàng, cửa gỗ mở, đèn trong nhà hắt ra */
  t.add(rb(3.6, 4.4, .16, '#f1c668', -3.35, 2.2, -2.6, .02)); t.add(rb(3.6, 4.4, .16, '#f1c668', 3.35, 2.2, -2.6, .02)); t.add(rb(3.2, 1.4, .16, '#f1c668', 0, 3.7, -2.6, .02)); t.add(rb(10.3, .75, .2, '#3f8f86', 0, .37, -2.55, .02));
  for (const s of [-1, 1]) { t.add(rb(.16, 3.05, .26, '#7a4526', s * 1.55, 1.52, -2.56, .02)); const c = new THREE.Group(); c.position.set(s * 1.5, 0, -2.45); c.rotation.y = s * -1.12; c.add(rb(.72, 2.9, .07, '#3f8f86', s * .36, 1.46, 0, .02)); for (let i = 0; i < 9; i++) c.add(rb(.56, .05, .09, '#57a89e', s * .36, .5 + i * .24, 0, .01)); t.add(c); } t.add(rb(3.3, .16, .3, '#7a4526', 0, 3.06, -2.56, .02));
  const trong = new THREE.Mesh(planeG(3.1, 3.05), basic('#fff', { map: canvasTex(256, 256, c => { const q = c.createRadialGradient(128, 90, 10, 128, 128, 200); q.addColorStop(0, '#ffd994'); q.addColorStop(.5, '#e8a452'); q.addColorStop(1, '#9c5a2a'); c.fillStyle = q; c.fillRect(0, 0, 256, 256); c.fillStyle = 'rgba(110,56,28,.55)'; c.fillRect(0, 196, 256, 60); c.fillRect(30, 130, 84, 70); c.fillRect(176, 60, 50, 66); c.fillStyle = '#ffe9a8'; c.fillRect(182, 66, 38, 54); }) })); trong.position.set(0, 1.52, -2.72); g.add(trong); const hat = sang(g, 0, 1.9, -2.3, 4.6, '#ffb45a', .34);
  const bien = new THREE.Mesh(planeG(2.7, .70), new THREE.MeshToonMaterial({ map: bang('阿宝客栈', 'Ā Bǎo kèzhàn', 'nhà nghỉ Ā Bǎo', 620, 160, { nen: '#7a2a20', vien: '#FFD91F', chu: '#FFD91F' }) })); bien.position.set(0, 3.62, -2.49); g.add(bien);
  t.add(rb(10.6, .14, 1.9, '#8a3a24', 0, 4.35, -1.75, .03)); for (let i = 0; i < 24; i++) t.add(cyl(.07, .07, 1.9, i % 2 ? '#a24a30' : '#93402a', -5.1 + i * .445, 4.43, -1.75, 8).rotateX(Math.PI / 2)); for (const x of [-4.9, 4.9]) t.add(cyl(.11, .13, 4.3, '#7a4526', x, 2.15, -1.0, 10));
  /* ghế băng, chậu cây, xe đạp gọn góc */
  t.add(ol(rb(1.9, .10, .52, '#a8754a', -2.55, .52, -1.75, .03), .01)); for (const x of [-3.3, -1.8]) t.add(rb(.10, .5, .44, '#8a5a34', x, .25, -1.75, .02)); t.add(rb(1.9, .5, .07, '#a8754a', -2.55, .92, -2.0, .03));
  for (const [x, z, s] of [[2.2, -1.95, 1], [2.95, -1.8, .8], [-4.2, -1.6, 1.1]]) { t.add(cyl(.24 * s, .17 * s, .4 * s, '#c96f4a', x, .2 * s, z, 14)); for (let i = 0; i < 7; i++) { const l = sph(.15 * s, i % 2 ? '#4f9a5c' : '#67b374', x + Math.cos(i * 1.9) * .19 * s, .58 * s + (i % 3) * .14 * s, z + Math.sin(i * 1.9) * .19 * s, 8); t.add(l); } }
  bake(t, g, { vc: true });
  const den = []; for (let i = 0; i < 5; i++) { const x = -3.6 + i * 1.8, d = new THREE.Group(); d.position.set(x, 3.85 - (i % 2) * .12, -.95); const l = new THREE.Mesh(sphG_(.21), basic('#ff5a3c')); l.material.color.multiplyScalar(1.25); l.scale.y = .86; d.add(l); d.add(cyl(.09, .09, .05, '#FFD91F', 0, .18, 0, 12)); d.add(cyl(.09, .09, .05, '#FFD91F', 0, -.18, 0, 12)); d.add(cyl(.012, .012, .24, '#FFD91F', 0, -.31, 0, 6)); sang(d, 0, 0, .1, 1.35, '#ff9a5a', .65); g.add(d); den.push(d); }
  const dom = []; for (let i = 0; i < 14; i++) { const s = sang(g, 0, 0, 0, .13, '#d8ff9a', .9); dom.push([s, R() * 6.28, 1.2 + R() * 4, R() * 2.4 + .4]); }
  let T = 0; const P = { g, buoc(dt) { T += dt; den.forEach((d, i) => { d.rotation.z = Math.sin(T * 1.1 + i) * .05; }); hat.material.opacity = .32 + .04 * Math.sin(T * 1.7); dom.forEach(([s, a, r, y]) => { s.position.set(Math.cos(T * .21 + a) * r, y + Math.sin(T * .7 + a) * .3, .2 + Math.sin(T * .17 + a * 2) * 1.6); s.material.opacity = .5 + .5 * Math.sin(T * 2.3 + a * 3); }); } };
  P.anh = { nen: '#1a2450', xa: '#2b3a72', mu: [16, 44], h1: '#c9d2ff', h2: '#6a4a52', hs: 1.05, d: '#ffd9a0', ds: 1.45, dv: V(1.8, 3.2, 4.4), f: '#ffb35c', fs: 1.7, fv: V(.4, 2.2, -4.2) }; return P;
}
function sphG_(r) { return new THREE.SphereGeometry(r, 18, 12); }

const DAU = .92;   // cả khuôn mặt cao .92 m: bảng che nửa dưới màn hình thì máy tự lùi để mặt không bị cắt trán
/* ---------- góc máy: p vị trí, l nhìn vào, rong/cao: phần khung hình phải lọt (mét, tại chỗ nhìn) ---------- */
export const MAY = {
  sepGan: { o: 'kho', p: [.10, 1.36, 2.55], l: [0, 1.25, 0], rong: 1.06, cao: 1.08, net: .3, troi: [-.16, 0, -.10], s: 9 },
  sepSat: { o: 'kho', p: [-.12, 1.30, 1.95], l: [0, 1.25, 0], rong: .74, cao: .80, net: .3, troi: [.06, .01, -.16], s: 5 },
  sepVua: { o: 'kho', p: [-.55, 1.45, 3.3], l: [.08, 1.10, 0], rong: 1.55, cao: 1.62, net: .3, xoa: 0.26, troi: [.35, -.05, -.1], s: 10 },
  sepXa: { o: 'kho', p: [-1.6, 1.75, 5.6], l: [.45, 1.15, -1], rong: 3.1, cao: 2.7, net: .2, xoa: 0.1, troi: [.8, -.2, -1.2], s: 9 },
  hangVe: { o: 'kho', p: [-.5, 1.65, 4.1], l: [.72, .98, -.6], rong: 2.55, cao: 2.2, net: .25, xoa: 0.1, troi: [.3, .1, -.5], s: 6 },
  toiXa: { o: 'duong', p: [-1.9, 1.55, 6.2], l: [.55, 1.18, -1], rong: 3.9, cao: 3.0, net: .15, xoa: 0.08, troi: [.7, -.1, -.9], s: 11 },
  toiVua: { o: 'duong', p: [-.75, 1.35, 3.6], l: [-.02, 1.12, .8], rong: 1.5, cao: 1.6, net: .3, xoa: 0.24, troi: [.30, 0, -.15], s: 10 },
  toiGan: { o: 'duong', p: [.22, 1.32, 3.1], l: [0, 1.25, .8], rong: .94, cao: 1.02, net: .35, troi: [-.18, 0, -.08], s: 9 },
  toiNho: { o: 'duong', p: [.22, 1.40, 3.5], l: [0, 1.36, .8], rong: 1.0, cao: 1.30, net: .35, troi: [-.14, 0, -.06], s: 9 },
  xeDi: { o: 'duong', p: [-1.6, 1.3, 5.4], l: [-.4, 1.0, -1], rong: 4.2, cao: 2.8, net: .1, xoa: 0.05, troi: [-.4, .2, .3], s: 6 },
  hienXa: { o: 'hien', p: [.9, 1.65, 5.9], l: [0, 1.45, -.8], rong: 3.6, cao: 3.4, net: .2, xoa: 0.06, troi: [-.5, -.1, -1.1], s: 10 },
  hienHai: { o: 'hien', p: [.75, 1.40, 4.5], l: [.02, 1.06, 0], rong: 1.95, cao: 1.65, net: .25, xoa: 0.24, troi: [-.3, 0, -.2], s: 9 },
  hienKia: { o: 'hien', p: [.62, 1.30, 2.35], l: [-.42, 1.16, 0], rong: .98, cao: 1.04, net: .32, troi: [-.10, 0, -.12], s: 9 },
  hienToi: { o: 'hien', p: [-.35, 1.32, 2.5], l: [.48, 1.20, 0], rong: .98, cao: 1.04, net: .32, troi: [.12, 0, -.1], s: 9 },
  hienNho: { o: 'hien', p: [-.35, 1.40, 2.9], l: [.48, 1.33, 0], rong: 1.0, cao: 1.30, net: .32, troi: [.10, 0, -.06], s: 9 }
};
const DUNG = { kho: dungKho, duong: dungDuong, hien: dungHien };

export function moTruong(cv, o = {}) {
  let muc = o.muc == null ? 2 : o.muc;   // 2 đủ xoá phông · 1 vẽ thẳng · 0 nhẹ nhất
  const R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!o.giu });
  R.toneMapping = THREE.NoToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 120), hemi = new THREE.HemisphereLight('#fff', '#999', 1.4), nang = new THREE.DirectionalLight('#fff', 2), ven = new THREE.DirectionalLight('#fff', 1); scene.fog = new THREE.Fog('#fff', 20, 60); scene.background = new THREE.Color('#111'); scene.add(hemi, nang, nang.target, ven, ven.target, fxRoot);
  nang.castShadow = true; nang.shadow.mapSize.set(1024, 1024); nang.shadow.bias = -.0012; nang.shadow.normalBias = .025; nang.shadow.radius = 4; Object.assign(nang.shadow.camera, { left: -3, right: 3, top: 3.2, bottom: -1.2, near: .5, far: 16 });
  let hk; const cho = {}, nv = {}; let noi = null, may = null, W = 1, H = 1, T = 0, lac = 0, chop = 0;
  const truong = n => cho[n] || (cho[n] = DUNG[n](scene));
  const nguoiNao = { sep: p => sepVuong(p), abao: DIENVIEN.abao, nu: toTruong, co: DIENVIEN.co, ba: DIENVIEN.ba, lamgia: DIENVIEN.lamgia, k1: DIENVIEN.k1 };
  function dat(id, ten, noiO, x, z, goc, d = {}) { let c = nv[id]; if (!c || c.ten !== ten) { if (c) c.root.parent.remove(c.root); c = nv[id] = nguoiNao[ten](truong(noiO).g); c.ten = ten; c.idle = 1; } if (c.root.parent !== truong(noiO).g) truong(noiO).g.add(c.root); c.root.position.set(x, 0, z); c.face = goc * RAD; c.root.rotation.set(0, c.face, 0); c.sit = !!d.ngoi; c.cuchi = d.cu || null; if (c.suitcase) c.suitcase.visible = !!d.vali; if (d.mat) datMat(c, d.mat); return c; }
  /** điện thoại trong tay */
  function dienThoai(c, co = true) { if (c.dt) { c.dt.visible = co; return; } if (!co) return; const p = new THREE.Group(); p.position.set(0, -.205, .034); p.rotation.set(.12, 0, .1); p.add(ol(rb(.022, .145, .074, '#1d2230', 0, 0, 0, .012), .005)); p.add(rb(.004, .125, .062, '#8fd8ff', .0115, 0, 0, .002)); p.add(rb(.006, .034, .034, '#3a4258', -.012, .042, .012, .006)); c.tayR.add(p); c.dt = p; }
  function anhSang(a) { scene.background.set(a.nen); scene.fog.color.set(a.xa); scene.fog.near = a.mu[0]; scene.fog.far = a.mu[1]; hemi.color.set(a.h1); hemi.groundColor.set(a.h2); hemi.intensity = a.hs; nang.color.set(a.d); nang.intensity = a.ds; ven.color.set(a.f); ven.intensity = a.fs; const p = NO[noi]; nang.target.position.copy(p).add(V(0, .9, 0)); nang.position.copy(p).add(a.dv).add(V(0, .9, 0)); ven.target.position.copy(p); ven.position.copy(p).add(a.fv); }
  function quay(ten, k = {}) {
    const m = MAY[ten]; if (!m) return; if (may && may.ten === ten && !k.lai) return; if (noi !== m.o) { for (const n in cho) cho[n].g.visible = false; const t = truong(m.o); t.g.visible = true; noi = m.o; anhSang(t.anh); }
    may = { ten, m, t: 0, p: V(...m.p).add(NO[m.o]), l: V(...m.l).add(NO[m.o]), tr: V(...(m.troi || [0, 0, 0])) }; buocMay(0);
  }
  function buocMay(dt) {
    if (!may) return; may.t += dt; const m = may.m, q = REDUCED ? 0 : may.t, k = 1 - Math.exp(-q / (m.s || 8) * 2.2); cam.position.copy(may.p).addScaledVector(may.tr, k);
    if (!REDUCED) { cam.position.x += Math.sin(q * .9) * .010 + Math.sin(q * 2.3) * .004; cam.position.y += Math.sin(q * 1.25 + 1) * .008; }
    if (lac > 0) { lac = Math.max(0, lac - dt); const g = lac * lac * .16; cam.position.x += Math.sin(T * 71) * g; cam.position.y += Math.cos(T * 63) * g; }
    cam.lookAt(may.l); const d = cam.position.distanceTo(may.l), a = W / H; cam.aspect = a; cam.fov = 2 * Math.atan(Math.max(m.cao / 2, m.rong / 2 / a, DAU / 2 / Math.max(.22, 1 - lech * 2)) / d) / RAD; if (chop > 0) { chop = Math.max(0, chop - dt * 2.6); cam.fov *= 1 - chop * chop * .10; }
    /* phần dưới khung bị bảng lời che: đẩy cảnh lên */
    cam.setViewOffset(W, H, 0, H * lech, W, H); cam.updateProjectionMatrix(); may.d = d;
  }
  let lech = 0;
  const S = {
    get noi() { return noi; }, get may() { return may && may.ten; }, get muc() { return muc; }, nv, scene, cam, R, truong, quay, dat,
    muc_(k) { muc = k; if (k < 2 && hk) { hk.bo(); hk = null; } S.co(W, H); },
    /** cỡ khung (điểm CSS), dpr: ép tỉ lệ điểm ảnh; lech: phần khung phía dưới bị che (0–.4) */
    co(w, h, dpr) { W = Math.max(2, w); H = Math.max(2, h); R.setPixelRatio(dpr || Math.min([1, 1.5, 2][muc], window.devicePixelRatio || 1)); R.setSize(W, H, false); buocMay(0); },
    che(k) { lech = k / 2; },
    dien(id, d = {}) { const c = nv[id]; if (!c) return; if (d.mat) datMat(c, d.mat); if (d.cu !== undefined) c.cuchi = d.cu; if (d.vui) c.joy = d.vui; if (d.buon) c.sad = d.buon; if (d.chao) c.bow = d.chao; if (d.vay) c.wave = d.vay; if (d.nhinDau !== undefined) c.nhinDau = d.nhinDau; if (d.nhin !== undefined) c.nhin = d.nhin; },
    /** nói: hinh = [[giây, khẩu hình]…] */
    noi_(id, hinh, dai) { const c = nv[id]; if (!c) return; datHinh(c, hinh, dai); c.noi = dai || 0; },
    im(id) { const c = nv[id]; if (c) { c.noi = 0; if (c.guong) c.guong.hinh = null; } },
    /** miệng mở theo độ to của micro, lúc người chơi đang nói thật */
    song(id, v) { const c = nv[id]; if (!c || !c.guong) return; const g = c.guong; if (v < .06) { g.hinh = [[0, 'm']]; } else g.hinh = [[0, v > .55 ? 'a' : v > .32 ? 'e' : v > .18 ? 'o' : 'i']]; g.hT = 0; g.hD = .22; c.noi = Math.max(c.noi, .15); },
    rung(k = .6) { if (!REDUCED) lac = k; }, day() { if (!REDUCED) chop = 1; }, dienThoai: (id, co) => nv[id] && dienThoai(nv[id], co),
    no(x, y, z) { const p = NO[noi]; confetti(p.x + x, y, p.z + z, 46, .55); sparkles(p.x + x, y, p.z + z, 9, .5, .16); },
    buoc(dt) { T += dt; if (noi) cho[noi].buoc(dt); const g = noi && cho[noi].g; for (const id in nv) if (nv[id].root.parent === g) { const c = nv[id]; tick(c, dt); if (c.mu) c.mu.rotation.z = 0; } stepFx(dt); buocMay(dt); },
    ve() { if (!may) return; if (muc === 2 && hk === undefined) { try { hk = taoHauKy(R); } catch (e) { hk = null; } } if (muc === 2 && hk) hk.ve(scene, cam, { net: may.d - (may.m.net || 0), xoa: may.m.xoa == null ? .40 : may.m.xoa, xua: 0 }); else R.render(scene, cam); },
    bo() { if (hk) hk.bo(); R.dispose(); }
  };
  scene.traverse(m => { if (m.isLight) m.updateMatrixWorld(); });
  return S;
}
