@AGENTS.md

## Game-Anything setup

The Game-Anything skills in `.claude/skills` (entry skill: `ga-start`) call the `ga` CLI from the
`game-anything` npm package. If `node_modules/game-anything` is missing, run
`npm ci --ignore-scripts` first. For browser checks, Python audio analysis and FFmpeg, run
`npx --no-install game-anything init` once in this folder (it downloads Chromium, uv and a Python venv
into `.ga-tmp/`, which is gitignored). Then check with `npx --no-install ga doctor`.
