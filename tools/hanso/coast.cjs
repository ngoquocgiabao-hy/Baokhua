// Dùng: mkdir -p /tmp/ne && cd /tmp/ne && npm pack world-atlas@2 topojson-client@3 && mkdir wa tc && tar -xzf world-atlas-*.tgz -C wa && tar -xzf topojson-client-*.tgz -C tc
//       rồi ở gốc repo: node tools/hanso/coast.cjs /tmp/ne tools/hanso/land.json   (Natural Earth – phạm vi công cộng)
// Natural Earth land-50m → đa giác bờ biển châu Á (đã cắt, rút gọn) cho bake sa bàn Hán Sở
const fs = require('fs'), path = require('path');
const [,, NE, OUT] = process.argv;
const topo = require(path.join(NE, 'tc/package/dist/topojson-client.js'));
const T = JSON.parse(fs.readFileSync(path.join(NE, 'wa/package/land-50m.json'), 'utf8'));
const geo = topo.feature(T, T.objects.land);
const BOX = [-13, -12, 171, 76], TOL = 0.035, MINA = 0.025;
function clip(ring) {
  const edges = [[p => p[0] >= BOX[0], (a, b) => inter(a, b, 0, BOX[0])], [p => p[0] <= BOX[2], (a, b) => inter(a, b, 0, BOX[2])], [p => p[1] >= BOX[1], (a, b) => inter(a, b, 1, BOX[1])], [p => p[1] <= BOX[3], (a, b) => inter(a, b, 1, BOX[3])]];
  let out = ring;
  for (const [ins, X] of edges) { const inp = out; out = []; if (!inp.length) break;
    for (let i = 0; i < inp.length; i++) { const cur = inp[i], prev = inp[(i + inp.length - 1) % inp.length];
      if (ins(cur)) { if (!ins(prev)) out.push(X(prev, cur)); out.push(cur); } else if (ins(prev)) out.push(X(prev, cur)); } }
  return out;
}
function inter(a, b, ax, v) { const t = (v - a[ax]) / (b[ax] - a[ax]); return ax === 0 ? [v, a[1] + t * (b[1] - a[1])] : [a[0] + t * (b[0] - a[0]), v]; }
function dp(pts, tol) { if (pts.length < 4) return pts; const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1; const st = [[0, pts.length - 1]];
  while (st.length) { const [a, b] = st.pop(); let md = 0, mi = -1; const [x1, y1] = pts[a], [x2, y2] = pts[b], dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1e-9;
    for (let i = a + 1; i < b; i++) { const d = Math.abs(dy * pts[i][0] - dx * pts[i][1] + x2 * y1 - y2 * x1) / L; if (d > md) { md = d; mi = i; } }
    if (md > tol && mi > 0) { keep[mi] = 1; st.push([a, mi], [mi, b]); } }
  return pts.filter((p, i) => keep[i]); }
const area = r => { let s = 0; for (let i = 0; i < r.length; i++) { const [a, b] = r[i], [c, d] = r[(i + 1) % r.length]; s += a * d - c * b; } return Math.abs(s / 2); };
const polys = []; let pts = 0; let dbg = 0;
for (const f of geo.features) { const G = f.geometry, list = G.type === 'Polygon' ? [G.coordinates] : G.coordinates;
  for (const poly of list) { const rings = [];
    for (const [k, ring] of poly.entries()) { let r = ring.slice(0, -1).map(q => q[0] < -100 ? [q[0] + 360, q[1]] : q); if (!r.some(p => p[0] >= BOX[0] && p[0] <= BOX[2] && p[1] >= BOX[1] && p[1] <= BOX[3])) { if (k === 0) break; continue; }
      if (r.length < 3) { if (k === 0) break; continue; } { let far = 0, fd = -1; r.forEach((q, i) => { const d = (q[0] - r[0][0]) ** 2 + (q[1] - r[0][1]) ** 2; if (d > fd) { fd = d; far = i; } }); const A = dp(r.slice(0, far + 1), TOL), B = dp(r.slice(far).concat([r[0]]), TOL); r = A.concat(B.slice(1, -1)); }
      if (r.length < 3 || area(r) < MINA) { if (k === 0) break; continue; }
      rings.push(r.map(p => [+p[0].toFixed(3), +p[1].toFixed(3)])); }
    if (rings.length) { polys.push(rings); pts += rings.reduce((t, r) => t + r.length, 0); } } }
fs.writeFileSync(OUT, JSON.stringify(polys));
console.log('polys', polys.length, 'rings', polys.reduce((t, p) => t + p.length, 0), 'points', pts, 'KB', (fs.statSync(OUT).size / 1024).toFixed(0));
