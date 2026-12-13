// Dựng ván lưu của bản Hán Sở phần 2 (v2, commit b8d4618) để kiểm việc mở ván cũ ở bản mới.
// Dùng: node tools/test/hanso-oldsave.mjs <thư mục ra>   → <thư mục>/hanso-old-so.json, hanso-old-off.json
import fs from 'fs'; import os from 'os'; import path from 'path'; import { execSync } from 'child_process'; import { pathToFileURL } from 'url';
const OUT = path.resolve(process.argv[2] || 'tools/test/out'), REV = 'b8d4618';
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'hanso-v2-'));
execSync(`git archive ${REV} hanso | tar -x -C "${tmp}"`, { stdio: ['ignore', 'ignore', 'inherit'] });
const { buildWorld, newState, Game, headlessIO } = await import(pathToFileURL(path.join(tmp, 'hanso/game.js')).href);
const W = buildWorld(), io = headlessIO(); io.event = async () => 0;
for (const [name, opt] of [['so', { seed: 11, faction: 'so', diff: 1 }], ['off', { seed: 5, faction: 'so', diff: 1, mode: 'officer', family: 'vo', lord: 'han', name: 'A Bảo' }]]) {
  const S = newState(W, opt), g = new Game(W, S, io);
  for (let t = 0; t < 8; t++) { for (const a of g.armiesOf(S.player)) a.mv = g.moves(a); if (!S.off) await g.aiTurn(S.player); await g.endTurn(); }
  g.adopt('chidao'); g.cheat('bao2 3000');
  fs.writeFileSync(path.join(OUT, `hanso-old-${name}.json`), JSON.stringify(S)); console.log('ván v' + S.v, name, 'tháng', S.turn);
}
fs.rmSync(tmp, { recursive: true, force: true });
