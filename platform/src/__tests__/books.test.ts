/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import { ALL_MODULES } from '../data/curriculum';
import { BOOKS } from '../data/books';

// Every chapter page of every Papermorph book in the repo's /papermorph/site folder.
const pages = Object.keys(import.meta.glob('../../../papermorph/site/*/ch*/index.html', { query: '?raw' }));
const timings = Object.keys(import.meta.glob('../../../papermorph/site/*/ch*/audio/en/timings.js', { query: '?raw' }));

describe('Papermorph books', () => {
  for (const book of Object.values(BOOKS)) {
    for (const n of Object.keys(book.chapters)) {
      const ch = `ch${n.padStart(2, '0')}`;
      it(`${book.slug} ${ch} has a page and its narration timings`, () => {
        expect(pages.some((p) => p.endsWith(`/${book.slug}/${ch}/index.html`))).toBe(true);
        expect(timings.some((p) => p.endsWith(`/${book.slug}/${ch}/audio/en/timings.js`))).toBe(true);
      });
    }
  }
  it('every lesson a module links to exists', () => {
    for (const { module } of ALL_MODULES)
      for (const l of module.lessons ?? []) expect(BOOKS[l.book]?.chapters[l.chapter], `${module.id} → ${l.book} ${l.chapter}`).toBeTruthy();
  });
  it('every Track 1 module has at least one animated lesson', () => {
    for (const { module } of ALL_MODULES.filter((m) => m.track.id === 1)) expect(module.lessons?.length ?? 0).toBeGreaterThan(0);
  });
});
