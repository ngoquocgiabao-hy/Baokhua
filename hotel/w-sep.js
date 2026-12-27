/* SẾP VƯƠNG 王经理 Wáng jīnglǐ · quản lý nhà máy Cẩm Phả, đồng nghiệp cũ của ông Lâm.
   Một bản duy nhất cho mọi nơi: phim "Bức thư phòng 203" (DIENVIEN.sep trong w-cast.js) và cảnh nói "Sếp gọi lúc 7:30" (noi-canh.js, hình tĩnh noi/sep.webp).
   Dấu nhận ra: mũ bảo hộ trắng chữ 王, kính tròn đen, ria mép, cà vạt đỏ, tai nghe có mic. Đổi gì ở đây thì chạy lại tools/noi/sep.js. */
import * as THREE from 'three';
import { V3, rb, cyl, sph, ol, M, planeG, canvasTex, ZH } from './w-kit.js';
import { nguoi } from './w-nguoi.js';

const V = (x, y, z) => new V3(x, y, z);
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
