/* =====================================================================
   CỬA TRONG PHỐ (v13 · 01/01/2027) · hiệu sách 书店 shūdiàn trên đường dạo biển, bến tàu 码头 mǎtóu, ngọn đèn phòng 203.
   Mỗi việc học trong game có một toà nhà thật trong phố. Khách sạn, văn phòng, chợ đêm, suối nóng, khu vui chơi đã có sẵn;
   ở đây dựng thêm hai nơi còn thiếu. Lúc chiếu phim thì ẩn đi (world.js phimMo), góc máy cũ không đổi.
   ===================================================================== */
import * as THREE from 'three';
import { REDUCED, V3, M, rb, cyl, sph, ol, signTex, stripeTex, TX, bake, planeG, grad } from './w-kit.js';

export const SACH = { x: -14, z: 21 }, BEN = { x: 17, z: 33 };

export function buildPho() {
  const root = new THREE.Group(), st = new THREE.Group(), live = new THREE.Group(); root.add(live);
  /* --- hiệu sách: quầy mái giấy dầu, hai giá sách, quyển sách mở trên nóc --- */
  { const X = SACH.x, Z = SACH.z;
    st.add(rb(7.4, .2, 4.4, '#e3c79c', X, .1, Z, .05));
    st.add(ol(rb(6.4, 3.1, 2.7, '#2a9d8f', X, 1.7, Z - .5, .18), .07));
    st.add(rb(5.7, 2.1, .2, '#12463f', X, 1.55, Z + .84, .04));
    const mau = ['#e8343a', '#FFD91F', '#3a86ff', '#ffffff', '#ff9f7a', '#8e7dbe', '#7fe3a8'];
    for (let k = 0; k < 2; k++) { st.add(rb(5.6, .1, .42, '#c98f5e', X, .78 + k * .94, Z + 1.02, .02)); for (let i = 0; i < 17; i++) st.add(rb(.2, .5 + (i * 7 % 4) * .06, .3, mau[(i * 3 + k) % 7], X - 2.5 + i * .31, 1.1 + k * .94, Z + 1.0, .02)); }
    const aw = new THREE.Mesh(planeG(6.8, 1.5), new THREE.MeshToonMaterial({ map: stripeTex('#ffffff', '#e8343a', 8), gradientMap: grad, side: THREE.DoubleSide })); aw.position.set(X, 3.05, Z + 1.45); aw.rotation.x = -1.05; root.add(aw);
    st.add(rb(6.8, .34, 3.1, '#fffaf0', X, 3.4, Z - .5, .1));
    for (const s of [-1, 1]) { const t = rb(2.5, .26, 2.9, '#ffffff', X + s * 1.16, 4.45, Z - .4, .06); t.rotation.z = s * .34; t.rotation.x = .42; st.add(ol(t, .05)); for (let i = 0; i < 4; i++) { const d = rb(1.7, .05, .12, i ? '#9fb4d0' : '#e8343a', X + s * 1.14, 4.72 - (i - 1.5) * .28, Z - .28 + (i - 1.5) * .56, .01); d.rotation.z = s * .34; d.rotation.x = .42; st.add(d); } }
    st.add(rb(.16, .3, 2.9, '#1E5AA8', X, 4.1, Z - .4, .03));
    const sg = new THREE.Mesh(planeG(4.2, 1.3), new THREE.MeshBasicMaterial({ map: signTex('书店', 'shūdiàn · Hiệu sách') })); sg.position.set(X, 2.55, Z + 2.12); sg.position.y = 3.6; root.add(sg);
    st.add(rb(1.6, .5, .6, '#c98f5e', X + 4.6, .36, Z + .8, .05)); for (let i = 0; i < 4; i++) st.add(rb(.9 - i * .06, .14, .5, mau[i], X + 4.6, .7 + i * .14, Z + .8, .02)); }
  /* --- bến tàu: cầu gỗ ra biển, thuyền buồm nâu đợi khách --- */
  let thuyen;
  { const X = BEN.x, Z = BEN.z;
    for (let i = 0; i < 12; i++) st.add(rb(3, .16, .78, i % 2 ? '#c9a576' : '#d8b98a', X, .42, Z - 5.4 + i * .84, .03));
    for (const dz of [-4, -.6, 2.8]) for (const dx of [-1.4, 1.4]) { st.add(cyl(.15, .18, 1.9, '#8a5f3c', X + dx, .1, Z + dz, 8)); st.add(sph(.2, '#FFD91F', X + dx, 1.12, Z + dz, 8)); }
    st.add(cyl(.09, .1, 3.2, '#8a5f3c', X - 1.5, 1.9, Z - 5.4, 8), cyl(.09, .1, 3.2, '#8a5f3c', X + 1.5, 1.9, Z - 5.4, 8));
    const sg = new THREE.Mesh(planeG(3.9, 1.2), new THREE.MeshBasicMaterial({ map: signTex('码头', 'mǎtóu · Bến tàu'), side: THREE.FrontSide })); sg.position.set(X, 3.2, Z - 5.32); root.add(sg); st.add(rb(4.1, 1.4, .12, '#16171B', X, 3.2, Z - 5.42, .05));
    thuyen = new THREE.Group(); const t = new THREE.Group(); t.add(ol(rb(6.4, .9, 2.1, '#8a4b2a', 0, .3, 0, .3), .06), rb(5.8, .16, 1.7, '#e3c79c', 0, .8, 0, .04), ol(rb(2.3, 1.1, 1.5, '#fffaf0', -1.1, 1.35, 0, .12), .05), rb(2.7, .2, 1.9, '#e8343a', -1.1, 2, 0, .06));
    for (const [x, h] of [[1.5, 4.6], [-.2, 5.4]]) { t.add(cyl(.07, .09, h, '#5a3d22', x, h / 2 + .8, 0, 6)); t.add(rb(1.9, h * .62, .08, '#c4562e', x + .1, h * .56 + .9, .05, .03)); for (let k = 0; k < 4; k++) t.add(rb(1.96, .07, .13, '#7a2f16', x + .1, h * .32 + .9 + k * h * .15, .05, .02)); }
    bake(t, thuyen, { vc: true }); thuyen.position.set(X + 4.3, 0, Z + 1.6); thuyen.rotation.y = -Math.PI / 2 + .35; live.add(thuyen); }
  bake(st, root, { vc: true });
  /* --- ngọn đèn phòng 203: bà để đèn suốt đêm --- */
  const den = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.glow, color: '#ffd27a', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); den.scale.setScalar(5.4); live.add(den);
  return { root, den, update(dt, T, dark) { thuyen.position.y = -.05 + Math.sin(T * 1.1) * .09; thuyen.rotation.z = REDUCED ? 0 : Math.sin(T * .9) * .03; den.material.opacity = .15 + dark * .75 + Math.sin(T * 2.1) * .04; } };
}
