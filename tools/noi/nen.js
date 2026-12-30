/* Ảnh nền và ảnh nhỏ của các cảnh nói theo nghề: hotel/noi/nen/<mã>.webp (720×900), chụp từ chính phim trường 3D.
   Chạy sau khi đổi phim trường, nhân vật: node tools/noi/nen.js [mã…]   (cần ffmpeg có libwebp) */
'use strict';
const { execFileSync } = require('child_process'), path = require('path'), fs = require('fs'), os = require('os'), D = require('../../hotel/noi-data.js'), RA = path.join(__dirname, '../../hotel/noi/nen'); fs.mkdirSync(RA, { recursive: true });
const DIEN = { letan: ['lt-r4a', 'lt-1a'], phongvan: ['pv-r3a', 'pv-5a'], nhahang: ['nh-s2', 'nh-2a'], kiemhang: ['kh-s2', 'kh-3a'], dondoan: ['dd-r1a', 'dd-5a'] }, chi = process.argv.slice(2);
for (const m of D.NGHE.slice(1)) { if (chi.length && !chi.includes(m)) continue; const [s, t] = DIEN[m], f = path.join(os.tmpdir(), 'nen-' + m + '.png'); execFileSync('node', [path.join(__dirname, 'canh.js'), f, '720', '900', '1', JSON.stringify([{ canh: m, may: 'hai', cau: { sep: s, toi: t }, buoc: 40 }])]); execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', f, '-c:v', 'libwebp', '-quality', '80', path.join(RA, m + '.webp')]); console.log(m, fs.statSync(path.join(RA, m + '.webp')).size); }
