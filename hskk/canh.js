/* =====================================================================
   NĂM CẢNH "NHÌN TRANH NÓI MỘT CÂU": mỗi cảnh là một nhà bè nhỏ nổi trên vịnh, dùng lại dàn nhân vật của phim.
   Mỗi hàm trả về { diem: {khoá: điểm 3D để gắn nút}, buoc(dt, t) }. Đơn vị: người cao khoảng 1.
   ===================================================================== */
import * as THREE from 'three';
import { V3, rb, cyl, sph, cone, M, ol, canvasTex, signTex, planeG, TX, REDUCED, clamp, lerp, toon } from '../hotel/w-kit.js';
import { DIENVIEN, abao, tick } from '../hotel/w-cast.js';
import { datMat } from '../hotel/w-mat.js';
import { nguoi } from '../hotel/w-nguoi.js';
import { thuyen } from './vinh.js';

const V = (x, y, z) => new V3(x, y, z);
function be(g, w = 5, d = 3.4, van = '#c99b68') {
  for (const x of [-.36, 0, .36]) for (const z of [-.36, .36]) { const p = cyl(.26, .26, .8, '#2f6ea5', x * w, -.36, z * d, 14); p.rotation.z = Math.PI / 2; g.add(p); }
  const n = 9; for (let i = 0; i < n; i++) g.add(rb(w, .13, d / n - .03, i % 2 ? van : '#bd8d5a', 0, -.066, -d / 2 + (i + .5) * d / n, .025));
}
const dat = (c, x, z, goc, y = 0) => { c.root.position.set(x, y, z); c.face = goc * Math.PI / 180; c.root.rotation.y = c.face; return c; };
const coc = (m = '#f7f3ea') => { const g = new THREE.Group(); g.add(cyl(.042, .032, .07, m, 0, 0, 0, 14)); const n = cyl(.036, .036, .004, '#b5702c', 0, .034, 0, 14); g.add(n); return g; };

export const CANH = {
  mua(g) {
    g.add(rb(5.4, .14, 1.9, '#59636e', 0, -.05, .85, .03)); g.add(rb(5.4, .22, 1.6, '#cbbfae', 0, -.02, -.85, .04)); for (let i = -2; i <= 2; i++) g.add(rb(.55, .01, .07, '#f3efe2', i * 1.1, .026, 1.05, .002));
    for (const x of [-1.8, 0, 1.8]) { const p = cyl(.26, .26, 1.4, '#2f6ea5', x, -.38, .9, 14); p.rotation.x = 0; p.rotation.z = Math.PI / 2; g.add(p); }
    const den = new THREE.Group(); den.position.set(1.9, .09, -1.1); g.add(den); den.add(cyl(.035, .05, 2.5, '#3b4a52', 0, 1.25, 0, 10)); den.add(rb(.5, .05, .06, '#3b4a52', -.22, 2.48, 0)); den.add(rb(.26, .06, .12, '#fff2c2', -.40, 2.44, 0, .02, { emissive: '#ffd98a', emissiveIntensity: .8 }));
    const c = dat(DIENVIEN.k1(g), -.35, -.35, 18, .09); c.cuchi = 'cam'; datMat(c, 'lo');
    const o = new THREE.Group(); c.root.add(o); o.position.set(.0, .62, .27); o.rotation.set(-.10, 0, .05); o.add(cyl(.014, .014, 1.0, '#6b4a3a', 0, .40, 0, 8)); const tan = new THREE.Mesh(new THREE.SphereGeometry(.72, 20, 8, 0, 6.2832, 0, 1.05), new THREE.MeshToonMaterial({ side: THREE.DoubleSide, map: canvasTex(256, 32, (k, w, h) => { for (let i = 0; i < 10; i++) { k.fillStyle = i % 2 ? '#fff6e6' : '#e2523d'; k.fillRect(i * w / 10, 0, w / 10 + 1, h); } }) })); tan.position.y = .28; o.add(tan); o.add(sph(.03, '#6b4a3a', 0, 1.0, 0, 8));
    /* taxi */
    const x = new THREE.Group(); g.add(x); x.add(ol(rb(1.7, .36, .82, '#f4b81e', 0, .36, 0, .13), .02)); x.add(ol(rb(.98, .34, .72, '#f4b81e', -.06, .66, 0, .14), .02)); for (const z of [.365, -.365]) { x.add(rb(.40, .20, .01, '#9ed2e6', -.27, .67, z, .004)); x.add(rb(.36, .20, .01, '#9ed2e6', .17, .67, z, .004)); } x.add(rb(.01, .22, .58, '#9ed2e6', .435, .67, 0, .004)); for (const [a, b] of [[-.52, .38], [.52, .38], [-.52, -.38], [.52, -.38]]) { const w = cyl(.17, .17, .12, '#26282e', a, .17, b, 18); w.rotation.x = Math.PI / 2; x.add(w); const v = cyl(.09, .09, .13, '#cfd4d8', a, .17, b, 14); v.rotation.x = Math.PI / 2; x.add(v); }
    for (const z of [-.27, .27]) x.add(rb(.03, .10, .16, '#fff6cf', .85, .38, z, .01, { emissive: '#ffe9a0', emissiveIntensity: .9 })); const bien = new THREE.Mesh(planeG(.62, .20), new THREE.MeshBasicMaterial({ transparent: true, map: signTex('出租车', '', { w: 384, h: 124, bg: '#fffaf0', fg: '#c2392b', edge: '#c2392b', zs: 84 }) })); bien.position.set(-.06, .95, .061); x.add(rb(.66, .22, .11, '#fffaf0', -.06, .95, 0, .03)); x.add(bien);
    x.rotation.y = 0; x.position.set(-3, .03, .95);
    /* mây và mưa */
    const may = new THREE.Group(); may.position.set(0, 2.95, -.1); g.add(may); [[-1.0, 0, .46], [-.45, .16, .6], [.25, .1, .68], [.9, .02, .5], [.0, -.12, .55]].forEach(([a, b, r]) => { const s = sph(r, '#a9b7c2', a, b, 0, 16); s.scale.z = .75; s.castShadow = false; may.add(s); });
    const n = 130, P = new Float32Array(n * 6), S = []; for (let i = 0; i < n; i++) S.push([(Math.random() - .5) * 4.6, Math.random() * 2.7, (Math.random() - .5) * 2.8, 3.8 + Math.random() * 1.6]); const mg = new THREE.BufferGeometry(); mg.setAttribute('position', new THREE.BufferAttribute(P, 3)); const mua = new THREE.LineSegments(mg, new THREE.LineBasicMaterial({ color: '#eaf6ff', transparent: true, opacity: .62 })); mua.frustumCulled = false; g.add(mua);
    return { nv: [c], diem: { may: V(.2, 2.75, .4), nguoi: V(-.35, .72, .1), duong: V(1.75, .35, -.4), xe: V(-1.65, .75, 1.4) }, buoc(dt, t, tu) { x.position.x = lerp(-4.4, -1.65, 1 - Math.pow(1 - clamp((tu - .5) / 2.2, 0, 1), 3)); may.position.x = Math.sin(t * .4) * .1; if (REDUCED) dt = 0; S.forEach((q, i) => { q[1] -= q[3] * dt; if (q[1] < 0) q[1] += 2.7; P[i * 6] = q[0]; P[i * 6 + 1] = q[1]; P[i * 6 + 2] = q[2]; P[i * 6 + 3] = q[0] + .02; P[i * 6 + 4] = q[1] + .15; P[i * 6 + 5] = q[2]; }); mg.attributes.position.needsUpdate = true; } };
  },
  vanphong(g) {
    be(g); g.add(rb(4.6, 2.2, .1, '#dfe9e4', 0, 1.1, -1.5, .03)); g.add(rb(1.5, 1.0, .04, '#8ec9dc', -1.1, 1.35, -1.44, .02)); g.add(rb(.05, 1.0, .06, '#ffffff', -1.1, 1.35, -1.42, .01)); g.add(rb(1.6, .06, .08, '#ffffff', -1.1, .83, -1.42, .01)); g.add(rb(1.6, .06, .08, '#ffffff', -1.1, 1.87, -1.42, .01));
    const bg = new THREE.Mesh(planeG(1.0, .36), new THREE.MeshBasicMaterial({ transparent: true, map: signTex('办公室', '', { w: 512, h: 184, bg: '#1f6f7c', fg: '#fffaf0', edge: '#fffaf0', zs: 104 }) })); bg.position.set(1.0, 1.86, -1.43); g.add(bg);
    const dh = cyl(.24, .24, .04, '#ffffff', 1.95, 1.72, -1.42, 28); dh.rotation.x = Math.PI / 2; g.add(ol(dh, .02)); const k1 = rb(.018, .17, .01, '#26282e', 0, .07, 0, .002), k2 = rb(.014, .12, .01, '#c2392b', 0, .05, 0, .002), kk = new THREE.Group(), kh = new THREE.Group(); kk.add(k1); kh.add(k2); for (const q of [kk, kh]) { q.position.set(1.95, 1.72, -1.385); g.add(q); }
    const b = new THREE.Group(); b.position.set(.85, 0, .15); g.add(b); b.add(ol(rb(1.9, .07, .8, '#b67a48', 0, .62, 0, .03), .012)); for (const [x, z] of [[-.85, -.32], [.85, -.32], [-.85, .32], [.85, .32]]) b.add(rb(.06, .6, .06, '#8a5a34', x, .3, z, .01)); b.add(rb(.56, .02, .36, '#c9ced4', .15, .665, .02, .008)); const mh = new THREE.Group(); mh.position.set(.15, .67, -.16); mh.rotation.x = -.22; b.add(mh); mh.add(rb(.56, .37, .02, '#c9ced4', 0, .185, 0, .01)); mh.add(rb(.50, .31, .005, '#2f6ea5', 0, .185, .012, .002, { emissive: '#4fa0d8', emissiveIntensity: .5 })); for (let i = 0; i < 5; i++) b.add(rb(.30, .022, .22, ['#fffaf0', '#e9d8b4', '#fffaf0', '#cfe3ea', '#fffaf0'][i], -.62 + (i % 2) * .02, .67 + i * .024, .02, .005)); const ch = coc('#c2392b'); ch.position.set(.68, .70, .12); b.add(ch);
    const cay = new THREE.Group(); cay.position.set(-2.0, 0, -1.0); g.add(cay); cay.add(cyl(.2, .15, .34, '#c26a45', 0, .17, 0, 16)); for (let i = 0; i < 8; i++) { const l = sph(.2, i % 2 ? '#3f8a55' : '#5aa86b', Math.cos(i * 2.4) * .16, .55 + i * .085, Math.sin(i * 2.4) * .16, 10); l.scale.set(.55, 1.3, .3); l.rotation.set(Math.sin(i) * .5, i, Math.cos(i) * .5); cay.add(l); }
    const c = dat(nguoi({ skin: '#f3cba6', hair: '#1f1b22', toc: 're', ao: 'dongphuc', shirt: '#ffffff', tie: '#c2392b', pants: '#2c3a52', shoes: '#26282e', glasses: true }, g), -.75, .35, 20); c.cuchi = 'phone'; datMat(c, 'lo'); const p = new THREE.Group(); p.position.set(0, -.205, .034); p.add(ol(rb(.022, .145, .074, '#1d2230', 0, 0, 0, .012), .005)); c.tayR.add(p);
    return { nv: [c], diem: { nguoi: V(-.75, .5, .65), ban: V(1.0, .9, .4), dt: V(-1.12, 1.18, .45), mat: V(-.28, 1.28, .6) }, buoc(dt, t) { c.noi = Math.max(c.noi, .2); kk.rotation.z = -t * .9; kh.rotation.z = -t * .075; c.root.position.x = -.75 + Math.sin(t * .55) * .28; const v = Math.cos(t * .55); c.speed = REDUCED ? 0 : Math.abs(v) * .5; c.face += (((v > 0 ? 58 : -26) * Math.PI / 180) - c.face) * Math.min(1, dt * 3); c.root.rotation.y = c.face; } };
  },
  thuyen(g) {
    const s = thuyen(); s.scale.set(2.05, 1.9, 2.9); s.position.set(-.1, -.62, -.10); g.add(s); s.children.filter(m => m.position.x < -.7 && m.position.y > .3).forEach(m => { m.visible = false; }); s.buom[2].visible = false; s.buom[0].position.z = s.buom[1].position.z = -.18;
    const y = -.22; g.add(ol(cyl(.42, .42, .05, '#a5653a', 0, y + .42, .28, 26), .01)); g.add(cyl(.05, .12, .4, '#7a4526', 0, y + .2, .28, 12));
    const am = new THREE.Group(); am.position.set(0, y + .52, .22); g.add(am); const t0 = sph(.10, '#8a3b22', 0, 0, 0, 18); t0.scale.y = .78; am.add(t0); am.add(sph(.022, '#5a2414', 0, .09, 0, 8)); const v = cyl(.014, .022, .12, '#8a3b22', .12, .02, 0, 8); v.rotation.z = -.9; am.add(v); const q = M(new THREE.TorusGeometry(.05, .011, 6, 14), '#8a3b22', -.11, .01, 0); am.add(q);
    for (const x of [-.78, .78]) g.add(ol(cyl(.20, .18, .30, '#e9d3a8', x, y + .15, .22, 18), .01));
    const a = dat(DIENVIEN.lam(g), -.78, .24, 62, y), b = dat(DIENVIEN.k3(g), .78, .24, -58, y); for (const c of [a, b]) { c.sit = true; if (c.suitcase) c.suitcase.visible = false; datMat(c, 'hien'); const k = coc(); k.position.set(0, -.225, .05); c.tayR.add(k); }
    const co2 = coc(); co2.position.set(.16, y + .48, .42); g.add(co2);
    return { nv: [a, b], noi: true, diem: { nguoi: V(-.80, .42, .5), thuyen: V(1.55, .10, .5), tra: V(0, .42, .5), bien: V(2.1, 1.05, -.6) }, buoc(dt, t) { const k = Math.sin(t * .8); a.cuchi = k > .45 ? 'chemieng' : null; b.cuchi = k < -.55 ? 'chemieng' : null; a.nhinDau = k < -.2 ? { x: 0, y: .75 } : null; b.nhinDau = k > .1 ? { x: 0, y: .7 } : null; } };
  },
  khachsan(g) {
    be(g, 5.4, 3.6); g.add(rb(4.6, 2.5, .3, '#f2dcb8', 0, 1.25, -1.4, .04)); g.add(rb(4.8, .14, .5, '#a5402c', 0, 2.52, -1.36, .04)); g.add(rb(1.3, 1.62, .06, '#7a4526', 0, .81, -1.24, .02)); for (const x of [-.31, .31]) { g.add(rb(.54, 1.42, .03, '#a9d8e2', x, .80, -1.20, .02)); g.add(sph(.03, '#f0c27a', x * .24, .78, -1.17, 8)); }
    const mai = M(new THREE.CylinderGeometry(.95, .95, 1.7, 20, 1, true, 0, Math.PI / 2), new THREE.MeshToonMaterial({ side: THREE.DoubleSide, map: canvasTex(32, 256, (k, w, h) => { for (let i = 0; i < 8; i++) { k.fillStyle = i % 2 ? '#fffaf0' : '#c2392b'; k.fillRect(0, i * h / 8, w, h / 8 + 1); } }) }), 0, 1.72, -1.2); mai.rotation.set(0, Math.PI / 2, Math.PI / 2); mai.rotation.set(Math.PI / 2, 0, Math.PI / 2, 'XYZ'); mai.scale.set(.42, 1, .85); g.add(mai);
    const bg = new THREE.Mesh(planeG(1.5, .47), new THREE.MeshBasicMaterial({ transparent: true, map: signTex('酒店', '', { w: 512, h: 160, bg: '#a5402c', fg: '#ffe7b0', edge: '#ffe7b0', zs: 112 }) })); bg.position.set(0, 2.22, -1.235); g.add(bg); for (const x of [-1.55, 1.55]) { g.add(rb(.72, .82, .04, '#8ec9dc', x, 1.35, -1.23, .02)); g.add(rb(.82, .07, .16, '#a5653a', x, .88, -1.17, .02)); for (let i = 0; i < 4; i++) g.add(sph(.08, i % 2 ? '#ff8fa3' : '#5aa86b', x - .27 + i * .18, .97, -1.13, 10)); }
    g.add(rb(1.25, .02, 2.6, '#b3303a', 0, .01, .2, .004)); for (const x of [-.95, .95]) { g.add(cyl(.17, .13, .3, '#c26a45', x, .15, -.95, 16)); for (let i = 0; i < 3; i++) g.add(sph(.24 - i * .05, '#4f9a60', x, .45 + i * .22, -.95, 14)); }
    const k = dat(DIENVIEN.lamgia(g), .62, .15, -38), n = dat(abao('somi', g, { tie: '#c2392b' }), -.55, .15, 52); const va = k.suitcase; n.root.add(va); va.position.set(.36, 0, .02); va.visible = true; k.suitcase = null; n.cuchi = 'keo'; datMat(k, 'hien'); datMat(n, 'vui');
    return { nv: [k, n], diem: { khach: V(.66, .52, .5), cua: V(.0, 1.95, -.9), nv: V(-.62, .52, .5), vali: V(-.45, .32, .9) }, buoc(dt, t, tu) { k.noi = Math.sin(t * .9) > .3 ? .2 : k.noi; if (Math.sin(t * .9) < -.55) n.bow = .5; } };
  },
  sinhnhat(g) {
    be(g, 5.2, 3.6); g.add(ol(cyl(.78, .78, .06, '#fffaf0', 0, .56, .25, 34), .012)); g.add(cyl(.80, .86, .22, '#f2b8a0', 0, .45, .25, 34)); g.add(cyl(.10, .3, .4, '#8a5a34', 0, .2, .25, 16));
    const bn = new THREE.Group(); bn.position.set(0, .60, .25); g.add(bn); bn.add(cyl(.34, .34, .03, '#cfe3ea', 0, 0, 0, 28)); bn.add(ol(cyl(.27, .27, .18, '#fff3e6', 0, .10, 0, 28), .008)); bn.add(cyl(.275, .275, .05, '#e2523d', 0, .06, 0, 28)); bn.add(ol(cyl(.17, .17, .13, '#fff3e6', 0, .255, 0, 24), .008)); for (let i = 0; i < 9; i++) bn.add(sph(.032, '#c2392b', Math.cos(i * .698) * .225, .205, Math.sin(i * .698) * .225, 8)); const lua = []; for (let i = 0; i < 5; i++) { const x = Math.cos(i * 1.257) * .10, z = Math.sin(i * 1.257) * .10; bn.add(cyl(.011, .011, .11, ['#2f6ea5', '#f4b81e', '#1f8a5b'][i % 3], x, .375, z, 6)); const f = new THREE.Mesh(new THREE.SphereGeometry(.018, 8, 8), new THREE.MeshBasicMaterial({ color: '#ffd257' })); f.scale.y = 1.8; f.position.set(x, .455, z); bn.add(f); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.scale.setScalar(.22); s.position.copy(f.position); bn.add(s); lua.push([f, s]); }
    for (const x of [-2.2, 2.2]) g.add(cyl(.035, .045, 2.4, '#8a5a34', x, 1.2, -1.1, 10)); const day = new THREE.Group(); g.add(day); const co = new THREE.BufferGeometry(); co.setAttribute('position', new THREE.Float32BufferAttribute([-.12, 0, 0, .12, 0, 0, 0, -.24, 0], 3)); co.computeVertexNormals(); for (let i = 0; i < 13; i++) { const u = i / 12, m = new THREE.Mesh(co, new THREE.MeshBasicMaterial({ color: ['#e2523d', '#f4b81e', '#1f8a5b', '#2f6ea5'][i % 4], side: THREE.DoubleSide })); m.position.set(lerp(-2.15, 2.15, u), 2.35 - Math.sin(u * Math.PI) * .42, -1.1); day.add(m); }
    const bong = [[-1.95, 1.7, '#e2523d'], [-1.62, 2.02, '#f4b81e'], [1.75, 1.95, '#2f6ea5'], [2.05, 1.6, '#e58aa6']].map(([x, y, c], i) => { const q = new THREE.Group(); q.position.set(x, y, -.75); const s = sph(.24, c, 0, 0, 0, 20); s.scale.y = 1.18; q.add(ol(s, .012)); q.add(cone(.04, .06, c, 0, -.30, 0, 8)); q.add(cyl(.005, .005, 1.1, '#fffaf0', 0, -.85, 0, 4)); g.add(q); return q; });
    const ba = dat(DIENVIEN.ba(g), 0, -.55, 0), a = dat(abao('somi', g), -1.05, -.10, 48), b = dat(DIENVIEN.be(g), 1.12, .28, -58), c = dat(DIENVIEN.chiban(g), .82, -.62, -28); datMat(ba, 'cuoi'); for (const q of [a, b, c]) { datMat(q, 'vui'); q.cuchi = 'chap'; }
    return { nv: [ba, a, b, c], diem: { banh: V(0, .92, .75), ba: V(.02, 1.62, -.4), nha: V(-1.15, .55, .4), vui: V(1.62, 1.18, .3) }, buoc(dt, t) { const v = Math.sin(t * 7) * .02; for (const q of [a, c]) q.cui = v; if (b.joy <= 0 && Math.sin(t * .7) > .85) b.joy = 1.1; bong.forEach((q, i) => { q.rotation.z = Math.sin(t * .9 + i) * .08; }); lua.forEach(([f, s], i) => { const k = 1 + Math.sin(t * 13 + i * 2) * .16; f.scale.y = 1.8 * k; s.scale.setScalar(.22 * k); }); day.children.forEach((m, i) => { m.rotation.x = Math.sin(t * 2 + i * .6) * .25; }); } };
  }
};

export const CACH = 26, GOC = 140, TO = 2.5;
export function taoBe(scene) {
  const kho = {}; let nay = null, tu = 0;
  return {
    dung(k, i) { if (kho[k]) return kho[k]; const g = new THREE.Group(); g.position.set(GOC + i * CACH, .55, 0); g.scale.setScalar(TO); scene.add(g); const q = CANH[k](g); q.g = g; g.visible = false; kho[k] = q; q.nv.forEach(c => { for (let n = 0; n < 5; n++) tick(c, .3); }); return q; },
    mo(k) { if (nay !== k) tu = 0; nay = k; for (const n in kho) kho[n].g.visible = n === k; }, dong() { nay = null; for (const n in kho) kho[n].g.visible = false; },
    diem(k, d, ra) { const q = kho[k]; return ra.copy(q.diem[d]).applyMatrix4(q.g.matrixWorld); },
    buoc(dt, t) { if (!nay) return; tu += dt; const q = kho[nay]; if (!REDUCED) { q.g.position.y = .55 + Math.sin(t * 1.1) * .06; q.g.rotation.z = Math.sin(t * .8) * .010; q.g.rotation.x = Math.sin(t * .63) * .008; } for (const c of q.nv) tick(c, dt); q.buoc(dt, t, tu); }
  };
}
