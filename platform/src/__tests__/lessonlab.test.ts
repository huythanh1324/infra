/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import { BOOKS } from '../data/books';
import { BUILD, LESSON_LABS, sceneFor } from '../lessonlab';
import { LESSON_TEXT } from '../lessonlab/text';

// The chapter pages' source, to check the labs against the beats the lessons really play.
const pages = import.meta.glob('../../../papermorph/site/*/ch*/index.html', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const beatsOf = (book: string, ch: number) => {
  const key = Object.keys(pages).find((p) => p.endsWith(`/${book}/ch${String(ch).padStart(2, '0')}/index.html`))!;
  return [...pages[key].matchAll(/^ {2}\['([a-z0-9]+)', '/gm)].map((m) => m[1]);
};

describe('lesson labs', () => {
  for (const book of Object.values(BOOKS)) {
    for (const n of Object.keys(book.chapters).map(Number)) {
      it(`${book.slug} lesson ${n} has a lab that matches its beats`, () => {
        const lab = LESSON_LABS[book.slug]?.[n];
        expect(lab).toBeTruthy();
        expect(lab.beats).toEqual(beatsOf(book.slug, n));
        expect(Object.keys(lab.scenes).length).toBeGreaterThanOrEqual(3);
        for (const k of Object.keys(lab.scenes)) expect(lab.beats).toContain(k);
      });
      it(`${book.slug} lesson ${n} has a text section for every lab scene, then a summary`, () => {
        const text = LESSON_TEXT[book.slug]?.[n];
        expect(text?.lead).toBeTruthy();
        const beats = text.sections.map((s) => s.beat);
        expect(beats).toEqual([...Object.keys(LESSON_LABS[book.slug][n].scenes), 'wrap']);
        for (const s of text.sections) for (const t of s.text) expect(t).not.toMatch(/\[\[|\{\{/);
      });
    }
  }
  it('maps every beat to a scene, and the summary and practice to the 3D lab', () => {
    const lab = LESSON_LABS['inside-the-machine'][4];
    expect(sceneFor(lab, 'intro', true)).toBe('ladder');
    expect(sceneFor(lab, 'cache', true)).toBe('cache');
    expect(sceneFor(lab, 'q1', true)).toBe('cache');
    expect(sceneFor(lab, 'wrap', true)).toBe(BUILD);
    expect(sceneFor(lab, 'wrap', false)).toBe('infra');
    expect(sceneFor(lab, undefined, true)).toBe('ladder');
  });
});
