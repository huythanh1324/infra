# Module games (Game-Anything)

Each folder here is one module's mini game, made with the Game-Anything skills
(`.claude/skills/ga-start`, Native mode) and named `<module id>-<slug>`.

- `game/index.html` is the playable game: a standalone page with no build step.
  It exposes the Game API (`window.__GA__`) so `ga verify` can test it, and
  posts `{ source: 'ga-game', type: 'finish', status, score }` to the parent
  page when a run ends.
- `game/ga-kit.js` is a copy of `_kit/ga-kit.js`, the shared kernel (seeded
  random numbers, Game API wiring, draw loop, host messages). Edit `_kit/` and
  copy it into each game.
- `ga.json`, `requirements.json` and `design/knowledge.json` are the
  Game-Anything manifest, requirement contract and sourced domain rules.

The platform copies every `game/` folder to `platform/public/games/<module id>/`
before `dev` and `build` (`platform/scripts/sync-games.mjs`). A module plays its
Game-Anything game when it is listed in `platform/src/games/gaGames.ts`; other
modules keep their older built-in game until theirs is made.

## Making the next one

```bash
npm ci --ignore-scripts                     # at the repo root
npx --no-install ga start games/<id>-<slug> "<the request>" --mode native
# write game/index.html, copy _kit/ga-kit.js, fill ga.json, requirements.json, design/knowledge.json
npx --no-install ga verify games/<id>-<slug> --only launch,render,input
npx --no-install ga shots games/<id>-<slug> --opening
```

`ga verify` needs Playwright's Chromium. In a Claude Code cloud container, point
`PLAYWRIGHT_BROWSERS_PATH` at a folder that links `chromium-<rev>` and
`chromium_headless_shell-<rev>` (the revisions in
`node_modules/game-anything/node_modules/playwright-core/browsers.json`) to the
pre-installed builds in `/opt/pw-browsers`.
