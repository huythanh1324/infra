window.TIMINGS = {
 "intro": {
  "dur": 6.216,
  "marks": {
   "sub": 1.679
  },
  "cues": [
   [
    0.105,
    "Lesson four."
   ],
   [
    1.679,
    "Why where your data lives matters more than how fast your processor is."
   ]
  ]
 },
 "ladder": {
  "dur": 32.088,
  "marks": {
   "reg": 4.848,
   "l1": 8.393,
   "dram": 11.77,
   "ssd": 14.552,
   "hdd": 18.707,
   "scale": 21.612
  },
  "cues": [
   [
    0.035,
    "Storage comes in layers, from small and fast to large and slow."
   ],
   [
    4.848,
    "Registers answer in a fraction of a nanosecond."
   ],
   [
    8.393,
    "The level one cache takes about one nanosecond."
   ],
   [
    11.77,
    "Main memory takes about a hundred."
   ],
   [
    14.552,
    "A solid state drive, about a hundred microseconds."
   ],
   [
    18.707,
    "A spinning disk, about ten milliseconds."
   ],
   [
    21.612,
    "Stretch time so that one nanosecond becomes one second."
   ],
   [
    25.579,
    "Then main memory takes about a minute and a half, an SSD a full day, and a disk four months."
   ]
  ]
 },
 "cache": {
  "dur": 24.48,
  "marks": {
   "ask": 3.937,
   "miss": 6.745,
   "line": 12.99,
   "hit": 20.449
  },
  "cues": [
   [
    0.16,
    "Each layer acts as a cache for the slower one below it."
   ],
   [
    3.937,
    "The processor asks for one value."
   ],
   [
    6.745,
    "If the level one cache does not have it, that is a miss, and the request goes down a level."
   ],
   [
    12.99,
    "When the data is found, a whole block of neighbouring bytes, a cache line of sixty-four bytes, is copied up."
   ],
   [
    20.449,
    "The next request for a nearby value is a hit, served at once."
   ]
  ]
 },
 "q1": {
  "dur": 5.256,
  "marks": {},
  "cues": [
   [
    0.109,
    "Quick check."
   ],
   [
    1.354,
    "Why copy sixty-four bytes when only eight were asked for?"
   ]
  ]
 },
 "locality": {
  "dur": 29.472,
  "marks": {
   "grid": 5.163,
   "rows": 9.567,
   "cols": 16.501,
   "same": 25.027
  },
  "cues": [
   [
    0.035,
    "Programs that reuse data, or walk through it in order, have good locality."
   ],
   [
    5.163,
    "Here is a table of numbers, stored in memory row by row."
   ],
   [
    9.567,
    "Walk it row by row, and each cache line serves eight values in a row: one miss, then seven hits."
   ],
   [
    16.501,
    "Walk it column by column, and every step jumps to a different line."
   ],
   [
    21.328,
    "With a large table, nearly every access misses."
   ],
   [
    25.027,
    "Same work, same answer."
   ],
   [
    27.044,
    "The column walk can be many times slower."
   ]
  ]
 },
 "infra": {
  "dur": 21.048,
  "marks": {
   "cdn": 3.258,
   "redis": 8.07,
   "pagecache": 12.375,
   "rule": 17.002
  },
  "cues": [
   [
    0.049,
    "The same idea runs whole data centres."
   ],
   [
    3.258,
    "A content delivery network keeps copies of pages near the users."
   ],
   [
    8.07,
    "An in-memory cache like Redis sits in front of a slower database."
   ],
   [
    12.375,
    "The operating system keeps recently read file blocks in memory."
   ],
   [
    17.002,
    "Keep the data that is used often close to the place that uses it."
   ]
  ]
 },
 "q2": {
  "dur": 3.648,
  "marks": {},
  "cues": [
   [
    0.109,
    "Quick check."
   ],
   [
    1.421,
    "Work out the average access time."
   ]
  ]
 },
 "wrap": {
  "dur": 23.352,
  "marks": {
   "w1": 1.436,
   "w2": 7.819,
   "w3": 12.122,
   "w4": 15.545,
   "end": 21.306
  },
  "cues": [
   [
    0.107,
    "To sum up."
   ],
   [
    1.436,
    "Storage is a hierarchy: each level is smaller, faster and closer than the one below."
   ],
   [
    7.819,
    "Each level caches the next, and moves whole lines at a time."
   ],
   [
    12.122,
    "Code with good locality gets mostly hits."
   ],
   [
    15.545,
    "Average access time is the hit time plus the miss rate times the miss penalty."
   ],
   [
    21.306,
    "Now try the lesson practice."
   ]
  ]
 },
 "final1": {
  "dur": 4.104,
  "marks": {},
  "cues": [
   [
    0.073,
    "Lesson practice."
   ],
   [
    1.758,
    "Sort these from fastest to slowest."
   ]
  ]
 },
 "final2": {
  "dur": 3.528,
  "marks": {},
  "cues": [
   [
    0.132,
    "One more."
   ],
   [
    1.487,
    "A service is slow under load."
   ]
  ]
 },
 "finish": {
  "dur": 3.408,
  "marks": {},
  "cues": [
   [
    0.116,
    "Well done."
   ],
   [
    1.442,
    "That is the end of lesson four."
   ]
  ]
 }
};
