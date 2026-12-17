window.TIMINGS = {
 "intro": {
  "dur": 5.568,
  "marks": {
   "sub": 1.545
  },
  "cues": [
   [
    0.104,
    "Lesson two."
   ],
   [
    1.545,
    "How a row of bits becomes a number, and where numbers go wrong."
   ]
  ]
 },
 "binary": {
  "dur": 27.024,
  "marks": {
   "places": 2.861,
   "on": 8.851,
   "sum": 12.217,
   "hex": 15.18,
   "hexv": 24.749
  },
  "cues": [
   [
    0.133,
    "Each bit in a byte has a place value."
   ],
   [
    2.861,
    "From the right: one, two, four, eight, and so on, doubling up to one hundred twenty-eight."
   ],
   [
    8.851,
    "To read a byte, add the places whose bit is one."
   ],
   [
    12.217,
    "Eight plus four plus one makes thirteen."
   ],
   [
    15.18,
    "Long rows of bits are hard to read, so we group them in fours."
   ],
   [
    19.876,
    "Each group of four is one hexadecimal digit, from zero to F."
   ],
   [
    24.749,
    "Thirteen is the single digit D."
   ]
  ]
 },
 "signed": {
  "dur": 30.168,
  "marks": {
   "all": 4.968,
   "twos": 9.196,
   "top": 13.345,
   "minus": 17.95,
   "same": 25.512
  },
  "cues": [
   [
    0.048,
    "So far every bit counted upward."
   ],
   [
    2.922,
    "That is called unsigned."
   ],
   [
    4.968,
    "Turn all eight bits on and you get two hundred fifty-five."
   ],
   [
    9.196,
    "To store negative numbers, computers use two's complement."
   ],
   [
    13.345,
    "The top bit gets a negative weight: minus one hundred twenty-eight."
   ],
   [
    17.95,
    "Now the same eight ones mean minus one hundred twenty-eight, plus one hundred twenty-seven, which is minus one."
   ],
   [
    25.512,
    "Same bits, two meanings."
   ],
   [
    27.465,
    "The type in your program decides which one."
   ]
  ]
 },
 "q1": {
  "dur": 4.056,
  "marks": {},
  "cues": [
   [
    0.109,
    "Quick check."
   ],
   [
    1.45,
    "Read this byte as an unsigned number."
   ]
  ]
 },
 "wrap8": {
  "dur": 33.264,
  "marks": {
   "up": 3.948,
   "top": 6.426,
   "over": 9.81,
   "sgn": 15.638,
   "real": 22.636
  },
  "cues": [
   [
    0.119,
    "A fixed number of bits can only hold so many values."
   ],
   [
    3.948,
    "Count up in an unsigned byte."
   ],
   [
    6.426,
    "At two hundred fifty-five every bit is one."
   ],
   [
    9.81,
    "Add one more, and the carry falls off the left end."
   ],
   [
    13.384,
    "The byte wraps around to zero."
   ],
   [
    15.638,
    "A signed byte wraps too: one hundred twenty-seven plus one becomes minus one hundred twenty-eight."
   ],
   [
    22.636,
    "Real systems hit this."
   ],
   [
    24.796,
    "A thirty-two bit counter of milliseconds wraps after about forty-nine days."
   ],
   [
    29.968,
    "Servers that never restart have crashed exactly then."
   ]
  ]
 },
 "endian": {
  "dur": 25.848,
  "marks": {
   "word": 2.94,
   "little": 9.518,
   "big": 15.575,
   "swap": 22.306
  },
  "cues": [
   [
    0.089,
    "Most numbers need more than one byte."
   ],
   [
    2.94,
    "A thirty-two bit integer takes four bytes, and memory stores them at four addresses in a row."
   ],
   [
    9.518,
    "Most processors today are little endian: the lowest byte goes at the lowest address."
   ],
   [
    15.575,
    "Network protocols send the highest byte first, called big endian, or network byte order."
   ],
   [
    22.306,
    "So code that talks to the network converts between the two."
   ]
  ]
 },
 "q2": {
  "dur": 3.192,
  "marks": {},
  "cues": [
   [
    0.109,
    "Quick check."
   ],
   [
    1.437,
    "Add these two signed bytes."
   ]
  ]
 },
 "float": {
  "dur": 23.952,
  "marks": {
   "approx": 6.28,
   "sum": 13.736,
   "money": 19.483
  },
  "cues": [
   [
    0.06,
    "Fractions are stored as floating point numbers, a binary form of scientific notation."
   ],
   [
    6.28,
    "Most decimal fractions have no exact binary form, just as one third has no exact decimal form."
   ],
   [
    13.736,
    "So zero point one plus zero point two is not exactly zero point three."
   ],
   [
    19.483,
    "That is why money is usually counted in whole cents, with integers."
   ]
  ]
 },
 "wrap": {
  "dur": 22.968,
  "marks": {
   "w1": 1.515,
   "w2": 8.267,
   "w3": 11.931,
   "w4": 15.722,
   "end": 20.901
  },
  "cues": [
   [
    0.107,
    "To sum up."
   ],
   [
    1.515,
    "A byte's value is the sum of the places whose bit is one, and hex writes four bits as one digit."
   ],
   [
    8.267,
    "In two's complement the top bit has a negative weight."
   ],
   [
    11.931,
    "Fixed-size integers wrap around when they overflow."
   ],
   [
    15.722,
    "Byte order and floating point rounding matter when data leaves your program."
   ],
   [
    20.901,
    "Now try the lesson practice."
   ]
  ]
 },
 "final1": {
  "dur": 3.432,
  "marks": {},
  "cues": [
   [
    0.073,
    "Lesson practice."
   ],
   [
    1.801,
    "Work out these values."
   ]
  ]
 },
 "final2": {
  "dur": 3.96,
  "marks": {},
  "cues": [
   [
    0.132,
    "One more."
   ],
   [
    1.485,
    "A counter misbehaves in production."
   ]
  ]
 },
 "finish": {
  "dur": 3.336,
  "marks": {},
  "cues": [
   [
    0.116,
    "Well done."
   ],
   [
    1.433,
    "That is the end of lesson two."
   ]
  ]
 }
};
