/* Sân quay dùng chung cho tools/phim: mở game Khách sạn, dừng vòng vẽ, đưa phố 3D sang chế độ phim rồi bước tay từng khung.
   const { moSan } = require('./san'); const p = await moSan(trinhDuyet, { W, H, net });
   Trong trang có: P (máy quay, diễn viên), chay([lệnh, ...]) chạy một lệnh của phim-data.js, chup() đi 0,7 giây rồi trả ảnh. */
'use strict';
async function moSan(b, { W, H, net = 1 }) {
  const p = await (await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: net })).newPage(); p.on('pageerror', e => console.log('LỖI', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('LỖI', m.text()); });
  await p.goto('http://127.0.0.1:8765/404.html'); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('bk_hotel_v3', JSON.stringify({ lv: 1, tut: 'done', intro: true, coins: 300, pts: 60, star: 2, served: 5, cardV: 1, muted: true, caMo: 1, story: { done: {} } })); });
  await p.goto('http://127.0.0.1:8765/hotel/'); await p.waitForFunction(() => window.BKWorld && window.BKWorld.ready && window.__hotel.Scene.W, null, { timeout: 60000 });
  await p.evaluate(() => {
    const w = BKWorld, S = __hotel.Scene; S.phim = true; S.setActive(false); w._film(true); window.P = w.phimMo(); window.dau = null; window.o = []; window.O = {};
    const cs = () => { w.setRooms(o.map(i => ({ idx: i, occ: true }))); w.sonPhong(); };
    window.chay = l => { const [k, ...a] = l; const L = {
      canh(n, c = {}) { P.xoa(); P.gio(c.gio == null ? 12 : c.gio); P.datMua(c.mua || 0, true); P.F.dan = !!c.dan; P.F.cua = c.cua || 0; P.F.xua = !!c.xua; if (c.dien != null) P.dien(c.dien); o = (c.den || []).slice(); if (c.ks) w.setState(Object.assign({ staff: 0 }, c.ks)); cs(); if (n === 'phong') P.phong(true, c.bui, c.sang == null ? 1 : c.sang, c.aomua); if (n === 'thuyen') P.thuyen(c.x, c.z, c.goc, c.v); window.nen = (c.xua ? 'XƯA ' : '') + n + ' ' + (c.gio || 12) + 'h'; },
      dat: (...x) => P.dat(...x.slice(0, 4), x[4] || {}), mat: (...x) => P.mat(...x), noi: id => P.noi(id, 3), cu: (...x) => P.cu(...x), nhin: (...x) => P.nhin(...x), cui: (...x) => P.cui(...x), di: (id, x, z) => { P.di(id, x, z, 2); }, doi: (...ids) => { for (let i = 0; i < 70; i++) w._phimBuoc(.1, 1, false); }, quay: (...x) => P.quay(...x), lam: (...x) => P.lam(...x),
      may: (p2, l, f, c = {}) => P.may(p2, l, f, c), lia: (p2, l, s, f, v) => P.lia(p2, l, .4, f, v), den: (i, on) => { o = o.filter(x => x !== i); if (on) o.push(i); cs(); }, denphong: on => P.denPhong(on), dien: k => P.dien(k), dentay: (id, on) => P.denTay(id, on), gio: h => P.gio(h), mua: k => P.datMua(k, true), cua: k => { P.F.cua = k; },
      ks: c => { w.setState(Object.assign({ staff: 0 }, c)); cs(); }, xe: (x, d) => P.xe(x, d), docThu: () => { P.denTroi(BKPhim.DEN, 1.1, -1, 36); if (window.bia) w._phimBuoc(.1, 105, false); },
      fx: (k2, a1, b2, c, d) => { if (k2 === 'phaohoa') P.phaoHoa(a1, 4, 24, 62, 20); else if (k2 === 'tim') P.tim(a1); }
    }; if (L[k]) L[k](...a); };
    window.chup = () => { w._phimBuoc(.1, window.bia ? 14 : 7, true); return document.getElementById('scene').toDataURL(window.bia ? 'image/webp' : 'image/jpeg', window.bia ? .72 : .8); };
  });
  return p;
}
module.exports = { moSan };
