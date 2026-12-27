/* Mở máy chấm nói trong Node (dùng chung cho tools/noi và tools/test). ORT=<thư mục gói onnxruntime-web 1.18> nếu không cài ở node_modules */
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib'), { execFileSync } = require('child_process'), HOTEL = path.resolve(__dirname, '../../hotel');
const tep = n => { const p = path.join(HOTEL, 'noi', n); return fs.existsSync(p) ? fs.readFileSync(p) : zlib.gunzipSync(fs.readFileSync(p + '.gz')); };
async function moMay() { const ort = require(process.env.ORT || 'onnxruntime-web'); ort.env.wasm.numThreads = 1; ort.env.logLevel = 'error'; return require(path.join(HOTEL, 'noi-core.js')).tao(ort, { enc: tep('nghe-enc.onnx'), dec: tep('nghe-dec.onnx'), joi: tep('nghe-joi.onnx'), thanh: tep('thanh.bin') }, tep('nghe-bang.txt').toString()); }
function pcm(f) { const b = execFileSync('ffmpeg', ['-v', 'error', '-i', f, '-ar', '16000', '-ac', '1', '-f', 'f32le', '-'], { maxBuffer: 1e8 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); }
module.exports = { moMay, pcm, HOTEL };
