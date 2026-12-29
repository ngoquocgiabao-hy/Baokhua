/* =====================================================================
   SÓNG THANH ĐIỆU: mỗi câu là một con sóng. Chữ thanh 1 là mặt sóng cao phẳng, thanh 2 sóng dâng, thanh 3 lòng sóng, thanh 4 sóng đổ.
   Thuyền chạy theo mốc từng chữ của giọng mẫu, trò nhìn thuyền mà nói theo.
   ===================================================================== */
import * as THREE from 'three';
import { V3, lerp, clamp, canvasTex, rbox, REDUCED, sparkles } from '../hotel/w-kit.js';
import { thuyen } from './vinh.js';
import { abao, tick } from '../hotel/w-cast.js';

export const MAU = ['#6b7280', '#c2392b', '#b86a00', '#1f8a5b', '#2463b8'];
const HAN = '"BK Kai","Kaiti SC","STKaiti","KaiTi","PingFang SC","Noto Sans CJK SC",serif', VI = '"BK Py","Noto Sans",system-ui,sans-serif';
/** độ cao giọng trong một chữ, u 0..1 */
function caoThanh(th, u, cuoi) { const e = u * u * (3 - 2 * u); switch (th) { case 1: return 1.72; case 2: return lerp(.74, 1.72, Math.pow(u, 1.35)); case 3: return cuoi ? (u < .55 ? lerp(.78, .16, Math.sin(u / .55 * Math.PI / 2)) : lerp(.16, .82, Math.pow((u - .55) / .45, 1.5))) : lerp(.72, .18, Math.sin(Math.min(1, u * 1.4) * Math.PI / 2)); case 4: return lerp(1.86, .22, Math.pow(u, 1.15)); default: return lerp(.86, .62, e); } }
const RONG = 1.46, KHE = .52;

export function taoSong(scene) {
  const g = new THREE.Group(); scene.add(g);
  const U = { t: { value: 0 }, x: { value: -9 }, moc: { value: 0 }, s2: { value: new THREE.Color('#7fd0c4') }, hor: { value: new THREE.Color('#fff') } };
  const vlSong = new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, transparent: true, vertexColors: true,
    vertexShader: `uniform float moc, t; attribute float cao; varying float h, k, X, tr; varying vec3 c, n; float no(float x){ x = clamp(x, 0., 1.); float s = 1.70158; x -= 1.; return x * x * ((s + 1.) * x + s) + 1.; }
      void main(){ vec3 p = position; float q = no(moc * 1.9 - p.x * .055); p.y = p.y * q + sin(p.x * 1.6 + t * 1.8) * .03 * cao; h = p.y; k = cao; X = p.x; c = color; tr = uv.y; n = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`,
    fragmentShader: `uniform float t, x; uniform vec3 s2, hor; varying float h, k, X, tr; varying vec3 c, n;
      void main(){ float lop = k * 9. + sin(X * .8 - t * .9) * .35 + sin(X * 2.1 + t * .5) * .12; float vach = abs(fract(lop) - .5) * 2.; vec3 m = mix(s2 * vec3(.30, .52, .62), s2 * vec3(.80, 1.0, 1.0), smoothstep(0., 1., k)); m = mix(m, m * 1.22 + .05, smoothstep(.35, .95, vach) * .75);
        float vien = pow(1. - abs(n.z), 1.5); m += hor * vien * .30; float qua = smoothstep(x + .05, x - .35, X); m = mix(m, mix(c * 1.12, vec3(1.), smoothstep(.55, 1., vach) * .28), qua * (.46 + .34 * k)); float r = sin(X * 7. + t * 2.2) * .5 + sin(X * 17. - t * 3.1) * .3; float bot = smoothstep(.885 + r * .018, .93 + r * .018, k); m = mix(m, vec3(1.), bot * .95); m = mix(m, vec3(1.), smoothstep(.055 + r * .02, .02 + r * .02, k) * step(.5, tr) * .75);
        gl_FragColor = vec4(m, .95 * smoothstep(0., .10, k + .02));\n#include <colorspace_fragment>\n }` });
  const luoi = new THREE.Mesh(new THREE.BufferGeometry(), vlSong); luoi.renderOrder = 2; luoi.frustumCulled = false; g.add(luoi);
  const tb = thuyen(); tb.scale.setScalar(.62); g.add(tb); const lai = abao('somi', tb, { q: 0 }); lai.root.position.set(1.02, .22, 0); lai.root.rotation.y = lai.face = Math.PI / 2 - .5; lai.root.scale.setScalar(.72); lai.root.traverse(m => { m.castShadow = false; });
  /* thẻ chữ */
  const geoThe = rbox(1.28, 1.56, .10, .10, 3), geoMat = new THREE.PlaneGeometry(1.20, 1.48), lung = new THREE.MeshBasicMaterial({ map: canvasTex(256, 316, (c, w, h) => { c.fillStyle = '#a5402c'; c.fillRect(0, 0, w, h); c.strokeStyle = '#f0c27a'; c.lineWidth = 5; c.strokeRect(16, 16, w - 32, h - 32); c.beginPath(); for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) { c.moveTo(34 + i * 63 + 30, 60 + r * 64); c.arc(34 + i * 63, 60 + r * 64, 30, 0, Math.PI, true); c.moveTo(34 + i * 63 + 16, 60 + r * 64); c.arc(34 + i * 63, 60 + r * 64, 16, 0, Math.PI, true); } c.lineWidth = 4; c.stroke(); }), toneMapped: false });
  const khung = new THREE.MeshLambertMaterial({ color: '#e9d8b4' });
  function matChu(z, p, th, kieu) { return canvasTex(256, 316, (c, w, h) => { c.fillStyle = kieu === 'sai' ? '#ffd9d2' : kieu === 'dung' ? '#fff0b8' : '#fffaf0'; c.fillRect(0, 0, w, h); c.fillStyle = MAU[th]; c.fillRect(0, h - 16, w, 16); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.font = `600 ${p.length > 5 ? 52 : 62}px ${VI}`; c.fillText(p, w / 2, 70); c.fillStyle = '#1d2a30'; c.font = `190px ${HAN}`; c.fillText(z, w / 2, 254); }); }
  let the = [], cau = null, chay = null, xem = 0, an = false, moc = 0, X = [], dai = 1, tamAn = 0;
  const caoTai = x => { if (!X.length) return 0; if (x < X[0].a) return lerp(0, caoThanh(X[0].th, 0), clamp(1 + (x - X[0].a) / 1.1, 0, 1) ** 2 * (3 - 2 * clamp(1 + (x - X[0].a) / 1.1, 0, 1))); const c = X[X.length - 1]; if (x > c.b) { const u = clamp(1 - (x - c.b) / 1.1, 0, 1); return caoThanh(c.th, 1, true) * u * u * (3 - 2 * u); }
    for (let i = 0; i < X.length; i++) { const q = X[i], s = X[i + 1]; if (x <= q.b) return caoThanh(q.th, (x - q.a) / (q.b - q.a), !s); if (s && x < s.a) { const u = (x - q.b) / (s.a - q.b), e = u * u * (3 - 2 * u); return lerp(caoThanh(q.th, 1, false), caoThanh(s.th, 0, !X[i + 2]), e); } } return 0; };
  const mem = x => (caoTai(x - .10) + caoTai(x) * 2 + caoTai(x + .10)) / 4;
  function dung() {
    const x0 = -1.5, x1 = dai + 1.5, nx = Math.round((x1 - x0) * 13), nz = 16, P = [], K = [], A = [], UV = [], I = [], c = new THREE.Color();
    for (let i = 0; i <= nx; i++) { const x = lerp(x0, x1, i / nx), h = mem(x); let q = X.find(q => x < q.b + .15) || X[X.length - 1]; c.set(MAU[q ? q.th : 0]); for (let j = 0; j <= nz; j++) { const u = j <= 6 ? .42 * j / 6 : .42 + .58 * (j - 6) / (nz - 6), s = clamp(u < .42 ? u / .42 : 1 - (u - .42) / .58, 0, 1), hs = u < .42 ? Math.pow(s, 1.9) : Math.pow(s, 1.55); P.push(x, h * hs - .03, lerp(-1.5, 1.75, u) + (u > .42 ? h * .10 * Math.sin((u - .42) / .58 * Math.PI) : 0)); A.push(h > .02 ? hs : 0); UV.push(i / nx, u > .4 ? 1 : 0); K.push(c.r, c.g, c.b); if (i < nx && j < nz) { const a = i * (nz + 1) + j; I.push(a, a + 1, a + nz + 1, a + 1, a + nz + 2, a + nz + 1); } } }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('cao', new THREE.Float32BufferAttribute(A, 1)); q.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); q.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); q.setIndex(I); q.computeVertexNormals(); luoi.geometry.dispose(); luoi.geometry = q;
  }
  const api = {
    g, tb, get dai() { return dai; }, get x() { return xem; }, get dangChay() { return !!chay; }, the: () => the,
    /** đặt câu: ds từ tach() */
    dat(ds, dau = {}) {
      for (const q of the) { g.remove(q.o); for (const k in q.tex) q.tex[k].dispose(); q.mat.dispose(); } the = []; X = []; let x = 0; cau = ds;
      ds.forEach((c, i) => { if (i && ds[i - 1].m !== c.m) x += KHE; X.push({ a: x + .10, b: x + RONG - .16, th: c.th }); const o = new THREE.Group(), tex = { thuong: matChu(c.z, c.p, c.th) }, mat = new THREE.MeshBasicMaterial({ map: tex.thuong, toneMapped: false }); o.add(new THREE.Mesh(geoThe, khung)); const f = new THREE.Mesh(geoMat, mat); f.position.z = .056; o.add(f); const l = new THREE.Mesh(geoMat, lung); l.position.z = -.056; l.rotation.y = Math.PI; o.add(l); o.position.set(x + RONG / 2, 7, -.9); f.userData.chu = l.userData.chu = i; g.add(o);
        the.push({ o, f, l, tex, mat, c, i, x: x + RONG / 2, y: 7, vy: 0, ry: an ? Math.PI : 0, vr: 0, s: 1, kieu: 'thuong', tre: .15 + i * .045, noi: 0 }); x += RONG; });
      dai = x; dung(); moc = 0; U.x.value = -9; xem = -1.3; chay = null; for (const i of dau.sai || []) api.dau(i, 'sai'); for (const i of dau.dung || []) api.dau(i, 'dung');
    },
    dau(i, kieu) { const q = the[i]; if (!q) return; if (kieu !== 'thuong' && !q.tex[kieu]) q.tex[kieu] = matChu(q.c.z, q.c.p, q.c.th, kieu); if (kieu === 'dung' && q.kieu === 'sai') { q.vy = 3; q.vr += 9; sparkles(g.position.x + q.x, q.y, .3, 10, .7, .34); } if (kieu === 'sai') q.vy = -4; q.kieu = kieu; q.mat.map = q.tex[kieu]; q.mat.needsUpdate = true; },
    che(k) { an = k; }, get an() { return an; },
    /** cho thuyền chạy; m = [[t0,t1]…] mốc giây từng chữ; gio(): đang ở giây nào */
    chay(m, gio, tu = 0, den = m.length) { chay = { m, gio, tu, den }; },
    dung_() { chay = null; }, ve() { chay = null; xem = -1.3; },
    chon(ray) { const r = ray.intersectObjects(the.flatMap(q => [q.f, q.l]), false)[0]; return r ? r.object.userData.chu : null; },
    buoc(dt, V) {
      U.t.value += REDUCED ? 0 : dt; U.s2.value.copy(V.U.s2.value); U.hor.value.copy(V.U.hor.value); moc = Math.min(3, moc + dt * (REDUCED ? 9 : 1)); U.moc.value = moc;
      let dich = xem, dang = -1;
      if (chay) { const t = chay.gio(), m = chay.m; for (let i = chay.tu; i < chay.den; i++) { if (t >= m[i][0] - .03) { dang = i; const q = X[i], s = i + 1 < chay.den ? m[i + 1][0] : m[i][1], u = clamp((t - m[i][0]) / Math.max(.05, m[i][1] - m[i][0]), 0, 1), kh = clamp((t - m[i][1]) / Math.max(.05, s - m[i][1]), 0, 1); dich = lerp(q.a, q.b, u); if (i + 1 < chay.den && t > m[i][1]) dich = lerp(q.b, X[i + 1].a, kh); } } if (dang < 0) dich = X[chay.tu].a - .5 * clamp((m[chay.tu][0] - t) * 2, 0, 1); }
      xem = lerp(xem, dich, 1 - Math.exp(-dt * 16)); U.x.value = xem <= X[0]?.a - .2 ? -9 : xem;
      const no = clamp(moc * 1.9 - xem * .055, 0, 1), y = mem(xem) * no, d = (mem(xem + .3) - mem(xem - .3)) / .6 * no; tb.position.set(xem, y + Math.sin(U.t.value * 1.7) * .03 - .02, .12); tb.rotation.z = lerp(tb.rotation.z, Math.atan(d) * .62, 1 - Math.exp(-dt * 12)); tb.rotation.x = Math.sin(U.t.value * 1.3) * .04; tick(lai, dt); lai.noi = chay ? .3 : 0;
      for (const q of the) { q.tre -= dt; if (q.tre > 0 && !REDUCED) { q.o.position.y = 9; continue; } const Y = 3.42 + (q.i === dang ? .22 : 0) + (q.kieu === 'sai' ? -.30 : 0) + Math.sin(U.t.value * 1.1 + q.i * .7) * .025; q.vy += ((Y - q.y) * 90 - q.vy * 13) * dt; q.y += q.vy * dt; const R = an && q.i !== dang ? Math.PI : 0; q.vr += ((R - q.ry) * 70 - q.vr * 12) * dt; q.ry += q.vr * dt; q.s = lerp(q.s, q.i === dang ? 1.16 : 1, 1 - Math.exp(-dt * 14)); q.o.position.set(q.x, q.y, -.9 + (q.i === dang ? .35 : 0)); q.o.rotation.set(-.05, q.ry, q.kieu === 'sai' ? .10 : 0); q.o.scale.setScalar(q.s); }
      return dang;
    }
  };
  return api;
}
