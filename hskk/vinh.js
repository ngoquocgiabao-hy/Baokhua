/* =====================================================================
   VỊNH HẠ LONG: trời, biển, đảo đá, thuyền buồm nâu. Cả buổi học là một ngày trên vịnh:
   sáng sớm (nhắc lại) → trưa (xem tranh) → chiều (trả lời, mặt trời là đồng hồ) → tối (thả đèn kết quả).
   Sửa màu từng buổi ở GIO.
   ===================================================================== */
import * as THREE from 'three';
import { V3, rng, lerp, clamp, sstep, rb, cyl, canvasTex, REDUCED } from '../hotel/w-kit.js';

/* top/hor: trời trên/chân trời · s1/s2: biển sâu/nông · nang: màu nắng · cao/huong: độ cao và hướng mặt trời · da: ánh lên đá · hm: [trời, đất, độ sáng, độ nắng] */
export const GIO = {
  sang: { top: '#7fb0cf', hor: '#ffd9c0', s1: '#1f7480', s2: '#86d6ca', nang: '#ffe0b0', cao: .20, huong: -.55, da: '#fff4ec', hm: ['#f4f2f2', '#8fb4b4', 1.8, 1.7] },
  trua: { top: '#3f9ad6', hor: '#d9f1f2', s1: '#0f7a86', s2: '#79dccb', nang: '#fff6dd', cao: .75, huong: -.9, da: '#ffffff', hm: ['#ffffff', '#a8c8bd', 1.85, 1.9] },
  chieu: { top: '#5577b4', hor: '#ffc39c', s1: '#21607c', s2: '#d9a08e', nang: '#ffb060', cao: .135, huong: .10, da: '#cdb6cc', hm: ['#ffe6d2', '#8a7d94', 1.6, 1.7] },
  toi: { top: '#122a4a', hor: '#5a7fa0', s1: '#0e2f42', s2: '#3b8290', nang: '#cfe0ff', cao: .42, huong: .5, da: '#7f9cc0', hm: ['#a9c4ea', '#30455a', 1.15, .8] }
};
const NOISE = `float h2(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1., 0.)), f.x), mix(h2(i + vec2(0., 1.)), h2(i + vec2(1.)), f.x), f.y); }`;

export function taoVinh(scene) {
  const C = c => new THREE.Color(c), U = { top: { value: C('#fff') }, hor: { value: C('#fff') }, s1: { value: C('#fff') }, s2: { value: C('#fff') }, nang: { value: C('#fff') }, da: { value: C('#fff') }, mt: { value: new V3(0, 1, 0) }, t: { value: 0 }, toi: { value: 0 } };
  const hemi = new THREE.HemisphereLight('#fff', '#999', 1.7), nang = new THREE.DirectionalLight('#fff', 1.8);
  nang.castShadow = true; nang.shadow.mapSize.set(1024, 1024); nang.shadow.bias = -.0012; nang.shadow.normalBias = .03; nang.shadow.radius = 3; Object.assign(nang.shadow.camera, { left: -9, right: 9, top: 9, bottom: -6, near: 1, far: 50 });
  scene.add(hemi, nang, nang.target); scene.fog = new THREE.Fog('#fff', 45, 290);

  /* trời */
  const troi = new THREE.Mesh(new THREE.SphereGeometry(500, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: U,
    vertexShader: 'varying vec3 d; void main(){ d = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.); gl_Position = p.xyww; }',
    fragmentShader: `varying vec3 d; uniform vec3 top, hor, nang, mt; uniform float t, toi; ${NOISE}
      void main(){ vec3 r = normalize(d); float y = max(r.y, 0.); vec3 c = mix(hor, top, pow(smoothstep(0., .62, y), .72));
        float s = max(dot(r, mt), 0.); c += nang * (pow(s, 7.) * .20 + pow(s, 90.) * .35); c = mix(c, mix(nang, vec3(1.), .55), smoothstep(.99875, .99925, s));
        vec2 q = r.xz / (y + .16) * vec2(.9, 2.6) + vec2(t * .006, 0.); float m = n2(q) * .55 + n2(q * 2.3 + 7.) * .3 + n2(q * 5.1) * .15; m = smoothstep(.52, .85, m) * smoothstep(.02, .22, y);
        c = mix(c, mix(hor, vec3(1.), .5 - toi * .4) + nang * pow(s, 4.) * .3, m * (.62 - toi * .4));
        if (toi > .01) { vec2 gp = r.xy * 150. / (.6 + r.z * r.z), g = floor(gp); float k = h2(g); c += vec3(step(.9955, k) * smoothstep(.34, .06, length(fract(gp) - .5)) * 1.3 * toi * smoothstep(.12, .4, y) * (.5 + .5 * sin(t * 2. + k * 900.))); }
        gl_FragColor = vec4(c, 1.);\n#include <colorspace_fragment>\n }` })); troi.renderOrder = -10; troi.frustumCulled = false; scene.add(troi);

  /* biển: một tấm phẳng, sóng nằm trong mã tô nên rất nhẹ */
  const bien = new THREE.Mesh(new THREE.PlaneGeometry(1000, 1000), new THREE.ShaderMaterial({ uniforms: U,
    vertexShader: 'varying vec3 w; void main(){ vec4 p = modelMatrix * vec4(position, 1.); w = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
    fragmentShader: `varying vec3 w; uniform vec3 top, hor, s1, s2, nang, mt; uniform float t; ${NOISE}
      float cao(vec2 p){ return n2(p * .55 + vec2(t * .28, t * .10)) + n2(p * 1.35 - vec2(t * .22, -t * .30)) * .45 + n2(p * 3.4 + vec2(-t * .5, t * .3)) * .16; }
      void main(){ vec3 v = cameraPosition - w; float D = length(v); v /= D; float g = 1. / (1. + D * .035); vec2 e = vec2(.12, 0.); vec2 p = w.xz;
        float a = cao(p), dx = cao(p + e) - a, dz = cao(p + e.yx) - a; vec3 n = normalize(vec3(-dx * 1.9 * g, 1., -dz * 1.9 * g));
        float f = pow(1. - max(dot(n, v), 0.), 3.); vec3 r = reflect(-v, n); r.y = abs(r.y);
        vec3 tr = mix(hor, top, pow(smoothstep(0., .62, r.y), .72)); vec3 c = mix(mix(s1, s2, smoothstep(.55, 1.35, a) * .55 + .12), tr, clamp(f * .85 + .10, 0., 1.));
        float s = max(dot(r, mt), 0.); c += nang * (pow(s, 260.) * 1.4 + pow(s, 26.) * .16);
        c = mix(c, hor, smoothstep(70., 330., D) * .92); gl_FragColor = vec4(c, 1.);\n#include <colorspace_fragment>\n }` })); bien.rotation.x = -Math.PI / 2; scene.add(bien);

  /* đảo đá vôi: chân thắt vì nước ăn, vách dựng, đỉnh phủ cây */
  const R = rng(77), kieu = [];
  const goc6 = Array.from({ length: 6 }, () => [1.0 + R() * .9, R() * 9, R() > .45]);
  for (let k = 0; k < 12; k++) {   // 6 dáng, mỗi dáng một bản kỹ cho đảo gần và một bản nhẹ cho đảo xa
    const nu = k < 6 ? 48 : 26, nv = k < 6 ? 28 : 15, [H, ph, hai] = goc6[k % 6], P = [], K = [], I = [], cl = C('#fff');
    const no = (x, y, s) => { const f = (a, b) => { const q = Math.sin(a * 12.9898 + b * 78.233 + ph * 3) * 43758.5453; return q - Math.floor(q); }, X = x * s, Y = y * s, i = Math.floor(X), j = Math.floor(Y), u = X - i, v = Y - j, U_ = u * u * (3 - 2 * u), V_ = v * v * (3 - 2 * v), W = q => ((q % s) + s) % s; return lerp(lerp(f(W(i), j), f(W(i + 1), j), U_), lerp(f(W(i), j + 1), f(W(i + 1), j + 1), U_), V_); };
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const u = i / nu, v = j / nv, a = u * Math.PI * 2, tay = no(u, v * .35, 9), nho = no(u, v * 1.4, 16);
      let r = v < .06 ? lerp(.80, .72, v / .06) : v < .14 ? lerp(.72, .98, (v - .06) / .08) : Math.pow(Math.max(0, 1 - Math.pow((v - .14) / .86, 2.3)), .62) * .98;
      r *= .80 + tay * .34 + (nho - .5) * .16 + (no(u, v * 3.2, 34) - .5) * .09; const y = (v - .02) * H * (1 + (hai ? .16 * Math.sin(a + ph) : .12 * Math.sin(a * 2 + ph)) * v);
      const x = Math.cos(a) * r * (.72 + .2 * Math.sin(ph)), z = Math.sin(a) * r * .62; P.push(x, y, z);
      const cay = clamp(sstep(.50, .78, v + (nho - .5) * .55 + (tay - .5) * .4), 0, 1), dam = .72 + nho * .28 + (no(u, v * .5, 40) - .5) * .5 - (v < .1 ? .32 : 0); cl.set('#d6d3ca').multiplyScalar(dam).lerp(C('#3f8558').multiplyScalar(.62 + nho * .75), cay); K.push(cl.r, cl.g, cl.b);
      if (j < nv && i < nu) { const q = j * (nu + 1) + i; I.push(q, q + nu + 1, q + 1, q + 1, q + nu + 1, q + nu + 2); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.setIndex(I); g.computeVertexNormals(); kieu.push(g);
  }
  const vlDa = new THREE.MeshLambertMaterial({ vertexColors: true, color: '#fff' }), dao = [], M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new V3(0, 1, 0);
  const cho = Array.from({ length: 12 }, () => []); let dem = 0;
  for (let x = -130; x < 430; x += 8 + R() * 8) for (const [z0, z1, s0, s1] of [[-46, -66, 3.6, 6.5], [-84, -130, 7, 13], [-150, -230, 13, 25]]) { if (R() < .36) continue; const z = lerp(z0, z1, R()), s = lerp(s0, s1, R()); if (x > 262 && x < 346 && z > -80 || x > 288 && x < (z > -140 ? 348 : 378)) continue; cho[dem++ % 6 + (z > -80 ? 0 : 6)].push([x + (R() - .5) * 10, z, s, R() * 6.28, .8 + R() * .75]); }
  cho.forEach((ds, k) => { if (!ds.length) return; const m = new THREE.InstancedMesh(kieu[k], vlDa, ds.length); ds.forEach(([x, z, s, a, c], i) => m.setMatrixAt(i, M4.compose(new V3(x, -.05 * s, z), Q.setFromAxisAngle(Y, a), new V3(s, s * c, s)))); m.computeBoundingSphere(); m.receiveShadow = false; scene.add(m); dao.push(m); });

  /* thuyền buồm nâu nhỏ xa xa, chim */
  const xa = []; for (let i = 0; i < 6; i++) { const b = thuyen(true); b.scale.setScalar(1.5 + R() * .5); b.position.set(-40 + i * 66 + R() * 20, 0, -36 - R() * 12); b.rotation.y = R() > .5 ? 0 : Math.PI; scene.add(b); xa.push({ b, v: (b.rotation.y ? -1 : 1) * (.25 + R() * .25), p: R() * 6 }); }
  const chim = []; const gC = new THREE.BufferGeometry(); gC.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, -.5, .16, -.1, -.12, 0, .14, 0, 0, 0, .12, 0, .14, .5, .16, -.1], 3)); const mC = new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.DoubleSide, fog: true }); for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(gC, mC); m.scale.setScalar(1.1); scene.add(m); chim.push(m); }

  /* pha màu giữa các buổi */
  const nay = {}, dat = g => { for (const k of ['top', 'hor', 's1', 's2', 'nang', 'da']) nay[k] = C(g[k]); nay.cao = g.cao; nay.huong = g.huong; nay.h0 = C(g.hm[0]); nay.h1 = C(g.hm[1]); nay.hs = g.hm[2]; nay.ns = g.hm[3]; nay.toi = g === GIO.toi ? 1 : 0; };
  dat(GIO.sang); let dich = GIO.sang, caoRieng = null;
  const c1 = C('#fff');
  return {
    U, nang, lech: 0, thap: 1, buoi(t, lien) { dich = GIO[t]; caoRieng = null; if (lien) dat(dich); },
    /** mặt trời làm đồng hồ: k 1 → 0 là từ trên cao tới chạm biển */
    matTroi(k) { caoRieng = k == null ? null : lerp(.012, GIO.chieu.cao, k); },
    buoc(dt, cam, tam) {
      const k = 1 - Math.exp(-dt * 1.5); U.t.value += REDUCED ? 0 : dt;
      for (const n of ['top', 'hor', 's1', 's2', 'nang', 'da']) nay[n].lerp(c1.set(dich[n]), k); nay.cao = lerp(nay.cao, (caoRieng == null ? dich.cao : caoRieng) * (dich === GIO.chieu ? this.thap : 1), k); nay.huong = lerp(nay.huong, dich.huong + (dich === GIO.chieu ? this.lech : 0), k); nay.h0.lerp(c1.set(dich.hm[0]), k); nay.h1.lerp(c1.set(dich.hm[1]), k); nay.hs = lerp(nay.hs, dich.hm[2], k); nay.ns = lerp(nay.ns, dich.hm[3], k); nay.toi = lerp(nay.toi, dich === GIO.toi ? 1 : 0, k);
      for (const n of ['top', 'hor', 's1', 's2', 'nang', 'da']) U[n].value.copy(nay[n]); U.toi.value = nay.toi;
      U.mt.value.set(Math.sin(nay.huong), nay.cao, -Math.cos(nay.huong)).normalize(); scene.fog.color.copy(nay.hor); vlDa.color.copy(nay.da);
      hemi.color.copy(nay.h0); hemi.groundColor.copy(nay.h1); hemi.intensity = nay.hs; nang.color.copy(nay.nang); nang.intensity = nay.ns;
      /* mặt trời ở sau lưng vịnh, nhưng người và bè được chiếu từ phía máy quay cho rõ mặt */
      nang.target.position.copy(tam); nang.position.copy(tam).add(c1v.set(-7, 13, 12));
      bien.position.set(cam.position.x, 0, cam.position.z - 200); troi.position.copy(cam.position);
      const t = U.t.value; for (const x of xa) { x.b.position.x += x.v * dt; if (Math.abs(x.b.position.x - cam.position.x) > 190) x.b.position.x -= Math.sign(x.v) * 370; x.b.position.y = Math.sin(t * .9 + x.p) * .06; x.b.rotation.z = Math.sin(t * .7 + x.p) * .03; }
      chim.forEach((m, i) => { const a = t * .13 + i * .22, r = 24 + (i % 3) * 3; m.position.set(cam.position.x - 6 + Math.cos(a) * r, 13 + (i % 4) * 1.1 + Math.sin(t * .6 + i), -30 + Math.sin(a) * 9); m.rotation.y = -a + Math.PI; m.scale.y = 1.1 + Math.sin(t * 7 + i * 2) * 1.1; m.visible = nay.toi < .5; });
    }
  };
}
const c1v = new V3();

/** thuyền buồm nâu Hạ Long; nho: bản xa, ít chi tiết */
export function thuyen(nho) {
  const g = new THREE.Group(), n = 14, P = [], I = [], prof = [[-1, 0], [-.92, -.26], [-.5, -.46], [0, -.5], [.5, -.46], [.92, -.26], [1, 0]];
  for (let i = 0; i <= n; i++) { const u = i / n, x = lerp(-1.5, 1.6, u), w = .46 * Math.pow(Math.sin(Math.PI * clamp(u * .84 + .14, 0, 1)), .55) + .01, len = .30 + .34 * Math.pow(Math.abs(u - .42) * 1.75, 2.4); for (const [a, b] of prof) P.push(x + b * (u > .5 ? -.35 * (u - .5) : 0), len + b * .8, a * w * (1 + b * .3)); }
  const m = prof.length; for (let i = 0; i < n; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j; I.push(a, a + 1, a + m, a + m, a + 1, a + m + 1); }
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); bg.setIndex(I); bg.computeVertexNormals();
  const vo = new THREE.Mesh(bg, new THREE.MeshLambertMaterial({ color: '#7a4526', side: THREE.DoubleSide })); g.add(vo);
  const san = new THREE.Shape(); for (let i = 0; i <= n; i++) { const u = i / n, x = lerp(-1.46, 1.5, u), w = .43 * Math.pow(Math.sin(Math.PI * clamp(u * .84 + .14, 0, 1)), .55); i ? san.lineTo(x, w) : san.moveTo(x, w); } for (let i = n; i >= 0; i--) { const u = i / n; san.lineTo(lerp(-1.46, 1.5, u), -.43 * Math.pow(Math.sin(Math.PI * clamp(u * .84 + .14, 0, 1)), .55)); }
  const sg = new THREE.ShapeGeometry(san); sg.rotateX(-Math.PI / 2); const sm = new THREE.Mesh(sg, new THREE.MeshLambertMaterial({ color: '#c08a55', side: THREE.DoubleSide })); sm.position.y = .20; g.add(sm);
  /* buồm cánh dơi: mép sau cong theo nan */
  const buom = (x, w, h, y0) => { const nx = 8, ny = 14, p = [], uv = [], id = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const v = j / ny, u = i / nx, rong = w * (1 - .42 * v * v) * (1 + .035 * Math.abs(Math.sin(v * Math.PI * 6)) * u), xx = -rong * .28 + rong * u + v * w * .10; p.push(xx, y0 + v * h * (1 + u * .10 * (1 - v)), Math.sin(u * Math.PI) * .13 * (1 - v * .5)); uv.push(u, v); if (i < nx && j < ny) { const a = j * (nx + 1) + i; id.push(a, a + 1, a + nx + 1, a + 1, a + nx + 2, a + nx + 1); } }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); q.setIndex(id); q.computeVertexNormals(); const b = new THREE.Mesh(q, vlBuom()); b.position.x = x; b.rotation.y = -.16; g.add(b); const cot = cyl(.022, .03, h + .5, '#5a3420', x, y0 + h / 2, 0, 6); cot.castShadow = false; g.add(cot); return b; };
  g.buom = [buom(.62, .92, 1.25, .50), buom(-.28, 1.2, 1.62, .52)]; if (!nho) g.buom.push(buom(-1.12, .62, .92, .58));
  if (!nho) { g.add(rb(.62, .20, .44, '#e9d3a8', -.82, .40, 0, .05)); g.add(rb(.72, .05, .54, '#a5402c', -.82, .53, 0, .02)); }
  return g;
}
let VB; function vlBuom() { return VB || (VB = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, emissive: '#5a1f0c', emissiveIntensity: .55, map: canvasTex(128, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#a84a22'); g.addColorStop(1, '#d9763a'); c.fillStyle = g; c.fillRect(0, 0, w, h); for (let i = 0; i <= 6; i++) { c.fillStyle = '#6d2c14'; c.fillRect(0, i * h / 6 - 3, w, 5); c.fillStyle = 'rgba(255,210,150,.22)'; c.fillRect(0, i * h / 6 + 3, w, 10); } }) })); }
