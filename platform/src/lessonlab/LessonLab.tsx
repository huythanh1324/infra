import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { ExternalLink, FlaskConical, PlayCircle } from 'lucide-react';
import { BOOKS, bookChapterUrl, bookUrl } from '../data/books';
import type { BookLessonRef } from '../data/types';
import { BUILD, LESSON_LABS, sceneFor } from '.';

/** What a lesson page tells its parent through papermorph/site/<book>/lib/machine.js. */
interface BeatMsg {
  type: 'papermorph:beat';
  book: string;
  chapter: number;
  beat: string;
  index: number;
  playing: boolean;
  started: boolean;
}

/**
 * The animated lesson and its lab in one place. The lesson plays on top; the lab below shows an interactive picture
 * of what the lesson is explaining and changes as it plays. Clicking a step jumps the lesson there. After the
 * teaching, the topic's 3D lab (`build`) takes over, so the learner applies the idea.
 */
export function LessonLab({ lessons, build }: { lessons: BookLessonRef[]; build?: { title: string; intro: string; node: ReactNode } }) {
  const items = lessons.filter((l) => BOOKS[l.book]?.chapters[l.chapter]);
  const [active, setActive] = useState(0);
  const [msg, setMsg] = useState<BeatMsg | null>(null);
  const [follow, setFollow] = useState(true);
  const [pinned, setPinned] = useState<string | null>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const lastScene = useRef<string | null>(null);

  const cur = items[Math.min(active, items.length - 1)];
  // the lesson can move on to the next chapter by itself, so the chapter on screen comes from the lesson when it says
  const book = msg?.book ?? cur?.book;
  const chapter = msg && msg.book === cur?.book ? msg.chapter : cur?.chapter;
  const lab = book ? LESSON_LABS[book]?.[chapter] : undefined;
  const following = lab ? sceneFor(lab, msg?.chapter === chapter ? msg.beat : undefined, !!build) : null;

  useEffect(() => {
    const on = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== frame.current?.contentWindow) return;
      const d = e.data as BeatMsg;
      if (d?.type === 'papermorph:beat') setMsg((m) => (m && JSON.stringify(m) === JSON.stringify(d) ? m : d));
    };
    window.addEventListener('message', on);
    return () => window.removeEventListener('message', on);
  }, []);

  // when the lesson moves on to a new idea, a scene picked by hand gives way again (while following)
  useEffect(() => {
    if (following && following !== lastScene.current) {
      if (lastScene.current !== null && follow) setPinned(null);
      lastScene.current = following;
    }
  }, [following, follow]);

  useEffect(() => {
    setMsg(null);
    setPinned(null);
    lastScene.current = null;
  }, [active]);

  const post = useCallback((data: object) => frame.current?.contentWindow?.postMessage(data, window.location.origin), []);
  const pick = (key: string) => {
    setPinned(key);
    if (key === BUILD) post({ type: 'papermorph:pause' });
    else post({ type: 'papermorph:seek', beat: key });
  };

  if (!cur) return null;
  const meta = BOOKS[cur.book];
  const src = bookChapterUrl(cur.book, cur.chapter);
  const shown = pinned ?? following;
  const scene = lab && shown && shown !== BUILD ? lab.scenes[shown] : null;
  const steps = lab ? Object.entries(lab.scenes) : [];
  const live = msg?.playing && follow && !pinned;

  return (
    <section id="watch" className="article-section lesson-lab">
      <h2>Watch and explore</h2>
      <p className="muted">
        The lab under the lesson shows what the lesson is explaining and changes as it plays. Try things in it at any time,
        or click a step to jump the lesson there. Press Space to play, C for captions, F for full screen.
      </p>
      {items.length > 1 && (
        <div className="book-lesson-list" role="tablist" aria-label="Lessons">
          {items.map((l, i) => {
            const ch = BOOKS[l.book].chapters[l.chapter];
            const on = l.book === book && l.chapter === chapter;
            return (
              <button key={`${l.book}-${l.chapter}`} role="tab" aria-selected={on} className={`book-lesson${on ? ' active' : ''}`} onClick={() => setActive(i)}>
                <PlayCircle size={16} aria-hidden />
                <span>
                  <b>Lesson {l.chapter}. {ch.title}</b>
                  <span className="muted small">{ch.minutes} min · {ch.covers}</span>
                </span>
              </button>
            );
          })}
        </div>
      )}
      <div className="ll-card">
        <div className="book-frame-wrap ll-frame">
          <iframe ref={frame} key={src} className="book-frame" title={meta.chapters[cur.chapter].title} src={src} allow="fullscreen; autoplay" allowFullScreen loading="lazy" />
        </div>
        {lab && (
          <>
            <div className="ll-steps" role="tablist" aria-label="Lab steps">
              {steps.map(([key, s], i) => (
                <button key={key} role="tab" aria-selected={shown === key} className={`ll-step${shown === key ? ' active' : ''}`} onClick={() => pick(key)} title={`Show this in the lab and jump the lesson to “${s.title}”`}>
                  <span className="ll-step-n">{i + 1}</span> {s.title}
                </button>
              ))}
              {build && (
                <button role="tab" aria-selected={shown === BUILD} className={`ll-step ll-step-build${shown === BUILD ? ' active' : ''}`} onClick={() => pick(BUILD)}>
                  <FlaskConical size={13} aria-hidden /> Build it in 3D
                </button>
              )}
            </div>
            <div className="ll-panel">
              <div className="ll-head">
                <span className="badge">{shown === BUILD ? '3D lab' : 'Lesson lab'}</span>
                <h3>{shown === BUILD ? build?.title : scene?.title}</h3>
                <span className={`ll-live${live ? ' on' : ''}`} aria-live="polite">{live ? 'following the lesson' : ''}</span>
                <label className="ll-follow">
                  <input type="checkbox" checked={follow} onChange={(e) => { setFollow(e.target.checked); setPinned(e.target.checked ? null : shown); }} />
                  Follow the lesson
                </label>
              </div>
              {shown === BUILD && build ? (
                <>
                  <p className="ll-try">{build.intro} Use what the lesson showed.</p>
                  {build.node}
                </>
              ) : scene ? (
                <>
                  <p className="ll-try"><b>Try:</b> {scene.try}</p>
                  <div className="ll-scene" key={`${chapter}-${shown}`}>
                    <scene.Scene />
                  </div>
                </>
              ) : null}
            </div>
          </>
        )}
      </div>
      <p className="muted small">
        <a href={src} target="_blank" rel="noreferrer">Open the lesson in a new tab <ExternalLink size={12} aria-hidden /></a>
        {' · '}<a href={bookUrl(cur.book)} target="_blank" rel="noreferrer">All lessons of <i>{meta.title}</i></a>
        {' · '}Concepts from {meta.source.authors}, <i>{meta.source.title}</i> ({meta.source.edition}). Explanations, animations, labs and questions are original; lessons made with Papermorph.
      </p>
    </section>
  );
}
