/* Hán Sở tranh hùng · hình học sa bàn (thuần JS: chạy được trong trình duyệt và trong Node để kiểm thử)
   Toạ độ: kinh độ/vĩ độ thật → mặt phẳng (x đông, z nam), 1 độ vĩ = 10 đơn vị.
   Gồm: bờ biển, hồ, sông, dãy núi, trường độ cao, chia 59 vùng (Voronoi có nhiễu) và tính vùng kề. */
export const LON0 = 113.5, LAT0 = 34.75, KX = 8.19, KZ = 10;
export const LON_MIN = 102.5, LON_MAX = 124.5, LAT_MIN = 27, LAT_MAX = 42.5;
export const X0 = (LON_MIN - LON0) * KX, X1 = (LON_MAX - LON0) * KX, Z0 = (LAT0 - LAT_MAX) * KZ, Z1 = (LAT0 - LAT_MIN) * KZ;
export const MW = X1 - X0, MH = Z1 - Z0;
export const proj = (lon, lat) => [(lon - LON0) * KX, (LAT0 - lat) * KZ];
export const unproj = (x, z) => [x / KX + LON0, LAT0 - z / KZ];
export const RES_W = 1280, RES_H = Math.round(RES_W * MH / MW);   // lưới vùng 1280×1101 (một độ phân giải cho mọi máy → vùng kề như nhau)
export const WILD = 255, WATER = 254;

/* ---------- nhiễu tất định ---------- */
function hash2(i, j, s) {
  let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(s, 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
export function vnoise(x, y, s) {
  const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash2(i, j, s), b = hash2(i + 1, j, s), c = hash2(i, j + 1, s), d = hash2(i + 1, j + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export function fbm(x, y, oct, s) {
  let f = 0, a = .5, fr = 1, n = 0;
  for (let o = 0; o < oct; o++) { f += a * vnoise(x * fr, y * fr, s + o * 17); n += a; a *= .5; fr *= 2.03; }
  return f / n;
}
const ridged = (x, y, s) => { let f = 0, a = .5, fr = 1, n = 0; for (let o = 0; o < 3; o++) { f += a * (1 - Math.abs(2 * vnoise(x * fr, y * fr, s + o * 31) - 1)); n += a; a *= .5; fr *= 2.1; } return f / n; };
const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/* ---------- đất liền: bờ biển thời Hán (đơn giản hoá) ---------- */
export const LAND = [[102.5, 42.5], [124.5, 42.5], [124.5, 39.7], [124.3, 39.85], [123.6, 39.75], [123, 39.55], [122.4, 39.25], [121.9, 39], [121.25, 38.78], [121.45, 39.2],
  [121.75, 39.55], [122.1, 40.1], [122.25, 40.62], [121.85, 40.92], [121.2, 40.88], [120.5, 40.5], [119.9, 40.05], [119.4, 39.75], [118.9, 39.25], [118.3, 39.08], [117.75, 39],
  [117.6, 38.65], [117.75, 38.25], [118.2, 37.85], [118.8, 37.45], [119.25, 37.15], [119.75, 37.2], [120.2, 37.55], [120.75, 37.82], [121.4, 37.6], [122.1, 37.52], [122.62, 37.4],
  [122.45, 36.9], [121.6, 36.75], [120.85, 36.42], [120.35, 36.05], [119.95, 35.85], [119.5, 35.4], [119.3, 35], [119.25, 34.62], [119.75, 34.35], [120.3, 33.8], [120.65, 33.2],
  [120.9, 32.6], [121.4, 32.12], [121.85, 31.75], [121.3, 31.45], [121.35, 31.02], [121, 30.78], [120.5, 30.4], [120.95, 30.1], [121.5, 30], [121.95, 29.88], [121.95, 29.45],
  [121.62, 29], [121.62, 28.4], [121.15, 28], [120.8, 27.6], [120.45, 27], [102.5, 27]];
export const LAKES = [
  { lon: 112.65, lat: 29.25, rx: .55, ry: .28 },   // 洞庭 Động Đình
  { lon: 116.2, lat: 29.1, rx: .22, ry: .42 },     // 彭蠡 Bành Lễ (Bà Dương)
  { lon: 120.15, lat: 31.2, rx: .3, ry: .28 },     // 太湖 Thái Hồ
  { lon: 117.45, lat: 31.6, rx: .22, ry: .14 }     // 巢湖 Sào Hồ
];
/* sông: w = độ rộng (1–3), m = sông lớn (vượt sông bị trừ sức đánh) */
export const RIVERS = [
  { id: 'hh', vi: 'Hoàng Hà', zh: '黄河', py: 'Huáng Hé', w: 3, m: 1, yel: 1, p: [[103.6, 36.05], [104.6, 36.6], [105.3, 37.4], [106.1, 38.3], [106.6, 39.3], [107.2, 40.25], [107.9, 40.75],
    [109.2, 40.65], [110.4, 40.55], [111.15, 40.3], [111.35, 39.6], [110.95, 38.8], [110.55, 37.9], [110.45, 36.9], [110.5, 35.8], [110.3, 34.95], [110.4, 34.62], [111.2, 34.78],
    [112.2, 34.86], [113.0, 34.92], [113.7, 35.0], [114.4, 35.3], [115.0, 35.85], [115.5, 36.5], [116.0, 37.1], [116.55, 37.7], [117.1, 38.2], [117.7, 38.45]] },
  { id: 'tg', vi: 'Trường Giang', zh: '长江', py: 'Cháng Jiāng', w: 3, m: 1, p: [[102.5, 28.6], [103.6, 28.75], [104.6, 28.8], [105.4, 28.9], [106.1, 29.3], [106.6, 29.6], [107.4, 29.9],
    [108.1, 30.5], [108.6, 30.85], [109.5, 31.05], [110.4, 31.0], [111.3, 30.72], [111.9, 30.4], [112.4, 30.2], [112.9, 29.75], [113.2, 29.5], [113.8, 29.95], [114.3, 30.6],
    [115.0, 30.25], [115.9, 29.75], [116.6, 29.95], [117.1, 30.5], [117.8, 30.95], [118.4, 31.35], [118.8, 32.0], [119.45, 32.22], [120.2, 31.95], [121.0, 31.65], [121.6, 31.62]] },
  { id: 'hoai', vi: 'Hoài Thủy', zh: '淮水', py: 'Huái Shuǐ', w: 2, m: 1, p: [[113.2, 32.5], [114.0, 32.35], [114.8, 32.4], [115.6, 32.55], [116.4, 32.65], [117.2, 32.85], [117.9, 33.15],
    [118.6, 33.35], [119.3, 33.6], [119.9, 33.85], [120.25, 33.95]] },
  { id: 'vi', vi: 'Vị Thủy', zh: '渭水', py: 'Wèi Shuǐ', w: 2, p: [[104.3, 34.85], [105.3, 34.6], [106.3, 34.45], [107.1, 34.35], [108.0, 34.3], [108.9, 34.38], [109.6, 34.52], [110.3, 34.6]] },
  { id: 'han', vi: 'Hán Thủy', zh: '汉水', py: 'Hàn Shuǐ', w: 2, p: [[106.2, 33.05], [107.0, 33.05], [107.8, 32.9], [108.6, 32.75], [109.4, 32.7], [110.3, 32.65], [111.1, 32.55],
    [111.7, 32.15], [112.15, 31.75], [112.5, 31.15], [113.1, 30.75], [113.7, 30.6], [114.3, 30.6]] },
  { id: 'tu', vi: 'Tứ Thủy', zh: '泗水', py: 'Sì Shuǐ', w: 1, p: [[117.3, 35.62], [117.1, 35.1], [117.15, 34.6], [117.25, 34.2], [117.6, 33.9], [118.0, 33.7], [118.4, 33.45]] },
  { id: 'hc', vi: 'Hồng Câu', zh: '鸿沟', py: 'Hónggōu', w: 1, canal: 1, p: [[113.55, 34.98], [113.95, 34.8], [114.4, 34.72], [114.65, 34.4], [114.85, 34.0], [115.0, 33.55], [115.4, 33.0], [115.8, 32.62]] },
  { id: 'phan', vi: 'Phần Hà', zh: '汾河', py: 'Fén Hé', w: 1, p: [[112.1, 38.9], [112.5, 37.9], [112.0, 37.2], [111.55, 36.4], [111.3, 35.7], [110.65, 35.55]] },
  { id: 'lac', vi: 'Lạc Thủy', zh: '洛水', py: 'Luò Shuǐ', w: 1, p: [[110.6, 34.25], [111.4, 34.4], [112.0, 34.6], [112.5, 34.68], [113.0, 34.85]] },
  { id: 'chuong', vi: 'Chương Thủy', zh: '漳水', py: 'Zhāng Shuǐ', w: 1, p: [[113.3, 36.4], [114.0, 36.35], [114.6, 36.45], [115.2, 36.75], [115.75, 37.05]] },
  { id: 'tuong', vi: 'Tương Giang', zh: '湘江', py: 'Xiāng Jiāng', w: 1, p: [[111.6, 27.0], [112.4, 27.4], [112.9, 28.2], [112.95, 28.9]] },
  { id: 'gialang', vi: 'Gia Lăng', zh: '嘉陵江', py: 'Jiālíng Jiāng', w: 1, p: [[106.4, 33.6], [106.0, 32.6], [105.9, 31.6], [106.1, 30.8], [106.4, 30.1], [106.6, 29.6]] },
  { id: 'man', vi: 'Mân Giang', zh: '岷江', py: 'Mín Jiāng', w: 1, p: [[103.5, 31.6], [103.65, 31.0], [104.0, 30.55], [104.2, 29.7], [104.6, 28.8]] },
  { id: 'tien', vi: 'Tiền Đường', zh: '钱塘', py: 'Qiántáng', w: 1, p: [[118.2, 29.3], [119.0, 29.55], [119.7, 29.95], [120.3, 30.3]] },
  { id: 'cam', vi: 'Cám Giang', zh: '赣江', py: 'Gàn Jiāng', w: 1, p: [[115.0, 27.0], [115.4, 27.8], [115.85, 28.6], [116.1, 29.0]] },
  { id: 'te', vi: 'Tế Thủy', zh: '济水', py: 'Jǐ Shuǐ', w: 1, p: [[114.4, 35.2], [115.2, 35.35], [116.0, 35.75], [116.7, 36.35], [117.4, 36.95], [118.2, 37.4], [118.7, 37.55]] },
  { id: 'dich', vi: 'Dịch Thủy', zh: '易水', py: 'Yì Shuǐ', w: 1, p: [[114.9, 39.3], [115.5, 39.05], [116.2, 38.85], [116.9, 38.8]] },
  { id: 'lieu', vi: 'Liêu Thủy', zh: '辽水', py: 'Liáo Shuǐ', w: 1, p: [[122.6, 42.5], [122.5, 41.8], [122.45, 41.2], [122.3, 40.75]] }
];
/* dãy núi: h = độ cao, w = bề ngang (độ) */
export const RIDGES = [
  { vi: 'Tần Lĩnh', zh: '秦岭', py: 'Qín Lǐng', h: .95, w: .45, p: [[104.2, 34.25], [105.5, 34.0], [106.8, 33.82], [108.0, 33.9], [109.2, 33.95], [110.4, 34.05], [111.3, 33.9], [112.0, 33.7]] },
  { vi: 'Đại Ba Sơn', zh: '大巴山', py: 'Dàbā Shān', h: .78, w: .4, p: [[105.6, 32.5], [106.8, 32.25], [108.0, 32.0], [109.3, 31.75], [110.4, 31.5]] },
  { h: .62, w: .3, p: [[109.2, 31.15], [110.2, 31.0], [111.0, 30.95]] },
  { vi: 'Thái Hành', zh: '太行', py: 'Tàiháng', h: .82, w: .34, p: [[112.6, 35.3], [113.3, 35.9], [113.7, 36.7], [113.9, 37.6], [114.2, 38.5], [114.7, 39.25], [115.4, 39.75]] },
  { h: .55, w: .3, p: [[110.9, 36.4], [111.2, 37.3], [111.5, 38.2], [111.8, 38.9]] },
  { h: .58, w: .3, p: [[112.6, 39.0], [113.6, 39.1], [114.3, 39.4]] },
  { vi: 'Yên Sơn', zh: '燕山', py: 'Yān Shān', h: .55, w: .35, p: [[115.7, 40.55], [116.8, 40.65], [117.9, 40.55], [118.9, 40.4], [119.6, 40.25]] },
  { vi: 'Thái Sơn', zh: '泰山', py: 'Tài Shān', h: .5, w: .24, p: [[116.7, 36.2], [117.15, 36.27], [117.7, 36.15], [118.4, 36.05]] },
  { vi: 'Đại Biệt Sơn', zh: '大别山', py: 'Dàbié Shān', h: .52, w: .34, p: [[113.6, 31.8], [114.6, 31.42], [115.5, 31.15], [116.2, 30.9]] },
  { h: .45, w: .3, p: [[110.8, 33.7], [111.7, 33.55], [112.6, 33.55], [113.2, 33.45]] },
  { h: .32, w: .2, p: [[112.75, 34.45], [113.35, 34.5]] },
  { h: .5, w: .25, p: [[106.1, 35.2], [106.25, 35.9], [106.35, 36.6]] },
  { h: .95, w: .42, p: [[103.3, 30.4], [103.8, 31.2], [104.5, 32.0], [105.2, 32.65]] },
  { h: .42, w: .3, p: [[117.6, 29.85], [118.2, 30.1], [118.8, 30.25]] },
  { h: .45, w: .4, p: [[116.5, 27.2], [117.5, 27.6], [118.3, 28.15], [119.2, 28.6]] },
  { h: .45, w: .35, p: [[109.8, 27.6], [110.5, 28.4], [110.9, 29.3]] },
  { h: .4, w: .3, p: [[113.8, 27.0], [114.2, 27.9], [114.4, 28.6]] },
  { h: .45, w: .5, p: [[123.2, 41.0], [124.5, 41.7]] },
  { h: .35, w: .28, p: [[120.6, 36.5], [121.5, 36.95], [122.2, 37.2]] }
];
const BOXES = [   // nâng vùng: [lon0, lon1, lat0, lat1, cao, độ mềm]
  [110.6, 114.0, 35.0, 40.6, .5, .5], [104.5, 110.6, 35.0, 39.3, .45, .6], [102.5, 117.0, 40.4, 43, .42, .6], [102.5, 103.7, 28, 37, 1.0, .6],
  [102.5, 106.2, 34.0, 37.2, .45, .8], [102.5, 109.5, 27, 28.8, .45, .7], [109.5, 121.0, 27, 29.4, .3, .8], [117.2, 119.5, 35.5, 36.7, .2, .4],
  [119.0, 124.5, 40.4, 42.5, .32, .6], [121.5, 124.5, 39.4, 41.2, .25, .4], [108.0, 111.2, 28.5, 31.6, .42, .7]];
const FLATS = [   // đồng bằng/thung lũng: [lon, lat, rx, ry, độ phẳng]
  [105.3, 30.35, 1.55, 1.15, .85], [108.7, 34.45, 1.9, .34, .9], [107.0, 33.1, .62, .22, .7], [112.5, 32.75, .85, .62, .75],
  [112.3, 37.6, .42, .45, .7], [111.4, 35.9, .5, .8, .6], [116.0, 35.8, 3.2, 2.6, .55]];
/* Trường Thành thời Tần (đơn giản hoá) */
export const WALL = [[103.9, 35.45], [104.5, 36.3], [105.4, 37.3], [106.3, 38.6], [106.9, 40.3], [107.6, 41.05], [109.0, 41.35], [110.6, 41.2], [112.0, 41.05], [113.6, 41.3],
  [115.2, 41.55], [116.8, 41.65], [118.4, 41.75], [120.0, 42.0], [121.6, 42.25], [123.0, 42.05], [124.0, 41.3]];

/* ---------- tiện ích hình học ---------- */
const P = a => a.map(([lo, la]) => proj(lo, la));
export const LAND_P = P(LAND);
export const RIVERS_P = RIVERS.map(r => ({ ...r, q: P(r.p) }));
const RIDGES_P = RIDGES.map(r => ({ ...r, q: P(r.p) }));
export function segDist(px, pz, ax, az, bx, bz) {
  const dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz; let t = L ? ((px - ax) * dx + (pz - az) * dz) / L : 0;
  t = t < 0 ? 0 : t > 1 ? 1 : t; const ex = ax + t * dx - px, ez = az + t * dz - pz; return Math.sqrt(ex * ex + ez * ez);
}
export function polyDist(px, pz, q) { let d = 1e9; for (let i = 1; i < q.length; i++) d = Math.min(d, segDist(px, pz, q[i - 1][0], q[i - 1][1], q[i][0], q[i][1])); return d; }
function segX(a, b, c, d) {   // hai đoạn thẳng cắt nhau?
  const o = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
  return o(a, b, c) !== o(a, b, d) && o(c, d, a) !== o(c, d, b);
}
export function riverBetween(a, b) {   // sông lớn nằm giữa hai điểm (dùng cho trừ sức đánh khi vượt sông)
  for (const r of RIVERS_P) { if (!r.m) continue; for (let i = 1; i < r.q.length; i++) if (segX(a, b, r.q[i - 1], r.q[i])) return r; }
  return null;
}

/* ---------- mặt nạ đất liền (quét dòng) ---------- */
export function landMask(W, H) {
  const m = new Uint8Array(W * H), n = LAND_P.length;
  for (let j = 0; j < H; j++) {
    const z = Z0 + (j + .5) / H * MH, xs = [];
    for (let k = 0; k < n; k++) {
      const [ax, az] = LAND_P[k], [bx, bz] = LAND_P[(k + 1) % n];
      if ((az <= z && bz > z) || (bz <= z && az > z)) xs.push(ax + (z - az) / (bz - az) * (bx - ax));
    }
    xs.sort((a, b) => a - b);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      const i0 = Math.max(0, Math.ceil((xs[k] - X0) / MW * W - .5)), i1 = Math.min(W - 1, Math.floor((xs[k + 1] - X0) / MW * W - .5));
      for (let i = i0; i <= i1; i++) m[j * W + i] = 1;
    }
  }
  for (const L of LAKES) {   // hồ (mép có nhiễu nhẹ)
    const [cx, cz] = proj(L.lon, L.lat), rx = L.rx * KX, rz = L.ry * KZ;
    const i0 = Math.max(0, Math.floor((cx - rx * 1.3 - X0) / MW * W)), i1 = Math.min(W - 1, Math.ceil((cx + rx * 1.3 - X0) / MW * W));
    const j0 = Math.max(0, Math.floor((cz - rz * 1.3 - Z0) / MH * H)), j1 = Math.min(H - 1, Math.ceil((cz + rz * 1.3 - Z0) / MH * H));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const x = X0 + (i + .5) / W * MW, z = Z0 + (j + .5) / H * MH, e = ((x - cx) / rx) ** 2 + ((z - cz) / rz) ** 2;
      if (e < .78 + .45 * vnoise(x * .9, z * .9, 77)) m[j * W + i] = 0;
    }
  }
  return m;
}
/* khoảng cách (đơn vị ô) tới ô khác loại – biến đổi khoảng cách 2 lượt (chamfer 3-4) */
export function distField(mask, W, H, val) {
  const D = new Float32Array(W * H), INF = 1e6;
  for (let k = 0; k < W * H; k++) D[k] = mask[k] === val ? INF : 0;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const k = j * W + i; let d = D[k]; if (!d) continue;
    if (i > 0) d = Math.min(d, D[k - 1] + 3);
    if (j > 0) { d = Math.min(d, D[k - W] + 3); if (i > 0) d = Math.min(d, D[k - W - 1] + 4); if (i < W - 1) d = Math.min(d, D[k - W + 1] + 4); }
    D[k] = d;
  }
  for (let j = H - 1; j >= 0; j--) for (let i = W - 1; i >= 0; i--) {
    const k = j * W + i; let d = D[k]; if (!d) continue;
    if (i < W - 1) d = Math.min(d, D[k + 1] + 3);
    if (j < H - 1) { d = Math.min(d, D[k + W] + 3); if (i < W - 1) d = Math.min(d, D[k + W + 1] + 4); if (i > 0) d = Math.min(d, D[k + W - 1] + 4); }
    D[k] = d;
  }
  for (let k = 0; k < W * H; k++) D[k] /= 3;
  return D;
}

/* ---------- trường độ cao (h ≈ 0 đồng bằng ven biển … 1,6 đỉnh núi; âm là biển) ---------- */
export function heightField(GW, GH) {
  const CW = 512, CH = Math.round(CW * MH / MW), cm = landMask(CW, CH), dIn = distField(cm, CW, CH, 1), dOut = distField(cm, CW, CH, 0), cell = MW / CW;
  const coast = (x, z) => {   // khoảng cách có dấu tới bờ (đơn vị bản đồ): + trong đất liền, − ngoài biển
    const i = Math.max(0, Math.min(CW - 1, Math.floor((x - X0) / MW * CW))), j = Math.max(0, Math.min(CH - 1, Math.floor((z - Z0) / MH * CH))), k = j * CW + i;
    return cm[k] ? dIn[k] * cell : -dOut[k] * cell;
  };
  const Hh = new Float32Array(GW * GH), land = new Uint8Array(GW * GH);
  for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
    const x = X0 + i / (GW - 1) * MW, z = Z0 + j / (GH - 1) * MH, lon = x / KX + LON0, lat = LAT0 - z / KZ, k = j * GW + i, cd = coast(x, z);
    if (cd <= 0) { Hh[k] = -.06 - Math.min(-cd, 14) * .022 - .05 * fbm(x * .05, z * .05, 2, 5); continue; }
    land[k] = 1;
    let h = .05 + .09 * ss(0, 12, cd);
    for (const [a, b, c, d, hh, s] of BOXES) h += hh * ss(a - s, a + s, lon) * (1 - ss(b - s, b + s, lon)) * ss(c - s, c + s, lat) * (1 - ss(d - s, d + s, lat));
    let mount = 0;
    for (const r of RIDGES_P) {
      const d = polyDist(x, z, r.q) / KZ; if (d > r.w * 2.6) continue;
      const g = Math.exp(-((d / r.w) ** 2)); mount = Math.max(mount, g);
      h += r.h * g * (.55 + .8 * ridged(x * .16, z * .16, 9));
    }
    for (const [lo, la, rx, ry, f] of FLATS) { const e = ((lon - lo) / rx) ** 2 + ((lat - la) / ry) ** 2; if (e < 1.6) h = h * (1 - f * (1 - ss(.55, 1.6, e))) + .05 * f * (1 - ss(.55, 1.6, e)); }
    h += (fbm(x * .09, z * .09, 4, 3) - .5) * (.1 + .55 * Math.min(1, h));
    for (const r of RIVERS_P) {   // sông xẻ thung lũng (sâu hơn khi chảy qua núi)
      const d = polyDist(x, z, r.q); if (d > 7) continue;
      const g = Math.exp(-((d / (1.1 + r.w * .7)) ** 2)); h -= g * (.03 + .45 * Math.max(0, h - .2));
    }
    Hh[k] = Math.max(.035, h + .002 * mount);
  }
  return { H: Hh, land, coast };
}

/* ---------- chia vùng: Voronoi có nhiễu, có trọng số ---------- */
export function provinceGrid(sites, W = RES_W, H = RES_H, mask) {
  mask = mask || landMask(W, H);
  const ids = new Uint8Array(W * H).fill(WATER), n = sites.length, R2 = 19 * 19;
  const S = sites.map(s => { const [x, z] = proj(s.lon, s.lat), w = 1 + .045 * ((s.lvl || 3) - 3); return { x, z, w, iw: 1 / (w * w) }; });
  /* lệch toạ độ theo nhiễu (lưới thưa rồi nội suy) cho biên giới uốn lượn tự nhiên */
  const WS = 4, ww = Math.ceil(W / WS) + 1, wh = Math.ceil(H / WS) + 1, wx = new Float32Array(ww * wh), wz = new Float32Array(ww * wh);
  for (let j = 0; j < wh; j++) for (let i = 0; i < ww; i++) {
    const x = X0 + i * WS / W * MW, z = Z0 + j * WS / H * MH;
    wx[j * ww + i] = (fbm(x * .07, z * .07, 3, 11) - .5) * 9; wz[j * ww + i] = (fbm(x * .07 + 40, z * .07 + 40, 3, 12) - .5) * 9;
  }
  const C = 32, cw = Math.ceil(W / C), ch = Math.ceil(H / C), cand = [];
  for (let cj = 0; cj < ch; cj++) for (let ci = 0; ci < cw; ci++) {
    const x = X0 + (ci + .5) * C / W * MW, z = Z0 + (cj + .5) * C / H * MH;
    cand.push(S.map((s, k) => [k, Math.hypot(s.x - x, s.z - z) / s.w]).sort((a, b) => a[1] - b[1]).slice(0, 9).map(a => a[0]));
  }
  for (let j = 0; j < H; j++) {
    const fj = j / WS, j0 = Math.floor(fj), tj = fj - j0;
    for (let i = 0; i < W; i++) {
      const k = j * W + i; if (!mask[k]) continue;
      const fi = i / WS, i0 = Math.floor(fi), ti = fi - i0, a = j0 * ww + i0;
      const ox = (wx[a] * (1 - ti) + wx[a + 1] * ti) * (1 - tj) + (wx[a + ww] * (1 - ti) + wx[a + ww + 1] * ti) * tj;
      const oz = (wz[a] * (1 - ti) + wz[a + 1] * ti) * (1 - tj) + (wz[a + ww] * (1 - ti) + wz[a + ww + 1] * ti) * tj;
      const x = X0 + (i + .5) / W * MW + ox, z = Z0 + (j + .5) / H * MH + oz;
      const cl = cand[((j / C) | 0) * cw + ((i / C) | 0)]; let best = WILD, bd = 1e9;
      for (let c = 0; c < cl.length; c++) { const s = S[cl[c]], dx = s.x - x, dz = s.z - z, d = (dx * dx + dz * dz) * s.iw; if (d < bd) { bd = d; best = cl[c]; } }
      ids[k] = bd > R2 ? WILD : best;
    }
  }
  /* mỗi thành chắc chắn nằm trong vùng của nó (vá 1 chấm tròn quanh thành) */
  S.forEach((s, k) => {
    const ci = Math.round((s.x - X0) / MW * W), cj = Math.round((s.z - Z0) / MH * H);
    for (let dj = -6; dj <= 6; dj++) for (let di = -6; di <= 6; di++) if (di * di + dj * dj <= 36) { const q = (cj + dj) * W + ci + di; if (mask[q]) ids[q] = k; }
  });
  return { ids, W, H, n };
}
/* vùng kề: đếm cặp điểm ảnh sát nhau giữa hai vùng; chạm góc (ít điểm) không tính */
export function adjacency(grid, minLen = 8) {
  const { ids, W, H, n } = grid, cnt = new Map(), area = new Array(n).fill(0), bb = Array.from({ length: n }, () => [W, H, 0, 0]);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const k = j * W + i, a = ids[k]; if (a >= n) continue;
    area[a]++; const b0 = bb[a]; if (i < b0[0]) b0[0] = i; if (j < b0[1]) b0[1] = j; if (i > b0[2]) b0[2] = i; if (j > b0[3]) b0[3] = j;
    if (i + 1 < W) { const b = ids[k + 1]; if (b < n && b !== a) { const key = a < b ? a * 256 + b : b * 256 + a; cnt.set(key, (cnt.get(key) || 0) + 1); } }
    if (j + 1 < H) { const b = ids[k + W]; if (b < n && b !== a) { const key = a < b ? a * 256 + b : b * 256 + a; cnt.set(key, (cnt.get(key) || 0) + 1); } }
  }
  const adj = Array.from({ length: n }, () => []);
  for (const [key, c] of cnt) if (c >= minLen) { const a = key >> 8, b = key & 255; adj[a].push(b); adj[b].push(a); }
  return { adj, area, bb, len: cnt };
}
