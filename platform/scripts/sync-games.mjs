// Copies the Game-Anything games from ../games/<module-id>-<slug>/game/ into
// public/games/<module-id>/ so Vite serves them next to the site.
// Runs before `dev` and `build`; public/games/ is generated and git-ignored.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, '..', '..', 'games');
const out = join(here, '..', 'public', 'games');

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

const ids = [];
if (existsSync(src)) {
  for (const dir of readdirSync(src, { withFileTypes: true })) {
    const m = dir.isDirectory() && dir.name.match(/^(\d+\.\d+)-/);
    if (!m) continue;
    const game = join(src, dir.name, 'game');
    if (!existsSync(join(game, 'index.html'))) continue;
    cpSync(game, join(out, m[1]), { recursive: true });
    ids.push(m[1]);
  }
}
writeFileSync(join(out, 'manifest.json'), JSON.stringify({ games: ids.sort() }, null, 2));
console.log(`sync-games: ${ids.length} game(s) copied (${ids.join(', ') || 'none'})`);
