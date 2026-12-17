/**
 * Papermorph books: animated, narrated lessons with quick checks, made with the Papermorph skill
 * (.claude/skills/papermorph). Each is a static folder in /papermorph/site/<slug>/ that
 * scripts/sync-books.mjs copies to public/books/<slug>/ before dev and build.
 */
export interface BookChapter {
  title: string;
  minutes: number;
  /** what the lesson covers, one line */
  covers: string;
}

export interface Book {
  slug: string;
  title: string;
  /** the work the lessons are based on: concepts only, every explanation and drawing is original */
  source: { title: string; authors: string; edition: string };
  chapters: Record<number, BookChapter>;
}

export const BOOKS: Record<string, Book> = {
  'inside-the-machine': {
    slug: 'inside-the-machine',
    title: 'Inside the Machine',
    source: {
      title: 'Computer Systems: A Programmer’s Perspective',
      authors: 'Randal E. Bryant and David R. O’Hallaron',
      edition: '3rd edition, Pearson, 2016',
    },
    chapters: {
      1: { title: 'From source code to a running program', minutes: 4, covers: 'bits and context, the build pipeline, linking, loading' },
      2: { title: 'Bits, bytes and integers', minutes: 4, covers: 'binary and hex, two’s complement, overflow, byte order, floating point' },
      3: { title: 'Inside the CPU', minutes: 4, covers: 'fetch-decode-execute, registers and the stack, pipelining, branch prediction' },
      4: { title: 'Caches and the memory hierarchy', minutes: 4, covers: 'latency ladder, cache lines, hits and misses, locality, caching in infrastructure' },
      5: { title: 'Processes, system calls and signals', minutes: 4, covers: 'context switches, exceptions, fork/exec/wait, file descriptors, signals' },
      6: { title: 'Virtual memory', minutes: 4, covers: 'address spaces, page tables, the TLB, page faults, copy on write, nested paging' },
      7: { title: 'Sockets and servers', minutes: 4, covers: 'client-server, DNS, the socket calls, HTTP, concurrent servers and locks' },
    },
  },
};

const pad = (n: number) => String(n).padStart(2, '0');
/** URL of a lesson page, relative to the site root (the app uses a HashRouter, so relative URLs resolve from /). */
export const bookChapterUrl = (book: string, chapter: number) => `books/${book}/ch${pad(chapter)}/`;
export const bookUrl = (book: string) => `books/${book}/`;
