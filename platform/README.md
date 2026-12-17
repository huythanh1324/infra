# Stackwise (draft)

A learning platform for Infrastructure and AI, for learners at every level. This is the first draft, built to show
users and collect feedback.

- **9 tracks, 49 modules:** infrastructure foundations, cloud and platforms, operations and security, AI and ML
  foundations, modern AI (LLMs, RAG, agents), and AI infrastructure and MLOps, plus three certification tracks
  that follow the Microsoft AZ-900, AZ-305 and AI-102 study guides (each module lists the exam skills it covers).
- **3 levels per module** (Beginner, Intermediate, Advanced), each with key ideas and a quiz.
- **A 3D lab in every module:** an isometric scene where learners add components (servers, caches, GPUs,
  guardrails...) and watch traffic flow, overload and recover, with live metrics against a goal.
- **A game in every module**, built on five reusable game types: Build it, Fix it, Simulate it, Quick-fire and
  Command line.
- **5 learning paths**, XP and ranks, and a progress page. Progress is stored in the browser (no accounts yet).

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
| `src/pages/` | Home, track, module, paths and progress pages |
| `src/progress.ts` | XP, ranks and progress saved in localStorage |

## Adding or changing content

Edit the module in its track file. A new game is usually just a new data entry using an existing game type. Run
`npm test` afterwards: it fails if a quiz answer is out of range, a path names a missing module, or a Simulate game
has no winning setup, and it searches every placement in each 3D lab to prove the goal can be reached.

For richer, bespoke games later, the Game-Anything skills in `.claude/skills` can build standalone games for
flagship modules.
