// Gom mọi câu cần giọng từ hskk/bai.js ra cau.json (ghi vào thư mục đang đứng): node <repo>/tools/hskk/cau.mjs
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const f = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../hskk/bai.js'), { moiCau } = await import('data:text/javascript;base64,' + fs.readFileSync(f).toString('base64'));
fs.writeFileSync('cau.json', JSON.stringify(moiCau(), null, 1)); console.log(Object.keys(moiCau()).length, 'câu');
