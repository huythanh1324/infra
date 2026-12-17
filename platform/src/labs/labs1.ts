import type { LabResult, LabSpec } from './types';
import { clamp, fixed, hot, metric, part } from './kit';

export const labs1: Record<string, LabSpec> = {
  '1.1': {
    title: 'Spec a computer',
    intro: 'A video-editing app needs 4 CPU cores, 32 GB of memory and fast storage. Build the machine.',
    goal: 'Export in under 60 seconds on a budget of $1,500.',
    parts: [
      fixed('apps', 'Programs', 'users', 0, 'The video editor and the OS'),
      part('cpu', 'CPU core', 'chip', 1, 1, 8, '$150 each. Runs instructions'),
      part('ram', 'RAM stick (8 GB)', 'disk', 2, 1, 8, '$60 each. Holds the work in progress'),
      part('ssd', 'SSD', 'box', 3, 0, 3, '$180 each. Fast permanent storage'),
      part('hdd', 'Hard disk', 'db', 3, 1, 3, '$60 each. Slow permanent storage'),
    ],
    evaluate: (c) => {
      const swapping = c.ram * 8 < 32;
      const noStorage = c.ssd + c.hdd === 0;
      const cpuT = 160 / Math.min(c.cpu, 6);
      const ioT = c.ssd > 0 ? 6 : 35;
      const time = noStorage ? 999 : cpuT + ioT + (swapping ? 60 : 0);
      const cost = c.cpu * 150 + c.ram * 60 + c.ssd * 180 + c.hdd * 60;
      return {
        metrics: [metric('Export time', time, 's', time < 60), metric('Cost', cost, '$', cost <= 1500)],
        status: { cpu: hot(cpuT > 45), ram: hot(swapping), hdd: hot(c.hdd > 0 && c.ssd === 0) },
        flow: noStorage ? 0.1 : 0.7,
        drop: noStorage ? 1 : swapping ? 0.4 : 0,
        note: noStorage
          ? 'With no storage there is nowhere to load the program from.'
          : swapping
            ? 'Not enough RAM: the OS swaps memory to disk and everything crawls.'
            : cpuT > 45
              ? 'The CPU is the bottleneck. Video encoding uses every core it gets.'
              : 'Watch the export time and the price.',
      };
    },
    success: 'Balanced: enough cores, 32 GB so nothing swaps, and an SSD for fast reads.',
  },
  '1.2': {
    title: 'Keep the service running',
    intro: 'Your web app runs on one Linux server and gets 3,000 requests a minute. Workers crash now and then.',
    goal: 'Serve at least 99% of requests and keep memory under 6 GB.',
    parts: [
      fixed('req', 'Requests', 'users', 0, 'Incoming web traffic'),
      part('nginx', 'nginx worker', 'server', 1, 1, 8, 'Handles about 1,000 requests a minute, uses 1 GB'),
      part('systemd', 'systemd supervisor', 'tool', 2, 0, 1, 'Restarts crashed workers automatically'),
      part('logs', 'journald logs', 'doc', 2, 0, 1, 'Records what went wrong'),
    ],
    evaluate: (c) => {
      const cap = c.nginx * 1000;
      const crashLoss = c.systemd ? 0.002 : 0.06;
      const served = clamp(Math.min(1, cap / 3000) * (1 - crashLoss));
      const mem = c.nginx * 1 + c.systemd * 0.1 + c.logs * 0.4 + 0.5;
      return {
        metrics: [
          metric('Requests served', served * 100, '%', served >= 0.99),
          metric('Memory used', mem, 'GB', mem < 6),
          metric('Can you debug a crash?', c.logs ? 1 : 0, c.logs ? 'yes' : 'no', c.logs === 1),
        ],
        status: { nginx: hot(cap < 3000) },
        flow: 0.8,
        drop: 1 - served,
        note: cap < 3000 ? 'Too few workers for the traffic.' : !c.systemd ? 'Crashed workers stay down until someone notices.' : 'Can you tell why a worker crashed?',
      };
    },
    success: 'Supervised, logged and right-sized: this is how most Linux services run.',
  },
  '1.3': {
    title: 'Wire up the network',
    intro: 'Customers type shop.example.com. 3,000 requests per second arrive, and 10% of them are an attack.',
    goal: 'Make the site reachable, keep latency under 150 ms and block the attack traffic.',
    parts: [
      fixed('users', 'Internet users', 'users', 0, 'Real customers plus attackers'),
      part('dns', 'DNS', 'router', 1, 0, 1, 'Turns the name into an IP address'),
      part('fw', 'Firewall', 'wall', 2, 0, 1, 'Drops traffic that is not allowed'),
      part('lb', 'Load balancer', 'lb', 3, 0, 1, 'Spreads requests across servers'),
      part('srv', 'Web server', 'server', 4, 1, 6, 'Handles 1,000 requests per second'),
    ],
    evaluate: (c): LabResult => {
      if (!c.dns)
        return {
          metrics: [metric('Reachable', 0, 'no', false), metric('Latency', 0, 'ms', false), metric('Attack blocked', 0, '%', false)],
          status: { srv: 'down' },
          flow: 0.6,
          drop: 1,
          note: 'Nobody can find the site: browsers cannot turn the name into an address without DNS.',
        };
      const load = 3000 * (c.fw ? 0.9 : 1);
      const usable = c.lb ? c.srv : Math.min(1, c.srv);
      const ratio = load / (usable * 1000);
      const latency = ratio >= 1 ? 2000 : 40 + 100 * ratio * ratio;
      return {
        metrics: [
          metric('Reachable', 1, 'yes', true),
          metric('Latency', latency, 'ms', latency < 150),
          metric('Attack blocked', c.fw ? 100 : 0, '%', c.fw === 1),
        ],
        status: { srv: hot(ratio >= 0.9), lb: 'ok' },
        flow: 0.9,
        drop: clamp(ratio - 1, 0, 0.8) + (c.fw ? 0 : 0.1),
        note: !c.lb && c.srv > 1 ? 'Extra servers sit idle: without a load balancer all traffic hits one.' : ratio >= 1 ? 'Servers are overloaded and dropping requests.' : !c.fw ? 'Attack traffic is reaching your servers.' : 'Nearly there.',
      };
    },
    success: 'DNS finds you, the firewall filters, the load balancer spreads the work.',
  },
  '1.4': {
    title: 'Automate the deploy',
    intro: 'Your team deploys by copying files to two servers by hand, 20 times a month.',
    goal: 'Deploys under 10 minutes and fewer than 1% of deploys failing.',
    parts: [
      fixed('dev', 'Developers', 'users', 0, 'The team making changes'),
      part('git', 'Git repository', 'doc', 1, 0, 1, 'One shared history of every change'),
      part('tests', 'Automated tests', 'eye', 2, 0, 1, 'Catch mistakes before they ship'),
      part('script', 'Deploy script', 'tool', 3, 0, 1, 'Runs the same steps every time'),
      fixed('servers', 'Servers', 'server', 4, 'Production', 2),
    ],
    evaluate: (c) => {
      const scripted = c.script && c.git;
      const time = scripted ? 4 : 40;
      let fail = scripted ? 3 : 9;
      if (c.tests && c.git) fail *= 0.2;
      return {
        metrics: [metric('Deploy time', time, 'min', time < 10), metric('Failed deploys', fail, '%', fail < 1)],
        status: { servers: hot(fail >= 3), script: c.script && !c.git ? 'down' : 'ok', tests: c.tests && !c.git ? 'down' : 'ok' },
        flow: 0.5,
        drop: fail / 100 * 4,
        note: (c.script || c.tests) && !c.git ? 'Scripts and tests need a single source of truth to run against: add Git.' : !scripted ? 'Hand copying is slow and people skip steps.' : 'Fast now, but are mistakes caught?',
      };
    },
    success: 'Every change is versioned, tested and deployed the same way.',
  },
  '1.5': {
    title: 'Pack the hosts',
    intro: 'You must run 12 apps. Two of them are untrusted code from customers and need strong isolation.',
    goal: 'Run all 12 apps, isolate the 2 untrusted ones in VMs, for at most $600 a month.',
    parts: [
      fixed('apps', 'Apps to run', 'users', 0, '12 apps, 2 untrusted'),
      part('vm', 'Virtual machine', 'box', 1, 0, 12, 'Own kernel, strong isolation. 4 fit on a host'),
      part('ctr', 'Container', 'pod', 1, 0, 12, 'Shares the kernel, light. 10 fit on a host'),
      part('host', 'Physical host', 'server', 2, 1, 4, '$250 a month'),
    ],
    evaluate: (c) => {
      const need = c.vm / 4 + c.ctr / 10;
      const fits = need <= c.host + 1e-9;
      const placed = c.vm + c.ctr;
      const running = Math.min(12, fits ? placed : Math.floor((placed * c.host) / need));
      const cost = c.host * 250;
      return {
        metrics: [
          metric('Apps running', running, '/ 12', running >= 12),
          metric('Untrusted apps in VMs', Math.min(2, c.vm), '/ 2', c.vm >= 2),
          metric('Monthly cost', cost, '$', cost <= 600),
        ],
        status: { host: hot(!fits) },
        flow: 0.5,
        drop: fits ? 0 : 0.5,
        note: !fits ? 'The hosts are full: some apps cannot start.' : c.vm < 2 ? 'Untrusted code in a container shares your kernel. Use VMs for those two.' : 'Check the bill.',
      };
    },
    success: 'VMs where isolation matters, containers everywhere else: dense and safe.',
  },
};
