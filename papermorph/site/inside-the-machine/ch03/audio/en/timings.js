window.TIMINGS = {
 "intro": {
  "dur": 5.568,
  "marks": {
   "sub": 1.585
  },
  "cues": [
   [
    0.105,
    "Lesson three."
   ],
   [
    1.585,
    "What the processor actually does, billions of times a second."
   ]
  ]
 },
 "loop": {
  "dur": 28.92,
  "marks": {
   "pc": 2.894,
   "fetch": 8.305,
   "decode": 11.793,
   "exec": 14.451,
   "next": 17.817,
   "jump": 21.269
  },
  "cues": [
   [
    0.124,
    "A processor runs one simple loop."
   ],
   [
    2.894,
    "A register called the program counter holds the address of the next instruction."
   ],
   [
    8.305,
    "Fetch: read the instruction at that address from memory."
   ],
   [
    11.793,
    "Decode: work out what it asks for."
   ],
   [
    14.451,
    "Execute: do it, here adding two registers."
   ],
   [
    17.817,
    "Then move the program counter on, and go again."
   ],
   [
    21.269,
    "A jump instruction simply writes a new address into the program counter."
   ],
   [
    26.25,
    "That is how loops and if statements work."
   ]
  ]
 },
 "regs": {
  "dur": 35.088,
  "marks": {
   "fast": 5.822,
   "stack": 11.672,
   "call": 17.026,
   "frame": 23.991,
   "ret": 29.426
  },
  "cues": [
   [
    0.047,
    "Registers are a handful of tiny storage slots inside the processor itself."
   ],
   [
    5.822,
    "They are the fastest place to keep a value, so the compiler keeps busy variables there."
   ],
   [
    11.672,
    "When a function calls another, the processor needs to remember where to come back to."
   ],
   [
    17.026,
    "A call instruction pushes the return address onto the stack, a region of memory that grows downward."
   ],
   [
    23.991,
    "The called function adds its own local variables below it, in its stack frame."
   ],
   [
    29.426,
    "On return, the frame is dropped and the address is popped back into the program counter."
   ]
  ]
 },
 "q1": {
  "dur": 3.6,
  "marks": {},
  "cues": [
   [
    0.109,
    "Quick check."
   ],
   [
    1.44,
    "What does the program counter hold?"
   ]
  ]
 },
 "pipe": {
  "dur": 29.856,
  "marks": {
   "stages": 5.565,
   "overlap": 12.994,
   "count": 19.235,
   "steady": 25.451
  },
  "cues": [
   [
    0.177,
    "Doing each instruction from start to finish before the next would waste most of the chip."
   ],
   [
    5.565,
    "So processors split the work into stages, like a laundry with a washer, a dryer and a folding table."
   ],
   [
    12.994,
    "While one instruction executes, the next is being decoded, and the one after that fetched."
   ],
   [
    19.235,
    "With five stages, five instructions finish in nine cycles instead of twenty-five."
   ],
   [
    25.451,
    "Once the pipeline is full, one instruction completes every cycle."
   ]
  ]
 },
 "branch": {
  "dur": 22.92,
  "marks": {
   "guess": 1.694,
   "wrong": 9.592,
   "sorted": 15.519
  },
  "cues": [
   [
    0.077,
    "There is a catch."
   ],
   [
    1.694,
    "At an if statement, the processor does not yet know which way the program will go, so it guesses, and keeps fetching."
   ],
   [
    9.592,
    "When the guess is wrong, the half-finished work is thrown away, and many cycles are lost."
   ],
   [
    15.519,
    "That is why the same loop can run several times faster over sorted data: the branches become easy to predict."
   ]
  ]
 },
 "q2": {
  "dur": 2.76,
  "marks": {},
  "cues": [
   [
    0.109,
    "Quick check."
   ],
   [
    1.428,
    "Count the cycles."
   ]
  ]
 },
 "wrap": {
  "dur": 24.168,
  "marks": {
   "w1": 1.434,
   "w2": 7.11,
   "w3": 13.462,
   "w4": 18.264,
   "end": 22.117
  },
  "cues": [
   [
    0.107,
    "To sum up."
   ],
   [
    1.434,
    "The processor fetches, decodes and executes, guided by the program counter."
   ],
   [
    7.11,
    "Registers are the fastest storage, and the stack keeps return addresses and local variables."
   ],
   [
    13.462,
    "Pipelining overlaps instructions so one can finish every cycle."
   ],
   [
    18.264,
    "Wrong branch guesses empty the pipeline and cost time."
   ],
   [
    22.117,
    "Now try the lesson practice."
   ]
  ]
 },
 "final1": {
  "dur": 3.768,
  "marks": {},
  "cues": [
   [
    0.073,
    "Lesson practice."
   ],
   [
    1.766,
    "Put the stack events in order."
   ]
  ]
 },
 "final2": {
  "dur": 3.168,
  "marks": {},
  "cues": [
   [
    0.132,
    "One more."
   ],
   [
    1.466,
    "Which loop runs faster?"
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
    1.442,
    "That is the end of lesson three."
   ]
  ]
 }
};
