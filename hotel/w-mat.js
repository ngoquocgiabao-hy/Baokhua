/* =====================================================================
   GƯƠNG MẶT BIẾT DIỄN (v10 · 27/12/2026)
   Mắt, mày, miệng, má, nước mắt vẽ thẳng trong shader của da mặt: nét ở mọi cỡ màn, không tải ảnh, không đẩy
   ảnh mới mỗi khung hình nên điện thoại yếu vẫn mượt. Mỗi nét là một con số trong KIEU, đổi số là đổi cảm xúc.
     vatLieuNguoi()        vật liệu chung cho áo quần, tóc, da tay
     vatLieuMat(o)         vật liệu riêng cho đầu của một nhân vật (có uniforms gương mặt)
     vienNguoi(c)          viền nét cùng tông màu, dày đều theo khoảng cách
     KIEU                  bảng cảm xúc · datMat(c, 'khoc', giây) · buocMat(c, dt) mỗi khung
   ===================================================================== */
import * as THREE from 'three';

/* bậc sáng mềm: có ranh giới sáng tối rõ như hoạt hình nhưng mép êm */
export const BAC = (() => { const n = 64, d = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { const x = i / (n - 1), s = Math.min(1, Math.max(0, (x - .44) / .2)), k = .56 + .44 * s * s * (3 - 2 * s); d.set([k * 255, k * 255, k * 255, 255], i * 4); } const t = new THREE.DataTexture(d, n, 1); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; })();

const DINH = s => s.replace('#include <common>', '#include <common>\nattribute float loai; varying float vL; varying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvL = loai; vP = position;');
/* ánh ven, da ửng ở chỗ giáp sáng tối, vòng sáng trên tóc, bóng loáng của giày và kính */
const ANH = `
  { vec3 Vn = normalize(vViewPosition); float nv = saturate(dot(normal, Vn)); float ven = pow(1. - nv, 3.2);
    outgoingLight += reflectedLight.indirectDiffuse * ven * 1.15 + sangMat * (.35 + .65 * saturate(dot(reflectedLight.indirectDiffuse, vec3(1.)) ));
    #if NUM_DIR_LIGHTS > 0
      vec3 Ld = directionalLights[0].direction; float nl = dot(normal, Ld), manh = saturate(dot(directionalLights[0].color, vec3(.2)));
      if (vL > .5 && vL < 1.5) { float giap = smoothstep(-.4, .05, nl) * (1. - smoothstep(.05, .6, nl)); outgoingLight += vec3(.105, .012, .004) * giap * (.35 + manh); }
      if (vL > 1.5 && vL < 2.5) { float y = vP.y - TOCY + .022 * sin(atan(vP.x, vP.z) * 13.) + .012 * sin(atan(vP.x, vP.z) * 29. + 1.); float vong = exp(-y * y / .0011) * smoothstep(.25, .8, nv) * smoothstep(-.5, .5, nl);
        outgoingLight += (diffuseColor.rgb * 1.6 + .10) * vong * (.25 + .75 * manh); }
      if (vL > 2.5) { float sp = pow(saturate(dot(normal, normalize(Ld + Vn))), 48.); outgoingLight += vec3(.75) * smoothstep(.25, .6, sp) * (.3 + .7 * manh); }
    #endif
  }
`;
const GOP = (sh, mat) => {
  sh.vertexShader = DINH(sh.vertexShader);
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vL; varying vec3 vP;\n#define TOCY .47\n' + (mat || ''))
    .replace('#include <color_fragment>', '#include <color_fragment>\nvec3 sangMat = vec3(0.);\n' + (mat ? 'if (vL > .5 && vL < 1.5) guongMat(diffuseColor.rgb, sangMat);' : ''))
    .replace('#include <opaque_fragment>', ANH + '\n#include <opaque_fragment>');
};
let CHUNG = null;
export function vatLieuNguoi() {
  if (CHUNG) return CHUNG; CHUNG = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: BAC }); CHUNG.onBeforeCompile = s => GOP(s); CHUNG.customProgramCacheKey = () => 'nguoi'; return CHUNG;
}
let VIEN = null;
export function vienNguoi() {
  if (VIEN) return VIEN; VIEN = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide });
  VIEN.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n{ float xa = -(modelViewMatrix * vec4(position, 1.)).z; float day = isOrthographic ? .011 : clamp(xa * .0016, .0032, .016); transformed += normalize(normal) * day; }')
      .replace('#include <common>', '#include <common>\n#ifndef USE_FOG\n#endif');
    s.vertexShader = s.vertexShader.replace('isOrthographic ?', '(projectionMatrix[2][3] == 0.) ?');
    s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb * .26, vec3(.045, .022, .05), .45);');
  };
  VIEN.customProgramCacheKey = () => 'vien-nguoi'; return VIEN;
}

/* toạ độ mặt: gốc ở tâm đầu, x sang phải người xem, y lên trên; nửa rộng của đầu khoảng .325 */
const GLSL_MAT = `
uniform vec4 uA; // mở mắt trái, phải, mắt cười, giận
uniform vec4 uB; // buồn, nhìn ngang, nhìn dọc, cỡ con ngươi
uniform vec4 uC; // mày nâng, mày chéo, miệng mở, miệng rộng
uniform vec4 uD; // miệng cong, má hồng, nước mắt, lệch miệng
uniform vec4 uE; // tuổi già, son, nốt ruồi, cỡ mắt
uniform vec4 uF; // mi dài, mày dày, giờ, râu
uniform vec3 uMong1, uMong2, uMay, uSon;
float mem(float a, float b, float x) { return smoothstep(a, b, x); }
float gau(vec2 p) { return exp(-dot(p, p)); }
void guongMat(inout vec3 da, inout vec3 sang) {
  vec3 P = vP - vec3(0., .30, 0.); if (P.z < .02) { return; }
  float px = max(length(vec2(dFdx(P.x), dFdy(P.x))), length(vec2(dFdx(P.y), dFdy(P.y)))) * .9 + .0004;
  float ben = P.x < 0. ? -1. : 1.; vec3 goc = da;
  /* da: trán khuất dưới tóc, má và chóp mũi ửng */
  da *= mix(vec3(1.), vec3(.86, .74, .76), mem(.115, .20, P.y));
  da = mix(da, goc * vec3(1.02, .80, .78), .30 * gau(vec2(P.x / .035, (P.y + .098) / .026)));
  float ma = gau(vec2((abs(P.x) - .205) / .062, (P.y + .118) / .038)); da = mix(da, mix(goc, vec3(1., .36, .38), .55), ma * uD.y);
  { vec2 h = vec2(abs(P.x) - .205, P.y + .118); float g = abs(fract((h.x + h.y * .55) / .021) - .5) * .021; da = mix(da, vec3(.93, .33, .36), (1. - mem(.0014, .0014 + px, g)) * mem(.3, .75, ma) * mem(.62, 1., uD.y) * .55); }
  /* bóng nhỏ dưới mũi */
  da = mix(da, goc * vec3(.80, .58, .55), .75 * gau(vec2(P.x / .017, (P.y + .122) / .0062))); sang += vec3(.10) * gau(vec2((P.x + .006) / .009, (P.y + .088) / .009));
  /* nếp tuổi */
  if (uE.x > 0.) { vec3 nep = goc * vec3(.74, .55, .52); float ax = abs(P.x);
    float n1 = abs(length(vec2(ax - .205, P.y + .235)) - .125 - .02 * uD.x); da = mix(da, nep, uE.x * .8 * (1. - mem(.0016, .0016 + px * 1.6, n1)) * mem(-.215, -.17, P.y) * (1. - mem(-.135, -.115, P.y)) * step(ax, .16));
    float n2 = abs(P.y + .128 - 1.6 * (ax - .135) * (ax - .135) * 3.); da = mix(da, nep, uE.x * .55 * (1. - mem(.0012, .0012 + px * 1.6, n2)) * step(abs(ax - .135), .055));
    for (int i = 0; i < 3; i++) { float fi = float(i); float n3 = abs(P.y - .135 - fi * .021 + .25 * P.x * P.x); da = mix(da, nep, uE.x * .42 * (1. - mem(.0012, .0012 + px * 1.6, n3)) * (1. - mem(.075 + .02 * fi, .11 + .02 * fi, ax))); }
    for (int i = 0; i < 3; i++) { float fi = float(i) - 1.; vec2 q = vec2(ax - .232, P.y + .035); float n4 = abs(q.y - fi * q.x * .75 - fi * .004); da = mix(da, nep, uE.x * .6 * (1. - mem(.001, .001 + px * 1.6, n4)) * step(0., q.x) * step(q.x, .026)); } }
  if (uF.w > 0.) { float r = mem(-.10, -.20, P.y) * (1. - mem(.20, .26, abs(P.x))); r *= 1. - .8 * gau(vec2(P.x / .06, (P.y + .185) / .02)); float cham = step(.62, fract(sin(dot(floor(P.xy * 190.), vec2(12.98, 78.23))) * 43758.5)); da = mix(da, uMay, uF.w * r * (.16 + .3 * cham)); }
  if (uE.z > .5) { vec2 q = P.xy - vec2(.118, -.108); da = mix(da, vec3(.20, .09, .08), 1. - mem(.0068, .0068 + px, length(q))); }

  /* ---- mắt ---- */
  float mo = ben < 0. ? uA.x : uA.y; vec2 cỡ = vec2(0.);
  float ew = .083 * uE.w, hu = .092 * uE.w, hl = .070 * uE.w; vec2 e = vec2(abs(P.x) - .137, P.y + .028); float x = e.x / ew, y = e.y - .010 * x;
  float x2 = clamp(1. - x * x, 0., 1.), vomT = pow(x2, .56), vomD = pow(x2, .78);
  float nham = mix(-hl * .62 * vomD, hu * .36 * vomD - hl * .15, uA.z);
  float yT = mix(nham, hu * vomT * (1. - uA.w * .46 * mem(.7, -1., x)) * (1. - uB.x * .42 * mem(-.7, 1., x)), clamp(mo, 0., 1.)) + hu * .16 * max(0., mo - 1.) * vomT;
  float yD = mix(nham, -hl * vomD * (1. - uA.z * .55), clamp(mo * 1.5, 0., 1.));
  float trong = step(abs(x), 1.) * mem(yD - px, yD + px, y) * (1. - mem(yT - px, yT + px, y));
  if (trong > 0.) {
    vec3 m = mix(vec3(.80, .80, .90), vec3(1., .995, .985), mem(0., .045, yT - y)); m = mix(m, vec3(.93, .74, .74), .45 * mem(.55, 1., abs(x)));
    vec2 g = vec2(P.x - ben * .137 - uB.y * .030 + ben * .004, P.y + .022 - uB.z * .026); float R = .0585 * uB.w * uE.w; vec2 q = g / vec2(R, R * 1.20); float d = length(q), aa = px / R;
    vec3 mg = mix(uMong1, uMong2, mem(.55, -.95, q.y)); float an = atan(q.y, q.x); mg *= .90 + .16 * sin(an * 23.) * mem(.3, .8, d) * (1. - mem(.8, 1., d));
    mg = mix(mg, uMong2 * 1.45 + .06, .75 * exp(-pow((d - .66) / .15, 2.)) * mem(.15, -.75, q.y));
    mg = mix(mg, uMong1 * .30, mem(.80, .97, d)); mg = mix(mg, vec3(.025, .012, .022), 1. - mem(.44 - aa, .47 + aa, d));
    mg *= mix(.42, 1., mem(.004, .050, yT - y));
    m = mix(m, mg, 1. - mem(1. - aa, 1. + aa, d));
    vec2 h1 = (q - vec2(-.34, .44)) / vec2(.31, .27); float a1 = 1. - mem(1. - aa * 4., 1. + aa * 4., length(h1)); vec2 h2 = (q - vec2(.40, -.44)) / vec2(.17, .15); float a2 = 1. - mem(1. - aa * 7., 1. + aa * 7., length(h2)); float a3 = 1. - mem(1. - aa * 9., 1. + aa * 9., length((q - vec2(.02, .66)) / .10));
    float lap = clamp(a1 + a2 * .85 + a3 * .7, 0., 1.); m = mix(m, vec3(1.), lap);
    /* rưng rưng: vệt nước đọng ở mí dưới, lấp lánh */
    float uot = mem(.0, .35, uD.z) * mem(.026, .004, y - yD); m = mix(m, mix(m * 1.5 + .12, vec3(.95, .97, 1.), .45), uot * (.42 + .28 * sin(P.x * 160. + uF.z * 5.))); 
    da = mix(da, m, trong); sang += trong * (lap * .55 + uot * .16);
  }
  /* mí mắt: đường mi trên dày dần ra đuôi, mi dưới mảnh, nếp mí */
  { float dd = .02, xa = clamp(x - dd, -1., 1.), xb = clamp(x + dd, -1., 1.); float doc = (pow(max(0., 1. - xb * xb), .56) - pow(max(0., 1. - xa * xa), .56)) * hu * clamp(mo, 0., 1.) / ((2. * dd) * ew); float chia = sqrt(1. + min(doc * doc, 9.));
    vec3 mi = mix(uMay * .35, vec3(.05, .02, .04), .6); float th = (.0055 + .0095 * mem(-1., .75, x)) * (.8 + .45 * uF.x) * chia * mix(.62, 1., clamp(mo, 0., 1.));
    float duoi = 1. + .13 * uF.x; float yy = y - yT - (x > .86 ? (x - .86) * .055 * uF.x : 0.); float a = mem(-px - .001, .0, yy) * (1. - mem(th - px, th + px, yy)) * (1. - mem(duoi - .10, duoi, x)) * mem(-1.03, -.9, x);
    da = mix(da, mi, a);
    if (uF.x > .3) for (int i = 0; i < 3; i++) { float fi = float(i); vec2 g0 = vec2(.60 + fi * .19, 0.); float ys = pow(max(0., 1. - min(.98, g0.x * g0.x)), .56) * hu * clamp(mo, 0., 1.) + mix(nham, 0., clamp(mo, 0., 1.)) + .004; vec2 q = vec2(e.x - g0.x * ew, y - ys); float t = clamp(dot(q, vec2(.62, .78)) / .021, 0., 1.); float l = length(q - vec2(.62, .78) * .021 * t); da = mix(da, mi, (1. - mem(.0030 * (1. - t), .0030 * (1. - t) + px, l)) * uF.x * step(.0, 1. - x + .9)); }
    float d2 = abs(y - yD + .001); da = mix(da, mix(mi, da, .35), (1. - mem(.0014, .0014 + px, d2)) * mem(-.35, .4, x) * step(x, .97) * step(.25, mo));
    float nm = abs(y - yT - th - .011 * (.5 + .5 * clamp(mo, 0., 1.)) + .004 * x * x); da = mix(da, goc * vec3(.70, .48, .46), .75 * (1. - mem(.0011, .0011 + px, nm)) * mem(-.75, -.45, x) * (1. - mem(.75, .98, x)));
  }
  /* mày */
  { float bw = .078; float bx = (abs(P.x) - .140) / bw; float lech = ben > 0. ? uD.w * .02 : 0.; float by = .112 + uC.x * .034 + lech + uC.y * .030 * bx - .020 * bx * bx + .004 * bx - max(0., -uC.y) * .010 * (bx * bx); float day = uF.y * (.0115 - .0062 * mem(-.3, 1., bx)); float n = abs(P.y - by);
    da = mix(da, uMay, .94 * (1. - mem(day - px, day + px, n)) * mem(-1.05, -.86, bx) * (1. - mem(.82, 1.06, bx))); }
  /* nước mắt lăn trên má */
  if (uD.z > .4) for (int i = 0; i < 2; i++) { float fi = float(i); float t = fract(uF.z * .42 + fi * .5 + ben * .17); vec2 c = vec2(.150 + .018 * t, -.098 - t * .20); vec2 q = vec2(abs(P.x) - c.x, P.y - c.y); q.x *= 1. + max(0., q.y) * 46.; float r = .0125 * mem(.4, .8, uD.z) * mem(0., .12, t) * (1. - mem(.86, 1., t)); float l = length(q); float a = 1. - mem(r - px, r + px, l); da = mix(da, mix(vec3(.62, .82, .98), vec3(.93, .98, 1.), mem(-r, r, q.y + q.x)), a * .92); sang += a * .22 * (1. - mem(r * .2, r * .45, length(q - vec2(-r * .3, r * .25))));
    float vet = (1. - mem(.0042, .0042 + px, abs(abs(P.x) - .150 - .09 * max(0., -.098 - P.y)))) * step(P.y, -.098) * step(c.y, P.y); da = mix(da, da * .35 + vec3(.62, .66, .70), vet * .62 * mem(.4, .8, uD.z)); }
  /* ---- miệng ---- */
  { float W = .058 * uC.w, mx = P.x - uD.w * .012, u = mx / W, my = P.y + .188; float u2 = clamp(1. - u * u, 0., 1.); float cong = uD.x * .034 * (u * u - .42) + uD.w * .010 * u; float mo2 = uC.z;
    float tr = cong + mo2 * .016 * sqrt(u2), du = cong - mo2 * .066 * pow(u2, .62); float trongM = step(abs(u), 1.) * mem(du - px, du + px, my) * (1. - mem(tr - px, tr + px, my)) * mem(.02, .08, mo2);
    if (uE.y > 0.) { float moi = (1. - mem(.0085, .0085 + px * 2., my - tr)) * mem(-.0125 - px * 2., -.0125, my - du) * (1. - mem(.80, .98, abs(u))); da = mix(da, uSon, moi * uE.y); }
    if (trongM > 0.) { vec3 m = mix(vec3(.36, .06, .10), vec3(.22, .03, .07), mem(-.03, .01, my)); vec2 q = vec2(mx / (W * .66), (my - du - .004) / (.030 * mo2 + .004)); m = mix(m, vec3(.95, .43, .46), 1. - mem(.9, 1.05, length(q))); float rang = mem(.18, .4, mo2) * (1. - mem(.0125 - px, .0125 + px, tr - my)) * (1. - mem(.80, .9, abs(u))); m = mix(m, vec3(1., .985, .97), rang); da = mix(da, m, trongM); }
    float net = min(abs(my - tr), mo2 > .05 ? abs(my - du) : 1.); float day = mix(.0034, .0026, mem(0., .2, mo2)) * (1. - .55 * u * u); da = mix(da, vec3(.42, .13, .14), (1. - mem(day - px * .5, day + px, net)) * (1. - mem(.93, 1.03, abs(u))));
    vec2 k = vec2(abs(mx) - W, my - uD.x * .034 * .58); da = mix(da, goc * vec3(.78, .52, .50), .65 * gau(k / .0052) * mem(.1, .6, uD.x));
    da = mix(da, goc * vec3(.84, .64, .60), .5 * gau(vec2(P.x / .030, (my - min(du, 0.) + .022) / .0055))); }
}
`;
export function vatLieuMat(o = {}) {
  const m = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: BAC }), C = c => ({ value: new THREE.Color(c) }), V = (...a) => ({ value: new THREE.Vector4(...a) });
  const u = m.userData.u = { uA: V(1, 1, 0, 0), uB: V(0, 0, 0, 1), uC: V(0, 0, 0, 1), uD: V(.5, .3, 0, 0), uE: V(o.gia || 0, o.son || 0, o.ruoi ? 1 : 0, o.coMat || 1), uF: V(o.mi == null ? .4 : o.mi, o.day || 1, 0, o.rau || 0), uMong1: C(o.mong1 || '#2a130c'), uMong2: C(o.mong2 || '#9a5a2c'), uMay: C(o.may || '#2b1d1a'), uSon: C(o.mauSon || '#e0596a') };
  m.onBeforeCompile = s => { Object.assign(s.uniforms, u); GOP(s, GLSL_MAT.replace(/cỡ/g, 'co_')); };
  m.customProgramCacheKey = () => 'mat-nguoi'; return m;
}

/* ---------- bảng cảm xúc ----------
   mt mở mắt · vui mắt cười · gian · buon · con cỡ con ngươi · may nâng mày · cheo mày (+ giận, − lo) · ho mở miệng · rong · cong (+ cười, − mếu) · hong má · le nước mắt · lech · nx, ny liếc */
export const TRUNG = { mt: 1, vui: .1, gian: 0, buon: .05, con: 1, may: 0, cheo: -.1, ho: 0, rong: 1, cong: .55, hong: .28, le: 0, lech: 0, nx: 0, ny: 0 };
export const KIEU = {
  thuong: {},
  vui: { vui: .55, mt: .96, may: .35, ho: .38, rong: 1.22, cong: 1.15, hong: .6 },
  cuoi: { mt: 0, vui: 1, may: .55, ho: .82, rong: 1.35, cong: 1.35, hong: .8 },          // cười tít mắt
  hien: { vui: .75, mt: .62, may: .2, cheo: -.25, cong: 1.05, rong: 1.1, hong: .5 },        // cười hiền
  buon: { mt: .78, buon: .75, may: -.1, cheo: -.95, cong: -.65, rong: .85, hong: .15, ny: -.7 },
  khoc: { mt: .7, buon: .85, vui: .2, may: .25, cheo: -1.25, cong: -.62, ho: .22, rong: .88, hong: .62, le: 1, con: 1.06 },
  rung: { mt: .92, buon: .45, may: .35, cheo: -.95, cong: .25, rong: .85, hong: .55, le: .36, con: 1.1 },   // rưng rưng
  cuoikhoc: { mt: .42, vui: .8, buon: .4, may: .35, cheo: -1.05, cong: 1.15, ho: .4, rong: 1.2, hong: .8, le: 1 },   // cười trong nước mắt
  goi: { mt: 1, buon: .5, may: .6, cheo: -1.25, ho: .42, cong: .05, rong: 1.05, hong: .75, le: 1, con: 1.04 },   // gọi với theo, nước mắt chảy
  ngong: { mt: 1.04, buon: .3, vui: .12, may: .75, cheo: -1.05, ho: .26, cong: .4, rong: .85, hong: .6, le: .9, con: 1.12 },   // ngóng, vừa mừng vừa sợ nhầm
  ngac: { mt: 1.25, con: .74, may: 1.05, cheo: -.2, ho: .72, rong: .62, cong: -.2, hong: .2 },
  sung: { mt: 1.15, con: .9, may: .85, cheo: -.35, ho: .28, rong: .6, cong: 0 },             // sững người
  lo: { mt: 1, buon: .4, may: .3, cheo: -1, cong: -.45, rong: .8, hong: .2 },
  gian: { mt: .86, gian: .9, may: -.45, cheo: 1.15, cong: -.8, rong: .9, hong: .5 },
  quyet: { mt: .95, gian: .4, may: -.15, cheo: .75, cong: .35, rong: 1, hong: .3 },
  nghi: { mt: .85, may: .25, cheo: .1, cong: -.1, rong: .7, lech: .9, nx: .8, ny: .7 },
  tinh: { mt: .9, vui: .4, may: .5, cong: .95, rong: 1.1, lech: 1.1, hong: .4, nx: -.3 },   // tinh nghịch
  xau: { mt: .72, vui: .4, buon: .35, may: .2, cheo: -.7, cong: .5, rong: .7, hong: 1, nx: .7, ny: -.6 },
  met: { mt: .5, buon: .5, may: -.1, cheo: -.55, cong: -.3, rong: .85, hong: .15 },
  dau: { mt: .15, vui: .25, buon: .3, gian: .4, may: -.2, cheo: -.6, cong: -.85, ho: .25, rong: 1.05, hong: .7 },
  nham: { mt: 0, vui: 0, cong: .4, may: 0 }
};
/** khẩu hình: [mở, rộng] */
const HINH = { a: [.85, 1.05], e: [.45, 1.1], i: [.24, 1.28], o: [.62, .62], u: [.3, .46], v: [.28, .5], m: [0, .9], n: [.18, .95] };
export function datMat(c, k, giay) { const g = c.guong; if (!g) return; if (giay) { g.tam = k; g.tamT = giay; } else { g.kieu = KIEU[k] ? k : 'thuong'; g.tam = null; } }
/** đọc theo pinyin: ds = [[giây, 'a'], …] tính từ lúc bắt đầu */
export function datHinh(c, ds, dai) { if (c.guong) { c.guong.hinh = ds; c.guong.hT = 0; c.guong.hD = dai || 9; } }
const mu = (a, b, k) => a + (b - a) * k;
export function taoGuong(m) { return { u: m.userData.u, kieu: 'thuong', tam: null, tamT: 0, s: Object.assign({}, TRUNG), chop: 1 + Math.random() * 3, cT: 0, lx: 0, ly: 0, lT: 0, hinh: null, hT: 0, noi: 0, t: Math.random() * 9 }; }
export function buocMat(c, dt) {
  const g = c.guong; if (!g) return; g.t += dt; if (g.tamT > 0) { g.tamT -= dt; if (g.tamT <= 0) g.tam = null; }
  const D = Object.assign({}, TRUNG, KIEU[g.tam || g.kieu]), s = g.s, k = 1 - Math.exp(-dt * 11);
  /* khẩu hình khi nói: giữ nụ cười hay mếu của cảm xúc, chỉ đổi độ mở và bề rộng */
  let hm = null; if (g.hinh) { g.hT += dt; if (g.hT > g.hD) g.hinh = null; else { let i = g.hinh.length - 1; while (i > 0 && g.hinh[i][0] > g.hT) i--; hm = HINH[g.hinh[i][1]] || HINH.n; } }
  else if (c.noi > 0) { const w = Math.sin(g.t * 17) * .5 + Math.sin(g.t * 11.3) * .5; hm = [Math.max(0, .34 + .42 * w), .9 + .22 * Math.sin(g.t * 7.1)]; }
  const nhanh = 1 - Math.exp(-dt * 26); if (hm) { D.ho = hm[0]; D.rong = hm[1] * (.6 + .4 * D.rong); D.cong *= .75; }
  for (const n in TRUNG) s[n] = mu(s[n], D[n], n === 'ho' || n === 'rong' ? hm ? nhanh : k : n === 'le' ? k * .25 : k);
  /* mắt sống: đảo nhanh từng chút, chớp mắt */
  g.lT -= dt; if (g.lT <= 0) { g.lT = .7 + Math.random() * 2.2; const r = Math.random(); g.lx = r < .55 ? 0 : (Math.random() - .5) * .55; g.ly = r < .55 ? 0 : (Math.random() - .5) * .35; if (g.cT <= 0 && Math.random() < .35) g.cT = .17; }
  g.chop -= dt; if (g.chop <= 0) { g.chop = 1.8 + Math.random() * 3.4; g.cT = .17; if (Math.random() < .18) g.chop = .28; }
  let mt = s.mt; if (g.cT > 0) { g.cT -= dt; const q = 1 - Math.abs(g.cT / .17 - .5) * 2; mt *= 1 - Math.min(1, Math.max(0, q) * 1.5); }
  const nh = c.nhin || g; const nx = Math.max(-1.1, Math.min(1.1, s.nx + (c.nhin ? c.nhin.x : g.lx))), ny = Math.max(-1, Math.min(1, s.ny + (c.nhin ? c.nhin.y : g.ly)));
  const u = g.u; u.uA.value.set(mt, mt, s.vui, s.gian); u.uB.value.set(s.buon, nx, ny, s.con); u.uC.value.set(s.may + (hm ? .12 * Math.sin(g.t * 3.1) : 0), s.cheo, s.ho, s.rong); u.uD.value.set(s.cong, s.hong, s.le, s.lech); u.uF.value.z = g.t;
}
