window.TIMINGS = {
 "intro": {
  "dur": 6.624,
  "marks": {
   "sub": 1.624
  },
  "cues": [
   [
    0.063,
    "Lesson five."
   ],
   [
    1.624,
    "How the operating system runs many programs at once, and how they talk to it."
   ]
  ]
 },
 "proc": {
  "dur": 23.712,
  "marks": {
   "illusion": 2.764,
   "slices": 7.618,
   "switch": 11.647,
   "fast": 17.675
  },
  "cues": [
   [
    0.119,
    "A process is a running program."
   ],
   [
    2.764,
    "Each one believes it has the processor and the memory all to itself."
   ],
   [
    7.618,
    "In fact, one core runs process A for a few milliseconds, then the kernel saves A's registers and loads B's."
   ],
   [
    15.602,
    "That is a context switch."
   ],
   [
    17.675,
    "Switching happens hundreds of times a second, so every program seems to run at the same time."
   ]
  ]
 },
 "kernel": {
  "dur": 35.712,
  "marks": {
   "syscall": 4.781,
   "kinds": 15.36,
   "intr": 18.801,
   "trap": 23.741,
   "fault": 27.477,
   "abort": 32.845
  },
  "cues": [
   [
    0.034,
    "Programs run in user mode, where they cannot touch hardware directly."
   ],
   [
    4.781,
    "To read a file or send data, a program makes a system call."
   ],
   [
    9.264,
    "A special instruction traps into the kernel, which does the work in kernel mode and returns."
   ],
   [
    15.36,
    "The same mechanism handles all exceptions."
   ],
   [
    18.801,
    "An interrupt comes from a device, like the timer or a network card."
   ],
   [
    23.741,
    "A trap is a deliberate request, a system call."
   ],
   [
    27.477,
    "A fault is an error the kernel might fix, like a page that must be loaded."
   ],
   [
    32.845,
    "An abort is an error it cannot recover from."
   ]
  ]
 },
 "q1": {
  "dur": 3.696,
  "marks": {},
  "cues": [
   [
    0.109,
    "Quick check."
   ],
   [
    1.352,
    "Sort each event into its kind."
   ]
  ]
 },
 "fork": {
  "dur": 29.04,
  "marks": {
   "forkc": 2.594,
   "twice": 5.882,
   "exec": 12.202,
   "wait": 17.733,
   "zombie": 22.959
  },
  "cues": [
   [
    0.129,
    "How does a shell start a program?"
   ],
   [
    2.594,
    "It calls fork, which copies the whole process."
   ],
   [
    5.882,
    "Fork returns twice: zero in the new child, and the child's process ID in the parent."
   ],
   [
    12.202,
    "The child calls exec, which replaces its program with another, say ls."
   ],
   [
    17.733,
    "The parent waits until the child exits, then collects its exit status."
   ],
   [
    22.959,
    "A child that has exited but was never waited for stays in the process table as a zombie."
   ]
  ]
 },
 "fds": {
  "dur": 28.488,
  "marks": {
   "std": 3.385,
   "open": 9.517,
   "redir": 13.703,
   "all": 22.742
  },
  "cues": [
   [
    0.138,
    "Every process starts with three open files."
   ],
   [
    3.385,
    "Descriptor zero is standard input, one is standard output, two is standard error."
   ],
   [
    9.517,
    "Opening another file returns the lowest free number, here three."
   ],
   [
    13.703,
    "For a redirect, the shell points descriptor one at a file before calling exec, so the program writes into the file without knowing it."
   ],
   [
    22.742,
    "Sockets and pipes are descriptors too."
   ],
   [
    25.376,
    "In Unix, almost everything looks like a file."
   ]
  ]
 },
 "signals": {
  "dur": 24.096,
  "marks": {
   "ctrlc": 3.523,
   "term": 7.932,
   "kill": 13.76,
   "docker": 18.367
  },
  "cues": [
   [
    0.038,
    "Processes can also be interrupted by signals."
   ],
   [
    3.523,
    "Pressing control C sends SIGINT to the foreground process."
   ],
   [
    7.932,
    "SIGTERM politely asks a process to stop, and a program can catch it to clean up."
   ],
   [
    13.76,
    "SIGKILL cannot be caught."
   ],
   [
    15.827,
    "The kernel just ends the process."
   ],
   [
    18.367,
    "Container platforms send SIGTERM first, wait a grace period, then send SIGKILL."
   ]
  ]
 },
 "q2": {
  "dur": 3.312,
  "marks": {},
  "cues": [
   [
    0.109,
    "Quick check."
   ],
   [
    1.413,
    "Where does fork return zero?"
   ]
  ]
 },
 "wrap": {
  "dur": 25.2,
  "marks": {
   "w1": 1.437,
   "w2": 6.286,
   "w3": 11.976,
   "w4": 17.406,
   "end": 23.141
  },
  "cues": [
   [
    0.107,
    "To sum up."
   ],
   [
    1.437,
    "Context switches let one core share time between many processes."
   ],
   [
    6.286,
    "System calls, interrupts, faults and aborts all enter the kernel through exceptions."
   ],
   [
    11.976,
    "Fork copies a process, exec replaces its program, and wait collects it."
   ],
   [
    17.406,
    "File descriptors and signals are how processes do input, output and control."
   ],
   [
    23.141,
    "Now try the lesson practice."
   ]
  ]
 },
 "final1": {
  "dur": 3.288,
  "marks": {},
  "cues": [
   [
    0.073,
    "Lesson practice."
   ],
   [
    1.793,
    "Count the processes."
   ]
  ]
 },
 "final2": {
  "dur": 3.576,
  "marks": {},
  "cues": [
   [
    0.132,
    "One more."
   ],
   [
    1.494,
    "A container ignores shutdown."
   ]
  ]
 },
 "finish": {
  "dur": 3.552,
  "marks": {},
  "cues": [
   [
    0.116,
    "Well done."
   ],
   [
    1.428,
    "That is the end of lesson five."
   ]
  ]
 }
};
