import { useState } from 'react';
import { ExternalLink, PlayCircle } from 'lucide-react';
import { BOOKS, bookChapterUrl, bookUrl } from '../../data/books';
import type { BookLessonRef } from '../../data/types';

/** The animated lessons for a topic: a player in a frame and a list to switch between them. */
export function BookLessons({ lessons }: { lessons: BookLessonRef[] }) {
  const items = lessons.filter((l) => BOOKS[l.book]?.chapters[l.chapter]);
  const [active, setActive] = useState(0);
  if (items.length === 0) return null;
  const cur = items[Math.min(active, items.length - 1)];
  const book = BOOKS[cur.book];
  const src = bookChapterUrl(cur.book, cur.chapter);
  return (
    <section id="watch" className="article-section book-lessons">
      <h2>Watch the lesson{items.length > 1 ? 's' : ''}</h2>
      <p className="muted">
        Short animated lessons from <a href={bookUrl(cur.book)} target="_blank" rel="noreferrer"><i>{book.title}</i></a>, with quick checks
        inside the picture. Press Space to play, C for captions, F for full screen.
      </p>
      {items.length > 1 && (
        <div className="book-lesson-list" role="tablist" aria-label="Lessons">
          {items.map((l, i) => {
            const ch = BOOKS[l.book].chapters[l.chapter];
            return (
              <button key={`${l.book}-${l.chapter}`} role="tab" aria-selected={i === active} className={`book-lesson${i === active ? ' active' : ''}`} onClick={() => setActive(i)}>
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
      <div className="book-frame-wrap">
        <iframe key={src} className="book-frame" title={book.chapters[cur.chapter].title} src={src} allow="fullscreen; autoplay" allowFullScreen loading="lazy" />
      </div>
      <p className="muted small">
        <a href={src} target="_blank" rel="noreferrer">Open in a new tab <ExternalLink size={12} aria-hidden /></a>
        {' · '}Concepts from {book.source.authors}, <i>{book.source.title}</i> ({book.source.edition}). Explanations, animations and questions are original; made with Papermorph.
      </p>
    </section>
  );
}
