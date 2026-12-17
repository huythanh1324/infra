@AGENTS.md

## Game-Anything setup

The Game-Anything skills in `.claude/skills` (entry skill: `ga-start`) call the `ga` CLI from the
`game-anything` npm package. If `node_modules/game-anything` is missing, run
`npm ci --ignore-scripts` first. For browser checks, Python audio analysis and FFmpeg, run
`npx --no-install game-anything init` once in this folder (it downloads Chromium, uv and a Python venv
into `.ga-tmp/`, which is gitignored). Then check with `npx --no-install ga doctor`.

## Papermorph setup

The Papermorph skill in `.claude/skills/papermorph` (type `/papermorph`) turns a textbook PDF, a story or
an idea into an animated, narrated, interactive web book, documentary, short, scroll story or explorable map.
Copied from https://github.com/DozenTwelve/Papermorph (commit f8b453f, MIT, see its LICENSE). It has no npm
dependency: its scripts run with Python through `uv`. It needs `uv`, `ffmpeg`/`ffprobe`, network access to
Edge TTS for free narration, github.com for `scripts/engine.py` (it fetches the player engine), and
Playwright browsers (`uv run --with playwright playwright install chromium firefox`; where that Chromium
won't run, set `CHROME` to an installed Chrome or Chromium). Paid steps (painted sets,
ElevenLabs voices, video clips) are optional and need an OpenRouter or OpenAI key. Keep source PDFs and
page images out of git. To update, re-copy the skill folder from a newer commit.
