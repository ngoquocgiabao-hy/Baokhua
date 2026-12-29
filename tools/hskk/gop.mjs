// Gộp trang hskk/ thành MỘT tệp HTML mở là chạy (không cần mạng): mã, three.js, phông chữ, 40 tệp giọng nằm hết bên trong.
// Dùng: npm i --prefix /tmp/hskk esbuild && NODE_PATH=/tmp/hskk/node_modules node tools/hskk/gop.mjs <tệp ra>
import { createRequire } from 'module'; import { readFileSync as doc, writeFileSync, readdirSync } from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const goc = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), H = path.join(goc, 'hskk'), ra = process.argv[2] || '/tmp/luyen-noi-hsk3.html', nap = process.env.NODE_PATH || '/tmp/hskk/node_modules';
const esbuild = createRequire(path.join(nap, 'x.js'))('esbuild'), b64 = f => doc(f).toString('base64');
const js = (await esbuild.build({ entryPoints: [path.join(H, 'app.js')], bundle: true, minify: true, format: 'iife', target: 'es2020', write: false, legalComments: 'inline', alias: { three: path.join(goc, 'hotel/lib/three.module.min.js') } })).outputFiles[0].text;
const css = doc(path.join(H, 'trang.css'), 'utf8').replace(/url\((['"]?)(phong\/[\w-]+\.woff2)\1\)/g, (_, q, f) => `url(data:font/woff2;base64,${b64(path.join(H, f))})`);
const tieng = Object.fromEntries(readdirSync(path.join(H, 'tieng')).filter(f => f.endsWith('.mp3')).map(f => [f.slice(0, -4), `data:audio/mpeg;base64,${b64(path.join(H, 'tieng', f))}`]));
const an = s => s.replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--');
let html = doc(path.join(H, 'index.html'), 'utf8').replace(/<script type="importmap">.*?<\/script>\n?/s, '').replace(/<link rel="stylesheet" href="trang.css">/, () => `<style>${css}</style>`).replace(/<script type="module" src="app.js"><\/script>/, () => `<script>window.HSKK_TIENG=${JSON.stringify(tieng)}</script>\n<script>${an(js)}</script>`);
if (/src="app\.js"|href="trang\.css"|url\(phong/.test(html)) throw new Error('còn sót đường dẫn ngoài'); writeFileSync(ra, html); console.log(ra, (html.length / 1048576).toFixed(2) + ' MB', Object.keys(tieng).length + ' giọng');
