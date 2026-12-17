import type { Track } from './types';

export const track1: Track = {
  id: 1,
  slug: 'foundations',
  title: 'Infrastructure foundations',
  tagline: 'How computers, networks and code are run and shared.',
  color: '#2f7de1',
  // Animated lessons per module: Papermorph book "Inside the Machine" (papermorph/site/inside-the-machine), whose concepts
  // come from Bryant & O'Hallaron, Computer Systems: A Programmer's Perspective (3rd ed.); its text is not reproduced.
  modules: [
    {
      id: '1.1',
      slug: 'how-computers-work',
      title: 'How computers work',
      summary: 'Every server, container and GPU cluster is still a computer. Learn what the parts do and how the operating system shares them.',
      levels: {
        beginner: {
          topics: 'CPU, memory, storage, OS basics',
          points: [
            'The CPU runs instructions; memory (RAM) holds what is being worked on; storage keeps data when the power is off.',
            'RAM is fast but small and temporary. Disks and SSDs are slower but large and permanent.',
            'The operating system decides which program gets the CPU, memory and devices, so many programs can run at once.',
            'Everything is stored as bits. The same byte can be a letter, a number or part of an instruction: the context decides what it means.',
          ],
          quiz: [
            { q: 'Which part keeps your files after the computer is switched off?', options: ['RAM', 'CPU cache', 'Storage (SSD or disk)', 'The network card'], answer: 2, why: 'Storage is persistent. RAM and caches are cleared when power is lost.' },
            { q: 'What is the main job of an operating system?', options: ['Drawing the desktop wallpaper', 'Sharing hardware between programs safely', 'Making the CPU faster', 'Connecting to Wi-Fi only'], answer: 1, why: 'The OS manages CPU time, memory and devices for every program.' },
          ],
        },
        intermediate: {
          topics: 'Processes, threads, file systems',
          points: [
            'A process is a running program with its own memory. Threads are lighter workers that share one process’s memory.',
            'A file system organises bytes on disk into files and folders, with permissions and metadata.',
            'Context switching lets one CPU core juggle many processes, at a small cost each time.',
            'Storage is a hierarchy: registers, caches, RAM, SSD, disk, each slower and larger. Caches copy whole 64-byte lines, so code that walks data in order runs much faster.',
          ],
          quiz: [
            { q: 'Two threads in the same process…', options: ['Share the same memory', 'Always run on different machines', 'Cannot run at the same time', 'Each have a separate file system'], answer: 0, why: 'Threads share their process’s address space, which is why they need locks.' },
            { q: 'Which of these is a file system?', options: ['ext4', 'TCP', 'x86', 'HTTP'], answer: 0, why: 'ext4 is a common Linux file system. TCP and HTTP are network protocols; x86 is a CPU architecture.' },
          ],
        },
        advanced: {
          topics: 'Kernel, scheduling, virtual memory',
          points: [
            'The kernel runs in a privileged mode; programs ask it for work through system calls.',
            'Virtual memory gives each process its own address space, mapped to physical RAM in pages.',
            'The scheduler balances fairness, latency and throughput; its choices show up as tail latency in servers.',
            'The CPU fetches, decodes and executes instructions in an overlapping pipeline; a wrong branch guess throws away work, which is why predictable code runs faster.',
          ],
          quiz: [
            { q: 'What happens on a page fault for a page that was swapped out?', options: ['The program crashes immediately', 'The kernel loads the page from disk, then resumes the program', 'The CPU skips the instruction', 'The network is restarted'], answer: 1, why: 'A major page fault reads the page back from swap before continuing.' },
            { q: 'How does a program normally ask the kernel to open a file?', options: ['By writing to the screen', 'Through a system call', 'By editing kernel memory directly', 'Through DNS'], answer: 1, why: 'System calls such as open() are the controlled door into the kernel.' },
          ],
        },
      },
      lessons: [{ book: 'inside-the-machine', chapter: 1 }, { book: 'inside-the-machine', chapter: 2 }, { book: 'inside-the-machine', chapter: 3 }, { book: 'inside-the-machine', chapter: 4 }],
      game: {
        type: 'build',
        title: 'Boot the machine',
        intro: 'Put the steps of a computer starting up in the right order. Two pieces do not belong.',
        steps: ['Power on', 'Firmware (BIOS/UEFI) checks hardware', 'Bootloader loads the kernel', 'Kernel starts and mounts the disk', 'Init system starts services', 'Login prompt appears'],
        distractors: ['DNS resolves the kernel name', 'Docker pulls the OS image'],
        success: 'Booted! Firmware hands off to the bootloader, which starts the kernel, which starts everything else.',
      },
    },
    {
      id: '1.2',
      slug: 'linux',
      title: 'Linux',
      summary: 'Almost every server, container and cloud VM runs Linux. Get comfortable in the shell and learn how Linux runs services.',
      levels: {
        beginner: {
          topics: 'Shell, files, permissions',
          points: [
            'The shell is a text interface: type a command, press Enter, read the output.',
            'Key commands: pwd (where am I), ls (list), cd (move), cat (show a file), mkdir (make a folder).',
            'Every file has an owner and read/write/execute permissions for owner, group and everyone else.',
          ],
          quiz: [
            { q: 'Which command lists the files in the current folder?', options: ['cd', 'ls', 'rm', 'pwd'], answer: 1, why: 'ls lists directory contents. pwd prints the current folder.' },
            { q: 'In "-rwxr-xr--", what can "everyone else" do?', options: ['Read, write and run', 'Read and run', 'Only read', 'Nothing'], answer: 2, why: 'The last three characters, r--, are for others: read only.' },
          ],
        },
        intermediate: {
          topics: 'Users, services, systemd, package managers',
          points: [
            'Package managers (apt, dnf) install software and its dependencies from trusted repositories.',
            'systemd starts and supervises services; systemctl status/start/enable controls them.',
            'Use sudo for admin tasks and keep services running as unprivileged users.',
            'A shell starts a program with fork() (copy the process) and exec() (replace its program). Every process has file descriptors 0, 1 and 2 for stdin, stdout and stderr; redirection just re-points them.',
          ],
          quiz: [
            { q: 'Which command makes nginx start automatically at boot?', options: ['systemctl enable nginx', 'apt boot nginx', 'nginx --forever', 'chmod +x nginx'], answer: 0, why: 'enable creates the links systemd uses at boot; start only starts it now.' },
            { q: 'Where would you look first for a failing systemd service’s logs?', options: ['journalctl -u <service>', '/etc/hosts', 'ls /bin', 'top'], answer: 0, why: 'journalctl -u shows the logs systemd collected for that unit.' },
          ],
        },
        advanced: {
          topics: 'Performance tuning, cgroups, namespaces',
          points: [
            'Namespaces isolate what a process can see (PIDs, network, mounts); cgroups limit what it can use (CPU, memory).',
            'Together, namespaces and cgroups are exactly what container runtimes use under the hood.',
            'Tools like perf, strace and /proc reveal where time and memory really go.',
            'Signals control processes: SIGTERM asks a process to stop and can be handled, SIGKILL cannot. Container platforms send SIGTERM, wait a grace period, then SIGKILL.',
          ],
          quiz: [
            { q: 'Which kernel feature limits how much memory a group of processes may use?', options: ['Namespaces', 'cgroups', 'SELinux', 'inotify'], answer: 1, why: 'cgroups account for and cap resources such as CPU and memory.' },
            { q: 'A container seeing its own PID 1 is thanks to…', options: ['The PID namespace', 'The swap file', 'The bootloader', 'The page cache'], answer: 0, why: 'The PID namespace gives the container its own process numbering.' },
          ],
        },
      },
      lessons: [{ book: 'inside-the-machine', chapter: 5 }],
      game: {
        type: 'terminal',
        title: 'Escape the locked server',
        intro: 'You are logged into a server with no menu, only a shell. Complete each task to find the exit key.',
        tasks: [
          { prompt: 'Find out which folder you are in.', accept: /^pwd$/, output: '/home/player', hint: 'Print working directory: pwd' },
          { prompt: 'List the files here, including hidden ones.', accept: /^ls\s+(-\w*a\w*|--all)/, output: '.  ..  .secret  notes.txt  vault', hint: 'The -a flag shows hidden files: ls -a' },
          { prompt: 'Read the hidden file.', accept: /^cat\s+\.secret$/, output: 'The key is inside vault, but vault is locked: chmod it.', hint: 'Show a file with cat: cat .secret' },
          { prompt: 'Give yourself permission to enter the vault folder.', accept: /^chmod\s+(u\+rx|u\+x|\+x|7\d\d|5\d\d)\s+vault\/?$/, output: '(permissions changed)', hint: 'Add read and execute for yourself: chmod u+rx vault' },
          { prompt: 'Move into the vault.', accept: /^cd\s+vault\/?$/, output: '', hint: 'Change directory: cd vault' },
        ],
        success: 'You found the exit key. That is pwd, ls, cat, chmod and cd: the core of daily Linux work.',
      },
    },
    {
      id: '1.3',
      slug: 'networking',
      title: 'Networking',
      summary: 'How machines find and talk to each other, from typing a URL to packets crossing the internet.',
      levels: {
        beginner: {
          topics: 'IP addresses, DNS, HTTP',
          points: [
            'Every device on a network has an IP address, like a postal address for data.',
            'DNS turns names such as example.com into IP addresses.',
            'HTTP is the language browsers and servers use: a request goes out, a response comes back with a status code.',
          ],
          quiz: [
            { q: 'What does DNS do?', options: ['Encrypts traffic', 'Turns domain names into IP addresses', 'Speeds up Wi-Fi', 'Stores web pages'], answer: 1, why: 'DNS is the internet’s phone book.' },
            { q: 'An HTTP 404 status means…', options: ['Success', 'Server crashed', 'Not found', 'Redirect'], answer: 2, why: '404 means the server could not find the requested resource.' },
          ],
        },
        intermediate: {
          topics: 'TCP/UDP, subnets, routing, firewalls, TLS',
          points: [
            'TCP guarantees ordered, reliable delivery; UDP is faster with no guarantees (used for video, DNS, games).',
            'A subnet like 10.0.1.0/24 groups addresses; routers move packets between subnets.',
            'TLS encrypts traffic and proves the server’s identity with certificates.',
            'Programs talk through sockets: a server calls socket, bind, listen and accept; a client calls connect; then both read and write the connection like a file.',
          ],
          quiz: [
            { q: 'How many usable host addresses are in a /24 subnet?', options: ['24', '254', '256', '65,534'], answer: 1, why: '256 addresses minus the network and broadcast addresses leaves 254.' },
            { q: 'Which protocol would a live video call usually prefer?', options: ['UDP', 'FTP', 'SMTP', 'TCP only'], answer: 0, why: 'Late video frames are useless, so UDP’s low latency wins.' },
          ],
        },
        advanced: {
          topics: 'BGP, load balancing, packet tracing',
          points: [
            'BGP is how networks on the internet announce which IP ranges they can reach.',
            'Load balancers work at layer 4 (TCP) or layer 7 (HTTP) and spread traffic across backends.',
            'tcpdump and Wireshark let you see the actual packets when something is wrong.',
          ],
          quiz: [
            { q: 'A layer 7 load balancer can route based on…', options: ['Only IP address', 'HTTP path and headers', 'MAC address only', 'Cable colour'], answer: 1, why: 'Layer 7 understands the application protocol, so it can read paths and headers.' },
            { q: 'A wrong BGP announcement can…', options: ['Only affect one laptop', 'Send traffic for whole IP ranges to the wrong network', 'Change DNS records', 'Delete certificates'], answer: 1, why: 'BGP leaks have taken large services offline by misrouting their prefixes.' },
          ],
        },
      },
      lessons: [{ book: 'inside-the-machine', chapter: 7 }],
      game: {
        type: 'build',
        title: 'Route the packet',
        intro: 'You typed shop.example.com into a browser. Put what happens next in order. Two pieces do not belong.',
        steps: ['Browser asks DNS for the IP address', 'DNS replies with 93.184.216.34', 'Browser opens a TCP connection', 'TLS handshake checks the certificate', 'Browser sends an HTTP GET request', 'Server replies 200 OK with the page'],
        distractors: ['Server emails the page to you', 'Router formats the hard disk'],
        success: 'Page loaded: DNS, then TCP, then TLS, then HTTP. Most network debugging starts by asking which of these failed.',
      },
    },
    {
      id: '1.4',
      slug: 'scripting-and-git',
      title: 'Scripting and Git',
      summary: 'Automate repetitive work and track every change. These two skills turn manual operations into reliable, shareable code.',
      levels: {
        beginner: {
          topics: 'Bash and Python basics, first commits',
          points: [
            'A script is a file of commands you can rerun, so a task done once is done the same way forever.',
            'Git records snapshots of your project called commits, so you can see history and undo mistakes.',
            'The basic loop: edit files, git add, git commit -m "message", git push.',
            'A compiled build is a pipeline: preprocess, compile, assemble, link. “undefined reference” is a link error: a name is used but no file or library defines it.',
          ],
          quiz: [
            { q: 'Which command saves a snapshot of staged changes in Git?', options: ['git push', 'git commit', 'git clone', 'git status'], answer: 1, why: 'commit records the snapshot locally; push sends it to a remote.' },
            { q: 'Why script a task instead of typing it each time?', options: ['Scripts run faster than the CPU', 'It is repeatable and shareable', 'It avoids needing a computer', 'Scripts cannot have bugs'], answer: 1, why: 'Automation removes human variation and documents the steps.' },
          ],
        },
        intermediate: {
          topics: 'Automation scripts, branching, pull requests',
          points: [
            'Branches let you work on a change without touching main until it is reviewed.',
            'A pull request asks teammates to review and merge your branch.',
            'Good scripts fail loudly (set -euo pipefail in Bash) and take inputs as arguments.',
          ],
          quiz: [
            { q: 'What does "set -e" do in a Bash script?', options: ['Enables colours', 'Stops the script when a command fails', 'Encrypts the file', 'Runs it twice'], answer: 1, why: 'Without it, a script carries on after errors and can do damage.' },
            { q: 'A merge conflict happens when…', options: ['Two branches change the same lines differently', 'The repo is too big', 'You forget to push', 'A file is deleted locally'], answer: 0, why: 'Git cannot decide which version of the same lines to keep.' },
          ],
        },
        advanced: {
          topics: 'Tooling, Git internals, monorepos',
          points: [
            'Git stores content-addressed objects: blobs, trees and commits, each named by its hash.',
            'Rebase rewrites history to a straight line; merge keeps the real branching history.',
            'Monorepos need tooling for selective builds and code ownership.',
          ],
          quiz: [
            { q: 'A Git commit is identified by…', options: ['An incrementing number', 'A hash of its contents and parents', 'The author’s email', 'The date'], answer: 1, why: 'Changing anything in a commit changes its hash.' },
            { q: 'Why avoid rebasing a branch others already pulled?', options: ['It deletes the repo', 'It rewrites commits they have, causing diverged history', 'It is slower than merge', 'It removes tags'], answer: 1, why: 'Rewritten commits have new hashes, so collaborators’ copies no longer match.' },
          ],
        },
      },
      lessons: [{ book: 'inside-the-machine', chapter: 1 }],
      game: {
        type: 'fix',
        title: 'Resolve the merge conflict',
        intro: 'Your pull request cannot merge. CI is red and Git reports a conflict in config.yaml. Investigate, then choose what really happened.',
        clues: [
          { label: 'git status', detail: 'both modified: config.yaml' },
          { label: 'The conflict markers', detail: '<<<<<<< yours: replicas: 3 ======= replicas: 5 >>>>>>> main' },
          { label: 'Recent history on main', detail: 'A teammate merged "Scale to 5 replicas for launch" an hour ago.' },
        ],
        causes: ['Git is corrupted and the repo must be recloned', 'You and a teammate changed the same line differently; keep the right value and commit', 'CI deleted the file', 'The YAML file is too long'],
        answer: 1,
        explain: 'Both branches edited the replicas line. Talk to the teammate, keep 5 for launch, remove the markers, commit and push.',
      },
    },
    {
      id: '1.5',
      slug: 'virtualisation',
      title: 'Virtualisation',
      summary: 'Run many isolated machines on one physical server. Virtual machines are the foundation of every cloud.',
      levels: {
        beginner: {
          topics: 'What a VM is and why',
          points: [
            'A virtual machine is a whole computer simulated in software, with its own operating system.',
            'One physical server can run many VMs, which is how clouds rent out machines.',
            'Containers share the host’s kernel, so they are lighter than VMs but less isolated.',
          ],
          quiz: [
            { q: 'Compared with a VM, a container…', options: ['Includes a full separate kernel', 'Shares the host kernel and starts faster', 'Needs more memory', 'Cannot run Linux'], answer: 1, why: 'Containers isolate processes but reuse the host kernel.' },
            { q: 'Why do clouds use virtualisation?', options: ['To slow down servers', 'To rent slices of large servers to many customers', 'To avoid using Linux', 'Because hardware is free'], answer: 1, why: 'VMs let providers pack many isolated customers on shared hardware.' },
          ],
        },
        intermediate: {
          topics: 'Hypervisors, images, snapshots',
          points: [
            'A hypervisor (KVM, Hyper-V, ESXi) creates and runs VMs.',
            'An image is a template disk you clone to launch identical VMs.',
            'Snapshots capture a VM’s state so you can roll back after a bad change.',
          ],
          quiz: [
            { q: 'KVM is an example of…', options: ['A hypervisor', 'A database', 'A load balancer', 'A Git host'], answer: 0, why: 'KVM turns the Linux kernel into a hypervisor.' },
            { q: 'A snapshot is most useful…', options: ['Before a risky upgrade', 'To speed up the CPU', 'To replace backups entirely', 'To change the VM’s IP'], answer: 0, why: 'It gives a quick rollback point. It is not a substitute for real backups.' },
          ],
        },
        advanced: {
          topics: 'Nested virtualisation, performance, hardware passthrough',
          points: [
            'CPU extensions (Intel VT-x, AMD-V) let VMs run most instructions at near-native speed.',
            'PCI passthrough gives a VM direct access to a device such as a GPU.',
            'Noisy neighbours, overcommitted CPU and memory ballooning cause unpredictable performance.',
            'Virtual memory maps each process’s addresses to physical pages. A VM adds a second layer (guest pages to host pages), which modern CPUs walk in hardware with nested paging (EPT/NPT).',
          ],
          quiz: [
            { q: 'To give a VM full speed access to one GPU you use…', options: ['PCI passthrough', 'A bigger disk', 'NAT networking', 'A snapshot'], answer: 0, why: 'Passthrough maps the physical device straight into the guest.' },
            { q: '"Steal time" in a VM shows…', options: ['Disk usage', 'Time the hypervisor gave your vCPU to someone else', 'Memory leaks', 'Network errors'], answer: 1, why: 'High steal time means the physical CPU is overcommitted.' },
          ],
        },
      },
      lessons: [{ book: 'inside-the-machine', chapter: 6 }],
      game: {
        type: 'quickfire',
        title: 'VM or container?',
        intro: 'Match each term to its meaning as fast as you can. Build a streak for bonus points.',
        pairs: [
          { term: 'Hypervisor', meaning: 'Software that creates and runs virtual machines' },
          { term: 'Container', meaning: 'Isolated process sharing the host kernel' },
          { term: 'Image', meaning: 'Template used to launch identical machines' },
          { term: 'Snapshot', meaning: 'Saved state you can roll back to' },
          { term: 'Passthrough', meaning: 'Giving a VM direct access to a hardware device' },
          { term: 'Guest OS', meaning: 'The operating system running inside a VM' },
        ],
      },
    },
  ],
};
