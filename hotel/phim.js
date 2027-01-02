/* =====================================================================
   TRÌNH CHIẾU PHIM TƯƠNG TÁC "BỨC THƯ PHÒNG 203" (v9 · 27/12/2026)
   Đọc kịch bản ở phim-data.js, điều khiển cảnh 3D qua BKWorld.phimMo() (w-phim.js), nối với Ca trực, trò nhỏ, Hành trình.
   index.html gọi window.taoPhimUI(api) một lần. Máy không mở được 3D vẫn xem được: lời thoại, lựa chọn, bức thư trên nền ảnh.
   ===================================================================== */
window.taoPhimUI = function (A) {
  'use strict';
  const { THU, TAP, DEN } = window.BKPhim, { esc, speak, Voice, Snd, vib } = A, N = TAP.length;
  const BO = {}, VE = {};   // tín hiệu: bỏ qua đoạn phim này · rời phim
  const GIONG = { co: 1.22, lam: .92, lamgia: .74, ba: 1.02, batre: 1.18, ong: .72, be: 1.5, chiban: 1.12, anhho: .86, abao: 1.04, sep: .7, coao: 1.22, lamao: .92 };
  const CUNG = { lamao: 'lam', coao: 'co' };   // vai mặc đồ khác, cùng một người nên cùng giọng
  const TEN = { abao: 'Bạn', co: 'Cô gái áo vàng', ba: 'Bà', batre: 'Bà, hơn 20 năm trước', lam: 'Tiểu Lâm', lamao: 'Cậu khách trên tàu', coao: 'Cô gái', sep: 'Sếp Vương', lamgia: 'Ông Lâm', ong: 'Ông khách', laido: 'Bác lái đò', be: 'Em bé làng chài', chiban: 'Chị bán hàng', anhho: 'Anh họ' };
  const st = () => { const S = A.S; if (!S.phim || typeof S.phim !== 'object') S.phim = {}; const p = S.phim; p.xong = p.xong || {}; p.thu = p.thu || {}; return p; };
  const xong = n => !!st().xong[n], docDuoc = () => THU.filter((_, i) => st().thu[i + 1]).length;
  /** tập nên xem: tập đang dở, không thì tập đầu tiên chưa xong (0 = đã xem hết) */
  /** số tập đang chiếu (trọn bộ 12). Muốn tạm cất các tập cuối thì giảm số này ở đây và ở cuối index.html: tập chưa chiếu hiện "đang quay" */
  const CHIEU = Math.min(N, +window.BK_CHIEU || 12), dangChieu = n => n <= CHIEU || xong(n);
  const tapKe = () => { for (let n = 1; n <= CHIEU; n++) if (!xong(n)) return n; return 0; };
  const moKhoa = n => A.partFree(A.STORY[n - 1].part);
  const zh = s => `<span lang="zh-CN">${esc(s)}</span>`;
  const el = (c, h, t = 'div') => { const e = document.createElement(t); e.className = c; if (h != null) e.innerHTML = h; return e; };

  /* ---------- khung chiếu ---------- */
  const css = `
.ph{position:fixed;inset:0;z-index:72;color:#fff;overflow:hidden;touch-action:manipulation;user-select:none;-webkit-user-select:none;font-family:inherit}.ph[hidden]{display:none}
.ph>*{position:absolute}
body.ph-on .hud,body.ph-on .side,body.ph-on .zoom-pad,body.ph-on .dock,body.ph-on .spa-chip,body.ph-on .ca-chip,body.ph-on .evt-banner,body.ph-on .w-ov,body.ph-on .scene-tip,body.ph-on .arrive,body.ph-on .jcard,body.ph-on .inside,body.ph-on .place-menu,body.ph-on .drawer{display:none!important}
.ph-anhnen{inset:0;background:#0f1a30 center/cover no-repeat;filter:saturate(.9)}.ph-anhnen[hidden]{display:none}
.ph-vien{inset:0;pointer-events:none;background:linear-gradient(180deg,rgba(5,8,20,.62) 0,rgba(5,8,20,0) 17%,rgba(5,8,20,0) 62%,rgba(5,8,20,.72) 100%)}
.ph.xua .ph-vien{background:linear-gradient(180deg,rgba(40,20,5,.7) 0,rgba(90,50,10,.1) 20%,rgba(90,50,10,.1) 60%,rgba(30,14,4,.8) 100%),radial-gradient(ellipse at 50% 45%,rgba(255,196,110,.2) 30%,rgba(60,28,6,.62) 100%)}
.ph-bar{left:0;right:0;height:0;background:#05070f;transition:height .5s}.ph-bar.t{top:0}.ph-bar.b{bottom:0}
.ph-dau{left:0;right:0;top:0;padding:calc(10px + env(safe-area-inset-top)) 12px 0;display:flex;align-items:center;gap:8px;z-index:6}
.ph-dau b{font-size:14px;font-weight:800;text-shadow:0 1px 6px #000;flex:1;min-width:0;line-height:1.25}.ph-dau b small{display:block;font-weight:600;font-size:12px;opacity:.85}
.ph-dau button{border:0;border-radius:999px;background:rgba(5,8,20,.55);color:#fff;font:inherit;font-weight:700;font-size:13.5px;padding:0 14px;min-height:44px;cursor:pointer}
.ph-bb{max-width:min(300px,78vw);background:#fffdf5;color:#231a2b;border-radius:18px;padding:9px 14px 10px;text-align:center;transform:translate(-50%,-100%);box-shadow:0 6px 22px rgba(0,0,0,.35);opacity:0;transition:opacity .18s;z-index:4;pointer-events:none;width:max-content}
.ph-bb.on{opacity:1}.ph-bb::after{content:'';position:absolute;left:var(--d,50%);bottom:-9px;margin-left:-9px;border:9px solid transparent;border-top-color:#fffdf5;border-bottom:0}.ph-bb.khuat::after{display:none}
.ph-bb .z{display:block;font-size:27px;font-weight:800;line-height:1.25}.ph-bb.dai .z{font-size:22px}.ph-bb i{display:block;font-style:normal;color:#1E5AA8;font-weight:700;font-size:15px;line-height:1.35}.ph-bb em{display:block;font-style:normal;font-size:15px;line-height:1.35;text-wrap:balance}.ph-bb .v{font-size:17px;font-weight:700;line-height:1.35;text-wrap:balance}.ph-bb small{display:block;font-size:12px;font-weight:700;color:#7a6a86}
.ph-ke{left:20px;right:20px;bottom:calc(74px + env(safe-area-inset-bottom));text-align:center;font-size:20px;font-weight:700;line-height:1.4;text-shadow:0 2px 10px #000,0 0 3px #000;opacity:0;transition:opacity .25s;text-wrap:balance;z-index:4;pointer-events:none}.ph-ke.on{opacity:1}
.ph-chon{left:0;right:0;bottom:0;padding:26px 14px calc(16px + env(safe-area-inset-bottom));background:linear-gradient(180deg,rgba(5,8,20,0),rgba(5,8,20,.86) 26%);display:grid;gap:9px;justify-items:center;z-index:5}
.ph-chon>p{font-size:18px;font-weight:800;text-align:center;text-wrap:balance;margin:0 0 2px;max-width:440px}
.ph-chon .o{width:min(420px,100%);min-height:62px;border:0;border-radius:16px;background:#fffdf5;color:#231a2b;font:inherit;padding:8px 14px;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:12px;flex-wrap:wrap;box-shadow:0 4px 0 #c9bfa4}
.ph-chon .o:active{transform:translateY(3px);box-shadow:0 1px 0 #c9bfa4}.ph-chon .o span{font-size:25px;font-weight:800;line-height:1.2}.ph-chon .o i{font-style:normal;font-weight:700;color:#1E5AA8;font-size:16px}.ph-chon .o em{flex-basis:100%;font-style:normal;font-size:14.5px;line-height:1.3;display:none}.ph-chon.nghia .o em,.ph-chon .o.lo em{display:block}
.ph-chon .o.sai{background:#ffd9d2;box-shadow:0 4px 0 #cf9287}.ph-chon .o.dung{background:#c9f2d3;box-shadow:0 4px 0 #7db98d}
.ph-chon .pu{min-height:24px;font-size:15.5px;font-weight:700;color:#ffe08a;text-align:center;max-width:420px;line-height:1.35;text-wrap:balance}
.ph-lk{border:0;background:none;color:#dfe9ff;font:inherit;font-size:14.5px;font-weight:700;text-decoration:underline;text-underline-offset:3px;min-height:44px;padding:0 14px;cursor:pointer}
.ph-cham{width:92px;height:92px;margin:-46px 0 0 -46px;border:0;border-radius:50%;background:rgba(255,217,31,.2);cursor:pointer;z-index:5;padding:0}
.ph-cham::before,.ph-cham::after{content:'';position:absolute;inset:16px;border-radius:50%;border:4px solid #FFD91F;animation:phv 1.5s ease-out infinite}.ph-cham::after{animation-delay:.75s}@keyframes phv{0%{transform:scale(.55);opacity:1}100%{transform:scale(1.6);opacity:0}}
.ph-cham b{position:absolute;left:50%;top:96px;transform:translateX(-50%);white-space:nowrap;background:#FFD91F;color:#231a2b;border-radius:999px;padding:6px 14px;font:inherit;font-weight:800;font-size:16px}
.ph-chu{inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;opacity:0;transition:opacity .5s;pointer-events:none;z-index:4;padding:0 18px;background:radial-gradient(ellipse 90% 34% at 50% 50%,rgba(5,8,20,.62),rgba(5,8,20,0))}.ph-chu.on{opacity:1}
.ph-chu span{font-size:min(17vw,84px);font-weight:900;line-height:1.15;color:#FFD91F;text-shadow:0 4px 20px rgba(0,0,0,.6)}.ph-chu i{font-style:normal;font-size:23px;font-weight:700}.ph-chu em{font-style:normal;font-size:19px;font-weight:700;margin-top:2px}
.ph-den{inset:0;background:#04060d;opacity:0;pointer-events:none;transition:opacity .4s;z-index:7}.ph-den.on{opacity:1}.ph-den.ngay{transition:none}
.ph-tam{inset:0;z-index:8;overflow-y:auto;-webkit-overflow-scrolling:touch;display:flex;flex-direction:column;align-items:center;padding:calc(14px + env(safe-area-inset-top)) 14px calc(18px + env(safe-area-inset-bottom));background:#0c1326}
.ph-tam[hidden]{display:none}.ph-tam>*{width:min(460px,100%);flex:none}.ph-tam.giua{justify-content:safe center}
.ph-nut{display:block;width:100%;border:0;border-radius:16px;background:#FFD91F;color:#231a2b;font:inherit;font-size:18.5px;font-weight:900;min-height:56px;padding:10px 16px;cursor:pointer;box-shadow:0 4px 0 #b99700;text-align:center;margin-top:12px;line-height:1.25;text-decoration:none}.ph-nut:active{transform:translateY(3px);box-shadow:0 1px 0 #b99700}
.ph-nut.p{background:#25345c;color:#fff;box-shadow:0 4px 0 #121b36;font-size:16.5px;font-weight:800;min-height:50px}.ph-hang{display:grid;grid-template-columns:1fr 1fr;gap:10px}
/* bức thư */
.thu{position:relative;overflow:hidden;background:#f7eed7;color:#2a2740;border-radius:6px;padding:16px 14px 14px 26px;box-shadow:0 14px 40px rgba(0,0,0,.5);background-image:linear-gradient(90deg,transparent 17px,#e6a59b 17px,#e6a59b 18.5px,transparent 18.5px)}
.thu .d{position:relative;border-bottom:1.5px solid #b9cbd6;min-height:36px;padding:3px 2px 2px;line-height:1.2;transition:background .3s}
.thu .d .t{font-family:"BK Thu","Kaiti SC","KaiTi",serif;font-size:25px;line-height:1.25;letter-spacing:.5px;white-space:nowrap;display:block;transform-origin:0 50%}
.thu .d.kin .t{color:#6d6a80;opacity:.42}.thu .d.sang{background:linear-gradient(90deg,rgba(255,217,31,.55),rgba(255,217,31,.12))}.thu .d.ro .t{color:#1b2f7a}
.thu .d button{all:unset;display:block;width:100%;cursor:pointer;min-height:34px}.thu .d button:focus-visible{outline:3px solid #1E5AA8}
.thu .d small{display:none;font-size:14px;line-height:1.35;padding:0 0 5px;font-family:inherit}.thu .d small i{font-style:normal;color:#1E5AA8;font-weight:700;display:block}.thu .d.mo small{display:block}
.ph-tu{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:14px}.ph-tu button{border:2px dashed #8ea6d8;border-radius:14px;background:#182444;color:#fff;font:inherit;padding:7px 12px;min-width:74px;min-height:60px;cursor:pointer}.ph-tu b{display:block;font-size:22px;line-height:1.2}.ph-tu i{display:block;font-style:normal;color:#9fd0ff;font-weight:700;font-size:14px}.ph-tu em{display:block;font-style:normal;font-size:14px;visibility:hidden}.ph-tu .soi{border:2px solid #FFD91F;background:#2a3a68}.ph-tu .soi em{visibility:visible}
.ph-hoi{font-size:17.5px;font-weight:800;text-align:center;margin:12px 0 0;line-height:1.35;text-wrap:balance}.ph-hoi small{display:block;font-weight:600;font-size:14.5px;color:#bcd0f5}
.ph-dich{display:grid;gap:9px;margin-top:10px}.ph-dich button{border:0;border-radius:14px;background:#fffdf5;color:#231a2b;font:inherit;font-weight:700;font-size:16.5px;line-height:1.35;padding:11px 14px;min-height:52px;text-align:left;cursor:pointer;box-shadow:0 4px 0 #c9bfa4}.ph-dich .sai{background:#ffd9d2;opacity:.75}.ph-dich .dung{background:#c9f2d3}
.ph-mo{position:relative;height:100%;width:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px}
.ph-pho{display:block;width:100%;height:168px;object-fit:cover;border-radius:18px 18px 0 0}.ph-pho+.ph-viec{border-radius:0 0 18px 18px}@media (max-height:700px){.ph-pho{height:104px}}
.ph-viec{display:flex;gap:12px;align-items:center;background:#fff8e1;color:#2b2233;border-radius:18px;padding:12px 14px}.ph-viec img{flex:none;border-radius:50%;border:3px solid #FFD91F}.ph-viec small{font-size:13.5px;font-weight:800;color:#a3262b}.ph-viec p{font-size:18px;font-weight:800;line-height:1.35;margin-top:2px}.ph-hang .ph-nut{padding:10px 8px}
.ph-tap{position:relative;border-radius:18px;overflow:hidden;background:#16213f}.ph-tap img{display:block;width:100%;height:210px;object-fit:cover}.ph-tap .c{padding:12px 14px 14px}.ph-tap h3{font-size:21px;font-weight:900;line-height:1.25}.ph-tap h3 small{display:block;font-size:14px;font-weight:700;color:#FFD91F}.ph-tap p{font-size:16px;line-height:1.45;margin-top:4px}
.ph-kq{text-align:center;padding:4px 0 12px}.ph-kq h2{font-size:25px;font-weight:900}.ph-kq p{font-size:16px;line-height:1.45}.ph-cham12{display:flex;gap:4px;justify-content:center;margin:10px 0 2px}.ph-cham12 i{flex:1;max-width:30px;height:9px;border-radius:5px;background:#2b3a63}.ph-cham12 i.x{background:#FFD91F}
.ph-tapds{display:grid;gap:9px;margin-top:12px}.ph-tap img.quay{filter:saturate(.35) brightness(.72)}.ph-dq{font:700 12.5px/1.2 var(--UIF,system-ui);color:#9db1da;white-space:nowrap}.ph-tapds button{display:flex;align-items:center;gap:12px;border:0;border-radius:14px;background:#16213f;color:#fff;font:inherit;text-align:left;padding:8px;min-height:72px;cursor:pointer}.ph-tapds img{width:78px;height:62px;border-radius:9px;object-fit:cover;flex:none}.ph-tapds .kh img{filter:grayscale(1) brightness(.5)}.ph-tapds b{display:block;font-size:16.5px;line-height:1.25}.ph-tapds small{display:block;font-size:13.5px;color:#bcd0f5;line-height:1.35}.ph-tapds .n{flex:1}.ph-tapds u{text-decoration:none;font-size:20px;padding-right:6px}.ph-tapds .dang{outline:2.5px solid #FFD91F}
.ph-ten{position:absolute;left:0;right:0;bottom:calc(26px + env(safe-area-inset-bottom));text-align:center;padding:0 22px;display:flex;flex-direction:column;align-items:center;gap:4px}.ph-ten b{font-size:clamp(34px,10.5vw,52px);font-weight:900;line-height:1.08;text-shadow:0 4px 26px rgba(0,0,0,.6)}.ph-ten span{font-size:24px;color:#FFD91F;letter-spacing:.12em;margin-top:6px}.ph-ten i{font-style:normal;font-size:15px;color:#cfe0ff}.ph-ten p{font-size:18px;line-height:1.4;max-width:22em;margin:12px 0 16px;text-wrap:balance}.ph-ten .ph-nut{width:min(340px,100%)}.ph-ten small{font-size:14px;color:#bcd0f5;margin-top:8px}
.ph-bb .z.kin{letter-spacing:.06em}
.ph-khung{position:absolute;left:50%;top:44%;width:min(290px,74vw);transform:translate(-50%,-50%) rotate(-3deg);background:#fffdf5;color:#231a2b;padding:10px 10px 12px;border-radius:4px;box-shadow:0 18px 50px rgba(0,0,0,.6);z-index:5;text-align:center;animation:phA .5s cubic-bezier(.2,1.3,.4,1)}@keyframes phA{from{transform:translate(-50%,-30%) rotate(8deg) scale(.7);opacity:0}}.ph-khung img{display:block;width:100%;aspect-ratio:4/3;object-fit:cover;filter:sepia(.45) contrast(1.04)}.ph-khung b{display:block;font-size:26px;margin-top:6px}.ph-khung i{font-style:normal;color:#1E5AA8;font-weight:700}
@media (max-height:500px) and (orientation:landscape){.ph-ke{bottom:26px}.ph-chon{grid-template-columns:1fr 1fr;padding:22px 16px 6px;gap:7px 12px}.ph-chon>p,.ph-chon .pu,.ph-chon .ph-lk{grid-column:1/-1}.ph-chon>p{font-size:16px;max-width:none}.ph-chon .o{min-height:52px;padding:5px 12px}.ph-chon .o span{font-size:22px}.ph-chon .pu{min-height:0;max-width:none}.ph-chon .pu:not(:empty)+.ph-lk{display:none}
.ph-tam.giua:has(.ph-duoi){flex-direction:row;justify-content:center;align-items:flex-start;gap:20px}.ph-tam.giua:has(.ph-duoi)>*{width:calc(50% - 10px)}.ph-duoi{position:sticky;top:0}.thu{padding-top:8px;padding-bottom:6px}.thu .d{min-height:27px;padding:0 2px}.thu .d button{min-height:26px}.thu .d .t{font-size:20px}}
@media (min-width:760px) and (min-height:501px){.ph-ke{font-size:24px;bottom:90px}.ph-tap img{height:240px}}
@media (max-height:660px){.thu .d{min-height:29px;padding:1px 2px}.thu .d .t{font-size:20.5px}.thu .d button{min-height:28px}.ph-tap img{height:150px}.ph-tu button{min-height:52px;padding:4px 10px}}
.ph-manh{position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);z-index:5;text-align:center;padding:0 14px;color:#fff;text-shadow:0 2px 10px #000}.ph-manh p{font-size:17px;font-weight:800;margin:0 0 12px}.ph-o4{display:flex;justify-content:center;gap:8px}.ph-o4>span{flex:0 1 82px;min-width:0;border-radius:14px;padding:10px 4px 9px;background:rgba(12,19,38,.82);border:2px dashed rgba(190,208,245,.55);text-shadow:none}.ph-o4 b{display:block;font-size:30px;line-height:1.15;font-weight:900;color:#8fa3cf;white-space:nowrap}.ph-o4 i{display:block;font-style:normal;font-size:14.5px;font-weight:800;margin-top:3px;color:#cfdcf7}.ph-o4 em{display:block;font-style:normal;font-size:13.5px;font-weight:700;color:#a9bbe2}.ph-o4 .x{background:#fffdf5;border:2px solid #FFD91F}.ph-o4 .x b{color:#c8102e}.ph-o4 .x i{color:#1E5AA8}.ph-o4 .x em{color:#3a3145}.ph-o4 .moi{animation:phO .7s cubic-bezier(.2,1.5,.4,1) .55s both}@keyframes phO{from{transform:rotateY(90deg) scale(.7);opacity:.2}}
@media (prefers-reduced-motion:reduce){.ph-cham::before,.ph-cham::after,.ph-khung,.ph-o4 .moi{animation:none}}
@font-face{font-family:"BK Thu";src:url(phim/thu.woff2) format("woff2");font-display:swap}`;
  document.head.appendChild(el('', css.replace(/\n/g, ''), 'style'));
  const R = el('ph'); R.hidden = true; R.setAttribute('role', 'dialog'); R.setAttribute('aria-modal', 'true'); R.setAttribute('aria-label', 'Phim tương tác Bức thư phòng 203');
  R.innerHTML = '<div class="ph-anhnen" hidden></div><div class="ph-vien"></div><div class="ph-dau"><b></b><button type="button" class="ph-bo">Bỏ qua ⏭</button><button type="button" class="ph-ra" aria-label="Rời phim, về khách sạn">✕</button></div><div class="ph-bb"></div><div class="ph-ke" aria-live="polite"></div><div class="ph-chu"></div><div class="ph-den on ngay"></div><div class="ph-tam" hidden></div>';
  document.body.appendChild(R); const $ = c => R.querySelector(c), bb = $('.ph-bb'), ke = $('.ph-ke'), chu = $('.ph-chu'), den = $('.ph-den'), tam = $('.ph-tam'), nenAnh = $('.ph-anhnen');

  /* ---------- đồng hồ riêng: dừng khi chuyển tab, tăng tốc được khi kiểm thử ---------- */
  let mo = false, dungLai = false, P = null, toc = 1, raf = 0, cuoi = 0, dem = [], tiep = null, bo = 0, tapN = 0, bbAi = null, chamAi = null, dangChon = false;
  function nhip(t) {
    raf = mo ? requestAnimationFrame(nhip) : 0; const dt = dungLai ? 0 : Math.min(.25, cuoi ? (t - cuoi) / 1000 : 0) * toc; cuoi = t;
    for (let i = dem.length - 1; i >= 0; i--) { const d = dem[i]; d.s -= dt; if (d.s <= 0) { dem.splice(i, 1); d.f(); } }
    datBB(); if (chamAi) { const p = P ? P.diem(chamAi.p) : { x: .5, y: .5 }; chamAi.e.style.left = Math.max(chamAi.le, Math.min(innerWidth - chamAi.le, p.x * innerWidth)) + 'px'; chamAi.e.style.top = Math.max(110, Math.min(innerHeight - 170, p.y * innerHeight)) + 'px'; }
  }
  const huy = () => { if (bo) throw bo === 2 ? VE : BO; };
  /** chờ s giây; cham = true thì chạm màn hình là đi tiếp */
  function cho(s, cham) { return new Promise(r => { const d = { s, f: () => { if (tiep === d) tiep = null; r(); } }; dem.push(d); if (cham) tiep = d; }).then(huy); }
  function quaLuon() { if (tiep) tiep.s = 0; }
  R.addEventListener('pointerdown', e => { Snd.unlock(); if (!e.target.closest('button,a,.ph-tam,.ph-chon')) quaLuon(); });
  addEventListener('keydown', e => { if (mo && tam.hidden && !dangChon && (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowRight') && !/BUTTON|A/.test((document.activeElement || {}).tagName || '')) { e.preventDefault(); quaLuon(); } });
  function thoat(k) { bo = k; dem.forEach(d => { d.s = 0; }); if (dangChon && dangChon.huy) dangChon.huy(); }
  $('.ph-bo').onclick = () => { Snd.play('ui'); thoat(1); };
  $('.ph-ra').onclick = () => { Snd.play('ui'); thoat(2); };

  let ghiTieng = null;   // tools/phim/quay.js gắn vào để biết tiếng nào kêu lúc nào khi quay video
  /* ---------- tiếng động: mưa tự tổng hợp, còn lại dùng nhạc cụ của game ---------- */
  const Tieng = (() => {
    let m = null;
    function mua(on) {
      const ac = Snd.ac; if (!ac || !on) { if (m) { const x = m; m = null; try { x.g.gain.setTargetAtTime(0, x.ac.currentTime, .5); setTimeout(() => x.n.stop(), 2500); } catch (e) {} } return; }
      if (m) return; try { const b = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate), d = b.getChannelData(0); let a = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; a = a * .86 + w * .14; d[i] = a * 1.4 + (Math.random() < .0012 ? w * .6 : 0); } for (let i = 0; i < 4000; i++) { const k = i / 4000; d[i] = d[i] * k + d[d.length - 4000 + i] * (1 - k); }
        const n = ac.createBufferSource(); n.buffer = b; n.loop = true; n.loopEnd = 3 - 4000 / ac.sampleRate; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = .35; const g = ac.createGain(); g.gain.value = 0; n.connect(f); f.connect(g); g.connect(Snd.ra); n.start(); g.gain.setTargetAtTime(.17, ac.currentTime, .8); m = { n, g, ac }; } catch (e) { m = null; }
    }
    const E = f => Snd.lam(f);
    const K = {
      mua: () => mua(true), set: () => E((x, e, t) => { e.thump(e.sfx, t + .15, .34, 72, 26, 1.5); e.whoosh(e.sfx, t + .1, 1.7, .09, 420, 70, .5); }),
      cua: () => E((x, e, t) => { e.thump(e.sfx, t, .13, 160, 70, .16); e.chime(e.sfx, 84, t + .12, .04, 1.4); e.chime(e.sfx, 91, t + .26, .035, 1.6); }), den: () => E((x, e, t) => { e.mo(e.sfx, t, .09, 2100); e.chime(e.sfx, 79, t + .1, .03, 2.2); }),
      thu: () => E((x, e, t) => { e.whoosh(e.sfx, t, .28, .05, 3200, 1800, .8); e.whoosh(e.sfx, t + .22, .2, .035, 2400, 3600, .8); }), xong: () => E(x => x.win()), chuong: () => E((x, e, t) => { e.chime(e.sfx, 72, t, .06, 3); e.thump(e.sfx, t, .12, 240, 90, .12); [96, 101, 93].forEach((m2, i) => e.chime(e.sfx, m2, t + .04 + i * .05, .03, .5)); }),
      song: () => E((x, e, t) => { for (let i = 0; i < 5; i++) e.whoosh(e.sfx, t + i * 2.7, 2.6, .045, 260, 620, .5); }),
      coi: () => { const ac = Snd.ac; if (!ac) return; try { const t = ac.currentTime + .02, g = ac.createGain(), f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 520; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.15, t + .16); g.gain.setValueAtTime(.15, t + 1.25); g.gain.exponentialRampToValueAtTime(.0008, t + 2.7); for (const h of [98, 123.5, 196.5]) { const o = ac.createOscillator(); o.type = 'triangle'; o.frequency.value = h; o.connect(f); o.start(t); o.stop(t + 2.8); } f.connect(g); g.connect(Snd.ra); } catch (e) {} },
      dienthoai: () => E((x, e, t) => { for (let r = 0; r < 2; r++) for (let i = 0; i < 14; i++) e.chime(e.sfx, i % 2 ? 88 : 84, t + r * 1.1 + i * .045, .03, .16); }), xe: () => E((x, e, t) => { e.whoosh(e.sfx, t, 2, .09, 220, 420, .7); e.whoosh(e.sfx, t + 1.9, .7, .06, 1800, 500, .8); }), no: () => Snd.boom()
    };
    return { phat: k => { if (ghiTieng) ghiTieng('tieng', k); if (K[k]) K[k](); }, mua: on => { if (ghiTieng && !on) ghiTieng('tieng', 'tanh'); mua(on); } };
  })();

  /* ---------- giọng diễn viên: mp3 thu sẵn trong phim/giong/ (tools/phim/giong.py); câu tiếng Trung chưa có tệp thì máy đọc bằng giọng của điện thoại.
     Tiếng Việt: chỉ bà có giọng (tools/phim/giong_viet.py), câu chưa có tệp thì để im, KHÔNG dùng giọng máy của điện thoại ---------- */
  const Giong = (() => {
    const B = window.BKGiong || {}, tho = {}, kho = {}; let chay = null, lan = 0;
    const tim = (ai, z) => B[(CUNG[ai] || ai) + '|' + z], url = b => 'phim/giong/' + b[0];
    const tai = b => tho[b[0]] || (tho[b[0]] = fetch(url(b)).then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); }).catch(() => { delete tho[b[0]]; return null; }));
    const giai = (b, ac) => kho[b[0]] || (kho[b[0]] = tai(b).then(a => a && new Promise((r, x) => ac.decodeAudioData(a.slice(0), r, x))).catch(() => null).then(d => { if (!d) delete kho[b[0]]; return d; }));
    function dung() { lan++; if (!chay) return; const c = chay; chay = null; clearTimeout(c.h); Snd.duck(false); try { c.n.onended = null; c.n.stop ? c.n.stop() : c.n.pause(); } catch (e) {} }
    /** đọc câu z bằng giọng của vai; trả {giay, hinh} (hình = khẩu hình) hoặc null khi chưa có tệp. o.xa: gọi vọng từ xa; o.ep: đọc cả khi tắt tiếng */
    async function phat(ai, z, o = {}) {
      const b = tim(ai, z); if (!b) return null; dung(); Voice.stop(); const l = lan, ac = Snd.ac, kq = { giay: b[1], hinh: b[2] }; if (ghiTieng) ghiTieng('giong', b[0], !!o.xa);
      if (!ac) { if (o.ep) { const a = new Audio(url(b)); chay = { n: a, h: 0 }; a.onended = () => { chay = null; }; a.play().catch(() => { chay = null; }); } return kq; }
      const d = await Promise.race([giai(b, ac), new Promise(r => setTimeout(r, 1500))]); if (l !== lan) return kq; if (!d) return null;
      try {
        const n = ac.createBufferSource(), g = ac.createGain(); n.buffer = d; g.gain.value = o.xa ? .95 : 1.25; n.connect(g);
        if (o.xa) { const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1300; f.Q.value = .45; g.connect(f); f.connect(Snd.ra); for (const [s, k] of [[.21, .34], [.47, .17], [.8, .08]]) { const t = ac.createDelay(1), v = ac.createGain(); t.delayTime.value = s; v.gain.value = k; f.connect(t); t.connect(v); v.connect(Snd.ra); } } else g.connect(Snd.ra);
        const me = chay = { n, h: 0 }; Snd.duck(true); n.onended = () => { if (chay === me) { chay = null; Snd.duck(false); } }; n.start();
      } catch (e) { return null; }
      return kq;
    }
    return { phat, dung, co: (ai, z) => !!tim(ai, z), get ban() { return !!chay; }, sam(ops) { for (const o of ops) { const k = o[0] === 'noi' || o[0] === 'kin' || o[0] === 'viet' ? [[o[1], o[2]]] : o[0] === 'ke' ? (o[2] ? [[o[2], o[1]]] : []) : o[0] === 'chon' ? o[2].map(c => ['abao', c[0]]) : o[0] === 'chu' ? [['dan', o[1]]] : (o[0] === 'cham' && o[3]) ? [['dan', o[3][0]]] : []; for (const [a, z] of k) { const b = tim(a, z); if (b) tai(b); } } } };
  })();
  /** đọc một từ, một câu mẫu: ưu tiên giọng thu sẵn */
  function doc(z, ai, ep, o) { Giong.phat(ai || 'dan', z, { ep }).then(k => { if (!k) speak(z, !!ep, o); }); }
  /** khẩu hình cho câu tiếng Việt (không có tiếng): mỗi chữ một nhịp theo nguyên âm chính */
  function mieng(t, dai) {
    const tu = t.split(/\s+/), ds = []; let g = .05; for (const w of tu) { const k = w.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), v = (k.match(/[aeiouy]/) || ['e'])[0].replace('y', 'i'); if (/^[mbpv]/.test(k)) ds.push([g, 'm']); ds.push([g + .05, v]); g += .2; if (/[.,!?…]/.test(w)) { ds.push([g, 'm']); g += .26; } } ds.push([g, 'm']);
    const k = Math.min(1, dai * .82 / g); return { giay: g * k, hinh: ds.map(x => [x[0] * k, x[1]]) };
  }

  /* ---------- bong bóng lời ---------- */
  function datBB() {
    if (!bbAi) return; const p = P && P.diem(bbAi), w = bb.offsetWidth, h = bb.offsetHeight, W = innerWidth, H = innerHeight, duoi = dangChon ? H - (R.querySelector('.ph-chon') ? R.querySelector('.ph-chon').offsetHeight : 0) - 8 : H * .8;
    const thay = p && p.thay, x = thay ? p.x * W : W / 2, y = thay ? p.y * H : H * .36, bx = Math.max(w / 2 + 10, Math.min(W - w / 2 - 10, x)), by = Math.max(h + 64, Math.min(duoi, y - 10));
    bb.style.left = bx + 'px'; bb.style.top = by + 'px'; bb.style.setProperty('--d', Math.max(20, Math.min(w - 20, x - bx + w / 2)) + 'px'); bb.classList.toggle('khuat', !thay);
  }
  function hienBB(ai, h, dai) { bbAi = ai; bb.innerHTML = h; bb.classList.toggle('dai', !!dai); datBB(); bb.classList.add('on'); }
  function anBB() { bb.classList.remove('on'); bbAi = null; }
  const giay = (s, k) => Math.max(1.5, [...s].length * k + .7);
  /** nét mặt, cử chỉ đi cùng câu nói; hết câu thì buông tay, nét mặt giữ thêm một nhịp */
  function dien(ai, o, s) { if (!P || !P.co(ai)) return () => {}; if (o.m) P.mat(ai, o.m, s + 1.6); if (o.c) P.cu(ai, o.c); return () => { if (!P || !P.co(ai)) return; P.imNoi(ai); if (o.c) P.cu(ai, null); }; }
  async function noi(ai, z, py, vi, o = {}, them) {
    const co = P && P.diem(ai), ten = co ? '' : `<small>${esc(TEN[ai] || '')}</small>`, doc1 = o.kin ? `<span class="z kin">${esc(o.kin)}</span>${/^\?/.test(o.kin) ? '<em>Bạn chưa hiểu câu này</em>' : ''}` : `<span class="z" lang="zh-CN">${esc(z)}</span><i>${esc(py)}</i><em>${esc(vi)}</em>`, xem = o.kin ? 1.6 : giay(vi, .055);
    const g = await Giong.phat(ai, z, { xa: o.xa }); huy(); hienBB(ai, ten + doc1, (o.kin || z).length > 9);
    if (!g && !o.kin) speak(z, false, { pitch: GIONG[ai] || 1, rate: z.length <= 4 ? .72 : .8 });
    const dai = g ? g.giay : [...z].length * .34 + .3, het = dien(ai, o, dai); if (P && P.co(ai)) P.noi(ai, dai, g ? g.hinh : mieng(py || vi || z, dai).hinh);
    try { await cho(Math.max(xem, dai + .55) + (them || 0), true); if (!g && Voice.busy && !bo) await cho(.7, true); } finally { Giong.dung(); het(); anBB(); }
  }

  /* ---------- lệnh phim ---------- */
  const W = () => A.W();
  const ksht = { o: [] };
  function cuaSo() { const w = W(); if (w && P) { w.setRooms(ksht.o.map(i => ({ idx: i, occ: true }))); w.sonPhong(); } }
  async function toiMan(on, s) { den.classList.remove('ngay'); den.style.transitionDuration = (s || .4) / toc + 's'; den.classList.toggle('on', on); await cho(s || .4); }
  const L = {
    async canh(noi2, o = {}) {
      if (!P && A.dang3D()) { nenAnh.hidden = true; den.classList.add('on'); ke.textContent = 'Phố Bãi Cháy đang lên đèn…'; ke.style.zIndex = 8; ke.classList.add('on'); for (let k = 0; k < 150 && A.dang3D(); k++) await cho(.2); ke.classList.remove('on'); ke.style.zIndex = ''; }
      if (!P) moP();   // phố dựng xong trong lúc người chơi đang đọc thư
      await toiMan(true, .3); anBB(); ke.classList.remove('on'); R.classList.toggle('xua', !!o.xua); if (!o.mua) Tieng.mua(false);
      if (P) { P.xoa(); P.gio(o.gio == null ? 12 : o.gio); P.datMua(o.mua || 0, true); P.F.dan = !!o.dan; P.F.cua = o.cua || 0; if (o.dien != null) P.dien(o.dien); ksht.o = (o.den || []).slice(); const w = W(); if (o.ks) w.setState(Object.assign({ staff: 0 }, o.ks)); cuaSo(); if (noi2 === 'phong') P.phong(true, o.bui, o.sang == null ? 1 : o.sang, o.aomua); if (noi2 === 'thuyen') P.thuyen(o.x, o.z, o.goc, o.v); }
      canhMoi = true;
    },
    dat(id, x, z, g, o) { if (P) P.dat(id, x, z, g, o || {}); }, di(id, x, z, v) { if (P) hua[id] = P.di(id, x, z, v); },
    async doi(...ids) { if (!P) return; const het = cho(7); het.catch(() => {}); await Promise.race([Promise.all(ids.map(i => hua[i])), het]); huy(); },
    quay(id, g) { if (P) P.quay(id, g); }, lam(id, k, s) { if (P) P.lam(id, k, s); },
    may(p, l, f, o = {}) { if (!P) return; const c = A.REDUCED ? Object.assign({}, o, { p: null, l: null, s: 0 }) : o; P.may(p, l, f, c); if (canhMoi) { canhMoi = false; return toiMan(false, .45); } }, lia(p, l, s, f, v) { if (P) P.lia(p, l, A.REDUCED ? .01 : s, f, v); },
    mat(id, k, s) { if (P) P.mat(id, k, s); }, cu(id, k) { if (P) P.cu(id, k); }, nhin(id, ai) { if (P) P.nhin(id, ai); }, cui(id, a) { if (P) P.cui(id, a); }, nghieng(id, a) { if (P) P.nghieng(id, a); },
    /** lời dẫn; ai: người kể bằng giọng thu sẵn (chỉ bà có giọng Việt), chưa có tệp tiếng thì chỉ hiện chữ */
    async ke(t, ai) { sang(); const g = ai && await Giong.phat(ai, t); huy(); ke.textContent = t; ke.classList.add('on'); try { await cho(Math.max(giay(t, .058), g ? g.giay + .35 : 0), true); } finally { if (g) Giong.dung(); } ke.classList.remove('on'); await cho(.12); },
    async viet(ai, t, o = {}) { sang(); const g = await Giong.phat(ai, t, { xa: o.xa }); huy(); const s = Math.max(giay(t, .062), g ? g.giay + .45 : 0), k = g && g.hinh.length ? g : mieng(t, s), het = dien(ai, o, k.giay); if (P && P.co(ai)) P.noi(ai, k.giay, k.hinh); const co = P && P.diem(ai); hienBB(ai, `${co ? '' : `<small>${esc(TEN[ai] || '')}</small>`}<span class="v">${esc(t)}</span>`); try { await cho(s, true); } finally { if (g) Giong.dung(); het(); anBB(); } },
    async noi(ai, z, py, vi, o) { sang(); await noi(ai, z, py, vi, o); }, async kin(ai, z, hien, o) { sang(); await noi(ai, z, '', '', Object.assign({ kin: hien }, o)); },
    async nghi(s) { sang(); await cho(s, s > 1.5); }, tieng(k) { if (!bo) Tieng.phat(k); }, async set() { sang(); if (P) { P.chop(); P.rung(.8); } Tieng.phat('set'); await cho(.5); },
    dien(k, s) { if (P) P.dien(k, s && s / toc); }, dentay(id, on) { if (P) P.denTay(id, on); },
    den(i, on) { ksht.o = ksht.o.filter(x => x !== i); if (on) ksht.o.push(i); cuaSo(); }, denphong(on) { if (P) P.denPhong(on); }, gio(h) { if (P) P.gio(h); }, mua(k) { if (P) P.datMua(k); if (!k) Tieng.mua(false); }, cua(k) { if (P) P.F.cua = k; },
    ks(o) { if (P) { W().setState(Object.assign({ staff: 0 }, o)); cuaSo(); } }, xe(x, d) { if (P) P.xe(x, d); },
    fx(k, a, b2, c, d) { if (!P || A.REDUCED && k !== 'phaohoa') return; if (k === 'sang') P.lapLanh(a, b2, c, 26); else if (k === 'giay') { const o = P.F.S < 12 ? [a, b2 - 80, c] : [a, b2, c]; P.giay(o[0], o[1], o[2], 70); } else if (k === 'tim') P.tim(a); else if (k === 'chuong') P.chuong(2.4); else if (k === 'phaohoa') { P.F.khiNo = () => { if (Math.random() < .4) Tieng.phat('no'); }; P.phaoHoa(a, 4, 24, 62, 20); } },
    async chu(z, py, vi) { sang(); chu.innerHTML = `<span lang="zh-CN">${esc(z)}</span><i>${esc(py)}</i><em>${esc(vi)}</em>`; chu.classList.add('on'); doc(z, 'dan', false, { rate: .72 }); Snd.starUp(); await cho(3, true); chu.classList.remove('on'); await cho(.4); },
    async chuyen() { await toiMan(true, .5); }, async toi() { await toiMan(true, .9); await cho(.5); },
    async cham(p, nhan, w) {
      sang(); const b = el('ph-cham', `<b>${esc(nhan)}</b>`, 'button'); b.type = 'button'; b.setAttribute('aria-label', nhan); R.appendChild(b); chamAi = { p, e: b, le: Math.max(60, b.firstChild.offsetWidth / 2 + 12) };
      try { await new Promise((r, x) => { dangChon = { huy: r }; b.onclick = r; }); } finally { chamAi = null; dangChon = false; b.remove(); } huy();
      vib(25); if (w) { chu.innerHTML = `<span lang="zh-CN">${esc(w[0])}</span><i>${esc(w[1])}</i><em>${esc(w[2])}</em>`; chu.classList.add('on'); Snd.discover(); doc(w[0], 'dan', false, { rate: .72 }); await cho(1.7, true); chu.classList.remove('on'); }
    },
    /** câu cậu Lâm hét trên tàu: mỗi vài tập nghe ra thêm một mảnh */
    async manh(n) { sang(); const k = el('ph-manh', `<p>${n > 3 ? 'Đủ rồi! Câu của bà' : 'Câu của bà'}</p>${o4(n, 1)}`); R.appendChild(k); try { Snd.discover(); vib([20, 40, 20]); await cho(1.3); const g = await (n > 3 ? Giong.phat('lam', '我一定回来！', { xa: 1 }) : Giong.phat('ba', MANHBA)); await cho(Math.max(n > 3 ? 3.4 : 2.6, g ? g.giay + .7 : 0), true); } finally { k.remove(); } },
    async anh(t, w) { sang(); const k = el('ph-khung', `<img src="phim/anh.webp" alt="Tấm ảnh cũ: bà hồi trẻ đứng cạnh một người khách đeo kính, trước cửa nhà nghỉ"><b lang="zh-CN">${esc(w[0])}</b><i>${esc(w[1])} · ${esc(w[2])}</i>`); R.appendChild(k); try { doc(w[0], 'dan', false, { rate: .72 }); ke.textContent = t; ke.classList.add('on'); await cho(4.2, true); } finally { k.remove(); ke.classList.remove('on'); } },
    async chon(th, ds, pu) {
      sang(); const e = el('ph-chon'), thu = ds.map((d, i) => ({ d, i })); for (let i = thu.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [thu[i], thu[j]] = [thu[j], thu[i]]; }
      e.innerHTML = `<p>${esc(th)}</p>${thu.map(t => `<button type="button" class="o" data-i="${t.i}"><span lang="zh-CN">${esc(t.d[0])}</span><i>${esc(t.d[1])}</i><em>${esc(t.d[2])}</em></button>`).join('')}<div class="pu" role="status"></div><button type="button" class="ph-lk">💡 Xem nghĩa</button>`;
      R.appendChild(e); let sai = 0; e.querySelector('.ph-lk').onclick = ev => { e.classList.add('nghia'); ev.target.style.visibility = 'hidden'; };
      try {
        await new Promise(r => { dangChon = { huy: r }; e.querySelectorAll('.o').forEach(b => { b.onclick = () => { if (b.disabled) return; const i = +b.dataset.i; b.classList.add('lo'); if (i) doc(ds[i][0], 'abao', false, { pitch: GIONG.abao });
          if (i) { sai++; b.disabled = true; b.classList.add('sai'); Snd.play('hurt', .6); vib([30, 30, 30]); e.querySelector('.pu').textContent = pu[i - 1] || pu[0]; if (P) P.lam('abao', 'nhay', .5); return; }
          b.classList.add('dung'); e.querySelectorAll('.o').forEach(x => { x.disabled = true; }); Snd.coin(2); vib(25); setTimeout(r, 550 / toc); }; }); });
      } finally { dangChon = false; e.remove(); } huy(); const p = st(); p.dung = (p.dung || 0) + (sai ? 0 : 1); p.hoi = (p.hoi || 0) + 1;
      await noi('abao', ds[0][0], ds[0][1], ds[0][2], { m: 'vui' }, -.3);
    },
    /* màn tên phim: che lúc phố đang dựng, một cái chạm để trình duyệt cho phát tiếng */
    async moMan() {
      const T = TAP[tapN - 1]; tam.className = 'ph-tam giua'; tam.style.background = `linear-gradient(180deg,rgba(9,13,28,.05) 30%,rgba(9,13,28,.55) 62%,#0a0f20 92%),#0a0f20 url(phim/${tapN === 1 ? 'ten' : 'tap' + tapN}.webp) 50% 0/cover no-repeat`;
      tam.innerHTML = `<div class="ph-ten"><b>Bức thư phòng 203</b><span lang="zh-CN">二零三号房的信</span><i>èr líng sān hào fáng de xìn</i><p>${esc(T.moc)}</p><button type="button" class="ph-nut">▶ Xem tập ${tapN}</button><small>🔊 Bật tiếng lên nhé</small>${tapN === 1 && !st().xong[1] ? '<button type="button" class="ph-lk" id="phDao">🏙️ Dạo phố trước, xem phim sau</button>' : ''}</div>`; tam.hidden = false; den.classList.remove('on'); const dao = tam.querySelector('#phDao'); if (dao) dao.onclick = () => { Snd.unlock(); Snd.play('ui'); thoat(2); };
      const n = tam.querySelector('button'); try { n.focus({ preventScroll: true }); } catch (e) {} await new Promise(r => { dangChon = { huy: r }; n.onclick = r; }); dangChon = false; huy(); Snd.unlock(); Snd.play('ui'); if (P === null && !A.dang3D()) moP();
      den.classList.remove('ngay'); den.classList.add('on'); await cho(.45); tam.hidden = true; tam.style.background = '';
    },
    /* bức thư hiện ra, người chơi đọc được chữ đầu tiên */
    async moThu() {
      tam.className = 'ph-tam giua'; tam.style.background = '#070a14'; tam.innerHTML = `<div>${toThu(0, { mo: 1 })}</div><p class="ph-hoi" style="min-height:52px"></p><button type="button" class="ph-lk" style="align-self:center">Đã biết tiếng Trung? Chọn trình độ</button>`; canThu(); tam.hidden = false; den.classList.remove('on'); Tieng.phat('mua');
      const h = tam.querySelector('.ph-hoi'), lk = tam.querySelector('.ph-lk'); if (A.S.phim.xong[1] || A.S.placed) lk.style.visibility = 'hidden';
      let chonTD = false; lk.onclick = () => { chonTD = true; thoat(2); setTimeout(A.chonTrinhDo, 350); };
      const noiCau = async (t, s) => { h.innerHTML = t; await cho(s, true); };
      await noiCau('Mười hai dòng. Cả nhà không ai đọc được.', 2.6);
      h.innerHTML = 'Chạm vào chữ đang sáng.'; const d = tam.querySelector('.d'); d.classList.add('sang');
      await new Promise(r => { dangChon = { huy: r }; d.style.cursor = 'pointer'; d.onclick = r; tam.querySelector('.thu').onclick = r; }); dangChon = false; huy();
      Snd.unlock(); Tieng.phat('mua'); Snd.discover(); vib(25); doc('您好', 'dan', false, { rate: .7 }); d.classList.remove('kin'); d.classList.add('ro', 'mo'); d.querySelector('small').innerHTML = '<i>…nín hǎo!…</i>…xin chào!…';
      h.innerHTML = `${zh('您好')} nín hǎo<small>nghĩa là "xin chào"</small>`; await cho(2.6, true); await noiCau('Bạn vừa đọc được chữ đầu tiên.<small>Học tới đâu, bạn đọc được tới đó.</small>', 2.6);
      den.classList.remove('ngay'); den.classList.add('on'); await cho(.5); tam.hidden = true; tam.style.background = '';
    },
    /* cảnh kết: đọc to cả bức thư, mỗi dòng thành một chiếc đèn trời */
    async docThu() {
      sang();
      for (const [i, t] of THU.entries()) { if (P) P.denTroi([DEN[i]], 1.1, -1, 36, i); ke.innerHTML = `<span lang="zh-CN" style="display:block;font-size:1.15em">${esc(t.zh)}</span><span style="font-size:.86em">${esc(t.vi)}</span>`; ke.classList.add('on'); const g = await Giong.phat('lam', t.zh); huy(); if (!g) speak(t.zh, false, { rate: .86, pitch: .8 }); await cho(Math.max(2.4, g ? g.giay + .5 : [...t.zh].length * .27 + .7), true); if (!g && Voice.busy) await cho(.8, true); }
      ke.classList.remove('on');
    },
    ketPhim() {}
  };
  const MANHBA = '我……一定……回来。';
  function o4(n, moi) { return `<div class="ph-o4">${window.BKPhim.MANH.map(m => m.ok <= n ? `<span class="x${moi && m.ok === n ? ' moi' : ''}"><b lang="zh-CN">${esc(m.zh)}</b><i>${esc(m.py)}</i><em>${esc(m.vi)}</em></span>` : `<span><b>?</b><i>"${esc(m.nghe)}"</i><em>chưa rõ</em></span>`).join('')}</div>`; }
  /** xem xong tập n thì đã nghe ra mấy mảnh */
  const manhDuoc = n => { let k = 0; for (let i = 0; i < n; i++) for (const b of TAP[i].buoc) for (const o of b.phim || []) if (o[0] === 'manh') k = Math.max(k, o[1]); return k; };
  let hua = {}, canhMoi = false;
  function sang() { if (canhMoi) { canhMoi = false; den.classList.remove('on', 'ngay'); } }
  function moP() { P = W() ? W().phimMo() : null; nenAnh.hidden = !!P; if (!P) nenAnh.style.backgroundImage = `url(phim/tap${tapN}.webp)`; }
  async function chieu(ops) {
    bo = 0; hua = {}; moP(); A.Scene.setActive(true); $('.ph-bo').hidden = false; R.classList.remove('xua'); den.classList.add('on');
    Giong.sam(ops); try { for (const o of ops) { huy(); await (L[o[0]] || (() => {}))(...o.slice(1)); } }
    catch (e) { if (e !== BO && e !== VE) { console.error('phim', tapN, e); } if (e === VE) throw e; }
    finally { dem = []; tiep = null; dangChon = false; chamAi = null; anBB(); ke.classList.remove('on'); chu.classList.remove('on'); R.querySelectorAll('.ph-chon,.ph-cham,.ph-khung,.ph-manh').forEach(x => x.remove()); tam.hidden = true; tam.style.background = ''; Tieng.mua(false); Voice.stop(); Giong.dung(); $('.ph-bo').hidden = true; }
    bo = 0; den.classList.remove('ngay'); den.classList.add('on'); await cho(.35); R.classList.remove('xua');
  }
  function dongPhim(giu) { const w = W(); if (w && w.dangPhim) w.phimDong(); P = null; A.Scene.setActive(!giu); }   // giu: sắp mở màn che kín, cho phố nghỉ để máy mát

  /* ---------- bức thư ---------- */
  /** tờ thư 12 dòng; sang: dòng đang đọc (chưa đọc được), o.mo: màn mở đầu */
  function toThu(dong, o = {}) { const p = st(); return `<div class="thu">${THU.map((t, i) => { const n = i + 1, ro = !o.mo && p.thu[n] && n !== dong; return `<div class="d ${ro ? 'ro' : 'kin'}${n === dong ? ' sang' : ''}" data-d="${n}">${ro ? '<button type="button">' : ''}<span class="t" lang="zh-CN">${esc(t.zh)}</span><small>${ro ? `<i>${esc(t.py)}</i>${esc(t.vi)}` : ''}</small>${ro ? '</button>' : ''}</div>`; }).join('')}</div>`; }
  /** dòng dài thì nén ngang vừa khổ giấy, như chữ viết dồn cuối dòng */
  function canThu() { const f = () => tam.querySelectorAll('.thu .t').forEach(t => { t.style.display = 'inline-block'; t.style.transform = ''; const w = t.parentNode.clientWidth - 4, k = w / t.offsetWidth; if (k < 1) t.style.transform = `scaleX(${Math.max(.6, k)})`; }); f(); if (document.fonts && document.fonts.load) document.fonts.load('20px "BK Thu"', '您').then(() => { if (!tam.hidden) f(); }).catch(() => {}); }
  function ganThu() { tam.querySelectorAll('.thu .d.ro button').forEach(b => { b.onclick = () => { const d = b.parentNode, n = +d.dataset.d; d.classList.toggle('mo'); doc(THU[n - 1].zh, 'lam', true, { rate: .8 }); }; }); canThu(); }
  function docDong(n) {
    return new Promise(xongDoc => {
      const t = THU[n - 1]; tam.className = 'ph-tam giua'; tam.innerHTML = `<div>${toThu(n)}</div><div class="ph-duoi"></div>`; tam.hidden = false; tam.scrollTop = 0; den.classList.remove('on'); ganThu(); Tieng.phat('thu');
      const D = tam.querySelector('.ph-duoi'), soi = new Set();
      D.innerHTML = `<p class="ph-hoi">Dòng thứ ${n} hiện ra.<small>Chạm từng từ để soi nghĩa</small></p><div class="ph-tu">${t.tu.map((w, i) => `<button type="button" data-w="${i}"><b lang="zh-CN">${esc(w[0])}</b><i>${esc(w[1])}</i><em>${esc(w[2])}</em></button>`).join('')}</div><div class="ph-dich"></div>`;
      D.querySelectorAll('[data-w]').forEach(b => { b.onclick = () => { const i = +b.dataset.w; soi.add(i); b.classList.add('soi'); Snd.click(); doc(t.tu[i][0].replace(/…/g, '，'), 'dan', true, { rate: .75 }); if (soi.size === t.tu.length) setTimeout(hoi, 650 / toc); }; });
      let daHoi = false;
      function hoi() {
        if (daHoi) return; daHoi = true; D.querySelector('.ph-hoi').innerHTML = 'Vậy cả dòng nói gì?'; const ds = [t.vi, ...t.nhieu].map((v, i) => ({ v, i })).sort(() => Math.random() - .5), B = D.querySelector('.ph-dich');
        B.innerHTML = ds.map(x => `<button type="button" data-i="${x.i}">${esc(x.v)}</button>`).join(''); B.scrollIntoView({ block: 'end', behavior: A.REDUCED ? 'auto' : 'smooth' });
        B.querySelectorAll('button').forEach(b => { b.onclick = () => { if (+b.dataset.i) { b.classList.add('sai'); b.disabled = true; Snd.play('hurt', .6); vib([30, 30, 30]); return; } B.querySelectorAll('button').forEach(x => { x.disabled = true; }); b.classList.add('dung'); duoc(); }; });
      }
      function duoc() {
        const p = st(); p.thu[n] = 1; A.save(); Snd.starUp(); vib([25, 30, 60]); const d = tam.querySelector(`.d[data-d="${n}"]`); d.className = 'd ro mo'; d.innerHTML = `<button type="button"><span class="t" lang="zh-CN">${esc(t.zh)}</span><small><i>${esc(t.py)}</i>${esc(t.vi)}</small></button>`; ganThu(); speak(t.zh, true, { rate: .8 });
        setTimeout(() => { D.innerHTML = `<p class="ph-hoi">Bạn đọc được ${docDuoc()}/${N} dòng.</p><button type="button" class="ph-nut" id="phTiep">Tiếp ▶</button>`; D.querySelector('#phTiep').onclick = () => { Snd.play('ui'); Voice.stop(); xongDoc(); }; D.scrollIntoView({ block: 'end' }); }, 900 / toc);
      }
    });
  }

  /* ---------- màn giữa: ca trực, trò nhỏ ---------- */
  const anhTap = n => `phim/tap${n}.webp`;
  function man(h, giua) { tam.className = 'ph-tam' + (giua ? ' giua' : ''); tam.innerHTML = h; tam.hidden = false; tam.scrollTop = 0; den.classList.remove('on'); }
  function hoiCa(c, da) {
    return new Promise(r => {
      const can = c <= 6 || A.hasCard(), x = window.BKCa.CA[c - 1]; if (!da && can) return r('choi');
      man(`<div class="ph-kq"><h2>Ca trực ${c}: ${esc(x.vi)}</h2><p>${zh(x.zh)} <i style="font-style:normal;color:#9fd0ff">${esc(x.py)}</i></p><p>${da ? 'Bạn đã qua ca này rồi.' : 'Ca này cần thẻ tự học.'}</p></div><button type="button" class="ph-nut" data-r="qua">Xem tiếp chuyện ▶</button>${can ? '<button type="button" class="ph-nut p" data-r="choi">🛎️ Trực lại ca này</button>' : ''}`, 1);
      tam.querySelectorAll('[data-r]').forEach(b => { b.onclick = () => { Snd.play('ui'); r(b.dataset.r); }; });
    });
  }
  /** chưa qua ca: thử lại; trượt từ 2 lần thì cho xem tiếp chuyện, không ai bị kẹt ở giữa phim */
  function truotCa(c, lan) { return new Promise(r => { man(`<div class="ph-kq"><p style="font-size:44px;line-height:1.2">🛎️</p><h2>Chưa xong ca ${c}</h2><p>${lan > 1 ? 'Ca này khó thật. Bạn xem tiếp chuyện trước cũng được, ca trực vẫn chờ ở quầy.' : 'Khách vẫn đang đợi ở quầy.'}</p></div><button type="button" class="ph-nut" data-r="lai">🛎️ Thử lại ca ${c}</button>${lan > 1 ? '<button type="button" class="ph-nut p" data-r="qua">Xem tiếp chuyện ▶</button>' : ''}<button type="button" class="ph-lk" data-r="ve" style="align-self:center">🏙️ Ra phố</button>`, 1); tam.querySelectorAll('[data-r]').forEach(x => { x.onclick = () => { Snd.play('ui'); r(x.dataset.r); }; }); }); }
  function hoiTro(b) { return new Promise(r => { man(`<div class="ph-kq"><p style="font-size:44px;line-height:1.2">${b.tro === 'xiao' ? '🧹' : '♨️'}</p><h2>${esc(b.vi)}</h2><p>${zh(b.zh)} <i style="font-style:normal;color:#9fd0ff">${esc(b.py)}</i></p><p>${esc(b.loi)}</p></div><button type="button" class="ph-nut" data-r="choi">▶ Chơi</button><button type="button" class="ph-nut p" data-r="qua">Để sau, xem tiếp chuyện</button>`, 1); tam.querySelectorAll('[data-r]').forEach(x => { x.onclick = () => { Snd.play('ui'); r(x.dataset.r); }; }); }); }
  let choDong = null;
  /** mở trò trong khung rồi chờ người chơi quay lại */
  function moTro(f) { return new Promise(r => { choDong = r; an(); f(); }); }
  function troDong() { const f = choDong; if (!f) return false; choDong = null; hien(); den.classList.add('on', 'ngay'); f(); return true; }

  /* ---------- hết tập ---------- */
  function hetTap(n, moi) {
    return new Promise(r => {
      const c = A.STORY[n - 1], sau = n < N ? n + 1 : 0, t2 = sau && TAP[sau - 1], quay = sau && !dangChieu(sau), can = sau && !quay && !moKhoa(sau), mb = manhDuoc(n), v = A.viec ? A.viec(n) : null, viecNut = v ? `<img class="ph-pho" src="phim/pho.webp" alt="Phố Bãi Cháy nhìn từ trên cao" width="720" height="400"><div class="ph-viec"><img src="phim/ba.webp" alt="Bà" width="64" height="64"><div><small>Bà nhờ ngoài phố · +${v.xu} 🪙</small><p>“${esc(v.loi)}”</p></div></div>` : '';
      man(`<div class="ph-kq"><h2>${sau ? `Hết tập ${n}` : 'Bạn đã đọc hết bức thư'}</h2><div class="ph-cham12">${THU.map((_, i) => `<i class="${st().thu[i + 1] ? 'x' : ''}"></i>`).join('')}</div><p>${sau ? `Đọc được <b>${docDuoc()}/${N}</b> dòng thư` : 'Mười hai dòng tiếng Trung, tự bạn đọc, không cần ai dịch.'}${moi && moi.thuong ? `${sau ? ' ·' : '<br>'} ${moi.thuong}` : ''}</p>${mb && (mb < 4 || n === 9) ? `<p style="margin:10px 0 8px"><b>Câu của bà</b>: ${mb < 4 ? `nghe ra ${mb}/4 tiếng` : 'bạn hiểu trọn rồi'}</p>${o4(mb)}` : ''}</div>
        <div class="ph-tu" style="margin:0 0 14px">${c.words.map((w, i) => `<button type="button" class="soi" data-w="${i}"><b lang="zh-CN">${esc(w[0])}</b><i>${esc(w[1])}</i><em>${esc(w[2])}</em></button>`).join('')}</div>
        ${quay ? `<div class="ph-tap"><img src="${anhTap(sau)}" alt="" class="quay"><div class="c"><h3><small>Đang quay</small>Tập ${sau}. ${esc(t2.vi)}</h3><p>Trong lúc chờ, sếp Vương đang gọi cho bạn. Trả lời bằng chính giọng của mình nhé.</p></div></div>
        <button type="button" class="ph-nut" data-r="noi">📞 Nghe máy, nói tiếng Trung</button>${sau === 7 && !A.hasCard() ? '<button type="button" class="ph-nut p" data-r="the">🎫 Thẻ tự học</button><p style="font-size:13.5px;color:#bcd0f5;text-align:center;margin:-2px 0 10px;line-height:1.4">Thẻ mở ngay ca trực 7 tới 12 và phần sau của Hành trình. Tập 7 quay xong là xem được luôn.</p>' : ''}` : sau && v && !can ? `${viecNut}
        <button type="button" class="ph-nut" data-r="ve">🏙️ Ra phố giúp bà</button>
        <div class="ph-hang"><button type="button" class="ph-nut p" data-r="sau">▶ Xem tập ${sau}</button><button type="button" class="ph-nut p" data-r="khoe">📤 Khoe</button></div>` : sau ? `<div class="ph-tap"><img src="${anhTap(sau)}" alt=""><div class="c"><h3><small>Tập ${sau} · ${zh(t2.zh)} ${esc(t2.py)}</small>${esc(t2.vi)}</h3><p>${esc(t2.moc)}</p></div></div>
        <button type="button" class="ph-nut" data-r="sau">${can ? '🎫 Mở 6 tập cuối' : `▶ Xem tập ${sau}`}</button>` : `<div class="ph-tap"><img src="phim/ket.webp" alt=""></div><button type="button" class="ph-nut" data-r="thu">📜 Đọc lại bức thư</button>`}
        ${sau && v && !can && !quay ? '' : `<div class="ph-hang"><button type="button" class="ph-nut p" data-r="khoe">📤 Khoe</button><button type="button" class="ph-nut p" data-r="ve">🏙️ Ra phố</button></div>`}`);
      tam.querySelectorAll('[data-w]').forEach(b => { b.onclick = () => speak(c.words[+b.dataset.w][0].replace(/…/g, '，'), true); });
      tam.querySelectorAll('[data-r]').forEach(b => { b.onclick = () => { Snd.play('ui'); if (b.dataset.r === 'khoe') return khoe(); r(b.dataset.r); }; });
    });
  }

  /* ---------- thẻ khoe 1080×1920: thư đọc được tới đâu, phần còn lại nhoè ---------- */
  async function khoe() {
    const n = docDuoc(), tap = Math.max(1, Math.min(N, tapKe() ? tapKe() - 1 : N)), url = 'https://baokhua.com/hotel/#tap1', loi = n >= N ? `Mình đã tự đọc hết bức thư tiếng Trung trong phòng 203. ${url}` : `Mình đọc được ${n}/${N} dòng bức thư tiếng Trung trong phòng 203. Bạn đọc được mấy dòng? ${url}`;
    let tep = null;
    try {
      if (document.fonts && document.fonts.load) await document.fonts.load('48px "BK Thu"', '您').catch(() => {});
      const im = await new Promise((r, x) => { const i = new Image(); i.onload = () => r(i); i.onerror = x; i.src = n >= N ? 'phim/ket.webp' : anhTap(tap); }), c = document.createElement('canvas'); c.width = 1080; c.height = 1920; const g = c.getContext('2d'), k = Math.max(1080 / im.width, 960 / im.height);
      g.fillStyle = '#0c1326'; g.fillRect(0, 0, 1080, 1920); g.drawImage(im, 540 - im.width * k / 2, 380 - im.height * k / 2, im.width * k, im.height * k); let gr = g.createLinearGradient(0, 420, 0, 860); gr.addColorStop(0, 'rgba(12,19,38,0)'); gr.addColorStop(1, '#0c1326'); g.fillStyle = gr; g.fillRect(0, 420, 1080, 1500);
      const f = 'system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif', giua = (t, y, s, m, w) => { g.font = `${w || 900} ${s}px ${f}`; g.fillStyle = m; g.textAlign = 'center'; g.fillText(t, 540, y); };
      giua('Bức thư phòng 203', 690, 88, '#FFD91F'); giua(n >= N ? 'Mình đã tự đọc hết, không cần ai dịch' : `Mình đọc được ${n}/${N} dòng. Còn bạn?`, 764, 46, '#ffffff', 800);
      g.save(); g.translate(540, 1230); g.rotate(-.025); g.fillStyle = '#f7eed7'; g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 50; g.fillRect(-460, -400, 920, 830); g.shadowBlur = 0; g.fillStyle = '#e6a59b'; g.fillRect(-405, -400, 3, 830); g.textAlign = 'left'; g.textBaseline = 'middle';
      THU.forEach((t, i) => { const y = -350 + i * 66; g.fillStyle = '#b9cbd6'; g.fillRect(-440, y + 31, 880, 2); const ro = st().thu[i + 1]; g.font = '48px "BK Thu","Kaiti SC",KaiTi,serif'; g.fillStyle = ro ? '#1b2f7a' : 'rgba(60,56,84,.36)'; if (!ro && 'filter' in g) g.filter = 'blur(6px)'; g.fillText(t.zh, -385, y, 800); if ('filter' in g) g.filter = 'none'; }); g.restore();
      giua('baokhua.com', 1800, 64, '#ffffff'); giua('Phim tương tác học tiếng Trung', 1860, 38, '#bcd0f5', 700);
      const b = await new Promise(r => c.toBlob(r, 'image/jpeg', .9)); tep = new File([b], 'buc-thu-phong-203.jpg', { type: 'image/jpeg' });
    } catch (e) { tep = null; }
    try { if (tep && navigator.canShare && navigator.canShare({ files: [tep] })) { await navigator.share({ files: [tep], text: loi }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    if (tep) { const a = document.createElement('a'); a.href = URL.createObjectURL(tep); a.download = tep.name; document.body.appendChild(a); a.click(); a.remove(); }
    try { await navigator.clipboard.writeText(loi); A.toast('Đã lưu ảnh và chép lời mời, dán vào Zalo hay TikTok nhé'); } catch (e) { A.toast('Đã lưu ảnh khoe'); }
  }

  /* ---------- danh sách tập và bức thư ---------- */
  function danhSach() {
    return new Promise(r => {
      const ke2 = tapKe(); man(`<div class="ph-hang" style="grid-template-columns:1fr 48px;align-items:center"><div><h2 style="font-size:24px;font-weight:900;line-height:1.2">Bức thư phòng 203</h2><p style="font-size:14.5px;color:#bcd0f5">${zh('二零三号房的信')} èr líng sān hào fáng de xìn</p></div><button type="button" class="ph-lk" data-r="ve" aria-label="Về khách sạn" style="font-size:24px;text-decoration:none;padding:0">✕</button></div>
        <div style="margin-top:12px">${toThu(0)}</div><p class="ph-hoi">Đọc được ${docDuoc()}/${N} dòng<small>${docDuoc() ? 'Chạm dòng đã đọc để nghe và xem nghĩa' : 'Mỗi tập phim mở thêm một dòng'}</small></p>
        <div class="ph-tapds">${TAP.map((t, i) => { const n = i + 1, x = xong(n), q = !dangChieu(n), kh = !x && n !== ke2, the = !x && !q && !moKhoa(n); return `<button type="button" data-t="${n}" class="${kh ? 'kh' : ''}${n === ke2 ? ' dang' : ''}"><img src="${anhTap(n)}" alt="" loading="lazy"><span class="n"><b>Tập ${n}. ${esc(t.vi)}</b><small>${zh(t.zh)} ${esc(t.py)}</small></span><u>${x ? '✓' : q ? '<small class="ph-dq">đang quay</small>' : the ? '🎫' : n === ke2 ? '▶' : '🔒'}</u></button>`; }).join('')}</div>
        <button type="button" class="ph-nut p" data-r="khoe">📤 Khoe bức thư</button><p style="font-size:13px;color:#9db1da;text-align:center;margin-top:12px;line-height:1.45">Truyện hư cấu. Luyện tập theo khung HSK, không phải đề thi chính thức.</p>`);
      ganThu(); tam.querySelectorAll('[data-r]').forEach(b => { b.onclick = () => { Snd.play('ui'); if (b.dataset.r === 'khoe') return khoe(); r(0); }; });
      tam.querySelectorAll('[data-t]').forEach(b => { b.onclick = () => { const n = +b.dataset.t; Snd.play('ui'); if (!xong(n) && n !== ke2) { A.toast(!dangChieu(n) ? `Tập ${n} đang quay, chưa chiếu` : moKhoa(n) ? `Xem tập ${n - 1} trước nhé` : 'Sáu tập cuối dùng thẻ tự học'); return; } r(n); }; });
    });
  }

  /* ---------- chạy cả tập ---------- */
  function hien() { mo = true; R.hidden = false; document.body.classList.add('ph-on'); if (!raf) { cuoi = 0; raf = requestAnimationFrame(nhip); } }
  function an() { mo = false; R.hidden = true; tam.hidden = true; document.body.classList.remove('ph-on'); dongPhim(); if (raf) { cancelAnimationFrame(raf); raf = 0; } }
  async function chayTap(n) {
    const T = TAP[n - 1], p = st(), dau = $('.ph-dau b'); tapN = n; hien(); dau.innerHTML = `Tập ${n}. ${esc(T.vi)}<small>${zh(T.zh)} ${esc(T.py)}</small>`;
    let b = p.t === n && !xong(n) ? Math.min(p.b || 0, T.buoc.length - 1) : 0; p.t = n;
    for (; b < T.buoc.length; b++) {
      if (!xong(n)) { p.b = b; A.save(); } const x = T.buoc[b];
      if (x.phim) await chieu(x.phim);
      else if (x.thu) { dongPhim(1); await docDong(x.thu); }
      else if (x.ca) { dongPhim(1); const da = A.caDa(x.ca); if (await hoiCa(x.ca, da) === 'choi') for (;;) { await moTro(() => A.moCa(x.ca)); if (A.caDa(x.ca)) break; p.ho = (p.ho || 0) + 1; const k = await truotCa(x.ca, p.ho); if (k === 've') return VE; if (k === 'qua') break; } p.ho = 0; }
      else if (x.tro) { dongPhim(1); if (await hoiTro(x) === 'choi') await moTro(() => A.moTro(x.tro)); }
      else if (x.noi) { dongPhim(1); await moTro(() => A.moNoi(x.noi)); }
      tam.hidden = true; den.classList.add('on');
    }
    const moi = xong(n) ? null : A.xongTap(n - 1); p.xong[n] = p.xong[n] || 1; p.b = 0; p.t = 0; A.save(); dongPhim(1); Snd.starUp(); return hetTap(n, moi);
  }
  let ban = false;
  /** mở phim: n = tập (0 hay trống: tập nên xem) */
  async function xem(n) {
    if (ban) return; n = n || tapKe() || 1; if (!dangChieu(n)) { ds(); return; } if (!moKhoa(n) && !xong(n)) { A.moThe(A.STORY[n - 1].part); return; }
    ban = true; let kq = null; A.truoc();
    try { for (;;) { kq = await chayTap(n); if (kq === 'sau') { if (!moKhoa(n + 1)) break; n++; continue; } if (kq === 'the') { an(); ban = false; dem = []; A.sau('do', n); A.moThe(A.STORY[6].part); return; } if (kq === 'noi') { await moTro(() => A.moNoi('sep730', false)); break; } if (kq === 'thu') { const t = await danhSach(); if (t) { n = t; continue; } } break; } }
    catch (e) { if (e !== VE) console.error(e); kq = VE; }
    dem = []; an(); ban = false; A.sau(kq === 'sau' ? 'the' : kq === VE ? 'do' : 've', n);
  }
  async function ds() { if (ban) return; ban = true; hien(); A.truoc(); const n = await danhSach(); an(); ban = false; if (n) xem(n); else A.sau('do', 0); }
  return { giong: Giong, xem, ds, tapKe, docDuoc, CHIEU, troDong, khoe, N, TAP, nghi(v) { dungLai = v; }, get mo() { return mo || ban; }, get choTro() { return !!choDong; }, _: { set ghi(f) { ghiTieng = f; }, chieu: ops => { hien(); return chieu(ops); }, L, set toc(v) { toc = v; }, get toc() { return toc; }, get P() { return P; }, docDong: n => { hien(); return docDong(n); }, hetTap: n => { hien(); return hetTap(n, { thuong: '+25 🪙' }); }, ds: () => { hien(); return danhSach(); }, an, dungHinh: (n, ops) => { tapN = n; hien(); return chieu(ops); }, thoat, st } };
};
