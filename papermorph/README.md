# Papermorph books

Animated, narrated lessons made with the Papermorph skill (`.claude/skills/papermorph`, see CLAUDE.md).

```
books/<book>/     private notes: style.json, chapters.md, sections.json (the source PDF is linked here locally and git-ignored)
content/<book>/   narration scripts (narration.en.json) and the voice cache
tools/<book>/     helper scripts
site/<book>/      the static book that is published (cover + chapters, engine in lib/)
```

The platform copies every `site/<book>/` to `platform/public/books/<book>/` before `dev` and `build`
(`platform/scripts/sync-books.mjs`). Modules link to chapters through `lessons` in `platform/src/data/track*.ts`,
and the book's chapter list lives in `platform/src/data/books.ts`.

## Inside the Machine

Seven lessons for Track 1, built on the concepts of Bryant & O'Hallaron, *Computer Systems: A Programmer's
Perspective* (3rd ed.). Only concepts are used: explanations, examples, drawings and questions are original, and
the book is credited on every title card and on the platform. The map from lessons to the book and to Track 1 is in
`books/inside-the-machine/chapters.md`.

Preview: `python3 .claude/skills/papermorph/scripts/serve.py 8765 papermorph/site`, then open
http://localhost:8765/inside-the-machine/.

Re-voice a chapter after editing its narration:

```sh
cd papermorph
# Edge TTS (the skill's default) when speech.platform.bing.com is reachable: change "engine" to "edge" and the voice
# to en-US-AndrewNeural in the narration file, then
uv run --with edge-tts python ../.claude/skills/papermorph/scripts/tts.py content/inside-the-machine/ch01/narration.en.json site/inside-the-machine/ch01/audio/en
# or locally with Kokoro (what the current audio uses; model files from the kokoro-onnx GitHub release in $KOKORO_DIR)
uv run --with kokoro-onnx --with soundfile python tools/inside-the-machine/tts_local.py content/inside-the-machine/ch01/narration.en.json site/inside-the-machine/ch01/audio/en
```

Every animation waits on a `[[mark]]` in the narration, so a new voice re-times the pages without code changes.
