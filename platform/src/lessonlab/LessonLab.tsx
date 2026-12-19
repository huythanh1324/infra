import { useEffect, useRef, useState, type ReactNode } from 'react';
import { BookOpen, FlaskConical } from 'lucide-react';
import { BOOKS } from '../data/books';
import type { BookLessonRef } from '../data/types';
import { BUILD, LESSON_LABS } from '.';
import { LESSON_TEXT } from './text';

/**
 * The lesson as text on the left and its lab as the main screen on the right. The lab shows the idea of the
 * section being read and changes as the reader scrolls. Clicking a step scrolls the text there. The summary
 * hands over to the topic's 3D lab (`build`), so the learner applies the idea.
 */
export function LessonLab({ lessons, build }: { lessons: BookLessonRef[]; build?: { title: string; intro: string; node: ReactNode } }) {
  const items = lessons.filter((l) => BOOKS[l.book]?.chapters[l.chapter] && LESSON_TEXT[l.book]?.[l.chapter]);
  const [active, setActive] = useState(0);
  const [reading, setReading] = useState<string | null>(null);
  const [follow, setFollow] = useState(true);
  const [pinned, setPinned] = useState<string | null>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const lastScene = useRef<string | null>(null);
  // while the text scrolls to a step that was clicked, the sections it passes do not change the lab
  const jumping = useRef<number | null>(null);

  const cur = items[Math.min(active, items.length - 1)];
  const lab = cur ? LESSON_LABS[cur.book]?.[cur.chapter] : undefined;
  const text = cur ? LESSON_TEXT[cur.book]?.[cur.chapter] : undefined;
  const sceneKeys = lab ? Object.keys(lab.scenes) : [];
  // the section being read picks the scene; the summary hands over to the 3D lab
  const following = reading === 'wrap' ? (build ? BUILD : sceneKeys[sceneKeys.length - 1]) : reading && lab?.scenes[reading] ? reading : sceneKeys[0] ?? null;

  // which section is being read: the first one that reaches into the upper part of the text column
  useEffect(() => {
    const root = textRef.current;
    if (!root) return;
    const seen = new Map<string, boolean>();
    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) seen.set((e.target as HTMLElement).dataset.beat!, e.isIntersecting);
        const order = [...root.querySelectorAll<HTMLElement>('[data-beat]')].map((el) => el.dataset.beat!);
        const first = order.find((b) => seen.get(b));
        if (first && jumping.current === null) setReading(first);
      },
      { root, rootMargin: '0px 0px -55% 0px', threshold: 0 },
    );
    root.querySelectorAll('[data-beat]').forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [active]);

  // when the reader moves on to a new idea, a scene picked by hand gives way again (while following)
  useEffect(() => {
    if (following && following !== lastScene.current) {
      if (lastScene.current !== null && follow) setPinned(null);
      lastScene.current = following;
    }
  }, [following, follow]);

  useEffect(() => {
    setReading(null);
    setPinned(null);
    lastScene.current = null;
    textRef.current?.scrollTo({ top: 0 });
  }, [active]);

  const scrollTo = (beat: string) => {
    const root = textRef.current;
    const el = root?.querySelector<HTMLElement>(`[data-beat="${beat}"]`);
    if (!root || !el) return;
    if (jumping.current !== null) window.clearTimeout(jumping.current);
    jumping.current = window.setTimeout(() => { jumping.current = null; setReading(beat); }, 900);
    root.scrollTo({ top: el.offsetTop - 12, behavior: 'smooth' });
  };
  const pick = (key: string) => {
    setPinned(key);
    scrollTo(key === BUILD ? 'wrap' : key);
  };

  if (!cur || !text) return null;
  const meta = BOOKS[cur.book];
  const ch = meta.chapters[cur.chapter];
  const shown = pinned ?? following;
  const scene = lab && shown && shown !== BUILD ? lab.scenes[shown] : null;
  const num = (beat: string) => sceneKeys.indexOf(beat) + 1;

  return (
    <section id="watch" className="lesson-study" aria-label="Lesson and lab">
      <div className="ls-text" ref={textRef}>
        {items.length > 1 && (
          <div className="ls-lessons" role="tablist" aria-label="Lessons">
            {items.map((l, i) => (
              <button key={`${l.book}-${l.chapter}`} role="tab" aria-selected={i === active} className={`ls-lesson${i === active ? ' active' : ''}`} onClick={() => setActive(i)} title={BOOKS[l.book].chapters[l.chapter].title}>
                Lesson {l.chapter}
              </button>
            ))}
          </div>
        )}
        <p className="ls-kicker"><BookOpen size={13} aria-hidden /> Lesson {cur.chapter} · {ch.minutes} min read</p>
        <h2 className="ls-title">{ch.title}</h2>
        <p className="ls-lead">{text.lead}</p>
        {text.sections.map((s) => {
          const isOn = s.beat === 'wrap' ? shown === BUILD : shown === s.beat;
          return (
            <section key={s.beat} data-beat={s.beat} className={`ls-sec${isOn ? ' on' : ''}`}>
              <h3>
                {s.beat !== 'wrap' && num(s.beat) > 0 && <span className="ls-n">{num(s.beat)}</span>}
                {s.title}
              </h3>
              {s.beat === 'wrap' ? (
                <ul>{s.text.map((t) => <li key={t}>{t}</li>)}</ul>
              ) : (
                s.text.map((t) => <p key={t}>{t}</p>)
              )}
              {s.beat !== 'wrap' && lab?.scenes[s.beat] && shown !== s.beat && (
                <button className="ls-show" onClick={() => pick(s.beat)}>Show this in the lab →</button>
              )}
              {s.beat === 'wrap' && build && (
                <button className="ll-btn on ls-build" onClick={() => pick(BUILD)}><FlaskConical size={13} aria-hidden /> Now build it in 3D →</button>
              )}
            </section>
          );
        })}
        <p className="ls-credit">
          Concepts from {meta.source.authors}, <i>{meta.source.title}</i> ({meta.source.edition}). Explanations, labs and questions are original.
        </p>
      </div>

      <div className="ls-lab">
        {lab && (
          <div className="ll-steps" role="tablist" aria-label="Lab steps">
            {Object.entries(lab.scenes).map(([key, s], i) => (
              <button key={key} role="tab" aria-selected={shown === key} className={`ll-step${shown === key ? ' active' : ''}`} onClick={() => pick(key)} title={`Show “${s.title}” and scroll the text there`}>
                <span className="ll-step-n">{i + 1}</span> {s.title}
              </button>
            ))}
            {build && (
              <button role="tab" aria-selected={shown === BUILD} className={`ll-step ll-step-build${shown === BUILD ? ' active' : ''}`} onClick={() => pick(BUILD)}>
                <FlaskConical size={13} aria-hidden /> Build it in 3D
              </button>
            )}
          </div>
        )}
        <div className="ll-panel">
          <div className="ll-head">
            <span className="badge">{shown === BUILD ? '3D lab' : 'Lab'}</span>
            <h3>{shown === BUILD ? build?.title : scene?.title}</h3>
            <label className="ll-follow">
              <input type="checkbox" checked={follow} onChange={(e) => { setFollow(e.target.checked); setPinned(e.target.checked ? null : shown); }} />
              Follow my reading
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
              <div className="ll-scene" key={`${cur.chapter}-${shown}`}>
                <scene.Scene />
              </div>
            </>
          ) : null}
        </div>
      </div>
    </section>
  );
}
