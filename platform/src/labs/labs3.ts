import type { LabSpec } from './types';
import { clamp, fixed, hot, metric, part } from './kit';

export const labs3: Record<string, LabSpec> = {
  '3.1': {
    title: 'Instrument the system',
    intro: 'Three services, one on-call engineer. Incidents are found by angry customers, an hour late.',
    goal: 'Detect incidents in under 5 minutes and resolve them in under 30, within $500 a month.',
    parts: [
      fixed('svc', 'Services', 'server', 0, 'Frontend, cart and payments', 3),
      part('logs', 'Log collection', 'doc', 1, 0, 1, '$150/month. What happened, in words'),
      part('metrics', 'Metrics (Prometheus)', 'disk', 1, 0, 1, '$100/month. Numbers over time'),
      part('traces', 'Tracing', 'router', 1, 0, 1, '$200/month. Follows one request across services'),
      part('alerts', 'Alerting', 'tool', 2, 0, 1, '$50/month. Pages a human when metrics go bad'),
      part('dash', 'Dashboards', 'eye', 2, 0, 1, '$50/month. See trends at a glance'),
      fixed('oncall', 'On-call engineer', 'users', 3, 'Gets paged, fixes things'),
    ],
    evaluate: (c) => {
      const detect = c.alerts && c.metrics ? 2 : c.dash && c.metrics ? 20 : 60;
      const resolve = 120 - (c.logs ? 50 : 0) - (c.traces ? 45 : 0) - (c.dash && c.metrics ? 10 : 0);
      const cost = c.logs * 150 + c.metrics * 100 + c.traces * 200 + c.alerts * 50 + c.dash * 50;
      return {
        metrics: [
          metric('Time to detect', detect, 'min', detect < 5),
          metric('Time to resolve', resolve, 'min', resolve < 30),
          metric('Monthly cost', cost, '$', cost <= 500),
        ],
        status: { oncall: hot(detect >= 5 || resolve >= 30), alerts: c.alerts && !c.metrics ? 'down' : 'ok', dash: c.dash && !c.metrics ? 'down' : 'ok' },
        flow: 0.6,
        drop: clamp((detect + resolve) / 300),
        note: c.alerts && !c.metrics ? 'Alerts need metrics to watch.' : detect >= 5 ? 'Problems are still found by customers first.' : resolve >= 30 ? 'You know something is wrong, but not where or why.' : 'Over budget? Something here you can live without.',
      };
    },
    success: 'Metrics and alerts find problems fast; logs and traces tell you where and why.',
  },
  '3.2': {
    title: 'Survive a zone outage',
    intro: 'You need 3 servers of capacity at peak. A whole data-centre zone can fail at any time.',
    goal: 'Keep 100% capacity with any one zone down, using at most 6 servers.',
    parts: [
      fixed('users', 'Users', 'users', 0, 'Peak needs 3 servers'),
      part('lb', 'Load balancer', 'lb', 1, 1, 1, 'Sends traffic to healthy servers', { fixed: true }),
      part('a', 'Server in zone A', 'server', 2, 3, 4, 'Zone A'),
      part('b', 'Server in zone B', 'pod', 2, 0, 4, 'Zone B'),
      part('cz', 'Server in zone C', 'box', 2, 0, 4, 'Zone C'),
    ],
    evaluate: (c) => {
      const total = c.a + c.b + c.cz;
      const worst = Math.min(c.b + c.cz, c.a + c.cz, c.a + c.b);
      return {
        metrics: [
          metric('Capacity today', (Math.min(total, 3) / 3) * 100, '%', total >= 3),
          metric('Capacity if worst zone fails', (Math.min(worst, 3) / 3) * 100, '%', worst >= 3),
          metric('Servers', total, '', total <= 6),
        ],
        status: { a: hot(c.a > 0 && c.b + c.cz < 3), b: hot(c.b > 0 && c.a + c.cz < 3), cz: hot(c.cz > 0 && c.a + c.b < 3) },
        flow: 0.8,
        drop: clamp(1 - worst / 3) * 0.5,
        note: worst < 3 ? 'If the zone with the most servers fails, you lose too much capacity.' : total > 6 ? 'Safe, but more servers than you need.' : 'Good.',
      };
    },
    success: 'Spread across three zones, 2 + 2 + 2 keeps full capacity through any zone failure.',
  },
  '3.3': {
    title: 'Speed up the database',
    intro: 'The app does 20,000 reads and 2,000 writes per second. The primary database handles 6,000 operations per second.',
    goal: 'Keep the primary under 90% load, reads under 20 ms, and have restorable backups.',
    parts: [
      fixed('app', 'App servers', 'server', 0, '20k reads, 2k writes per second', 2),
      part('cache', 'Cache (Redis)', 'cache', 1, 0, 2, 'One node serves 80% of reads, two serve 90%'),
      fixed('primary', 'Primary database', 'db', 2, 'Takes all writes'),
      part('replica', 'Read replica', 'db', 2, 0, 4, 'Takes 6,000 reads per second'),
      part('backup', 'Backups', 'disk', 3, 0, 1, 'Nightly, tested restore'),
    ],
    evaluate: (c) => {
      const hit = c.cache === 0 ? 0 : c.cache === 1 ? 0.8 : 0.9;
      const dbReads = 20000 * (1 - hit);
      const replicaTake = Math.min(dbReads, c.replica * 6000);
      const primaryLoad = (2000 + dbReads - replicaTake) / 6000;
      const readMs = hit * 1 + (1 - hit) * (primaryLoad > 1 ? 400 : 8 + 30 * primaryLoad);
      return {
        metrics: [
          metric('Primary load', primaryLoad * 100, '%', primaryLoad < 0.9),
          metric('Average read time', readMs, 'ms', readMs < 20),
          metric('Backups', c.backup, c.backup ? 'yes' : 'no', c.backup === 1),
        ],
        status: { primary: primaryLoad >= 1 ? 'down' : hot(primaryLoad >= 0.9) },
        flow: 0.9,
        drop: clamp(primaryLoad - 1, 0, 0.7),
        note: primaryLoad >= 0.9 ? 'The primary is drowning in reads.' : !c.backup ? 'Fast, but one bad delete and the data is gone.' : 'Good.',
      };
    },
    success: 'The cache absorbs most reads, a replica takes the rest, and backups guard the data.',
  },
  '3.4': {
    title: 'Defend the app',
    intro: 'Your risk score is 100. Each control lowers it, but your security budget is $1,000.',
    goal: 'Get the risk score to 10 or less within budget.',
    parts: [
      fixed('net', 'Internet', 'users', 0, 'Customers and attackers'),
      part('fw', 'Web firewall (WAF)', 'wall', 1, 0, 1, '$300. Blocks injection attacks: -25 risk'),
      part('mfa', 'Multi-factor login', 'tool', 2, 0, 1, '$100. Stops stolen passwords: -35 risk'),
      fixed('app', 'App', 'server', 3, 'Your service'),
      part('vault', 'Secrets manager', 'db', 4, 0, 1, '$200. No keys in code: -20 risk'),
      part('scan', 'Vulnerability scanning', 'eye', 4, 0, 1, '$250. Finds unpatched libraries: -15 risk'),
      part('ids', 'Intrusion detection', 'eye', 4, 0, 1, '$400. Spots attackers inside: -10 risk'),
    ],
    evaluate: (c) => {
      const risk = 100 - c.fw * 25 - c.mfa * 35 - c.vault * 20 - c.scan * 15 - c.ids * 10;
      const cost = c.fw * 300 + c.mfa * 100 + c.vault * 200 + c.scan * 250 + c.ids * 400;
      return {
        metrics: [metric('Risk score', Math.max(0, risk), '', risk <= 10), metric('Spend', cost, '$', cost <= 1000)],
        status: { app: risk > 50 ? 'hot' : 'ok' },
        flow: 0.7,
        drop: clamp(risk / 150),
        note: cost > 1000 ? 'Over budget. Which control gives the least risk reduction per dollar?' : risk > 10 ? 'Red packets are attacks getting through.' : 'Good.',
      };
    },
    success: 'MFA, a WAF, a secrets manager and scanning: the most risk removed per dollar.',
  },
  '3.5': {
    title: 'Absorb the burst',
    intro: 'Orders average 1,000 a second but burst to 4,000 for 10 seconds. Each worker processes 500 a second.',
    goal: 'Lose no orders, keep the worst delay under 30 seconds, and spend at most $400 on workers.',
    parts: [
      fixed('prod', 'Order producers', 'users', 0, 'Bursty traffic'),
      part('queue', 'Message queue', 'queue', 1, 0, 1, 'Buffers messages during bursts'),
      part('worker', 'Worker', 'server', 2, 2, 10, '$100 each. 500 messages per second'),
      fixed('db', 'Orders database', 'db', 3, 'Stores processed orders'),
    ],
    evaluate: (c) => {
      const cap = c.worker * 500;
      const lost = c.queue ? (cap <= 1000 ? 30 : 0) : clamp((4000 - cap) / 4000) * 100 * 0.25;
      const backlog = Math.max(0, (4000 - cap) * 10);
      const delay = c.queue ? (cap <= 1000 ? 999 : backlog / (cap - 1000)) : 0;
      const cost = c.worker * 100;
      return {
        metrics: [
          metric('Orders lost', lost, '%', lost === 0),
          metric('Worst delay', delay, 's', delay < 30),
          metric('Worker cost', cost, '$', cost <= 400),
        ],
        status: { worker: hot(cap < 4000 && !c.queue), queue: hot(c.queue === 1 && delay >= 30) },
        flow: 1,
        drop: lost / 100,
        note: !c.queue && cap < 4000 ? 'Without a buffer, bursts above worker capacity are dropped.' : c.queue && cap <= 1000 ? 'The queue never drains: workers cannot even keep up with the average.' : cost > 400 ? 'Sized for the peak: expensive and idle most of the time.' : 'Good.',
      };
    },
    success: 'The queue soaks up the burst; workers sized for the average catch up within seconds.',
  },
};
