import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ALL_MODULES, findModule } from '../data/curriculum';
import { LEVELS, LevelId, QuizQuestion } from '../data/types';
import { GAME_TYPE_LABEL, GamePlayer } from '../games/GamePlayer';
import { GaGameFrame } from '../games/GaGameFrame';
import { GA_GAMES } from '../games/gaGames';
import { shuffle } from '../games/common';
import { LABS } from '../labs';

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
          <p><b>{qi + 1}. {q.q}</b></p>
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
          {score}/{questions.length} correct. {score >= 1 ? 'Level passed.' : 'Get at least one right to pass this level.'}{' '}
          <button className="btn btn-ghost" onClick={() => setAnswers(questions.map(() => null))}>Retry</button>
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

  const recordGame = useCallback((score: number) => progress.recordGame(id, score), [id]);

  if (!found) return <div className="page"><p>Module not found. <Link to="/">Back home</Link></p></div>;
  const { module, track } = found;
  const lesson = module.levels[level];
  const key = `${module.id}:${level}`;
  const gaGame = GA_GAMES[module.id];
  const idx = ALL_MODULES.findIndex((m) => m.module.id === module.id);
  const prev = ALL_MODULES[idx - 1];
  const next = ALL_MODULES[idx + 1];

  return (
    <div className="page module-page">
      <Link to={`/track/${track.slug}`} className="crumb" style={{ color: track.color }}>
        ← Track {track.id}: {track.title}
      </Link>
      <h1>
        <span style={{ color: track.color }}>{module.id}</span> {module.title}
      </h1>
      <p className="lead">{module.summary}</p>
      {module.skills && module.skills.length > 0 && (
        <details className="skills-box" style={{ borderLeftColor: track.color }}>
          <summary>
            {track.exam ? `${track.exam.code} skills covered` : 'Skills covered'} ({module.skills.length})
          </summary>
          <ul>{module.skills.map((s) => <li key={s}>{s}</li>)}</ul>
        </details>
      )}

      <div className="tabs" role="tablist">
        {LEVELS.map((l) => (
          <button
            key={l.id}
            role="tab"
            aria-selected={level === l.id}
            className={`tab ${level === l.id ? 'tab-on' : ''}`}
            style={level === l.id ? { borderColor: track.color, color: track.color } : undefined}
            onClick={() => setLevel(l.id)}
          >
            {l.label} {levelDone(p, module.id, l.id) ? '✓' : ''}
          </button>
        ))}
      </div>

      <section className="lesson card">
        <div className="lesson-topics">Covers: {lesson.topics}</div>
        <h2>Key ideas</h2>
        <ul>
          {lesson.points.map((pt) => <li key={pt}>{pt}</li>)}
        </ul>
        <div className="lesson-foot">
          {p.lessons[key] ? (
            <span className="muted">Read ✓ (+10 XP)</span>
          ) : (
            <button className="btn" onClick={() => progress.markLesson(key)}>I have read this (+10 XP)</button>
          )}
        </div>
      </section>

      <section className="card">
        <h2>Check yourself</h2>
        <Quiz key={key} questions={lesson.quiz} quizKey={key} />
      </section>

      {LABS[module.id] && (
        <section className="card lab-card" style={{ borderTopColor: track.color }}>
          <div className="game-head">
            <span className="game-type-pill" style={{ background: track.color }}>3D lab</span>
            <h2>Lab: {LABS[module.id].title}</h2>
          </div>
          <p>{LABS[module.id].intro}</p>
          <Suspense fallback={<div className="lab-loading">Loading the 3D lab…</div>}>
            <LabPanel key={module.id} moduleId={module.id} spec={LABS[module.id]} color={track.color} />
          </Suspense>
        </section>
      )}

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

      <nav className="pager">
        {prev ? <Link to={`/module/${prev.module.id}`}>← {prev.module.id} {prev.module.title}</Link> : <span />}
        {next ? <Link to={`/module/${next.module.id}`}>{next.module.id} {next.module.title} →</Link> : <span />}
      </nav>
    </div>
  );
}
