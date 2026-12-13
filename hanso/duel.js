/* Hán Sở tranh hùng · Đấu tướng: trận tay đôi 3D thời gian thực giữa hai võ tướng.
   Nhân vật dựng bằng khối hình học, cử động bằng mã (khớp vai, khuỷu, cổ tay, hông, gối). Ba chiêu mỗi người là thành ngữ.
   Điện thoại: kéo nửa trái để chạy, nút phải để đánh/ra chiêu/né. Máy tính: WASD/mũi tên, J, K, L, U, Space. */
import * as THREE from 'three';

const CSS = `
#duel{position:fixed;inset:0;z-index:30;touch-action:none;-webkit-user-select:none;user-select:none}
#duel[hidden]{display:none}
body.duel-on #labels{display:none}
body.duel-on #hud,body.duel-on #dock,body.duel-on #endBtn,body.duel-on #tools,body.duel-on #sheet,body.duel-on #ticker,body.duel-on #aiBar{visibility:hidden}
.dhud{position:absolute;left:0;right:0;top:0;display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:8px;padding:calc(8px + env(safe-area-inset-top,0px)) 10px 0;align-items:start}
.dbar b{display:block;font-size:14px;text-shadow:0 1px 3px #000;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dbar .hp{height:12px;border-radius:6px;background:rgba(0,0,0,.55);overflow:hidden;border:1px solid rgba(255,255,255,.3)}.dbar .hp i{display:block;height:100%;background:linear-gradient(#ff6a50,#c8372d);transition:width .15s}
.dbar .en{height:6px;border-radius:3px;background:rgba(0,0,0,.5);overflow:hidden;margin-top:3px}.dbar .en i{display:block;height:100%;background:linear-gradient(90deg,#d9b45c,#fff0b0)}
.dbar.foe{text-align:right}.dbar.foe .hp i{margin-left:auto}
.dtime{font:800 22px system-ui,sans-serif;color:#ffe9b8;text-shadow:0 2px 4px #000;min-width:44px;text-align:center}
.dban{position:absolute;left:50%;top:22%;transform:translateX(-50%);text-align:center;pointer-events:none;opacity:0;transition:opacity .2s;width:92%}
.dban.on{opacity:1}.dban .z{font:900 44px/1.1 "Noto Serif SC","Songti SC","STSong","SimSun","Noto Sans SC","WenQuanYi Zen Hei",serif;color:#ffe2a0;text-shadow:0 3px 0 #7a1810,0 0 18px rgba(255,120,60,.8)}
.dban .p{font-style:italic;color:#ffd98a;text-shadow:0 1px 3px #000}.dban .v{font-weight:700;text-shadow:0 1px 3px #000}
.dbtns{position:absolute;right:calc(10px + env(safe-area-inset-right,0px));bottom:calc(14px + env(safe-area-inset-bottom,0px));width:206px;height:206px}
.dbtns button{position:absolute;border-radius:50%;background:rgba(40,24,18,.78);border:2px solid rgba(217,180,92,.7);color:#fff3dc;font-weight:700;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.05;touch-action:none;padding:0}
.dbtns button small{font-size:10.5px;font-weight:600;opacity:.92}.dbtns button .z{font:700 17px "Noto Serif SC","Songti SC","SimSun","WenQuanYi Zen Hei",serif;color:#ffe2a0}
.dbtns button.cd{filter:grayscale(.8) brightness(.7)}.dbtns button.rdy{box-shadow:0 0 14px rgba(255,210,120,.9)}
.dbtns .atk{right:0;bottom:0;width:92px;height:92px;background:radial-gradient(circle at 40% 35%,#d0463a,#8a1e16);font-size:16px}
.dbtns .s1{right:98px;bottom:6px;width:62px;height:62px}.dbtns .s2{right:72px;bottom:72px;width:62px;height:62px}.dbtns .ult{right:6px;bottom:100px;width:66px;height:66px}
.dbtns .dodge{right:140px;bottom:98px;width:56px;height:56px;background:rgba(30,50,60,.8);border-color:rgba(140,200,230,.7)}
.dbtns .cdv{position:absolute;inset:0;border-radius:50%;background:conic-gradient(rgba(0,0,0,.6) var(--a,0deg),transparent 0)}
.dstick{position:absolute;width:110px;height:110px;margin:-55px 0 0 -55px;border-radius:50%;border:2px solid rgba(255,240,210,.35);background:rgba(0,0,0,.18);display:none;pointer-events:none}
.dstick i{position:absolute;left:50%;top:50%;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;background:rgba(255,236,200,.45)}
.dhint{position:absolute;left:12px;bottom:calc(16px + env(safe-area-inset-bottom,0px));font-size:12.5px;color:#f0e0c4;text-shadow:0 1px 2px #000;max-width:44%;pointer-events:none}
.dmark{position:absolute;left:0;top:0;font:900 34px system-ui,sans-serif;color:#ff4a30;text-shadow:0 0 10px #ffb090,0 2px 3px #000;display:none;pointer-events:none;margin:-40px 0 0 -8px}
.dnum{position:absolute;left:0;top:0;font:900 22px system-ui,sans-serif;color:#fff;text-shadow:0 2px 3px #000,0 0 6px #000;pointer-events:none;white-space:nowrap}
.dnum.crit{color:#ffd24a;font-size:28px}.dnum.me{color:#ff9a8a}
.dres{position:absolute;inset:0;display:none;flex-direction:column;align-items:center;justify-content:center;gap:12px;background:rgba(10,6,4,.55)}
.dres.on{display:flex}.dres h2{font:900 44px system-ui,sans-serif;margin:0;text-shadow:0 3px 8px #000}.dres .w{color:#ffd27a}.dres .l{color:#ff8a70}
.dres button,.dquit{min-height:46px;padding:10px 22px;border-radius:12px;background:linear-gradient(#c8372d,#9b241b);border:1px solid #e0533f;color:#fff;font-weight:700;font-size:16px}
.dquit{position:absolute;left:10px;top:calc(56px + env(safe-area-inset-top,0px));min-height:36px;padding:6px 12px;font-size:13px;background:rgba(40,24,18,.8);border-color:rgba(217,180,92,.5)}
.dvs{position:absolute;inset:0;display:none;align-items:center;justify-content:center;flex-direction:column;gap:6px;pointer-events:none;text-align:center}
.dvs.on{display:flex}.dvs .t{font:900 40px system-ui,sans-serif;color:#ffe2a0;text-shadow:0 3px 0 #7a1810,0 0 20px rgba(0,0,0,.8)}.dvs .n{font-size:18px;font-weight:700;text-shadow:0 2px 4px #000}
`;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const angDiff = (a, b) => { let d = b - a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return d; };
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function createDuel({ renderer, root, onStart, onEnd, sfx = () => {} }) {
  let scene, camera, built = false, crowd, ground, P = null;
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  root.innerHTML = `<div class="dhud"><div class="dbar me"><b class="nm"></b><div class="hp"><i></i></div><div class="en"><i></i></div></div><div class="dtime">45</div><div class="dbar foe"><b class="nm"></b><div class="hp"><i></i></div><div class="en"><i></i></div></div></div>
    <button class="dquit" type="button">Bỏ đấu</button><div class="dban"><div class="z" lang="zh-CN"></div><div class="p"></div><div class="v"></div></div>
    <div class="dstick"><i></i></div><div class="dhint">Kéo nửa trái màn hình để chạy. Thấy dấu ! trên đầu địch thì bấm Né.</div>
    <div class="dbtns"><button class="atk" data-k="atk" type="button"><span class="z" lang="zh-CN">攻</span><small>Đánh</small></button><button class="s1" data-k="s1" type="button"><span class="cdv"></span><span class="z" lang="zh-CN"></span><small></small></button>
    <button class="s2" data-k="s2" type="button"><span class="cdv"></span><span class="z" lang="zh-CN"></span><small></small></button><button class="ult" data-k="ult" type="button"><span class="cdv"></span><span class="z" lang="zh-CN"></span><small>Tuyệt kỹ</small></button>
    <button class="dodge" data-k="dodge" type="button"><span class="z" lang="zh-CN">闪</span><small>Né</small></button></div>
    <div class="dmark">!</div><div class="dvs"><div class="t">Đấu tướng</div><div class="n"></div></div><div class="dres"><h2></h2><div class="sub"></div><button type="button">Tiếp tục</button></div>`;
  const q = s => root.querySelector(s);

  /* ---------- dựng sân đấu ---------- */
  function build() {
    built = true; scene = new THREE.Scene();
    const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 24, 12), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false,
      vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: `varying vec3 vP; void main(){ float h = normalize(vP).y; vec3 c = mix(vec3(0.95,0.62,0.38), vec3(0.22,0.28,0.48), smoothstep(-0.05, 0.6, h)); c = mix(c, vec3(1.0,0.82,0.55), smoothstep(0.12, 0.0, abs(h - 0.04)) * 0.5); gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` }));
    scene.add(sky); scene.fog = new THREE.Fog(0xc98a62, 45, 160);
    camera = new THREE.PerspectiveCamera(48, 1, .1, 900);
    scene.add(new THREE.HemisphereLight(0xffe2bc, 0x4a3524, 1.4));
    const sun = new THREE.DirectionalLight(0xffd6a0, 2.4); sun.position.set(-30, 40, 20); scene.add(sun);
    /* nền đất */
    const cv = document.createElement('canvas'); cv.width = cv.height = 512; const c = cv.getContext('2d');
    const gr = c.createRadialGradient(256, 256, 30, 256, 256, 256); gr.addColorStop(0, '#9c7a52'); gr.addColorStop(.55, '#8a6a46'); gr.addColorStop(.75, '#6c7a46'); gr.addColorStop(1, '#4e6a3a');
    c.fillStyle = gr; c.fillRect(0, 0, 512, 512);
    for (let k = 0; k < 2600; k++) { c.fillStyle = `rgba(${60 + Math.random() * 60},${45 + Math.random() * 40},${30 + Math.random() * 25},${Math.random() * .25})`; c.fillRect(Math.random() * 512, Math.random() * 512, 2 + Math.random() * 5, 1 + Math.random() * 3); }
    c.strokeStyle = 'rgba(240,220,180,.35)'; c.lineWidth = 4; c.beginPath(); c.arc(256, 256, 196, 0, Math.PI * 2); c.stroke();
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
    ground = new THREE.Mesh(new THREE.CircleGeometry(60, 48), new THREE.MeshLambertMaterial({ map: tx })); ground.rotation.x = -Math.PI / 2; ground.scale.setScalar(1); scene.add(ground);
    tx.center.set(.5, .5); tx.repeat.set(3.4, 3.4); tx.wrapS = tx.wrapT = THREE.ClampToEdgeWrapping;
    /* núi xa */
    for (let k = 0; k < 26; k++) { const a = k / 26 * Math.PI * 2, r = 120 + Math.random() * 40, h = 18 + Math.random() * 30;
      const m = new THREE.Mesh(new THREE.ConeGeometry(14 + Math.random() * 12, h, 6), new THREE.MeshLambertMaterial({ color: new THREE.Color().setHSL(.07, .2, .3 + Math.random() * .08) })); m.position.set(Math.cos(a) * r, h / 2 - 2, Math.sin(a) * r); scene.add(m); }
    /* cọc rào + cờ quanh sân */
    for (let k = 0; k < 28; k++) { const a = k / 28 * Math.PI * 2, x = Math.cos(a) * 13.5, z = Math.sin(a) * 13.5; const m = new THREE.Mesh(new THREE.CylinderGeometry(.08, .1, 1.2, 5), new THREE.MeshLambertMaterial({ color: 0x5a3a22 })); m.position.set(x, .6, z); scene.add(m); }
    /* hai bên quân sĩ cổ vũ */
    const pawn = new THREE.LatheGeometry([[0, 0], [.3, 0], [.3, .08], [.2, .14], [.14, .5], [.2, .58], [.12, .64], [.17, .76], [.16, .86], [.08, .96], [0, .98]].map(([x, y]) => new THREE.Vector2(x, y)), 8);
    crowd = new THREE.InstancedMesh(pawn, new THREE.MeshLambertMaterial({ color: 0xffffff }), 160); crowd.userData.base = [];
    let n = 0; const M = new THREE.Matrix4(), C = new THREE.Color();
    for (let row = 0; row < 2; row++) for (let k = 0; k < 40; k++) for (const side of [0, 1]) {
      const a = (side ? Math.PI : 0) + (k / 40 - .5) * Math.PI * .8 + Math.PI / 2, r = 18 + row * 1.5, x = Math.cos(a) * r, z = Math.sin(a) * r;
      M.makeTranslation(x, 0, z); M.scale(new THREE.Vector3(1.15, 1.3, 1.15)); crowd.setMatrixAt(n, M); crowd.setColorAt(n, C.set(side ? '#888' : '#888')); crowd.userData.base.push({ x, z, side, ph: Math.random() * 6 }); n++;
    }
    crowd.count = n; scene.add(crowd);
    /* hạt và hiệu ứng */
    P = makeFx(scene);
  }
  function makeFx(sc) {
    const N = 500, pos = new Float32Array(N * 3), col = new Float32Array(N * 4), size = new Float32Array(N), parts = [];
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 4)); g.setAttribute('size', new THREE.BufferAttribute(size, 1));
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'attribute float size; attribute vec4 color; varying vec4 vC; void main(){ vC = color; vec4 mv = modelViewMatrix * vec4(position,1.0); gl_PointSize = size * 260.0 / -mv.z; gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'varying vec4 vC; void main(){ float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard; gl_FragColor = vec4(vC.rgb * vC.a * smoothstep(0.5, 0.0, d), 1.0); }' });
    const pts = new THREE.Points(g, m); pts.frustumCulled = false; sc.add(pts);
    const rings = [], trails = [];
    return {
      burst(x, y, z, n, c, sp = 5, life = .5, sz = .25, grav = -6) { for (let k = 0; k < n; k++) { if (parts.length >= N) parts.shift(); const a = Math.random() * 6.28, b = Math.random() * 3.14 - 1.57, v = sp * (.4 + Math.random() * .8);
        parts.push({ x, y, z, vx: Math.cos(a) * Math.cos(b) * v, vy: Math.abs(Math.sin(b)) * v + 1, vz: Math.sin(a) * Math.cos(b) * v, t: 0, life: life * (.6 + Math.random() * .6), sz, c, grav }); } },
      ring(x, z, color, r1 = 5, life = .5) { const mm = new THREE.Mesh(new THREE.RingGeometry(.7, 1, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); mm.position.set(x, .08, z); sc.add(mm); rings.push({ m: mm, t: 0, life, r1 }); },
      trail(color) { const n = 14, geo = new THREE.BufferGeometry(), p = new Float32Array(n * 2 * 3), a = new Float32Array(n * 2); geo.setAttribute('position', new THREE.BufferAttribute(p, 3)); geo.setAttribute('al', new THREE.BufferAttribute(a, 1));
        const idx = []; for (let k = 0; k < n - 1; k++) { const i = k * 2; idx.push(i, i + 1, i + 2, i + 1, i + 3, i + 2); } geo.setIndex(idx);
        const mm = new THREE.Mesh(geo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uC: { value: new THREE.Color(color) } },
          vertexShader: 'attribute float al; varying float vA; void main(){ vA = al; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }', fragmentShader: 'uniform vec3 uC; varying float vA; void main(){ gl_FragColor = vec4(mix(uC, vec3(1.0), 0.45) * vA, 1.0); }' }));
        mm.frustumCulled = false; sc.add(mm); const tr = { mm, n, pts: [], on: false }; trails.push(tr); return tr; },
      update(dt) {
        for (let k = parts.length - 1; k >= 0; k--) { const p = parts[k]; p.t += dt; if (p.t > p.life) { parts.splice(k, 1); continue; } p.vy += p.grav * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < .02) { p.y = .02; p.vy *= -.3; } }
        for (let k = 0; k < N; k++) { const p = parts[k]; if (p) { pos.set([p.x, p.y, p.z], k * 3); const f = 1 - p.t / p.life; col.set([p.c[0], p.c[1], p.c[2], f], k * 4); size[k] = p.sz; } else { size[k] = 0; col[k * 4 + 3] = 0; } }
        g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = g.attributes.size.needsUpdate = true; g.setDrawRange(0, Math.max(1, parts.length));
        for (let k = rings.length - 1; k >= 0; k--) { const r = rings[k]; r.t += dt; const s = 1 + r.t / r.life * r.r1; r.m.scale.set(s, 1, s); r.m.material.opacity = Math.max(0, 1 - r.t / r.life); if (r.t > r.life) { sc.remove(r.m); r.m.geometry.dispose(); rings.splice(k, 1); } }
        for (const tr of trails) {
          const pa = tr.mm.geometry.attributes.position, al = tr.mm.geometry.attributes.al;
          tr.pts.forEach(p => { p.age += dt; }); tr.pts = tr.pts.filter(p => p.age < .22);
          for (let k = 0; k < tr.n; k++) { const p = tr.pts[Math.min(k, tr.pts.length - 1)]; if (!p) { al.setX(k * 2, 0); al.setX(k * 2 + 1, 0); continue; } pa.setXYZ(k * 2, p.a.x, p.a.y, p.a.z); pa.setXYZ(k * 2 + 1, p.b.x, p.b.y, p.b.z); const f = Math.max(0, 1 - p.age / .22) * (k < tr.pts.length ? 1 : 0); al.setX(k * 2, f); al.setX(k * 2 + 1, f * .2); }
          pa.needsUpdate = al.needsUpdate = true;
        }
      },
      clear() { parts.length = 0; rings.splice(0).forEach(r => { sc.remove(r.m); r.m.geometry.dispose(); }); trails.forEach(t => { t.pts = []; }); }
    };
  }

  /* ---------- dựng võ tướng ---------- */
  function fighter(o, side) {
    const col = new THREE.Color(o.col), dark = col.clone().multiplyScalar(.45), gold = new THREE.Color(0xd8b25a);
    const L = c => new THREE.MeshStandardMaterial({ color: c, roughness: .55, metalness: .25 });
    const armor = L(col), armorD = L(dark), metal = L(gold), skin = new THREE.MeshLambertMaterial({ color: 0xe2b48a }), cloth = new THREE.MeshLambertMaterial({ color: dark.clone().lerp(new THREE.Color(0x222222), .3), side: THREE.DoubleSide });
    const mats = [armor, armorD, metal];
    const G = () => new THREE.Group(), mesh = (g, m, x = 0, y = 0, z = 0) => { const k = new THREE.Mesh(g, m); k.position.set(x, y, z); return k; };
    const rootG = G(), body = G(); rootG.add(body);
    const hips = G(); hips.position.y = .95; body.add(hips);
    hips.add(mesh(new THREE.BoxGeometry(.38, .18, .24), armorD));
    hips.add(mesh(new THREE.CylinderGeometry(.22, .34, .36, 8, 1, true), armor, 0, -.16, 0));
    const torso = G(); torso.position.y = .08; hips.add(torso);
    torso.add(mesh(new THREE.BoxGeometry(.44, .52, .27), armor, 0, .26, 0));
    torso.add(mesh(new THREE.BoxGeometry(.46, .08, .29), metal, 0, .03, 0));
    torso.add(mesh(new THREE.BoxGeometry(.3, .22, .02), metal, 0, .32, .145));
    for (const sx of [-1, 1]) torso.add(mesh(new THREE.SphereGeometry(.14, 8, 6), metal, sx * .28, .46, 0));
    const head = G(); head.position.y = .56; torso.add(head);
    head.add(mesh(new THREE.SphereGeometry(.15, 12, 10), skin, 0, .12, 0));
    head.add(mesh(new THREE.CylinderGeometry(.165, .175, .15, 10), armorD, 0, .21, 0));
    head.add(mesh(new THREE.ConeGeometry(.17, .14, 10), metal, 0, .34, 0));
    const plume = mesh(new THREE.ConeGeometry(.06, .4, 6), new THREE.MeshLambertMaterial({ color: 0xd8302a }), 0, .55, -.04); plume.rotation.x = -.4; head.add(plume);
    const arm = sx => { const a = G(); a.position.set(sx * .3, .42, 0); torso.add(a); a.add(mesh(new THREE.BoxGeometry(.12, .34, .12), armor, 0, -.16, 0));
      const f = G(); f.position.y = -.32; a.add(f); f.add(mesh(new THREE.BoxGeometry(.11, .3, .11), armorD, 0, -.14, 0)); const h = G(); h.position.y = -.3; f.add(h); h.add(mesh(new THREE.SphereGeometry(.06, 6, 5), skin)); return { a, f, h }; };
    const R = arm(1), Lf = arm(-1);
    const leg = sx => { const l = G(); l.position.set(sx * .11, 0, 0); hips.add(l); l.add(mesh(new THREE.BoxGeometry(.15, .42, .16), armorD, 0, -.21, 0));
      const s = G(); s.position.y = -.42; l.add(s); s.add(mesh(new THREE.BoxGeometry(.13, .42, .14), armorD, 0, -.21, 0)); s.add(mesh(new THREE.BoxGeometry(.15, .1, .26), new THREE.MeshLambertMaterial({ color: 0x2a1e16 }), 0, -.45, .04)); return { l, s }; };
    const LR = leg(1), LL = leg(-1);
    const capeG = new THREE.PlaneGeometry(.5, .95, 1, 6); capeG.translate(0, -.47, 0); const cape = new THREE.Mesh(capeG, cloth); cape.position.set(0, .48, -.15); torso.add(cape);
    const capeBase = capeG.attributes.position.array.slice();
    /* vũ khí: trục +y */
    const W = G(); R.h.add(W); let reach = 2.0, tipLen = 1.0;
    const pole = (len, r = .028) => mesh(new THREE.CylinderGeometry(r, r, len, 6), new THREE.MeshLambertMaterial({ color: 0x3a2414 }), 0, len / 2 - .45, 0);
    if (o.weapon === 'ji') { W.add(pole(2.3)); const bl = mesh(new THREE.BoxGeometry(.05, .4, .09), metal, 0, 2.0, 0); W.add(bl); const cr = mesh(new THREE.TorusGeometry(.17, .03, 6, 12, Math.PI), metal, .15, 1.72, 0); cr.rotation.z = -Math.PI / 2; W.add(cr);
      W.add(mesh(new THREE.SphereGeometry(.07, 6, 5), new THREE.MeshLambertMaterial({ color: 0xc8302a }), 0, 1.55, 0)); reach = 2.5; tipLen = 2.1; }
    else if (o.weapon === 'spear') { W.add(pole(2.1)); W.add(mesh(new THREE.ConeGeometry(.06, .34, 6), metal, 0, 1.8, 0)); W.add(mesh(new THREE.SphereGeometry(.07, 6, 5), new THREE.MeshLambertMaterial({ color: 0xc8302a }), 0, 1.55, 0)); reach = 2.4; tipLen = 1.9; }
    else { W.add(mesh(new THREE.BoxGeometry(.05, .95, .015), new THREE.MeshStandardMaterial({ color: 0xdfe6ea, metalness: .9, roughness: .25 }), 0, .55, 0)); W.add(mesh(new THREE.BoxGeometry(.2, .04, .07), metal, 0, .06, 0)); W.add(mesh(new THREE.CylinderGeometry(.025, .025, .22, 6), new THREE.MeshLambertMaterial({ color: 0x3a2414 }), 0, -.07, 0)); reach = 1.9; tipLen = 1.0; }
    const shadow = new THREE.Mesh(new THREE.CircleGeometry(.6, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .35, depthWrite: false })); shadow.position.y = .03;
    scene.add(rootG); scene.add(shadow);
    const F = { o, side, root: rootG, body, hips, torso, head, R, L: Lf, LR, LL, W, cape, capeBase, mats, shadow, reach, tipLen, x: 0, z: 0, face: 0, vx: 0, vz: 0, y: 0, vy: 0,
      hp: 1, hpMax: 1, en: 30, st: 'idle', t: 0, hitDone: 0, combo: 0, queued: false, cd: { s1: 0, s2: 0 }, inv: 0, flash: 0, tele: 0, teleAct: null, stun: 0, parry: 0, anim: {}, trail: P.trail(side === 0 ? '#ffd890' : '#ff8a70') };
    return F;
  }
  function disposeF(F) { if (!F) return; scene.remove(F.root); scene.remove(F.shadow); F.root.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }

  /* ---------- tư thế ---------- */
  const POSE = {
    idle: t => ({ aR: -.3, eR: -1.05, w: .15, aL: -.45, eL: -1.15, tx: .06, ty: .3, lR: .28, lL: -.28, sR: .3, sL: .2, by: Math.sin(t * 2.4) * .02 }),
    run: t => { const s = Math.sin(t * 11), c = Math.cos(t * 11); return { aR: -.55, eR: -1.0, w: .95, aL: s * .7, eL: -.6, tx: .28, ty: 0, lR: s * .85, lL: -s * .85, sR: Math.max(0, -c) * 1.1 + .1, sL: Math.max(0, c) * 1.1 + .1, by: Math.abs(c) * .08 }; },
    a1: k => k < .35 ? { aR: -1.35, eR: -.25, w: 1.45, aL: -.4, eL: -.9, tx: .05, ty: 1.1, lR: .3, lL: -.35, sR: .35, sL: .2, by: -.04 } : { aR: -1.45, eR: -.05, w: 1.55, aL: .3, eL: -.4, tx: .2, ty: -1.05, lR: .45, lL: -.5, sR: .2, sL: .5, by: -.08 },
    a2: k => k < .35 ? { aR: -1.4, eR: -.2, w: 1.5, aL: .2, eL: -.6, tx: .1, ty: -1.1, lR: -.3, lL: .35, sR: .2, sL: .35, by: -.04 } : { aR: -1.4, eR: -.1, w: 1.5, aL: -.8, eL: -1.0, tx: .25, ty: 1.0, lR: -.5, lL: .45, sR: .45, sL: .25, by: -.08 },
    a3: k => k < .4 ? { aR: -.55, eR: -1.85, w: 1.55, aL: -1.0, eL: -.8, tx: -.12, ty: .5, lR: .5, lL: -.5, sR: .5, sL: .1, by: -.1 } : { aR: -1.55, eR: 0, w: 1.6, aL: .4, eL: -.3, tx: .35, ty: -.2, lR: .7, lL: -.8, sR: .15, sL: .6, by: -.16 },
    dash: () => ({ aR: -1.55, eR: 0, w: 1.6, aL: .6, eL: -.3, tx: .45, ty: -.25, lR: .9, lL: -.9, sR: .2, sL: .9, by: -.12 }),
    spin: () => ({ aR: -1.5, eR: -.05, w: 1.55, aL: -1.4, eL: -.1, tx: .12, ty: 0, lR: .4, lL: -.4, sR: .4, sL: .4, by: -.06 }),
    slamUp: () => ({ aR: -2.95, eR: -.2, w: -.5, aL: -2.6, eL: -.4, tx: -.25, ty: 0, lR: -.6, lL: .4, sR: 1.2, sL: .8, by: 0 }),
    slamDown: () => ({ aR: -.8, eR: -.1, w: 2.4, aL: -.6, eL: -.5, tx: .55, ty: 0, lR: .9, lL: -.6, sR: .6, sL: 1.0, by: -.25 }),
    palm: k => k < .4 ? { aR: -.3, eR: -1.0, w: .2, aL: -.6, eL: -1.9, tx: -.1, ty: .5, lR: .35, lL: -.35, sR: .35, sL: .2, by: -.06 } : { aR: -.3, eR: -1.0, w: .2, aL: -1.55, eL: 0, tx: .3, ty: -.3, lR: .6, lL: -.7, sR: .2, sL: .6, by: -.12 },
    throw: k => k < .4 ? { aR: -.3, eR: -1.0, w: .2, aL: -2.6, eL: -.6, tx: -.2, ty: .6, lR: .3, lL: -.3, sR: .3, sL: .2, by: 0 } : { aR: -.3, eR: -1.0, w: .2, aL: -.9, eL: -.2, tx: .3, ty: -.4, lR: .5, lL: -.6, sR: .2, sL: .5, by: -.1 },
    raise: () => ({ aR: -2.9, eR: -.3, w: 0, aL: -2.9, eL: -.3, tx: -.15, ty: 0, lR: .2, lL: -.2, sR: .3, sL: .3, by: .04 }),
    parry: () => ({ aR: -1.05, eR: -1.25, w: .1, aL: -1.1, eL: -1.2, tx: .1, ty: .1, lR: .45, lL: -.45, sR: .5, sL: .4, by: -.08 }),
    hit: () => ({ aR: -.2, eR: -.6, w: -.2, aL: .4, eL: -.4, tx: -.4, ty: .3, lR: -.2, lL: .3, sR: .2, sL: .3, by: -.04 }),
    dodge: () => ({ aR: -.6, eR: -1.2, w: .7, aL: -.3, eL: -1.2, tx: .5, ty: 0, lR: 1.1, lL: .3, sR: 1.6, sL: 1.5, by: .1 }),
    down: () => ({ aR: .4, eR: -.2, w: -.6, aL: .5, eL: -.3, tx: -.2, ty: 0, lR: -.2, lL: .3, sR: .3, sL: .2, by: 0 }),
    win: t => ({ aR: -2.95, eR: -.2, w: -.05, aL: -.2, eL: -.4, tx: -.1, ty: 0, lR: .25, lL: -.25, sR: .2, sL: .2, by: Math.sin(t * 4) * .03 })
  };
  function applyPose(F, p, dt, rate = 18) {
    const A = F.anim, k = 1 - Math.exp(-dt * rate), sm = (key, v) => { A[key] = A[key] == null ? v : lerp(A[key], v, k); return A[key]; };
    const aR = sm('aR', p.aR), eR = sm('eR', p.eR), w = sm('w', p.w);
    F.R.a.rotation.set(aR, 0, -.12); F.R.f.rotation.x = eR; F.R.h.rotation.x = w - aR - eR;
    F.L.a.rotation.set(sm('aL', p.aL), 0, .12); F.L.f.rotation.x = sm('eL', p.eL);
    F.torso.rotation.set(sm('tx', p.tx), sm('ty', p.ty), 0); F.head.rotation.y = -A.ty * .6;
    F.LR.l.rotation.x = sm('lR', p.lR); F.LL.l.rotation.x = sm('lL', p.lL); F.LR.s.rotation.x = sm('sR', p.sR); F.LL.s.rotation.x = sm('sL', p.sL);
    F.body.position.y = sm('by', p.by) + F.y;
  }

  /* ---------- vòng đấu ---------- */
  let run = null;
  async function runDuel(opt) {
    if (!built) build();
    onStart?.(); document.body.classList.add('duel-on'); root.hidden = false;
    P.clear();
    const A = fighter(opt.a, 0), B = fighter(opt.b, 1), cy = opt.cy;
    for (const [F, o] of [[A, opt.a], [B, opt.b]]) { F.hpMax = F.hp = Math.round(430 + o.wu * 5 + (o.hp || 0)); F.dmg = 13 + o.wu * .3; F.lv = o.lv || [1, 1, 1]; F.sk = o.skills; }
    A.x = 0; A.z = 5; B.x = 0; B.z = -5; A.face = Math.PI; B.face = 0;
    /* màu quân sĩ hai bên */
    { const C = new THREE.Color(); crowd.userData.base.forEach((b, i) => crowd.setColorAt(i, C.set(b.side ? opt.b.col : opt.a.col))); crowd.instanceColor.needsUpdate = true; }
    /* giao diện */
    q('.dbar.me .nm').textContent = opt.a.name; q('.dbar.foe .nm').textContent = opt.b.name;
    const skBtn = (sel, s) => { const c = cy[s.cy]; q(sel + ' .z').textContent = c.zh.slice(0, 2); q(sel + ' small').textContent = sel === '.ult' ? 'Tuyệt kỹ' : c.vi.split(' ').slice(0, 2).join(' '); };
    skBtn('.s1', opt.a.skills[0]); skBtn('.s2', opt.a.skills[1]); skBtn('.ult', opt.a.skills[2]);
    q('.dres').classList.remove('on'); q('.dquit').hidden = false;
    const vs = q('.dvs'); vs.querySelector('.n').textContent = `${opt.a.name}  ⚔  ${opt.b.name}`; vs.classList.add('on');
    sfx('gong');
    return new Promise(resolve => {
      const R = run = { A, B, opt, cy, time: 45, t: 0, stop: false, hitstop: 0, shake: 0, keys: {}, move: { x: 0, z: 0 }, stickId: null, started: false, ended: false, ai: { t: 0, plan: null }, resolve };
      setTimeout(() => { vs.classList.remove('on'); R.started = true; banner('开战', 'kāi zhàn', 'Giao đấu!'); }, RM ? 200 : 1300);
      let last = performance.now();
      const loop = now => { if (R.stop) return; requestAnimationFrame(loop); let dt = Math.min(.05, (now - last) / 1000); last = now; step(R, dt); draw(R); };
      requestAnimationFrame(loop); resize();
    });
  }
  function finish(R, win, why) {
    if (R.ended) return; R.ended = true; const W2 = win ? R.A : R.B, L2 = win ? R.B : R.A; W2.st = 'win'; W2.t = 0; L2.st = 'down'; L2.t = 0;
    sfx(win ? 'win' : 'lose');
    setTimeout(() => { const d = q('.dres'); d.querySelector('h2').innerHTML = win ? '<span class="w">Thắng!</span>' : '<span class="l">Thua…</span>'; d.querySelector('.sub').textContent = why || ''; d.classList.add('on');
      q('.dquit').hidden = true; d.querySelector('button').onclick = () => end(R, win); d.querySelector('button').focus(); }, RM ? 100 : 1200);
  }
  function end(R, win) {
    R.stop = true; run = null; disposeF(R.A); disposeF(R.B); P.clear(); root.hidden = true; document.body.classList.remove('duel-on'); onEnd?.();
    R.resolve({ win, hpA: R.A.hp / R.A.hpMax, hpB: R.B.hp / R.B.hpMax });
  }
  q('.dquit').onclick = () => { if (run && !run.ended) finish(run, false, 'Bỏ đấu'); };

  /* ---------- điều khiển ---------- */
  const keymap = { KeyW: 'u', ArrowUp: 'u', KeyS: 'd', ArrowDown: 'd', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r' };
  addEventListener('keydown', e => { if (!run) return; const k = keymap[e.code]; if (k) { run.keys[k] = 1; e.preventDefault(); return; }
    const act = { KeyJ: 'atk', KeyK: 's1', KeyL: 's2', KeyU: 'ult', KeyI: 'ult', Space: 'dodge', ShiftLeft: 'dodge' }[e.code]; if (act) { e.preventDefault(); press(act); } });
  addEventListener('keyup', e => { if (!run) return; const k = keymap[e.code]; if (k) run.keys[k] = 0; });
  root.querySelector('.dbtns').addEventListener('pointerdown', e => { const b = e.target.closest('[data-k]'); if (!b) return; e.preventDefault(); e.stopPropagation(); press(b.dataset.k); });
  const stick = q('.dstick'), knob = stick.querySelector('i');
  root.addEventListener('pointerdown', e => { if (!run || e.target.closest('.dbtns,.dres,.dquit')) return; if (e.clientX > innerWidth * .55) { press('atk'); return; }
    run.stickId = e.pointerId; run.stick0 = { x: e.clientX, y: e.clientY }; stick.style.display = 'block'; stick.style.left = e.clientX + 'px'; stick.style.top = e.clientY + 'px'; knob.style.transform = ''; root.setPointerCapture?.(e.pointerId); });
  root.addEventListener('pointermove', e => { if (!run || e.pointerId !== run.stickId) return; let dx = e.clientX - run.stick0.x, dy = e.clientY - run.stick0.y; const L = Math.hypot(dx, dy), m = 46;
    if (L > m) { dx *= m / L; dy *= m / L; } knob.style.transform = `translate(${dx}px,${dy}px)`; run.move = { x: dx / m, z: dy / m }; });
  const stUp = e => { if (!run || e.pointerId !== run.stickId) return; run.stickId = null; run.move = { x: 0, z: 0 }; stick.style.display = 'none'; };
  root.addEventListener('pointerup', stUp); root.addEventListener('pointercancel', stUp);
  function press(k) {
    const R = run; if (!R || !R.started || R.ended) return; const F = R.A;
    if (busyState(F) && !(k === 'atk' && /^a[12]$/.test(F.st)) && !(k === 'dodge' && F.st !== 'dodge' && F.st !== 'hit' && F.st !== 'down' && F.st !== 'slam')) return;
    if (k === 'atk') { if (/^a[12]$/.test(F.st)) { F.queued = true; return; } start(F, 'a1'); }
    else if (k === 'dodge') { if (F.cd.dodge > 0) return; start(F, 'dodge'); }
    else if (k === 's1') { if (F.cd.s1 > 0 || F.en < 20) return flashBtn('.s1'); F.en -= 20; F.cd.s1 = 4; cast(F, 0); }
    else if (k === 's2') { if (F.cd.s2 > 0 || F.en < 30) return flashBtn('.s2'); F.en -= 30; F.cd.s2 = 6.5; cast(F, 1); }
    else if (k === 'ult') { if (F.en < 100) return flashBtn('.ult'); F.en = 0; cast(F, 2); }
  }
  const flashBtn = s => { const b = q(s); b.animate?.([{ transform: 'scale(1)' }, { transform: 'scale(.9)' }, { transform: 'scale(1)' }], { duration: 180 }); };
  const busyState = F => !['idle', 'run'].includes(F.st);
  const KIND_STATE = { dash: 'dash', spin: 'spin', slam: 'slam', wave: 'palm', parry: 'parry', coins: 'throw', rain: 'rain' };
  function cast(F, i) {
    const s = F.sk[i], c = run.cy[s.cy]; F.lvK = 1 + .15 * ((F.lv[i] || 1) - 1);
    start(F, KIND_STATE[s.k]); F.skill = s.k; F.skillI = i;
    if (F === run.A || i === 2) banner(c.zh, c.py, c.vi + ' – ' + c.mean);
    sfx(i === 2 ? 'ult' : 'skill');
  }
  function start(F, st) { F.st = st; F.t = 0; F.hitDone = 0; F.queued = false; if (st === 'dodge') { F.cd.dodge = .55; F.inv = .32; sfx('swing'); } if (st === 'parry') F.parry = 1.1; }
  let banT = 0;
  function banner(z, p, v) { const b = q('.dban'); b.querySelector('.z').textContent = z; b.querySelector('.p').textContent = p; b.querySelector('.v').textContent = v; b.classList.add('on'); clearTimeout(banT); banT = setTimeout(() => b.classList.remove('on'), 1300); }

  /* ---------- mô phỏng ---------- */
  const DUR = { a1: .42, a2: .42, a3: .5, dash: .38, spin: .75, slam: .95, palm: .55, parry: 1.1, throw: .5, rain: .9, hit: .32, dodge: .34, down: 9, win: 9 };
  function step(R, dt) {
    if (!R.started) { applyPose(R.A, POSE.idle(0), dt); applyPose(R.B, POSE.idle(0), dt); face(R.A, R.B, dt, 99); face(R.B, R.A, dt, 99); place(R.A); place(R.B); return; }
    if (R.hitstop > 0) { R.hitstop -= dt; dt *= .08; }
    R.t += dt; if (!R.ended) { R.time -= dt; if (R.time <= 0) { R.time = 0; const a = R.A.hp / R.A.hpMax, b = R.B.hp / R.B.hpMax; finish(R, a >= b, 'Hết giờ: ' + (a >= b ? 'ta còn nhiều sinh lực hơn' : 'địch còn nhiều sinh lực hơn')); } }
    for (const F of [R.A, R.B]) {
      const E = F === R.A ? R.B : R.A; F.t += dt; F.cd.s1 = Math.max(0, F.cd.s1 - dt); F.cd.s2 = Math.max(0, F.cd.s2 - dt); F.cd.dodge = Math.max(0, (F.cd.dodge || 0) - dt); F.inv = Math.max(0, F.inv - dt); F.flash = Math.max(0, F.flash - dt);
      if (!R.ended) F.en = Math.min(100, F.en + dt * 4);
      if (F.tele > 0) { F.tele -= dt; if (F.tele <= 0) { const a = F.teleAct; F.teleAct = null; if (a && !R.ended && ['idle', 'run'].includes(F.st)) a(); } }
      const st = F.st, d = DUR[st] || 0, k = d ? F.t / d : 0;
      let pose;
      if (st === 'idle' || st === 'run') {
        let mx = 0, mz = 0;
        if (F === R.A && !R.ended && !R.autoA) { const kx = (R.keys.r ? 1 : 0) - (R.keys.l ? 1 : 0), kz = (R.keys.d ? 1 : 0) - (R.keys.u ? 1 : 0); let ix = R.move.x + kx, iz = R.move.z + kz; const L0 = Math.hypot(ix, iz); if (L0 > 1) { ix /= L0; iz /= L0; }
          const cf = camFwd(), rx = -cf.z, rz = cf.x; mx = rx * ix - cf.x * iz; mz = rz * ix - cf.z * iz; }   /* đổi hướng theo máy quay */
        else if ((F === R.B || R.autoA) && !R.ended) { const m = aiMove(R, F, E, dt); mx = m.x; mz = m.z; }
        const sp = 5.2, L = Math.hypot(mx, mz);
        if (L > .12) { F.st = 'run'; F.x += mx * sp * dt; F.z += mz * sp * dt; const want = Math.atan2(mx, mz); F.face += angDiff(F.face, want) * Math.min(1, dt * 12); } else { F.st = 'idle'; face(F, E, dt, 6); }
        pose = F.st === 'run' ? POSE.run(R.t + F.side) : POSE.idle(R.t + F.side * 2);
      } else {
        face(F, E, dt, st === 'dodge' || st === 'hit' || st === 'down' || st === 'win' ? 0 : 14);
        const fx = Math.sin(F.face), fz = Math.cos(F.face);
        if (st === 'a1' || st === 'a2' || st === 'a3') {
          pose = POSE[st](k); if (k > .3 && k < .55) { F.x += fx * dt * 3.2; F.z += fz * dt * 3.2; }
          if (k > .38 && !F.hitDone) { F.hitDone = 1; sfx('swing'); if (inReach(F, E, F.reach, 1.25)) hit(R, F, E, st === 'a3' ? 1.5 : st === 'a2' ? 1.1 : 1, st === 'a3' ? 3 : 1); }
          if (k >= 1) { if (F.queued && st !== 'a3') start(F, st === 'a1' ? 'a2' : 'a3'); else start(F, 'idle'); }
        } else if (st === 'dash') {
          pose = POSE.dash(); if (k < .85) { F.x += fx * dt * 17; F.z += fz * dt * 17; F.inv = Math.max(F.inv, .05); }
          if (!F.hitDone && dist(F, E) < 1.5) { F.hitDone = 1; hit(R, F, E, 2.3 * F.lvK, 4); F.t = Math.max(F.t, d * .85); }
          if (k >= 1) start(F, 'idle');
        } else if (st === 'spin') {
          pose = POSE.spin(); F.face += dt * 17; F.x += fx * dt * 1.5; F.z += fz * dt * 1.5;
          if ((F.hitDone === 0 && k > .3) || (F.hitDone === 1 && k > .7)) { F.hitDone++; sfx('swing'); if (dist(F, E) < F.reach + .4) hit(R, F, E, 1.45 * F.lvK, 2.5); }
          if (k >= 1) start(F, 'idle');
        } else if (st === 'slam') {
          if (k < .45) { pose = POSE.slamUp(); F.y = Math.sin(k / .45 * Math.PI / 2) * 2.6; const tx = E.x - F.x, tz = E.z - F.z, L = Math.hypot(tx, tz); if (L > 1.6) { F.x += tx / L * dt * 7; F.z += tz / L * dt * 7; } }
          else { pose = POSE.slamDown(); F.y = Math.max(0, 2.6 * (1 - (k - .45) / .12)); if (!F.hitDone && k > .57) { F.hitDone = 1; F.y = 0; R.shake = .6; sfx('drum'); P.ring(F.x + fx * 1.2, F.z + fz * 1.2, 0xffc070, 6, .6); P.burst(F.x + fx * 1.2, .2, F.z + fz * 1.2, 46, [1, .75, .35], 8, .7, .35); if (dist(F, E) < 3.6) hit(R, F, E, 4.6 * F.lvK, 6); } }
          if (k >= 1) { F.y = 0; start(F, 'idle'); }
        } else if (st === 'palm') {
          pose = POSE.palm(k);
          if (!F.hitDone && k > .4) { F.hitDone = 1; shot(R, F, E, { kind: 'wave', dmg: (F.skill === 'wave' && F.skillI === 2 ? 3.4 : 2) * F.lvK, sp: 13, r: 1.1, col: [.6, .9, 1] }); }
          if (k >= 1) start(F, 'idle');
        } else if (st === 'throw') {
          pose = POSE.throw(k);
          if (!F.hitDone && k > .4) { F.hitDone = 1; for (let i = -2; i <= 2; i++) shot(R, F, E, { kind: 'coin', dmg: .75 * F.lvK, sp: 15, r: .7, col: [1, .85, .3], spread: i * .16 }); sfx('coin'); }
          if (k >= 1) start(F, 'idle');
        } else if (st === 'rain') {
          pose = POSE.raise(); if (F.hitDone < 9 && k > .12 + F.hitDone * .08) { F.hitDone++; const ex = E.x + (Math.random() - .5) * 2, ez = E.z + (Math.random() - .5) * 2; P.burst(ex, 3.5, ez, 8, [1, .85, .3], 3, .5, .3, -20); if (Math.hypot(ex - E.x, ez - E.z) < 1.4) hit(R, F, E, .62 * F.lvK, .5); }
          if (k >= 1) start(F, 'idle');
        } else if (st === 'parry') { pose = POSE.parry(); F.parry = Math.max(0, 1.1 - F.t); if (k >= 1) { F.parry = 0; start(F, 'idle'); } }
        else if (st === 'hit') { pose = POSE.hit(); F.x += F.vx * dt; F.z += F.vz * dt; F.vx *= .86; F.vz *= .86; if (k >= 1) start(F, 'idle'); }
        else if (st === 'dodge') { pose = POSE.dodge(); const dx = F.dodgeV || { x: -fx, z: -fz }; F.x += dx.x * dt * 13 * (1 - k); F.z += dx.z * dt * 13 * (1 - k); F.y = Math.sin(Math.min(1, k) * Math.PI) * .45; if (k >= 1) { F.y = 0; start(F, 'idle'); } }
        else if (st === 'down') { pose = POSE.down(); F.body.rotation.x = -Math.min(1, F.t * 2.2) * 1.45; F.body.position.z = -Math.min(1, F.t * 2.2) * .5; }
        else if (st === 'win') pose = POSE.win(R.t);
        else pose = POSE.idle(R.t);
      }
      if (st !== 'down') { F.body.rotation.x = 0; F.body.position.z = 0; }
      if (F.st === 'dodge' && F.t < dt * 1.5) { const m = F === R.A ? (Math.hypot(R.move.x, R.move.z) > .2 ? camRel(R.move) : null) : null; const fx2 = Math.sin(F.face), fz2 = Math.cos(F.face); F.dodgeV = m || { x: -fx2 * .7 + fz2 * .7 * (Math.random() < .5 ? 1 : -1), z: -fz2 * .7 - fx2 * .7 * (Math.random() < .5 ? 1 : -1) }; const L = Math.hypot(F.dodgeV.x, F.dodgeV.z) || 1; F.dodgeV.x /= L; F.dodgeV.z /= L; }
      applyPose(F, pose, dt, F.st === 'run' || F.st === 'idle' ? 14 : 26);
      /* áo choàng bay */
      const ca = F.cape.geometry.attributes.position, base = F.capeBase, sp = Math.hypot(F.vx, F.vz) + (F.st === 'run' ? 1 : 0);
      for (let i = 0; i < ca.count; i++) { const y = base[i * 3 + 1]; ca.setZ(i, base[i * 3 + 2] - (-y) * (.25 + .35 * Math.min(1, sp)) + Math.sin(R.t * 6 + y * 5 + F.side) * .04 * (-y)); } ca.needsUpdate = true;
      F.mats.forEach(m => m.emissive && m.emissive.setRGB(F.flash > 0 ? 1 : F.tele > 0 ? .55 : 0, F.flash > 0 ? 1 : 0, F.flash > 0 ? 1 : 0));
    }
    /* đẩy tách, giữ trong sân */
    const A = R.A, B = R.B, dx = B.x - A.x, dz = B.z - A.z, L = Math.hypot(dx, dz) || .001; if (L < .9 && A.st !== 'dash' && B.st !== 'dash') { const p = (.9 - L) / 2; A.x -= dx / L * p; A.z -= dz / L * p; B.x += dx / L * p; B.z += dz / L * p; }
    for (const F of [A, B]) { const r = Math.hypot(F.x, F.z); if (r > 12.5) { F.x *= 12.5 / r; F.z *= 12.5 / r; } place(F); trailUpd(F); }
    shotsUpd(R, dt);
    if (!R.ended) { aiThink(R, dt, R.B, R.A, R.opt.b, 'ai'); if (R.autoA) aiThink(R, dt, R.A, R.B, R.opt.a, 'ai2'); }
    P.update(dt); R.shake = Math.max(0, R.shake - dt * 2.2);
    /* hiệu ứng đám đông */
    const M = new THREE.Matrix4(); crowd.userData.base.forEach((b, i) => { M.makeTranslation(b.x, Math.abs(Math.sin(R.t * 5 + b.ph)) * .18, b.z); M.scale(new THREE.Vector3(1.15, 1.3, 1.15)); crowd.setMatrixAt(i, M); }); crowd.instanceMatrix.needsUpdate = true;
    hudUpd(R);
  }
  function camFwd() { const v = new THREE.Vector3(); camera.getWorldDirection(v); v.y = 0; v.normalize(); return v; }
  function camRel(m) { const f = camFwd(), r = new THREE.Vector3(-f.z, 0, f.x); const x = r.x * m.x - f.x * m.z, z = r.z * m.x - f.z * m.z; const L = Math.hypot(x, z) || 1; return { x: x / L, z: z / L }; }
  const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  function face(F, E, dt, rate) { if (!rate) return; const want = Math.atan2(E.x - F.x, E.z - F.z); F.face += angDiff(F.face, want) * Math.min(1, dt * rate); }
  function inReach(F, E, r, ang) { const dx = E.x - F.x, dz = E.z - F.z, L = Math.hypot(dx, dz); if (L > r) return false; return Math.abs(angDiff(F.face, Math.atan2(dx, dz))) < ang; }
  function place(F) { F.root.position.set(F.x, 0, F.z); F.root.rotation.y = F.face; F.shadow.position.set(F.x, .03, F.z); const s = 1 - Math.min(.5, F.y * .15); F.shadow.scale.set(s, 1, s); }
  const TV = new THREE.Vector3(), TV2 = new THREE.Vector3();
  function trailUpd(F) {
    const on = ['a1', 'a2', 'a3', 'dash', 'spin', 'slam'].includes(F.st); F.W.updateWorldMatrix(true, false);
    if (on) { TV.set(0, F.tipLen, 0).applyMatrix4(F.W.matrixWorld); TV2.set(0, F.tipLen * .45, 0).applyMatrix4(F.W.matrixWorld); F.trail.pts.unshift({ a: TV.clone(), b: TV2.clone(), age: 0 }); if (F.trail.pts.length > F.trail.n) F.trail.pts.length = F.trail.n; }
  }
  function hit(R, F, E, mult, kb) {
    if (E.inv > 0 || E.st === 'down') { if (E.inv > 0 && E === R.A) number(E, 'Né!', ''); return; }
    if (E.parry > 0) { E.parry = 0; number(E, 'Đỡ!', ''); sfx('clash'); P.burst(E.x, 1.3, E.z, 22, [.7, .9, 1], 6, .4, .2); F.st = 'hit'; F.t = 0; F.vx = -Math.sin(F.face) * 5; F.vz = -Math.cos(F.face) * 5; hit(R, E, F, 2.2 * (E.lvK || 1), 3); return; }
    const crit = Math.random() < .12, fam = F.o.fam === 'vo' ? 1.08 : 1, dmg = Math.round(F.dmg * mult * fam * (crit ? 1.6 : 1) * (.9 + Math.random() * .2) * (F === R.B ? .9 : 1));
    E.hp = Math.max(0, E.hp - dmg); E.flash = .12; F.en = Math.min(100, F.en + 9); E.en = Math.min(100, E.en + 4);
    number(E, (crit ? 'Bạo kích ' : '') + dmg, crit ? 'crit' : E === R.A ? 'me' : '');
    sfx('hit'); R.hitstop = .06; R.shake = Math.max(R.shake, crit ? .35 : .18);
    P.burst(E.x, 1.2, E.z, crit ? 30 : 16, crit ? [1, .8, .3] : [1, .55, .3], 6, .45, .22);
    if (!['slam', 'dash', 'spin', 'rain'].includes(E.st) || kb >= 3) { E.st = 'hit'; E.t = 0; const a = Math.atan2(E.x - F.x, E.z - F.z); E.vx = Math.sin(a) * kb * 2.2; E.vz = Math.cos(a) * kb * 2.2; E.y = 0; E.tele = 0; E.teleAct = null; }
    if (E.hp <= 0) finish(R, E === R.B, E === R.B ? `${R.opt.b.name} không chống đỡ nổi.` : `${R.opt.a.name} kiệt sức.`);
  }
  const shots = [];
  function shot(R, F, E, o) {
    const a = Math.atan2(E.x - F.x, E.z - F.z) + (o.spread || 0), m = new THREE.Mesh(o.kind === 'coin' ? new THREE.CylinderGeometry(.14, .14, .04, 10) : new THREE.SphereGeometry(.42, 12, 10),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(o.col[0], o.col[1], o.col[2]), transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false }));
    m.position.set(F.x + Math.sin(a) * .8, 1.25, F.z + Math.cos(a) * .8); scene.add(m); shots.push({ m, vx: Math.sin(a) * o.sp, vz: Math.cos(a) * o.sp, F, E, o, t: 0 });
  }
  function shotsUpd(R, dt) {
    for (let k = shots.length - 1; k >= 0; k--) { const s = shots[k]; s.t += dt; s.m.position.x += s.vx * dt; s.m.position.z += s.vz * dt; s.m.rotation.x += dt * 12;
      if (Math.random() < .7) P.burst(s.m.position.x, s.m.position.y, s.m.position.z, 1, s.o.col, .5, .3, s.o.kind === 'coin' ? .15 : .35, 0);
      const hitN = Math.hypot(s.m.position.x - s.E.x, s.m.position.z - s.E.z) < s.o.r;
      if (hitN || s.t > 1.4) { if (hitN) hit(R, s.F, s.E, s.o.dmg, s.o.kind === 'coin' ? .5 : 3); scene.remove(s.m); s.m.geometry.dispose(); shots.splice(k, 1); } }
  }

  /* ---------- AI ---------- */
  function aiMove(R, F, E) {
    const d = dist(F, E), want = F.aiRange || 1.8;
    if (d > want + .3) { const x = (E.x - F.x) / d, z = (E.z - F.z) / d, s = Math.sin(R.t * 1.3) * .35; return { x: x - z * s, z: z + x * s }; }
    if (F.backoff > 0) return { x: -(E.x - F.x) / d * .8, z: -(E.z - F.z) / d * .8 };
    return { x: 0, z: 0 };
  }
  function aiThink(R, dt, F, E, o, key) {
    const skill = clamp((o.wu - 40) / 60, 0, 1.1); F.backoff = Math.max(0, (F.backoff || 0) - dt);
    R[key] = R[key] || { t: 0 }; R[key].t -= dt; if (R[key].t > 0) return; R[key].t = .3 - skill * .12;
    if (F.st !== 'idle' && F.st !== 'run') return; if (F.tele > 0) return;
    const d = dist(F, E);
    /* né khi bị đánh */
    if (['a1', 'a2', 'a3', 'dash', 'slam'].includes(E.st) && d < 3 && Math.random() < .2 + skill * .3 && F.cd.dodge <= 0) { start(F, 'dodge'); return; }
    const tele = (dur, act) => { F.tele = dur; F.teleAct = act; };
    const tdur = .55 - skill * .2;
    if (F.en >= 100 && d < 7) { tele(tdur + .2, () => { F.en = 0; cast(F, 2); }); return; }
    if (F.cd.s2 <= 0 && F.en >= 30 && d < 3 && Math.random() < .35) { tele(tdur + .05, () => { F.en -= 30; F.cd.s2 = 7; cast(F, 1); }); return; }
    if (F.cd.s1 <= 0 && F.en >= 20 && d > 3 && d < 9 && Math.random() < .45) { tele(tdur, () => { F.en -= 20; F.cd.s1 = 4.5; cast(F, 0); }); return; }
    if (d < F.reach * .95 && Math.random() < .45 + skill * .3) { tele(tdur * .6, () => { start(F, 'a1'); F.queued = Math.random() < .4 + skill * .4; F.aiCombo = 1; }); F.backoff = 0; return; }
    if (d < 1.3 && Math.random() < .3) F.backoff = .6;
    F.aiRange = 1.7 + Math.random() * 1.6;
  }

  /* ---------- vẽ ---------- */
  const PV = new THREE.Vector3();
  function scr(x, y, z) { PV.set(x, y, z).project(camera); return { x: (PV.x + 1) / 2 * innerWidth, y: (1 - PV.y) / 2 * innerHeight, ok: PV.z < 1 }; }
  function number(F, txt, cls) { const el = document.createElement('div'); el.className = 'dnum ' + (cls || ''); el.textContent = txt; root.appendChild(el); const s0 = { x: F.x, z: F.z, t: 0 }; nums.push({ el, s0 }); }
  const nums = [];
  function draw(R) {
    const A = R.A, B = R.B, mx = (A.x + B.x) / 2, mz = (A.z + B.z) / 2, sep = dist(A, B);
    /* máy quay sau lưng người chơi, nhìn về phía địch */
    const ang = Math.atan2(A.x - B.x, A.z - B.z), por = innerHeight > innerWidth, dd = (por ? 10.5 : 8.5) + sep * .55;
    const sh = R.shake * (Math.random() - .5) * .6;
    const cx = mx + Math.sin(ang) * dd * .8 + Math.cos(ang) * 3, cz = mz + Math.cos(ang) * dd * .8 - Math.sin(ang) * 3;
    camera.position.lerp(new THREE.Vector3(cx + sh, (por ? 6.4 : 5.2) + sep * .22 + sh, cz), R.started ? .1 : 1);
    camera.lookAt(mx, por ? .6 : .9, mz);
    renderer.render(scene, camera);
    /* dấu ! báo trước */
    const mk = q('.dmark'); if (B.tele > 0 && !R.ended) { const s = scr(B.x, 2.6 + B.y, B.z); mk.style.display = 'block'; mk.style.transform = `translate(${s.x | 0}px,${s.y | 0}px) scale(${1 + Math.sin(R.t * 30) * .12})`; } else mk.style.display = 'none';
    for (let k = nums.length - 1; k >= 0; k--) { const n = nums[k]; n.s0.t += 1 / 60; const s = scr(n.s0.x, 2.3 + n.s0.t * 1.6, n.s0.z); n.el.style.transform = `translate(${(s.x | 0) - 20}px,${s.y | 0}px)`; n.el.style.opacity = String(Math.max(0, 1 - Math.max(0, n.s0.t - .5) * 2)); if (n.s0.t > 1) { n.el.remove(); nums.splice(k, 1); } }
  }
  function hudUpd(R) {
    const A = R.A, B = R.B;
    q('.dbar.me .hp i').style.width = (A.hp / A.hpMax * 100) + '%'; q('.dbar.foe .hp i').style.width = (B.hp / B.hpMax * 100) + '%';
    q('.dbar.me .en i').style.width = A.en + '%'; q('.dbar.foe .en i').style.width = B.en + '%';
    q('.dtime').textContent = Math.ceil(R.time);
    const cd = (sel, c, max, need) => { const b = q(sel); b.querySelector('.cdv').style.setProperty('--a', (c > 0 ? c / max * 360 : 0) + 'deg'); b.classList.toggle('cd', c > 0 || A.en < need); b.classList.toggle('rdy', c <= 0 && A.en >= need); };
    cd('.s1', A.cd.s1, 4, 20); cd('.s2', A.cd.s2, 6.5, 30); cd('.ult', 0, 1, 100);
  }
  function resize() { if (!camera) return; const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  addEventListener('resize', () => { if (run) resize(); });

  return { run: runDuel, get active() { return !!run; }, _run: () => run, _press: press };
}
