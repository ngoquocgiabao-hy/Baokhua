/* =====================================================================
   DÀN NHÂN VẬT CHÍNH · Vũ trụ Vịnh Ā Bǎo (Bảo duyệt sổ tay nhân vật 11/12/2026)
   Một bộ nhân vật dùng chung cho game Khách sạn, MV bài hát và video hoạt hình:
     - abao('somi')  Ā Bǎo 正装 zhèngzhuāng: sơ mi trắng, quần tây, giày da đen bóng
     - abao('phao')  Ā Bǎo 游泳 yóuyǒng: đồ bơi + phao hồng (như video bơi thật)
     - abao('game')  bộ cũ (áo xanh, gi-lê vàng) – đã thôi dùng từ 11/12, giữ để so
     - guide()       Na 黑糖娜娜 Hēitáng Nàna ("Na đường đen", Bảo chốt 11/12): hướng dẫn viên 导游 dǎoyóu
                     đi giày trượt patin, da rám nắng màu lúa mì, nhãn 娜 trên mũ – chuỗi hoạt hình kênh của chị
   Dựng trên chibi() của w-kit.js nên cùng nét vẽ với mọi người trong phố.
   Game Khách sạn nạp tệp này: sảnh (w-lobby.js) và bản đồ Hành trình (world.js) dùng abao('somi'),
   ngoài vịnh Bãi Cháy có abao('phao') bơi ban ngày (world.js buildSwimmer). tools/cast dùng cho video.
   ===================================================================== */
import * as THREE from 'three';
import { chibi, pose, toon, rb, sph, cyl, M, ol, put, canvasTex, sphG, ZH, INK } from './w-kit.js';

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
function seal(r) { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 24), new THREE.MeshToonMaterial({ map: sealTex(), transparent: true })); m.castShadow = false; return m; }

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
function brows(c, col) {
  for (const s of [-1, 1]) { const b = rb(.12, .035, .03, col, s * .135, .43, .335, .012); b.rotation.z = s * -.18; c.head.add(b); c.brows = (c.brows || []).concat(b); }
}
/** tóc Ā Bǎo: bỏ 3 lọn mái bằng của chibi, thay bằng mái vuốt lên lệch phải như tóc thật; giữ chỏm tóc (dấu hiệu nhận ra từ xa) */
function quiff(c, col) {
  const drop = []; c.head.children.forEach(m => { if (m.isMesh && m.geometry.type === 'SphereGeometry' && Math.abs(m.position.y - .55) < .01 && m.geometry.parameters.radius === .11) drop.push(m); });
  drop.forEach(m => c.head.remove(m));
  const a = ol(M(new THREE.CapsuleGeometry(.1, .34, 4, 12), col, .03, .6, .25), .02); a.rotation.z = Math.PI / 2 - .25; a.rotation.x = -.5; c.head.add(a);
  const b = ol(M(new THREE.CapsuleGeometry(.085, .2, 4, 10), col, -.2, .57, .22), .02); b.rotation.z = Math.PI / 2 + .5; b.rotation.x = -.4; c.head.add(b);
}
export function abao(look = 'somi', parent, o = {}) {
  let c;
  if (look === 'game') {
    c = chibi({ skin: '#ffe0c7', hair: '#2b2233', shirt: '#1E5AA8', pants: INK, band: '#FFD91F', vest: '#FFD91F', ahoge: true }, parent);
  } else if (look === 'phao') {
    c = chibi({ skin: PAL.skinBao, hair: PAL.hairBao, shirt: PAL.skinBao, pants: PAL.skinBao, shoes: PAL.skinBao, ahoge: true }, parent);
    // quần bơi xanh có sọc vàng hai bên
    const sh = put(c.hips, ol(rb(.47, .2, .36, PAL.shorts, 0, -.04, 0, .08), .02));
    for (const s of [-1, 1]) put(c.hips, rb(.025, .19, .07, PAL.stripe, s * .236, -.04, 0, .008));
    // kính bơi đẩy lên trán (giữ mắt lộ ra để biểu cảm): dây vòng quanh đầu, 2 mắt kính xanh gương
    const band = M(new THREE.TorusGeometry(.405, .022, 8, 36), '#2b2d36', 0, .42, -.01); band.rotation.x = Math.PI / 2 - .25; c.head.add(band);
    for (const s of [-1, 1]) {
      const fr = ol(M(sphG(.09, 16), '#2b2d36', s * .125, .52, .355), .012); fr.scale.set(1.25, .9, .45); fr.rotation.x = -.3; fr.rotation.y = s * .25; c.head.add(fr);
      const l = M(sphG(.072, 16), '#4cc3f0', s * .127, .522, .375); l.scale.set(1.25, .88, .4); l.rotation.x = -.3; l.rotation.y = s * .25; c.head.add(l);
      const gl = new THREE.Mesh(sphG(.02, 8), GLOSS); gl.position.set(s * .127 - .03, .55, .4); c.head.add(gl);
    }
    c.head.add(rb(.06, .03, .03, '#2b2d36', 0, .52, .385, .01));
    // phao hồng ôm trước ngực + dây đỏ qua vai
    const fl = new THREE.Group(); fl.position.set(0, .1, .36); c.torso.add(fl);
    fl.add(ol(rb(.56, .34, .28, PAL.float, 0, 0, 0, .13), .03));
    const hi = new THREE.Mesh(sphG(.05, 10), GLOSS); hi.scale.set(1.8, .7, .5); hi.position.set(-.15, .1, .14); fl.add(hi);
    const st = seal(.075); st.position.set(.12, -.02, .142); fl.add(st);
    const strap = rb(.04, .52, .025, PAL.strap, .12, .3, .2, .01); strap.rotation.z = .38; c.torso.add(strap);
    c.float = fl;
  } else {
    c = chibi({ skin: PAL.skinBao, hair: PAL.hairBao, shirt: PAL.shirt, pants: PAL.trousers, shoes: PAL.shoe, ahoge: true }, parent);
    // cổ áo hai vạt, nẹp áo, cúc
    for (const s of [-1, 1]) { const k = ol(rb(.13, .055, .04, PAL.shirt, s * .075, .47, .15, .015), .012); k.rotation.z = s * .65; k.rotation.x = -.35; c.torso.add(k); }
    c.torso.add(rb(.028, .3, .02, '#dfe3ea', 0, .25, .195, .008));
    for (const y of [.37, .28, .19]) c.torso.add(sph(.014, '#c3c8d2', 0, y, .205, 8));
    // thắt lưng da + khoá bạc
    const belt = M(new THREE.TorusGeometry(.198, .03, 8, 28), PAL.belt, 0, .01, 0); belt.rotation.x = Math.PI / 2; c.torso.add(belt);
    c.torso.add(rb(.085, .055, .03, PAL.buckle, 0, .01, .205, .01));
    // ghim con dấu 宝 trên ngực trái
    const pin = seal(.05); pin.position.set(-.1, .34, .2); pin.rotation.x = -.15; c.torso.add(pin);
    // giày da đen bóng: 2 vệt sáng trên mũi giày
    c.gloss = [];
    for (const lg of [c.legL, c.legR]) {
      const a = new THREE.Mesh(sphG(.03, 8), GLOSS); a.scale.set(1.9, .45, 1); a.position.set(.035, -.297, .12); lg.add(a);
      const b = new THREE.Mesh(sphG(.014, 6), GLOSS); b.position.set(-.04, -.3, .155); lg.add(b); c.gloss.push(a, b);
    }
  }
  if (look !== 'game') { brows(c, PAL.hairBao); quiff(c, PAL.hairBao); }
  // nơ đen cho lúc dạ tiệc / sự kiện (tuỳ chọn)
  if (look === 'somi' && o.bow) { for (const s of [-1, 1]) { const w = ol(M(new THREE.ConeGeometry(.06, .1, 4), PAL.belt, s * .05, .47, .2), .01); w.rotation.z = s * Math.PI / 2; c.torso.add(w); } c.torso.add(sph(.025, PAL.belt, 0, .47, .21, 8)); }
  c.kind = 'abao'; c.look = look; c.root.name = 'abao-' + look;
  return c;
}

/* ---------- cô hướng dẫn viên trượt patin ---------- */
export function guide(parent, o = {}) {
  const c = chibi({ skin: PAL.skinNa, hair: PAL.hairNa, shirt: PAL.jacket, pants: PAL.leggings, shoes: '#ffffff' }, parent);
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
  if (c.swim) return swimPose(c, dt);
  pose(c, dt);
  if (c.gloss) { const k = .55 + .45 * Math.max(0, Math.sin(T * 9 + c.root.position.x)); c.gloss.forEach(g => { g.material.opacity = .5 + .45 * k; }); }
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
/** bơi ôm phao: nổi dập dềnh, tay ôm phao, đạp chân dưới nước (không thấy) */
function swimPose(c, dt) {
  c.speed = 0; pose(c, dt);
  const t = c.idle;
  c.hips.position.y = .4 + Math.sin(t * 2.1) * .035;
  c.torso.rotation.x = .12 + Math.sin(t * 1.3) * .04; c.torso.rotation.z = Math.sin(t * 1.7) * .05;
  if (!c.wave && !c.joy) { c.armL.rotation.x = -1.15 + Math.sin(t * 3) * .12; c.armR.rotation.x = -1.15 - Math.sin(t * 3) * .12; c.armL.rotation.z = .35; c.armR.rotation.z = -.35; }
  c.legL.rotation.x = Math.sin(t * 7) * .5; c.legR.rotation.x = -Math.sin(t * 7) * .5;
  if (c.float) c.float.rotation.z = Math.sin(t * 2.1) * .06;
}
/** vòng sóng nước lan ra quanh người đang bơi */
export function ripples(parent, x, z, y = -.3) {
  const list = [];
  for (let i = 0; i < 3; i++) { const r = new THREE.Mesh(new THREE.RingGeometry(.55, .62, 40), basic('#ffffff', { transparent: true, opacity: .6, depthWrite: false })); r.rotation.x = -Math.PI / 2; r.position.set(x, y, z); r.userData.ph = i / 3; parent.add(r); list.push(r); }
  return { list, step(dt) { for (const r of list) { r.userData.ph = (r.userData.ph + dt * .45) % 1; const p = r.userData.ph; r.scale.setScalar(.8 + p * 2.2); r.material.opacity = .55 * (1 - p); } }, at(x2, z2) { for (const r of list) r.position.set(x2, y, z2); } };
}
