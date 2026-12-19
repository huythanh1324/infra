import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Circle, Clock, FileQuestion } from 'lucide-react';
import { ALL_MODULES, findModule } from '../data/curriculum';
import { categoryOf, readingMinutes } from '../data/categories';
import type { LevelId, QuizQuestion } from '../data/types';
import { GAME_TYPE_LABEL, GamePlayer } from '../games/GamePlayer';
import { GaGameFrame } from '../games/GaGameFrame';
import { GA_GAMES } from '../games/gaGames';
import { shuffle } from '../games/common';
import { LABS } from '../labs';
import { BookmarkButton } from '../components/learning/BookmarkButton';
import { TopicCard } from '../components/learning/TopicCard';
import { ReadingProgress, TableOfContents, type TocItem } from '../components/learning/TableOfContents';
import { Callout } from '../components/common/Callout';
import { RichText } from '../components/common/CodeBlock';
import { EmptyState } from '../components/common/EmptyState';
import { TrackDot } from '../components/ui';
import { workspace } from '../workspace';

// three.js is large, so the 3D lab loads only when a module page opens
const LabPanel = lazy(() => import('../labs/LabPanel'));
// the lesson player and its lab scenes load only on topics that have a lesson
const LessonLab = lazy(() => import('../lessonlab/LessonLab').then((m) => ({ default: m.LessonLab })));
import { lessonRead, progress, quizPassed, useProgress } from '../progress';

const LEVEL_ORDER: LevelId[] = ['beginner', 'intermediate', 'advanced'];

/** One quiz per topic. Each question remembers which stored level it came from, so scores are saved per level. */
function Quiz({ questions, keys, quizKey }: { questions: QuizQuestion[]; keys: string[]; quizKey: string }) {
  const [answers, setAnswers] = useState<(number | null)[]>(questions.map(() => null));
  // show options in a random order each time the quiz opens, so the answer is never always first
  const orders = useMemo(() => questions.map((q) => shuffle(q.options.map((_, i) => i))), [questions, quizKey]);
  const submitted = answers.every((a) => a !== null);
  const score = answers.filter((a, i) => a === questions[i].answer).length;

  useEffect(() => {
    setAnswers(questions.map(() => null));
  }, [quizKey, questions]);
  useEffect(() => {
    if (!submitted) return;
    for (const k of new Set(keys)) {
      progress.recordQuiz(k, answers.filter((a, i) => keys[i] === k && a === questions[i].answer).length);
    }
  }, [submitted, answers, keys, questions]);
  const pass = Math.ceil(questions.length / 2);

  return (
    <div className="quiz">
      {questions.map((q, qi) => (
        <div key={q.q} className="quiz-q">
          <p className="quiz-question"><b>{qi + 1}. {q.q}</b></p>
          <div className="quiz-options">
            {orders[qi].map((oi) => {
              const o = q.options[oi];
              const chosen = answers[qi] === oi;
              const show = answers[qi] !== null;
              const cls = show ? (oi === q.answer ? 'opt-right' : chosen ? 'opt-wrong' : '') : '';
              return (
                <button
                  key={o}
                  className={`opt ${cls}`}
                  disabled={show}
                  onClick={() => setAnswers(answers.map((a, i) => (i === qi ? oi : a)))}
                >
                  {o}
                </button>
              );
            })}
          </div>
          {answers[qi] !== null && <p className="why">{q.why}</p>}
        </div>
      ))}
      {submitted && (
        <div className="quiz-result">
          <span>
            {score}/{questions.length} correct. {score >= pass ? 'Quiz passed.' : `Get at least ${pass} right to pass.`}
          </span>
          <button className="btn btn-secondary btn-flat" onClick={() => setAnswers(questions.map(() => null))}>Retry</button>
        </div>
      )}
    </div>
  );
}

export function ModulePage() {
  const { id = '' } = useParams();
  const p = useProgress();
  const found = findModule(id);
  const [gameKey, setGameKey] = useState(0);

  useEffect(() => {
    setGameKey((k) => k + 1);
  }, [id]);
  useEffect(() => {
    if (found) workspace.visit(found.module.id);
  }, [found]);

  const recordGame = useCallback((score: number) => progress.recordGame(id, score), [id]);

  const toc = useMemo<TocItem[]>(
    () => [
      { id: 'key-ideas', label: 'Key ideas' },
      ...(found?.module.lessons?.length ? [{ id: 'watch', label: 'Watch and explore' }] : []),
      { id: 'check', label: 'Check yourself' },
      // with a lesson, the 3D lab lives inside "Watch and explore", after the teaching
      ...(found && LABS[found.module.id] && !found.module.lessons?.length ? [{ id: 'lab', label: '3D lab' }] : []),
      { id: 'game', label: 'Game' },
      { id: 'related', label: 'Related topics' },
    ],
    [found],
  );

  if (!found)
    return (
      <div className="page">
        <EmptyState icon={FileQuestion} title="Topic not found" action={<Link to="/explore" className="btn btn-secondary">Explore all topics</Link>}>
          This topic may have moved. Search or browse to find it.
        </EmptyState>
      </div>
    );
  const { module, track } = found;
  // the stored content is split into three levels; the page shows it as one lesson and one quiz
  const lessons = LEVEL_ORDER.map((l) => module.levels[l]);
  const covers = lessons.map((l) => l.topics).join('; ');
  const points = lessons.flatMap((l) => l.points);
  const quiz = LEVEL_ORDER.flatMap((l) => module.levels[l].quiz);
  const quizKeys = LEVEL_ORDER.flatMap((l) => module.levels[l].quiz.map(() => `${module.id}:${l}`));
  const gaGame = GA_GAMES[module.id];
  const idx = ALL_MODULES.findIndex((m) => m.module.id === module.id);
  const prev = ALL_MODULES[idx - 1];
  const next = ALL_MODULES[idx + 1];
  const cat = categoryOf(track);
  const posInTrack = track.modules.findIndex((m) => m.id === module.id);
  const prereq = posInTrack > 0 ? track.modules[posInTrack - 1] : undefined;
  const related = track.modules.filter((m) => m.id !== module.id).slice(0, 3);
  const read = lessonRead(p, module.id);
  const passed = quizPassed(p, module.id, quiz.length);

  return (
    <div className="article-layout">
      <ReadingProgress />
      <article className="article module-page">
        <header className="article-head">
          <div className="meta-row">
            <TrackDot color={track.color} />
            <Link to={`/track/${track.slug}`} className="muted">{track.title}</Link>
            {cat && <><span>·</span><span>{cat.title}</span></>}
            <span>·</span>
            <span className="meta-item"><Clock size={12} aria-hidden /> {readingMinutes(module)} min read</span>
          </div>
          <h1><span className="topic-num">{module.id}</span> {module.title}</h1>
          <p className="lead">{module.summary}</p>
          <div className="article-actions">
            <BookmarkButton id={module.id} title={module.title} withLabel />
            <div className="level-status" aria-label="Topic completion">
              {[
                { label: 'Read', done: read },
                { label: 'Quiz', done: passed },
                { label: 'Lab', done: !!p.labs?.[module.id] },
                { label: 'Game', done: !!p.games[module.id] },
              ].map((c) => (
                <span key={c.label} className={`level-chip${c.done ? ' done' : ''}`} title={`${c.label}: ${c.done ? 'done' : 'not done'}`}>
                  {c.done ? <CheckCircle2 size={12} /> : <Circle size={12} />} {c.label}
                  <span className="sr-only">{c.done ? ' done' : ' not done'}</span>
                </span>
              ))}
            </div>
          </div>
        </header>

        {prereq && (
          <Callout kind="tip" title="Before you start">
            <p>This topic builds on <Link to={`/module/${prereq.id}`}>{prereq.id} {prereq.title}</Link>.</p>
          </Callout>
        )}
        {module.skills && module.skills.length > 0 && (
          <div className="callout callout-definition skills-box">
            <details>
              <summary>
                {track.exam ? `${track.exam.code} skills covered` : 'Skills covered'} ({module.skills.length})
              </summary>
              <ul>{module.skills.map((s) => <li key={s}>{s}</li>)}</ul>
            </details>
          </div>
        )}

        <section id="key-ideas" className="article-section">
          <h2>Key ideas</h2>
          <Callout kind="definition" title="Covers">
            <p><RichText text={covers} /></p>
          </Callout>
          <ul className="prose-list">
            {points.map((pt) => <li key={pt}><RichText text={pt} /></li>)}
          </ul>
          <div className="lesson-foot">
            {read ? (
              <span className="done-mark"><CheckCircle2 size={14} /> Marked as read</span>
            ) : (
              <button className="btn btn-secondary btn-flat" onClick={() => progress.markTopicRead(module.id)}><Check size={14} /> Mark as read</button>
            )}
            <span className="muted small">{read && passed ? 'Lesson and quiz done.' : 'Read the key ideas and pass the quiz below.'}</span>
          </div>
        </section>

        {module.lessons && module.lessons.length > 0 && (
          <Suspense fallback={<section id="watch" className="article-section"><h2>Watch and explore</h2><div className="lab-loading">Loading the lesson…</div></section>}>
          <LessonLab
            key={module.id}
            lessons={module.lessons}
            build={LABS[module.id] && {
              title: LABS[module.id].title,
              intro: LABS[module.id].intro,
              node: (
                <Suspense fallback={<div className="lab-loading">Loading the 3D lab…</div>}>
                  <LabPanel key={module.id} moduleId={module.id} spec={LABS[module.id]} color={track.color} />
                </Suspense>
              ),
            }}
          />
          </Suspense>
        )}

        <section id="check" className="article-section">
          <h2>Check yourself</h2>
          <Quiz key={module.id} questions={quiz} keys={quizKeys} quizKey={module.id} />
        </section>

      {LABS[module.id] && !module.lessons?.length && (
        <section id="lab" className="card lab-card">
          <div className="game-head">
            <span className="badge">3D lab</span>
            <h2>{LABS[module.id].title}</h2>
          </div>
          <p>{LABS[module.id].intro}</p>
          <Suspense fallback={<div className="lab-loading">Loading the 3D lab…</div>}>
            <LabPanel key={module.id} moduleId={module.id} spec={LABS[module.id]} color={track.color} />
          </Suspense>
        </section>
      )}

      <div id="game" className="anchor" />
      <section className="card game-card" style={{ borderTopColor: track.color }}>
        {gaGame ? (
          <>
            <div className="game-head">
              <span className="game-type-pill" style={{ background: track.color }}>{gaGame.genre}</span>
              <h2>Play: {gaGame.title}</h2>
              {p.games[module.id] ? <span className="muted">Best: {p.games[module.id]} pts</span> : null}
            </div>
            <p>{gaGame.intro}</p>
            <GaGameFrame key={`${module.id}-${gameKey}`} moduleId={module.id} title={gaGame.title} onFinish={recordGame} />
          </>
        ) : (
          <>
            <div className="game-head">
              <span className="game-type-pill" style={{ background: track.color }}>{GAME_TYPE_LABEL[module.game.type]}</span>
              <h2>Play: {module.game.title}</h2>
              {p.games[module.id] ? <span className="muted">Best: {p.games[module.id]} pts</span> : null}
            </div>
            {module.game.type !== 'fix' && <p>{module.game.intro}</p>}
            <GamePlayer key={`${module.id}-${gameKey}`} spec={module.game} onFinish={recordGame} />
          </>
        )}
      </section>

        <section id="related" className="article-section">
          <h2>Related topics</h2>
          <div className="grid grid-3 related-grid">
            {related.map((m) => <TopicCard key={m.id} module={m} track={track} showCategory={false} />)}
          </div>
        </section>

        <nav className="pager" aria-label="Previous and next topic">
          {prev ? (
            <Link to={`/module/${prev.module.id}`} className="card card-link pager-card">
              <span className="muted small"><ArrowLeft size={12} /> Previous</span>
              <span className="pager-title">{prev.module.id} {prev.module.title}</span>
            </Link>
          ) : <span />}
          {next ? (
            <Link to={`/module/${next.module.id}`} className="card card-link pager-card pager-next">
              <span className="muted small">Next <ArrowRight size={12} /></span>
              <span className="pager-title">{next.module.id} {next.module.title}</span>
            </Link>
          ) : <span />}
        </nav>
      </article>
      <aside className="article-aside">
        <TableOfContents items={toc} />
      </aside>
    </div>
  );
}
