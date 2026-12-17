import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Circle, Clock, FileQuestion, Layers } from 'lucide-react';
import { ALL_MODULES, findModule } from '../data/curriculum';
import { categoryOf, readingMinutes } from '../data/categories';
import { LEVELS, LevelId, QuizQuestion } from '../data/types';
import { GAME_TYPE_LABEL, GamePlayer } from '../games/GamePlayer';
import { GaGameFrame } from '../games/GaGameFrame';
import { GA_GAMES } from '../games/gaGames';
import { shuffle } from '../games/common';
import { LABS } from '../labs';
import { BookmarkButton } from '../components/learning/BookmarkButton';
import { BookLessons } from '../components/learning/BookLessons';
import { TopicCard } from '../components/learning/TopicCard';
import { ReadingProgress, TableOfContents, type TocItem } from '../components/learning/TableOfContents';
import { Callout } from '../components/common/Callout';
import { RichText } from '../components/common/CodeBlock';
import { EmptyState } from '../components/common/EmptyState';
import { TrackDot } from '../components/ui';
import { workspace } from '../workspace';

// three.js is large, so the 3D lab loads only when a module page opens
const LabPanel = lazy(() => import('../labs/LabPanel'));
import { levelDone, progress, useProgress } from '../progress';

function Quiz({ questions, quizKey }: { questions: QuizQuestion[]; quizKey: string }) {
  const [answers, setAnswers] = useState<(number | null)[]>(questions.map(() => null));
  // show options in a random order each time the quiz opens, so the answer is never always first
  const orders = useMemo(() => questions.map((q) => shuffle(q.options.map((_, i) => i))), [questions, quizKey]);
  const submitted = answers.every((a) => a !== null);
  const score = answers.filter((a, i) => a === questions[i].answer).length;

  useEffect(() => {
    setAnswers(questions.map(() => null));
  }, [quizKey, questions]);
  useEffect(() => {
    if (submitted) progress.recordQuiz(quizKey, score);
  }, [submitted, score, quizKey]);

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
            {score}/{questions.length} correct. {score >= 1 ? 'Level passed.' : 'Get at least one right to pass this level.'}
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
  const [level, setLevel] = useState<LevelId>(p.level);
  const [gameKey, setGameKey] = useState(0);

  useEffect(() => {
    setLevel(progress.get().level);
    setGameKey((k) => k + 1);
  }, [id]);
  useEffect(() => {
    if (found) workspace.visit(found.module.id);
  }, [found]);

  const recordGame = useCallback((score: number) => progress.recordGame(id, score), [id]);

  const toc = useMemo<TocItem[]>(
    () => [
      { id: 'key-ideas', label: 'Key ideas' },
      ...(found?.module.lessons?.length ? [{ id: 'watch', label: 'Animated lessons' }] : []),
      { id: 'check', label: 'Check yourself' },
      ...(found && LABS[found.module.id] ? [{ id: 'lab', label: '3D lab' }] : []),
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
  const lesson = module.levels[level];
  const key = `${module.id}:${level}`;
  const gaGame = GA_GAMES[module.id];
  const idx = ALL_MODULES.findIndex((m) => m.module.id === module.id);
  const prev = ALL_MODULES[idx - 1];
  const next = ALL_MODULES[idx + 1];
  const cat = categoryOf(track);
  const posInTrack = track.modules.findIndex((m) => m.id === module.id);
  const prereq = posInTrack > 0 ? track.modules[posInTrack - 1] : undefined;
  const related = track.modules.filter((m) => m.id !== module.id).slice(0, 3);
  const levelLabel = LEVELS.find((l) => l.id === level)!.label;
  const passed = levelDone(p, module.id, level);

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
            <span className="meta-item"><Clock size={12} aria-hidden /> {readingMinutes(module, level)} min read</span>
            <span>·</span>
            <span className="meta-item"><Layers size={12} aria-hidden /> 3 levels</span>
          </div>
          <h1><span className="topic-num">{module.id}</span> {module.title}</h1>
          <p className="lead">{module.summary}</p>
          <div className="article-actions">
            <BookmarkButton id={module.id} title={module.title} withLabel />
            <div className="level-status" aria-label="Level completion">
              {LEVELS.map((l) => {
                const done = levelDone(p, module.id, l.id);
                return (
                  <span key={l.id} className={`level-chip${done ? ' done' : ''}`} title={done ? `${l.label}: completed` : `${l.label}: not completed`}>
                    {done ? <CheckCircle2 size={12} /> : <Circle size={12} />} {l.label}
                    <span className="sr-only">{done ? ' completed' : ' not completed'}</span>
                  </span>
                );
              })}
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

        <div className="level-tabs">
          <span className="muted small">Level</span>
          <div className="segmented" role="tablist" aria-label="Lesson level">
            {LEVELS.map((l) => (
              <button key={l.id} role="tab" aria-selected={level === l.id} onClick={() => setLevel(l.id)}>
                {l.label} {levelDone(p, module.id, l.id) ? <Check size={12} aria-label="completed" /> : null}
              </button>
            ))}
          </div>
        </div>

        <section id="key-ideas" className="article-section">
          <h2>Key ideas</h2>
          <Callout kind="definition" title={`${levelLabel} level covers`}>
            <p><RichText text={lesson.topics} /></p>
          </Callout>
          <ul className="prose-list">
            {lesson.points.map((pt) => <li key={pt}><RichText text={pt} /></li>)}
          </ul>
          <div className="lesson-foot">
            {p.lessons[key] ? (
              <span className="done-mark"><CheckCircle2 size={14} /> Marked as read</span>
            ) : (
              <button className="btn btn-secondary btn-flat" onClick={() => progress.markLesson(key)}><Check size={14} /> Mark as read</button>
            )}
            <span className="muted small">{passed ? `${levelLabel} level completed.` : 'Read the key ideas and pass the quiz to complete this level.'}</span>
          </div>
        </section>

        {module.lessons && <BookLessons key={module.id} lessons={module.lessons} />}

        <section id="check" className="article-section">
          <h2>Check yourself</h2>
          <Quiz key={key} questions={lesson.quiz} quizKey={key} />
        </section>

      {LABS[module.id] && (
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
