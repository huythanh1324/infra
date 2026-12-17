# Inside the Machine: chapter map

Source: Bryant & O'Hallaron, *Computer Systems: A Programmer's Perspective*, 3rd ed. Lessons re-create the
concepts in original words, examples and drawings; nothing on screen is copied from the book.

| # | Title | Book chapters | Track 1 module | Minutes | Status |
|---|---|---|---|---|---|
| 1 | From source code to a running program | 1 (tour), 7 (linking) | 1.1, 1.4 | 4 | ready |
| 2 | Bits, bytes and integers | 2 | 1.1 | 4 | ready |
| 3 | Inside the CPU | 3, 4, 5 | 1.1 | 4 | ready |
| 4 | Caches and the memory hierarchy | 1.5–1.6, 6 | 1.1 | 4 | ready |
| 5 | Processes, system calls and signals | 8, 10 | 1.2 | 4 | ready |
| 6 | Virtual memory | 9 | 1.5 (and 1.1) | 4 | ready |
| 7 | Sockets and servers | 11, 12 | 1.3 | 4 | ready |

Not covered yet: machine-level code in depth (ch3 assembly details), the Y86 processor design (ch4),
optimisation techniques (ch5), dynamic memory allocation (ch9.9), robust I/O (ch10 RIO), thread
synchronisation beyond a lock (ch12 semaphores, deadlock).

## Choices and errata
- Example programs are new (greet.c, payroll/compute_tax, a request counter) rather than the book's.
- Latency figures in lesson 4 are order-of-magnitude values, labelled as typical.
- Lesson 3's sorted/random bar is labelled illustrative, not a measurement.
