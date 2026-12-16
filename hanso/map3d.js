/* Hán Sở tranh hùng · sa bàn 3D châu Á (Three.js tự host)
   Đọc ảnh đã nướng sẵn (tools/hanso/bake-run.js): địa hình tô sẵn + bóng núi, lưới vùng có trường biên giới, độ cao.
   Lãnh thổ và biên giới vẽ bằng shader (đổi chủ là đổi ngay, biên mượt ở mọi mức phóng), thành trì theo văn hóa từng vùng,
   đạo quân là tượng lính nhỏ (bộ binh khiên giáo, nỏ thủ, kỵ binh, chủ tướng cưỡi ngựa) cắm cờ hiệu, nhãn chữ HTML, máy quay kéo/thu phóng/xoay. */
import * as THREE from 'three';
import * as G from './geo.js';
import { PROVS, FACTIONS } from './data.js';

export const VS = 3.2;   // phóng đại độ cao
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const hex = c => { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const RM = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
let FAC_KEY = {}; const keyFacs = list => { FAC_KEY = {}; list.forEach((f, i) => { FAC_KEY[f.id] = f.neutral ? 255 : (i % 250) + 1; }); FAC_KEY.ta = 252; }; keyFacs(FACTIONS);
const RG_CUL = { tn: 'han', bac: 'steppe', tay: 'oasis', tang: 'tibet', tnam: 'yi', nam: 'viet', dong: 'han', oa: 'wa', an: 'india',
  anh: 'celt', iberia: 'celt', gaul: 'celt', ducvt: 'norse', trungau: 'celt', italia: 'roman', hylap: 'greek', dongau: 'steppe', bacau: 'norse', nga: 'forest', bacphi: 'arab' };   /* phần 6: miền châu Âu – Bắc Phi */

async function rawImage(url) {   // giải mã PNG thành byte thô (không đổi màu) để đọc đúng mã vùng
  const blob = await (await fetch(url)).blob();
  let bmp; try { bmp = await createImageBitmap(blob, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); } catch (e) { bmp = await createImageBitmap(blob); }
  const c = document.createElement('canvas'); c.width = bmp.width; c.height = bmp.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(bmp, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height).data; bmp.close?.(); return { w: c.width, h: c.height, d };
}
const loadImg = url => new Promise((res, rej) => { const i = new Image(); i.decoding = 'async'; i.onload = () => res(i); i.onerror = () => rej(new Error('ảnh ' + url)); i.src = url; });

export async function createMap(o) {
  const { canvas, labels, world, step = async () => {}, base = 'v/' } = o, W = world, n = PROVS.length;
  const lowPower = (navigator.hardwareConcurrency || 4) <= 4 || /Android|iPhone|iPad/i.test(navigator.userAgent);
  const big = !lowPower && Math.max(screen.width, screen.height) * (devicePixelRatio || 1) > 1700;
  const Q = big ? '3k' : '2k';

  /* ---------- renderer, cảnh, máy quay, ánh sáng ---------- */
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !lowPower || devicePixelRatio < 2, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, lowPower ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.06;
  const scene = new THREE.Scene(); const BG = new THREE.Color(0x1c130d);
  scene.background = BG; scene.fog = new THREE.Fog(BG, 400, 1200);
  const camera = new THREE.PerspectiveCamera(36, 1, .5, 3000), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -1.5);
  scene.add(new THREE.HemisphereLight(0xfff4e2, 0x4a3524, 1.3));
  const sun = new THREE.DirectionalLight(0xffe7c4, 2.2); sun.position.set(-90, 150, -70); scene.add(sun);
  const rim = new THREE.DirectionalLight(0x9ab8ff, .35); rim.position.set(80, 60, 120); scene.add(rim);
  const SUN = sun.position.clone().normalize();

  /* ---------- 1. nạp ảnh đã nướng ---------- */
  await step(0);
  const [terrImg, idsRaw, hRaw] = await Promise.all([loadImg(base + `terrain-${Q}.webp`), rawImage(base + `ids-${Q}.png`), rawImage(base + 'height.png')]);
  const TW = idsRaw.w, TH = idsRaw.h, ids = new Uint16Array(TW * TH); for (let k = 0; k < TW * TH; k++) ids[k] = idsRaw.d[k * 4] | ((idsRaw.d[k * 4 + 2] >> 7) << 8);   /* mã vùng 9 bit: R + bit cao trong B */
  const GW = hRaw.w, GH = hRaw.h, Hh = new Float32Array(GW * GH); for (let k = 0; k < GW * GH; k++) Hh[k] = ((hRaw.d[k * 4] << 8) | hRaw.d[k * 4 + 1]) / 16000 - 1;
  const hRawAt = (x, z) => { const fx = clamp((x - G.X0) / G.MW * (GW - 1), 0, GW - 1.001), fz = clamp((z - G.Z0) / G.MH * (GH - 1), 0, GH - 1.001), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = j * GW + i;
    return (Hh[k] * (1 - u) + Hh[k + 1] * u) * (1 - v) + (Hh[k + GW] * (1 - u) + Hh[k + GW + 1] * u) * v; };
  const hAt = (x, z) => Math.max(hRawAt(x, z), 0) * VS;   // độ cao thế giới (mặt nước = 0)
  const tex = new THREE.Texture(terrImg); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); tex.needsUpdate = true;
  const idTex = new THREE.DataTexture(new Uint8Array(idsRaw.d.buffer.slice(0)), TW, TH, THREE.RGBAFormat, THREE.UnsignedByteType);
  idTex.magFilter = idTex.minFilter = THREE.NearestFilter; idTex.generateMipmaps = false; idTex.flipY = false; idTex.needsUpdate = true;
  const NID = 512, ownData = new Uint8Array(NID * 4), ownTex = new THREE.DataTexture(ownData, NID, 1, THREE.RGBAFormat); ownTex.magFilter = ownTex.minFilter = THREE.NearestFilter;
  ownData[G.WATER * 4 + 3] = 253; ownData[G.WILD * 4 + 3] = 254; ownTex.needsUpdate = true;
  const flagData = new Uint8Array(NID * 4), flagTex = new THREE.DataTexture(flagData, NID, 1, THREE.RGBAFormat); flagTex.magFilter = flagTex.minFilter = THREE.NearestFilter; flagTex.needsUpdate = true;
  const U = { uIds: { value: idTex }, uOwn: { value: ownTex }, uFlags: { value: flagTex }, uSel: { value: -1 }, uTime: { value: 0 }, uSz: { value: new THREE.Vector2(TW, TH) }, uTexel: { value: G.MW / TW } };
  await step(1);

  /* ---------- 2. lưới địa hình + lãnh thổ bằng shader ---------- */
  const SX = lowPower ? 480 : 900, SZ = Math.round(SX * G.MH / G.MW);
  const geo = new THREE.PlaneGeometry(G.MW, G.MH, SX, SZ); geo.rotateX(-Math.PI / 2); geo.translate(G.CX, 0, G.CZ);
  const pos = geo.attributes.position; for (let k = 0; k < pos.count; k++) pos.setY(k, hRawAt(pos.getX(k), pos.getZ(k)) * VS);
  geo.computeVertexNormals();
  const mat = new THREE.MeshLambertMaterial({ map: tex });
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.fragmentShader = `uniform sampler2D uIds; uniform sampler2D uOwn; uniform sampler2D uFlags; uniform float uSel; uniform float uTime; uniform vec2 uSz; uniform float uTexel;
      float bOf(vec4 t) { return floor(t.b * 255.0 + 0.5); }
      float idOf(vec4 t) { return floor(t.r * 255.0 + 0.5) + 256.0 * floor(bOf(t) / 128.0); }
      float nbOf(vec4 t) { return floor(t.g * 255.0 + 0.5) + 256.0 * mod(floor(bOf(t) / 64.0), 2.0); }
      vec4 ownOf(float id) { return texelFetch(uOwn, ivec2(int(id), 0), 0); }
      float sdOf(vec4 t, float a) { float id = idOf(t); if (abs(id - 510.0) < 0.5) return 4.0; return (abs(id - a) < 0.5 ? 1.0 : -1.0) * mod(bOf(t), 64.0) * 0.25; }
      float landOf(vec4 t) { return abs(idOf(t) - 510.0) < 0.5 ? 0.0 : 1.0; }
      ` + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      {
        vec2 tc = vec2(vMapUv.x, 1.0 - vMapUv.y) * uSz - 0.5, fl = floor(tc), f = tc - fl; ivec2 i0 = ivec2(fl), mx = ivec2(uSz) - 1;
        vec4 t00 = texelFetch(uIds, clamp(i0, ivec2(0), mx), 0), t10 = texelFetch(uIds, clamp(i0 + ivec2(1, 0), ivec2(0), mx), 0);
        vec4 t01 = texelFetch(uIds, clamp(i0 + ivec2(0, 1), ivec2(0), mx), 0), t11 = texelFetch(uIds, clamp(i0 + ivec2(1, 1), ivec2(0), mx), 0);
        vec4 tn = f.x < 0.5 ? (f.y < 0.5 ? t00 : t01) : (f.y < 0.5 ? t10 : t11);
        float A = idOf(tn), NB = nbOf(tn);
        float sd = mix(mix(sdOf(t00, A), sdOf(t10, A), f.x), mix(sdOf(t01, A), sdOf(t11, A), f.x), f.y);
        float R = sd >= 0.0 ? A : NB, Ro = sd >= 0.0 ? NB : A;
        float land = smoothstep(0.25, 0.75, mix(mix(landOf(t00), landOf(t10), f.x), mix(landOf(t01), landOf(t11), f.x), f.y));
        float d = abs(sd) * uTexel, px = max(length(vec2(dFdx(tc.x), dFdy(tc.x))), length(vec2(dFdx(tc.y), dFdy(tc.y)))) * uTexel;
        float pu = 0.5 + 0.5 * sin(uTime * 3.2);
        vec3 col = diffuseColor.rgb;
        if (R > 510.5) { float l = dot(col, vec3(0.333)); col = mix(col, vec3(l), 0.45) * vec3(0.84, 0.82, 0.78); }
        else if (abs(R - 510.0) > 0.5) {
          vec4 oR = ownOf(R), oN = ownOf(Ro); bool neu = oR.a > 0.995; bool fb = abs(oR.a - oN.a) > 0.002;
          float zf = smoothstep(0.08, 0.6, px), al = neu ? 0.1 + 0.04 * zf : 0.2 + 0.14 * zf;
          if (fb) al += (neu ? 0.08 : 0.26) * pow(1.0 - clamp(d / 3.4, 0.0, 1.0), 2.0);
          col = mix(col, oR.rgb, al * land);
          if (neu) { float st = fract((tc.x + tc.y) * uTexel * 0.42); col = mix(col, col * 0.78 + 0.06, step(st, 0.2) * 0.5 * land); }
          if (fb) { float hw = max(0.24, px * 1.15), e = 1.0 - smoothstep(hw - px, hw + px, d);
            col = mix(col, oR.rgb * 0.42, e * land); float e2 = max(0.0, (1.0 - smoothstep(hw + 0.3 - px, hw + 0.3 + px, d)) - e); col = mix(col, vec3(1.0, 0.95, 0.84), 0.2 * e2 * land); }
          else if (abs(R - Ro) > 0.5) { float hw = max(0.06, px * 0.6), e = (1.0 - smoothstep(hw - px, hw + px, d)) * (1.0 - smoothstep(0.35, 0.9, px)); col *= 1.0 - 0.32 * e * land; }
          if (abs(R - uSel) < 0.5) col = col * (1.2 + 0.1 * pu) + vec3(0.03, 0.025, 0.0);
          vec4 fg = texelFetch(uFlags, ivec2(int(R), 0), 0);
          col = mix(col, vec3(0.45, 0.95, 0.5), fg.r * (0.24 + 0.1 * pu) * land);
          col = mix(col, vec3(1.0, 0.28, 0.2), fg.g * (0.3 + 0.16 * pu) * land);
          col = mix(col, vec3(0.5, 0.75, 1.0), fg.b * 0.25 * land);
          col *= 1.0 - fg.a * 0.4 * land;
        }
        diffuseColor.rgb = col;
      }`);
  };
  const terrain = new THREE.Mesh(geo, mat); scene.add(terrain);
  /* nước biển */
  const waterMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTime: U.uTime, uSun: { value: SUN } },
    vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform float uTime; uniform vec3 uSun; varying vec3 vW;
      void main(){ vec2 p = vW.xz; float a = sin(p.x * 0.9 + uTime * 0.7) * cos(p.y * 0.8 - uTime * 0.5), b = sin(p.x * 2.6 - p.y * 1.9 + uTime * 1.6);
        vec3 nn = normalize(vec3(a * 0.07 + b * 0.04, 1.0, b * 0.05 - a * 0.03)); vec3 v = normalize(cameraPosition - vW);
        float fr = pow(1.0 - max(dot(nn, v), 0.0), 3.0); float sp = pow(max(dot(nn, normalize(v + uSun)), 0.0), 90.0);
        vec3 col = mix(vec3(0.05, 0.16, 0.2), vec3(0.42, 0.62, 0.66), fr * 0.7) + sp * 0.9;
        gl_FragColor = vec4(col, 0.3 + fr * 0.4 + sp * 0.3);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const water = new THREE.Mesh(new THREE.PlaneGeometry(G.MW, G.MH), waterMat); water.rotation.x = -Math.PI / 2; water.position.set(G.CX, .02, G.CZ); scene.add(water);
  /* thành sa bàn: viền đất + khung gỗ sơn mài + mặt bàn */
  {
    const v = [], idx = [], ring = [], RW = SX + 1, RH = SZ + 1;
    for (let i = 0; i < RW; i++) ring.push(i); for (let j = 1; j < RH; j++) ring.push(j * RW + RW - 1);
    for (let i = RW - 2; i >= 0; i--) ring.push((RH - 1) * RW + i); for (let j = RH - 2; j > 0; j--) ring.push(j * RW);
    ring.forEach((k, m) => { const x = pos.getX(k), z = pos.getZ(k), y = Math.max(pos.getY(k), 0); v.push(x, y, z, x, -6, z); if (m) { const a = (m - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } });
    const a = (ring.length - 1) * 2; idx.push(a, a + 1, 0, a + 1, 1, 0);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(idx); g.computeVertexNormals();
    scene.add(new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: 0x5e4129, side: THREE.DoubleSide })));
    const lac = new THREE.MeshStandardMaterial({ color: 0x5a1610, roughness: .42, metalness: .1 }), gold = new THREE.MeshStandardMaterial({ color: 0xc9a24a, roughness: .35, metalness: .75 });
    const FW = 9, fy0 = -6.5, fy1 = 1.4, fh = fy1 - fy0;
    [[G.CX, G.Z0 - FW / 2, G.MW + FW * 2, FW], [G.CX, G.Z1 + FW / 2, G.MW + FW * 2, FW], [G.X0 - FW / 2, G.CZ, FW, G.MH], [G.X1 + FW / 2, G.CZ, FW, G.MH]].forEach(([x, z, w, d]) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, fh, d), lac); m.position.set(x, fy0 + fh / 2, z); scene.add(m);
      const t = new THREE.Mesh(new THREE.BoxGeometry(w > d ? w + .2 : w * .3, .45, w > d ? d * .3 : d + .2), gold); t.position.set(x, fy1 + .12, z); scene.add(t);
    });
    for (const [x, z] of [[G.X0 - FW / 2, G.Z0 - FW / 2], [G.X1 + FW / 2, G.Z0 - FW / 2], [G.X0 - FW / 2, G.Z1 + FW / 2], [G.X1 + FW / 2, G.Z1 + FW / 2]]) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(FW * 1.15, fh + 1.4, FW * 1.15), gold); m.position.set(x, fy0 + fh / 2 + .5, z); scene.add(m);
    }
    const table = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), new THREE.MeshLambertMaterial({ color: 0x2a1b12 })); table.rotation.x = -Math.PI / 2; table.position.set(G.CX, fy0, G.CZ); scene.add(table);
  }
  await step(2);

  /* ---------- 3. Trường Thành ---------- */
  {
    const P2 = G.WALL.map(([lo, la]) => G.proj(lo, la)), segs = [];
    for (let k = 1; k < P2.length; k++) { const [ax, az] = P2[k - 1], [bx, bz] = P2[k], L = Math.hypot(bx - ax, bz - az), m = Math.ceil(L / 1.3);
      for (let s = 0; s < m; s++) { const t0 = s / m, t1 = (s + 1) / m; segs.push([ax + (bx - ax) * t0, az + (bz - az) * t0, ax + (bx - ax) * t1, az + (bz - az) * t1]); } }
    const wm = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0), new THREE.MeshLambertMaterial({ color: 0xb8a68a }), segs.length + Math.ceil(segs.length / 6));
    const M = new THREE.Matrix4(), Qq = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0); let c = 0;
    segs.forEach(([ax, az, bx, bz], k) => { const x = (ax + bx) / 2, z = (az + bz) / 2, L = Math.hypot(bx - ax, bz - az), y = hAt(x, z) - .05;
      Qq.setFromAxisAngle(Y, -Math.atan2(bz - az, bx - ax)); M.compose(new THREE.Vector3(x, y, z), Qq, new THREE.Vector3(L + .05, .34, .2)); wm.setMatrixAt(c++, M);
      if (k % 6 === 0) { M.compose(new THREE.Vector3(ax, hAt(ax, az) - .05, az), Qq, new THREE.Vector3(.42, .66, .42)); wm.setMatrixAt(c++, M); } });
    wm.count = c; scene.add(wm);
  }

  /* ---------- 4. bộ hình dùng lại ---------- */
  const box = new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0);
  const roofG = new THREE.LatheGeometry([[0, 1], [.12, .86], [.42, .42], [.8, .12], [1.1, -.02], [1.16, .06]].map(([x, y]) => new THREE.Vector2(x, y)), 4).rotateY(Math.PI / 4);
  const yurtG = new THREE.LatheGeometry([[0, 1.02], [.12, .98], [.55, .78], [.98, .56], [1, .52], [1, 0], [0, 0]].map(([x, y]) => new THREE.Vector2(x, y)), 14);
  const domeG = new THREE.LatheGeometry([[0, 1], [.38, .93], [.7, .72], [.92, .4], [1, 0], [0, 0]].map(([x, y]) => new THREE.Vector2(x, y)), 14);
  const coneG = new THREE.CylinderGeometry(0, 1, 1, 10).translate(0, .5, 0);
  const prismG = new THREE.CylinderGeometry(.5, .5, 1, 3).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2);   // mái hai mái: nóc chạy theo trục x, đỉnh hướng lên
  prismG.computeBoundingBox(); prismG.translate(0, -prismG.boundingBox.min.y, 0);
  const cylG = new THREE.CylinderGeometry(1, 1, 1, 10).translate(0, .5, 0);
  const plinthG = new THREE.CylinderGeometry(1, 1.12, 1, 12).translate(0, -.5, 0);
  function batch(g, m, cap) { const im = new THREE.InstancedMesh(g, m, cap); im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.count = 0; im.frustumCulled = false; scene.add(im); return im; }
  const lam = c => new THREE.MeshLambertMaterial({ color: c });
  const B = {
    plinth: batch(plinthG, lam(0xffffff), n + 4), wall: batch(box, lam(0xffffff), n * 26), tower: batch(box, lam(0xffffff), n * 8), hall: batch(box, lam(0xffffff), n * 4),
    roof: batch(roofG, lam(0xffffff), n * 16), house: batch(box, lam(0xffffff), n * 14), pole: batch(new THREE.CylinderGeometry(.03, .035, 1, 5).translate(0, .5, 0), lam(0x3a2a1c), n * 30 + 260),
    yurt: batch(yurtG, lam(0xffffff), n * 8), dome: batch(domeG, lam(0xffffff), n * 4), cone: batch(coneG, lam(0xffffff), n * 6), prism: batch(prismG, lam(0xffffff), n * 12), cyl: batch(cylG, lam(0xffffff), n * 14)
  };
  /* ---------- tượng lính: gộp nhiều khối, phần mang màu phe đổi theo màu từng đạo quân ---------- */
  function figure(parts) {
    const P = [], N = [], C = [], T = [];
    for (const [g0, color, team, m] of parts) { const g = g0.index ? g0.toNonIndexed() : g0.clone(); if (m) g.applyMatrix4(m); const p = g.attributes.position, nn = g.attributes.normal, c = new THREE.Color(color);
      for (let k = 0; k < p.count; k++) { P.push(p.getX(k), p.getY(k), p.getZ(k)); N.push(nn.getX(k), nn.getY(k), nn.getZ(k)); C.push(c.r, c.g, c.b); T.push(team); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('aTeam', new THREE.Float32BufferAttribute(T, 1)); return g;
  }
  const M_ = (x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
  const bx = new THREE.BoxGeometry(1, 1, 1), sph = new THREE.SphereGeometry(1, 10, 8), cyl = new THREE.CylinderGeometry(1, 1, 1, 8), cone = new THREE.CylinderGeometry(0, 1, 1, 8), cylT = new THREE.CylinderGeometry(.75, 1, 1, 8);
  const SKIN = 0xd8b08a, DARK = 0x3a2a20, IRON = 0x5c6068, WOOD = 0x6b4a2a, LEATH = 0x7a5232, GOLD = 0xd8b04a, HORSE = 0x6a4428, PLUME = 0xb82424;
  const body = (y0 = 0) => [[bx, DARK, 0, M_(-.05, y0 + .15, 0, .09, .3, .1)], [bx, DARK, 0, M_(.05, y0 + .15, 0, .09, .3, .1)], [cylT, 0xffffff, 1, M_(0, y0 + .46, 0, .14, .36, .11)],
    [cyl, LEATH, 0, M_(0, y0 + .32, 0, .15, .05, .12)], [bx, IRON, 0, M_(0, y0 + .5, .06, .2, .2, .03)], [sph, SKIN, 0, M_(0, y0 + .73, 0, .075, .08, .075)],
    [cone, IRON, 0, M_(0, y0 + .84, 0, .085, .12, .085)], [cyl, IRON, 0, M_(0, y0 + .79, 0, .095, .02, .095)]];
  const soldierG = figure([...body(), [cyl, 0xffffff, 1, M_(-.16, .45, .07, .15, .03, .15, Math.PI / 2)], [sph, IRON, 0, M_(-.16, .45, .1, .035, .035, .02)],
    [cyl, WOOD, 0, M_(.17, .62, 0, .012, 1.15, .012)], [cone, IRON, 0, M_(.17, 1.24, 0, .028, .1, .028)], [bx, 0xffffff, 1, M_(.11, .5, 0, .05, .14, .1)]]);
  const archerG = figure([...body(), [bx, WOOD, 0, M_(0, .52, .17, .04, .04, .26)], [bx, WOOD, 0, M_(0, .55, .29, .36, .035, .035)], [bx, LEATH, 0, M_(.14, .5, -.08, .06, .22, .06, .3)],
    [cyl, 0xffffff, 1, M_(0, .9, 0, .1, .02, .1)]]);
  const horse = c => [[bx, c, 0, M_(0, .5, 0, .24, .24, .62)], [bx, c, 0, M_(0, .72, .3, .13, .34, .14, -.5)], [bx, c, 0, M_(0, .88, .45, .1, .12, .24, .25)],
    [bx, DARK, 0, M_(0, .82, .29, .03, .3, .1, -.5)], [bx, DARK, 0, M_(0, .5, -.34, .05, .28, .06, .5)],
    ...[[-.08, .22], [.08, .22], [-.08, -.22], [.08, -.22]].map(([x, z]) => [bx, c, 0, M_(x, .2, z, .06, .4, .06)]), [bx, 0xffffff, 1, M_(0, .63, -.02, .27, .06, .32)]];
  const rider = (armor, y0) => [[cylT, armor, armor === 0xffffff ? 1 : 0, M_(0, y0 + .3, 0, .13, .34, .11)], [sph, SKIN, 0, M_(0, y0 + .56, 0, .072, .078, .072)],
    [cone, IRON, 0, M_(0, y0 + .67, 0, .083, .12, .083)], [cyl, IRON, 0, M_(0, y0 + .62, 0, .092, .02, .092)], [bx, DARK, 0, M_(-.1, y0 + .08, .05, .06, .2, .14, .4)], [bx, DARK, 0, M_(.1, y0 + .08, .05, .06, .2, .14, .4)]];
  const cavG = figure([...horse(HORSE), ...rider(0xffffff, .62), [cyl, WOOD, 0, M_(.15, 1.05, .1, .012, 1.3, .012, .25)], [cone, IRON, 0, M_(.15, 1.67, .26, .026, .1, .026, .25)]]);
  const genG = figure([...horse(0x2a1e1a), ...rider(GOLD, .62), [bx, 0xffffff, 1, M_(0, 1.0, -.12, .26, .42, .03, .18)], [cyl, PLUME, 0, M_(0, 1.42, 0, .02, .16, .02)], [sph, PLUME, 0, M_(0, 1.5, -.02, .04, .05, .04)],
    [cyl, IRON, 0, M_(.17, 1.1, .1, .014, 1.4, .014, .2)], [bx, GOLD, 0, M_(.17, 1.78, .24, .07, .1, .015, .2)]]);
  const figMat = new THREE.MeshLambertMaterial({ vertexColors: true });
  figMat.onBeforeCompile = sh => {
    sh.vertexShader = 'attribute float aTeam;\n' + sh.vertexShader.replace('#include <color_vertex>', `vColor = vec3(color);
      #ifdef USE_INSTANCING_COLOR
        vColor = mix(color, color * instanceColor, aTeam);
      #endif`);
  };
  const F = { sol: batch(soldierG, figMat, 1600), arc: batch(archerG, figMat, 900), cav: batch(cavG, figMat, 900), gen: batch(genG, figMat, 200),
    plate: batch(new THREE.CylinderGeometry(1, 1.06, .12, 24).translate(0, .06, 0), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .5, metalness: .2 }), 220) };
  /* bảng chữ cho cờ hiệu */
  /* bảng chữ cờ hiệu: 32×16 ô (512 chữ), dựng lại khi đổi thời đại (con dấu các nước mỗi thời một khác) */
  let chIdx = {}; const atl = document.createElement('canvas'); atl.width = 2048; atl.height = 1024;
  function drawAtlas(chars) { const CH = [...new Set(['宝', '义', '豪'].concat(chars || []))].slice(0, 512); chIdx = {}; CH.forEach((c, k) => { chIdx[c] = k; });
    const a = atl.getContext('2d'); a.fillStyle = '#000'; a.fillRect(0, 0, 2048, 1024); a.fillStyle = '#fff'; a.textAlign = 'center'; a.textBaseline = 'middle';
    a.font = 'bold 52px "Noto Serif SC","Noto Serif CJK SC","Source Han Serif SC","Songti SC","STSong","SimSun","Noto Sans SC","PingFang SC","Microsoft YaHei","WenQuanYi Zen Hei",serif';
    CH.forEach((c, k) => a.fillText(c, (k % 32) * 64 + 32, ((k / 32) | 0) * 64 + 35)); }
  drawAtlas(o.chars);
  const atlTex = new THREE.CanvasTexture(atl); atlTex.colorSpace = THREE.NoColorSpace;
  const flagG = new THREE.PlaneGeometry(1, .64, 8, 1).translate(.5, 0, 0), FN = n + 260;
  const aCh = new THREE.InstancedBufferAttribute(new Float32Array(FN), 1), aCo = new THREE.InstancedBufferAttribute(new Float32Array(FN * 3), 3), aPh = new THREE.InstancedBufferAttribute(new Float32Array(FN), 1);
  flagG.setAttribute('aCh', aCh); flagG.setAttribute('aCo', aCo); flagG.setAttribute('aPh', aPh);
  const flagMat = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uT: U.uTime, uA: { value: atlTex } },
    vertexShader: `attribute float aCh; attribute vec3 aCo; attribute float aPh; uniform float uT; varying vec2 vUv; varying vec3 vCo; varying float vCh;
      void main(){ vUv = uv; vCo = aCo; vCh = aCh; vec3 p = position; float w = uv.x;
        p.z += sin(uT * 3.1 + aPh + w * 5.0) * 0.12 * w; p.y += sin(uT * 2.3 + aPh + w * 4.0) * 0.03 * w;
        gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(p, 1.0); }`,
    fragmentShader: `uniform sampler2D uA; varying vec2 vUv; varying vec3 vCo; varying float vCh;
      void main(){ vec2 cell = vec2(mod(vCh, 32.0), floor(vCh / 32.0));
        vec2 px = vec2(cell.x * 64.0 + 32.0 + (vUv.x - 0.55) * 1.5625 * 64.0, cell.y * 64.0 + 34.0 + (0.5 - vUv.y) * 64.0);
        float m = texture2D(uA, vec2(px.x / 2048.0, 1.0 - px.y / 1024.0)).r * step(abs(vUv.x - 0.55), 0.3);
        float edge = step(0.92, vUv.x) + step(vUv.y, 0.06) + step(0.94, vUv.y);
        vec3 col = mix(vCo, vec3(1.0, 0.97, 0.88), m); col = mix(col, vCo * 0.45, clamp(edge, 0.0, 1.0) * (1.0 - m));
        float sh = 0.82 + 0.18 * sin(vUv.x * 9.0); gl_FragColor = vec4(col * sh, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const flags = new THREE.InstancedMesh(flagG, flagMat, FN); flags.count = 0; flags.frustumCulled = false; scene.add(flags);
  const M4 = new THREE.Matrix4(), V3 = new THREE.Vector3(), S3 = new THREE.Vector3(), Qt = new THREE.Quaternion(), COL = new THREE.Color(), UP = new THREE.Vector3(0, 1, 0);
  const put = (im, x, y, z, sx, sy, sz, color, ry = 0) => { if (im.count >= im.instanceMatrix.count) return -1; Qt.setFromAxisAngle(UP, ry); M4.compose(V3.set(x, y, z), Qt, S3.set(sx, sy, sz)); const i = im.count++; im.setMatrixAt(i, M4); if (color != null) im.setColorAt(i, COL.set(color)); return i; };
  let flagN = 0;
  const flag = (x, y, z, s, ch, color, ph) => { if (flagN >= FN) return; const i = flagN++; Qt.identity(); M4.compose(V3.set(x, y, z), Qt, S3.set(s, s, s)); flags.setMatrixAt(i, M4); aCh.setX(i, chIdx[ch] ?? chIdx['义']); const c = hex(color); aCo.setXYZ(i, Math.pow(c[0] / 255, 2.2), Math.pow(c[1] / 255, 2.2), Math.pow(c[2] / 255, 2.2)); aPh.setX(i, ph); };

  /* ---------- 5. thành trì theo văn hóa ---------- */
  let facCul = Object.fromEntries(FACTIONS.map(f => [f.id, f.culture || '']));
  const CUL0 = PROVS.map((p, i) => p.id === 'coloa' ? 'coloa' : p.id === 'phiennung' ? 'han' : facCul[p.o] || RG_CUL[W.rg?.[i] || (i < 59 ? 'tn' : '')] || 'han');
  let CUL = CUL0.slice();   /* kiểu kiến trúc mỗi thành: theo chủ thành lúc đầu của thời đại (setCultures), không đổi khi bị chiếm */
  const site = PROVS.map((p, i) => { const [x, z] = W.pos[i]; let y = 0; for (const [dx, dz] of [[0, 0], [1, 1], [-1, 1], [1, -1], [-1, -1]]) y = Math.max(y, hAt(x + dx, z + dz)); return { x, z, y: y + .05 }; });
  let cityInfo = PROVS.map(p => ({ lvl: p.lvl, wall: p.wall, o: p.o, cap: false, siege: false, ch: '' })), cityFlagN = 0, cityPoleN = 0, colors = {};
  const rnd = (i, s) => { const v = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); };
  const STYLE = {
    han(i, s, c, a) {
      const wh = .26 + .05 * c.lvl + .06 * c.wall, wt = .12 + .02 * c.wall, wc = c.siege ? '#8a6a52' : '#c2ae8c', rc = c.cap ? '#d8a43c' : '#3b4049', hc = c.cap ? '#9e2a1e' : '#8a3a28';
      for (const [dx, dz, w, d] of [[0, -a, 2 * a, wt], [0, a, 2 * a, wt], [-a, 0, wt, 2 * a], [a, 0, wt, 2 * a]]) put(B.wall, s.x + dx, s.y, s.z + dz, w + wt, wh, d + wt, wc);
      if (c.lvl >= 2 || c.wall >= 2) for (const [dx, dz] of [[-a, -a], [a, -a], [-a, a], [a, a]]) { put(B.tower, s.x + dx, s.y, s.z + dz, .26, wh * 1.55, .26, wc); put(B.roof, s.x + dx, s.y + wh * 1.55, s.z + dz, .2, .16, .2, '#3c4048'); }
      put(B.tower, s.x, s.y, s.z + a, .42, wh * 1.35, .3, wc); put(B.roof, s.x, s.y + wh * 1.35, s.z + a, .3, .2, .24, '#3c4048');
      const hw = a * .62, hd = a * .42, hh = .26 + .06 * c.lvl;
      put(B.hall, s.x, s.y, s.z - a * .12, hw, hh, hd, hc); put(B.roof, s.x, s.y + hh, s.z - a * .12, hw * .62, .3 + .04 * c.lvl, hd * .72, rc);
      if (c.lvl >= 4) { put(B.hall, s.x, s.y + hh + .2, s.z - a * .12, hw * .55, hh * .7, hd * .6, hc); put(B.roof, s.x, s.y + hh * 1.7 + .2, s.z - a * .12, hw * .4, .26, hd * .45, rc); }
      for (let k = 0; k < c.lvl * 2 + 1; k++) { const u = (rnd(i, k) - .5) * a * 1.55, v = (rnd(i, k + 50) - .5) * a * 1.55; if (Math.abs(u) < hw * .62 && v < hd * .2 && v > -hd) continue;
        const hs = .16 + rnd(i, k + 9) * .1; put(B.house, s.x + u, s.y, s.z + v, hs, .14, hs * .8, '#d9ccb2'); put(B.roof, s.x + u, s.y + .14, s.z + v, hs * .62, .1, hs * .5, '#4a4f58'); }
    },
    steppe(i, s, c, a) {   // trại du mục: lều tròn, lều lớn của Thiền Vu, hàng rào cọc
      const r = a * 1.05, m = 4 + c.lvl * 2;
      for (let k = 0; k < m; k++) { const an = k / m * 6.283 + rnd(i, k) * .4, rr = r * (.55 + rnd(i, k + 3) * .45), sz = .2 + rnd(i, k + 7) * .08; put(B.yurt, s.x + Math.cos(an) * rr, s.y, s.z + Math.sin(an) * rr, sz, sz * .95, sz, k % 4 ? '#ece4d2' : '#d8cdb4'); }
      put(B.yurt, s.x, s.y, s.z, .42 + .04 * c.lvl, .5, .42 + .04 * c.lvl, c.cap ? '#f4ecd8' : '#e8dfca'); if (c.cap) put(B.cone, s.x, s.y + .48, s.z, .08, .22, .08, '#d8a43c');
      for (let k = 0; k < 14; k++) { const an = k / 14 * 6.283; put(B.pole, s.x + Math.cos(an) * r * 1.25, s.y, s.z + Math.sin(an) * r * 1.25, 1.3, .32, 1.3, null); }
      for (let k = 0; k < 3; k++) put(B.house, s.x + (rnd(i, k + 20) - .5) * r * 2.2, s.y, s.z + r * 1.4 + rnd(i, k + 30) * .3, .22, .1, .32, '#6a5038');   // xe bò chở đồ
    },
    oasis(i, s, c, a) {   // thành ốc đảo: tường đất nện, nhà mái bằng, mái vòm
      const wh = .22 + .05 * c.wall, wc = '#c9a776';
      for (const [dx, dz, w, d] of [[0, -a, 2 * a, .14], [0, a, 2 * a, .14], [-a, 0, .14, 2 * a], [a, 0, .14, 2 * a]]) put(B.wall, s.x + dx, s.y, s.z + dz, w + .14, wh, d + .14, wc);
      for (const [dx, dz] of [[-a, -a], [a, -a], [-a, a], [a, a]]) put(B.cyl, s.x + dx, s.y, s.z + dz, .15, wh * 1.6, .15, '#bf9c6a');
      put(B.hall, s.x, s.y, s.z - a * .2, a * .7, .3 + .04 * c.lvl, a * .5, '#d8bc8c'); put(B.dome, s.x, s.y + .3 + .04 * c.lvl, s.z - a * .2, a * .3, a * .3, a * .3, c.cap ? '#3f8fa0' : '#c8a878');
      for (let k = 0; k < c.lvl * 2 + 2; k++) { const u = (rnd(i, k) - .5) * a * 1.5, v = (rnd(i, k + 50) - .5) * a * 1.5; if (Math.abs(u) < a * .5 && v < a * .1) continue; const hs = .14 + rnd(i, k + 9) * .1; put(B.house, s.x + u, s.y, s.z + v, hs, .12 + rnd(i, k + 4) * .08, hs, '#d6b98a'); }
      put(B.cyl, s.x + a * .6, s.y, s.z - a * .6, .1, .75, .1, '#c09868'); put(B.dome, s.x + a * .6, s.y + .75, s.z - a * .6, .13, .13, .13, '#c09868');
    },
    tibet(i, s, c, a) {   // thành đá trên núi (dzong): khối trắng bậc thang, viền đỏ
      put(B.hall, s.x, s.y, s.z, a * 1.4, .34, a * .9, '#e8e2d4'); put(B.hall, s.x, s.y + .34, s.z - a * .1, a * 1.05, .3, a * .7, '#eee8da'); put(B.hall, s.x, s.y + .64, s.z - a * .15, a * .7, .26 + .04 * c.lvl, a * .5, '#e4ddcc');
      put(B.hall, s.x, s.y + .88 + .04 * c.lvl, s.z - a * .15, a * .72, .07, a * .52, '#8a2a20'); if (c.cap) put(B.roof, s.x, s.y + .95 + .04 * c.lvl, s.z - a * .15, a * .2, .14, a * .2, '#d8a43c');
      for (let k = 0; k < c.lvl + 2; k++) { const u = (rnd(i, k) - .5) * a * 2, v = a * .7 + rnd(i, k + 50) * a * .6; put(B.house, s.x + u, s.y, s.z + v, .2, .14, .18, '#ddd5c4'); }
    },
    yi(i, s, c, a) { this.viet(i, s, c, a, true); },
    viet(i, s, c, a, yi) {   // nhà sàn mái cong hình thuyền, trống đồng
      const m = 3 + c.lvl * 2;
      for (let k = 0; k < m; k++) { const an = k / m * 6.283 + rnd(i, k) * .5, rr = a * (.45 + rnd(i, k + 3) * .6), x = s.x + Math.cos(an) * rr, z = s.z + Math.sin(an) * rr, w = .24 + rnd(i, k + 5) * .1, ry = rnd(i, k + 8) * 3;
        for (const [px, pz] of [[-.4, -.3], [.4, -.3], [-.4, .3], [.4, .3]]) put(B.pole, x + px * w, s.y, z + pz * w, 1.4, .2, 1.4, null);
        put(B.house, x, s.y + .2, z, w, .12, w * .7, '#8a6a44', ry); put(B.prism, x, s.y + .32, z, w * 1.5, .22, w * .9, yi ? '#5a4a30' : '#6a5432', ry); }
      put(B.house, s.x, s.y + .22, s.z, a * .8, .18, a * .5, '#7a5a3a'); put(B.prism, s.x, s.y + .4, s.z, a * 1.2, .34 + .03 * c.lvl, a * .7, c.cap ? '#8a3a28' : '#5c4630');
      for (const [px, pz] of [[-.35, -.22], [.35, -.22], [-.35, .22], [.35, .22]]) put(B.pole, s.x + px * a, s.y, s.z + pz * a, 2, .24, 2, null);
      put(B.cyl, s.x + a * .7, s.y, s.z + a * .6, .14, .12, .14, '#9a7a3a');   // trống đồng
      if (c.wall >= 2) for (let k = 0; k < 16; k++) { const an = k / 16 * 6.283; put(B.wall, s.x + Math.cos(an) * a * 1.2, s.y, s.z + Math.sin(an) * a * 1.2, .5, .2 + .04 * c.wall, .12, '#8a7458', -an + Math.PI / 2); }
    },
    coloa(i, s, c, a) {   // Cổ Loa: ba vòng thành xoáy trôn ốc, đền giữa
      for (const [R, m] of [[a * 1.45, 26], [a * 1.0, 20], [a * .58, 14]]) for (let k = 0; k < m; k++) { const an = k / m * 6.283, r = R * (1 + .08 * Math.sin(an * 3 + R)), x = s.x + Math.cos(an) * r, z = s.z + Math.sin(an) * r;
        if (k % 9 === 4) continue; put(B.wall, x, s.y, z, 6.283 * r / m * 1.05, .28 + .04 * c.wall, .14, '#9a8462', -an + Math.PI / 2); }
      put(B.house, s.x, s.y + .2, s.z, a * .5, .2, a * .34, '#7a5a3a'); put(B.prism, s.x, s.y + .4, s.z, a * .75, .34, a * .45, '#8a3a28');
      for (const [px, pz] of [[-.2, -.14], [.2, -.14], [-.2, .14], [.2, .14]]) put(B.pole, s.x + px * a, s.y, s.z + pz * a, 2, .22, 2, null);
      put(B.cyl, s.x + a * .3, s.y, s.z + a * .32, .12, .1, .12, '#b8902a');
    },
    wa(i, s, c, a) {   // làng Yayoi: hàng rào gỗ, kho lúa sàn cao, tháp canh
      for (let k = 0; k < 22; k++) { const an = k / 22 * 6.283; put(B.pole, s.x + Math.cos(an) * a * 1.2, s.y, s.z + Math.sin(an) * a * 1.2, 1.6, .3 + .05 * c.wall, 1.6, null); }
      for (let k = 0; k < 3 + c.lvl; k++) { const an = k / (3 + c.lvl) * 6.283 + .3, x = s.x + Math.cos(an) * a * .7, z = s.z + Math.sin(an) * a * .7;
        for (const [px, pz] of [[-.07, -.06], [.07, -.06], [-.07, .06], [.07, .06]]) put(B.pole, x + px, s.y, z + pz, 1.2, .22, 1.2, null);
        put(B.house, x, s.y + .22, z, .2, .1, .16, '#9a7a52'); put(B.prism, x, s.y + .32, z, .3, .2, .24, '#7a6040'); }
      put(B.yurt, s.x - a * .3, s.y, s.z + a * .2, .3, .26, .3, '#8a7250');   // nhà hầm mái tranh
      for (const [px, pz] of [[-.08, -.08], [.08, -.08], [-.08, .08], [.08, .08]]) put(B.pole, s.x + a * .35 + px, s.y, s.z - a * .25 + pz, 1.3, .7, 1.3, null);
      put(B.house, s.x + a * .35, s.y + .68, s.z - a * .25, .24, .1, .24, '#8a6a44'); put(B.prism, s.x + a * .35, s.y + .78, s.z - a * .25, .34, .2, .3, c.cap ? '#8a3a28' : '#6a5030');
    },
    india(i, s, c, a) {   // thành đá đỏ, tháp Phật (stupa), cung điện vòm nhỏ
      const wh = .26 + .05 * c.wall;
      for (const [dx, dz, w, d] of [[0, -a, 2 * a, .14], [0, a, 2 * a, .14], [-a, 0, .14, 2 * a], [a, 0, .14, 2 * a]]) put(B.wall, s.x + dx, s.y, s.z + dz, w + .14, wh, d + .14, '#b5654a');
      for (const [dx, dz] of [[-a, -a], [a, -a], [-a, a], [a, a]]) { put(B.cyl, s.x + dx, s.y, s.z + dz, .14, wh * 1.5, .14, '#a85a40'); put(B.dome, s.x + dx, s.y + wh * 1.5, s.z + dz, .14, .12, .14, '#c87a5a'); }
      put(B.cyl, s.x - a * .35, s.y, s.z - a * .2, a * .34, .08, a * .34, '#ddd2bc'); put(B.dome, s.x - a * .35, s.y + .08, s.z - a * .2, a * .3, a * .3, a * .3, '#efe8d8'); put(B.cone, s.x - a * .35, s.y + .08 + a * .3, s.z - a * .2, .04, .22, .04, '#d8a43c');
      put(B.hall, s.x + a * .3, s.y, s.z - a * .1, a * .7, .3 + .04 * c.lvl, a * .5, '#c8785a'); for (const dx of [-.22, .22]) put(B.dome, s.x + a * .3 + dx * a, s.y + .3 + .04 * c.lvl, s.z - a * .1, .12, .14, .12, c.cap ? '#d8a43c' : '#e0c8a8');
      for (let k = 0; k < c.lvl * 2; k++) { const u = (rnd(i, k) - .5) * a * 1.5, v = a * .3 + rnd(i, k + 50) * a * .5; put(B.house, s.x + u, s.y, s.z + v, .16, .14, .14, '#d8b89a'); }
    },
    persia(i, s, c, a) {   // thành Ba Tư – Lưỡng Hà: tường gạch bùn, tháp vuông, cung điện cột, vòm xanh ngọc
      const wh = .26 + .05 * c.wall, wc = '#c8a070';
      for (const [dx, dz, w, d] of [[0, -a, 2 * a, .15], [0, a, 2 * a, .15], [-a, 0, .15, 2 * a], [a, 0, .15, 2 * a]]) put(B.wall, s.x + dx, s.y, s.z + dz, w + .15, wh, d + .15, wc);
      for (const [dx, dz] of [[-a, -a], [a, -a], [-a, a], [a, a]]) put(B.tower, s.x + dx, s.y, s.z + dz, .24, wh * 1.6, .24, '#b88c5c');
      const hw = a * .7, hd = a * .45; put(B.hall, s.x, s.y, s.z - a * .12, hw, .1, hd, '#d8c098');
      for (let k = 0; k < 5; k++) put(B.cyl, s.x - hw * .4 + k * hw * .2, s.y + .1, s.z - a * .12 + hd * .4, .03, .26, .03, '#e8dcc0');
      put(B.hall, s.x, s.y + .1, s.z - a * .2, hw * .9, .3 + .04 * c.lvl, hd * .6, '#c9a878'); put(B.dome, s.x, s.y + .4 + .04 * c.lvl, s.z - a * .2, a * .24, a * .26, a * .24, c.cap ? '#d8a43c' : '#3aa0a8');
      for (let k = 0; k < c.lvl * 2; k++) { const u = (rnd(i, k) - .5) * a * 1.5, v = a * .3 + rnd(i, k + 50) * a * .5; put(B.house, s.x + u, s.y, s.z + v, .17, .12, .15, '#d8bc94'); }
    },
    arab(i, s, c, a) {   // thành Ả Rập: nhà đất nhiều tầng mái bằng, tháp canh, giếng, cây chà là
      const wh = .2 + .05 * c.wall;
      for (const [dx, dz, w, d] of [[0, -a, 2 * a, .13], [0, a, 2 * a, .13], [-a, 0, .13, 2 * a], [a, 0, .13, 2 * a]]) put(B.wall, s.x + dx, s.y, s.z + dz, w + .13, wh, d + .13, '#d4b088');
      put(B.cyl, s.x + a * .55, s.y, s.z - a * .55, .1, wh * 2.4, .1, '#c89c6c'); put(B.dome, s.x + a * .55, s.y + wh * 2.4, s.z - a * .55, .1, .08, .1, '#e8d8b8');
      for (let k = 0; k < 3 + c.lvl * 2; k++) { const u = (rnd(i, k) - .5) * a * 1.5, v = (rnd(i, k + 50) - .5) * a * 1.5, h = .14 + rnd(i, k + 9) * .18; put(B.house, s.x + u, s.y, s.z + v, .17, h, .17, k % 3 ? '#e0c49c' : '#cfa878'); }
      for (let k = 0; k < 4; k++) { const u = (rnd(i, k + 70) - .5) * a * 2.4, v = a * 1.15 + rnd(i, k + 80) * .3; put(B.pole, s.x + u, s.y, s.z + v, 1.4, .42, 1.4, null); put(B.cone, s.x + u, s.y + .42, s.z + v, .14, .08, .14, '#5a7a3a'); }
      if (c.cap) put(B.hall, s.x, s.y, s.z, a * .5, .34, a * .4, '#c8a070');
    },
    seasia(i, s, c, a) {   // thành Đông Nam Á: nhà sàn mái cong, đền tháp (prang/stupa), tường gỗ – gạch
      const wh = .18 + .05 * c.wall;
      for (const [dx, dz, w, d] of [[0, -a, 2 * a, .12], [0, a, 2 * a, .12], [-a, 0, .12, 2 * a], [a, 0, .12, 2 * a]]) put(B.wall, s.x + dx, s.y, s.z + dz, w + .12, wh, d + .12, '#9a6a48');
      put(B.hall, s.x, s.y, s.z - a * .25, a * .34, .12, a * .34, '#a86a4a'); put(B.hall, s.x, s.y + .12, s.z - a * .25, a * .24, .12, a * .24, '#b8784e');
      put(B.cone, s.x, s.y + .24, s.z - a * .25, a * .16, .36 + .05 * c.lvl, a * .16, c.cap ? '#d8a43c' : '#c08a5a');
      for (let k = 0; k < 2 + c.lvl * 2; k++) { const u = (rnd(i, k) - .5) * a * 1.5, v = a * .15 + rnd(i, k + 50) * a * .6; put(B.house, s.x + u, s.y + .06, s.z + v, .16, .1, .14, '#8a6040'); put(B.roof, s.x + u, s.y + .16, s.z + v, .12, .1, .1, '#6a3a2a'); }
      for (let k = 0; k < 3; k++) { const an = rnd(i, k + 90) * 6.28; put(B.pole, s.x + Math.cos(an) * a * 1.3, s.y, s.z + Math.sin(an) * a * 1.3, 1.2, .5, 1.2, null); put(B.cone, s.x + Math.cos(an) * a * 1.3, s.y + .5, s.z + Math.sin(an) * a * 1.3, .16, .1, .16, '#3f7a3a'); }
    },
    forest(i, s, c, a) {   // làng rừng taiga – đài nguyên: lều da, nhà gỗ, hàng rào cọc
      const r = a * .95;
      for (let k = 0; k < 3 + c.lvl; k++) { const an = k / (3 + c.lvl) * 6.283 + rnd(i, k) * .5, rr = r * (.4 + rnd(i, k + 3) * .5); put(B.cone, s.x + Math.cos(an) * rr, s.y, s.z + Math.sin(an) * rr, .16, .36, .16, k % 2 ? '#8a7258' : '#a08a6a'); }
      put(B.house, s.x, s.y, s.z, .38, .2 + .03 * c.lvl, .3, '#6a4a30'); put(B.prism, s.x, s.y + .2 + .03 * c.lvl, s.z, .42, .14, .34, c.cap ? '#d8a43c' : '#4a3424');
      for (let k = 0; k < 12; k++) { const an = k / 12 * 6.283; put(B.pole, s.x + Math.cos(an) * r * 1.3, s.y, s.z + Math.sin(an) * r * 1.3, 1.2, .26, 1.2, null); }
      for (let k = 0; k < 5; k++) { const u = (rnd(i, k + 40) - .5) * a * 3, v = (rnd(i, k + 60) - .5) * a * 3; if (Math.hypot(u, v) < r * 1.4) continue; put(B.cone, s.x + u, s.y, s.z + v, .14, .5, .14, '#2f4a30'); }
    },
    celt(i, s, c, a) {   // đồn lũy trên đồi của người Celt (Gaul, Britannia, Iberia, Dacia): hàng rào cọc tròn, nhà tròn mái tranh
      const r = a * 1.05, n = 10 + c.wall * 2;
      for (let k = 0; k < n; k++) { const an = k / n * 6.283; put(B.pole, s.x + Math.cos(an) * r, s.y, s.z + Math.sin(an) * r, 1.3, .24 + .04 * c.wall, 1.3, null); }
      put(B.cyl, s.x, s.y, s.z - a * .1, .34 + .03 * c.lvl, .16, .34 + .03 * c.lvl, '#8a6a48'); put(B.cone, s.x, s.y + .16, s.z - a * .1, .44 + .03 * c.lvl, .36, .44 + .03 * c.lvl, c.cap ? '#c9a04a' : '#a08a5a');
      for (let k = 0; k < 2 + c.lvl; k++) { const an = k / (2 + c.lvl) * 6.283 + rnd(i, k) * .6, rr = r * (.55 + rnd(i, k + 5) * .25); put(B.cyl, s.x + Math.cos(an) * rr, s.y, s.z + Math.sin(an) * rr, .14, .1, .14, '#9a7a56'); put(B.cone, s.x + Math.cos(an) * rr, s.y + .1, s.z + Math.sin(an) * rr, .19, .2, .19, '#b29a66'); }
    },
    norse(i, s, c, a) {   // làng German – Bắc Âu: nhà dài gỗ mái dốc, hàng rào cọc, sảnh lớn của thủ lĩnh
      put(B.house, s.x, s.y, s.z - a * .1, a * .95, .2 + .03 * c.lvl, a * .32, '#6a4a30'); put(B.prism, s.x, s.y + .2 + .03 * c.lvl, s.z - a * .1, a * 1.0, .24, a * .38, c.cap ? '#b8863a' : '#4a3a2a');
      for (let k = 0; k < 1 + c.lvl; k++) { const u = (rnd(i, k) - .5) * a * 1.6, v = a * .35 + rnd(i, k + 30) * a * .5, ry = (rnd(i, k + 9) - .5) * .8; put(B.house, s.x + u, s.y, s.z + v, a * .5, .14, a * .2, '#7a5a3a', ry); put(B.prism, s.x + u, s.y + .14, s.z + v, a * .54, .15, a * .24, '#5a4630', ry); }
      for (let k = 0; k < 10; k++) { const an = k / 10 * 6.283; put(B.pole, s.x + Math.cos(an) * a * 1.25, s.y, s.z + Math.sin(an) * a * 1.25, 1.2, .24, 1.2, null); }
    },
    castle(i, s, c, a) {   // lâu đài – thành phố trung đại Tây, Trung Âu: tường đá, tháp tròn mái nhọn, tháp chính, nhà thờ tháp chuông
      const wh = .3 + .06 * c.wall, wc = c.siege ? '#7d7466' : '#a49d8e';
      for (const [dx, dz, w, d] of [[0, -a, 2 * a, .15], [0, a, 2 * a, .15], [-a, 0, .15, 2 * a], [a, 0, .15, 2 * a]]) put(B.wall, s.x + dx, s.y, s.z + dz, w + .15, wh, d + .15, wc);
      for (const [dx, dz] of [[-a, -a], [a, -a], [-a, a], [a, a]]) { put(B.cyl, s.x + dx, s.y, s.z + dz, .15, wh * 1.6, .15, wc); put(B.cone, s.x + dx, s.y + wh * 1.6, s.z + dz, .17, .26, .17, '#3e4a62'); }
      put(B.tower, s.x - a * .35, s.y, s.z - a * .3, .42, .55 + .07 * c.lvl, .42, '#b4ac9c'); put(B.roof, s.x - a * .35, s.y + .55 + .07 * c.lvl, s.z - a * .3, .34, .22, .34, c.cap ? '#d8a43c' : '#3e4a62');
      put(B.hall, s.x + a * .3, s.y, s.z - a * .2, a * .34, .3 + .03 * c.lvl, a * .7, '#cfc6b2'); put(B.prism, s.x + a * .3, s.y + .3 + .03 * c.lvl, s.z - a * .2, a * .74, .18, a * .38, '#5a5048', Math.PI / 2);
      put(B.tower, s.x + a * .3, s.y, s.z + a * .2, .16, .55 + .08 * c.lvl, .16, '#cfc6b2'); put(B.cone, s.x + a * .3, s.y + .55 + .08 * c.lvl, s.z + a * .2, .13, .34, .13, '#4a5468');
      for (let k = 0; k < c.lvl + 2; k++) { const u = (rnd(i, k) - .5) * a * 1.5, v = a * .45 + rnd(i, k + 50) * a * .4; put(B.house, s.x + u, s.y, s.z + v, .15, .17, .14, '#e4dccb'); put(B.prism, s.x + u, s.y + .17, s.z + v, .17, .13, .16, '#8a3e2e'); }
    },
    rus(i, s, c, a) {   // thành Nga – Rus: tường gỗ/gạch đỏ (kremlin), tháp mái chóp, nhà thờ mái củ hành
      const wh = .28 + .05 * c.wall, wc = c.lvl >= 4 ? '#a5523e' : '#7a5a3c';
      for (const [dx, dz, w, d] of [[0, -a, 2 * a, .15], [0, a, 2 * a, .15], [-a, 0, .15, 2 * a], [a, 0, .15, 2 * a]]) put(B.wall, s.x + dx, s.y, s.z + dz, w + .15, wh, d + .15, wc);
      for (const [dx, dz] of [[-a, -a], [a, -a], [-a, a], [a, a]]) { put(B.tower, s.x + dx, s.y, s.z + dz, .24, wh * 1.55, .24, wc); put(B.cone, s.x + dx, s.y + wh * 1.55, s.z + dz, .17, .3, .17, '#3e5a42'); }
      const cx = s.x + a * .05, cz = s.z - a * .15; put(B.hall, cx, s.y, cz, a * .5, .3 + .03 * c.lvl, a * .5, '#efe8da');
      put(B.cyl, cx, s.y + .3 + .03 * c.lvl, cz, .09, .18, .09, '#efe8da'); put(B.dome, cx, s.y + .48 + .03 * c.lvl, cz, .12, .2, .12, c.cap ? '#e2b23c' : '#3a6aa8'); put(B.cone, cx, s.y + .66 + .03 * c.lvl, cz, .03, .14, .03, '#e2b23c');
      if (c.lvl >= 3) for (const [dx, dz] of [[-.18, -.18], [.18, -.18], [-.18, .18], [.18, .18]]) put(B.dome, cx + dx * a, s.y + .3 + .03 * c.lvl, cz + dz * a, .07, .12, .07, c.cap ? '#e2b23c' : '#4a8a5a');
      for (let k = 0; k < c.lvl + 1; k++) { const u = (rnd(i, k) - .5) * a * 1.5, v = a * .45 + rnd(i, k + 50) * a * .4; put(B.house, s.x + u, s.y, s.z + v, .16, .14, .15, '#8a6a48'); put(B.prism, s.x + u, s.y + .14, s.z + v, .18, .12, .17, '#5a4632'); }
    },
    baroque(i, s, c, a) {   // thành châu Âu thế kỷ 17–18: pháo đài góc nhọn, cung điện mái vòm, nhà thờ, phố mái xám
      const wh = .22 + .05 * c.wall, wc = '#b0a892';
      for (const [dx, dz, w, d] of [[0, -a, 2 * a, .2], [0, a, 2 * a, .2], [-a, 0, .2, 2 * a], [a, 0, .2, 2 * a]]) put(B.wall, s.x + dx, s.y, s.z + dz, w + .2, wh, d + .2, wc);
      for (const [dx, dz] of [[-a, -a], [a, -a], [-a, a], [a, a], [0, -a], [0, a], [-a, 0], [a, 0]]) put(B.wall, s.x + dx * 1.08, s.y, s.z + dz * 1.08, .32, wh, .32, wc, Math.PI / 4);
      put(B.hall, s.x, s.y, s.z - a * .25, a * 1.1, .3 + .03 * c.lvl, a * .34, '#ece3cf'); put(B.roof, s.x, s.y + .3 + .03 * c.lvl, s.z - a * .25, a * .62, .12, a * .2, '#5a6a74');
      put(B.cyl, s.x, s.y + .3 + .03 * c.lvl, s.z - a * .25, .13, .12, .13, '#ece3cf'); put(B.dome, s.x, s.y + .42 + .03 * c.lvl, s.z - a * .25, .15, .18, .15, c.cap ? '#d8b04a' : '#6a8a8a');
      for (let k = 0; k < c.lvl + 2; k++) { const u = (rnd(i, k) - .5) * a * 1.6, v = a * .25 + rnd(i, k + 50) * a * .55; put(B.house, s.x + u, s.y, s.z + v, .17, .2, .15, '#e6dcc8'); put(B.roof, s.x + u, s.y + .2, s.z + v, .14, .1, .12, '#56606a'); }
    },
    egypt(i, s, c, a) {   // thành Ai Cập: đền có cổng tháp môn, cột tháp nhọn obelisk, nhà mái bằng, cây chà là; kinh đô có kim tự tháp
      const tc = '#d8c49a';
      put(B.tower, s.x - a * .32, s.y, s.z - a * .3, a * .34, .42 + .04 * c.lvl, .16, tc); put(B.tower, s.x + a * .32, s.y, s.z - a * .3, a * .34, .42 + .04 * c.lvl, .16, tc);
      put(B.hall, s.x, s.y, s.z - a * .62, a * .7, .24, a * .5, '#e2d2aa');
      for (const dx of [-.12, .12]) { put(B.cyl, s.x + dx * a, s.y, s.z - a * .05, .025, .5, .025, '#c4a46a'); put(B.cone, s.x + dx * a, s.y + .5, s.z - a * .05, .03, .06, .03, '#e2c26a'); }
      if (c.cap) put(B.roof, s.x + a * 1.15, s.y, s.z - a * .5, a * .62, a * .7, a * .62, '#e0cc98');
      for (let k = 0; k < c.lvl + 2; k++) { const u = (rnd(i, k) - .5) * a * 1.6, v = a * .2 + rnd(i, k + 50) * a * .6; put(B.house, s.x + u, s.y, s.z + v, .17, .13, .16, '#e8dcc0'); }
      for (let k = 0; k < 3; k++) { const u = (rnd(i, k + 70) - .5) * a * 2.6, v = (rnd(i, k + 80) - .2) * a * 2; put(B.pole, s.x + u, s.y, s.z + v, 1, .3, 1, null); put(B.cone, s.x + u, s.y + .3, s.z + v, .12, .06, .12, '#4a7a3a'); }
    },
    roman(i, s, c, a) {   // thành châu Âu (La Mã, Byzantine, pháo đài thực dân): tường đá xám, tháp tròn, nhà thờ mái vòm
      const wh = .3 + .05 * c.wall;
      for (const [dx, dz, w, d] of [[0, -a, 2 * a, .16], [0, a, 2 * a, .16], [-a, 0, .16, 2 * a], [a, 0, .16, 2 * a]]) put(B.wall, s.x + dx, s.y, s.z + dz, w + .16, wh, d + .16, '#a8a49a');
      for (const [dx, dz] of [[-a, -a], [a, -a], [-a, a], [a, a]]) { put(B.cyl, s.x + dx, s.y, s.z + dz, .16, wh * 1.5, .16, '#9a968c'); put(B.cone, s.x + dx, s.y + wh * 1.5, s.z + dz, .17, .2, .17, '#7a4a3a'); }
      put(B.hall, s.x, s.y, s.z - a * .15, a * .6, .34 + .04 * c.lvl, a * .4, '#d8d0c0'); put(B.dome, s.x, s.y + .34 + .04 * c.lvl, s.z - a * .15, a * .2, a * .2, a * .2, c.cap ? '#d8a43c' : '#8a9aa8');
      for (let k = 0; k < c.lvl * 2; k++) { const u = (rnd(i, k) - .5) * a * 1.5, v = a * .3 + rnd(i, k + 50) * a * .5; put(B.house, s.x + u, s.y, s.z + v, .16, .16, .15, '#e0d8c8'); put(B.prism, s.x + u, s.y + .16, s.z + v, .18, .09, .17, '#9a4a32'); }
    },
    greek(i, s, c, a) {   // thành Hy Lạp (Đại Hạ): tường đá, đền cột, nhà mái ngói đỏ
      const wh = .28 + .05 * c.wall;
      for (const [dx, dz, w, d] of [[0, -a, 2 * a, .15], [0, a, 2 * a, .15], [-a, 0, .15, 2 * a], [a, 0, .15, 2 * a]]) put(B.wall, s.x + dx, s.y, s.z + dz, w + .15, wh, d + .15, '#cfc8b8');
      for (const [dx, dz] of [[-a, -a], [a, -a], [-a, a], [a, a]]) put(B.tower, s.x + dx, s.y, s.z + dz, .26, wh * 1.5, .26, '#c4bcaa');
      const tw = a * .8, td = a * .5; put(B.hall, s.x, s.y, s.z - a * .15, tw, .06, td, '#ece6da');
      for (let k = 0; k < 6; k++) for (const sz of [-1, 1]) put(B.cyl, s.x - tw * .42 + k * tw * .168, s.y + .06, s.z - a * .15 + sz * td * .42, .028, .3, .028, '#f2ede2');
      put(B.hall, s.x, s.y + .36, s.z - a * .15, tw, .05, td, '#ece6da'); put(B.prism, s.x, s.y + .41, s.z - a * .15, tw, .16, td, c.cap ? '#d8a43c' : '#efe8dc');
      for (let k = 0; k < c.lvl * 2; k++) { const u = (rnd(i, k) - .5) * a * 1.5, v = a * .25 + rnd(i, k + 50) * a * .55; put(B.house, s.x + u, s.y, s.z + v, .18, .13, .15, '#eee6d6'); put(B.prism, s.x + u, s.y + .13, s.z + v, .2, .08, .17, '#b0583a'); }
    }
  };
  function buildCities() {
    for (const k in B) B[k].count = 0; flagN = 0;
    PROVS.forEach((p, i) => {
      const c = cityInfo[i], s = site[i], a = .5 + .15 * c.lvl, cul = CUL[i];
      put(B.plinth, s.x, s.y + .02, s.z, a * 1.45, 1.4, a * 1.45, cul === 'steppe' ? '#7d6a48' : cul === 'oasis' ? '#9a7c52' : '#7a5a3c');
      (STYLE[cul] || STYLE.han).call(STYLE, i, s, c, a);
      const fh = 1.5 + .2 * c.lvl + (c.cap ? .5 : 0); put(B.pole, s.x - a, s.y, s.z - a, 1, fh, 1, null);
      flag(s.x - a, s.y + fh - .3, s.z - a, c.cap ? 1.15 : .85, c.ch, colors[c.o] || '#888888', i * 1.7);
    });
    cityFlagN = flagN; cityPoleN = B.pole.count;
    for (const k in B) { B[k].instanceMatrix.needsUpdate = true; if (B[k].instanceColor) B[k].instanceColor.needsUpdate = true; }
    dirty = true;
  }

  /* ---------- 6. đạo quân ---------- */
  const armies = new Map(); let selArmy = -1;
  const slot = (p, k, cnt) => { const s = site[p], lv = cityInfo[p].lvl, r = 1.9 + .18 * lv + (cnt > 3 ? .4 : 0), ang = [Math.PI * .5, Math.PI * .2, Math.PI * .8, -Math.PI * .1, Math.PI * 1.1, -Math.PI * .4, Math.PI * 1.4][k % 7];
    const x = s.x + Math.cos(ang) * r, z = s.z + Math.sin(ang) * r; return new THREE.Vector3(x, hAt(x, z), z); };
  function setArmies(list) {
    const byP = {};
    for (const a of list) (byP[a.p] = byP[a.p] || []).push(a);
    const seen = new Set();
    for (const p in byP) byP[p].sort((x, y) => x.id - y.id).forEach((a, k) => {
      seen.add(a.id); let e = armies.get(a.id); const tgt = slot(+p, k, byP[p].length);
      if (!e) { e = { pos: tgt.clone(), tgt, label: mkArmyLabel(a), born: performance.now(), face: 0 }; armies.set(a.id, e); }
      if (!e.lock) e.tgt = tgt; e.a = a; updArmyLabel(e);
    });
    for (const [id, e] of armies) if (!seen.has(id)) { e.label.remove(); armies.delete(id); }
    dirty = true; labelsDirty = true;
  }
  function drawArmies(t) {
    for (const k in F) F[k].count = 0; flagN = cityFlagN; B.pole.count = cityPoleN;
    for (const [, e] of armies) {
      const a = e.a, P0 = e.pos, col = a.color, mv = e.anim ? 1 : 0, tot = Math.max(.1, a.troops), sc = .85 + Math.min(.45, tot / 70);
      const nf = clamp(Math.round(3 + tot / 4), 3, 10), nk = Math.round(nf * (a.ky || 0) / tot), nn = Math.round(nf * (a.no || 0) / tot), nb = Math.max(0, nf - nk - nn);
      const ry = e.face, cr = Math.cos(ry), sr = Math.sin(ry);
      COL.set(col).multiplyScalar(.32); put(F.plate, P0.x, P0.y, P0.z, .92 * sc, 1, .76 * sc, a.sel ? '#fff1c8' : '#' + COL.getHexString());
      const list = []; for (let k = 0; k < nk; k++) list.push(F.cav); for (let k = 0; k < nb; k++) list.push(F.sol); for (let k = 0; k < nn; k++) list.push(F.arc);
      const per = Math.max(1, Math.ceil(list.length / 3)), rows = Math.ceil(list.length / per);
      list.forEach((im, k) => { const r = (k / per) | 0, c = k % per, bob = mv ? Math.abs(Math.sin(t * 9 + k)) * .1 : 0;
        const lx = (c - (per - 1) / 2) * .42 * sc, lz = ((rows - 1) / 2 - r) * .48 * sc - .1;
        put(im, P0.x + lx * cr + lz * sr, P0.y + .12 + bob, P0.z - lx * sr + lz * cr, .74 * sc, .74 * sc, .74 * sc, col, ry); });
      if (a.gen) { const lz = ((rows - 1) / 2 + 1) * .48 * sc, bob = mv ? Math.abs(Math.sin(t * 8)) * .1 : 0; put(F.gen, P0.x + lz * sr, P0.y + .12 + bob, P0.z + lz * cr, .92 * sc, .92 * sc, .92 * sc, col, ry); }
      const fh = 2.1 * sc, fx = P0.x - 1.05 * sc * cr, fz = P0.z + 1.05 * sc * sr; put(B.pole, fx, P0.y, fz, 1, fh + .2, 1, null);
      flag(fx, P0.y + fh - .25, fz, .95, a.ch, col, a.id * 2.3);
    }
    flags.count = flagN; aCh.needsUpdate = aCo.needsUpdate = aPh.needsUpdate = true; flags.instanceMatrix.needsUpdate = true;
    for (const k in F) { F[k].instanceMatrix.needsUpdate = true; if (F[k].instanceColor) F[k].instanceColor.needsUpdate = true; }
    B.pole.instanceMatrix.needsUpdate = true;
  }
  /* vòng chọn */
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.35, 1.65, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: .9, depthWrite: false }));
  ring.visible = false; scene.add(ring);
  /* đường hành quân */
  let pathMesh = null;
  const pathMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: U.uTime, uC: { value: new THREE.Color(0xffe6a0) } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform float uT; uniform vec3 uC; varying vec2 vUv; void main(){ float d = fract(vUv.x * 14.0 - uT * 1.4); gl_FragColor = vec4(uC, smoothstep(0.0, 0.15, d) * (1.0 - smoothstep(0.55, 0.7, d)) * 0.95); }' });
  function setPath(list, attack) {
    if (pathMesh) { scene.remove(pathMesh); pathMesh.geometry.dispose(); pathMesh = null; }
    if (!list || list.length < 2) { dirty = true; return; }
    const pts = list.map(p => { if (p && p.isVector3) return p.clone().setY(p.y + .9); const s = site[p]; return new THREE.Vector3(s.x, s.y + 1.2, s.z); });
    const curve = new THREE.CatmullRomCurve3(pts); const tg = new THREE.TubeGeometry(curve, pts.length * 16, .18, 6, false);
    pathMat.uniforms.uC.value.set(attack ? 0xff7a5c : 0xffe6a0); pathMesh = new THREE.Mesh(tg, pathMat); scene.add(pathMesh); dirty = true;
  }

  /* đường xá, cầu do công binh làm: dải phẳng bám địa hình */
  let roadMesh = null, bridgeMesh = null, roadSig = '';
  const roadMat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const plankG = new THREE.BoxGeometry(1, .22, 1), plankM = new THREE.MeshLambertMaterial({ color: 0x8a5a32 });
  function setRoads(list) {
    const sig = list.map(r => r.join(',')).join(';'); if (sig === roadSig) return; roadSig = sig;
    if (roadMesh) { scene.remove(roadMesh); roadMesh.geometry.dispose(); roadMesh = null; }
    if (bridgeMesh) { scene.remove(bridgeMesh); bridgeMesh.dispose(); bridgeMesh = null; }
    if (!list.length) { dirty = true; return; }
    const P = [], C = [], I = [], br = [];
    for (const [i, j, lv, b] of list) {
      const a = site[i], c = site[j], dx = c.x - a.x, dz = c.z - a.z, L = Math.hypot(dx, dz) || 1, nx = -dz / L, nz = dx / L, w = lv >= 2 ? .3 : .22;
      const col = lv >= 2 ? [.52, .49, .44] : [.44, .3, .17], N = Math.max(4, Math.ceil(L / 1.2)), o = P.length / 3; let lo = 1e9, lt = .5;
      for (let k = 0; k <= N; k++) { const t = k / N, x = a.x + dx * t, z = a.z + dz * t, y = Math.max(hAt(x, z), .12) + .16;
        if (k > 0 && k < N && y < lo) { lo = y; lt = t; }
        P.push(x + nx * w, y, z + nz * w, x - nx * w, y, z - nz * w); C.push(...col, ...col);
        if (k) { const q = o + (k - 1) * 2; I.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); } }
      if (b) br.push({ x: a.x + dx * lt, z: a.z + dz * lt, y: Math.max(lo, .3) + .18, r: Math.atan2(dx, dz) });
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals();
    roadMesh = new THREE.Mesh(g, roadMat); roadMesh.renderOrder = 1; scene.add(roadMesh);
    if (br.length) { bridgeMesh = new THREE.InstancedMesh(plankG, plankM, br.length); const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
      br.forEach((b, k) => { e.set(0, b.r, 0); q.setFromEuler(e); m.compose(new THREE.Vector3(b.x, b.y, b.z), q, new THREE.Vector3(1.3, 1, 3.4)); bridgeMesh.setMatrixAt(k, m); });
      scene.add(bridgeMesh); }
    dirty = true;
  }

  /* ---------- 7. hiệu ứng: bụi trận, sóng chiếm thành, khói thành bị vây, chữ nổi ---------- */
  const PN = 700, pPos = new Float32Array(PN * 3), pCol = new Float32Array(PN * 4), pSz = new Float32Array(PN), parts = [];
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pPos, 3)); pg.setAttribute('color', new THREE.BufferAttribute(pCol, 4)); pg.setAttribute('size', new THREE.BufferAttribute(pSz, 1));
  const pm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: {},
    vertexShader: 'attribute float size; attribute vec4 color; varying vec4 vC; void main(){ vC = color; vec4 mv = modelViewMatrix * vec4(position,1.0); gl_PointSize = size * 300.0 / -mv.z; gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'varying vec4 vC; void main(){ float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard; gl_FragColor = vec4(vC.rgb, vC.a * smoothstep(0.5, 0.1, d)); }' });
  const points = new THREE.Points(pg, pm); points.frustumCulled = false; scene.add(points);
  const spawn = (x, y, z, vx, vy, vz, life, size, r, g, b, a, grav = -2) => { if (parts.length >= PN) parts.shift(); parts.push({ x, y, z, vx, vy, vz, life, t: 0, size, r, g, b, a, grav }); };
  const rings = [];
  function fxBattle(p) {
    const s = site[p]; for (let k = 0; k < 50; k++) { const an = Math.random() * 6.28, sp = 1 + Math.random() * 3; spawn(s.x + Math.cos(an) * .8, s.y + .4, s.z + Math.sin(an) * .8, Math.cos(an) * sp, 1 + Math.random() * 2, Math.sin(an) * sp, 1 + Math.random() * .8, .5 + Math.random() * .6, .55, .44, .32, .75, -1.2); }
    for (let k = 0; k < 30; k++) { const an = Math.random() * 6.28, sp = 2 + Math.random() * 5; spawn(s.x, s.y + .8, s.z, Math.cos(an) * sp, 2 + Math.random() * 4, Math.sin(an) * sp, .5 + Math.random() * .4, .16, 1, .82, .4, 1, -9); }
    dirty = true; return new Promise(r => setTimeout(r, RM ? 50 : 650));
  }
  function fxCapture(p, color) {
    const s = site[p], m = new THREE.Mesh(new THREE.RingGeometry(.8, 1.1, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(color || '#ffffff'), transparent: true, depthWrite: false }));
    m.position.set(s.x, s.y + .3, s.z); scene.add(m); rings.push({ m, t: 0 });
    for (let k = 0; k < 30; k++) { const an = Math.random() * 6.28; spawn(s.x + Math.cos(an), s.y + .5, s.z + Math.sin(an), Math.cos(an) * .6, 2.5 + Math.random() * 2, Math.sin(an) * .6, 1.2, .22, 1, .9, .55, 1, -1.5); }
    dirty = true;
  }
  const floats = [];
  function float(p, text, cls) { const el = document.createElement('div'); el.className = 'fl ' + (cls || ''); el.textContent = text; labels.appendChild(el); const s = site[p]; floats.push({ el, x: s.x, y: s.y + 2.2, z: s.z, t: 0 }); dirty = true; }

  /* ---------- 8. nhãn chữ ---------- */
  const provLb = PROVS.map((p, i) => { const el = document.createElement('div'); el.className = 'lb city'; el.dataset.p = i; el.innerHTML = '<i></i><b></b>'; el.querySelector('b').textContent = p.vi; labels.appendChild(el); return el; });
  const geoLb = (o.geo || []).map(g => { const el = document.createElement('div'); el.className = 'lb geo ' + (g.k || ''); el.textContent = g.vi; labels.appendChild(el); const [x, z] = G.proj(g.lon, g.lat); return { el, x, z, y: hAt(x, z) + .4, min: g.min || 0, max: g.max || 9999 }; });
  let facLb = [];
  function mkArmyLabel(a) { const el = document.createElement('div'); el.className = 'lb army'; el.dataset.a = a.id; el.innerHTML = '<s></s><b></b><em></em>'; labels.appendChild(el); return el; }
  function updArmyLabel(e) { const a = e.a, el = e.label; el.style.setProperty('--c', a.color); el.querySelector('b').textContent = a.label; el.querySelector('em').textContent = a.gen || ''; el.classList.toggle('sel', !!a.sel); el.classList.toggle('me', !!a.mine); el.classList.toggle('sg', !!a.siege); }
  function setFactionLabels(list) { facLb.forEach(f => f.el.remove()); facLb = list.map(f => { const el = document.createElement('div'); el.className = 'lb fac'; el.textContent = f.vi; el.style.setProperty('--c', f.color); el.style.setProperty('--s', String(clamp(.8 + (f.n || 2) * .05, .8, 2.1))); labels.appendChild(el); return { el, x: f.x, z: f.z, y: 3, n: f.n || 1, w: [...f.vi].length, sc: clamp(.8 + (f.n || 2) * .05, .8, 2.1) }; }).sort((a, b) => b.n - a.n); labelsDirty = true; }
  const PV = new THREE.Vector3();
  let VW = 1, VH = 1;
  function proj3(x, y, z) { PV.set(x, y, z).project(camera); return { x: (PV.x + 1) / 2 * VW, y: (1 - PV.y) / 2 * VH, vis: PV.z < 1 && PV.x > -1.15 && PV.x < 1.15 && PV.y > -1.15 && PV.y < 1.15 }; }
  const hide = el => { if (el._v !== 0) { el.style.visibility = 'hidden'; el._v = 0; } };
  const tf = (el, s, show) => { if (!show || !s.vis) return hide(el); if (el._v !== 1) { el.style.visibility = 'visible'; el._v = 1; } el.style.transform = `translate3d(${s.x | 0}px,${s.y | 0}px,0)`; };
  function placeLabels() {
    const d = cam.dist, R = [], far = d >= 90;   /* nhìn xa: nhãn nào chồng lên nhãn đã đặt thì ẩn (nước lớn được ưu tiên) */
    const fits = (x, y, w, h) => { for (const r of R) if (x < r[2] && x + w > r[0] && y < r[3] && y + h > r[1]) return false; R.push([x, y, x + w, y + h]); return true; };
    facLb.forEach(f => { if (d <= 150) return hide(f.el); const s = proj3(f.x, f.y, f.z); const w = f.w * 9.5 * f.sc + 8, h = 22 * f.sc; if (!s.vis || !fits(s.x - w / 2, s.y - h / 2, w, h)) return hide(f.el); tf(f.el, s, true); });
    PROVS.forEach((p, i) => { const c = cityInfo[i], show = d < 90 || (c.cap && d < 300) || (d < 170 && c.lvl >= 4); if (!show) return hide(provLb[i]); const st = site[i], q = proj3(st.x, st.y - .2, st.z + .62 + .15 * c.lvl);
      if (far) { const w = (provLb[i]._w || (provLb[i]._w = [...provLb[i].textContent].length)) * 6.6 + 14; if (!q.vis || !fits(q.x - w / 2, q.y - 9, w, 18)) return hide(provLb[i]); }
      tf(provLb[i], q, true); provLb[i].classList.toggle('small', d > 130); });
    for (const [, e] of armies) { if (d >= 230) { hide(e.label); continue; } tf(e.label, proj3(e.pos.x, e.pos.y + 2.8, e.pos.z), true); }
    geoLb.forEach(g => { if (d < g.min || d > g.max) return hide(g.el); const s = proj3(g.x, g.y, g.z), w = [...g.el.textContent].length * 6.5 + 10; if (far && (!s.vis || !fits(s.x - w / 2, s.y - 8, w, 16))) return hide(g.el); tf(g.el, s, true); });
    labels.classList.toggle('near', d < 90); labels.classList.toggle('far', d > 170);
  }

  /* ---------- 9. máy quay: kéo, chụm hai ngón, cuộn chuột, xoay ---------- */
  const cam = { tx: 30, tz: 0, dist: 120, az: 0 }, DMIN = 16;
  let DMAX = 1150, TY = 1.5;
  function camApply() {
    cam.tx = clamp(cam.tx, G.X0 + 8, G.X1 - 8); cam.tz = clamp(cam.tz, G.Z0 + 6, G.Z1 - 6);
    let hs = 0; for (const [dx, dz] of [[0, 0], [6, 0], [-6, 0], [0, 6], [0, -6]]) hs += hAt(cam.tx + dx, cam.tz + dz);   // nhìn theo độ cao đất (cao nguyên, núi)
    TY = Math.max(1.5, hs / 5 * .9); plane.constant = -TY;
    const t = clamp((cam.dist - DMIN) / (300 - DMIN), 0, 1), el = Math.min(1.25, lerp(.6, 1.16, Math.pow(t, .9)) + clamp((TY - 2) / 12, 0, .32)), ce = Math.cos(el), se = Math.sin(el);
    camera.position.set(cam.tx + Math.sin(cam.az) * ce * cam.dist, TY + se * cam.dist, cam.tz + Math.cos(cam.az) * ce * cam.dist); camera.lookAt(cam.tx, TY, cam.tz); camera.updateMatrixWorld();   /* nhãn tính ngay theo máy quay mới, không trễ một khung */
    scene.fog.near = cam.dist * 1.5 + 60; scene.fog.far = cam.dist * 3.6 + 260; camera.far = cam.dist * 5 + 600; camera.updateProjectionMatrix();
    dirty = true; labelsDirty = true;
  }
  const ray = new THREE.Raycaster(), HIT = new THREE.Vector3(), NDC = new THREE.Vector2();
  function ground(sx, sy) { NDC.set(sx / VW * 2 - 1, -(sy / VH) * 2 + 1); ray.setFromCamera(NDC, camera); return ray.ray.intersectPlane(plane, HIT) ? HIT.clone() : null; }
  function pickProv(sx, sy) {
    NDC.set(sx / VW * 2 - 1, -(sy / VH) * 2 + 1); ray.setFromCamera(NDC, camera); const O0 = ray.ray.origin, Dd = ray.ray.direction;
    let t = 0, prev = 0, hit = null; const stp = Math.max(.6, cam.dist / 120);
    for (let k = 0; k < 2400; k++) { t += stp; const x = O0.x + Dd.x * t, y = O0.y + Dd.y * t, z = O0.z + Dd.z * t; if (y <= hAt(x, z)) { let a = prev, b = t; for (let m = 0; m < 12; m++) { const c = (a + b) / 2, yy = O0.y + Dd.y * c, xx = O0.x + Dd.x * c, zz = O0.z + Dd.z * c; if (yy <= hAt(xx, zz)) b = c; else a = c; } hit = [O0.x + Dd.x * b, O0.z + Dd.z * b]; break; } prev = t; if (y < -10) break; }
    if (!hit) return -1; const i = Math.floor((hit[0] - G.X0) / G.MW * TW), j = Math.floor((hit[1] - G.Z0) / G.MH * TH);
    if (i < 0 || j < 0 || i >= TW || j >= TH) return -1; const id = ids[j * TW + i]; return id < n ? id : -1;
  }
  let tapCb = () => {}, tween = null, orbitOn = false, paused = false;
  const stopTween = () => { if (tween) { const r = tween.res; tween = null; r(); } };
  const ptrs = new Map(); let pinch = null, down = null, vel = { x: 0, z: 0 }, lastMove = 0;
  canvas.style.touchAction = 'none';
  canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture?.(e.pointerId); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); stopTween(); orbitOn = false; vel = { x: 0, z: 0 };
    if (ptrs.size === 1) down = { x: e.clientX, y: e.clientY, t: performance.now(), moved: 0 };
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), ang: Math.atan2(b.y - a.y, b.x - a.x), dist: cam.dist, az: cam.az, mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } }; } });
  canvas.addEventListener('pointermove', e => {
    if (!ptrs.has(e.pointerId)) return; const p0 = ptrs.get(e.pointerId), r = canvas.getBoundingClientRect();
    if (ptrs.size === 1) {
      const g0 = ground(p0.x - r.left, p0.y - r.top), g1 = ground(e.clientX - r.left, e.clientY - r.top);
      if (g0 && g1) { const dx = g0.x - g1.x, dz = g0.z - g1.z; cam.tx += dx; cam.tz += dz; const now = performance.now(), dt = Math.max(8, now - lastMove); vel = { x: vel.x * .45 + dx / dt * 16 * .55, z: vel.z * .45 + dz / dt * 16 * .55 }; lastMove = now; zoomT = null; camApply(); }
      if (down) down.moved += Math.hypot(e.clientX - p0.x, e.clientY - p0.y);
    } else if (ptrs.size === 2 && pinch) {
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); const [a, b] = [...ptrs.values()], d = Math.hypot(a.x - b.x, a.y - b.y), ang = Math.atan2(b.y - a.y, b.x - a.x);
      cam.dist = clamp(pinch.dist * pinch.d / Math.max(20, d), DMIN, DMAX); cam.az = pinch.az - (ang - pinch.ang);
      const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, g0 = ground(pinch.mid.x - r.left, pinch.mid.y - r.top), g1 = ground(mid.x - r.left, mid.y - r.top);
      if (g0 && g1) { cam.tx += g0.x - g1.x; cam.tz += g0.z - g1.z; } pinch.mid = mid; if (down) down.moved = 99; camApply();
    }
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  });
  const up = e => {
    if (!ptrs.has(e.pointerId)) return; ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch = null;
    if (down && ptrs.size === 0) { const r = canvas.getBoundingClientRect(); if (down.moved < 9 && performance.now() - down.t < 450) tap(e.clientX - r.left, e.clientY - r.top); else if (performance.now() - lastMove > 60) vel = { x: 0, z: 0 }; down = null; }
  };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  let zoomT = null;   /* thu phóng bằng con lăn: tiến dần tới đích, giữ điểm dưới con trỏ */
  canvas.addEventListener('wheel', e => { e.preventDefault(); const r = canvas.getBoundingClientRect(), g0 = ground(e.clientX - r.left, e.clientY - r.top); const k = Math.exp(Math.max(-120, Math.min(120, e.deltaY)) * .0016);
    stopTween(); zoomT = { d: clamp((zoomT ? zoomT.d : cam.dist) * k, DMIN, DMAX), g: g0 ? { x: g0.x, z: g0.z } : null }; dirty = true; }, { passive: false });
  canvas.addEventListener('dblclick', e => { const r = canvas.getBoundingClientRect(), g0 = ground(e.clientX - r.left, e.clientY - r.top); if (g0) focus({ x: g0.x, z: g0.z }, Math.max(DMIN, cam.dist * .55)); });
  const inRect = (el, x, y) => { if (el._v !== 1) return false; const r = el.getBoundingClientRect(), c = canvas.getBoundingClientRect(); const X = x + c.left, Y = y + c.top; return X >= r.left - 4 && X <= r.right + 4 && Y >= r.top - 4 && Y <= r.bottom + 4; };
  function tap(x, y) {
    for (const [id, e] of armies) if (inRect(e.label, x, y)) return tapCb({ type: 'army', id });
    let best = null, bd = 30;
    for (const [id, e] of armies) { const s = proj3(e.pos.x, e.pos.y + .6, e.pos.z); const d = Math.hypot(s.x - x, s.y - y); if (s.vis && d < bd) { bd = d; best = id; } }
    if (best != null && cam.dist < 260) return tapCb({ type: 'army', id: best });
    for (let i = 0; i < n; i++) if (inRect(provLb[i], x, y)) return tapCb({ type: 'prov', id: i });
    const p = pickProv(x, y); tapCb(p >= 0 ? { type: 'prov', id: p } : { type: 'none' });
  }
  function focus(tg, dist, ms = 900) {
    const t0 = { tx: cam.tx, tz: cam.tz, dist: cam.dist, az: cam.az }, x = typeof tg === 'number' ? site[tg].x : tg.x, z = typeof tg === 'number' ? site[tg].z : tg.z;
    let az = cam.az % (Math.PI * 2); if (az > Math.PI) az -= Math.PI * 2; if (az < -Math.PI) az += Math.PI * 2; t0.az = az;
    const t1 = { tx: x, tz: z, dist: clamp(dist ?? cam.dist, DMIN, DMAX), az: tg.keepAz ? az : 0 };
    if (ms === 900) { const far = Math.hypot(t1.tx - t0.tx, t1.tz - t0.tz) + Math.abs(t1.dist - t0.dist) * .5; ms = clamp(520 + far * 1.1, 520, 1500); }
    if (RM) ms = 1; stopTween(); zoomT = null; return new Promise(res => { tween = { t0, t1, t: 0, ms, res }; dirty = true; });
  }

  /* ---------- 10. vòng vẽ ---------- */
  let dirty = true, labelsDirty = true, last = performance.now(), time = 0, lastDraw = 0;
  let heat = null, heatKey = '', lastOwn = null;
  function resize() { const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight; VW = w; VH = h; renderer.setSize(w, h, false); camera.aspect = w / h; DMAX = w < h ? 1300 : 1150; camApply(); }
  addEventListener('resize', resize);
  function frame(now) {
    requestAnimationFrame(frame); if (paused) { last = now; return; }
    const rdt = Math.min(.25, (now - last) / 1000), dt = Math.min(.05, rdt); last = now;
    if (tween) { tween.t += rdt * 1000 / tween.ms; const k = ease(Math.min(1, tween.t)), A = tween.t0, Bb = tween.t1; cam.tx = lerp(A.tx, Bb.tx, k); cam.tz = lerp(A.tz, Bb.tz, k); cam.dist = lerp(A.dist, Bb.dist, k); cam.az = lerp(A.az, Bb.az, k); camApply(); if (tween.t >= 1) { const r = tween.res; tween = null; r(); } }
    else if (orbitOn) { cam.az += dt * .05; camApply(); }
    else if (!ptrs.size && (Math.abs(vel.x) + Math.abs(vel.z) > .01)) { const f = rdt * 60; cam.tx += vel.x * f; cam.tz += vel.z * f; const d = Math.exp(-rdt * 6); vel.x *= d; vel.z *= d; camApply(); }
    if (zoomT && !tween) { const nd = lerp(cam.dist, zoomT.d, 1 - Math.exp(-rdt * 14)), f = 1 - nd / cam.dist; if (zoomT.g) { cam.tx += (zoomT.g.x - cam.tx) * f; cam.tz += (zoomT.g.z - cam.tz) * f; } cam.dist = nd; if (Math.abs(nd - zoomT.d) < .05) zoomT = null; camApply(); }
    let moving = false;
    for (const [, e] of armies) { const d = e.pos.distanceTo(e.tgt); if (d > .01) { moving = true; const dx = e.tgt.x - e.pos.x, dz = e.tgt.z - e.pos.z; if (dx * dx + dz * dz > .04) e.face = Math.atan2(dx, dz);
        if (e.anim) { e.anim.t += rdt / e.anim.dur; const k = ease(Math.min(1, e.anim.t)); e.pos.lerpVectors(e.anim.from, e.tgt, k); e.pos.y += Math.sin(k * Math.PI) * 1.2; if (e.anim.t >= 1) { e.pos.copy(e.tgt); const r = e.anim.res; e.anim = null; r && r(); } } else e.pos.lerp(e.tgt, Math.min(1, dt * 6)); }
      else { if (e.anim) { const r = e.anim.res; e.anim = null; r && r(); } if (Math.abs(e.face) > .01 && !RM) { e.face *= Math.max(0, 1 - dt * 2.5); moving = true; } else e.face = 0; } }
    if (moving) labelsDirty = true;
    if (!RM) time += dt; U.uTime.value = time;
    for (let k = parts.length - 1; k >= 0; k--) { const q = parts[k]; q.t += dt; if (q.t >= q.life) { parts.splice(k, 1); continue; } q.vy += q.grav * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.vx *= .97; q.vz *= .97; }
    for (let k = 0; k < PN; k++) { const q = parts[k]; if (q) { pPos[k * 3] = q.x; pPos[k * 3 + 1] = q.y; pPos[k * 3 + 2] = q.z; pCol[k * 4] = q.r; pCol[k * 4 + 1] = q.g; pCol[k * 4 + 2] = q.b; pCol[k * 4 + 3] = q.a * (1 - q.t / q.life); pSz[k] = q.size * (1 + q.t / q.life); } else { pSz[k] = 0; pCol[k * 4 + 3] = 0; } }
    pg.attributes.position.needsUpdate = pg.attributes.color.needsUpdate = pg.attributes.size.needsUpdate = true; pg.setDrawRange(0, Math.max(1, parts.length));
    for (let k = rings.length - 1; k >= 0; k--) { const r = rings[k]; r.t += dt; const s = 1 + r.t * 7; r.m.scale.set(s, 1, s); r.m.material.opacity = Math.max(0, 1 - r.t / 1.1); if (r.t > 1.1) { scene.remove(r.m); r.m.geometry.dispose(); rings.splice(k, 1); } }
    if (!RM && Math.random() < .5) cityInfo.forEach((c, i) => { if (c.siege && Math.random() < .25) { const s = site[i]; spawn(s.x + (Math.random() - .5), s.y + .6, s.z + (Math.random() - .5), (Math.random() - .5) * .3, .9 + Math.random() * .6, (Math.random() - .5) * .3, 2.4, .5, .3, .28, .26, .45, .2); } });
    for (let k = floats.length - 1; k >= 0; k--) { const f = floats[k]; f.t += dt; const s = proj3(f.x, f.y + f.t * 1.5, f.z); f.el.style.transform = `translate3d(${s.x | 0}px,${s.y | 0}px,0)`; f.el.style.opacity = String(Math.max(0, 1 - Math.max(0, f.t - 1) / .8)); if (f.t > 1.8) { f.el.remove(); floats.splice(k, 1); } }
    const sel = selArmy >= 0 ? armies.get(selArmy) : null;
    if (sel) { ring.visible = true; ring.position.set(sel.pos.x, sel.pos.y + .1, sel.pos.z); const s = 1 + .08 * Math.sin(time * 4); ring.scale.set(s, 1, s); } else ring.visible = false;
    const active = moving || parts.length || rings.length || floats.length || tween || orbitOn || ptrs.size || Math.abs(vel.x) + Math.abs(vel.z) > .01;
    if (!active && !dirty && (RM || now - lastDraw < (lowPower ? 160 : 110))) return;   // nghỉ: chỉ vẽ ~6–9 khung/giây để đỡ nóng máy, tốn pin (cờ vẫn bay chậm)
    lastDraw = now;
    drawArmies(time);
    if (labelsDirty || moving || tween) { placeLabels(); labelsDirty = false; }
    renderer.render(scene, camera); dirty = false;
  }

  /* ---------- API ---------- */
  resize(); camApply(); requestAnimationFrame(frame);
  await step(3);
  return {
    renderer, scene, camera, site, cam, quality: Q,
    setColors(c) { colors = c; },
    setOwners(list) { lastOwn = list;
      for (let i = 0; i < n; i++) { const f = list[i], h = heat?.[i], c = hex(h || colors[f] || '#888888'), q = i * 4; const dim = heat && !h ? .45 : 1; ownData[q] = c[0] * dim; ownData[q + 1] = c[1] * dim; ownData[q + 2] = c[2] * dim; ownData[q + 3] = FAC_KEY[f] ?? 200; }
      ownTex.needsUpdate = true; dirty = true; labelsDirty = true;
    },
    /* tô lãnh thổ theo chỉ số (thống kê): mảng màu theo thành, null = tắt */
    setHeat(cols) { const k = cols ? cols.join('|') : ''; if (k === heatKey) return; heatKey = k; heat = cols; if (lastOwn) this.setOwners(lastOwn); },
    setCities(list) { cityInfo = list; provLb.forEach((el, i) => { const c = list[i], col = colors[c.o] || '#888', k = col + (c.cap ? 1 : 0) + (c.siege ? 1 : 0); if (el._k === k) return; el._k = k; el.classList.toggle('cap', !!c.cap); el.style.setProperty('--c', col); el.classList.toggle('sg', !!c.siege); }); buildCities(); },
    setArmies, setFactionLabels, setRoads,
    setCultures(list) { CUL = CUL0.map((c, i) => c === 'coloa' ? c : (list?.[i] || c)); buildCities(); },
    setFactions(list, chars) { keyFacs(list); facCul = Object.fromEntries(list.map(f => [f.id, f.culture || ''])); if (chars) { drawAtlas(chars); atlTex.needsUpdate = true; } },
    setNames(names) { provLb.forEach((el, i) => { const b = el.querySelector('b'), v = names[i] || PROVS[i].vi; if (b.textContent !== v) { b.textContent = v; el._w = 0; } }); labelsDirty = true; },
    moveArmies(list) {
      if (!list.length) return Promise.resolve();
      return Promise.all(list.map(m => new Promise(res => { const e = armies.get(m.id); if (!e) return res();
        const s1 = site[m.to], s0 = site[m.from], tgt = m.half ? new THREE.Vector3((s0.x + s1.x) / 2, 0, (s0.z + s1.z) / 2) : new THREE.Vector3(s1.x, 0, s1.z + 2.2);
        tgt.y = hAt(tgt.x, tgt.z); e.tgt = tgt; e.lock = !!m.half; e.anim = { from: e.pos.clone(), t: 0, dur: RM ? .05 : (m.back ? .45 : .6), res: () => { e.lock = false; res(); } }; dirty = true; })));
    },
    select(p) { U.uSel.value = p == null ? -1 : p; dirty = true; },
    selectArmy(id) { selArmy = id == null ? -1 : id; dirty = true; },
    setFlags(map) { flagData.fill(0); for (const p in map) { const v = map[p], q = (+p) * 4; if (v === 'move') flagData[q] = 255; else if (v === 'attack') flagData[q + 1] = 255; else if (v === 'friend') flagData[q + 2] = 255; else if (v === 'dim') flagData[q + 3] = 255; } flagTex.needsUpdate = true; dirty = true; },
    setPath, fxBattle, fxCapture, float, focus,
    /* đưa một thành lên nửa trên màn hình (khi tấm dưới che nửa dưới) */
    focusUp(p, dist) { const s = site[p], d = dist ?? cam.dist, off = d * .3; return focus({ x: s.x + Math.sin(cam.az) * off, z: s.z + Math.cos(cam.az) * off, keepAz: true }, d, 650); },
    orbit(on) { orbitOn = on; if (on) stopTween(); },
    onTap(cb) { tapCb = cb; },
    provScreen(p) { const s = site[p]; return proj3(s.x, s.y + 1, s.z); },
    armyScreen(id) { const e = armies.get(id); return e ? proj3(e.pos.x, e.pos.y + 1, e.pos.z) : null; },
    resize, pause() { paused = true; }, resume() { paused = false; dirty = true; labelsDirty = true; resize(); },
    redraw() { dirty = true; labelsDirty = true; },
    showLabels(on) { labels.style.display = on ? '' : 'none'; },
    get dmax() { return DMAX; }
  };
}
