/* =====================================================================
   DÀN NHÂN VẬT CHÍNH · Vũ trụ Vịnh Ā Bǎo (Bảo duyệt sổ tay nhân vật 11/12/2026)
   Một bộ nhân vật dùng chung cho game Khách sạn, MV bài hát và video hoạt hình:
     - abao('somi')  Ā Bǎo 正装 zhèngzhuāng: sơ mi trắng, quần tây, giày da đen bóng
     - abao('phao')  Ā Bǎo 游泳 yóuyǒng: đồ bơi + phao hồng (như video bơi thật)
     - abao('game')  bộ cũ (áo xanh, gi-lê vàng) – đã thôi dùng từ 11/12, giữ để so
     - guide()       Na 黑糖娜娜 Hēitáng Nàna ("Na đường đen", Bảo chốt 11/12): hướng dẫn viên 导游 dǎoyóu
                     đi giày trượt patin, da rám nắng màu lúa mì, nhãn 娜 trên mũ – chuỗi hoạt hình kênh của chị
   v10 (27/12, Bảo: nhân vật phải đẹp và có cảm xúc hơn): Ā Bǎo và cả dàn diễn viên phim dựng bằng nguoi() của w-nguoi.js
   (tóc từng lọn, bàn tay có ngón, mặt diễn cảm xúc). Giữ đúng dấu nhận ra trong sổ tay: tóc vuốt, chỏm tóc, con dấu 宝, hai bộ đồ.
   Na (guide) và bộ cũ vẫn dựng trên chibi() quả cầu (cu: true) cho tới khi chuỗi Na chạy lại.
   Game Khách sạn nạp tệp này: sảnh (w-lobby.js) và bản đồ Hành trình (world.js) dùng abao('somi'),
   ngoài vịnh Bãi Cháy có abao('phao') bơi ban ngày (world.js buildSwimmer). tools/cast dùng cho video.
   ===================================================================== */
import * as THREE from 'three';
import { chibi, pose, toon, rb, sph, cyl, M, ol, put, canvasTex, sphG, ZH, INK } from './w-kit.js';
import { nguoi } from './w-nguoi.js';

/** bảng màu chuẩn – sổ tay nhân vật lấy đúng các mã này */
export const PAL = {
  skinBao: '#f3cfae', hairBao: '#17181f',
  shirt: '#f7f8fb', trousers: '#1b1d26', shoe: '#0b0b10', belt: '#16171b', buckle: '#d9dde3',
  float: '#ff4f9a', strap: '#e8343a', shorts: '#1E5AA8', stripe: '#FFD91F', lens: '#1c2b36',
  seal: '#FFD91F', sealInk: '#c8102e',
  skinNa: '#dba57c', hairNa: '#2a1d17', jacket: '#2a9d8f', tee: '#ffffff', leggings: '#24324f',
  helmet: '#ffffff', coral: '#ff6b6b', plate: '#c9ced8', flag: '#2a9d8f', flagInk: '#FFD91F'
};

const basic = (c, o = {}) => new THREE.MeshBasicMaterial(Object.assign({ color: c }, o));
const GLOSS = basic('#ffffff', { transparent: true, opacity: .9 });

/** con dấu 宝 tròn – dấu hiệu chung của cả chuỗi (ghim áo, dán phao) */
let SEAL_TEX = null;
function sealTex() {
  if (SEAL_TEX) return SEAL_TEX;
  return SEAL_TEX = canvasTex(128, 128, g => {
    g.fillStyle = PAL.seal; g.beginPath(); g.arc(64, 64, 60, 0, 7); g.fill();
    g.strokeStyle = INK; g.lineWidth = 8; g.stroke();
    g.fillStyle = PAL.sealInk; g.font = `900 78px ${ZH}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('宝', 64, 68);
  });
}
function seal(r) { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 24), new THREE.MeshToonMaterial({ map: sealTex(), color: '#a8a8a8', emissive: '#ffffff', emissiveMap: sealTex(), emissiveIntensity: .42, transparent: true })); m.castShadow = false; return m; }

/** chữ trên cờ / thẻ: canvas nhỏ, chữ Hán + dòng phụ */
function labelTex(zh, sub, bg, fg, w = 256, h = 128) {
  return canvasTex(w, h, g => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `900 ${sub ? h * .46 : h * .6}px ${ZH}`; g.fillText(zh, w * .5, sub ? h * .4 : h * .52);
    if (sub) { g.font = `800 ${h * .2}px system-ui,Arial,sans-serif`; g.fillText(sub, w * .5, h * .8); }
  });
}

/* ---------- Ā Bǎo ---------- */
export function abao(look = 'somi', parent, o = {}) {
  let c; const chungBao = { skin: '#f7d3b4', hair: PAL.hairBao, toc: 'quiff', ahoge: true, mong: ['#2b130b', '#a8622c'], mi: .42 }; if (o.q != null) chungBao.q = o.q;
  if (look === 'game') c = chibi({ cu: true, skin: '#ffe0c7', hair: '#2b2233', shirt: '#1E5AA8', pants: INK, band: '#FFD91F', vest: '#FFD91F', ahoge: true }, parent);
  else if (look === 'phao') {
    c = nguoi(Object.assign({}, chungBao, { ao: 'tran', shirt: chungBao.skin, pants: PAL.shorts, chanTran: true }), parent);
    for (const s of [-1, 1]) c.hips.add(rb(.012, .15, .09, PAL.stripe, s * .143, -.045, 0, .005));
    /* kính bơi đẩy lên trán */
    const band = M(new THREE.TorusGeometry(.368, .016, 8, 40), '#2b2d36', 0, .47, -.01); band.rotation.x = Math.PI / 2 - .30; c.head.add(band);
    for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.set(s * .098, .565, .345); g.rotation.set(-.42, s * .26, 0); c.head.add(g); const v = ol(M(sphG(.076, 18), '#2b2d36', 0, 0, 0), .01); v.scale.set(1.2, .86, .42); g.add(v); const k = M(sphG(.064, 18), '#3db8ee', 0, 0, .014); k.scale.set(1.2, .84, .42); g.add(k); const b = new THREE.Mesh(sphG(.014, 8), GLOSS); b.position.set(-.028, .024, .040); b.scale.set(1.7, 1, .5); g.add(b); }
    /* phao hồng ôm trước ngực, dây đỏ qua vai */
    const fl = new THREE.Group(); fl.position.set(0, .14, .265); c.torso.add(fl); fl.add(ol(rb(.50, .30, .22, PAL.float, 0, 0, 0, .10), .018)); const hi = new THREE.Mesh(sphG(.04, 10), GLOSS); hi.scale.set(1.9, .6, .4); hi.position.set(-.13, .09, .108); fl.add(hi); const st = seal(.066); st.position.set(.11, -.02, .1115); fl.add(st);
    const dai = rb(.032, .42, .018, PAL.strap, .10, .27, .125, .008); dai.rotation.z = .42; dai.rotation.x = -.16; c.torso.add(dai); c.float = fl;
  } else {
    c = nguoi(Object.assign({}, chungBao, { ao: 'somi', shirt: PAL.shirt, pants: PAL.trousers, shoes: PAL.shoe, tie: o.tie }), parent);
    const pin = seal(.030); pin.position.set(-.086, .305, .1105); pin.rotation.set(-.12, -.42, 0); c.torso.add(pin);   // ghim con dấu 宝 trên ngực trái
    if (o.bow) { for (const s of [-1, 1]) { const w = ol(M(new THREE.ConeGeometry(.034, .062, 4), PAL.belt, s * .034, .385, .100), .006); w.rotation.z = s * Math.PI / 2; c.torso.add(w); } c.torso.add(sph(.015, PAL.belt, 0, .385, .106, 8)); }
  }
  c.kind = 'abao'; c.look2 = look; c.root.name = 'abao-' + look;
  return c;
}

/* ---------- dàn diễn viên truyện "Bức thư phòng 203" ----------
   Dấu nhận ra từng người (giữ nguyên khi sửa): 小雨 Xiǎoyǔ áo mưa vàng, kẹp tóc giọt mưa, va li đỏ; bà áo tím, tóc búi cài trâm;
   小林 Xiǎo Lín kính tròn, va li nâu cũ. Hai cha con có cùng MỘT NỐT RUỒI dưới mắt: manh mối để người xem tự nhận ra. */
function chuTex(z, nen, chu) { return canvasTex(128, 128, g => { g.fillStyle = nen; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); g.fillStyle = chu; g.font = `900 78px ${ZH}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(z, 64, 68); }); }
export const DIENVIEN = {
  abao: p => abao('somi', p), phao: p => abao('phao', p),
  co: p => nguoi({ nu: true, skin: '#ffe7d8', hair: '#33222b', toc: 'bob', kep: '#4fb4ff', ao: 'aomua', shirt: '#FFCE1F', pants: '#3b5688', shoes: '#e8343a', suitcase: '#e8343a', ruoi: true, mong: ['#3d1a0c', '#cf8238'], son: .75, mauSon: '#e8556a', mi: 1, cao: .975 }, p),
  ba: p => nguoi({ nu: true, gia: .85, skin: '#f1caa8', hair: '#dedbdc', toc: 'bui', buiCao: false, buiR: .115, tram: '#3f9d7a', hoatai: '#3f9d7a', ao: 'khoac', shirt: '#8d5a86', trong: '#fbeedd', pants: '#2c2430', shoes: '#6b4a3a', mong: ['#2a1710', '#7a5334'], son: .35, mauSon: '#c9606a', mi: .35, cao: .915, gu: .075 }, p),
  batre: p => nguoi({ nu: true, skin: '#f6d0ae', hair: '#1f181e', toc: 'bui', buiCao: false, buiR: .130, tram: '#3f9d7a', hoatai: '#3f9d7a', ao: 'baba', shirt: '#b0529a', vien: '#8f3d7c', pants: '#2c2430', shoes: '#6b4a3a', mong: ['#2a1710', '#8a5a34'], son: .6, mauSon: '#d9485f', cao: .965 }, p),
  lam: p => nguoi({ skin: '#f9ddc6', hair: '#1c1a20', toc: 're', glasses: true, ao: 'len', shirt: '#6f8fb0', trong: '#ffffff', pants: '#40506a', shoes: '#4a3428', suitcase: '#8a5a34', valiCu: true, ruoi: true, mong: ['#3d1a0c', '#a86a34'] }, p),
  /* lúc lên tàu: cậu mặc chiếc áo mưa vàng bà cho, chính là chiếc Tiểu Vũ mặc sau này */
  lamao: p => nguoi({ skin: '#f9ddc6', hair: '#1c1a20', toc: 're', glasses: true, ao: 'aomua', shirt: '#FFCE1F', pants: '#40506a', shoes: '#4a3428', suitcase: '#8a5a34', valiCu: true, ruoi: true, mong: ['#3d1a0c', '#a86a34'] }, p),
  lamgia: p => nguoi({ gia: .8, skin: '#f0cfb4', hair: '#b4b6c0', toc: 're', hoi: true, glasses: true, ao: 'khoac', shirt: '#55657c', trong: '#f2f3f6', quang: '#c8102e', pants: '#3a3f4a', shoes: '#33261f', suitcase: '#8a5a34', valiCu: true, ruoi: true, mong: ['#3d1a0c', '#a86a34'], cao: .985, gu: .03 }, p),
  laido: p => nguoi({ gia: .6, rau: .75, skin: '#c98f62', hair: '#6a6468', toc: 're', non: true, ao: 'baba', shirt: '#7a5a3a', vien: '#5c4028', pants: '#3a3a44', shoes: '#4a3428' }, p),
  chiban: p => nguoi({ nu: true, skin: '#e6b78e', hair: '#2b2028', toc: 'duoi', non: true, quai: '#e8556a', ao: 'thun', shirt: '#2a9d8f', tapde: '#fff0bd', pants: '#3a3a44', shoes: '#e06a7c' }, p),
  be: p => nguoi({ be: true, skin: '#dea77a', hair: '#241c22', toc: 'bat', ao: 'thun', shirt: '#ff9f7a', pants: '#35507f', shoes: '#ffffff', cao: .74, mi: .6 }, p),
  anhho: p => nguoi({ skin: '#e9be96', hair: '#1c1a20', toc: 're', helm: '#FFD91F', ao: 'dongphuc', shirt: '#3a6ea5', pants: '#2b2d42', shoes: '#2b2430' }, p),
  /* sếp Vương 王经理 Wáng jīnglǐ: quản lý nhà máy, đồng nghiệp cũ của ông Lâm; cũng là người gọi điện trong cảnh nói (noi.html) */
  sep: p => { const c = nguoi({ gia: .25, skin: '#efc39b', hair: '#1c1a20', toc: 're', helm: '#f7f8fa', glasses: true, kinh: '#2a2329', ao: 'dongphuc', shirt: '#2f4a7c', tie: '#c8102e', pants: '#2b2d42', shoes: '#2b2430', day: 1.25, cao: 1.01, mong: ['#1d100a', '#6b4022'] }, p); for (const s of [-1, 1]) { const r = rb(.062, .017, .020, '#1c1a20', s * .030, .163, .372, .008); r.rotation.set(0, s * .22, s * -.20); c.head.add(r); } const m = new THREE.Mesh(new THREE.CircleGeometry(.058, 24), new THREE.MeshToonMaterial({ map: chuTex('王', '#1E5AA8', '#ffffff'), transparent: true })); m.position.set(0, .640, .352); m.rotation.x = -.50; c.head.add(m); return c; },
  ong: p => nguoi({ gia: .75, skin: '#f2c9a0', hair: '#e8e6e2', toc: 're', hat: '#f4e6b8', hatBand: '#c8553d', ao: 'somi', shirt: '#ffb38a', pants: '#40506a', bag: '#7c8f5a', shoes: '#6b4a3a', cao: .97 }, p),
  k1: p => nguoi({ nu: true, skin: '#ffe6cf', hair: '#5a3a28', toc: 'bui', buiCao: true, ao: 'len', shirt: '#ff7fa0', soc: '#ffd0da', pants: '#4a4060', suitcase: '#3a86ff', shoes: '#ffffff', mong: ['#3a2012', '#8a7a34'] }, p),
  k2: p => nguoi({ skin: '#f6cfab', hair: '#2b2028', toc: 're', reP: .5, glasses: true, kinh: '#6b3a2a', ao: 'khoac', shirt: '#3f9d8a', trong: '#ffffff', pants: '#3a3a52', suitcase: '#ff9a3d', shoes: '#ffffff' }, p),
  k3: p => nguoi({ nu: true, skin: '#e7bb92', hair: '#3b2a1f', toc: 'dai', hat: '#7fd6c2', hatBand: '#FFD91F', ao: 'thun', shirt: '#c9a0ff', pants: '#3d405b', shoes: '#ffffff', bag: '#ff9f7a' }, p)
};

/* ---------- cô hướng dẫn viên trượt patin ---------- */
export function guide(parent, o = {}) {
  const c = chibi({ cu: true, skin: PAL.skinNa, hair: PAL.hairNa, shirt: PAL.jacket, pants: PAL.leggings, shoes: '#ffffff' }, parent);
  // áo phông trắng trong áo khoác mở
  c.torso.add(rb(.2, .24, .04, PAL.tee, 0, .26, .185, .03));
  // dây đeo + thẻ 导游 dǎoyóu
  for (const s of [-1, 1]) { const ly = rb(.018, .26, .012, PAL.coral, s * .07, .34, .205, .005); ly.rotation.z = s * -.22; c.torso.add(ly); }
  const card = new THREE.Mesh(new THREE.PlaneGeometry(.17, .11), new THREE.MeshToonMaterial({ map: labelTex('导游', 'dǎoyóu', PAL.seal, INK, 192, 124) }));
  card.position.set(0, .17, .214); c.torso.add(card);
  // mũ bảo hiểm trắng, sọc xanh dọc giữa + quai
  const hm = ol(M(new THREE.SphereGeometry(.45, 24, 12, 0, Math.PI * 2, 0, Math.PI * .46), PAL.helmet, 0, .4, -.02), .02); c.head.add(hm);
  for (const ph of [Math.PI / 2, Math.PI * 1.5]) c.head.add(M(new THREE.SphereGeometry(.455, 24, 12, ph - .2, .4, 0, Math.PI * .46), PAL.jacket, 0, .4, -.02));
  for (const s of [-1, 1]) { const q = rb(.02, .3, .02, '#3a3f4a', s * .34, .22, .04, .006); q.rotation.z = s * .12; c.head.add(q); }
  // nhãn 娜 Nà bên trái mũ (dấu nhận ra Na, như con dấu 宝 của Ā Bǎo)
  const tag = new THREE.Mesh(new THREE.CircleGeometry(.085, 24), new THREE.MeshToonMaterial({ map: canvasTex(128, 128, g => {
    g.fillStyle = PAL.coral; g.beginPath(); g.arc(64, 64, 60, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 7; g.stroke();
    g.fillStyle = '#ffffff'; g.font = `900 76px ${ZH}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('娜', 64, 68);
  }), transparent: true }));
  tag.position.set(-.26, .63, .27); tag.lookAt(tag.position.clone().multiplyScalar(2).setY(.9)); c.head.add(tag);
  // hàng mi
  for (const [i, e] of c.eyes.entries()) { const s = i ? 1 : -1; const l = rb(.055, .018, .02, INK, .055 * s, .05, .012, .006); l.rotation.z = s * .7; e.add(l); }
  c.mouth.material = toon('#d9485f');
  // tóc mái dưới vành mũ, tóc hai bên má, đuôi ngựa vung theo nhịp trượt
  const fr = rb(.46, .09, .12, PAL.hairNa, 0, .47, .27, .04); fr.rotation.x = .35; c.head.add(fr);
  for (const s of [-1, 1]) c.head.add(M(new THREE.CapsuleGeometry(.06, .16, 3, 8), PAL.hairNa, s * .335, .26, .06));
  const pony = new THREE.Group(); pony.position.set(0, .42, -.36); c.head.add(pony);
  pony.add(M(new THREE.TorusGeometry(.05, .022, 6, 14), PAL.coral, 0, 0, 0));
  const tail = ol(M(new THREE.CapsuleGeometry(.085, .3, 4, 10), PAL.hairNa, 0, -.2, -.06), .02); tail.rotation.x = .35; pony.add(tail);
  c.pony = pony;
  // tai nghe có mic (hướng dẫn viên)
  const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(-.37, .3, .02), new THREE.Vector3(-.36, .14, .2), new THREE.Vector3(-.16, .1, .34)]);
  c.head.add(M(new THREE.TubeGeometry(curve, 12, .012, 6), '#2b2d36'));
  c.head.add(sph(.055, '#2b2d36', -.37, .3, .02, 10)); c.head.add(sph(.025, '#2b2d36', -.15, .1, .35, 8));
  // giày patin: bốt trắng, đế bạc, 4 bánh san hô, chặn mũi; bảo vệ gối
  c.wheels = [];
  for (const lg of [c.legL, c.legR]) {
    lg.add(ol(rb(.2, .2, .28, '#ffffff', 0, -.31, .04, .06), .02));
    lg.add(rb(.19, .03, .32, PAL.plate, 0, -.43, .04, .01));
    for (const z of [-.07, .15]) for (const x of [-.075, .075]) { const w = cyl(.048, .048, .045, PAL.coral, x, -.475, z, 12); w.rotation.z = Math.PI / 2; lg.add(w); c.wheels.push(w); }
    lg.add(sph(.04, PAL.coral, 0, -.44, .22, 10));
    lg.add(ol(rb(.13, .1, .07, PAL.coral, 0, -.17, .075, .03), .015));
  }
  // cờ hướng dẫn viên ở tay phải: 跟我来 gēn wǒ lái – đi theo tôi
  const fg = new THREE.Group(); fg.position.set(0, -.27, .03); c.armR.add(fg);
  fg.add(cyl(.014, .014, .78, '#6b4a1e', 0, .3, 0, 6));
  const cloth = new THREE.Mesh(new THREE.PlaneGeometry(.36, .22), new THREE.MeshToonMaterial({ map: labelTex(o.flag || '跟我来', o.flagSub || 'gēn wǒ lái', PAL.flag, PAL.flagInk), side: THREE.DoubleSide }));
  cloth.position.set(.19, .58, 0); fg.add(cloth); c.flag = fg; c.cloth = cloth;
  c.kind = 'guide'; c.name = 'Na'; c.skate = 0; c.skPh = 0;
  return c;
}

/* ---------- chuyển động riêng ---------- */
let T = 0;
/** gọi mỗi khung cho nhân vật của dàn: tư thế chung (pose) rồi tư thế riêng */
export function tick(c, dt) {
  T += dt / 3;
  if (c.kind === 'guide') return skatePose(c, dt);
  pose(c, dt);   // bơi, đứng, đi, cử chỉ: đều trong poseMoi của w-nguoi.js
  if (c.swim && c.float) c.float.rotation.z = Math.sin(c.idle * 2.1) * .06;
}
/** trượt patin: đẩy chân sang ngang–ra sau, thân đổ tới, tay đánh chéo, người lướt không bước */
function skatePose(c, dt) {
  const v = c.skate || 0;              // 0 đứng · 1 trượt đều
  c.speed = 0; pose(c, dt);            // lấy chớp mắt, thở, vẫy tay của bộ chung
  c.skPh += dt * (2.2 + v * 1.4);
  const s = Math.sin(c.skPh), push = Math.max(0, s), pull = Math.max(0, -s);
  c.legL.rotation.z = -.42 * push * v; c.legL.rotation.x = .38 * push * v;
  c.legR.rotation.z = .42 * pull * v; c.legR.rotation.x = .38 * pull * v;
  c.torso.rotation.x = .32 * v; c.torso.rotation.z = -s * .1 * v;
  c.hips.position.y += .115 - Math.abs(s) * .03 * v;
  c.hips.position.x = s * .05 * v;
  if (!c.wave && !c.joy) {
    c.armL.rotation.x = s * .9 * v; c.armL.rotation.z = -.25 * v;
    c.armR.rotation.x = -1.05 * Math.max(v, c.lead || 0); c.armR.rotation.z = .12;   // tay cầm cờ đưa ra trước: "đi theo tôi"
  }
  if (c.pony) { c.pony.rotation.x = -.25 - v * .7 + Math.sin(c.skPh * 2) * .12 * v; c.pony.rotation.z = -s * .25 * v; }
  if (c.cloth) c.cloth.rotation.y = Math.sin(T * 30) * .25 * (.3 + v);
  for (const w of c.wheels) w.rotation.x += dt * 14 * v;
}
/** vòng sóng nước lan ra quanh người đang bơi */
export function ripples(parent, x, z, y = -.3) {
  const list = [];
  for (let i = 0; i < 3; i++) { const r = new THREE.Mesh(new THREE.RingGeometry(.55, .62, 40), basic('#ffffff', { transparent: true, opacity: .6, depthWrite: false })); r.rotation.x = -Math.PI / 2; r.position.set(x, y, z); r.userData.ph = i / 3; parent.add(r); list.push(r); }
  return { list, step(dt) { for (const r of list) { r.userData.ph = (r.userData.ph + dt * .45) % 1; const p = r.userData.ph; r.scale.setScalar(.8 + p * 2.2); r.material.opacity = .55 * (1 - p); } }, at(x2, z2) { for (const r of list) r.position.set(x2, y, z2); } };
}
