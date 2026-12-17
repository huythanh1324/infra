window.TIMINGS = {
 "intro": {
  "dur": 5.208,
  "marks": {
   "sub": 1.582
  },
  "cues": [
   [
    0.108,
    "Lesson one."
   ],
   [
    1.582,
    "How the text you type becomes a program the machine can run."
   ]
  ]
 },
 "bits": {
  "dur": 23.256,
  "marks": {
   "byte": 4.643,
   "ctx": 6.504,
   "asA": 9.087,
   "as65": 12.281,
   "asOp": 15.229,
   "rule": 19.258
  },
  "cues": [
   [
    0.112,
    "Everything in a computer is stored as bits, ones and zeros."
   ],
   [
    4.643,
    "Eight bits make a byte."
   ],
   [
    6.504,
    "But a byte has no meaning on its own."
   ],
   [
    9.087,
    "Read as text, this one is the letter A."
   ],
   [
    12.281,
    "Read as a number, it is sixty-five."
   ],
   [
    15.229,
    "Read by the processor, it could be part of an instruction."
   ],
   [
    19.258,
    "The bits are the same."
   ],
   [
    20.962,
    "The context decides what they mean."
   ]
  ]
 },
 "pipe": {
  "dur": 32.184,
  "marks": {
   "pre": 7.231,
   "cc": 11.232,
   "as": 16.844,
   "ld": 22.138,
   "exe": 28.868
  },
  "cues": [
   [
    0.137,
    "Now take a small program, greet.c."
   ],
   [
    3.436,
    "To the computer it is just a file of text characters."
   ],
   [
    7.231,
    "First, the preprocessor pastes in the header files it asks for."
   ],
   [
    11.232,
    "The compiler then translates C into assembly, a readable list of machine steps."
   ],
   [
    16.844,
    "The assembler turns those steps into binary machine code, an object file."
   ],
   [
    22.138,
    "Finally, the linker joins that object file with library code, like the function that prints text, and writes one executable file you can run."
   ]
  ]
 },
 "q1": {
  "dur": 3.912,
  "marks": {},
  "cues": [
   [
    0.109,
    "Quick check."
   ],
   [
    1.435,
    "Which stage brought in the library's code?"
   ]
  ]
 },
 "link": {
  "dur": 32.208,
  "marks": {
   "sym": 2.464,
   "need": 7.811,
   "lib": 12.15,
   "res": 14.54,
   "dyn": 18.58,
   "err": 26.645
  },
  "cues": [
   [
    0.119,
    "Why does the linker matter so much?"
   ],
   [
    2.464,
    "Each object file lists the names it defines and the names it only uses."
   ],
   [
    7.811,
    "greet.o defines main, but it only calls printf."
   ],
   [
    12.15,
    "The library defines printf."
   ],
   [
    14.54,
    "The linker matches every use to exactly one definition."
   ],
   [
    18.58,
    "With dynamic linking, that match is finished at run time, when the program starts and a shared library is loaded."
   ],
   [
    26.645,
    "If no definition exists anywhere, you get the famous error: undefined reference."
   ]
  ]
 },
 "run": {
  "dur": 28.56,
  "marks": {
   "load": 3.007,
   "fetch": 7.613,
   "out": 13.549,
   "slow": 16.056
  },
  "cues": [
   [
    0.173,
    "Now you type the program's name in a shell."
   ],
   [
    3.007,
    "The loader copies its code and data from the disk into main memory."
   ],
   [
    7.613,
    "The processor then fetches instructions from memory, one after another, and runs them."
   ],
   [
    13.549,
    "The greeting travels to the display."
   ],
   [
    16.056,
    "Notice how much copying there is."
   ],
   [
    18.406,
    "Moving data between disk, memory and processor costs far more time than the work itself, which is why caches exist."
   ],
   [
    26.995,
    "That is a later lesson."
   ]
  ]
 },
 "q2": {
  "dur": 5.256,
  "marks": {},
  "cues": [
   [
    0.109,
    "Quick check."
   ],
   [
    1.42,
    "A build fails with an error."
   ],
   [
    3.533,
    "Which stage reported it?"
   ]
  ]
 },
 "wrap": {
  "dur": 22.704,
  "marks": {
   "w1": 1.439,
   "w2": 4.176,
   "w3": 8.651,
   "w4": 14.848,
   "end": 20.645
  },
  "cues": [
   [
    0.107,
    "To sum up."
   ],
   [
    1.439,
    "Bits only mean something in context."
   ],
   [
    4.176,
    "A build is a pipeline: preprocess, compile, assemble, link."
   ],
   [
    8.651,
    "The linker connects uses of a name to its definition, at build time or at start-up."
   ],
   [
    14.848,
    "Running a program means copying it from disk into memory, then fetching instructions."
   ],
   [
    20.645,
    "Now try the lesson practice."
   ]
  ]
 },
 "final1": {
  "dur": 4.128,
  "marks": {},
  "cues": [
   [
    0.073,
    "Lesson practice."
   ],
   [
    1.79,
    "Match each file to what it contains."
   ]
  ]
 },
 "final2": {
  "dur": 5.088,
  "marks": {},
  "cues": [
   [
    0.132,
    "One more."
   ],
   [
    1.493,
    "A program that built fine will not start on a new server."
   ]
  ]
 },
 "finish": {
  "dur": 3.432,
  "marks": {},
  "cues": [
   [
    0.116,
    "Well done."
   ],
   [
    1.433,
    "That is the end of lesson one."
   ]
  ]
 }
};
