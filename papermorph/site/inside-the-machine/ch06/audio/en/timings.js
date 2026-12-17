window.TIMINGS = {
 "intro": {
  "dur": 7.896,
  "marks": {
   "sub": 1.547
  },
  "cues": [
   [
    0.067,
    "Lesson six."
   ],
   [
    1.547,
    "How every process gets its own private memory, and how that idea powers virtual machines."
   ]
  ]
 },
 "illusion": {
  "dur": 26.4,
  "marks": {
   "two": 4.884,
   "map": 10.313,
   "diff": 17.856,
   "safe": 23.271
  },
  "cues": [
   [
    0.043,
    "Two processes can both use the same address and see different data."
   ],
   [
    4.884,
    "Process A and process B each store a value at the same virtual address."
   ],
   [
    10.313,
    "The hardware translates each virtual address to a physical one, using a table the kernel keeps for each process."
   ],
   [
    17.856,
    "So A's address lands in one place in physical memory, and B's in another."
   ],
   [
    23.271,
    "Neither process can even name the other's memory."
   ]
  ]
 },
 "pages": {
  "dur": 32.16,
  "marks": {
   "split": 4.732,
   "pte": 10.734,
   "join": 19.222,
   "tlb": 24.339
  },
  "cues": [
   [
    0.038,
    "Memory is managed in pages, usually four kilobytes each."
   ],
   [
    4.732,
    "A virtual address splits in two: a page number, and an offset inside the page."
   ],
   [
    10.734,
    "The page number picks an entry in the page table."
   ],
   [
    14.21,
    "The entry holds a valid bit, the physical frame number, and permissions."
   ],
   [
    19.222,
    "The frame number joins the unchanged offset to make the physical address."
   ],
   [
    24.339,
    "Looking up the table on every access would be slow, so the processor caches recent translations in the TLB."
   ]
  ]
 },
 "q1": {
  "dur": 3.528,
  "marks": {},
  "cues": [
   [
    0.109,
    "Quick check."
   ],
   [
    1.362,
    "Find the page number and offset."
   ]
  ]
 },
 "fault": {
  "dur": 26.472,
  "marks": {
   "pf": 2.502,
   "load": 6.758,
   "retry": 12.213,
   "lazy": 16.291
  },
  "cues": [
   [
    0.104,
    "What if the entry is not valid?"
   ],
   [
    2.502,
    "The access causes a page fault, and the kernel takes over."
   ],
   [
    6.758,
    "It finds a free frame, reads the page in from disk, and updates the table."
   ],
   [
    12.213,
    "Then the instruction runs again, and this time it succeeds."
   ],
   [
    16.291,
    "This is demand paging."
   ],
   [
    18.397,
    "Memory is only given out when a page is first touched, which is why a program can reserve far more memory than it uses."
   ]
  ]
 },
 "share": {
  "dur": 24.216,
  "marks": {
   "lib": 2.574,
   "cow": 7.427,
   "segv": 17.717
  },
  "cues": [
   [
    0.061,
    "Page tables make sharing easy."
   ],
   [
    2.574,
    "One copy of a shared library can be mapped into many processes."
   ],
   [
    7.427,
    "After fork, parent and child share every page, marked read-only."
   ],
   [
    12.276,
    "Only when one of them writes is that page copied."
   ],
   [
    15.712,
    "This is copy on write."
   ],
   [
    17.717,
    "And when a program touches an address with no valid mapping, the kernel sends a segmentation fault."
   ]
  ]
 },
 "vm": {
  "dur": 28.08,
  "marks": {
   "guest": 2.835,
   "host": 10.676,
   "ept": 15.951,
   "cgroup": 21.737
  },
  "cues": [
   [
    0.049,
    "Virtual machines add a second layer."
   ],
   [
    2.835,
    "The guest operating system keeps page tables from its virtual addresses to what it thinks is physical memory."
   ],
   [
    10.676,
    "The hypervisor maps those guest physical pages to real host memory."
   ],
   [
    15.951,
    "Modern processors walk both tables in hardware, which is called nested paging."
   ],
   [
    21.737,
    "Containers share one kernel instead, and their memory limits count the physical pages they use."
   ]
  ]
 },
 "q2": {
  "dur": 3.672,
  "marks": {},
  "cues": [
   [
    0.109,
    "Quick check."
   ],
   [
    1.407,
    "Name the trick that makes fork cheap."
   ]
  ]
 },
 "wrap": {
  "dur": 24.072,
  "marks": {
   "w1": 1.419,
   "w2": 7.153,
   "w3": 13.099,
   "w4": 16.66,
   "end": 22.01
  },
  "cues": [
   [
    0.107,
    "To sum up."
   ],
   [
    1.419,
    "Each process has its own virtual address space, translated by page tables."
   ],
   [
    7.153,
    "An address is a page number plus an offset; the TLB caches translations."
   ],
   [
    13.099,
    "Page faults let the kernel load pages on demand."
   ],
   [
    16.66,
    "Sharing, copy on write and virtual machines are all built on the same mapping."
   ],
   [
    22.01,
    "Now try the lesson practice."
   ]
  ]
 },
 "final1": {
  "dur": 3.336,
  "marks": {},
  "cues": [
   [
    0.073,
    "Lesson practice."
   ],
   [
    1.724,
    "Translate an address."
   ]
  ]
 },
 "final2": {
  "dur": 2.904,
  "marks": {},
  "cues": [
   [
    0.132,
    "One more."
   ],
   [
    1.481,
    "A program crashes."
   ]
  ]
 },
 "finish": {
  "dur": 3.456,
  "marks": {},
  "cues": [
   [
    0.116,
    "Well done."
   ],
   [
    1.421,
    "That is the end of lesson six."
   ]
  ]
 }
};
