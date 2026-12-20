// CLOSING SKY hand-in: copy game/ + screenshots/ to output, write dossier.
// 48 sorties / 6 aircraft / 48 refits / 36 feats / 11 mechanics, all in
// game/src/data.js; flight model + front + graded landings in engine.js;
// storm-front action, threat map, cockpit and board/hangar in render.js.
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
const repoDir = process.env.MAKEFUN_BOT_DIR || dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
mkdirSync(outputDir, { recursive: true });
for (const part of ['game', 'screenshots']) {
  const dest = join(outputDir, part);
  rmSync(dest, { recursive: true, force: true });
  cpSync(join(repoDir, part), dest, { recursive: true });
}
const dossier = buildDossier(repoDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);
console.log('CLOSING SKY handed in: dossier ' + dossier.length + ' bytes to ' + outputDir);
