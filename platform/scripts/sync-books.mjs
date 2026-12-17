// Copies the Papermorph books from ../papermorph/site/<book>/ into public/books/<book>/ so Vite serves them next to
// the site. Runs before `dev` and `build`; public/books/ is generated and git-ignored.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, '..', '..', 'papermorph', 'site');
const out = join(here, '..', 'public', 'books');

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

const books = [];
if (existsSync(src)) {
  for (const dir of readdirSync(src, { withFileTypes: true })) {
    if (!dir.isDirectory() || !existsSync(join(src, dir.name, 'index.html'))) continue;
    cpSync(join(src, dir.name), join(out, dir.name), { recursive: true });
    books.push(dir.name);
  }
}
console.log(`sync-books: ${books.length} book(s) copied (${books.join(', ') || 'none'})`);
