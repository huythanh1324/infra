/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import { findModule } from '../data/curriculum';
import { GA_GAMES } from '../games/gaGames';

// Paths of every Game-Anything game page in the repo's /games folder.
const pages = Object.keys(import.meta.glob('../../../games/*/game/index.html', { query: '?raw' }));
const kits = Object.keys(import.meta.glob('../../../games/*/game/ga-kit.js', { query: '?raw' }));

describe('Game-Anything games', () => {
  for (const id of Object.keys(GA_GAMES)) {
    it(`${id} is a real module with a game folder`, () => {
      expect(findModule(id)).toBeTruthy();
      expect(pages.some((p) => p.includes(`/games/${id}-`))).toBe(true);
      expect(kits.some((p) => p.includes(`/games/${id}-`))).toBe(true);
    });
  }
});
