window.TIMINGS = {
 "intro": {
  "dur": 7.104,
  "marks": {
   "sub": 1.692
  },
  "cues": [
   [
    0.105,
    "Lesson seven."
   ],
   [
    1.692,
    "How programs on different machines talk, and how one server handles many clients."
   ]
  ]
 },
 "model": {
  "dur": 22.776,
  "marks": {
   "req": 4.853,
   "work": 6.952,
   "resp": 8.429,
   "addr": 10.466,
   "pair": 16.003
  },
  "cues": [
   [
    0.118,
    "Almost every network application follows the client server model."
   ],
   [
    4.853,
    "A client sends a request."
   ],
   [
    6.952,
    "The server does the work, and sends a response back."
   ],
   [
    10.466,
    "Each machine has an IP address, and each program on it listens on a port."
   ],
   [
    16.003,
    "A connection is named by four numbers: the client's address and port, and the server's address and port."
   ]
  ]
 },
 "dns": {
  "dur": 14.664,
  "marks": {
   "ask": 2.547,
   "answer": 8.555,
   "connect": 13.107
  },
  "cues": [
   [
    0.063,
    "People use names, not numbers."
   ],
   [
    2.547,
    "Before connecting, the client asks the domain name system for the address behind a name."
   ],
   [
    8.555,
    "The answer is an IP address, sent in network byte order."
   ],
   [
    13.107,
    "Only then can it connect."
   ]
  ]
 },
 "calls": {
  "dur": 23.424,
  "marks": {
   "server": 2.543,
   "accept": 7.629,
   "client": 9.986,
   "shake": 13.015,
   "rw": 18.865
  },
  "cues": [
   [
    0.127,
    "Here are the calls a program makes."
   ],
   [
    2.543,
    "The server creates a socket, binds it to a port, and marks it as listening."
   ],
   [
    7.629,
    "Then it calls accept, and waits."
   ],
   [
    9.986,
    "The client creates a socket and calls connect."
   ],
   [
    13.015,
    "The kernels complete the handshake, and accept returns a new descriptor for this connection."
   ],
   [
    18.865,
    "Now both sides just read and write, as if the connection were a file."
   ]
  ]
 },
 "q1": {
  "dur": 3.456,
  "marks": {},
  "cues": [
   [
    0.109,
    "Quick check."
   ],
   [
    1.392,
    "Which call waits for a new client?"
   ]
  ]
 },
 "http": {
  "dur": 22.944,
  "marks": {
   "get": 3.356,
   "reply": 10.271,
   "static": 15.762,
   "dynamic": 18.59
  },
  "cues": [
   [
    0.138,
    "A web server is this loop, plus a protocol."
   ],
   [
    3.356,
    "The browser sends a request line, like GET /index.html, followed by headers."
   ],
   [
    10.271,
    "The server sends back a status line, headers, a blank line, and the content."
   ],
   [
    15.762,
    "Static content is read from a file."
   ],
   [
    18.59,
    "Dynamic content is produced by running code for each request."
   ]
  ]
 },
 "conc": {
  "dur": 36.72,
  "marks": {
   "iter": 5.004,
   "procs": 7.603,
   "threads": 10.853,
   "events": 14.867,
   "race": 22.4,
   "loads": 27.579,
   "lost": 31.311,
   "mutex": 33.347
  },
  "cues": [
   [
    0.087,
    "A server that handles one client at a time makes everyone else wait."
   ],
   [
    5.004,
    "So real servers are concurrent."
   ],
   [
    7.603,
    "One way is a new process for each connection."
   ],
   [
    10.853,
    "Another is a thread for each connection, sharing one memory."
   ],
   [
    14.867,
    "A third is one event loop that watches many descriptors at once, the design behind NGINX and Node."
   ],
   [
    22.4,
    "Shared memory brings a danger."
   ],
   [
    24.692,
    "Two threads add one to the same counter."
   ],
   [
    27.579,
    "Each loads five, each adds one, each stores six."
   ],
   [
    31.311,
    "One update is lost."
   ],
   [
    33.347,
    "A lock lets only one thread run that step at a time."
   ]
  ]
 },
 "q2": {
  "dur": 3.6,
  "marks": {},
  "cues": [
   [
    0.109,
    "Quick check."
   ],
   [
    1.436,
    "What value does the counter end with?"
   ]
  ]
 },
 "wrap": {
  "dur": 26.352,
  "marks": {
   "w1": 1.475,
   "w2": 8.265,
   "w3": 14.75,
   "w4": 18.28,
   "end": 24.293
  },
  "cues": [
   [
    0.107,
    "To sum up."
   ],
   [
    1.475,
    "Clients send requests; servers send responses; a connection is two addresses and two ports."
   ],
   [
    8.265,
    "The server listens and accepts; the client connects; then both read and write descriptors."
   ],
   [
    14.75,
    "HTTP is text over that connection."
   ],
   [
    18.28,
    "Concurrent servers use processes, threads or events, and shared data needs locks."
   ],
   [
    24.293,
    "Now try the lesson practice."
   ]
  ]
 },
 "final1": {
  "dur": 3.648,
  "marks": {},
  "cues": [
   [
    0.073,
    "Lesson practice."
   ],
   [
    1.774,
    "Match each server design."
   ]
  ]
 },
 "final2": {
  "dur": 3.072,
  "marks": {},
  "cues": [
   [
    0.132,
    "One more."
   ],
   [
    1.503,
    "A connection fails."
   ]
  ]
 },
 "finish": {
  "dur": 4.656,
  "marks": {},
  "cues": [
   [
    0.116,
    "Well done."
   ],
   [
    1.422,
    "That is the end of lesson seven, and of this book."
   ]
  ]
 }
};
