/* Nướng sẵn sa bàn châu Á – châu Âu cho game Hán Sở tranh hùng (chạy TRONG trình duyệt, do tools/hanso/bake.mjs gọi qua Playwright).
   Tạo: ảnh địa hình (3k + 2k), lưới vùng + trường biên giới (3k + 2k), ảnh độ cao lưới 3D, và số liệu world-data. */
import * as G from '../../hanso/geo.js';
import { PROVS } from '../../hanso/data.js';

const clamp = (v, a, b) => v < a ? a : v > b ? b : v, ss = G.ss;
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const C = { deep: [28, 62, 84], shal: [56, 126, 134], sand: [208, 192, 142], south: [98, 140, 76], north: [178, 166, 108], loess: [200, 166, 108], steppe: [170, 164, 116],
  taiga: [64, 98, 66], tropic: [72, 128, 62], india: [126, 150, 82], deccan: [156, 132, 92], tibet: [150, 134, 92], dune: [218, 194, 138], gobi: [178, 160, 122],
  hillS: [82, 118, 68], hillN: [150, 134, 96], mount: [126, 110, 92], rock: [154, 146, 134], snow: [240, 240, 236],
  tundra: [132, 128, 98], ice: [214, 216, 210], dryW: [186, 164, 114], medit: [140, 140, 92], euro: [104, 128, 76] };
/* ngoài vùng chơi (phần 6: chỉ còn châu Phi hạ Sahara, giữa sa mạc và Sừng châu Phi): tô mờ như sương, không có thành */
const RED = [[31.2, 32.3], [30, 32.6], [27.5, 34], [24, 36], [21, 38], [18, 40], [15, 41.6], [12.3, 43.3]];   /* [vĩ, kinh] giữa Biển Đỏ: phía tây là châu Phi */
const redLon = lat => { if (lat > 31.2) return 32.3; for (let i = 1; i < RED.length; i++) { const [a0, o0] = RED[i - 1], [a1, o1] = RED[i]; if (lat <= a0 && lat >= a1) return o0 + (o1 - o0) * (a0 - lat) / (a0 - a1); } return -999; };
/* mép nam dải đất có người ở Bắc Phi theo kinh độ (Maghreb, Libya, châu thổ và thung lũng sông Nile) */
const SAH = [[-13, 28.5], [-8, 30.6], [-2, 32.6], [3, 33.6], [8, 33.5], [10.5, 33.3], [12, 31.8], [15, 31.0], [19, 30.2], [20, 31.0], [23, 31.8], [25.5, 30.8], [29.5, 29.3], [30.3, 23.6], [32.9, 23.6], [33.6, 26.5], [35, 26.5]];
const sahLat = lon => { if (lon <= SAH[0][0]) return SAH[0][1]; for (let i = 1; i < SAH.length; i++) { const [o0, a0] = SAH[i - 1], [o1, a1] = SAH[i]; if (lon <= o1) return a0 + (a1 - a0) * (lon - o0) / (o1 - o0); } return SAH[SAH.length - 1][1]; };
export const outsideK = (lon, lat) => {   /* 0..1: mức sương mờ (mép mềm) */
  const af = lat < 34 ? ss(-.6, .6, redLon(lat) - lon) * ss(-.4, .9, sahLat(lon) - lat) : 0, ah = ss(12.9, 12.0, lat) * ss(-.5, 1.5, 51.5 - lon);
  return Math.max(af, ah); };

export async function bake(log = () => {}, opt = {}) {
  const t0 = performance.now(), T = () => Math.round(performance.now() - t0) + ' ms';
  G.useLand(await (await fetch('/tools/hanso/land.json')).json()); log('bờ biển ' + G.LAND_P.length + ' đa giác');
  const TW = 4096, TH = Math.round(TW * G.MH / G.MW), GW = 1024, GH = Math.round((GW - 1) * G.MH / G.MW) + 1, HW = 2048, HH = Math.round((HW - 1) * G.MH / G.MW) + 1;
  const hf = G.heightField(HW, HH); log('độ cao ' + T());
  const HF = hf.H, cr = (a, b, c, d, t) => b + .5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
  const hS = (x, z) => { const fx = clamp((x - G.X0) / G.MW * (HW - 1), 0, HW - 1.001), fz = clamp((z - G.Z0) / G.MH * (HH - 1), 0, HH - 1.001), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = j * HW + i;
    return (HF[k] * (1 - u) + HF[k + 1] * u) * (1 - v) + (HF[k + HW] * (1 - u) + HF[k + HW + 1] * u) * v; };
  const hC = (x, z) => {   /* nội suy bậc ba Catmull-Rom: bóng đổ núi không lộ ô lưới */
    const fx = clamp((x - G.X0) / G.MW * (HW - 1), 0, HW - 1.001), fz = clamp((z - G.Z0) / G.MH * (HH - 1), 0, HH - 1.001), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, r = [];
    for (let q = -1; q <= 2; q++) { const jj = clamp(j + q, 0, HH - 1) * HW, a = HF[jj + clamp(i - 1, 0, HW - 1)], b = HF[jj + i], c = HF[jj + clamp(i + 1, 0, HW - 1)], d = HF[jj + clamp(i + 2, 0, HW - 1)]; r.push(cr(a, b, c, d, u)); }
    return cr(r[0], r[1], r[2], r[3], v); };
  const mask = G.landMask(TW, TH); log('đất liền ' + T());
  const grid = G.provinceGrid(PROVS, TW, TH, mask, hS); log('chia vùng ' + T());
  const A = G.adjacency(grid, 8), BF = G.borderField(grid); log('vùng kề + biên giới ' + T());

  /* ---------- ảnh địa hình ---------- */
  const cv = document.createElement('canvas'); cv.width = TW; cv.height = TH; const ctx = cv.getContext('2d');
  const img = ctx.createImageData(TW, TH), D = img.data, hp = new Float32Array(TW * TH);
  const m2 = G.landMask(TW * 2, TH * 2), cover = k => { const i = (k % TW) * 2, j = ((k / TW) | 0) * 2, w = TW * 2; return (m2[j * w + i] + m2[j * w + i + 1] + m2[(j + 1) * w + i] + m2[(j + 1) * w + i + 1]) / 4; };
  for (let j = 0; j < TH; j++) { const z = G.Z0 + (j + .5) / TH * G.MH;
    for (let i = 0; i < TW; i++) { const x = G.X0 + (i + .5) / TW * G.MW, h = Math.max(hC(x, z), .035);   /* mặt biển coi như phẳng để bờ biển không có viền tối */
      hp[j * TW + i] = h + (G.vnoise(x * 1.1, z * 1.1, 21) - .5) * .05 * clamp(h * 1.4, 0, 1) + (G.vnoise(x * 3.3, z * 3.3, 22) - .5) * .018 * clamp(h * 2, 0, 1); } }
  const px = G.MW / TW, Lx = -.55, Ly = .62, Lz = -.56, VS = 3.2;
  const seaCol = (x, z) => { const cd = hf.coast(x, z); let c = mix(C.shal, C.deep, ss(0, 10, -cd)); if (cd > -1.2) c = mix(c, C.sand, .25 * Math.min(1, 1 + cd / 1.2));
    const w = G.vnoise(x * .6, z * .6, 31) * .08; return [c[0] * (1 + w), c[1] * (1 + w), c[2] * (1 + w)]; };
  const landCol = (x, z, i, j, k) => {
    const h = hp[k], lonC = x / G.KX + G.LON0, latC = G.LAT0 - z / G.KZ;
    const lon = lonC + (G.fbm(x * .04, z * .04, 3, 97) - .5) * 4, lat = latC + (G.fbm(x * .04 + 5, z * .04 + 5, 3, 98) - .5) * 3;   /* ranh màu lượn tự nhiên */
    const dry = clamp(ss(31.5, 38.5, lat) * .75 + ss(110.5, 104, lon) * .35 * ss(27, 31, lat) + ss(39.5, 41.5, lat) * .2, 0, 1);
    const loess = ss(104.6, 105.6, lon) * (1 - ss(110.4, 111.3, lon)) * ss(35.1, 35.8, lat) * (1 - ss(38.2, 39, lat));
    let pl = mix(C.south, C.north, dry); pl = mix(pl, C.loess, loess * .8);
    pl = mix(pl, C.steppe, ss(40.4, 42, lat) * ss(84, 90, lon) * (1 - ss(121, 125, lon)) * .85);
    pl = mix(pl, C.steppe, ss(98, 92, lon) * ss(33, 37, lat) * .8);
    pl = mix(pl, C.taiga, ss(47.5, 50.5, lat) * ss(92, 98, lon) * .9); pl = mix(pl, C.taiga, ss(43, 47, lat) * ss(123, 127, lon) * .7);
    pl = mix(pl, C.tropic, ss(26.5, 22.5, lat) * ss(96, 99, lon) * .85);
    const ind = ss(31, 28.5, lat) * (1 - ss(91, 95, lon)) * ss(63.5, 67.5, lon); pl = mix(pl, mix(mix(C.india, C.deccan, ss(23.5, 20.5, lat)), C.tropic, ss(14.5, 10.5, lat) * .7), ind * .9);
    /* phần 4: thảo nguyên Kazakh, rừng taiga, đài nguyên, băng; Tây Á khô; Địa Trung Hải; nhiệt đới Đông Nam Á – hải đảo */
    pl = mix(pl, C.steppe, ss(43, 46, lat) * (1 - ss(51, 54, lat)) * ss(46, 50, lon) * (1 - ss(82, 87, lon)) * .9);
    pl = mix(pl, C.taiga, ss(51.5, 55, lat) * .92); pl = mix(pl, C.taiga, ss(48.5, 51, lat) * ss(124, 128, lon) * .8);
    pl = mix(pl, C.tundra, clamp(ss(64.5, 68.5, lat) + ss(59.5, 63.5, lat) * ss(145, 155, lon), 0, 1) * .9); pl = mix(pl, C.ice, ss(71, 74.5, lat) * .65);
    const west = ss(64, 60, lon) * ss(11, 15, lat) * (1 - ss(41.5, 44, lat)); pl = mix(pl, C.dryW, west * .92);
    pl = mix(pl, C.medit, ss(45.5, 42, lon) * ss(35.5, 37.5, lat) * (1 - ss(42.5, 44, lat)) * .8); pl = mix(pl, C.south, ss(40.3, 41.2, lat) * ss(30, 32, lon) * (1 - ss(44, 47, lon)) * (1 - ss(43.5, 45, lat)) * .55);
    pl = mix(pl, C.south, ss(36.2, 36.9, latC) * (1 - ss(38.6, 39.4, latC)) * ss(48, 49, lonC) * (1 - ss(54, 55.5, lonC)) * .8);
    pl = mix(pl, C.tropic, ss(22.5, 18.5, lat) * ss(92, 95, lon) * .9); pl = mix(pl, C.tropic, ss(10.5, 8, lat) * ss(77, 79, lon) * (1 - ss(82, 84, lon)) * .8);
    pl = mix(pl, C.euro, ss(45, 48, lat) * ss(48, 44, lon) * (1 - ss(53, 56, lat)) * .6);
    pl = mix(pl, C.south, ss(30.5, 34, lat) * ss(124.5, 126, lon) * .5);
    /* phần 6: châu Âu ôn đới (rừng lá rộng, đồng cỏ), rừng taiga phương bắc, Địa Trung Hải, thảo nguyên Ukraina, Bắc Phi khô */
    const eu = ss(47, 40, lon) * ss(38.5, 41, lat) * (1 - ss(45, 49, lat) * ss(36, 46, lon) * .6), afr = ss(37.6, 36.6, latC) * ss(33, 31, lonC);
    if (eu > 0) { let e = mix(C.euro, C.taiga, ss(57, 62, lat) * .85); e = mix(e, C.tundra, ss(66, 69.5, lat) * .9);
      e = mix(e, C.medit, ss(44.5, 41.5, lat) * .85); e = mix(e, C.steppe, ss(44.8, 46.5, lat) * (1 - ss(50, 52.5, lat)) * ss(28, 32, lon) * (1 - ss(47, 50, lon)) * .75);
      pl = mix(pl, e, eu * .92); }
    if (afr > 0) pl = mix(pl, mix(C.medit, C.dryW, ss(35.5, 32.5, lat)), afr * .9);
    const tib = ss(1.35, 1.75, h) * ss(77, 80, lon) * (1 - ss(100, 103, lon)) * ss(27.8, 29.2, lat) * (1 - ss(36, 37.5, lat)); pl = mix(pl, mix(C.tibet, C.steppe, ss(31, 29.5, latC) * ss(86, 90, lonC) * .7), tib);
    const des = G.desertness(lonC, latC);
    if (des > 0) { const dune = .5 + .5 * Math.sin(x * 1.7 + G.fbm(x * .25, z * .25, 2, 61) * 9); const gobi = ss(97, 100, lon) * (1 - ss(110, 113, lon)) * ss(41, 42, lat);
      pl = mix(pl, mix(mix(C.dune, C.sand, dune * .5), C.gobi, gobi), des * .92); }
    const hill = mix(mix(mix(C.hillS, C.hillN, dry), C.hillS, ss(44, 38, lonC) * ss(42, 45, latC) * .8), C.tropic, ss(26, 23, lat) * .5);
    let c = mix(pl, hill, ss(.28, .62, h) * (1 - tib * .85)); c = mix(c, C.mount, ss(.62, 1.1, h) * (1 - tib * .95)); c = mix(c, C.rock, ss(1.15, 1.6, h) * (1 - tib * .9));
    const snowAt = 2.6 - .75 * ss(30, 44, latC) - .25 * ss(44, 50, latC) - .35 * ss(55, 66, latC);   /* tuyết chỉ trên đỉnh cao, phía bắc thấp hơn */
    c = mix(c, C.snow, ss(snowAt, snowAt + .35, h + (G.vnoise(x * 2, z * 2, 41) - .5) * .3));
    const cd = hf.coast(x, z); if (cd < .7) c = mix(c, C.sand, .55 * clamp(1 - cd / .7, 0, 1));
    const v = (G.vnoise(x * .35, z * .35, 51) - .5) * .12; c = [c[0] * (1 + v), c[1] * (1 + v * 1.1), c[2] * (1 + v)];
    const hl = hp[i > 0 ? k - 1 : k], hr = hp[i < TW - 1 ? k + 1 : k], hu = hp[j > 0 ? k - TW : k], hd = hp[j < TH - 1 ? k + TW : k];
    const sx = (hr - hl) * VS / (2 * px), sz = (hd - hu) * VS / (2 * px), nl = 1 / Math.sqrt(sx * sx + 1 + sz * sz), sh = (-sx * Lx + Ly - sz * Lz) * nl;
    return [c[0] * (.6 + .55 * sh), c[1] * (.6 + .55 * sh), c[2] * (.6 + .55 * sh)];
  };
  for (let j = 0; j < TH; j++) {
    const z = G.Z0 + (j + .5) / TH * G.MH;
    for (let i = 0; i < TW; i++) {
      const k = j * TW + i, x = G.X0 + (i + .5) / TW * G.MW, q = k * 4, cv2 = cover(k);   /* bờ biển khử răng cưa: trộn theo tỉ lệ đất trong 4 điểm con */
      let c = cv2 >= 1 ? landCol(x, z, i, j, k) : cv2 <= 0 ? seaCol(x, z) : mix(seaCol(x, z), landCol(x, z, i, j, k), cv2);
      if (cv2 > 0) { const lo = x / G.KX + G.LON0 + (G.fbm(x * .05, z * .05, 3, 71) - .5) * 3, la = G.LAT0 - z / G.KZ + (G.fbm(x * .05 + 9, z * .05 + 9, 3, 72) - .5) * 2, o = outsideK(lo, la);
        if (o > 0) { const g = (c[0] + c[1] + c[2]) / 3, f = cv2 * .62 * o; c = [c[0] + (g * .76 - c[0]) * f, c[1] + (g * .76 - c[1]) * f, c[2] + (g * .8 - c[2]) * f]; } }
      const e = Math.min(i, j, TW - 1 - i, TH - 1 - j); if (e < 18) { const f = .72 + .28 * e / 18; c = [c[0] * f, c[1] * f, c[2] * f]; }
      D[q] = c[0]; D[q + 1] = c[1]; D[q + 2] = c[2]; D[q + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0); log('tô màu ' + T());
  const probe = opt.probe ? (() => { const [x0, y0, w0, h0] = opt.probe, pc = document.createElement('canvas'); pc.width = w0; pc.height = h0; pc.getContext('2d').putImageData(ctx.getImageData(x0, y0, w0, h0), 0, 0); return pc.toDataURL('image/png'); })() : null;
  const toPx = ([lo, la]) => { const [x, z] = G.proj(lo, la); return [(x - G.X0) / G.MW * TW, (z - G.Z0) / G.MH * TH]; }, K = TW / 1280 * (180.18 / G.MW) * 2.4;
  const stroke = (pts, w0, w1, col, dash) => {
    const P2 = pts.map(toPx); ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.setLineDash(dash || []);
    for (let k = 1; k < P2.length; k++) { ctx.lineWidth = Math.max(.6, (w0 + (w1 - w0) * k / (P2.length - 1)) * K); ctx.beginPath();
      const a = P2[k - 1], b = P2[k], m0 = k > 1 ? [(P2[k - 2][0] + a[0]) / 2, (P2[k - 2][1] + a[1]) / 2] : a, m1 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      ctx.moveTo(m0[0], m0[1]); ctx.quadraticCurveTo(a[0], a[1], m1[0], m1[1]); if (k === P2.length - 1) ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    ctx.setLineDash([]);
  };
  for (const r of G.RIVERS) {
    const w = r.w === 3 ? [2.0, 4.6] : r.w === 2 ? [1.4, 3.0] : [1.0, 1.9];
    if (r.canal) { stroke(r.p, 2.4, 2.4, 'rgba(32,58,62,.55)'); stroke(r.p, 1.5, 1.5, 'rgba(120,180,190,.95)', [5 * K, 3 * K]); continue; }
    stroke(r.p, w[0] + 1.5, w[1] + 1.7, 'rgba(40,52,40,.33)');
    stroke(r.p, w[0], w[1], r.yel ? 'rgb(168,146,78)' : r.red ? 'rgb(150,100,76)' : 'rgb(62,122,140)');
    stroke(r.p, w[0] * .35, w[1] * .35, r.yel ? 'rgba(214,196,130,.55)' : r.red ? 'rgba(200,150,120,.45)' : 'rgba(150,200,210,.5)');
  }
  stroke(G.WALL, 2.2, 2.2, 'rgba(60,46,34,.55)'); stroke(G.WALL, 1.2, 1.2, 'rgb(178,160,128)', [3 * K, 2 * K]);
  const terrain3 = cv.toDataURL('image/webp', .9);
  const c2 = document.createElement('canvas'), TW2 = 2560, TH2 = Math.round(TW2 * TH / TW); c2.width = TW2; c2.height = TH2;
  const x2 = c2.getContext('2d'); x2.imageSmoothingQuality = 'high'; x2.drawImage(cv, 0, 0, TW2, TH2); const terrain2 = c2.toDataURL('image/webp', .9);
  log('ảnh địa hình ' + T());

  /* ---------- lưới vùng (phần 6, 9 bit): R 8 bit thấp mã vùng, G 8 bit thấp mã vùng bên kia ranh,
     B = bit 9 mã vùng (128) + bit 9 mã bên kia (64) + khoảng cách tới ranh 6 bit (4 mức mỗi ô, tới 15,75 ô) ---------- */
  const idPng = (g, bf, W, H) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), im = x.createImageData(W, H), d = im.data;
    for (let k = 0; k < W * H; k++) { const a = g.ids[k], b = bf.NB[k]; d[k * 4] = a & 255; d[k * 4 + 1] = b & 255; d[k * 4 + 2] = (a >> 8) * 128 + (b >> 8) * 64 + Math.min(63, Math.round(Math.min(bf.D[k], 15.75) * 4)); d[k * 4 + 3] = 255; }
    x.putImageData(im, 0, 0); return c.toDataURL('image/png'); };
  const ids3 = idPng(grid, BF, TW, TH);
  const g2 = { ids: new Uint16Array(TW2 * TH2), W: TW2, H: TH2, n: grid.n };
  for (let j = 0; j < TH2; j++) for (let i = 0; i < TW2; i++) g2.ids[j * TW2 + i] = grid.ids[Math.min(TH - 1, Math.floor((j + .5) * TH / TH2)) * TW + Math.min(TW - 1, Math.floor((i + .5) * TW / TW2))];
  const ids2 = idPng(g2, G.borderField(g2), TW2, TH2); log('lưới vùng ' + T());
  /* ---------- độ cao lưới 3D (16 bit trong R,G) ---------- */
  const hc = document.createElement('canvas'); hc.width = GW; hc.height = GH; const hx = hc.getContext('2d'), him = hx.createImageData(GW, GH);
  for (let k = 0; k < GW * GH; k++) { const v = clamp(Math.round((hC(G.X0 + (k % GW) / (GW - 1) * G.MW, G.Z0 + ((k / GW) | 0) / (GH - 1) * G.MH) + 1) * 16000), 0, 65535); him.data[k * 4] = v >> 8; him.data[k * 4 + 1] = v & 255; him.data[k * 4 + 3] = 255; }
  hx.putImageData(him, 0, 0); const height = hc.toDataURL('image/png');

  /* ---------- số liệu cho luật chơi ---------- */
  const n = PROVS.length, avgH = new Array(n).fill(0), cnt = new Array(n).fill(0);
  for (let j = 0; j < TH; j += 3) for (let i = 0; i < TW; i += 3) { const id = grid.ids[j * TW + i]; if (id < n) { avgH[id] += hp[j * TW + i]; cnt[id]++; } }
  const terr = PROVS.map((p, i) => { if (p.spec === 'pass') return 'pass'; const h = cnt[i] ? avgH[i] / cnt[i] : 0, [x, z] = G.proj(p.lon, p.lat), d = G.desertness(p.lon, p.lat);
    if (d > .55) return 'desert'; return h > 1.35 ? 'mount' : h > .62 ? 'hill' : 'plain'; });
  const pos = PROVS.map(p => G.proj(p.lon, p.lat)), river = {};
  A.adj.forEach((l, i) => l.forEach(j => { if (i < j) { const r = G.riverBetween(pos[i], pos[j]); if (r) river[i + '-' + j] = r.id; } }));
  const cen = A.cen.map(c => c ? [+(G.X0 + (c[0] + .5) / TW * G.MW).toFixed(2), +(G.Z0 + (c[1] + .5) / TH * G.MH).toFixed(2)] : null);
  const coast = new Array(n).fill(0);   /* thành ven biển (có ô giáp biển) */
  for (let j = 1; j < TH - 1; j += 2) for (let i = 1; i < TW - 1; i += 2) { const k = j * TW + i, id = grid.ids[k]; if (id >= n || coast[id]) continue; if (grid.ids[k - 1] === G.WATER || grid.ids[k + 1] === G.WATER || grid.ids[k - TW] === G.WATER || grid.ids[k + TW] === G.WATER) coast[id] = 1; }
  const world = { TW, TH, TW2, TH2, GW, GH, adj: A.adj, area: A.area, cen, terr, river, coast, avgH: avgH.map((v, i) => +(cnt[i] ? v / cnt[i] : 0).toFixed(3)) };
  let debug = null;
  if (opt.debug) {   /* ảnh soát: mỗi vùng một màu, ranh đậm, tên thành ở vị trí thật */
    const W2 = 2400, H2 = Math.round(W2 * TH / TW), dc = document.createElement('canvas'); dc.width = W2; dc.height = H2; const dx = dc.getContext('2d'), im = dx.createImageData(W2, H2), d = im.data;
    const col = PROVS.map((p, i) => [60 + (i * 97) % 170, 70 + (i * 61) % 160, 80 + (i * 139) % 150]);
    for (let j = 0; j < H2; j++) for (let i = 0; i < W2; i++) { const si = Math.floor((i + .5) * TW / W2), sj = Math.floor((j + .5) * TH / H2), k = sj * TW + si, id = grid.ids[k], q = (j * W2 + i) * 4;
      const c = id < n ? col[id] : id === G.WILD ? [235, 235, 235] : [40, 70, 100], e = BF.D[k] < 1.2 && id < n ? .45 : 1; d[q] = c[0] * e; d[q + 1] = c[1] * e; d[q + 2] = c[2] * e; d[q + 3] = 255; }
    dx.putImageData(im, 0, 0); dx.font = '11px sans-serif'; dx.textAlign = 'center';
    PROVS.forEach((p, i) => { const [x, z] = G.proj(p.lon, p.lat), X = (x - G.X0) / G.MW * W2, Y = (z - G.Z0) / G.MH * H2; dx.fillStyle = '#000'; dx.fillRect(X - 2, Y - 2, 4, 4); dx.fillStyle = '#fff'; dx.strokeStyle = '#000'; dx.lineWidth = 3; dx.strokeText(p.id, X, Y - 4); dx.fillText(p.id, X, Y - 4); });
    debug = dc.toDataURL('image/png');
  }
  log('xong ' + T());
  return { terrain3, terrain2, ids3, ids2, height, world, debug, probe };
}
