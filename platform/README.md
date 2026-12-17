# Stackwise (draft)

A learning platform for Infrastructure and AI, for learners at every level. This is the first draft, built to show
users and collect feedback.

- **9 tracks, 49 modules:** infrastructure foundations, cloud and platforms, operations and security, AI and ML
  foundations, modern AI (LLMs, RAG, agents), and AI infrastructure and MLOps, plus three certification tracks
  that follow the Microsoft AZ-900, AZ-305 and AI-102 study guides (each module lists the exam skills it covers).
- **One lesson and one quiz per module.** The content is stored in three parts (Beginner, Intermediate, Advanced) in the track files, but the topic page shows it as one lesson, ordered from basics to advanced, with a single quiz.
- **A 3D lab in every module:** an isometric scene where learners add components (servers, caches, GPUs,
  guardrails...) and watch traffic flow, overload and recover, with live metrics against a goal.
- **A game in every module**, built on five reusable game types: Build it, Fix it, Simulate it, Quick-fire and
  Command line.
- **8 learning paths** shown as roadmaps, bookmarks, recent activity and a progress page. Progress and preferences
  are stored in the browser (no accounts yet).
- **A developer-workspace UI** (Linear-inspired): collapsible sidebar, Ctrl/Cmd+K search, light, dark and system
  themes, a dashboard, an explore catalog with filters, and a reading layout with a table of contents on topic pages.

## Run it

```bash
cd platform
npm ci
npm run dev          # local dev server
npm test             # content and game checks (every game must be winnable)
npm run build        # static site in platform/dist
npm run build:single # one self-contained file in platform/dist-single/index.html
```

The site is a static Vite + React + TypeScript app using hash routing, so `dist/` can be served from any static host.

## Where things live

| Path | What it holds |
| --- | --- |
| `src/data/track1.ts` to `track9.ts` | All lesson content, quizzes and game definitions, one file per track |
| `src/data/curriculum.ts` | Track list and learning paths |
| `src/games/` | The five game engines; each module's game is data fed into one of them |
| `src/labs/` | The 3D lab engine (three.js, loaded only on module pages) and one lab per module in `labs1.ts` to `labs9.ts` |
| `src/pages/` | Dashboard (`HomePage`), Explore, track, topic (`ModulePage`), paths, bookmarks, progress and settings pages |
| `src/components/` | `layout/` (sidebar, header, mobile drawer), `common/` (search, breadcrumb, callouts, code blocks), `learning/` (topic and path cards, table of contents), `ui/` |
| `src/styles/` | `tokens.css` (type, spacing, radius), `themes.css` (light and dark colour tokens), `globals.css` (shell and shared components); `src/styles.css` has page, quiz, game and lab styles |
| `src/data/books.ts` | Animated lesson books made with Papermorph (`../papermorph/site/`), copied to `public/books/` before dev and build; modules link to chapters through `lessons` |
| `src/data/categories.ts` | The sidebar categories that group the tracks, and reading-time estimates |
| `src/progress.ts` | XP, ranks and progress saved in localStorage |
| `src/workspace.ts` | Bookmarks, recently opened topics and display preferences saved in localStorage |

Components use only the semantic colour tokens in `themes.css` (`--bg`, `--surface`, `--text`, `--accent`...), so both
themes stay consistent. The theme is applied by a small inline script in `index.html` before the first paint.

## Adding or changing content

Edit the module in its track file. A new game is usually just a new data entry using an existing game type. Run
`npm test` afterwards: it fails if a quiz answer is out of range, a path names a missing module, or a Simulate game
has no winning setup, and it searches every placement in each 3D lab to prove the goal can be reached.

For richer, bespoke games later, the Game-Anything skills in `.claude/skills` can build standalone games for
flagship modules.
