/* =====================================================================
   NHÂN VẬT TẠC KỸ (v10 · 27/12/2026) – thay cho chibi() quả cầu ở mọi chỗ nhìn gần
   Đầu có gò má, cằm, mũi, tai; tóc xếp từng lọn; bàn tay có ngón; khuỷu tay và đầu gối gập thật; mặt diễn bằng w-mat.js.
     nguoi(o, parent)   o nhận đủ tuỳ chọn cũ của chibi() (skin, hair, shirt, pants, bun, twin, hat, helm, non, glasses, bag, suitcase…)
                        cộng thêm: toc (kiểu tóc), ao (kiểu áo), nu, gia, mong, mi, son, ruoi, rau, cao, q (0 nhẹ, 1 kỹ)
   Trả về đúng bộ khớp như chibi() nên walk(), faceTo(), w-phim.js, w-lobby.js dùng tiếp không phải sửa.
   Tay chân điều khiển bằng ĐÍCH BÀN TAY (giải khuỷu tay bằng hình học), nên cử chỉ nào cũng chạm đúng chỗ.
   ===================================================================== */
import * as THREE from 'three';
import { V3, clamp, lerp, sstep, rng, INK, rb, cyl, ol, put, datNguoi } from './w-kit.js';
import { vatLieuNguoi, vatLieuMat, vienNguoi, taoGuong, buocMat } from './w-mat.js';

const PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, gau = (...a) => Math.exp(-a.reduce((s, x) => s + x * x, 0));
const mau = {}, C = c => mau[c] || (mau[c] = new THREE.Color(c));
const pha = (a, b, k) => '#' + C(a).clone().lerp(C(b), k).getHexString();
const VAI_ = 0, DA = 1, TOC = 2, BONG = 3;   // loại bề mặt

/* ---------- máy nặn: gom mọi mảng của một khớp thành một lưới ---------- */
class Khoi {
  constructor() { this.p = []; this.n = []; this.c = []; this.l = []; this.i = []; }
  /** mặt cong khép vòng theo u, f(u,v) → [x,y,z]; mau: '#hex' hoặc (u,v,x,y,z) → '#hex' */
  mat(nu, nv, f, col, loai = 0, ma = null) {
    const b = this.p.length / 3, P = [], v = new V3();
    for (let j = 0; j <= nv; j++) for (let i = 0; i < nu; i++) { const q = f(i / nu, j / nv); v.set(q[0], q[1], q[2]); if (ma) v.applyMatrix4(ma); P.push(v.x, v.y, v.z); const c = C(typeof col === 'function' ? col(i / nu, j / nv, v.x, v.y, v.z) : col); this.c.push(c.r, c.g, c.b); this.l.push(loai); }
    const I = []; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * nu + i, d = j * nu + (i + 1) % nu, e = a + nu, g = d + nu; I.push(a, e, d, d, e, g); }
    let vol = 0, cx = 0, cy = 0, cz = 0; const m = P.length / 3; for (let k = 0; k < m; k++) { cx += P[k * 3]; cy += P[k * 3 + 1]; cz += P[k * 3 + 2]; } cx /= m; cy /= m; cz /= m;
    const N = new Float32Array(P.length), t = (a, d, e) => { const ax = P[a * 3], ay = P[a * 3 + 1], az = P[a * 3 + 2], ux = P[d * 3] - ax, uy = P[d * 3 + 1] - ay, uz = P[d * 3 + 2] - az, wx = P[e * 3] - ax, wy = P[e * 3 + 1] - ay, wz = P[e * 3 + 2] - az, x = uy * wz - uz * wy, y = uz * wx - ux * wz, z = ux * wy - uy * wx; vol += (ax - cx) * x + (ay - cy) * y + (az - cz) * z; for (const q of [a, d, e]) { N[q * 3] += x; N[q * 3 + 1] += y; N[q * 3 + 2] += z; } };
    for (let k = 0; k < I.length; k += 3) t(I[k], I[k + 1], I[k + 2]);
    /* hai đầu chụm lại một điểm: dùng chung pháp tuyến */
    for (const j of [0, nv]) { let x = 0, y = 0, z = 0, r = 0; const o = j * nu; for (let i = 0; i < nu; i++) { x += N[(o + i) * 3]; y += N[(o + i) * 3 + 1]; z += N[(o + i) * 3 + 2]; r = Math.max(r, Math.hypot(P[(o + i) * 3] - P[o * 3], P[(o + i) * 3 + 1] - P[o * 3 + 1], P[(o + i) * 3 + 2] - P[o * 3 + 2])); } if (r < 1e-4) for (let i = 0; i < nu; i++) { N[(o + i) * 3] = x; N[(o + i) * 3 + 1] = y; N[(o + i) * 3 + 2] = z; } }
    const s = vol < 0 ? -1 : 1; for (let k = 0; k < m; k++) { const l = s / (Math.hypot(N[k * 3], N[k * 3 + 1], N[k * 3 + 2]) || 1); this.n.push(N[k * 3] * l, N[k * 3 + 1] * l, N[k * 3 + 2] * l); }
    for (const x of P) this.p.push(x); for (let k = 0; k < I.length; k += 3) if (s > 0) this.i.push(I[k] + b, I[k + 1] + b, I[k + 2] + b); else this.i.push(I[k] + b, I[k + 2] + b, I[k + 1] + b);
    return this;
  }
  /** khối bầu dục (mũ 1 tròn, >1 vuông vức dần) */
  bau(x, y, z, a, b, c, col, loai, o = {}) { const e = 1 / (o.vuong || 1), g = t => Math.sign(t) * Math.pow(abs(t), e), ma = new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0)), new V3(1, 1, 1)); return this.mat(o.nu || 14, o.nv || 9, (u, v) => { const A = u * 2 * PI, B = v * PI; return [a * g(sin(B)) * g(cos(A)), b * g(cos(B)), c * g(sin(B)) * g(sin(A))]; }, col, loai, ma); }
  /** ống theo đường cong qua các điểm; r(t) → [nửa rộng, nửa dày]; ref: hướng mặt dẹt nhìn ra (điểm → véc-tơ) */
  ong(ds, r, col, loai, o = {}) {
    const cr = ds.length === 2 ? new THREE.LineCurve3(ds[0], ds[1]) : new THREE.CatmullRomCurve3(ds, false, 'centripetal'), nv = o.nv || 8, nu = o.nu || 8, F = [];
    let cu = null; for (let j = 0; j <= nv; j++) { const t = o.deu ? j / nv : .5 - .5 * cos(PI * j / nv), p = ds.length === 2 ? cr.getPoint(t) : cr.getPoint(t), T = cr.getTangent(t).normalize(); let w = o.ref ? o.ref(p, t) : cu || (abs(T.y) > .9 ? new V3(0, 0, 1) : new V3(0, 1, 0)); w = w.clone().addScaledVector(T, -w.dot(T)); if (w.lengthSq() < 1e-8) w = cu ? cu.clone() : new V3(1, 0, 0); w.normalize(); cu = w; F.push([p, new V3().crossVectors(T, w).normalize(), w, r(t)]); }
    return this.mat(nu, nv, (u, v) => { const [p, s, w, q] = F[Math.round(v * nv)], a = u * 2 * PI, x = cos(a) * q[0], y = sin(a) * q[1]; return [p.x + s.x * x + w.x * y, p.y + s.y * x + w.y * y, p.z + s.z * x + w.z * y]; }, col, loai);
  }
  /** thân tiện: các vòng [y, rộng, sâu, dz] */
  tien(ds, col, loai, o = {}) {
    const n = ds.length - 1, nv = o.nv || n * 2, L = v => { const x = v * n, i = Math.min(n - 1, x | 0), t = x - i, a = ds[Math.max(0, i - 1)], b = ds[i], c = ds[i + 1], d = ds[Math.min(n, i + 2)]; return b.map((_, k) => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t)); }, e = 1 / (o.vuong || 1.12), g = t => Math.sign(t) * Math.pow(abs(t), e);
    return this.mat(o.nu || 20, nv, (u, v) => { const q = L(v), a = u * 2 * PI; return [g(cos(a)) * q[1] * (o.gon ? 1 + o.gon * sin(a * (o.nep || 9)) * v0(v) : 1), q[0], g(sin(a)) * q[2] * (o.gon ? 1 + o.gon * sin(a * (o.nep || 9)) * v0(v) : 1) + (q[3] || 0)]; }, col, loai);
    function v0(v) { return Math.max(0, 1 - v * 2.2); }
  }
  luoi() { const g = new THREE.BufferGeometry(), F = Float32Array; g.setAttribute('position', new THREE.BufferAttribute(new F(this.p), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new F(this.n), 3)); g.setAttribute('color', new THREE.BufferAttribute(new F(this.c), 3)); g.setAttribute('loai', new THREE.BufferAttribute(new F(this.l), 1)); g.setIndex(this.i); g.computeBoundingSphere(); return g; }
}
const v3 = (x, y, z) => new V3(x, y, z);
const tron = (r1, r2, L) => t => { const s = t * L, r = lerp(r1, r2, t); let k = 1; if (s < r1) k = Math.sqrt(Math.max(0, 1 - ((r1 - s) / r1) ** 2)); if (L - s < r2) k = Math.min(k, Math.sqrt(Math.max(0, 1 - ((r2 - L + s) / r2) ** 2))); return [r * k, r * k]; };
const nang = (a, b, r1, r2) => { const d = b.clone().sub(a).normalize(); return [[a.clone().addScaledVector(d, -r1), b.clone().addScaledVector(d, r2)], tron(r1, r2, a.distanceTo(b) + r1 + r2)]; };

/* ---------- hình đầu ---------- */
const TAM = v3(0, .30, 0);
function hinhDau(o) { return Object.assign({ rx: .306, tren: .362, duoi: .328, truoc: .304, sau: .330, ham: .13, cam: .040, ma: .022, mui: .028, thon: 1 }, o.nu ? { rx: .302, ham: .19, ma: .026, mui: .022, cam: .036, duoi: .318 } : {}, o.gia ? { ham: .10, ma: .030, mui: .034 } : {}, o.be ? { ham: .20, ma: .036, mui: .020, cam: .012, duoi: .300 } : {}, o.dau || {}); }
function bmDau(d, H, chiTiet = true) {
  const x = d.x, y = d.y, z = d.z; let px = x * H.rx, py = y * (y > 0 ? H.tren : H.duoi), pz = z * (z > 0 ? H.truoc : H.sau);
  if (y < 0) { const t = Math.pow(-y, 2.3); px *= 1 - H.ham * t * 1.2; pz *= 1 - .16 * t; pz += H.cam * t * sstep(-.3, .3, z + .25) * 1.9; }
  if (z > 0) { const m = gau((abs(px) - .188) / .085, (py + .128) / .07) * H.ma; px += Math.sign(px) * m * .7; pz += m * .8; pz -= gau((abs(px) - .137) / .078, (py + .02) / .062) * .013; if (chiTiet) { pz += gau(px / .025, (py + .093) / .026) * H.mui + gau(px / .020, (py + .045) / .05) * H.mui * .28 + gau(px / .07, (py + .19) / .045) * .004; } }
  return v3(px, py, pz).add(TAM);
}
const huong = (ph, th) => v3(sin(th) * sin(ph), cos(th), sin(th) * cos(ph));

/* ---------- tóc: mỗi lọn là một dải dày, nhọn đuôi, áp theo đầu ---------- */
function lamToc(K, o, H, q) {
  const mt = pha(o.hair, '#4a5078', C(o.hair).getHSL({}).l < .16 ? .13 : 0), R = rng(7 + (o.hat ? 3 : 0)), nu = q ? 9 : 6, nv = q ? 14 : 7, toi = pha(mt, '#120a14', .28), sang = pha(mt, C(mt).getHSL({}).l > .6 ? '#ffffff' : '#a8a2b4', .17);
  const S = (ph, th, l = 0) => { const d = huong(ph, th); return bmDau(d, H, false).add(d.multiplyScalar(l)); };
  const ra = p => p.clone().sub(TAM).setY((p.y - TAM.y) * .55);
  /** ds: các điểm [φ, θ, nhô] hoặc V3 · w rộng · day dày · g độ thu gốc */
  const lon = (ds, w, day = .42, g = .62, duoi = .85) => { const P = ds.map(a => a.isVector3 ? a : S(a[0], a[1], a[2])); K.ong(P, t => { const k = t < .42 ? lerp(g, 1, sin(t / .42 * PI / 2)) : Math.pow(Math.max(0, 1 - (t - .42) / .58), duoi), e = Math.min(1, t * (g < .5 ? 5 : 14)); return [w * k * e + .0004, w * day * Math.pow(k, .8) * e + .0003]; }, (u, v) => { const a = Math.max(0, sin(u * 2 * PI)); return pha(pha(toi, mt, Math.min(1, v * 2.2 + .12)), sang, Math.round(a * a * a * 6) / 6 * .95); }, TOC, { nu, nv, ref: ra }); };
  const st = o.toc, ap = o.hat || o.helm || o.non ? .35 : 1;   // đội mũ thì tóc xẹp xuống
  /* da đầu: chỏm phủ kín tới chân tóc */
  const gai = o.nu || st === 'bob' || st === 'dai' || st === 'bui' || st === 'duoi';
  const mep = ph => { const a = abs(Math.atan2(sin(ph), cos(ph))); const s = (x0, x1) => sstep(x0, x1, a); return lerp(lerp(o.hoi ? .66 : st === 'bui' || st === 'duoi' ? lerp(.90, .97, s(0, .55)) : lerp(.80, .88, s(0, .55)), 1.42, s(.70, 1.22)), gai ? 2.06 : 1.86, s(1.55, 2.1)); };
  K.mat(q ? 48 : 22, q ? 16 : 8, (u, v) => { const ph = u * 2 * PI, th = v * mep(ph), d = huong(ph, th), l = .030 * (1 - Math.pow(v, 6)) - .012 * Math.pow(v, 6); const p = bmDau(d, H, false).add(d.multiplyScalar(l * (.6 + .4 * ap))); return [p.x, p.y, p.z]; }, (u, v) => pha(mt, toi, v * .7), TOC);
  const j = k => (R() - .5) * k;
  const gay = (n, dai, l = .040, w = .085) => { for (let i = 0; i < n; i++) { const ph = PI + ((i + .5) / n - .5) * 3.3; lon([[ph * .98 + j(.1), .5 + j(.08), .035], [ph, 1.25, l + .008], [ph + j(.06), dai - .22 + j(.10), .030]], w, .36, .7); } for (let i = 0; i < n + 2; i++) { const ph = PI + ((i + .5) / (n + 2) - .5) * 3.0; lon([[ph, 1.05, .010], [ph, 1.55, .022], [ph + j(.05), dai + .10 + j(.08), .004]], w * .86, .30, .8); } };
  const mai = (n, l = .03, d = 1.50) => { for (const s of [-1, 1]) for (let i = 0; i < n; i++) lon([[s * (1.0 + i * .28), .62, .035 * ap], [s * (1.08 + i * .27), 1.08, l], [s * (1.14 + i * .25), d + i * .10, .008]], .062, .34, .7); };
  if (st === 'quiff') {
    gay(9, 1.98); mai(3);
    for (const [ph, w, cao, lui] of [[-.98, .055, .040, .62], [-.80, .062, .066, .54], [-.60, .068, .092, .47], [-.38, .074, .116, .40], [-.14, .078, .134, .34], [.12, .080, .140, .31], [.37, .078, .128, .36], [.60, .070, .104, .43], [.80, .062, .074, .50], [.99, .052, .044, .60]]) lon([[ph - .02, .92, -.016], [ph, .82, cao * .55], [ph + .12, .64, cao * 1.02], [ph + .36, .46, cao * .92], [ph + .80, .30 + lui * .25, .050]], w, .50, .42, .7);
    for (const [ph, w] of [[-1.1, .08], [1.25, .08], [-1.7, .085], [1.8, .085], [-2.4, .09], [2.5, .09]]) lon([[ph * .5 + .3, .18, .055], [ph, .62, .058], [ph, 1.12, .030]], w, .36, .7);
    if (o.ahoge) { K.ong([S(.3, .16, .02), v3(.03, .775, .02), v3(.10, .845, .05), v3(.165, .835, .075)], t => { const k = Math.pow(1 - t, .7) * Math.min(1, .5 + t * 3); return [.030 * k + .0004, .016 * k + .0003]; }, mt, TOC, { nu: 6, nv: q ? 9 : 5 }); }
  } else if (st === 're') {   // rẽ ngôi lệch, mái rủ: Tiểu Lâm, khách nam
    gay(9, 1.95); mai(3, .034, 1.55); const p0 = o.reP == null ? -.5 : o.reP;
    for (const [ph, th, w] of [[.98, 1.30, .070], [.76, 1.20, .076], [.50, 1.13, .080], [.24, 1.08, .078], [-.02, 1.05, .070]]) lon([[p0 + .05, .50, .045 * ap], [lerp(p0, ph, .55), .70, .105 * ap], [ph, th, .030]], w, .44, .6, .72);
    for (const [ph, th, w] of [[-1.02, 1.25, .066], [-.82, 1.10, .064]]) lon([[p0 - .05, .48, .045 * ap], [lerp(p0, ph, .6), .74, .080 * ap], [ph, th, .022]], w, .42, .6, .72);
    for (const ph of [-1.4, 1.5, -2.2, 2.3, 3.1]) lon([[p0, .30, .04 * ap], [ph, .64, .060 * ap], [ph, 1.2, .030]], .09, .34, .7);
  } else if (st === 'bat') {   // tóc em bé
    gay(9, 1.80, .05, .09); for (let i = 0; i < 9; i++) { const ph = (i - 4) * .27; lon([[ph * .4, .18, .035 * ap], [ph * .9, .70, .070 * ap], [ph + j(.05), 1.13 + abs(i - 4) * .035 + j(.06), .028]], .068, .40, .7, .6); } mai(3, .04, 1.62); if (o.ahoge !== false) lon([[0, .1, .02], v3(.02, .76, .03), v3(.07, .80, .06)], .022, .6);
  } else if (st === 'bob' || st === 'dai') {
    const dai = st === 'dai' ? -.42 : -.115, n = 11;
    for (let i = 0; i < n; i++) { const a = PI + ((i + .5) / n - .5) * 3.9, r = .315 + j(.012); lon([[a, .34, .045], [a, 1.0, .055], v3(sin(a) * r * 1.04, .16, cos(a) * r * 1.02 - .02), v3(sin(a) * r * .86, dai + j(.03), cos(a) * r * .80 - .02)], .100, .34, .7, .55); }
    for (const s of [-1, 1]) { lon([[s * .55, .40, .045 * ap], [s * 1.05, .95, .060], v3(s * .325, .17, .125), v3(s * .285, dai + .055, .150)], .060, .42, .55, .6); lon([[s * .70, .48, .040 * ap], [s * 1.28, 1.1, .052], v3(s * .345, .14, .045), v3(s * .305, dai + .02, .065)], .072, .40, .6, .55); }
    for (const [ph, th, w] of [[-.80, 1.33, .040], [-.64, 1.24, .046], [-.48, 1.20, .044], [-.31, 1.23, .048], [-.13, 1.15, .044], [.03, 1.21, .048], [.20, 1.16, .044], [.36, 1.22, .048], [.53, 1.19, .044], [.68, 1.26, .044], [.83, 1.34, .038]]) lon([[ph * .35, .22, .040 * ap], [ph * .80, .66, .080 * ap], [ph * .95, .96, .066 * ap], [ph + .05 + j(.03), th, .024]], w, .44, .62, .85);
    if (o.kep) { const p = S(-.98, .92, .098); K.bau(p.x, p.y, p.z, .030, .040, .016, o.kep, BONG, { ry: -.95, rz: .3, nu: 12, nv: 8 }); const p2 = S(-.90, .80, .100); K.bau(p2.x, p2.y, p2.z, .014, .024, .012, o.kep, BONG, { ry: -.9, rz: .3, nu: 10, nv: 6 }); }
  } else {   // chải ngược ra sau: 'bui' búi, 'duoi' đuôi ngựa, 'vuot' vuốt gọn
    const dinh = st === 'duoi' || o.buiCao ? [PI, .62, .07] : [PI, 1.28, .075], n = 19;
    for (let i = 0; i < n; i++) { const ph = (i - (n - 1) / 2) * .160, bo = abs(ph); lon([[ph, lerp(lerp(.80, .87, sstep(0, .55, bo)), 1.34, sstep(.68, 1.32, bo)), -.012], [ph * 1.12, lerp(.62, 1.05, sstep(.4, 1.4, bo)), .060 * (ap * .6 + .4)], [Math.sign(ph || 1) * lerp(1.5, 2.3, Math.min(1, bo / 1.4)), dinh[1] * .72, .066], dinh], .056, .40, .42, .35); }
    for (let i = 0; i < 7; i++) { const ph = PI + (i - 3) * .32; lon([[ph, 2.04, .004], [lerp(ph, PI, .3), (2 + dinh[1]) / 2, .040], dinh], .070, .36, .7, .4); }
    const D = S(PI, dinh[1], .02), b = o.buiR || .135;
    if (st === 'bui' || !st) { const cx = D.x, cy = D.y + .02, cz = D.z - b * .62; K.mat(q ? 26 : 14, q ? 14 : 8, (u, v) => { const a = u * 2 * PI, t = v * PI, xo = 1 + .085 * sin(a * 3 + t * 3.2), r = b * xo; return [cx + r * sin(t) * cos(a) * 1.04, cy + r * sin(t) * sin(a) * .98, cz - r * cos(t) * .82]; }, (u, v) => pha(mt, toi, .5 + .5 * sin(u * 6 * PI + v * PI * 3.2)), TOC); if (o.tram) { K.ong([v3(cx - .20, cy + .10, cz - .02), v3(cx + .19, cy - .05, cz - .03)], () => [.010, .010], o.tram, BONG, { nu: 6, nv: 3 }); K.bau(cx - .205, cy + .102, cz - .02, .022, .022, .022, o.tram, BONG, { nu: 10, nv: 7 }); } }
    if (st === 'duoi') for (let i = 0; i < 5; i++) { const s = (i - 2) * .05; lon([D.clone().add(v3(s * .4, .01, -.01)), v3(s * 1.2, .52, -.50), v3(s * 1.8, .24, -.52), v3(s * 1.5 + j(.03), -.06 + j(.05), -.40)], .066, .55, .6, .6); }
    for (const s of [-1, 1]) lon([[s * .86, 1.02, .020], v3(s * .322, .22, .135), v3(s * .300, .035, .150)], .017, .55, .7, .6);
  }
}

/* ---------- đầu ---------- */
function lamDau(o, q) {
  const K = new Khoi(), H = hinhDau(o), da = o.skin, tai = pha(da, '#e2654f', .22), nghieng = new THREE.Matrix4().makeRotationX(.29);
  K.mat(q ? 44 : 26, q ? 34 : 18, (u, v) => { const a = PI * Math.pow(v, 1.22), b = u * 2 * PI, d = v3(sin(a) * cos(b), sin(a) * sin(b), cos(a)).applyMatrix4(nghieng), p = bmDau(d, H); return [p.x, p.y, p.z]; }, da, DA);
  for (const s of [-1, 1]) { const x = s * (H.rx - .004); K.bau(x, .268, -.012, .024, .062, .043, da, DA, { rz: s * -.16, ry: s * .34, nu: 14, nv: 9 }); K.bau(x + s * .013, .270, .002, .013, .040, .024, tai, DA, { rz: s * -.16, ry: s * .34, nu: 10, nv: 7 }); if (o.hoatai) K.bau(x + s * .016, .200, .012, .012, .012, .012, o.hoatai, BONG, { nu: 8, nv: 6 }); }
  if (!o.troc) lamToc(K, o, H, q);
  if (o.glasses) { const kinh = o.kinh || '#2a2329'; for (const s of [-1, 1]) { const m = new THREE.Matrix4().makeRotationY(s * .26).setPosition(s * .137, .270, .338); K.mat(q ? 28 : 18, 6, (u, v) => { const a = u * 2 * PI, b = v * 2 * PI, r = .094 + .0068 * cos(b); return [r * cos(a), r * sin(a) * .97, .0068 * sin(b)]; }, kinh, BONG, m); K.ong([v3(s * .226, .290, .310), v3(s * .318, .295, .16), v3(s * .335, .290, .02)], () => [.0068, .0068], kinh, BONG, { nu: 6, nv: 5 }); } K.ong([v3(-.046, .278, .352), v3(0, .288, .360), v3(.046, .278, .352)], () => [.006, .006], kinh, BONG, { nu: 6, nv: 5 }); }
  if (o.non) { const m = o.non === true ? '#efd79c' : o.non; K.mat(q ? 36 : 20, 10, (u, v) => { const a = u * 2 * PI, r = .56 * Math.pow(v, .92); return [r * cos(a), .845 - .37 * v + .010 * sin(v * 40), r * sin(a) - .02]; }, (u, v) => pha(m, '#c79f5c', (Math.round(v * 10) % 2) * .35), VAI_); K.mat(q ? 36 : 20, 2, (u, v) => { const a = u * 2 * PI, r = .56 * (1 - v * .9); return [r * cos(a), .468 + .30 * v, r * sin(a) - .02]; }, pha(m, '#8a6a3a', .45), VAI_); for (const s of [-1, 1]) K.ong([v3(s * .30, .52, .10), v3(s * .315, .20, .14), v3(s * .16, -.015, .19), v3(0, -.045, .20)], () => [.010, .004], o.quai || '#e06a7c', VAI_, { nu: 6, nv: 8 }); }
  if (o.hat) { const b = o.hatBand || '#ff7fa0', y = .50; K.mat(q ? 32 : 18, 9, (u, v) => { const a = u * 2 * PI, t = v * PI / 2, r = .372 * Math.pow(sin(t), .72); return [r * cos(a), y + .285 * Math.pow(cos(t), .8), r * sin(a) * 1.03 - .02]; }, o.hat, VAI_); K.mat(q ? 32 : 18, 3, (u, v) => { const a = u * 2 * PI; return [(.376 + .004 * sin(v * PI)) * cos(a), y - .002 + v * .062, (.376 + .004 * sin(v * PI)) * sin(a) * 1.03 - .02]; }, b, VAI_); K.mat(q ? 36 : 20, 8, (u, v) => { const a = u * 2 * PI, k = v < .5 ? v * 2 : 2 - v * 2, r = .36 + .175 * k, d = v < .5 ? .010 : -.010; return [r * cos(a), y + d - .055 * k * k - .02 * k * cos(a * 2), r * sin(a) * 1.02 - .02]; }, pha(o.hat, '#ffffff', .1), VAI_); }
  if (o.helm) { K.mat(q ? 32 : 18, 10, (u, v) => { const a = u * 2 * PI, t = v * PI / 2, r = .392 * Math.pow(sin(t), .85); return [r * cos(a), .455 + .325 * cos(t) + .014 * Math.max(0, 1 - abs(cos(a)) * 5) * sin(t), r * sin(a) * 1.04 - .015]; }, o.helm, BONG); K.mat(q ? 32 : 18, 6, (u, v) => { const a = u * 2 * PI, k = v < .5 ? v * 2 : 2 - v * 2, r = .385 + (.035 + .085 * Math.max(0, sin(a)) ** 2) * k; return [r * cos(a), .458 + (v < .5 ? .009 : -.009) - .03 * k * Math.max(0, sin(a)), r * sin(a) * 1.04 - .015]; }, o.helm, BONG); }
  if (o.band) K.mat(q ? 30 : 18, 6, (u, v) => { const a = u * 2 * PI, b = v * 2 * PI, r = .352 + .016 * cos(b); return [r * cos(a), .455 + .036 * sin(b) - .05 * sin(a), r * sin(a) * 1.02 - .01]; }, o.band, VAI_);
  if (o.nonla2) K;
  return K.luoi();
}

/* ---------- thân và áo ---------- */
const DANG = {   // [y, nửa rộng, nửa sâu, dz]
  nam: [[-.085, .146, .112], [-.02, .150, .116], [.08, .146, .116], [.18, .152, .121], [.27, .163, .120], [.335, .160, .106], [.385, .118, .084], [.415, .074, .066], [.428, .060, .058]],
  nu: [[-.085, .150, .118], [-.02, .138, .110], [.07, .119, .098], [.17, .134, .116, .004], [.25, .142, .113, .003], [.32, .137, .095], [.37, .102, .076], [.405, .064, .058], [.418, .053, .051]]
};
function lamThan(o, q) {
  const K = new Khoi(), D = o.nu ? DANG.nu : DANG.nam, a = o.ao, ch = o.shirt, nu = q ? 26 : 14, T = Math.min; const sau = y => { let i = 0; while (i < D.length - 2 && D[i + 1][0] < y) i++; const t = clamp((y - D[i][0]) / (D[i + 1][0] - D[i][0]), 0, 1); return lerp(D[i][2], D[i + 1][2], t) + lerp(D[i][3] || 0, D[i + 1][3] || 0, t); };
  const to = pha(ch, '#2a1a3a', .22), P = (x, y, z = 0) => v3(x, y, sau(y) * Math.sqrt(Math.max(0, 1 - (x / .16) ** 2)) + z);
  K.ong([v3(0, .36, -.012), v3(0, .56, .006)], t => [.062, .060], pha(o.skin, '#c9705a', .16), DA, { nu: q ? 16 : 10, nv: 3 });   // cổ
  const than = (col, them = 0, loai = VAI_) => K.tien(D.map(r => [r[0], r[1] + them, r[2] + them, r[3] || 0]), col, loai, { nu, nv: q ? 18 : 9 });
  const cuc = (x, y, c, r = .0095) => { const p = P(x, y, .004); K.bau(p.x, p.y, p.z, r, r, r * .6, c, BONG, { nu: 8, nv: 6 }); };
  const coAo = (c, cao = .055, mo = .035, loai = 0) => {   // chân cổ đứng + hai ve lật
    K.mat(nu, 5, (u, v) => { const A = u * 2 * PI, r = .070 + (v < .5 ? .004 : -.002); return [r * cos(A), .392 + .046 * v - .020 * sin(A) * (1 - v * .4), r * sin(A) * .96 + .002]; }, c, loai);
    for (const s of [-1, 1]) K.mat(q ? 14 : 8, q ? 10 : 6, (u, v) => { const A = u * 2 * PI, t = v * PI, goc = lerp(-1.25, 1.50, .5 + .5 * sin(A) * sin(t)), h = cos(t) * .5 + .5, nhon = Math.pow(Math.max(0, (goc - .3) / 1.2), 1.4), r0 = .074 + (1 - h) * (.030 + .016 * nhon), day = cos(A) * sin(t) * .0045, y = .440 - .020 * sin(goc) - (1 - h) * (cao * .80 + nhon * .020) , th = PI / 2 - (goc < 1.5 ? 1.5 - goc : 0) - .10 - mo * nhon * 1.5 * (1 - h); return [s * (r0 + day) * cos(th), y, (r0 + day) * sin(th) * 1.04 + .004 + (1 - h) * nhon * .012]; }, c, loai);
  };
  const vat = (c, w = .017) => K.ong([P(0, .372, .002), P(0, .22, .003), P(0, .05, .003), P(0, -.07, .003)], () => [w, .005], c, VAI_, { nu: 6, nv: 8, ref: () => v3(0, 0, 1) });
  const gau_ = (c, y = -.085, w = .006) => { const r = D[0]; K.mat(nu, 6, (u, v) => { const A = u * 2 * PI, B = v * 2 * PI; return [cos(A) * (r[1] + w * (.6 + cos(B))), y + .016 * sin(B), sin(A) * (r[2] + w * (.6 + cos(B)))]; }, c, VAI_); };
  if (a === 'somi' || a === 'dongphuc') {
    if (a === 'somi') K.tien([[-.040, .120, .092], [-.012, .143, .110], [.02, .149, .115]].concat(D.filter(r => r[0] > .05)), ch, VAI_, { nu, nv: q ? 18 : 9 }); else than(ch); coAo(pha(ch, '#ffffff', .4)); vat(pha(ch, '#22304a', .07)); for (const y of [.31, .24, .17, .10, .03]) cuc(0, y, a === 'dongphuc' ? '#f3c94a' : '#c4cad6');
    if (a === 'somi') { const p = [P(-.045, .285, .003), P(-.105, .285, .003)]; K.ong([p[0], p[1]], () => [.0045, .004], to, VAI_, { nu: 6, nv: 3 }); }   // miệng túi ngực
    if (o.tie) { K.bau(0, .372, sau(.36) + .012, .020, .017, .013, o.tie, VAI_, { nu: 10, nv: 7, vuong: 1.4 }); K.ong([P(0, .365, .010), P(0, .22, .013), P(0, .09, .012)], t => [t < .82 ? .012 + t * .019 : (1 - t) * .15, .006], o.tie, VAI_, { nu: 8, nv: 8, deu: 1, ref: () => v3(0, 0, 1) }); }
  } else if (a === 'aomua') {
    K.tien([[-.235, .262, .232], [-.15, .236, .206], [-.03, .196, .170], [.10, .172, .150], [.22, .174, .150], [.30, .170, .134], [.36, .128, .100], [.405, .082, .078], [.42, .070, .068]], ch, BONG, { nu: q ? 34 : 18, nv: q ? 20 : 10, gon: .030, nep: 7 });
    const F = y => { const R_ = [[-.235, .232], [-.15, .206], [-.03, .170], [.10, .150], [.22, .150], [.30, .134], [.36, .100]]; let i = 0; while (i < 5 && R_[i + 1][0] < y) i++; const t = clamp((y - R_[i][0]) / (R_[i + 1][0] - R_[i][0]), 0, 1); return lerp(R_[i][1], R_[i + 1][1], t); };
    K.ong([.35, .22, .06, -.10, -.228].map(y => v3(.004, y, F(y) + .004)), () => [.019, .006], pha(ch, '#fff6c8', .35), BONG, { nu: 6, nv: 10, ref: () => v3(0, 0, 1) }); for (const y of [.29, .185, .08, -.03, -.135]) K.bau(.004, y, F(y) + .012, .0135, .0135, .008, '#ffffff', BONG, { nu: 10, nv: 6 });
    for (const s of [-1, 1]) K.ong([v3(s * .085, -.035, F(-.035) * .90 + .014), v3(s * .165, -.050, F(-.05) * .60 + .020)], () => [.021, .008], pha(ch, '#d08a00', .30), BONG, { nu: 8, nv: 4, ref: p => v3(p.x * .7, 0, p.z) });   // nắp túi
    K.mat(q ? 26 : 14, q ? 12 : 7, (u, v) => { const A = u * 2 * PI, t = v * PI * .62, r = .175 * sin(t) + .005; return [r * cos(A) * 1.02, .335 + .135 * cos(t) * .5 + r * sin(A) * .52, -.150 - .115 * cos(t) + abs(cos(A)) * .035 * v]; }, (u, v) => pha(ch, '#d08a00', v > .85 ? .35 : 0), BONG); // mũ áo mưa thả sau lưng
    coAo(pha(ch, '#fff6c8', .18), .046, .030, BONG); for (const s of [-1, 1]) K.ong([v3(s * .03, .355, .115), v3(s * .038, .28, F(.28) + .012), v3(s * .034, .235, F(.235) + .012)], () => [.0042, .0042], '#ffffff', VAI_, { nu: 6, nv: 5 });
  } else if (a === 'baba') {   // áo bà ba: cổ tròn, nẹp giữa, hai túi, xẻ tà
    K.tien([[-.150, .176, .140], [-.08, .160, .126], [.0, .146, .114]].concat(D.filter(r => r[0] > .05)), ch, VAI_, { nu, nv: q ? 20 : 10, gon: .012, nep: 6 }); const v = o.vien || to; vat(v, .008); for (const y of [.315, .245, .175, .105, .035]) cuc(0, y, '#fff3c4');
    K.mat(nu, 6, (u, t) => { const A = u * 2 * PI, B = t * 2 * PI, r = .078 + .010 * cos(B); return [r * cos(A), .402 + .010 * sin(B) - .022 * sin(A), r * sin(A) * .95 + .004]; }, v, VAI_);
    for (const s of [-1, 1]) K.ong([v3(s * .045, -.005, .118), v3(s * .115, -.005, .096)], () => [.030, .006], pha(ch, v, .45), VAI_, { nu: 8, nv: 4, ref: p => v3(p.x, 0, p.z) });
    if (o.khan) { K.mat(nu, 8, (u, t) => { const A = u * 2 * PI, B = t * 2 * PI, r = .098 + .030 * cos(B); return [r * cos(A), .418 + .028 * sin(B) - .016 * sin(A), r * sin(A)]; }, (u) => (Math.floor(u * 26) % 2 ? o.khan : '#fbf7ee'), VAI_); K.ong([v3(.055, .40, .11), v3(.075, .28, .135), v3(.072, .15, .135)], t => [.030, .010], (u, v) => (Math.floor(v * 8) % 2 ? o.khan : '#fbf7ee'), VAI_, { nu: 8, nv: 8, ref: () => v3(0, 0, 1) }); }
  } else if (a === 'len' || a === 'khoac') {   // áo len, áo khoác mở bên trong có sơ mi
    if (a === 'khoac') { than(o.trong || '#ffffff', -.004); coAo(o.trong || '#ffffff', .040, .026); K.mat(nu + 6, q ? 18 : 9, (u, v) => { const ii = Math.round(u * (nu + 6)), vao = ii === 0 || ii === nu + 5 ? .62 : 1, A = PI / 2 + .24 + clamp((ii - 1) / (nu + 3), 0, 1) * (2 * PI - .48), y = lerp(-.115, .385, v), k = Math.max(0, T(7, D.findIndex(x => x[0] > y) - 1)), f = clamp((y - D[k][0]) / (D[k + 1][0] - D[k][0]), 0, 1), w = lerp(D[k][1], D[k + 1][1], f) + .014, s = lerp(D[k][2], D[k + 1][2], f) + .014; return [cos(A) * w * vao, y, sin(A) * s * vao]; }, ch, VAI_); for (const s of [-1, 1]) K.ong([v3(s * .036, -.105, .124), v3(s * .037, .10, .131), v3(s * .046, .27, .126), v3(s * .078, .385, .040), v3(s * .050, .425, -.055)], () => [.017, .008], pha(ch, '#ffffff', .14), VAI_, { nu: 6, nv: 10, ref: p => v3(p.x, 0, abs(p.z)) }); }
    else { than(ch, .004); if (o.trong) coAo(o.trong, .046, .030); K.mat(nu, 6, (u, t) => { const A = u * 2 * PI, B = t * 2 * PI, r = .083 + .013 * cos(B); return [r * cos(A), .396 + .014 * sin(B) - .020 * sin(A), r * sin(A) * .95]; }, to, VAI_); gau_(to, -.080, .008); if (o.soc) for (const y of [.10, .20]) K.mat(nu, 4, (u, t) => { const A = u * 2 * PI, k = D.findIndex(r => r[0] > y), f = (y - D[k - 1][0]) / (D[k][0] - D[k - 1][0]), w = lerp(D[k - 1][1], D[k][1], f) + .0085, s = lerp(D[k - 1][2], D[k][2], f) + .0085; return [cos(A) * w, y + (t - .5) * .034, sin(A) * s]; }, o.soc, VAI_); }
    if (o.quang) { K.mat(nu, 8, (u, t) => { const A = u * 2 * PI, B = t * 2 * PI, r = .096 + .030 * cos(B); return [r * cos(A), .420 + .030 * sin(B) - .012 * sin(A), r * sin(A)]; }, (u, t) => pha(o.quang, '#ffffff', (Math.floor(u * 40) % 2) * .06), VAI_); K.ong([v3(-.05, .40, .12), v3(-.066, .27, .150), v3(-.062, .12, .146)], () => [.034, .013], o.quang, VAI_, { nu: 8, nv: 7, ref: () => v3(0, 0, 1) }); }
  } else if (a === 'tran') than(o.skin, 0, DA);
  else {   // áo phông
    than(ch); K.mat(nu, 6, (u, t) => { const A = u * 2 * PI, B = t * 2 * PI, r = .078 + .009 * cos(B); return [r * cos(A), .400 + .009 * sin(B) - .024 * sin(A), r * sin(A) * .95 + .003]; }, to, VAI_);
    if (o.tapde) { K.ong([P(0, .30, .008), P(0, .16, .010), v3(0, .02, .136), v3(0, -.12, .150)], t => [.075 + .055 * t, .007], o.tapde, VAI_, { nu: 10, nv: 9, deu: 1, ref: () => v3(0, 0, 1) }); }
  }
  if (o.vest) K.ong([P(0, .34, .006), P(0, .15, .010), P(0, -.03, .010)], () => [.085, .008], o.vest, VAI_, { nu: 8, nv: 7, ref: () => v3(0, 0, 1) });
  if (o.bag) { K.bau(0, .17, -.185, .135, .165, .075, o.bag, VAI_, { vuong: 1.7, nu: 20, nv: 12 }); K.bau(0, .10, -.262, .085, .070, .026, pha(o.bag, '#ffffff', .22), VAI_, { vuong: 1.6, nu: 14, nv: 8 }); for (const s of [-1, 1]) K.ong([v3(s * .085, .38, -.08), v3(s * .105, .385, .03), v3(s * .108, .27, .118), v3(s * .125, .08, .085), v3(s * .13, .03, -.08)], () => [.016, .007], pha(o.bag, '#2a1a3a', .25), VAI_, { nu: 6, nv: 12, ref: p => v3(p.x, .12, p.z) }); }
  return K.luoi();
}
function lamHong(o, q) { const K = new Khoi(), w = o.nu ? .146 : .140; K.tien([[-.150, .060, .070], [-.125, .114, .094], [-.085, w - .004, .106], [-.045, w - .012, .102], [.0, w - (o.nu ? .046 : .022), .088], [.03, .085, .070]], o.pants, VAI_, { nu: q ? 22 : 12, nv: q ? 9 : 5 }); if (o.ao === 'somi') { K.mat(q ? 22 : 12, 6, (u, v) => { const a = u * 2 * PI, b = v * 2 * PI; return [(.147 + .006 * cos(b)) * cos(a), -.018 + .017 * sin(b), (.114 + .006 * cos(b)) * sin(a)]; }, '#17181d', VAI_); K.bau(0, -.018, .121, .024, .018, .007, '#d9dde3', BONG, { vuong: 2, nu: 12, nv: 8 }); } return K.luoi(); }

/* ---------- tay chân ---------- */
const TAY1 = .150, TAY2 = .165, CHAN1 = .195;
const rongTay = o => o.ao === 'aomua' ? 1.28 : o.ao === 'len' || o.ao === 'khoac' ? 1.14 : 1;
function lamTayTren(o, q) { const K = new Khoi(), k = rongTay(o), ng = o.ao === 'thun' || o.ao === 'tran', c = o.shirt; const [d, r] = nang(v3(0, .002, 0), v3(0, -TAY1, 0), .056 * k, .045 * k); if (ng) { const [d2, r2] = nang(v3(0, 0, 0), v3(0, -TAY1, 0), .040, .036); K.ong(d2, r2, o.skin, DA, { nu: q ? 12 : 8, nv: q ? 10 : 6 }); if (o.ao === 'thun') K.ong([v3(0, .056, 0), v3(0, -.095, 0)], t => { const s = t * .151, e = s < .056 ? Math.sqrt(Math.max(0, 1 - ((.056 - s) / .056) ** 2)) : 1; return [.056 * e + t * .004, .056 * e + t * .004]; }, c, VAI_, { nu: q ? 14 : 8, nv: q ? 10 : 6 }); } else K.ong(d, r, c, o.ao === 'aomua' ? BONG : VAI_, { nu: q ? 14 : 8, nv: q ? 12 : 6 }); return K.luoi(); }
function lamTayDuoi(o, s, q) {
  const K = new Khoi(), k = rongTay(o), da = o.skin, ng = o.ao === 'thun' || o.ao === 'tran', c = o.shirt, L = .118;
  if (ng) { const [d, r] = nang(v3(0, 0, 0), v3(0, -L - .02, 0), .036, .027); K.ong(d, r, da, DA, { nu: q ? 12 : 8, nv: q ? 10 : 6 }); }
  else { K.ong([v3(0, .044 * k, 0), v3(0, -L, 0)], t => { const S = t * (L + .044 * k), R = .045 * k, e = S < R ? Math.sqrt(Math.max(0, 1 - ((R - S) / R) ** 2)) : 1, w = lerp(R, .040 * k * (o.ao === 'aomua' ? 1.12 : 1), t); return [w * e, w * e]; }, c, o.ao === 'aomua' ? BONG : VAI_, { nu: q ? 14 : 8, nv: q ? 10 : 6 });
    const rc = .041 * k * (o.ao === 'aomua' ? 1.12 : 1); K.mat(q ? 14 : 8, 6, (u, v) => { const a = u * 2 * PI, b = v * 2 * PI; return [(rc + .004 * cos(b)) * cos(a), -L + .013 * sin(b), (rc + .004 * cos(b)) * sin(a)]; }, o.ao === 'somi' ? pha(c, '#22304a', .06) : pha(c, '#2a1a3a', .18), VAI_); K.ong([v3(0, -L + .03, 0), v3(0, -L - .022, 0)], () => [.024, .024], da, DA, { nu: 10, nv: 3 });
  }
  /* bàn tay: lòng bàn quay vào người, ngón cái phía trước */
  const y0 = -L - .018; K.bau(0, y0 - .034, .002, .0195, .040, .034, da, DA, { nu: 12, nv: 9 });
  if (q) { for (let i = 0; i < 4; i++) { const z = .0285 - i * .0178, l = [.046, .052, .048, .038][i], g = .016 + i * .003; const [d, r] = [[v3(0, y0 - .055, z * .9), v3(-s * .002, y0 - .055 - l * .55, z), v3(-s * g, y0 - .055 - l, z)], tron(.0112, .0092, .075)]; K.ong(d, r, da, DA, { nu: 8, nv: 8 }); } K.ong([v3(-s * .002, y0 - .012, .024), v3(-s * .010, y0 - .032, .044), v3(-s * .016, y0 - .056, .050)], tron(.0128, .0098, .065), da, DA, { nu: 8, nv: 7 }); }
  else { K.bau(-s * .004, y0 - .076, .002, .014, .030, .030, da, DA, { nu: 8, nv: 6 }); K.bau(-s * .008, y0 - .036, .040, .011, .024, .012, da, DA, { nu: 6, nv: 5, rx: -.4 }); }
  return K.luoi();
}
function lamDui(o, q) { const K = new Khoi(), [d, r] = nang(v3(0, -.015, 0), v3(0, -CHAN1, 0), .078, .060); K.ong(d, r, o.pants, VAI_, { nu: q ? 14 : 8, nv: q ? 12 : 6 }); return K.luoi(); }
function lamCang(o, s, q) {
  const K = new Khoi(), L = .205, tr = o.chanTran, g = tr ? o.skin : o.shoes || '#3a2c3f', boot = o.ao === 'aomua';
  K.ong([v3(0, .060, 0), v3(0, -L + (boot ? .05 : 0), .004)], t => { const S = t * (L + .06), e = S < .06 ? Math.sqrt(Math.max(0, 1 - ((.06 - S) / .06) ** 2)) : 1, w = lerp(.060, o.nu ? .050 : .058, t); return tr ? [w * e * .82, w * e * .82] : [w * e, w * e]; }, tr ? o.skin : o.pants, tr ? DA : VAI_, { nu: q ? 14 : 8, nv: q ? 10 : 6 });
  if (tr) { K.bau(0, -.238, .040, .043, .030, .086, g, DA, { nu: 14, nv: 9 }); return K.luoi(); }
  if (boot) { K.ong([v3(0, -.085, 0), v3(0, -.17, .002), v3(0, -.245, .006)], t => [.066 - t * .008, .066 - t * .006], g, BONG, { nu: q ? 16 : 9, nv: 6 }); K.mat(12, 6, (u, v) => { const a = u * 2 * PI, b = v * 2 * PI; return [(.064 + .006 * cos(b)) * cos(a), -.086 + .010 * sin(b), (.064 + .006 * cos(b)) * sin(a)]; }, pha(g, '#ffffff', .3), BONG); }
  /* giày: mũi tròn, gót, đế */
  const N = q ? 20 : 11; K.mat(N, q ? 11 : 6, (u, v) => { const a = u * 2 * PI, t = v * PI, x = sin(t) * cos(a), z = sin(t) * sin(a), y = cos(t); const zz = z * (z > 0 ? .112 : .070), mui = Math.max(0, z); return [x * (.054 + .006 * mui), -.236 + Math.max(-.018, y * (.050 - .012 * mui)), zz + .014]; }, g, BONG); K.mat(N, 5, (u, v) => { const a = u * 2 * PI, k = v < .5 ? .75 + v * .5 : 1.25 - v * .5, z = sin(a); return [cos(a) * (.0585 + .006 * Math.max(0, z)) * T01(v), -.249 - .017 * v, z * (z > 0 ? .116 : .073) * T01(v) + .014]; function T01(t) { return t < .12 ? t / .12 : t > .9 ? (1 - t) / .1 : 1; } }, o.deGiay || pha(g, g === '#0b0b10' ? '#3a3a44' : '#ffffff', .72), VAI_);
  return K.luoi();
}

/* ---------- lắp người ---------- */
const KHO = {};
const nho = (k, f) => KHO[k] || (KHO[k] = f());
function chuan(o) {   // đổi tuỳ chọn cũ của chibi sang bộ mới
  const r = Object.assign({}, o); if (r.nu == null) r.nu = !!(o.bun || o.twin || ['bob', 'dai', 'duoi', 'bui'].includes(o.toc)); if (r.hair === INK) r.hair = '#2b2430';
  if (!r.toc) r.toc = o.bun ? 'bui' : o.twin ? 'bob' : o.ahoge ? 'quiff' : 're'; if (o.bun && r.buiCao == null && !r.gia) r.buiCao = true;
  if (!r.ao) r.ao = o.tie ? 'dongphuc' : o.vest ? 'somi' : r.nu ? 'len' : 'thun'; if (r.ao === 'len' && r.trong === undefined && r.nu) r.trong = '#ffffff';
  return r;
}
let MUC = 1;
/** độ kỹ mặc định của diễn viên phim: 1 kỹ, 0 nhẹ cho máy yếu */
export const datMuc = q => { MUC = q; };
export function nguoi(o0, parent, q = MUC) {
  const o = chuan(o0); if (o.q != null) q = o.q;
  const k = JSON.stringify([q, o.skin, o.hair, o.shirt, o.pants, o.shoes, o.toc, o.ao, o.nu, o.gia, o.be, o.hat, o.hatBand, o.helm, o.non, o.quai, o.band, o.glasses, o.kinh, o.kep, o.tram, o.buiCao, o.buiR, o.hoatai, o.vest, o.tie, o.bag, o.trong, o.soc, o.quang, o.khan, o.vien, o.tapde, o.hoi, o.reP, o.ahoge, o.deGiay, o.dau]);
  const root = new THREE.Group(), hips = new THREE.Group(), torso = new THREE.Group(), head = new THREE.Group(); root.add(hips); hips.position.y = .47; hips.add(torso); head.position.y = .48; torso.add(head);
  const VL = vatLieuNguoi(), vien = vienNguoi(), M_ = (cha, ten, f, mat) => { const g = nho(ten + k, f), m = new THREE.Mesh(g, mat || VL); m.castShadow = m.receiveShadow = true; cha.add(m); const v = new THREE.Mesh(g, vien); v.userData.outline = 1; v.castShadow = v.receiveShadow = false; m.add(v); return m; };
  const sang = C(o.hair).getHSL({}).l; const matDau = vatLieuMat({ gia: o.gia || 0, son: o.son != null ? o.son : o.nu ? .5 : 0, ruoi: o.ruoi, mi: o.mi != null ? o.mi : o.nu ? 1 : .35, day: o.day || (o.nu ? .72 : 1.08), rau: o.rau || 0, coMat: o.coMat || (o.be ? 1.08 : o.gia ? .84 : 1), may: o.mauMay || (sang > .5 ? pha(o.hair, '#5a5560', .45) : pha(o.hair, '#000000', .1)), mong1: o.mong ? o.mong[0] : undefined, mong2: o.mong ? o.mong[1] : undefined, mauSon: o.mauSon });
  M_(hips, 'h', () => lamHong(o, q)); M_(torso, 't', () => lamThan(o, q)); const dauM = M_(head, 'd', () => lamDau(o, q), matDau);
  const khop = {}, vaiX = o.nu ? .140 : .160, X = { L: -1, R: 1 };
  for (const b of ['L', 'R']) { const s = X[b];
    const a = khop['arm' + b] = new THREE.Group(); a.position.set(s * vaiX, .325, 0); torso.add(a); M_(a, 'a', () => lamTayTren(o, q)); const e = khop['khuyu' + b] = new THREE.Group(); e.position.y = -TAY1; a.add(e); const ta = khop['tay' + b] = new THREE.Group(); e.add(ta); M_(ta, 'b' + b, () => lamTayDuoi(o, s, q));
    const l = khop['leg' + b] = new THREE.Group(); l.position.set(s * .073, -.045, 0); hips.add(l); M_(l, 'l', () => lamDui(o, q)); const g = khop['goi' + b] = new THREE.Group(); g.position.y = -CHAN1; l.add(g); M_(g, 'g', () => lamCang(o, s, q)); }
  let sc = null; if (o.suitcase) { sc = new THREE.Group(); sc.position.set(.40, 0, -.05); root.add(sc); const m = nho('vali' + o.suitcase + (o.valiCu ? 1 : 0), () => vali(o.suitcase, o.valiCu)); const w = new THREE.Mesh(m, VL); w.castShadow = true; sc.add(w); const v = new THREE.Mesh(m, vien); v.userData.outline = 1; sc.add(v); }
  if (parent) parent.add(root); if (o.cao) root.scale.setScalar(o.cao);
  const gia = new THREE.Group(), c = Object.assign({ root, hips, torso, head, eyes: [new THREE.Group(), new THREE.Group()], mouth: gia, ahoge: null, tails: null, suitcase: sc, ph: 0, speed: 0, target: null, path: [], face: 0, wave: 0, idle: Math.random() * 9, blink: 9, joy: 0, sad: 0, hop: 0, bow: 0, noi: 0, dauM, look: o, gu: o.gu || 0, moi: poseMoi }, khop);
  c.guong = taoGuong(matDau); c.D = { L: v3(-.2, .0, .05), R: v3(.2, .0, .05), xL: 0, xR: 0, tx: 0, ty: 0, tz: 0, hx: 0, hy: 0, hz: 0, y: .47, hipx: 0, l1: 0, l2: 0, g1: 0, g2: 0 }; return c;
}
function vali(mau_, cu) {
  const K = new Khoi(), t = pha(mau_, '#2a1a2a', .35), s = pha(mau_, '#ffffff', .18); K.bau(0, .30, 0, .165, .235, .092, mau_, BONG, { vuong: 3, nu: 28, nv: 16 });
  if (cu) { for (const x of [-.085, .085]) K.mat(14, 4, (u, v) => { const a = u * 2 * PI, e = 1 / 3, g = w => Math.sign(w) * Math.pow(abs(w), e); return [x + (v - .5) * .030, .30 + .239 * g(sin(a)), .096 * g(cos(a))]; }, '#5a3820', VAI_); for (const [x, y] of [[-.15, .11], [.15, .11], [-.15, .49], [.15, .49]]) K.bau(x, y, 0, .030, .034, .098, '#c79a55', BONG, { vuong: 2.4, nu: 12, nv: 8 }); K.ong([v3(-.05, .53, 0), v3(-.04, .58, 0), v3(.04, .58, 0), v3(.05, .53, 0)], () => [.011, .011], '#5a3820', VAI_, { nu: 8, nv: 8 }); return K.luoi(); }
  for (const x of [-.10, -.035, .035, .10]) for (const z of [-1, 1]) K.ong([v3(x, .12, z * .090), v3(x, .48, z * .090)], () => [.010, .007], s, BONG, { nu: 6, nv: 3, ref: () => v3(0, 0, z) }); for (const x of [-.115, .115]) for (const z of [-.055, .055]) K.bau(x, .040, z, .018, .036, .036, '#2a2430', BONG, { nu: 10, nv: 8 });
  for (const x of [-.055, .055]) K.ong([v3(x, .52, -.05), v3(x, .84, -.05)], () => [.007, .007], '#b8bdc8', BONG, { nu: 6, nv: 2 }); K.ong([v3(-.068, .845, -.05), v3(.068, .845, -.05)], () => [.015, .013], '#2a2430', BONG, { nu: 8, nv: 4 }); K.bau(-.05, .40, .096, .040, .028, .004, '#FFD91F', BONG, { nu: 14, nv: 6 }); return K.luoi();
}

/* =====================================================================
   DÁNG: mọi khớp đều có đích và đi tới đích bằng nhịp mềm, tay đặt theo toạ độ bàn tay
   ===================================================================== */
const A_ = new V3(), n_ = new V3(), m_ = new V3(), u_ = new V3(), e_ = new V3(), l_ = new V3(), X_ = new V3(), Y_ = new V3(), Z_ = new V3(), B_ = new THREE.Matrix4(), DAITAY = TAY1 + TAY2;
function datTay(c, b, T, ra) {   // T: vị trí lòng bàn tay trong hệ thân
  const g = c['arm' + b], s = b === 'L' ? -1 : 1; A_.copy(T).sub(g.position); let d = A_.length(); d = clamp(d, .07, DAITAY * .998); n_.copy(A_).normalize();
  const ca = clamp((TAY1 * TAY1 + d * d - TAY2 * TAY2) / (2 * TAY1 * d), -1, 1), sa = Math.sqrt(1 - ca * ca); m_.set(s * (ra == null ? .55 : ra), -.55, -.75); m_.addScaledVector(n_, -m_.dot(n_)).normalize();
  u_.copy(n_).multiplyScalar(ca).addScaledVector(m_, sa); e_.copy(u_).multiplyScalar(TAY1); l_.copy(n_).multiplyScalar(d).sub(e_).normalize();
  Y_.copy(u_).negate(); const co = clamp(l_.dot(u_), -1, 1); Z_.copy(l_).addScaledVector(u_, -co); if (Z_.lengthSq() < 1e-6) Z_.copy(m_).negate(); Z_.normalize(); X_.crossVectors(Y_, Z_); B_.makeBasis(X_, Y_, Z_); g.quaternion.setFromRotationMatrix(B_); c['khuyu' + b].rotation.x = -Math.acos(co);
}
const tL = new V3(), tR = new V3();
/** cử chỉ: trả về đích hai bàn tay trong hệ thân (x trái âm), xoay lòng bàn tay */
const CU = {
  chap: () => [-.022, .085, .185, .022, .100, .190, .9, .9], omnguc: t => [-.215, .02, .05, -.03, .245, .165, 0, 1.3], dua: () => [-.075, .185, .290, .075, .185, .290, 1.2, 1.2], tro: t => [-.21, .01, .05, .225, .300, .275, 0, .4],
  chemieng: () => [-.21, .02, .05, .060, .490, .345, 0, 1.4], om: () => [-.13, .27, .250, .13, .24, .255, 1.1, 1.1], cam: () => [-.17, .16, .235, .17, .16, .235, .6, .6], nghi: () => [.01, .15, .175, .085, .430, .285, 1.2, .9], phone: () => [-.21, .01, .05, .300, .560, .075, 0, .3],
  play: t => [-.11, .20 + sin(t * 14) * .02, .27, .11, .20 + cos(t * 13) * .02, .27, 1.1, 1.1], push: () => [-.13, .28, .29, .13, .28, .29, .4, .4], stretch: t => [-.17, .66, .02, .17, .66, .02, 0, 0], look: () => [-.21, .01, .05, .10, .60, .26, 0, 1.5], chong: () => [-.185, .02, .055, .185, .02, .055, 1.6, 1.6],
  lau: t => [-.21, .02, .05, .150 + sin(t * 5) * .012, .660, .320, 0, 1.3], docthu: () => [-.085, .215, .265, .085, .215, .265, .9, .9], cauxin: () => [-.02, .27, .22, .02, .27, .22, .9, .9], vay2: t => [-.27, .52 + sin(t * 9) * .03, .08, .27, .52 + cos(t * 9) * .03, .08, -1, -1], keo: () => [-.21, .01, .05, .255, .02, -.12, 0, 0]
};
export const CUCHI = Object.keys(CU);
let T = 0;
export function poseMoi(c, dt) {
  T += dt * .25; c.idle += dt; const t = c.idle, mv = clamp(c.speed / 1.6, 0, 1.4); c.ph += dt * (c.speed > .1 ? 5.4 + 3.4 * Math.min(1.3, mv) : 0);
  const D = c.D, s = sin(c.ph), co = cos(c.ph), dung = 1 - Math.min(1, mv), K = r => 1 - Math.exp(-dt * r), nu = c.look.nu ? 1 : 0;
  /* đích thân mình */
  let y = .47 - .012 * mv + abs(co) * .030 * mv, tx = .07 * mv + c.gu, ty = s * .10 * mv + sin(t * .55) * .035 * dung, tz = -s * .025 * mv + sin(t * .8) * .016 * dung, hx = -.03 * mv - c.gu * .7, hy = dung * sin(t * .62) * .10 - ty * .6, hz = dung * sin(t * .83) * .035, hipx = dung * sin(t * .5) * .008;
  /* chân: bước thật, gối gập khi nhấc */
  let l1 = -s * .62 * mv, l2 = s * .62 * mv, g1 = Math.max(0, co) * 1.05 * mv + .08 * mv, g2 = Math.max(0, -co) * 1.05 * mv + .08 * mv;
  /* tay buông: đung đưa ngược chân, khuỷu hơi gập */
  const vx = .205 + nu * -.022 + rong_(c) * .02; tL.set(-vx, .030 + .035 * mv, .045 + s * .165 * mv); tR.set(vx, .030 + .035 * mv, .045 - s * .165 * mv); let xL = 0, xR = 0, nh = 9;
  if (c.suitcase && c.suitcase.visible && mv > .1) { tR.set(.27, .05, -.10); }
  let cu = c.act && CU[c.act] ? c.act : c.cuchi; if (!cu && c.act === 'phone') cu = 'phone';
  if (cu && CU[cu]) { const a = CU[cu](t); tL.set(a[0], a[1], a[2]); tR.set(a[3], a[4], a[5]); xL = a[6]; xR = a[7]; if (cu === 'look') hy = sin(t * 1.6) * .35; if (cu === 'phone' || cu === 'nghi') hz = .10; if (cu === 'docthu') hx = .24; if (cu === 'play') hx = .14; if (cu === 'lau') hx = .16; }
  else if (c.noi > 0 && !c.sit) { const w = sin(t * 3.1), v = sin(t * 2.3 + 1); tR.lerp(X_.set(.155, .175 + .040 * w, .215 + .03 * v), .85); xR = -.5; if (v > .1) { tL.lerp(X_.set(-.155, .165 - .035 * w, .205), .75 * Math.min(1, (v - .1) * 3)); xL = -.5; } }
  if (c.noi > 0) { c.noi = Math.max(0, c.noi - dt); hx += sin(t * 5.2) * .035 + .02; hz += sin(t * 2.1) * .045; ty += sin(t * 1.9) * .04; }
  if (c.joy > 0) { c.joy = Math.max(0, c.joy - dt); const k = Math.min(1, c.joy * 3); y += abs(sin(c.joy * 9)) * .13 * k; tL.set(-.235, .56, .12); tR.set(.235, .56, .12); xL = xR = -.8; hx = -.12; g1 = g2 = .25 * abs(cos(c.joy * 9)); l1 = l2 = -.12 * abs(cos(c.joy * 9)); nh = 16; }
  else if (c.wave > 0) { c.wave = Math.max(0, c.wave - dt); tR.set(.355 + sin(t * 11) * .055, .520, .120); xR = -1.35; hz = .09; nh = 14; }
  if (c.sad > 0) { c.sad = Math.max(0, c.sad - dt); hx = .34; tx += .10; y -= .006; }
  if (c.bow > 0) { const k = Math.min(1, c.bow); tx = .62 * k; hx = .16 * k; if (!cu) { tL.set(-.045, .04, .175); tR.set(.045, .055, .180); xL = xR = .8; } }
  if (c.nghieng) { hz += c.nghieng; } if (c.cui) { tx += c.cui; hx += c.cui * .5; }
  if (c.sit) { y = .33; l1 = l2 = -1.45; g1 = g2 = 1.42; tx = Math.max(tx, .02); if (!cu && !(c.wave > 0)) { tL.set(-.115, .02, .235); tR.set(.115, .02, .235); xL = xR = 1.3; } }
  if (c.swim) { y = .42 + sin(t * 2.1) * .035; tx = .10; tz = sin(t * 1.7) * .05; if (!(c.wave > 0)) { tL.set(-.19, .19, .235); tR.set(.19, .19, .235); } l1 = sin(t * 7) * .5; l2 = -l1; g1 = g2 = .3; }
  if (c.nhinDau) { hy = c.nhinDau.y; hx += c.nhinDau.x; }
  const k = K(nh), k2 = K(8), br = sin(t * 2.2);
  D.L.lerp(tL, k); D.R.lerp(tR, k); D.xL = lerp(D.xL, xL, k); D.xR = lerp(D.xR, xR, k); for (const [n, v] of [['tx', tx], ['ty', ty], ['tz', tz], ['hx', hx], ['hy', hy], ['hz', hz], ['hipx', hipx]]) D[n] = lerp(D[n], v, k2);
  D.y = lerp(D.y, y, K(22)); const kk = K(26); D.l1 = lerp(D.l1, l1, kk); D.l2 = lerp(D.l2, l2, kk); D.g1 = lerp(D.g1, g1, kk); D.g2 = lerp(D.g2, g2, kk);
  c.hips.position.y = D.y; c.hips.position.x = D.hipx; c.torso.rotation.set(D.tx, D.ty, D.tz); c.torso.scale.set(1 + br * .006, 1 - br * .004, 1 + br * .014); c.head.rotation.set(D.hx, D.hy, D.hz);
  c.legL.rotation.x = D.l1; c.legR.rotation.x = D.l2; c.goiL.rotation.x = D.g1; c.goiR.rotation.x = D.g2; c.legL.rotation.z = c.sit ? -.05 : 0; c.legR.rotation.z = c.sit ? .05 : 0;
  datTay(c, 'L', D.L); datTay(c, 'R', D.R); c.tayL.rotation.y = -D.xL; c.tayR.rotation.y = D.xR;
  if (c.guong) { const g = c.guong; if (c.joy > 0 && !g.tam) { g.tam = 'vui'; g.tamT = .1; } if (c.sad > 0 && !g.tam && g.kieu === 'thuong') { g.tam = 'buon'; g.tamT = .1; } buocMat(c, dt); }
}
const rong_ = c => c.look.ao === 'aomua' ? 1.4 : 0;
datNguoi(nguoi);
