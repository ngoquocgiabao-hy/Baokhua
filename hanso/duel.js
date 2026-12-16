/* Hán Sở tranh hùng · Đấu tướng: trận tay đôi 3D thời gian thực giữa hai võ tướng.
   Nhân vật dựng bằng khối hình học, cử động bằng mã (khớp vai, khuỷu, cổ tay, hông, gối). Ba chiêu mỗi người là thành ngữ.
   Điện thoại: kéo nửa trái để chạy, nút phải để đánh/ra chiêu/né. Máy tính: WASD/mũi tên, J, K, L, U, Space. */
import * as THREE from 'three';

const CSS = `
#duel{position:fixed;inset:0;z-index:30;touch-action:none;-webkit-user-select:none;user-select:none}
#duel[hidden]{display:none}
body.duel-on #labels{display:none}
body.duel-on #hud,body.duel-on #dock,body.duel-on #endBtn,body.duel-on #tools,body.duel-on #sheet,body.duel-on #ticker,body.duel-on #aiBar,body.duel-on #ribbon,body.duel-on #toast{visibility:hidden}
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
.dcut{position:absolute;left:-10%;right:-10%;top:30%;height:30%;display:none;align-items:center;justify-content:center;gap:18px;pointer-events:none;transform:skewY(-8deg);background:linear-gradient(90deg,transparent,var(--c,#8a1410) 18%,var(--c,#8a1410) 82%,transparent);box-shadow:0 0 40px rgba(0,0,0,.6);overflow:hidden}
.dcut.on{display:flex;animation:dcut 1.1s ease-out forwards}
.dcut .cz{font:900 clamp(44px,13vw,96px)/1 "Noto Serif SC","Songti SC","STSong","SimSun","Noto Sans SC","WenQuanYi Zen Hei",serif;color:#fff2cc;text-shadow:0 4px 0 #2a0a06,0 0 24px rgba(255,200,120,.9);letter-spacing:.06em;transform:skewY(8deg)}
.dcut .cs{transform:skewY(8deg);text-align:left;color:#ffe9b8;text-shadow:0 2px 4px #000}.dcut .cs b{display:block;font-size:20px}.dcut .cs i{font-size:14px}
.dcut::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(90deg,rgba(255,255,255,.08) 0 2px,transparent 2px 22px);animation:dlines .3s linear infinite}
@keyframes dcut{0%{transform:skewY(-8deg) translateX(-60%);opacity:0}14%{transform:skewY(-8deg) translateX(0);opacity:1}80%{transform:skewY(-8deg) translateX(3%);opacity:1}100%{transform:skewY(-8deg) translateX(60%);opacity:0}}
@keyframes dlines{to{background-position:22px 0}}
.dflash{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none;transition:opacity .25s}
.dko{position:absolute;left:50%;top:24%;transform:translate(-50%,-50%) scale(.6);font:900 110px/1 "Noto Serif SC","Songti SC","STSong","SimSun","Noto Sans SC",serif;color:#ffd27a;text-shadow:0 6px 0 #6a1008,0 0 40px rgba(255,160,60,.9);opacity:0;pointer-events:none;transition:all .35s cubic-bezier(.2,1.6,.4,1)}
.dko.on{opacity:1;transform:translate(-50%,-50%) scale(1)}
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
    <div class="dmark">!</div><div class="dcut"><div class="cz" lang="zh-CN"></div><div class="cs"><b></b><i></i></div></div><div class="dflash"></div><div class="dko" lang="zh-CN">胜</div><div class="dvs"><div class="t">Đấu tướng</div><div class="n"></div></div><div class="dres"><h2></h2><div class="sub"></div><button type="button">Tiếp tục</button></div>`;
  const q = s => root.querySelector(s);

  /* ---------- kết cấu vẽ bằng canvas (không tải ảnh ngoài) ---------- */
  const TEX = {};
  function canvasTex(w, h, draw, srgb = true, rep = 1) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = 4; return t; }
  function makeTex() {
    /* giáp vảy cá (lamellar): xám sáng để nhân với màu phe */
    TEX.lam = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#c8c8c8'; c.fillRect(0, 0, w, h);
      for (let r = 0; r < 16; r++) for (let k = 0; k < 9; k++) { const x = k * 32 + (r % 2) * 16 - 8, y = r * 16;
        const g = c.createLinearGradient(x, y, x, y + 18); g.addColorStop(0, '#f4f4f4'); g.addColorStop(.6, '#cfcfcf'); g.addColorStop(1, '#7a7a7a');
        c.fillStyle = g; c.beginPath(); c.roundRect ? c.roundRect(x + 1, y, 30, 19, [2, 2, 8, 8]) : c.rect(x + 1, y, 30, 19); c.fill();
        c.strokeStyle = 'rgba(40,30,20,.55)'; c.lineWidth = 1.2; c.stroke(); c.fillStyle = '#8a7a5a'; c.beginPath(); c.arc(x + 16, y + 5, 1.6, 0, 6.3); c.fill(); } }, true, 2);
    /* vải: sợi dệt + viền thêu */
    TEX.cloth = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#dcdcdc'; c.fillRect(0, 0, w, h);
      for (let k = 0; k < 2200; k++) { c.fillStyle = `rgba(${Math.random() < .5 ? 255 : 120},${Math.random() < .5 ? 255 : 120},${Math.random() < .5 ? 255 : 120},.06)`; c.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 1); }
      c.strokeStyle = 'rgba(255,255,255,.1)'; for (let y = 0; y < h; y += 3) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } }, true, 2);
    /* đá lát lôi đài */
    TEX.tile = canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#5e564a'; c.fillRect(0, 0, w, h);
      for (let r = 0; r < 8; r++) for (let k = 0; k < 8; k++) { const x = k * 64 + (r % 2) * 32, y = r * 64, v = 104 + Math.random() * 26;
        c.fillStyle = `rgb(${v + 22},${v + 12},${v - 6})`; c.fillRect(x + 2, y + 2, 60, 60);
        for (let s = 0; s < 40; s++) { c.fillStyle = `rgba(${Math.random() < .5 ? 40 : 230},${Math.random() < .5 ? 30 : 220},${Math.random() < .5 ? 20 : 200},.08)`; c.fillRect(x + 2 + Math.random() * 58, y + 2 + Math.random() * 58, 2 + Math.random() * 6, 1 + Math.random() * 3); }
        if (Math.random() < .25) { c.strokeStyle = 'rgba(30,24,18,.5)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x + Math.random() * 60, y + 4); c.lineTo(x + Math.random() * 60, y + 60); c.stroke(); } } }, true, 6);
    /* đất cỏ ngoài sân */
    TEX.grass = canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#5a5a32'; c.fillRect(0, 0, w, h);
      for (let k = 0; k < 9000; k++) { const g = 70 + Math.random() * 60; c.fillStyle = `rgba(${g + 10},${g + 20},${g * .5},.35)`; c.fillRect(Math.random() * w, Math.random() * h, 1, 2 + Math.random() * 4); }
      for (let k = 0; k < 60; k++) { c.fillStyle = 'rgba(120,96,64,.25)'; c.beginPath(); c.ellipse(Math.random() * w, Math.random() * h, 10 + Math.random() * 30, 5 + Math.random() * 14, Math.random() * 3, 0, 6.3); c.fill(); } }, true, 14);
  }
  /* một lớp núi thủy mặc: vẽ dải núi lên canvas trong suốt */
  function mountainTex(seed, rough, top, bot) {
    return canvasTex(1024, 256, (c, w, h) => {
      let r = seed; const rn = () => { r = (r * 16807) % 2147483647; return r / 2147483647; };
      const pts = []; let y = .45; for (let x = 0; x <= 64; x++) { y += (rn() - .5) * rough; y = Math.max(.12, Math.min(.8, y)); if (x % 9 === 0) y -= rn() * rough * 1.5; pts.push(y); }
      pts[64] = pts[0];
      const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, top); g.addColorStop(1, bot);
      c.fillStyle = g; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= 64; x++) c.lineTo(x / 64 * w, pts[x] * h); c.lineTo(w, h); c.closePath(); c.fill();
      c.globalCompositeOperation = 'destination-out'; const f = c.createLinearGradient(0, h * .7, 0, h); f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(1, 'rgba(0,0,0,.85)'); c.fillStyle = f; c.fillRect(0, 0, w, h);
    });
  }
  function textTex(ch, col) { return canvasTex(128, 256, (c, w, h) => { c.fillStyle = col; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(0, 0, 10, h); c.fillStyle = '#f6e7c4'; c.fillRect(8, 6, w - 16, 3); c.fillRect(8, h - 9, w - 16, 3);
    c.font = 'bold 86px "Noto Serif SC","Songti SC","STSong","SimSun","Noto Sans SC","WenQuanYi Zen Hei",serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff4dc'; c.fillText(ch, w / 2 + 3, h / 2); }, true, 1); }

  /* ---------- dựng sân đấu: lôi đài đá, cờ phướn, trống trận, lò lửa, lều trại, núi thủy mặc ---------- */
  const lowP = (navigator.hardwareConcurrency || 4) <= 4 || /Android|iPhone|iPad/i.test(navigator.userAgent);
  let flagsA = [], flagsB = [], fires = [], amb = null, sunL = null, lightsF = [];
  function build() {
    built = true; scene = new THREE.Scene(); makeTex();
    const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { uS: { value: new THREE.Vector3(-.55, .16, -.82).normalize() } },
      vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: `uniform vec3 uS; varying vec3 vP; void main(){ vec3 d = normalize(vP); float h = d.y;
        vec3 c = mix(vec3(0.98,0.66,0.40), vec3(0.20,0.24,0.44), smoothstep(-0.02, 0.62, h)); c = mix(c, vec3(1.0,0.84,0.58), smoothstep(0.14, 0.0, abs(h - 0.04)) * 0.55);
        float s = max(dot(d, uS), 0.0); c += vec3(1.0,0.7,0.4) * pow(s, 24.0) * 0.8 + vec3(1.0,0.95,0.8) * smoothstep(0.9985, 0.9995, s);
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` }));
    scene.add(sky); scene.fog = new THREE.Fog(0xd09468, 60, 240);
    camera = new THREE.PerspectiveCamera(46, 1, .1, 900);
    scene.add(new THREE.HemisphereLight(0xffe2bc, 0x3a2a1c, 1.25));
    sunL = new THREE.DirectionalLight(0xffcf98, 2.6); sunL.position.set(-26, 30, -38); sunL.castShadow = true;
    const sc = sunL.shadow.camera; sc.left = sc.bottom = -17; sc.right = sc.top = 17; sc.near = 10; sc.far = 110; sunL.shadow.mapSize.set(lowP ? 512 : 1024, lowP ? 512 : 1024); sunL.shadow.bias = -.0015; sunL.shadow.normalBias = .04;
    scene.add(sunL); scene.add(sunL.target);
    const rimL = new THREE.DirectionalLight(0x8fb4ff, .7); rimL.position.set(20, 14, 30); scene.add(rimL);
    /* đất ngoài + lôi đài bát giác */
    ground = new THREE.Mesh(new THREE.CircleGeometry(200, 48), new THREE.MeshLambertMaterial({ map: TEX.grass })); ground.rotation.x = -Math.PI / 2; ground.position.y = -.55; ground.receiveShadow = true; scene.add(ground);
    const plat = new THREE.Mesh(new THREE.CylinderGeometry(13.6, 14.2, .55, 8), [new THREE.MeshStandardMaterial({ color: 0x7a2a1e, roughness: .6 }), new THREE.MeshStandardMaterial({ map: TEX.tile, roughness: .85 }), new THREE.MeshStandardMaterial({ color: 0x3a2a1c })]);
    plat.rotation.y = Math.PI / 8; plat.position.y = -.275; plat.receiveShadow = true; scene.add(plat);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(13.9, .12, 6, 8), new THREE.MeshStandardMaterial({ color: 0xd8b25a, metalness: .8, roughness: .3 })); rim.rotation.x = Math.PI / 2; rim.rotation.z = Math.PI / 8; rim.position.y = .01; scene.add(rim);
    const disc = new THREE.Mesh(new THREE.RingGeometry(5.2, 5.5, 64).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xe8d2a0, transparent: true, opacity: .35, depthWrite: false })); disc.position.y = .012; scene.add(disc);
    /* cờ phướn hai phe quanh lôi đài */
    const poleG = new THREE.CylinderGeometry(.07, .09, 7, 6), poleM = new THREE.MeshStandardMaterial({ color: 0x5a1a12, roughness: .5 }), capM = new THREE.MeshStandardMaterial({ color: 0xd8b25a, metalness: .8, roughness: .3 });
    for (let k = 0; k < 8; k++) { const a = (k + .5) / 8 * Math.PI * 2, x = Math.cos(a) * 15.2, z = Math.sin(a) * 15.2;
      const pole = new THREE.Mesh(poleG, poleM); pole.position.set(x, 3, z); pole.castShadow = true; scene.add(pole); const cap = new THREE.Mesh(new THREE.SphereGeometry(.16, 8, 6), capM); cap.position.set(x, 6.55, z); scene.add(cap);
      const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 2.6, 6, 8).translate(.65, 0, 0), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .9 })); fl.position.set(x, 5, z); fl.rotation.y = -a + Math.PI; fl.castShadow = true; scene.add(fl);
      fl.userData.base = fl.geometry.attributes.position.array.slice(); (z > 0 ? flagsA : flagsB).push(fl); }
    /* trống trận */
    const drum = (x, z, ry) => { const g = new THREE.Group(); g.position.set(x, -.55, z); g.rotation.y = ry; scene.add(g);
      const body = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 1.3, 20), new THREE.MeshStandardMaterial({ color: 0x9a1e14, roughness: .45 })); body.rotation.z = Math.PI / 2; body.position.y = 2.1; body.castShadow = true; g.add(body);
      for (const sx of [-1, 1]) { const skin = new THREE.Mesh(new THREE.CircleGeometry(1.05, 20), new THREE.MeshStandardMaterial({ color: 0xe8d8b0, roughness: .9 })); skin.rotation.y = sx * Math.PI / 2; skin.position.set(sx * .66, 2.1, 0); g.add(skin);
        const ring = new THREE.Mesh(new THREE.TorusGeometry(1.08, .05, 6, 24), capM); ring.rotation.y = Math.PI / 2; ring.position.set(sx * .62, 2.1, 0); g.add(ring); }
      for (const [lx, lz] of [[-.5, -.6], [.5, -.6], [-.5, .6], [.5, .6]]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(.06, .08, 1.7, 5), new THREE.MeshStandardMaterial({ color: 0x3a2414 })); leg.position.set(lx, .8, lz); leg.rotation.z = lx * .3; g.add(leg); } };
    drum(-17, 4, .3); drum(17, -4, .3 + Math.PI);
    /* lò lửa (đốt dầu) bốn góc, có ánh sáng chập chờn */
    const bowl = new THREE.LatheGeometry([[0, 0], [.5, .1], [.75, .55], [.8, .7], [.7, .72]].map(([x, y]) => new THREE.Vector2(x, y)), 12);
    for (const [x, z] of [[-11, -11], [11, -11], [-11, 11], [11, 11]]) { const g = new THREE.Group(); g.position.set(x * 1.18, 0, z * 1.18); scene.add(g);
      const b = new THREE.Mesh(bowl, new THREE.MeshStandardMaterial({ color: 0x4a3a2a, metalness: .6, roughness: .4 })); b.position.y = 1.1; g.add(b);
      for (let k = 0; k < 3; k++) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(.04, .05, 1.2, 5), b.material); const a = k / 3 * 6.28; leg.position.set(Math.cos(a) * .35, .55, Math.sin(a) * .35); leg.rotation.set(Math.sin(a) * .25, 0, -Math.cos(a) * .25); g.add(leg); }
      fires.push({ x: g.position.x, y: 1.85, z: g.position.z }); }
    if (!lowP) for (const f of fires.slice(0, 2)) { const l = new THREE.PointLight(0xff9a40, 18, 16, 1.6); l.position.set(f.x, f.y + .6, f.z); scene.add(l); lightsF.push(l); }
    /* lều trại hai bên */
    const tentG = new THREE.ConeGeometry(2.4, 3.2, 6);
    for (let k = 0; k < 10; k++) { const side = k % 2, a = (side ? Math.PI : 0) + (Math.floor(k / 2) / 5 - .4) * 1.1 + Math.PI / 2, r = 30 + (k % 3) * 3;
      const t = new THREE.Mesh(tentG, new THREE.MeshStandardMaterial({ color: 0xffffff, map: TEX.cloth, roughness: .9 })); t.position.set(Math.cos(a) * r, 1.05, Math.sin(a) * r); t.castShadow = true; t.userData.side = side; scene.add(t); (side ? flagsB : flagsA).push({ tent: t }); }
    /* ba lớp núi thủy mặc */
    [[95, 26, 3, .34, 'rgba(70,74,62,.95)', 'rgba(110,100,78,.7)'], [140, 42, 7, .28, 'rgba(96,104,112,.85)', 'rgba(150,140,120,.5)'], [200, 70, 11, .24, 'rgba(140,150,170,.7)', 'rgba(200,180,160,.3)']].forEach(([r, h, seed, rough, top, bot]) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 64, 1, true), new THREE.MeshBasicMaterial({ map: mountainTex(seed * 7919, rough, top, bot), transparent: true, side: THREE.BackSide, depthWrite: false, fog: false }));
      m.material.map.wrapT = THREE.ClampToEdgeWrapping; m.material.map.repeat.set(2, 1); m.position.y = h / 2 - 3; m.renderOrder = -1; scene.add(m); });
    /* quân sĩ hai bên: lính cầm giáo, khiên */
    const pawn = new THREE.LatheGeometry([[0, 0], [.26, 0], [.26, .08], [.2, .14], [.16, .48], [.24, .56], [.12, .66], [.15, .76], [.15, .86], [.08, .96], [0, .98]].map(([x, y]) => new THREE.Vector2(x, y)), 8);
    crowd = new THREE.InstancedMesh(pawn, new THREE.MeshLambertMaterial({ color: 0xffffff }), 200); crowd.userData.base = [];
    const spears = new THREE.InstancedMesh(new THREE.CylinderGeometry(.015, .015, 2.2, 4).translate(0, 1.1, 0), new THREE.MeshLambertMaterial({ color: 0x5a3a22 }), 200);
    let n = 0; const M = new THREE.Matrix4(), C = new THREE.Color();
    for (let row = 0; row < 3; row++) for (let k = 0; k < 30; k++) for (const side of [0, 1]) {
      const a = (side ? Math.PI : 0) + (k / 30 - .5) * Math.PI * .7 + Math.PI / 2, r = 18.5 + row * 1.4, x = Math.cos(a) * r, z = Math.sin(a) * r;
      M.makeTranslation(x, -.55, z); M.scale(new THREE.Vector3(1.2, 1.35, 1.2)); crowd.setMatrixAt(n, M); crowd.setColorAt(n, C.set('#888')); spears.setMatrixAt(n, new THREE.Matrix4().makeTranslation(x + .25, -.4, z)); crowd.userData.base.push({ x, z, side, ph: Math.random() * 6 }); n++;
    }
    crowd.count = n; spears.count = n; crowd.castShadow = true; scene.add(crowd); scene.add(spears); crowd.userData.spears = spears;
    /* hạt và hiệu ứng */
    P = makeFx(scene);
    amb = { petals: [], t: 0 };
  }
  function makeFx(sc) {
    const N = 900, pos = new Float32Array(N * 3), col = new Float32Array(N * 4), size = new Float32Array(N), parts = [];
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 4)); g.setAttribute('size', new THREE.BufferAttribute(size, 1));
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'attribute float size; attribute vec4 color; varying vec4 vC; void main(){ vC = color; vec4 mv = modelViewMatrix * vec4(position,1.0); gl_PointSize = size * 260.0 / -mv.z; gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'varying vec4 vC; void main(){ float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard; gl_FragColor = vec4(vC.rgb * vC.a * smoothstep(0.5, 0.0, d), 1.0); }' });
    const pts = new THREE.Points(g, m); pts.frustumCulled = false; sc.add(pts);
    const rings = [], trails = [], glows = [];
    const glowTex = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,240,200,.75)'); g.addColorStop(1, 'rgba(255,200,120,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); }, false, 1);
    const SN = 160, sPos = new Float32Array(SN * 6), sCol = new Float32Array(SN * 6), sparks = [];
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sPos, 3)); sg.setAttribute('color', new THREE.BufferAttribute(sCol, 3));
    const sl = new THREE.LineSegments(sg, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); sl.frustumCulled = false; sc.add(sl);
    return {
      emit(x, y, z, vx, vy, vz, life, sz, c, grav = 0) { if (parts.length >= N) parts.shift(); parts.push({ x, y, z, vx, vy, vz, t: 0, life, sz, c, grav }); },
      glow(x, y, z, color, size = 3, life = .25) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); m.position.set(x, y, z); m.scale.setScalar(size); sc.add(m); glows.push({ m, t: 0, life, size }); },
      sparks(x, y, z, n, c, sp = 9) { for (let k = 0; k < n; k++) { if (sparks.length >= SN) sparks.shift(); const a = Math.random() * 6.28, b = (Math.random() - .3) * 1.4, v = sp * (.5 + Math.random() * .8);
        sparks.push({ x, y, z, vx: Math.cos(a) * Math.cos(b) * v, vy: Math.sin(b) * v + 2, vz: Math.sin(a) * Math.cos(b) * v, t: 0, life: .22 + Math.random() * .25, c }); } },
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
        for (let k = glows.length - 1; k >= 0; k--) { const gl = glows[k]; gl.t += dt; const f = gl.t / gl.life; gl.m.scale.setScalar(gl.size * (1 + f * .6)); gl.m.material.opacity = Math.max(0, 1 - f); if (f >= 1) { sc.remove(gl.m); gl.m.material.dispose(); glows.splice(k, 1); } }
        for (let k = sparks.length - 1; k >= 0; k--) { const p = sparks[k]; p.t += dt; if (p.t > p.life) { sparks.splice(k, 1); continue; } p.vy -= 18 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; }
        for (let k = 0; k < SN; k++) { const p = sparks[k]; if (p) { const f = 1 - p.t / p.life; sPos.set([p.x, p.y, p.z, p.x - p.vx * .035, p.y - p.vy * .035, p.z - p.vz * .035], k * 6); sCol.set([p.c[0] * f, p.c[1] * f, p.c[2] * f, 0, 0, 0], k * 6); } else { sPos.fill(0, k * 6, k * 6 + 6); } }
        sg.attributes.position.needsUpdate = sg.attributes.color.needsUpdate = true; sg.setDrawRange(0, Math.max(2, sparks.length * 2));
        for (let k = rings.length - 1; k >= 0; k--) { const r = rings[k]; r.t += dt; const s = 1 + r.t / r.life * r.r1; r.m.scale.set(s, 1, s); r.m.material.opacity = Math.max(0, 1 - r.t / r.life); if (r.t > r.life) { sc.remove(r.m); r.m.geometry.dispose(); rings.splice(k, 1); } }
        for (const tr of trails) {
          const pa = tr.mm.geometry.attributes.position, al = tr.mm.geometry.attributes.al;
          tr.pts.forEach(p => { p.age += dt; }); tr.pts = tr.pts.filter(p => p.age < .22);
          for (let k = 0; k < tr.n; k++) { const p = tr.pts[Math.min(k, tr.pts.length - 1)]; if (!p) { al.setX(k * 2, 0); al.setX(k * 2 + 1, 0); continue; } pa.setXYZ(k * 2, p.a.x, p.a.y, p.a.z); pa.setXYZ(k * 2 + 1, p.b.x, p.b.y, p.b.z); const f = Math.max(0, 1 - p.age / .22) * (k < tr.pts.length ? 1 : 0); al.setX(k * 2, f); al.setX(k * 2 + 1, f * .2); }
          pa.needsUpdate = al.needsUpdate = true;
        }
      },
      clear() { parts.length = 0; sparks.length = 0; rings.splice(0).forEach(r => { sc.remove(r.m); r.m.geometry.dispose(); }); glows.splice(0).forEach(gl => sc.remove(gl.m)); trails.forEach(t => { t.pts = []; }); }
    };
  }

  /* ---------- dựng võ tướng: giáp vảy cá, vai giáp, váy giáp, mũ theo gia thế, mặt vẽ, áo choàng bay, vũ khí chi tiết ---------- */
  function faceTex(o) {
    const beard = o.beard ?? (o.fam === 'vo' && o.wu >= 86), fierce = o.fam === 'vo';
    return canvasTex(512, 256, (c, w, h) => {
      c.fillStyle = '#e6b991'; c.fillRect(0, 0, w, h);
      const cx = w * .25, ey = h * .47;   // mặt nằm ở u = 0,25 (hướng +z của khối cầu)
      const g = c.createRadialGradient(cx, h * .55, 10, cx, h * .55, 90); g.addColorStop(0, 'rgba(255,190,160,.25)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.fillStyle = '#e8a88a'; c.globalAlpha = .35; for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(cx + sx * 30, h * .6, 12, 7, 0, 0, 6.3); c.fill(); } c.globalAlpha = 1;
      for (const sx of [-1, 1]) {   // mắt + lông mày
        c.fillStyle = '#fff8ee'; c.beginPath(); c.ellipse(cx + sx * 18, ey, 9, 4.5, sx * .12, 0, 6.3); c.fill();
        c.fillStyle = '#2a1a12'; c.beginPath(); c.arc(cx + sx * 17, ey + .5, 3.8, 0, 6.3); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(cx + sx * 16, ey - 1, 1.1, 0, 6.3); c.fill();
        c.strokeStyle = '#1a120c'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(cx + sx * 18, ey, 9.5, 5, sx * .12, Math.PI * 1.05, Math.PI * 1.95); c.stroke();
        c.lineWidth = fierce ? 4.2 : 2.8; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx + sx * 8, ey - (fierce ? 7 : 9)); c.quadraticCurveTo(cx + sx * 18, ey - (fierce ? 15 : 13), cx + sx * 29, ey - (fierce ? 12 : 10)); c.stroke();
      }
      c.strokeStyle = 'rgba(120,70,50,.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(cx, ey + 6); c.lineTo(cx - 3, ey + 20); c.lineTo(cx + 3, ey + 21); c.stroke();
      c.strokeStyle = '#8a3a2a'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(cx - 9, ey + 32); c.quadraticCurveTo(cx, ey + (fierce ? 31 : 35), cx + 9, ey + 32); c.stroke();
      if (beard) { c.fillStyle = '#1e140e'; c.beginPath(); c.moveTo(cx - 16, ey + 26); c.quadraticCurveTo(cx, ey + 30, cx + 16, ey + 26); c.lineTo(cx + 8, ey + 70); c.quadraticCurveTo(cx, ey + 80, cx - 8, ey + 70); c.closePath(); c.fill();
        c.lineWidth = 3; c.strokeStyle = '#1e140e'; for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(cx + sx * 3, ey + 27); c.quadraticCurveTo(cx + sx * 16, ey + 26, cx + sx * 20, ey + 36); c.stroke(); } }
      else if (o.fam === 'nho') { c.strokeStyle = '#1e140e'; c.lineWidth = 2; for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(cx + sx * 2, ey + 27); c.quadraticCurveTo(cx + sx * 12, ey + 27, cx + sx * 14, ey + 34); c.stroke(); } c.beginPath(); c.moveTo(cx, ey + 38); c.lineTo(cx, ey + 52); c.stroke(); }
      c.fillStyle = '#1a120c'; c.fillRect(0, 0, w, h * .16); for (let x = 0; x < w; x += 6) c.fillRect(x, h * .14, 4, 8 + Math.sin(x) * 3);   // tóc mai
    }, true, 1);
  }
  function fighter(o, side) {
    const col = new THREE.Color(o.col), dark = col.clone().multiplyScalar(.42), gold = new THREE.Color(0xd8b25a), fam = o.fam, robeFam = fam === 'nho' || fam === 'thuong';
    const S = (c, map, rough = .55, metal = .3, x = {}) => new THREE.MeshStandardMaterial({ color: c, map: map || null, roughness: rough, metalness: metal, ...x });
    const armor = S(col, TEX.lam, .45, .35), armorD = S(dark, TEX.lam, .55, .3), metal = S(gold, null, .28, .85), iron = S(0x9098a0, null, .32, .8), leather = S(0x4a2e1c, null, .8, .05),
      skin = S(0xe6b991, null, .7, 0), face = S(0xffffff, faceTex(o), .7, 0), hair = S(0x16100c, null, .6, 0),
      robe = S(fam === 'nho' ? 0xece4d0 : 0x2f4f6f, TEX.cloth, .9, 0, { side: THREE.DoubleSide }), sash = S(col, TEX.cloth, .85, 0, { side: THREE.DoubleSide }),
      capeM = S(o.id === 'hangvu' ? 0x8a1410 : col.clone().multiplyScalar(.75), TEX.cloth, .9, 0, { side: THREE.DoubleSide }), tassel = S(0xc8241c, null, .8, 0);
    const mats = [armor, armorD, metal, robe, sash, iron];
    const G = () => new THREE.Group(), mesh = (g, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const k = new THREE.Mesh(g, m); k.position.set(x, y, z); k.rotation.set(rx, ry, rz); k.castShadow = true; return k; };
    const lathe = (pts, seg = 12) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);
    const rootG = G(), body = G(); rootG.add(body);
    const hips = G(); hips.position.y = .95; body.add(hips);
    hips.add(mesh(new THREE.CylinderGeometry(.2, .23, .2, 12), robeFam ? sash : armorD));
    hips.add(mesh(new THREE.TorusGeometry(.215, .028, 6, 16), metal, 0, .06, 0, Math.PI / 2));
    hips.add(mesh(new THREE.BoxGeometry(.1, .08, .03), metal, 0, .06, .22));
    if (robeFam) { const rb = mesh(lathe([[.2, .04], [.24, -.2], [.32, -.55], [.38, -.86], [.37, -.9]], 14), robe); rb.material = robe; hips.add(rb);
      const front = mesh(new THREE.PlaneGeometry(.16, .7), sash, 0, -.38, .27, -.12); hips.add(front); }
    else for (let k = 0; k < 7; k++) { const a = (k / 7) * Math.PI * 2 + .2, pl = mesh(new THREE.BoxGeometry(.17, .36, .03), k % 2 ? armor : armorD, Math.sin(a) * .25, -.2, Math.cos(a) * .25, 0, a); pl.rotation.x = .16 * Math.cos(a); pl.rotation.z = -.16 * Math.sin(a) * Math.cos(a); hips.add(pl); }
    const torso = G(); torso.position.y = .08; hips.add(torso);
    torso.add(mesh(lathe([[.2, 0], [.23, .1], [.25, .3], [.24, .44], [.17, .54], [.08, .58]], 14), robeFam ? robe : armor));
    if (!robeFam) { torso.add(mesh(new THREE.CylinderGeometry(.12, .12, .2, 14, 1, false, -.9, 1.8), metal, 0, .33, .02, 0, 0, 0)); torso.add(mesh(new THREE.SphereGeometry(.07, 10, 8), metal, 0, .33, .235, 0, 0, 0));
      for (const sx of [-1, 1]) torso.add(mesh(new THREE.SphereGeometry(.1, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), metal, sx * .11, .36, .17, Math.PI / 2 - .2, 0, 0)); }
    else { for (const sx of [-1, 1]) torso.add(mesh(new THREE.BoxGeometry(.05, .5, .02), sash, sx * .06, .3, .24, 0, 0, sx * .45)); torso.add(mesh(new THREE.TorusGeometry(.2, .035, 6, 16), sash, 0, .06, 0, Math.PI / 2)); }
    torso.add(mesh(new THREE.CylinderGeometry(.1, .12, .1, 10), robeFam ? robe : armorD, 0, .58, 0));
    const head = G(); head.position.y = .62; torso.add(head);
    head.add(mesh(new THREE.CylinderGeometry(.055, .065, .12, 8), skin, 0, .02, 0));
    const hd = mesh(new THREE.SphereGeometry(.15, 20, 16), face, 0, .16, .01); hd.scale.set(1, 1.12, 1); hd.rotation.y = 0; head.add(hd);
    for (const sx of [-1, 1]) head.add(mesh(new THREE.SphereGeometry(.035, 6, 5), skin, sx * .148, .16, 0));
    if (fam === 'vo' || fam === 'dan' || !fam) {   // mũ trụ võ tướng: đỉnh, vành, giáp gáy, chóp tua đỏ
      head.add(mesh(new THREE.SphereGeometry(.172, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), iron, 0, .2, -.005));
      head.add(mesh(new THREE.TorusGeometry(.172, .02, 6, 18), metal, 0, .205, -.005, Math.PI / 2));
      head.add(mesh(new THREE.CylinderGeometry(.18, .21, .16, 16, 1, true, Math.PI * .7, Math.PI * 1.6), armorD, 0, .12, -.01));
      head.add(mesh(new THREE.BoxGeometry(.03, .16, .12), metal, 0, .37, .02)); head.add(mesh(new THREE.CylinderGeometry(.012, .012, .2, 5), metal, 0, .44, 0));
      head.add(mesh(new THREE.ConeGeometry(.07, .26, 8), tassel, 0, .5, -.02, Math.PI)); head.add(mesh(new THREE.SphereGeometry(.05, 8, 6), tassel, 0, .6, -.02));
      if (o.id === 'hangvu') for (const sx of [-1, 1]) { const fe = mesh(new THREE.BoxGeometry(.025, .9, .012), metal, sx * .09, .72, -.18, -.5, 0, sx * .28); head.add(fe); }
    } else if (fam === 'nho') {   // tóc búi + mũ quan (冠) + trâm
      head.add(mesh(new THREE.SphereGeometry(.158, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2.2), hair, 0, .18, -.01));
      head.add(mesh(new THREE.SphereGeometry(.07, 10, 8), hair, 0, .34, -.03)); head.add(mesh(new THREE.BoxGeometry(.1, .09, .16), S(0x101010, null, .35, .2), 0, .36, -.02));
      head.add(mesh(new THREE.CylinderGeometry(.008, .008, .28, 5), metal, 0, .37, -.02, 0, 0, Math.PI / 2));
    } else {   // nhà buôn: khăn vấn mềm, hai dải sau gáy
      head.add(mesh(new THREE.SphereGeometry(.165, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2.1), S(0x1c1c22, TEX.cloth, .9, 0), 0, .19, -.01));
      for (const sx of [-1, 1]) head.add(mesh(new THREE.PlaneGeometry(.05, .3), S(0x1c1c22, null, .9, 0, { side: THREE.DoubleSide }), sx * .05, .08, -.16, .25, 0, 0));
    }
    const arm = sx => { const a = G(); a.position.set(sx * .3, .46, 0); torso.add(a);
      a.add(mesh(new THREE.CylinderGeometry(.07, .065, .32, 10), robeFam ? robe : armor, 0, -.16, 0));
      if (!robeFam) { a.add(mesh(new THREE.SphereGeometry(.15, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), armor, sx * .02, .0, 0, 0, 0, sx * -.35)); a.add(mesh(new THREE.TorusGeometry(.13, .018, 5, 14), metal, sx * .04, -.06, 0, Math.PI / 2, 0, sx * -.35)); }
      const f = G(); f.position.y = -.32; a.add(f);
      f.add(mesh(new THREE.CylinderGeometry(.062, .052, .3, 10), robeFam ? robe : iron, 0, -.14, 0));
      if (robeFam) f.add(mesh(new THREE.CylinderGeometry(.08, .16, .32, 10, 1, true), robe, 0, -.2, -.02));
      else f.add(mesh(new THREE.TorusGeometry(.056, .014, 5, 10), metal, 0, -.27, 0, Math.PI / 2));
      const h = G(); h.position.y = -.3; f.add(h); h.add(mesh(new THREE.SphereGeometry(.058, 8, 6), skin)); return { a, f, h }; };
    const R = arm(1), Lf = arm(-1);
    const leg = sx => { const l = G(); l.position.set(sx * .11, 0, 0); hips.add(l);
      l.add(mesh(new THREE.CylinderGeometry(.085, .07, .42, 10), robeFam ? robe : S(0x2a2420, TEX.cloth, .9, 0), 0, -.21, 0));
      const s = G(); s.position.y = -.42; l.add(s); s.add(mesh(new THREE.SphereGeometry(.07, 8, 6), robeFam ? robe : iron, 0, 0, .02));
      s.add(mesh(new THREE.CylinderGeometry(.065, .055, .4, 10), robeFam ? S(0x2a2420, null, .9, 0) : iron, 0, -.21, 0));
      s.add(mesh(new THREE.BoxGeometry(.13, .1, .27), leather, 0, -.45, .05)); s.add(mesh(new THREE.BoxGeometry(.13, .04, .08), leather, 0, -.42, .2, -.4)); return { l, s }; };
    const LR = leg(1), LL = leg(-1);
    /* áo choàng: 4 cột × 10 hàng, mô phỏng gió + quán tính */
    const capeG = new THREE.PlaneGeometry(.56, 1.05, 4, 10); capeG.translate(0, -.52, 0); const cape = new THREE.Mesh(capeG, capeM); cape.position.set(0, .52, -.17); cape.castShadow = true; torso.add(cape);
    const capeBase = capeG.attributes.position.array.slice();
    /* vũ khí: trục +y */
    const W = G(); R.h.add(W); let reach = 2.0, tipLen = 1.0;
    const shaft = S(0x3a2414, null, .7, 0);
    const pole = (len, r = .026) => mesh(new THREE.CylinderGeometry(r, r * 1.1, len, 8), shaft, 0, len / 2 - .45, 0);
    const tas = y => { W.add(mesh(new THREE.ConeGeometry(.09, .24, 8), tassel, 0, y, 0)); for (let k = 0; k < 3; k++) W.add(mesh(new THREE.TorusGeometry(.03, .01, 4, 8), metal, 0, y + .14 + k * .03, 0, Math.PI / 2)); };
    if (o.weapon === 'ji') { W.add(pole(2.3)); W.add(mesh(new THREE.ConeGeometry(.055, .42, 4), iron, 0, 2.06, 0)); const cr = mesh(new THREE.TorusGeometry(.19, .035, 6, 14, Math.PI), iron, .16, 1.74, 0, 0, 0, -Math.PI / 2); W.add(cr);
      W.add(mesh(new THREE.BoxGeometry(.2, .05, .02), metal, -.08, 1.72, 0)); tas(1.5); reach = 2.5; tipLen = 2.15; }
    else if (o.weapon === 'spear') { W.add(pole(2.1)); W.add(mesh(new THREE.ConeGeometry(.055, .38, 4), iron, 0, 1.82, 0)); W.add(mesh(new THREE.CylinderGeometry(.03, .03, .08, 8), metal, 0, 1.6, 0)); tas(1.5); reach = 2.4; tipLen = 1.95; }
    else { const blade = S(0xe4eaee, null, .18, .95); W.add(mesh(new THREE.BoxGeometry(.055, .92, .012), blade, 0, .56, 0)); W.add(mesh(new THREE.ConeGeometry(.039, .12, 4), blade, 0, 1.08, 0, 0, Math.PI / 4));
      W.add(mesh(new THREE.BoxGeometry(.012, .86, .016), S(0x8a9aa8, null, .3, .9), 0, .54, .002)); W.add(mesh(new THREE.BoxGeometry(.22, .045, .07), metal, 0, .07, 0)); W.add(mesh(new THREE.CylinderGeometry(.024, .024, .22, 6), leather, 0, -.06, 0));
      W.add(mesh(new THREE.SphereGeometry(.035, 8, 6), metal, 0, -.18, 0)); reach = 1.9; tipLen = 1.08;
      const sc2 = mesh(new THREE.BoxGeometry(.07, .8, .03), S(0x2a1a12, null, .5, .2), -.25, -.18, -.05, .35, 0, .25); hips.add(sc2); }
    /* hào quang khi đầy nội lực */
    const aura = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uC: { value: col.clone().lerp(new THREE.Color(1, .9, .6), .4) }, uA: { value: 0 }, uT: { value: 0 } },
      vertexShader: 'varying vec3 vN; varying vec3 vP; void main(){ vN = normalize(normalMatrix * normal); vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: 'uniform vec3 uC; uniform float uA; uniform float uT; varying vec3 vN; varying vec3 vP; void main(){ float r = 1.0 - abs(vN.z); float fl = 0.6 + 0.4 * sin(vP.y * 9.0 - uT * 7.0 + vP.x * 5.0); gl_FragColor = vec4(uC * pow(r, 2.2) * uA * fl * smoothstep(-1.0, 0.2, vP.y), 1.0); }' }));
    aura.scale.set(.75, 1.25, .75); aura.position.y = 1.05; rootG.add(aura);
    const shadow = new THREE.Mesh(new THREE.CircleGeometry(.55, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .22, depthWrite: false })); shadow.position.y = .02;
    rootG.traverse(m => { if (m.isMesh && m !== aura) m.castShadow = true; });
    scene.add(rootG); scene.add(shadow);
    const F = { o, side, root: rootG, body, hips, torso, head, R, L: Lf, LR, LL, W, cape, capeBase, mats, shadow, aura, reach, tipLen, x: 0, z: 0, face: 0, vx: 0, vz: 0, y: 0, vy: 0, capeV: 0,
      hp: 1, hpMax: 1, en: 30, st: 'idle', t: 0, hitDone: 0, combo: 0, queued: false, cd: { s1: 0, s2: 0 }, inv: 0, flash: 0, tele: 0, teleAct: null, stun: 0, parry: 0, anim: {}, trail: P.trail(side === 0 ? '#ffd890' : '#ff8a70'), px: 0, pz: 0 };
    return F;
  }
  function disposeF(F) { if (!F) return; scene.remove(F.root); scene.remove(F.shadow); F.root.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material.map && o.material.map !== TEX.lam && o.material.map !== TEX.cloth) o.material.map.dispose(); }); }

  /* ---------- tư thế ---------- */
  const POSE = {
    idle: t => { const b = Math.sin(t * 1.35), sw = Math.sin(t * .72); return { aR: -.3 + b * .04, eR: -1.05 - b * .03, w: .15, aL: -.45 + Math.sin(t * 1.35 + 1) * .05, eL: -1.15, tx: .06 + b * .025, ty: .3 + sw * .07, lR: .28 + sw * .04, lL: -.28 + sw * .04, sR: .3 + Math.max(0, sw) * .1, sL: .2 + Math.max(0, -sw) * .1, by: Math.sin(t * 2.4) * .02 - Math.abs(sw) * .015 }; },
    run: t => { const s = Math.sin(t * 11), c = Math.cos(t * 11); return { aR: -.55, eR: -1.0, w: .95, aL: s * .7, eL: -.6, tx: .28, ty: 0, lR: s * .85, lL: -s * .85, sR: Math.max(0, -c) * 1.1 + .1, sL: Math.max(0, c) * 1.1 + .1, by: Math.abs(c) * .08 }; },
    a1o: k => k < .35 ? { aR: -1.35, eR: -.25, w: 1.45, aL: -.4, eL: -.9, tx: .05, ty: 1.1, lR: .3, lL: -.35, sR: .35, sL: .2, by: -.04 } : { aR: -1.45, eR: -.05, w: 1.55, aL: .3, eL: -.4, tx: .2, ty: -1.05, lR: .45, lL: -.5, sR: .2, sL: .5, by: -.08 },
    a2o: k => k < .35 ? { aR: -1.4, eR: -.2, w: 1.5, aL: .2, eL: -.6, tx: .1, ty: -1.1, lR: -.3, lL: .35, sR: .2, sL: .35, by: -.04 } : { aR: -1.4, eR: -.1, w: 1.5, aL: -.8, eL: -1.0, tx: .25, ty: 1.0, lR: -.5, lL: .45, sR: .45, sL: .25, by: -.08 },
    a3o: k => k < .4 ? { aR: -.55, eR: -1.85, w: 1.55, aL: -1.0, eL: -.8, tx: -.12, ty: .5, lR: .5, lL: -.5, sR: .5, sL: .1, by: -.1 } : { aR: -1.55, eR: 0, w: 1.6, aL: .4, eL: -.3, tx: .35, ty: -.2, lR: .7, lL: -.8, sR: .15, sL: .6, by: -.16 },
    walk: (ph, L) => { const s = Math.sin(ph), c = Math.cos(ph), a = .3 + .25 * L; return { aR: -.4, eR: -1.05, w: .3, aL: -.5 + s * .12, eL: -1.1, tx: .12, ty: .3 + s * .05, lR: s * a, lL: -s * a, sR: Math.max(0, -c) * .7 + .18, sL: Math.max(0, c) * .7 + .18, by: Math.abs(c) * .035 - .02 }; },
    dash: () => ({ aR: -1.55, eR: 0, w: 1.6, aL: .6, eL: -.3, tx: .45, ty: -.25, lR: .9, lL: -.9, sR: .2, sL: .9, by: -.12 }),
    spin: () => ({ aR: -1.5, eR: -.05, w: 1.55, aL: -1.4, eL: -.1, tx: .12, ty: 0, lR: .4, lL: -.4, sR: .4, sL: .4, by: -.06 }),
    slamUp: () => ({ aR: -2.95, eR: -.2, w: -.5, aL: -2.6, eL: -.4, tx: -.25, ty: 0, lR: -.6, lL: .4, sR: 1.2, sL: .8, by: 0 }),
    slamDown: () => ({ aR: -.8, eR: -.1, w: 2.4, aL: -.6, eL: -.5, tx: .55, ty: 0, lR: .9, lL: -.6, sR: .6, sL: 1.0, by: -.25 }),
    palmo: k => k < .4 ? { aR: -.3, eR: -1.0, w: .2, aL: -.6, eL: -1.9, tx: -.1, ty: .5, lR: .35, lL: -.35, sR: .35, sL: .2, by: -.06 } : { aR: -.3, eR: -1.0, w: .2, aL: -1.55, eL: 0, tx: .3, ty: -.3, lR: .6, lL: -.7, sR: .2, sL: .6, by: -.12 },
    throwo: k => k < .4 ? { aR: -.3, eR: -1.0, w: .2, aL: -2.6, eL: -.6, tx: -.2, ty: .6, lR: .3, lL: -.3, sR: .3, sL: .2, by: 0 } : { aR: -.3, eR: -1.0, w: .2, aL: -.9, eL: -.2, tx: .3, ty: -.4, lR: .5, lL: -.6, sR: .2, sL: .5, by: -.1 },
    raise: () => ({ aR: -2.9, eR: -.3, w: 0, aL: -2.9, eL: -.3, tx: -.15, ty: 0, lR: .2, lL: -.2, sR: .3, sL: .3, by: .04 }),
    parry: () => ({ aR: -1.05, eR: -1.25, w: .1, aL: -1.1, eL: -1.2, tx: .1, ty: .1, lR: .45, lL: -.45, sR: .5, sL: .4, by: -.08 }),
    hit: () => ({ aR: -.2, eR: -.6, w: -.2, aL: .4, eL: -.4, tx: -.4, ty: .3, lR: -.2, lL: .3, sR: .2, sL: .3, by: -.04 }),
    dodge: () => ({ aR: -.6, eR: -1.2, w: .7, aL: -.3, eL: -1.2, tx: .5, ty: 0, lR: 1.1, lL: .3, sR: 1.6, sL: 1.5, by: .1 }),
    down: () => ({ aR: .4, eR: -.2, w: -.6, aL: .5, eL: -.3, tx: -.2, ty: 0, lR: -.2, lL: .3, sR: .3, sL: .2, by: 0 }),
    win: t => ({ aR: -2.95, eR: -.2, w: -.05, aL: -.2, eL: -.4, tx: -.1, ty: 0, lR: .25, lL: -.25, sR: .2, sL: .2, by: Math.sin(t * 4) * .03 })
  };
  /* chiêu thức thành chuỗi tư thế: thủ → lấy đà → ra đòn (nhanh) → giữ thế → thu về thế thủ; giữa các mốc nội suy mượt */
  const mixP = (a, b, t) => { const o = {}; for (const key in a) o[key] = a[key] + (b[key] - a[key]) * t; return o; };
  const sm01 = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  const seq = (k, fr) => { for (let i = 1; i < fr.length; i++) if (k <= fr[i][0]) { const [t0, a] = fr[i - 1], [t1, b] = fr[i]; return mixP(a, b, sm01((k - t0) / Math.max(1e-3, t1 - t0))); } return fr[fr.length - 1][1]; };
  const GUARD = POSE.idle(0);
  for (const [nm, cut] of [['a1', .35], ['a2', .35], ['a3', .4], ['palm', .4], ['throw', .4]]) {
    const W = POSE[nm + 'o'](0), Sk = POSE[nm + 'o'](1);
    POSE[nm] = k => seq(k, [[0, GUARD], [cut * .85, W], [cut + .1, Sk], [.74, Sk], [1, GUARD]]);
  }
  /* khớp chuyển động như lò xo có giảm chấn: tay vung quá đà một chút rồi về (theo đà), thân và chân chắc hơn */
  const DAMP = { aR: .58, eR: .62, w: .6, aL: .6, eL: .64, tx: .78, ty: .74, lR: .86, lL: .86, sR: .86, sL: .86, by: .95 };
  function applyPose(F, p, dt, rate = 18) {
    const A = F.anim, V = F.av || (F.av = {}), n = Math.max(1, Math.ceil(dt * 120)), h = dt / n, w0 = rate * .85;
    const sm = (key, v) => { if (A[key] == null || !isFinite(A[key])) { A[key] = v; V[key] = 0; return v; } let x = A[key], vel = V[key] || 0; const z = DAMP[key] ?? .8;
      for (let i = 0; i < n; i++) { vel += (w0 * w0 * (v - x) - 2 * z * w0 * vel) * h; x += vel * h; } A[key] = x; V[key] = vel; return x; };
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
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    const A = fighter(opt.a, 0), B = fighter(opt.b, 1), cy = opt.cy;
    for (const [L, o] of [[flagsA, opt.a], [flagsB, opt.b]]) for (const f of L) { if (f.tent) { f.tent.material.color.set(o.col).lerp(new THREE.Color(1, 1, 1), .25); continue; } f.material.map?.dispose(); f.material.map = textTex([...(o.zh || '将')][0], o.col); f.material.needsUpdate = true; }
    q('.dko').classList.remove('on'); q('.dko').textContent = '胜';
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
      const R = run = { A, B, opt, cy, time: 45, t: 0, stop: false, hitstop: 0, shake: 0, slow: 0, punch: 0, ko: null, keys: {}, move: { x: 0, z: 0 }, stickId: null, started: false, ended: false, ai: { t: 0, plan: null }, resolve };
      setTimeout(() => { vs.classList.remove('on'); R.started = true; banner('开战', 'kāi zhàn', 'Giao đấu!'); }, RM ? 200 : 1300);
      let last = performance.now();
      const loop = now => { if (R.stop) return; requestAnimationFrame(loop); let dt = Math.min(.05, (now - last) / 1000); last = now; for (let k = R.ff || 1; k > 0 && !R.stop; k--) step(R, dt); draw(R); };   /* R.ff: móc kiểm thử tua nhanh (máy thử vẽ chậm) */
      requestAnimationFrame(loop); resize();
    });
  }
  function finish(R, win, why) {
    if (R.ended) return; R.ended = true; const W2 = win ? R.A : R.B, L2 = win ? R.B : R.A; W2.st = 'win'; W2.t = 0; L2.st = 'down'; L2.t = 0;
    sfx(win ? 'win' : 'lose'); if (!RM && L2.hp <= 0) { R.slow = 1.1; R.ko = L2; flash(.5); P.glow(L2.x, 1.2, L2.z, 0xffe0a0, 7, .6); P.sparks(L2.x, 1.2, L2.z, 40, [1, .9, .6], 14); }
    const ko = q('.dko'); ko.textContent = win ? '胜' : '败'; ko.style.color = win ? '#ffd27a' : '#ff8a70'; setTimeout(() => ko.classList.add('on'), RM ? 0 : 450);
    setTimeout(() => { const d = q('.dres'); d.querySelector('h2').innerHTML = win ? '<span class="w">Thắng!</span>' : '<span class="l">Thua…</span>'; d.querySelector('.sub').textContent = why || ''; d.classList.add('on');
      q('.dquit').hidden = true; d.querySelector('button').onclick = () => end(R, win); d.querySelector('button').focus(); }, RM ? 100 : 1200);
  }
  function end(R, win) {
    R.stop = true; run = null; disposeF(R.A); disposeF(R.B); P.clear(); q('.dko').classList.remove('on'); q('.dcut').classList.remove('on'); root.hidden = true; document.body.classList.remove('duel-on'); onEnd?.();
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
    if (i === 2) cutIn(F, c); else if (F === run.A) banner(c.zh, c.py, c.vi + ' – ' + c.mean);
    sfx(i === 2 ? 'ult' : 'skill'); P.glow(F.x, 1.2, F.z, new THREE.Color(F.o.col).lerp(new THREE.Color(1, .9, .6), .5), i === 2 ? 6 : 3.5, i === 2 ? .45 : .25);
  }
  function start(F, st) { F.st = st; F.t = 0; if (st === 'hit') F.hitTw = Math.random() < .5 ? -1 : 1; F.hitDone = 0; F.queued = false; if (st === 'dodge') { F.cd.dodge = .55; F.inv = .32; sfx('swing'); } if (st === 'parry') F.parry = 1.1; }
  let cutT = 0;
  function cutIn(F, c) {   /* tuyệt kỹ: dải chữ lớn cắt ngang màn hình + quay chậm */
    const el = q('.dcut'); el.style.setProperty('--c', F.o.col); el.querySelector('.cz').textContent = c.zh; el.querySelector('b').textContent = `${F.o.name} · ${c.vi}`; el.querySelector('i').textContent = `${c.py} – ${c.mean}`;
    el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); clearTimeout(cutT); cutT = setTimeout(() => el.classList.remove('on'), 1150);
    if (run && !RM) { run.slow = Math.max(run.slow, .5); run.punch = 1; } flash(.25);
  }
  let flT = 0;
  function flash(a) { if (RM) return; const f = q('.dflash'); f.style.transition = 'none'; f.style.opacity = String(a); void f.offsetWidth; f.style.transition = 'opacity .3s'; clearTimeout(flT); flT = setTimeout(() => { f.style.opacity = '0'; }, 30); }
  let banT = 0;
  function banner(z, p, v) { const b = q('.dban'); b.querySelector('.z').textContent = z; b.querySelector('.p').textContent = p; b.querySelector('.v').textContent = v; b.classList.add('on'); clearTimeout(banT); banT = setTimeout(() => b.classList.remove('on'), 1300); }

  /* ---------- mô phỏng ---------- */
  const DUR = { a1: .42, a2: .42, a3: .5, dash: .38, spin: .75, slam: .95, palm: .55, parry: 1.1, throw: .5, rain: .9, hit: .32, dodge: .34, down: 9, win: 9 };
  function step(R, dt) {
    if (!R.started) { applyPose(R.A, POSE.idle(0), dt); applyPose(R.B, POSE.idle(0), dt); face(R.A, R.B, dt, 99); face(R.B, R.A, dt, 99); place(R.A); place(R.B); return; }
    if (R.hitstop > 0) { R.hitstop -= dt; dt *= .08; }
    if (R.slow > 0) { R.slow -= dt; dt *= .3; }
    ambient(R, dt);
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
        { const k = 1 - Math.exp(-dt * 13); F.vmx = (F.vmx || 0) + (mx - (F.vmx || 0)) * k; F.vmz = (F.vmz || 0) + (mz - (F.vmz || 0)) * k; mx = F.vmx; mz = F.vmz; }   /* tăng tốc, hãm lại mượt */
        const sp = 5.2, L = Math.hypot(mx, mz);
        const near = dist(F, E) < 4.6 && L < .75;   /* gần địch, bước chậm: vờn quanh, mắt luôn nhìn địch (không quay lưng chạy) */
        if (L > .12) { F.st = 'run'; F.x += mx * sp * dt; F.z += mz * sp * dt; if (near) face(F, E, dt, 9); else { const want = Math.atan2(mx, mz); F.face += angDiff(F.face, want) * Math.min(1, dt * 12); }
          F.ph = (F.ph || 0) + dt * 11 * Math.max(.45, Math.min(1, L)); } else { F.st = 'idle'; face(F, E, dt, 6); }
        pose = F.st === 'run' ? (near ? POSE.walk(F.ph, L) : POSE.run(F.ph / 11)) : POSE.idle(R.t + F.side * 2);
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
        else if (st === 'hit') { pose = POSE.hit(); pose.ty *= F.hitTw || 1; pose.tx -= k < .3 ? .15 : 0; F.x += F.vx * dt; F.z += F.vz * dt; F.vx *= .86; F.vz *= .86; if (k >= 1) start(F, 'idle'); }
        else if (st === 'dodge') { pose = POSE.dodge(); const dx = F.dodgeV || { x: -fx, z: -fz }; F.x += dx.x * dt * 13 * (1 - k); F.z += dx.z * dt * 13 * (1 - k); F.y = Math.sin(Math.min(1, k) * Math.PI) * .45; if (k >= 1) { F.y = 0; start(F, 'idle'); } }
        else if (st === 'down') { pose = POSE.down(); F.body.rotation.x = -Math.min(1, F.t * 2.2) * 1.45; F.body.position.z = -Math.min(1, F.t * 2.2) * .5; }
        else if (st === 'win') pose = POSE.win(R.t);
        else pose = POSE.idle(R.t);
      }
      if (st !== 'down') { F.body.rotation.x = 0; F.body.position.z = 0; }
      if (F.st === 'dodge' && F.t < dt * 1.5) { const m = F === R.A ? (Math.hypot(R.move.x, R.move.z) > .2 ? camRel(R.move) : null) : null; const fx2 = Math.sin(F.face), fz2 = Math.cos(F.face); F.dodgeV = m || { x: -fx2 * .7 + fz2 * .7 * (Math.random() < .5 ? 1 : -1), z: -fz2 * .7 - fx2 * .7 * (Math.random() < .5 ? 1 : -1) }; const L = Math.hypot(F.dodgeV.x, F.dodgeV.z) || 1; F.dodgeV.x /= L; F.dodgeV.z /= L; }
      applyPose(F, pose, dt, F.st === 'run' || F.st === 'idle' ? 14 : 26);
      /* áo choàng bay theo tốc độ thật + gió */
      const spd = dt > 0 ? Math.hypot(F.x - F.px, F.z - F.pz) / dt : 0; F.px = F.x; F.pz = F.z; F.capeV = lerp(F.capeV, Math.min(1.4, spd / 6 + (F.y > .1 ? .5 : 0)), Math.min(1, dt * 5));
      const ca = F.cape.geometry.attributes.position, base = F.capeBase;
      for (let i = 0; i < ca.count; i++) { const y = -base[i * 3 + 1], x = base[i * 3]; ca.setZ(i, base[i * 3 + 2] - y * (.14 + .55 * F.capeV) + Math.sin(R.t * 7 + y * 6 + x * 4 + F.side) * (.035 + .05 * F.capeV) * y); ca.setY(i, base[i * 3 + 1] + y * y * .12 * F.capeV); } ca.needsUpdate = true;
      const au = F.aura.material.uniforms, want = F.en >= 100 ? .45 : ['dash', 'spin', 'slam', 'palm', 'throw', 'rain', 'parry'].includes(F.st) ? .6 : 0; au.uA.value = lerp(au.uA.value, want, Math.min(1, dt * 6)); au.uT.value = R.t; F.aura.visible = au.uA.value > .02;
      F.mats.forEach(m => m.emissive && m.emissive.setRGB(F.flash > 0 ? 1 : F.tele > 0 ? .55 : 0, F.flash > 0 ? 1 : 0, F.flash > 0 ? 1 : 0));
    }
    /* đẩy tách, giữ trong sân */
    const A = R.A, B = R.B, dx = B.x - A.x, dz = B.z - A.z, L = Math.hypot(dx, dz) || .001; if (L < .9 && A.st !== 'dash' && B.st !== 'dash') { const p = (.9 - L) / 2; A.x -= dx / L * p; A.z -= dz / L * p; B.x += dx / L * p; B.z += dz / L * p; }
    for (const F of [A, B]) { const r = Math.hypot(F.x, F.z); if (r > 12.5) { F.x *= 12.5 / r; F.z *= 12.5 / r; } place(F); trailUpd(F); }
    shotsUpd(R, dt);
    if (!R.ended) { aiThink(R, dt, R.B, R.A, R.opt.b, 'ai'); if (R.autoA) aiThink(R, dt, R.A, R.B, R.opt.a, 'ai2'); }
    P.update(dt); R.shake = Math.max(0, R.shake - dt * 2.2);
    /* hiệu ứng đám đông */
    const M = new THREE.Matrix4(); crowd.userData.base.forEach((b, i) => { M.makeTranslation(b.x, -.55 + Math.abs(Math.sin(R.t * 5 + b.ph)) * .18, b.z); M.scale(new THREE.Vector3(1.2, 1.35, 1.2)); crowd.setMatrixAt(i, M); }); crowd.instanceMatrix.needsUpdate = true;
    hudUpd(R);
  }
  function ambient(R, dt) {   /* cờ bay, lửa lò, tàn lửa, cánh hoa, ánh lửa chập chờn */
    for (const fl of [...flagsA, ...flagsB]) { if (fl.tent) continue; const pa = fl.geometry.attributes.position, b = fl.userData.base;
      for (let i = 0; i < pa.count; i++) { const x = b[i * 3]; pa.setZ(i, b[i * 3 + 2] + Math.sin(R.t * 3.2 + x * 3 + fl.position.x) * .2 * x); } pa.needsUpdate = true; }
    if (!RM) {
      for (const f of fires) { P.emit(f.x + (Math.random() - .5) * .5, f.y, f.z + (Math.random() - .5) * .5, (Math.random() - .5) * .3, 1.4 + Math.random() * 1.2, (Math.random() - .5) * .3, .45 + Math.random() * .35, .6, [1, .5 + Math.random() * .3, .16], 1.4); }
      if (Math.random() < .35) { const f = fires[(Math.random() * fires.length) | 0]; P.emit(f.x, f.y + .4, f.z, (Math.random() - .5) * .9, 2.4 + Math.random() * 2, (Math.random() - .5) * .9, 1.8, .1, [1, .62, .25], -.25); }
      if (Math.random() < .12) P.emit((Math.random() - .5) * 34, 9 + Math.random() * 4, (Math.random() - .5) * 34, 1.1 + Math.random(), -.7, .3, 7, .14, [.95, .55, .65], -.04);
    }
    lightsF.forEach((l, i) => { l.intensity = 15 + Math.sin(R.t * 17 + i * 3) * 3 + Math.random() * 3; });
    const sp = crowd.userData.spears, M = new THREE.Matrix4(); crowd.userData.base.forEach((b, i) => { const j = Math.abs(Math.sin(R.t * 5 + b.ph)) * .18; M.makeTranslation(b.x + .25, -.4 + j, b.z); sp.setMatrixAt(i, M); }); sp.instanceMatrix.needsUpdate = true;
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
    if (E.parry > 0) { E.parry = 0; number(E, 'Đỡ!', ''); sfx('clash'); P.burst(E.x, 1.3, E.z, 22, [.7, .9, 1], 6, .4, .2); P.glow(E.x, 1.3, E.z, 0x9fd8ff, 3.2, .2); P.sparks(E.x, 1.3, E.z, 20, [.7, .9, 1], 11); F.st = 'hit'; F.t = 0; F.vx = -Math.sin(F.face) * 5; F.vz = -Math.cos(F.face) * 5; hit(R, E, F, 2.2 * (E.lvK || 1), 3); return; }
    const crit = Math.random() < .12, fam = F.o.fam === 'vo' ? 1.08 : 1, dmg = Math.round(F.dmg * mult * fam * (crit ? 1.6 : 1) * (.9 + Math.random() * .2) * (F === R.B ? .9 : 1));
    E.hp = Math.max(0, E.hp - dmg); E.flash = .12; F.en = Math.min(100, F.en + 9); E.en = Math.min(100, E.en + 4);
    number(E, (crit ? 'Bạo kích ' : '') + dmg, crit ? 'crit' : E === R.A ? 'me' : '');
    sfx('hit'); R.hitstop = crit ? .1 : .06; R.shake = Math.max(R.shake, crit ? .35 : .18); R.punch = Math.max(R.punch, crit ? .6 : .3);
    P.burst(E.x, 1.2, E.z, crit ? 30 : 16, crit ? [1, .8, .3] : [1, .55, .3], 6, .45, .22);
    P.glow(E.x, 1.25 + E.y, E.z, crit ? 0xffd070 : 0xff8a50, crit ? 4.6 : 2.6, crit ? .26 : .16); P.sparks(E.x, 1.25 + E.y, E.z, crit ? 28 : 14, crit ? [1, .9, .55] : [1, .7, .4], crit ? 13 : 9);
    if (crit) flash(.35);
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
    /* trong tầm: bước vờn ngang, giữ khoảng cách – trông như đang dò thế đối phương */
    const x = (E.x - F.x) / d, z = (E.z - F.z) / d, side = Math.sin(R.t * .55 + F.side * 1.7) > 0 ? 1 : -1, k = Math.sin(R.t * 1.9 + F.side) > -.35 ? .42 : 0;
    return { x: -z * side * k + x * (d - want) * .35, z: x * side * k + z * (d - want) * .35 };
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
  const PV = new THREE.Vector3(), CAMT = new THREE.Vector3();
  function scr(x, y, z) { PV.set(x, y, z).project(camera); return { x: (PV.x + 1) / 2 * innerWidth, y: (1 - PV.y) / 2 * innerHeight, ok: PV.z < 1 }; }
  function number(F, txt, cls) { const el = document.createElement('div'); el.className = 'dnum ' + (cls || ''); el.textContent = txt; root.appendChild(el); const s0 = { x: F.x, z: F.z, t: 0 }; nums.push({ el, s0 }); }
  const nums = [];
  function draw(R) {
    const A = R.A, B = R.B, mx = (A.x + B.x) / 2, mz = (A.z + B.z) / 2, sep = dist(A, B);
    /* máy quay sau lưng người chơi, nhìn về phía địch */
    const ang = Math.atan2(A.x - B.x, A.z - B.z), por = innerHeight > innerWidth; R.punch = Math.max(0, R.punch - 1 / 60 * 2.5);
    let dd = ((por ? 9.6 : 7.4) + sep * .55) * (1 - .14 * R.punch), tx = mx, tz = mz, ty = por ? 1.0 : 1.15, side = 2.6, hy = (por ? 5.0 : 3.7) + sep * .2;
    let cx, cz;
    if (R.ko) { tx = (R.ko.x * 2 + (R.ko === A ? B.x : A.x)) / 3; tz = (R.ko.z * 2 + (R.ko === A ? B.z : A.z)) / 3; ty = .7; hy = 2.3; const k = por ? 7.5 : 5.8; cx = tx + Math.cos(ang) * k + Math.sin(ang) * 1.5; cz = tz - Math.sin(ang) * k + Math.cos(ang) * 1.5; }
    else { cx = tx + Math.sin(ang) * dd * .8 + Math.cos(ang) * side; cz = tz + Math.cos(ang) * dd * .8 - Math.sin(ang) * side; }
    const sh = R.shake * (Math.random() - .5) * .6;
    camera.position.lerp(new THREE.Vector3(cx + sh, hy + sh, cz), R.started ? (R.ko ? .05 : .1) : 1);
    CAMT.lerp(new THREE.Vector3(tx, ty, tz), R.started ? .15 : 1); camera.lookAt(CAMT);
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
