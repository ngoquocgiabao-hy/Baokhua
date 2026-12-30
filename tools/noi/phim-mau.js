/* Quay "Phim của bạn" từng khung một (mượt 30 hình/giây, xoá phông đủ) trên máy dựng không có card đồ hoạ, để xem và gửi duyệt.
   node tools/noi/phim-mau.js <ra.mp4> [--giong <thư mục có <mã>.wav|mp3>] [--canh letan] [--chon 1a,2b,…] [--vai nu] [--muc 2] [--fps 30] [--anh 1.2,8.5]
   Người học do các tệp trong --giong đóng (mặc định giọng mẫu), đi qua đúng máy chấm nên điểm và khớp miệng là thật. --anh: chỉ chụp vài giây ra <ra>-<giây>.jpg.
   Cần máy chủ tĩnh cổng 8765 ở gốc repo, ffmpeg. Chia nhiều tiến trình vẽ song song (LUONG, mặc định 3). */
'use strict';
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const A = process.argv.slice(2), opt = (n, d) => { const i = A.indexOf('--' + n); return i < 0 ? d : A[i + 1]; }, RA = A[0], GIONG = opt('giong', path.resolve(__dirname, '../../hotel/noi/tieng')), CHON = opt('chon', '').split(',').filter(Boolean), FPS = +opt('fps', 30), LUONG = +(process.env.LUONG || 3), ANH = opt('anh', '').split(',').filter(Boolean).map(Number), D = require('../../hotel/noi-data.js'), CANH = opt('canh', 'sep730'), C = D.CANH[CANH];
(async () => {
  const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'phim-')), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  const cau = C.luot.map(l => l.chon.find(c => CHON.includes(c.id)) || l.chon[0]).map(c => { const f = ['wav', 'mp3'].map(e => path.join(GIONG, c.id + '.' + e)).find(f => fs.existsSync(f)); return [c.id, fs.readFileSync(f).toString('base64')]; });
  const moTrang = async () => {
    const p = await b.newPage({ viewport: { width: 390, height: 700 } }); p.on('pageerror', e => console.log('LỖI', e.message)); await p.goto(`http://127.0.0.1:8765/hotel/noi.html?muc=${opt('muc', 2)}&canh=${CANH}`); await p.waitForFunction(() => document.body.classList.contains('co3d'), null, { timeout: 60000 }); await p.addScriptTag({ url: 'bk-audio.js' });
    const dai = await p.evaluate(async ([cau, vai, canh]) => {
      const { May, San, Phim, D } = __noi, C = D.CANH[canh], ctx = new AudioContext(), kq = []; San.vai(vai); await May.tai(); let long = 50;
      for (const [i, [id, b64]] of cau.entries()) { const buf = await new OfflineAudioContext(1, 1, 16000).decodeAudioData(Uint8Array.from(atob(b64), x => x.charCodeAt(0)).buffer), c = C.luot[i].chon.find(x => x.id === id), x = new Float32Array(buf.length + 8000); x.set(buf.getChannelData(0), 4000); May.bat(16000); May.am(new Float32Array(x)); const r = await May.xong([D.cauCham(c)]), q = BKNoiCore.diemCau(r.k.kq[0], (BKNoiMau[id] || {}).tin); kq.push({ c, y: c.y, diem: q.tong, am: q.am, pcm: r.pcm }); long += c.y === 2 ? 14 : c.y ? -4 : -30; }
      San.giu(true); San.S.co(720, 1280, 1); San.S.che(0); const tot = long >= 55, k = await Phim.kichBan(C, kq, tot, ctx), cv = document.createElement('canvas'); cv.width = 720; cv.height = 1280; const diem = Math.round(kq.reduce((a, k) => a + k.diem, 0) / kq.length * .75 + 25 * (kq.filter(k => k.y === 2).length / kq.length));
      window.__p = { ...k, cv, kq, chieu: Phim.may(k.ds, cv.getContext('2d', { alpha: false }), { diem, tot, C }), t: 0 };
      /** tua tới giây t (bước 1/15 giây, không vẽ) rồi vẽ */
      window.__den = t => { const ve = San.S.ve; San.S.ve = () => {}; while (__p.t < t - .1) { __p.t += 1 / 15; __p.chieu(__p.t, 1 / 15); } San.S.ve = ve; }; window.__khung = t => { __p.chieu(t, t - __p.t); __p.t = t; return cv.toDataURL('image/jpeg', .93).slice(23); }; return k.dai;
    }, [cau, opt('vai', 'nam'), CANH]); return [p, dai];
  };
  if (ANH.length) { const [p] = await moTrang(); for (const t of ANH) { await p.evaluate(t => __den(t), t); fs.writeFileSync(`${RA}-${t}.jpg`, Buffer.from(await p.evaluate(t => __khung(t), t), 'base64')); } await b.close(); return; }
  const n0 = Date.now(); let dai = 0; const trang = await Promise.all(Array.from({ length: LUONG }, moTrang)); dai = trang[0][1]; const N = Math.round(dai * FPS);
  const am = await trang[0][0].evaluate(async () => { const sr = 44100, o = new OfflineAudioContext(2, Math.ceil(__p.dai * sr), sr), c = o.createDynamicsCompressor(); c.threshold.value = -14; c.ratio.value = 3; c.connect(o.destination); __noi.Phim.tieng(o, __p.ds, c, 0); __noi.Phim.nhac(o, c, __p.dai); const x = await o.startRendering(), y = new Int16Array(x.length * 2); for (let k = 0; k < 2; k++) { const d = x.getChannelData(k); for (let i = 0; i < x.length; i++) y[i * 2 + k] = Math.max(-1, Math.min(1, d[i])) * 32767; } const u = new Uint8Array(y.buffer); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); });
  fs.writeFileSync(path.join(tam, 'am.raw'), Buffer.from(am, 'base64'));
  await Promise.all(trang.map(async ([p], k) => { const a = Math.floor(N * k / LUONG), z = Math.floor(N * (k + 1) / LUONG); await p.evaluate(t => __den(t), a / FPS); for (let i = a; i < z; i++) fs.writeFileSync(path.join(tam, String(i).padStart(5, '0') + '.jpg'), Buffer.from(await p.evaluate(t => __khung(t), i / FPS), 'base64')); }));
  await b.close(); execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(FPS), '-i', path.join(tam, '%05d.jpg'), '-f', 's16le', '-ar', '44100', '-ac', '2', '-i', path.join(tam, 'am.raw'), '-c:v', 'libx264', '-crf', '19', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '44100', '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', RA]);
  fs.rmSync(tam, { recursive: true }); console.log(RA, dai.toFixed(1), 'giây phim,', N, 'khung, dựng trong', ((Date.now() - n0) / 1000).toFixed(0), 'giây');
})();
