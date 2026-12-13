/* Hán Sở tranh hùng · sa bàn 3D (Three.js tự host)
   Địa hình theo độ cao thật (phóng đại), màu theo vùng khí hậu, sông hồ, Trường Thành, lãnh thổ tô màu + biên giới,
   thành trì mô hình nhỏ, đạo quân là quân cờ cắm cờ hiệu, nhãn chữ HTML, máy quay kéo/thu phóng/xoay bằng tay. */
import * as THREE from 'three';
import * as G from './geo.js';
import { PROVS } from './data.js';

export const VS = 3.2;   // phóng đại độ cao
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const hex = c => { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const RM = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export async function createMap(o) {
  const { canvas, labels, world, step = async () => {} } = o, W = world, n = PROVS.length, TW = G.RES_W, TH = G.RES_H;
  const ids = W.grid.ids, Hh = W.hf.H, GW = o.GW, GH = o.GH;
  const hAt = (x, z) => Math.max(W.hAt(x, z), 0) * VS;   // độ cao thế giới (mặt nước = 0)
  const lowPower = (navigator.hardwareConcurrency || 4) <= 4 || /Android|iPhone|iPad/i.test(navigator.userAgent);

  /* ---------- renderer, cảnh, máy quay, ánh sáng ---------- */
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !lowPower || devicePixelRatio < 2, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, lowPower ? 1.6 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.08;
  const scene = new THREE.Scene(); const BG = new THREE.Color(0x1c130d);
  scene.background = BG; scene.fog = new THREE.Fog(BG, 300, 760);
  const camera = new THREE.PerspectiveCamera(36, 1, .5, 1400);
  scene.add(new THREE.HemisphereLight(0xfff4e2, 0x4a3524, 1.35));
  const sun = new THREE.DirectionalLight(0xffe7c4, 2.3); sun.position.set(-90, 150, -70); scene.add(sun);
  const rim = new THREE.DirectionalLight(0x9ab8ff, .35); rim.position.set(80, 60, 120); scene.add(rim);
  const SUN = sun.position.clone().normalize();

  /* ---------- 1. màu nền địa hình (tính từng điểm ảnh) ---------- */
  await step(0);
  const cv = document.createElement('canvas'); cv.width = TW; cv.height = TH;
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  const img = ctx.createImageData(TW, TH), D = img.data, hp = new Float32Array(TW * TH);
  for (let j = 0; j < TH; j++) {
    const z = G.Z0 + (j + .5) / TH * G.MH;
    for (let i = 0; i < TW; i++) {
      const x = G.X0 + (i + .5) / TW * G.MW, h = W.hAt(x, z);
      hp[j * TW + i] = h + (G.vnoise(x * 1.1, z * 1.1, 21) - .5) * .05 * clamp(h * 1.4, 0, 1) + (G.vnoise(x * 3.3, z * 3.3, 22) - .5) * .018 * clamp(h * 2, 0, 1);
    }
  }
  const px = G.MW / TW, Lx = -.55, Ly = .62, Lz = -.56;
  const C = { deep: [30, 66, 86], shal: [58, 128, 134], sand: [208, 192, 142], south: [98, 140, 76], north: [178, 166, 108], loess: [200, 166, 108], steppe: [170, 164, 116],
    hillS: [82, 118, 68], hillN: [150, 134, 96], mount: [126, 110, 92], rock: [154, 146, 134], snow: [238, 238, 234] };
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  for (let j = 0; j < TH; j++) {
    const z = G.Z0 + (j + .5) / TH * G.MH, lat = G.LAT0 - z / G.KZ;
    for (let i = 0; i < TW; i++) {
      const k = j * TW + i, x = G.X0 + (i + .5) / TW * G.MW, lon = x / G.KX + G.LON0, h = hp[k], q = k * 4;
      let c;
      if (!W.mask[k]) {
        const cd = W.hf.coast(x, z);
        c = mix(C.shal, C.deep, ss(0, 10, -cd)); if (cd > -1.2) c = mix(c, C.sand, .25 * (1 + cd / 1.2));
        const w = G.vnoise(x * .6, z * .6, 31) * .08; c = [c[0] * (1 + w), c[1] * (1 + w), c[2] * (1 + w)];
      } else {
        const dry = clamp(ss(31.5, 38.5, lat) * .75 + ss(110.5, 104, lon) * .35 + (lat > 40.3 ? .2 : 0), 0, 1);
        const loess = ss(104.6, 105.6, lon) * (1 - ss(110.4, 111.3, lon)) * ss(35.1, 35.8, lat) * (1 - ss(38.2, 39, lat));
        let pl = mix(C.south, C.north, dry); pl = mix(pl, C.loess, loess * .8); if (lat > 40.4) pl = mix(pl, C.steppe, ss(40.4, 41.4, lat) * .8);
        const hill = mix(C.hillS, C.hillN, dry);
        c = mix(pl, hill, ss(.28, .62, h)); c = mix(c, C.mount, ss(.62, 1.1, h)); c = mix(c, C.rock, ss(1.15, 1.6, h));
        c = mix(c, C.snow, ss(1.72, 2.0, h + (G.vnoise(x * 2, z * 2, 41) - .5) * .25));
        const cd = W.hf.coast(x, z); if (cd < .7) c = mix(c, C.sand, .55 * (1 - cd / .7));
        const v = (G.vnoise(x * .35, z * .35, 51) - .5) * .12; c = [c[0] * (1 + v), c[1] * (1 + v * 1.1), c[2] * (1 + v)];
        /* đổ bóng sườn núi (chiếu sáng từ tây bắc) */
        const hl = hp[i > 0 ? k - 1 : k], hr = hp[i < TW - 1 ? k + 1 : k], hu = hp[j > 0 ? k - TW : k], hd = hp[j < TH - 1 ? k + TW : k];
        const sx = (hr - hl) * VS / (2 * px), sz = (hd - hu) * VS / (2 * px), nl = 1 / Math.sqrt(sx * sx + 1 + sz * sz);
        const sh = (-sx * Lx + Ly - sz * Lz) * nl; c = [c[0] * (.6 + .55 * sh), c[1] * (.6 + .55 * sh), c[2] * (.6 + .55 * sh)];
      }
      const e = Math.min(i, j, TW - 1 - i, TH - 1 - j); if (e < 14) { const f = .72 + .28 * e / 14; c = [c[0] * f, c[1] * f, c[2] * f]; }
      D[q] = c[0]; D[q + 1] = c[1]; D[q + 2] = c[2]; D[q + 3] = 255;
    }
    if (j % 220 === 219) await step(0);
  }
  ctx.putImageData(img, 0, 0);
  /* sông, kênh, Trường Thành vẽ đè (khử răng cưa) */
  const toPx = ([lo, la]) => { const [x, z] = G.proj(lo, la); return [(x - G.X0) / G.MW * TW, (z - G.Z0) / G.MH * TH]; };
  const stroke = (pts, w0, w1, col, dash) => {
    const P2 = pts.map(toPx); ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.setLineDash(dash || []);
    for (let k = 1; k < P2.length; k++) {
      ctx.lineWidth = lerp(w0, w1, k / (P2.length - 1)); ctx.beginPath();
      const a = P2[k - 1], b = P2[k], m0 = k > 1 ? [(P2[k - 2][0] + a[0]) / 2, (P2[k - 2][1] + a[1]) / 2] : a, m1 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      ctx.moveTo(m0[0], m0[1]); ctx.quadraticCurveTo(a[0], a[1], m1[0], m1[1]); if (k === P2.length - 1) ctx.lineTo(b[0], b[1]); ctx.stroke();
    }
    ctx.setLineDash([]);
  };
  for (const r of G.RIVERS) {
    const w = r.w === 3 ? [2.2, 5] : r.w === 2 ? [1.6, 3.2] : [1.1, 2];
    if (r.canal) { stroke(r.p, 2.6, 2.6, 'rgba(32,58,62,.55)'); stroke(r.p, 1.6, 1.6, 'rgba(120,180,190,.95)', [5, 3]); continue; }
    stroke(r.p, w[0] + 1.6, w[1] + 1.8, 'rgba(40,52,40,.35)');
    stroke(r.p, w[0], w[1], r.yel ? 'rgb(122,128,92)' : 'rgb(62,122,140)');
    stroke(r.p, w[0] * .35, w[1] * .35, r.yel ? 'rgba(196,186,140,.55)' : 'rgba(150,200,210,.5)');
  }
  stroke(G.WALL, 2.4, 2.4, 'rgba(60,46,34,.55)'); stroke(G.WALL, 1.3, 1.3, 'rgb(178,160,128)', [3, 2]);
  const base = ctx.getImageData(0, 0, TW, TH).data.slice();
  await step(1);

  /* ---------- 2. lãnh thổ: tô màu, viền quốc giới, viền ranh thành ---------- */
  const pb = new Uint8Array(TW * TH);
  for (let k = 0; k < TW * TH; k++) { const a = ids[k]; if (a >= n) continue; const i = k % TW;
    if ((i < TW - 1 && ids[k + 1] < n && ids[k + 1] !== a) || (k + TW < TW * TH && ids[k + TW] < n && ids[k + TW] !== a)) pb[k] = 1; }
  const dist = new Uint16Array(TW * TH), out = ctx.createImageData(TW, TH), O = out.data;
  let owners = PROVS.map(p => p.o), colors = {};
  function paint() {
    const own = new Array(n), col = owners.map(f => hex(colors[f] || '#888888')), neu = owners.map(f => f === 'neu');
    for (let p = 0; p < n; p++) own[p] = owners[p];
    for (let k = 0; k < TW * TH; k++) {
      const a = ids[k]; let seed = 0;
      if (a < n) { const i = k % TW; const o = own[a];
        if ((i > 0 && ids[k - 1] < n && own[ids[k - 1]] !== o) || (i < TW - 1 && ids[k + 1] < n && own[ids[k + 1]] !== o) || (k >= TW && ids[k - TW] < n && own[ids[k - TW]] !== o) || (k + TW < TW * TH && ids[k + TW] < n && own[ids[k + TW]] !== o) ||
          (i > 0 && ids[k - 1] === G.WILD) || (i < TW - 1 && ids[k + 1] === G.WILD) || (k >= TW && ids[k - TW] === G.WILD) || (k + TW < TW * TH && ids[k + TW] === G.WILD)) seed = 1; }
      dist[k] = seed ? 0 : 60000;
    }
    for (let j = 0; j < TH; j++) for (let i = 0; i < TW; i++) { const k = j * TW + i; let d = dist[k]; if (!d) continue;
      if (i > 0) d = Math.min(d, dist[k - 1] + 3); if (j > 0) { d = Math.min(d, dist[k - TW] + 3); if (i > 0) d = Math.min(d, dist[k - TW - 1] + 4); if (i < TW - 1) d = Math.min(d, dist[k - TW + 1] + 4); } dist[k] = d; }
    for (let j = TH - 1; j >= 0; j--) for (let i = TW - 1; i >= 0; i--) { const k = j * TW + i; let d = dist[k]; if (!d) continue;
      if (i < TW - 1) d = Math.min(d, dist[k + 1] + 3); if (j < TH - 1) { d = Math.min(d, dist[k + TW] + 3); if (i < TW - 1) d = Math.min(d, dist[k + TW + 1] + 4); if (i > 0) d = Math.min(d, dist[k + TW - 1] + 4); } dist[k] = d; }
    for (let k = 0; k < TW * TH; k++) {
      const a = ids[k], q = k * 4; let r = base[q], g = base[q + 1], b = base[q + 2];
      if (a === G.WILD) { const l = (r + g + b) / 3; r = (r * .45 + l * .55) * .78; g = (g * .45 + l * .55) * .76; b = (b * .45 + l * .55) * .72; }
      else if (a < n) {
        const c = col[a], d = dist[k] / 3; let al = neu[a] ? .14 : .42; if (d < 10) al += (neu[a] ? .1 : .3) * (1 - d / 10) * (1 - d / 10);
        r = r * (1 - al) + c[0] * al; g = g * (1 - al) + c[1] * al; b = b * (1 - al) + c[2] * al;
        if (d < 1.5) { r = c[0] * .5; g = c[1] * .5; b = c[2] * .5; }
        else if (d < 2.6) { r = r * .55 + 255 * .12; g = g * .55 + 245 * .12; b = b * .55 + 220 * .12; }
        else if (pb[k]) { r *= .76; g *= .76; b *= .76; }
        if (neu[a]) { const i = k % TW, j = (k / TW) | 0; if ((i + j) % 9 < 2) { r = r * .8 + 30; g = g * .8 + 28; b = b * .8 + 24; } }
      }
      O[q] = r; O[q + 1] = g; O[q + 2] = b; O[q + 3] = 255;
    }
    ctx.putImageData(out, 0, 0); tex.needsUpdate = true; dirty = true;
  }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const idTex = new THREE.DataTexture(ids, TW, TH, THREE.RedFormat, THREE.UnsignedByteType); idTex.magFilter = idTex.minFilter = THREE.NearestFilter; idTex.generateMipmaps = false; idTex.needsUpdate = true;
  const flagData = new Uint8Array(64 * 4), flagTex = new THREE.DataTexture(flagData, 64, 1, THREE.RGBAFormat); flagTex.needsUpdate = true;
  const U = { uIds: { value: idTex }, uFlags: { value: flagTex }, uSel: { value: -1 }, uTime: { value: 0 } };

  /* ---------- 3. lưới địa hình + mặt nước + khung sa bàn ---------- */
  const geo = new THREE.PlaneGeometry(G.MW, G.MH, GW - 1, GH - 1); geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position; for (let k = 0; k < pos.count; k++) pos.setY(k, Hh[k] * VS);
  geo.computeVertexNormals();
  const mat = new THREE.MeshLambertMaterial({ map: tex });
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.fragmentShader = 'uniform sampler2D uIds; uniform sampler2D uFlags; uniform float uSel; uniform float uTime;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      { float pid = floor(texture2D(uIds, vec2(vMapUv.x, 1.0 - vMapUv.y)).r * 255.0 + 0.5);
        vec4 fl = texture2D(uFlags, vec2((pid + 0.5) / 64.0, 0.5)); float pu = 0.5 + 0.5 * sin(uTime * 3.2);
        if (abs(pid - uSel) < 0.5) diffuseColor.rgb = diffuseColor.rgb * (1.22 + 0.1 * pu) + vec3(0.03, 0.025, 0.0);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.45, 0.95, 0.5), fl.r * (0.24 + 0.1 * pu));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0, 0.28, 0.2), fl.g * (0.28 + 0.16 * pu));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.5, 0.75, 1.0), fl.b * 0.25);
        diffuseColor.rgb *= 1.0 - fl.a * 0.4; }`);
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
        gl_FragColor = vec4(col, 0.34 + fr * 0.4 + sp * 0.3);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const water = new THREE.Mesh(new THREE.PlaneGeometry(G.MW, G.MH), waterMat); water.rotation.x = -Math.PI / 2; water.position.y = .02; scene.add(water);
  /* thành sa bàn: viền đất + khung gỗ sơn mài + mặt bàn */
  const skirt = (() => {
    const v = [], idx = [], ring = [];
    for (let i = 0; i < GW; i++) ring.push(i); for (let j = 1; j < GH; j++) ring.push(j * GW + GW - 1);
    for (let i = GW - 2; i >= 0; i--) ring.push((GH - 1) * GW + i); for (let j = GH - 2; j > 0; j--) ring.push(j * GW);
    ring.forEach((k, m) => { const x = pos.getX(k), z = pos.getZ(k), y = Math.max(pos.getY(k), 0); v.push(x, y, z, x, -6, z); if (m) { const a = (m - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } });
    const a = (ring.length - 1) * 2; idx.push(a, a + 1, 0, a + 1, 1, 0);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(idx); g.computeVertexNormals();
    return new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: 0x5e4129, side: THREE.DoubleSide }));
  })(); scene.add(skirt);
  const lac = new THREE.MeshStandardMaterial({ color: 0x5a1610, roughness: .42, metalness: .1 }), gold = new THREE.MeshStandardMaterial({ color: 0xc9a24a, roughness: .35, metalness: .75 });
  const FW = 5, fy0 = -6.5, fy1 = 1.2, fh = fy1 - fy0;
  [[0, G.Z0 - FW / 2, G.MW + FW * 2, FW], [0, G.Z1 + FW / 2, G.MW + FW * 2, FW], [G.X0 - FW / 2, 0, FW, G.MH], [G.X1 + FW / 2, 0, FW, G.MH]].forEach(([x, z, w, d]) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, fh, d), lac); m.position.set(x, fy0 + fh / 2, z); scene.add(m);
    const t = new THREE.Mesh(new THREE.BoxGeometry(w > d ? w + .2 : w * .3, .35, w > d ? d * .3 : d + .2), gold); t.position.set(x, fy1 + .1, z); scene.add(t);
  });
  for (const [x, z] of [[G.X0 - FW / 2, G.Z0 - FW / 2], [G.X1 + FW / 2, G.Z0 - FW / 2], [G.X0 - FW / 2, G.Z1 + FW / 2], [G.X1 + FW / 2, G.Z1 + FW / 2]]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(FW * 1.15, fh + 1, FW * 1.15), gold); m.position.set(x, fy0 + fh / 2 + .3, z); scene.add(m);
  }
  const table = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), new THREE.MeshLambertMaterial({ color: 0x2a1b12 })); table.rotation.x = -Math.PI / 2; table.position.y = fy0; scene.add(table);
  await step(2);

  /* ---------- 4. Trường Thành ---------- */
  {
    const P2 = G.WALL.map(([lo, la]) => G.proj(lo, la)), segs = [];
    for (let k = 1; k < P2.length; k++) { const [ax, az] = P2[k - 1], [bx, bz] = P2[k], L = Math.hypot(bx - ax, bz - az), m = Math.ceil(L / 1.3);
      for (let s = 0; s < m; s++) { const t0 = s / m, t1 = (s + 1) / m; segs.push([ax + (bx - ax) * t0, az + (bz - az) * t0, ax + (bx - ax) * t1, az + (bz - az) * t1]); } }
    const wm = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0), new THREE.MeshLambertMaterial({ color: 0xb8a68a }), segs.length + Math.ceil(segs.length / 6));
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0); let c = 0;
    segs.forEach(([ax, az, bx, bz], k) => { const x = (ax + bx) / 2, z = (az + bz) / 2, L = Math.hypot(bx - ax, bz - az), y = hAt(x, z) - .05;
      Q.setFromAxisAngle(Y, -Math.atan2(bz - az, bx - ax)); M.compose(new THREE.Vector3(x, y, z), Q, new THREE.Vector3(L + .05, .34, .2)); wm.setMatrixAt(c++, M);
      if (k % 6 === 0) { M.compose(new THREE.Vector3(ax, hAt(ax, az) - .05, az), Q, new THREE.Vector3(.42, .66, .42)); wm.setMatrixAt(c++, M); } });
    wm.count = c; scene.add(wm);
  }

  /* ---------- 5. bộ vẽ dùng lại: khối hộp, mái cong, quân cờ, cờ hiệu ---------- */
  const box = new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0);
  const roofG = new THREE.LatheGeometry([[0, 1], [.12, .86], [.42, .42], [.8, .12], [1.1, -.02], [1.16, .06]].map(([x, y]) => new THREE.Vector2(x, y)), 4).rotateY(Math.PI / 4);
  const pawnG = new THREE.LatheGeometry([[0, 0], [.3, 0], [.3, .07], [.2, .12], [.13, .36], [.18, .43], [.1, .48], [.15, .58], [.15, .66], [.08, .74], [0, .76]].map(([x, y]) => new THREE.Vector2(x, y)), 9);
  const plinthG = new THREE.CylinderGeometry(1, 1.12, 1, 10).translate(0, -.5, 0);
  const spearG = new THREE.CylinderGeometry(.018, .018, 1, 4).translate(0, .5, 0);
  const plateG = new THREE.CylinderGeometry(1, 1.06, .14, 22).translate(0, .07, 0);
  function batch(g, m, cap) { const im = new THREE.InstancedMesh(g, m, cap); im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.count = 0; im.frustumCulled = false; scene.add(im); return im; }
  const lam = c => new THREE.MeshLambertMaterial({ color: c });
  const B = {
    plinth: batch(plinthG, lam(0x7a5a3c), 70), wall: batch(box, lam(0xffffff), 300), tower: batch(box, lam(0xffffff), 300), hall: batch(box, lam(0xffffff), 140),
    roof: batch(roofG, lam(0xffffff), 500), house: batch(box, lam(0xffffff), 600), pole: batch(new THREE.CylinderGeometry(.03, .035, 1, 5).translate(0, .5, 0), lam(0x3a2a1c), 220),
    plate: batch(plateG, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .5, metalness: .2 }), 120), pawn: batch(pawnG, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .45, metalness: .15 }), 1200),
    spear: batch(spearG, lam(0xd8d2c0), 1200)
  };
  /* bảng chữ cho cờ hiệu */
  const CH = [...new Set((o.chars || []).concat(['宝', '义', '豪']))].slice(0, 64), chIdx = {}; CH.forEach((c, k) => { chIdx[c] = k; });
  const atl = document.createElement('canvas'); atl.width = atl.height = 512; { const a = atl.getContext('2d'); a.fillStyle = '#000'; a.fillRect(0, 0, 512, 512); a.fillStyle = '#fff'; a.textAlign = 'center'; a.textBaseline = 'middle';
    a.font = 'bold 46px "Noto Serif SC","Noto Serif CJK SC","Source Han Serif SC","Songti SC","STSong","SimSun","Noto Sans SC","PingFang SC","Microsoft YaHei","WenQuanYi Zen Hei",serif';
    CH.forEach((c, k) => a.fillText(c, (k % 8) * 64 + 32, ((k / 8) | 0) * 64 + 34)); }
  const atlTex = new THREE.CanvasTexture(atl); atlTex.colorSpace = THREE.NoColorSpace;
  const flagG = new THREE.PlaneGeometry(1, .64, 8, 1).translate(.5, 0, 0), FN = 220;
  const aCh = new THREE.InstancedBufferAttribute(new Float32Array(FN), 1), aCo = new THREE.InstancedBufferAttribute(new Float32Array(FN * 3), 3), aPh = new THREE.InstancedBufferAttribute(new Float32Array(FN), 1);
  flagG.setAttribute('aCh', aCh); flagG.setAttribute('aCo', aCo); flagG.setAttribute('aPh', aPh);
  const flagMat = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uT: U.uTime, uA: { value: atlTex } },
    vertexShader: `attribute float aCh; attribute vec3 aCo; attribute float aPh; uniform float uT; varying vec2 vUv; varying vec3 vCo; varying float vCh;
      void main(){ vUv = uv; vCo = aCo; vCh = aCh; vec3 p = position; float w = uv.x;
        p.z += sin(uT * 3.1 + aPh + w * 5.0) * 0.12 * w; p.y += sin(uT * 2.3 + aPh + w * 4.0) * 0.03 * w;
        gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(p, 1.0); }`,
    fragmentShader: `uniform sampler2D uA; varying vec2 vUv; varying vec3 vCo; varying float vCh;
      void main(){ vec2 cell = vec2(mod(vCh, 8.0), floor(vCh / 8.0));
        vec2 uv = vec2((cell.x + clamp(0.5 + (vUv.x - 0.55) * 1.5625, 0.02, 0.98)) / 8.0, (cell.y + clamp(1.0 - vUv.y, 0.02, 0.98)) / 8.0);
        float m = texture2D(uA, vec2(uv.x, 1.0 - uv.y)).r; float edge = step(0.92, vUv.x) + step(vUv.y, 0.06) + step(0.94, vUv.y);
        vec3 col = mix(vCo, vec3(1.0, 0.97, 0.88), m); col = mix(col, vCo * 0.45, clamp(edge, 0.0, 1.0) * (1.0 - m));
        float sh = 0.82 + 0.18 * sin(vUv.x * 9.0); gl_FragColor = vec4(col * sh, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const flags = new THREE.InstancedMesh(flagG, flagMat, FN); flags.count = 0; flags.frustumCulled = false; scene.add(flags);
  const M4 = new THREE.Matrix4(), V3 = new THREE.Vector3(), S3 = new THREE.Vector3(), Qt = new THREE.Quaternion(), COL = new THREE.Color();
  const put = (im, x, y, z, sx, sy, sz, color, ry = 0) => { Qt.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, ry); M4.compose(V3.set(x, y, z), Qt, S3.set(sx, sy, sz)); const i = im.count++; im.setMatrixAt(i, M4); if (color != null) im.setColorAt(i, COL.set(color)); return i; };
  let flagN = 0;
  const flag = (x, y, z, s, ch, color, ph) => { const i = flagN++; Qt.identity(); M4.compose(V3.set(x, y, z), Qt, S3.set(s, s, s)); flags.setMatrixAt(i, M4); aCh.setX(i, chIdx[ch] ?? chIdx['义']); const c = hex(color); aCo.setXYZ(i, Math.pow(c[0] / 255, 2.2), Math.pow(c[1] / 255, 2.2), Math.pow(c[2] / 255, 2.2)); aPh.setX(i, ph); };

  /* ---------- 6. thành trì ---------- */
  const site = PROVS.map((p, i) => { const [x, z] = W.pos[i]; let y = 0; for (const [dx, dz] of [[0, 0], [1, 1], [-1, 1], [1, -1], [-1, -1]]) y = Math.max(y, hAt(x + dx, z + dz)); return { x, z, y: y + .05 }; });
  let cityInfo = PROVS.map(p => ({ lvl: p.lvl, wall: p.wall, o: p.o, cap: false, siege: false, ch: '' })), cityFlagN = 0;
  function buildCities() {
    for (const k of ['plinth', 'wall', 'tower', 'hall', 'roof', 'house', 'pole']) B[k].count = 0; flagN = 0;
    const rnd = (i, s) => { const v = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); };
    PROVS.forEach((p, i) => {
      const c = cityInfo[i], s = site[i], a = .5 + .15 * c.lvl, wh = .26 + .05 * c.lvl + .06 * c.wall, wt = .12 + .02 * c.wall, wc = c.siege ? '#8a6a52' : '#c2ae8c';
      put(B.plinth, s.x, s.y + .02, s.z, a * 1.45, 1.4, a * 1.45, null);
      for (const [dx, dz, w, d] of [[0, -a, 2 * a, wt], [0, a, 2 * a, wt], [-a, 0, wt, 2 * a], [a, 0, wt, 2 * a]]) put(B.wall, s.x + dx, s.y, s.z + dz, w + wt, wh, d + wt, wc);
      if (c.lvl >= 2 || c.wall >= 2) for (const [dx, dz] of [[-a, -a], [a, -a], [-a, a], [a, a]]) { put(B.tower, s.x + dx, s.y, s.z + dz, .26, wh * 1.55, .26, wc); put(B.roof, s.x + dx, s.y + wh * 1.55, s.z + dz, .2, .16, .2, '#3c4048'); }
      put(B.tower, s.x, s.y, s.z + a, .42, wh * 1.35, .3, wc); put(B.roof, s.x, s.y + wh * 1.35, s.z + a, .3, .2, .24, '#3c4048');
      const hw = a * .62, hd = a * .42, hh = .26 + .06 * c.lvl, rc = c.cap ? '#d8a43c' : '#3b4049', hc = c.cap ? '#9e2a1e' : '#8a3a28';
      put(B.hall, s.x, s.y, s.z - a * .12, hw, hh, hd, hc); put(B.roof, s.x, s.y + hh, s.z - a * .12, hw * .62, .3 + .04 * c.lvl, hd * .72, rc);
      if (c.lvl >= 4) { put(B.hall, s.x, s.y + hh + .2, s.z - a * .12, hw * .55, hh * .7, hd * .6, hc); put(B.roof, s.x, s.y + hh * 1.7 + .2, s.z - a * .12, hw * .4, .26, hd * .45, rc); }
      const nh = c.lvl * 2 + 1;
      for (let k = 0; k < nh; k++) { const u = (rnd(i, k) - .5) * a * 1.55, v = (rnd(i, k + 50) - .5) * a * 1.55; if (Math.abs(u) < hw * .62 && v < hd * .2 && v > -hd) continue;
        const hs = .16 + rnd(i, k + 9) * .1; put(B.house, s.x + u, s.y, s.z + v, hs, .14, hs * .8, '#d9ccb2'); put(B.roof, s.x + u, s.y + .14, s.z + v, hs * .62, .1, hs * .5, '#4a4f58'); }
      const fh = 1.5 + .2 * c.lvl + (c.cap ? .5 : 0); put(B.pole, s.x - a, s.y, s.z - a, 1, fh, 1, null);
      flag(s.x - a, s.y + fh - .3, s.z - a, c.cap ? 1.15 : .85, c.ch, colors[c.o] || '#888888', i * 1.7);
    });
    cityFlagN = flagN;
    for (const k of ['plinth', 'wall', 'tower', 'hall', 'roof', 'house']) { B[k].instanceMatrix.needsUpdate = true; if (B[k].instanceColor) B[k].instanceColor.needsUpdate = true; }
    dirty = true;
  }

  /* ---------- 7. đạo quân ---------- */
  const armies = new Map(); let armyList = [], selArmy = -1;
  const slot = (p, k, cnt) => { const s = site[p], lv = cityInfo[p].lvl, r = 1.9 + .18 * lv + (cnt > 3 ? .4 : 0), ang = [Math.PI * .5, Math.PI * .2, Math.PI * .8, -Math.PI * .1, Math.PI * 1.1, -Math.PI * .4, Math.PI * 1.4][k % 7];
    const x = s.x + Math.cos(ang) * r, z = s.z + Math.sin(ang) * r; return new THREE.Vector3(x, hAt(x, z), z); };
  function setArmies(list) {
    armyList = list; const byP = {};
    for (const a of list) (byP[a.p] = byP[a.p] || []).push(a);
    const seen = new Set();
    for (const p in byP) byP[p].sort((x, y) => x.id - y.id).forEach((a, k) => {
      seen.add(a.id); let e = armies.get(a.id); const tgt = slot(+p, k, byP[p].length);
      if (!e) { e = { pos: tgt.clone(), tgt, label: mkArmyLabel(a), born: performance.now() }; armies.set(a.id, e); }
      if (!e.lock) e.tgt = tgt; e.a = a; updArmyLabel(e);
    });
    for (const [id, e] of armies) if (!seen.has(id)) { e.label.remove(); armies.delete(id); }
    dirty = true; labelsDirty = true;
  }
  function drawArmies(t) {
    B.plate.count = 0; B.pawn.count = 0; B.spear.count = 0; flagN = cityFlagN; B.pole.count = PROVS.length;
    for (const [, e] of armies) {
      const a = e.a, P0 = e.pos, col = a.color, n0 = clamp(Math.round(2 + a.troops / 3.2), 3, 9), mv = e.anim ? 1 : 0, rows = n0 > 6 ? 3 : 2, per = Math.ceil(n0 / rows);
      const sc = .9 + Math.min(.5, a.troops / 60);
      put(B.plate, P0.x, P0.y, P0.z, .95 * sc, 1, .72 * sc, a.sel ? '#fff1c8' : col);
      for (let k = 0; k < n0; k++) { const r = (k / per) | 0, c = k % per, bob = mv ? Math.abs(Math.sin(t * 9 + k)) * .12 : 0;
        const x = P0.x + (c - (per - 1) / 2) * .42 * sc, z = P0.z + (r - (rows - 1) / 2) * .4 * sc + .05, y = P0.y + .14 + bob;
        put(B.pawn, x, y, z, .82, .9, .82, k === 0 && a.gen ? '#f0d48a' : col); put(B.spear, x + .17, y + .12, z, 1, 1.2, 1, null); }
      const fh = 1.9 * sc; put(B.pole, P0.x - .95 * sc, P0.y, P0.z - .5 * sc, 1, fh + .2, 1, null);
      flag(P0.x - .95 * sc, P0.y + fh - .25, P0.z - .5 * sc, .9, a.ch, col, a.id * 2.3);
    }
    flags.count = flagN; aCh.needsUpdate = aCo.needsUpdate = aPh.needsUpdate = true; flags.instanceMatrix.needsUpdate = true;
    for (const k of ['plate', 'pawn', 'spear', 'pole']) { B[k].instanceMatrix.needsUpdate = true; if (B[k].instanceColor) B[k].instanceColor.needsUpdate = true; }
  }
  /* vòng chọn */
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.25, 1.55, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: .9, depthWrite: false }));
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
    const curve = new THREE.CatmullRomCurve3(pts); const tg = new THREE.TubeGeometry(curve, pts.length * 16, .16, 6, false);
    pathMat.uniforms.uC.value.set(attack ? 0xff7a5c : 0xffe6a0); pathMesh = new THREE.Mesh(tg, pathMat); scene.add(pathMesh); dirty = true;
  }

  /* ---------- 8. hiệu ứng: bụi trận, sóng chiếm thành, khói thành bị vây, chữ nổi ---------- */
  const PN = 600, pPos = new Float32Array(PN * 3), pCol = new Float32Array(PN * 4), pSz = new Float32Array(PN), parts = [];
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pPos, 3)); pg.setAttribute('color', new THREE.BufferAttribute(pCol, 4)); pg.setAttribute('size', new THREE.BufferAttribute(pSz, 1));
  const pm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: {},
    vertexShader: 'attribute float size; attribute vec4 color; varying vec4 vC; void main(){ vC = color; vec4 mv = modelViewMatrix * vec4(position,1.0); gl_PointSize = size * 300.0 / -mv.z; gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'varying vec4 vC; void main(){ float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard; gl_FragColor = vec4(vC.rgb, vC.a * smoothstep(0.5, 0.1, d)); }' });
  const points = new THREE.Points(pg, pm); points.frustumCulled = false; scene.add(points);
  const spawn = (x, y, z, vx, vy, vz, life, size, r, g, b, a, grav = -2) => { if (parts.length >= PN) parts.shift(); parts.push({ x, y, z, vx, vy, vz, life, t: 0, size, r, g, b, a, grav }); };
  const rings = [];
  function fxBattle(p) {
    const s = site[p]; for (let k = 0; k < 46; k++) { const an = Math.random() * 6.28, sp = 1 + Math.random() * 3; spawn(s.x + Math.cos(an) * .8, s.y + .4, s.z + Math.sin(an) * .8, Math.cos(an) * sp, 1 + Math.random() * 2, Math.sin(an) * sp, 1 + Math.random() * .8, .5 + Math.random() * .6, .55, .44, .32, .75, -1.2); }
    for (let k = 0; k < 26; k++) { const an = Math.random() * 6.28, sp = 2 + Math.random() * 5; spawn(s.x, s.y + .8, s.z, Math.cos(an) * sp, 2 + Math.random() * 4, Math.sin(an) * sp, .5 + Math.random() * .4, .16, 1, .82, .4, 1, -9); }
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

  /* ---------- 9. nhãn chữ ---------- */
  const provLb = PROVS.map((p, i) => { const el = document.createElement('div'); el.className = 'lb city'; el.dataset.p = i; el.innerHTML = '<i></i><b></b>'; el.querySelector('b').textContent = p.vi; labels.appendChild(el); return el; });
  const geoLb = (o.geo || []).map(g => { const el = document.createElement('div'); el.className = 'lb geo ' + (g.k || ''); el.textContent = g.vi; labels.appendChild(el); const [x, z] = G.proj(g.lon, g.lat); return { el, x, z, y: hAt(x, z) + .4, min: g.min || 0, max: g.max || 999 }; });
  let facLb = [];
  function mkArmyLabel(a) { const el = document.createElement('div'); el.className = 'lb army'; el.dataset.a = a.id; el.innerHTML = '<s></s><b></b><em></em>'; labels.appendChild(el); return el; }
  function updArmyLabel(e) { const a = e.a, el = e.label; el.style.setProperty('--c', a.color); el.querySelector('b').textContent = a.label; el.querySelector('em').textContent = a.gen || ''; el.classList.toggle('sel', !!a.sel); el.classList.toggle('me', !!a.mine); el.classList.toggle('sg', !!a.siege); }
  function setFactionLabels(list) { facLb.forEach(f => f.el.remove()); facLb = list.map(f => { const el = document.createElement('div'); el.className = 'lb fac'; el.textContent = f.vi; el.style.setProperty('--c', f.color); labels.appendChild(el); return { el, x: f.x, z: f.z, y: 3 }; }); labelsDirty = true; }
  const PV = new THREE.Vector3();
  let VW = 1, VH = 1;
  function proj3(x, y, z) { PV.set(x, y, z).project(camera); return { x: (PV.x + 1) / 2 * VW, y: (1 - PV.y) / 2 * VH, vis: PV.z < 1 && PV.x > -1.15 && PV.x < 1.15 && PV.y > -1.15 && PV.y < 1.15 }; }
  const tf = (el, s, show) => { if (!show || !s.vis) { if (el._v !== 0) { el.style.visibility = 'hidden'; el._v = 0; } return; } if (el._v !== 1) { el.style.visibility = 'visible'; el._v = 1; } el.style.transform = `translate3d(${s.x | 0}px,${s.y | 0}px,0)`; };
  function placeLabels() {
    const d = cam.dist;
    PROVS.forEach((p, i) => { const c = cityInfo[i], show = d < 95 || c.cap || (d < 170 && c.lvl >= 3), s = site[i]; tf(provLb[i], proj3(s.x, s.y - .2, s.z + .62 + .15 * c.lvl), show); provLb[i].classList.toggle('small', d > 130); });
    for (const [, e] of armies) tf(e.label, proj3(e.pos.x, e.pos.y + 2.6, e.pos.z), d < 210);
    geoLb.forEach(g => tf(g.el, proj3(g.x, g.y, g.z), d >= g.min && d <= g.max));
    facLb.forEach(f => tf(f.el, proj3(f.x, f.y, f.z), d > 150));
    labels.classList.toggle('near', d < 95); labels.classList.toggle('far', d > 170);
  }

  /* ---------- 10. máy quay: kéo, chụm hai ngón, cuộn chuột, xoay ---------- */
  const cam = { tx: 30, tz: 0, dist: 120, az: 0 }, DMIN = 22, DMAX = 250, TY = 1.5;
  function camApply() {
    const t = clamp((cam.dist - DMIN) / (DMAX - DMIN), 0, 1), el = lerp(.6, 1.16, Math.pow(t, .9)), ce = Math.cos(el), se = Math.sin(el);
    cam.tx = clamp(cam.tx, G.X0 + 8, G.X1 - 8); cam.tz = clamp(cam.tz, G.Z0 + 6, G.Z1 - 6);
    camera.position.set(cam.tx + Math.sin(cam.az) * ce * cam.dist, TY + se * cam.dist, cam.tz + Math.cos(cam.az) * ce * cam.dist); camera.lookAt(cam.tx, TY, cam.tz);
    dirty = true; labelsDirty = true;
  }
  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -TY), HIT = new THREE.Vector3(), NDC = new THREE.Vector2();
  function ground(sx, sy) { NDC.set(sx / VW * 2 - 1, -(sy / VH) * 2 + 1); ray.setFromCamera(NDC, camera); return ray.ray.intersectPlane(plane, HIT) ? HIT.clone() : null; }
  function pickProv(sx, sy) {
    NDC.set(sx / VW * 2 - 1, -(sy / VH) * 2 + 1); ray.setFromCamera(NDC, camera); const O0 = ray.ray.origin, Dd = ray.ray.direction;
    let t = 0, prev = 0, hit = null;
    for (let k = 0; k < 700; k++) { t += 1.2; const x = O0.x + Dd.x * t, y = O0.y + Dd.y * t, z = O0.z + Dd.z * t; if (y <= hAt(x, z)) { let a = prev, b = t; for (let m = 0; m < 10; m++) { const c = (a + b) / 2, yy = O0.y + Dd.y * c, xx = O0.x + Dd.x * c, zz = O0.z + Dd.z * c; if (yy <= hAt(xx, zz)) b = c; else a = c; } hit = [O0.x + Dd.x * b, O0.z + Dd.z * b]; break; } prev = t; if (y < -10) break; }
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
      if (g0 && g1) { const dx = g0.x - g1.x, dz = g0.z - g1.z; cam.tx += dx; cam.tz += dz; const now = performance.now(), dt = Math.max(8, now - lastMove); vel = { x: dx / dt * 16, z: dz / dt * 16 }; lastMove = now; camApply(); }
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
  canvas.addEventListener('wheel', e => { e.preventDefault(); const r = canvas.getBoundingClientRect(), g0 = ground(e.clientX - r.left, e.clientY - r.top); const k = Math.exp(e.deltaY * .0013);
    const nd = clamp(cam.dist * k, DMIN, DMAX), f = 1 - nd / cam.dist; if (g0) { cam.tx += (g0.x - cam.tx) * f; cam.tz += (g0.z - cam.tz) * f; } cam.dist = nd; stopTween(); camApply(); }, { passive: false });
  canvas.addEventListener('dblclick', e => { const r = canvas.getBoundingClientRect(), g0 = ground(e.clientX - r.left, e.clientY - r.top); if (g0) focus({ x: g0.x, z: g0.z }, Math.max(DMIN, cam.dist * .55)); });
  const inRect = (el, x, y) => { if (el._v !== 1) return false; const r = el.getBoundingClientRect(), c = canvas.getBoundingClientRect(); const X = x + c.left, Y = y + c.top; return X >= r.left - 4 && X <= r.right + 4 && Y >= r.top - 4 && Y <= r.bottom + 4; };
  function tap(x, y) {
    for (const [id, e] of armies) if (inRect(e.label, x, y)) return tapCb({ type: 'army', id });
    let best = null, bd = 30;
    for (const [id, e] of armies) { const s = proj3(e.pos.x, e.pos.y + .6, e.pos.z); const d = Math.hypot(s.x - x, s.y - y); if (s.vis && d < bd) { bd = d; best = id; } }
    if (best != null) return tapCb({ type: 'army', id: best });
    for (let i = 0; i < n; i++) if (inRect(provLb[i], x, y)) return tapCb({ type: 'prov', id: i });
    const p = pickProv(x, y); tapCb(p >= 0 ? { type: 'prov', id: p } : { type: 'none' });
  }
  function focus(tg, dist, ms = 900) {
    const t0 = { tx: cam.tx, tz: cam.tz, dist: cam.dist, az: cam.az }, x = typeof tg === 'number' ? site[tg].x : tg.x, z = typeof tg === 'number' ? site[tg].z : tg.z;
    let az = cam.az % (Math.PI * 2); if (az > Math.PI) az -= Math.PI * 2; if (az < -Math.PI) az += Math.PI * 2; t0.az = az;
    const t1 = { tx: x, tz: z, dist: dist ?? cam.dist, az: tg.keepAz ? az : 0 };
    if (RM) ms = 1; stopTween(); return new Promise(res => { tween = { t0, t1, t: 0, ms, res }; dirty = true; });
  }

  /* ---------- 11. vòng vẽ ---------- */
  let dirty = true, labelsDirty = true, last = performance.now(), idleT = 0, time = 0;
  function resize() { const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight; VW = w; VH = h; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); camApply(); }
  addEventListener('resize', resize);
  function frame(now) {
    requestAnimationFrame(frame); if (paused) { last = now; return; }
    const rdt = Math.min(.25, (now - last) / 1000), dt = Math.min(.05, rdt); last = now;
    if (tween) { tween.t += rdt * 1000 / tween.ms; const k = ease(Math.min(1, tween.t)), A = tween.t0, Bb = tween.t1; cam.tx = lerp(A.tx, Bb.tx, k); cam.tz = lerp(A.tz, Bb.tz, k); cam.dist = lerp(A.dist, Bb.dist, k); cam.az = lerp(A.az, Bb.az, k); camApply(); if (tween.t >= 1) { const r = tween.res; tween = null; r(); } }
    else if (orbitOn) { cam.az += dt * .05; camApply(); }
    else if (!ptrs.size && (Math.abs(vel.x) + Math.abs(vel.z) > .01)) { cam.tx += vel.x; cam.tz += vel.z; vel.x *= .9; vel.z *= .9; camApply(); }
    let moving = false;
    for (const [, e] of armies) { const d = e.pos.distanceTo(e.tgt); if (d > .01) { moving = true; if (e.anim) { e.anim.t += rdt / e.anim.dur; const k = ease(Math.min(1, e.anim.t)); e.pos.lerpVectors(e.anim.from, e.tgt, k); e.pos.y += Math.sin(k * Math.PI) * 1.2; if (e.anim.t >= 1) { e.pos.copy(e.tgt); const r = e.anim.res; e.anim = null; r && r(); } } else e.pos.lerp(e.tgt, Math.min(1, dt * 6)); } else if (e.anim) { const r = e.anim.res; e.anim = null; r && r(); } }
    if (moving) labelsDirty = true;
    if (!RM) time += dt; U.uTime.value = time;
    /* hạt */
    for (let k = parts.length - 1; k >= 0; k--) { const q = parts[k]; q.t += dt; if (q.t >= q.life) { parts.splice(k, 1); continue; } q.vy += q.grav * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.vx *= .97; q.vz *= .97; }
    for (let k = 0; k < PN; k++) { const q = parts[k]; if (q) { pPos[k * 3] = q.x; pPos[k * 3 + 1] = q.y; pPos[k * 3 + 2] = q.z; pCol[k * 4] = q.r; pCol[k * 4 + 1] = q.g; pCol[k * 4 + 2] = q.b; pCol[k * 4 + 3] = q.a * (1 - q.t / q.life); pSz[k] = q.size * (1 + q.t / q.life); } else { pSz[k] = 0; pCol[k * 4 + 3] = 0; } }
    pg.attributes.position.needsUpdate = pg.attributes.color.needsUpdate = pg.attributes.size.needsUpdate = true; pg.setDrawRange(0, Math.max(1, parts.length));
    for (let k = rings.length - 1; k >= 0; k--) { const r = rings[k]; r.t += dt; const s = 1 + r.t * 7; r.m.scale.set(s, 1, s); r.m.material.opacity = Math.max(0, 1 - r.t / 1.1); if (r.t > 1.1) { scene.remove(r.m); r.m.geometry.dispose(); rings.splice(k, 1); } }
    /* khói thành bị vây */
    if (!RM && Math.random() < .5) cityInfo.forEach((c, i) => { if (c.siege && Math.random() < .25) { const s = site[i]; spawn(s.x + (Math.random() - .5), s.y + .6, s.z + (Math.random() - .5), (Math.random() - .5) * .3, .9 + Math.random() * .6, (Math.random() - .5) * .3, 2.4, .5, .3, .28, .26, .45, .2); } });
    for (let k = floats.length - 1; k >= 0; k--) { const f = floats[k]; f.t += dt; const s = proj3(f.x, f.y + f.t * 1.5, f.z); f.el.style.transform = `translate3d(${s.x | 0}px,${s.y | 0}px,0)`; f.el.style.opacity = String(Math.max(0, 1 - Math.max(0, f.t - 1) / .8)); if (f.t > 1.8) { f.el.remove(); floats.splice(k, 1); } }
    const sel = selArmy >= 0 ? armies.get(selArmy) : null;
    if (sel) { ring.visible = true; ring.position.set(sel.pos.x, sel.pos.y + .1, sel.pos.z); const s = 1 + .08 * Math.sin(time * 4); ring.scale.set(s, 1, s); } else ring.visible = false;
    const active = moving || parts.length || rings.length || floats.length || tween || orbitOn || ptrs.size || Math.abs(vel.x) + Math.abs(vel.z) > .01;
    idleT = active || dirty ? 0 : idleT + dt;
    if (!active && !dirty && (RM || idleT < 1e9) && (RM ? true : (now % 50) > 18)) return;   // nghỉ: vẽ thưa để đỡ tốn pin (cờ vẫn bay chậm)
    drawArmies(time);
    if (labelsDirty || moving || tween) { placeLabels(); labelsDirty = false; }
    renderer.render(scene, camera); dirty = false;
  }

  /* ---------- API ---------- */
  resize(); camApply(); requestAnimationFrame(frame);
  await step(3);
  return {
    renderer, scene, camera, site, cam,
    setColors(c) { colors = c; },
    setOwners(list) { owners = list.slice(); paint(); labelsDirty = true; },
    setCities(list) { cityInfo = list; provLb.forEach((el, i) => { const c = list[i]; el.classList.toggle('cap', !!c.cap); el.style.setProperty('--c', colors[c.o] || '#888'); el.classList.toggle('sg', !!c.siege); }); buildCities(); },
    setArmies, setFactionLabels,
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
    showLabels(on) { labels.style.display = on ? '' : 'none'; }
  };
}
