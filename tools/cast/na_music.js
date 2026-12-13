// nhạc nền tự soạn của game (hotel/bk-audio.js) dựng ngoại tuyến thành WAV cho video chuỗi Na
// node tools/cast/na_music.js <ra.wav> <bài: song|chieu|dem|trang|tra> <giây> [day|eve|late]
// cần máy chủ tĩnh ở gốc repo cổng 8766 (npx http-server -p 8766 -c-1 -s .)
const { chromium } = require('playwright');
const fs = require('fs');
const [out, id = 'song', secs = '30', mood = 'day'] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  await p.goto('http://localhost:8766/404.html'); await p.addScriptTag({ url: '/hotel/bk-audio.js' });
  const b64 = await p.evaluate(async ([id, secs, mood]) => {
    const sr = 44100, ctx = new OfflineAudioContext(2, Math.ceil(sr * secs), sr), E = BKAudio.engine(ctx, ctx.destination);
    const M = E.music({ ids: [id], vol: .7, mood: () => mood, sea: true }); M.render(0, Math.max(1, secs - 1.5), 0);
    const buf = await ctx.startRendering(), L = buf.getChannelData(0), R = buf.getChannelData(1), n = L.length, a = new Int16Array(n * 2);
    for (let i = 0; i < n; i++) { a[i * 2] = Math.max(-32767, Math.min(32767, L[i] * 32767)); a[i * 2 + 1] = Math.max(-32767, Math.min(32767, R[i] * 32767)); }
    let s = ''; const u8 = new Uint8Array(a.buffer); for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode.apply(null, u8.subarray(i, i + 32768));
    return btoa(s);
  }, [id, +secs, mood]);
  const data = Buffer.from(b64, 'base64'), h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + data.length, 4); h.write('WAVE', 8); h.write('fmt ', 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22);
  h.writeUInt32LE(44100, 24); h.writeUInt32LE(44100 * 4, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(data.length, 40);
  fs.writeFileSync(out, Buffer.concat([h, data])); console.log('nhạc', out, id, secs + 's', mood);
  await b.close();
})();
