/* =====================================================================
   CẦU NĂM NHỊP kiểu cầu Bãi Cháy: trò nói xong một câu thì một nhịp trồi lên khỏi mặt vịnh, Ā Bǎo đi tới nhịp ấy.
   Và ĐÈN KẾT QUẢ: 15 mục của buổi học thành 15 chiếc đèn bay lên trên vịnh buổi tối.
   ===================================================================== */
import * as THREE from 'three';
import { V3, rb, cyl, sph, lerp, clamp, canvasTex, TX, REDUCED, sprite, confetti, sparkles } from '../hotel/w-kit.js';
import { abao, DIENVIEN, tick } from '../hotel/w-cast.js';

export const CX = 300, NHIP = 7.4, CAO = 3.7;
const VI = '"Be Vietnam Pro",system-ui,sans-serif';
/** pháo hoa ban ngày: tia màu đậm để nổi trên trời chiều sáng */
function no(x, y, z, mau) { for (let i = 0; i < 44; i++) { const a = i / 44 * 6.283 * 3, v = 2.4 + (i % 3) * 1.7; sprite(TX.dot, x, y, z, .34, 1.1 + Math.random() * .5, new V3(Math.cos(a) * v, Math.sin(a) * v + .8, 0), { grav: 2.2, color: mau, drag: .7 }); } }
export function taoCau(scene) {
  const g = new THREE.Group(); g.position.set(CX, 0, 0); scene.add(g); g.visible = false;
  const x0 = -NHIP * 2.5, doan = [], day = [], be = '#ece6da';
  /* hai đầu bờ */
  for (const s of [-1, 1]) { const b = rb(6, 1.4, 5, '#c9b48e', s * (NHIP * 2.5 + 3), CAO - .75, 0, .2); g.add(b); g.add(rb(6.1, .18, 5.1, '#7fae6b', s * (NHIP * 2.5 + 3), CAO - .02, 0, .08)); g.add(rb(4.6, CAO, 3.6, '#a99c88', s * (NHIP * 2.5 + 3.3), CAO / 2 - .8, 0, .3)); }
  /* hai trụ tháp, một mặt phẳng dây như cầu thật */
  const thap = [-NHIP, NHIP]; for (const x of thap) { g.add(rb(1.5, 1.2, 3.4, '#d8d0c0', x, .1, 0, .2)); g.add(rb(.62, CAO + 7.2, .62, be, x, (CAO + 7.2) / 2, -.0, .1)); g.add(rb(.30, .5, .30, '#c2392b', x, CAO + 7.4, 0, .08, { emissive: '#ff5a3c', emissiveIntensity: .6 })); }
  const vd = new THREE.MeshBasicMaterial({ color: '#fffaf0', transparent: true, opacity: .9 });
  for (let i = 0; i < 5; i++) {
    const d = new THREE.Group(); d.position.set(x0 + (i + .5) * NHIP, -4, 0); g.add(d); d.add(rb(NHIP - .05, .34, 2.7, '#8d97a0', 0, -.17, 0, .05)); d.add(rb(NHIP - .05, .05, 1.0, '#6b757e', 0, .012, .72, .01)); d.add(rb(NHIP - .05, .05, 1.0, '#6b757e', 0, .012, -.72, .01)); for (const z of [-1.3, 1.3]) { d.add(rb(NHIP - .05, .05, .05, be, 0, .42, z, .01)); for (let k = 0; k < 6; k++) d.add(rb(.05, .42, .05, be, -NHIP / 2 + .62 + k * 1.23, .21, z, .01)); }
    const bang = new THREE.Mesh(new THREE.PlaneGeometry(6.5, 2.0), new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false })); bang.position.set(0, -1.45, 1.42); d.add(bang);
    doan.push({ d, bang, len: 0, v: 0, dich: 0, xong: false });
    const x = d.position.x, t = thap.reduce((a, b) => Math.abs(a - x) <= Math.abs(b - x) ? a : b); const ds = []; for (let k = 0; k < 4; k++) { const xa = x + (k - 1.5) * 1.75; if (Math.abs(xa - t) < .7) continue; const tt = Math.abs(xa - thap[0]) < Math.abs(xa - thap[1]) ? thap[0] : thap[1], A = new V3(tt, CAO + 3.2 + Math.min(3.6, Math.abs(xa - tt) * .42), 0), B = new V3(xa, CAO, 0), m = new THREE.Mesh(new THREE.CylinderGeometry(.028, .028, 1, 5), vd); m.position.copy(A); m.quaternion.setFromUnitVectors(new V3(0, 1, 0), B.clone().sub(A).normalize()); m.userData = { A, B, L: A.distanceTo(B) }; m.visible = false; g.add(m); ds.push(m); } day.push(ds);
  }
  const nv = abao('somi', g); nv.root.scale.setScalar(1.75); const ban = DIENVIEN.k3(g); ban.root.scale.setScalar(1.7); ban.root.position.set(NHIP * 2.5 + 1.6, CAO + .06, .7); ban.face = ban.root.rotation.y = -.6;
  let di = x0 - 1.2, xong = 0, phao = 0;
  const api = {
    g, get xong() { return xong; }, x: () => CX + di,
    dat(nhan) { xong = 0; di = x0 - 1.2; phao = 0; doan.forEach((q, i) => { q.dich = 0; q.len = REDUCED ? 0 : q.len; api.nhan(i, nhan[i] ? nhan[i].viec : '', nhan[i] ? nhan[i].viecVi : ''); q.d.visible = true; }); ban.joy = 0; },
    nhan(i, a, b) { const q = doan[i]; if (q.bang.material.map) q.bang.material.map.dispose(); q.bang.material.map = canvasTex(640, 197, (c, w, h) => { c.fillStyle = '#fffaf0'; c.beginPath(); c.roundRect(4, 4, w - 8, h - 8, 30); c.fill(); c.textAlign = 'center'; c.fillStyle = '#a5402c'; c.font = `700 80px ${VI}`; c.fillText(a, w / 2, 88); c.fillStyle = '#33454b'; c.font = `500 56px ${VI}`; c.fillText(b, w / 2, 160); }); q.bang.material.needsUpdate = true; },
    them() { if (xong >= 5) return xong; const q = doan[xong]; q.dich = 1; q.v = 0; if (!REDUCED) for (let k = 0; k < 14; k++) { const x = CX + q.d.position.x + (Math.random() - .5) * NHIP; sprite(TX.puff, x, .1, 1.4 + Math.random(), .7 + Math.random() * .7, .8 + Math.random() * .5, new V3((Math.random() - .5) * 1.5, 3 + Math.random() * 3.5, .6), { grav: 7, grow: .5 }); } xong++; if (xong === 5) phao = .01; return xong; },
    bot() { if (!xong) return 0; xong--; doan[xong].dich = 0; phao = 0; return xong; },
    buoc(dt, t) {
      if (!g.visible) return; doan.forEach((q, i) => { if (REDUCED) q.len = q.dich; else { q.v += ((q.dich - q.len) * 46 - q.v * 9.5) * dt; q.len += q.v * dt; } q.d.position.y = lerp(-1.75, CAO, q.len); q.d.rotation.z = (1 - clamp(q.len, 0, 1)) * (i % 2 ? .05 : -.05); q.bang.position.y = lerp(3.3, -1.45, clamp(q.len, 0, 1)); q.bang.position.z = 1.5; for (const m of day[i]) { const k = clamp((q.len - .55) / .45, 0, 1); m.visible = k > .01; const { A, B, L } = m.userData; m.scale.y = L * k; m.position.lerpVectors(A, B, k / 2); } });
      const den = xong ? x0 + xong * NHIP - (xong === 5 ? -1.0 : 1.6) : x0 - 1.2, kh = den - di, cho = xong && doan[xong - 1].len < .9; const v = cho || Math.abs(kh) < .03 ? 0 : clamp(kh * 1.6, -5.2, 5.2); di += v * dt; nv.speed = Math.abs(v) * .42; const goc = Math.abs(v) > .15 ? (v > 0 ? Math.PI / 2 : -Math.PI / 2) : .25; nv.face += (goc - nv.face) * Math.min(1, dt * 8); nv.root.rotation.y = nv.face; nv.root.position.set(di, CAO + .06, .7); tick(nv, dt); tick(ban, dt);
      if (phao > 0) { const c = phao; phao += dt; if (c < 1.4 && phao >= 1.4) { nv.joy = ban.joy = 2.4; confetti(CX + di, CAO + 2.2, 1, 70, 1.6); } for (const [s, x, y, m] of [[.5, -10, 11.5, '#c2392b'], [1.1, 6, 12.5, '#0f6a78'], [1.8, -3, 12, '#d98a1f'], [2.5, 12, 11, '#c8466f']]) if (c < s && phao >= s && !REDUCED) no(CX + x, y, -4, m); }
    }
  }; return api;
}

/** đèn kết quả */
export const DX = -140;
export function taoDen(scene) {
  const g = new THREE.Group(); g.position.set(DX, 0, 0); scene.add(g); g.visible = false; const den = [];
  return {
    g, dat(ds, hep) { const HG = hep ? [5, 5, 5] : [8, 5, 2], DAU = hep ? [0, 5, 10] : [0, 8, 13], RG = hep ? [2.5, 2.5, 2.5] : [2.7, 3.4, 4.6]; for (const q of den) g.remove(q.o); den.length = 0;
      ds.forEach((d, i) => { const o = new THREE.Group(), sang = [.10, .55, 1.0, 1.4][d.d || 0], hang = i < DAU[1] ? 0 : i < DAU[2] ? 1 : 2, n = HG[hang], k = i - DAU[hang]; const m = new THREE.Mesh(new THREE.CylinderGeometry(.62, .46, 1.3, 20, 1), new THREE.MeshBasicMaterial({ toneMapped: false, map: canvasTex(512, 160, (c, w, h) => { const L = [.36, .66, .86, 1][d.d || 0], q = c.createLinearGradient(0, 0, 0, h), mau = (r, gg, b) => `rgb(${r * L | 0},${gg * L | 0},${b * L | 0})`; q.addColorStop(0, mau(224, 92, 48)); q.addColorStop(.75, mau(255, 178, 84)); q.addColorStop(1, mau(255, 232, 170)); c.fillStyle = q; c.fillRect(0, 0, w, h); c.fillStyle = d.d ? '#4a1408' : '#d8c9b8'; c.textAlign = 'center'; c.font = `92px "BK Kai","Kaiti SC","PingFang SC","Noto Sans CJK SC",serif`; for (const x of [0, 256, 512]) c.fillText(d.chu, x, 112); }) })); o.add(m); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: Math.min(1, sang * .8), color: '#ffb45a' })); s.scale.setScalar(5); s.position.z = -.5; o.add(s); const b = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: sang * .28, color: '#ff9a4a' })); b.scale.set(2.2, .7, 1); g.add(o); o.add(b);
        den.push({ o, b, x: (k - (n - 1) / 2) * RG[hang], y: [4.2, 7.0, 9.6][hang] + (k % 2) * .5, z: -hang * 1.2, p: i * .8, tre: i * .12, xoay: Math.random() * 6 }); }); },
    buoc(dt, t) { if (!g.visible) return; for (const q of den) { q.tre -= dt; const k = REDUCED ? 1 : 1 - Math.pow(1 - clamp(-q.tre / 3.2, 0, 1), 3); q.o.position.set(q.x + Math.sin(t * .4 + q.p) * .12, lerp(-1, q.y + Math.sin(t * .7 + q.p) * .18, k), q.z); q.o.rotation.y = REDUCED ? 0 : Math.sin(t * .35 + q.xoay) * .3; q.b.position.set(0, .06 - q.o.position.y, 1.2); } }
  };
}
