import { describe, expect, it } from 'vitest';
import { ALL_MODULES, PATHS, TRACKS, findModule } from '../data/curriculum';
import type { SimulateGame } from '../data/types';

/** Try every combination of slider values (capped at ~40 steps per slider) and report if any wins. */
function hasWinningSetup(game: SimulateGame) {
  const grids = game.params.map((p) => {
    const n = Math.round((p.max - p.min) / p.step);
    const stride = Math.max(1, Math.ceil(n / 40));
    const vals: number[] = [];
    for (let i = 0; i <= n; i += stride) vals.push(p.min + i * p.step);
    if (vals[vals.length - 1] !== p.max) vals.push(p.max);
    return vals;
  });
  const walk = (i: number, acc: Record<string, number>): boolean => {
    if (i === grids.length) return game.run(acc).every((o) => o.good);
    return grids[i].some((v) => walk(i + 1, { ...acc, [game.params[i].key]: v }));
  };
  return walk(0, {});
}

describe('curriculum', () => {
  it('has 9 tracks with unique module ids that match their track', () => {
    expect(TRACKS).toHaveLength(9);
    TRACKS.forEach((t) => {
      expect(t.modules.length, t.slug).toBeGreaterThanOrEqual(5);
      t.modules.forEach((m) => expect(m.id.startsWith(`${t.id}.`), m.id).toBe(true));
    });
    const ids = ALL_MODULES.map((m) => m.module.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.length).toBe(49);
  });

  it('certification tracks link to their study guide', () => {
    for (const t of TRACKS.filter((x) => x.exam)) {
      expect(t.exam!.url, t.slug).toMatch(/^https:\/\/learn\.microsoft\.com\//);
      t.modules.forEach((m) => expect(m.skills?.length, m.id).toBeGreaterThan(0));
    }
  });

  it('every level has key ideas and a valid quiz', () => {
    for (const { module } of ALL_MODULES) {
      for (const lesson of Object.values(module.levels)) {
        expect(lesson.points.length, module.id).toBeGreaterThanOrEqual(2);
        expect(lesson.quiz.length, module.id).toBeGreaterThanOrEqual(2);
        for (const q of lesson.quiz) {
          expect(q.answer, q.q).toBeGreaterThanOrEqual(0);
          expect(q.answer, q.q).toBeLessThan(q.options.length);
          expect(new Set(q.options).size, q.q).toBe(q.options.length);
        }
      }
    }
  });

  it('every path points at real modules', () => {
    for (const p of PATHS) p.modules.forEach((id) => expect(findModule(id), `${p.slug} ${id}`).toBeTruthy());
  });
});

describe('games', () => {
  for (const { module } of ALL_MODULES) {
    const g = module.game;
    it(`${module.id} ${g.title} is winnable`, () => {
      switch (g.type) {
        case 'simulate': {
          const start = Object.fromEntries(g.params.map((p) => [p.key, p.start]));
          expect(g.run(start).every((o) => o.good), 'starting setup should not already win').toBe(false);
          expect(hasWinningSetup(g)).toBe(true);
          break;
        }
        case 'build': {
          const pieces = [...g.steps, ...g.distractors];
          expect(new Set(pieces).size).toBe(pieces.length);
          break;
        }
        case 'fix':
          expect(g.answer).toBeLessThan(g.causes.length);
          break;
        case 'quickfire':
          expect(new Set(g.pairs.map((p) => p.meaning)).size).toBe(g.pairs.length);
          break;
        case 'terminal':
          for (const t of g.tasks) {
            // every hint ends with the exact command after a colon, and that command must pass
            const cmd = t.hint.split(':').pop()!.trim();
            expect(t.accept.test(cmd), `${t.prompt} / ${cmd}`).toBe(true);
          }
          break;
      }
    });
  }
});
