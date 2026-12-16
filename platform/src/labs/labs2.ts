import type { LabSpec } from './types';
import { clamp, fixed, hot, metric, part } from './kit';

export const labs2: Record<string, LabSpec> = {
  '2.1': {
    title: 'Design a cloud setup',
    intro: 'Your shop expects 5,000 requests per second at launch. Half the traffic is images.',
    goal: 'Latency under 200 ms, 99.9% availability, and under $900 a month.',
    parts: [
      fixed('users', 'Customers', 'users', 0, '5,000 requests per second'),
      part('cdn', 'CDN', 'cloud', 1, 0, 1, '$60/month. Serves images from the edge'),
      part('web', 'Web server', 'server', 2, 1, 8, '$120/month. 1,500 requests per second'),
      part('db', 'Managed database', 'db', 3, 1, 1, '$200/month. The primary', { fixed: true }),
      part('replica', 'Database replica', 'db', 3, 0, 2, '$150/month. Takes over if the primary fails'),
    ],
    evaluate: (c) => {
      const load = 5000 * (c.cdn ? 0.5 : 1);
      const ratio = load / (c.web * 1500);
      const latency = ratio >= 1 ? 1500 : 60 + 140 * ratio * ratio;
      const avail = c.web >= 2 && c.replica >= 1 ? 99.95 : c.web >= 2 || c.replica >= 1 ? 99.5 : 99;
      const cost = c.cdn * 60 + c.web * 120 + 200 + c.replica * 150;
      return {
        metrics: [
          metric('Latency', latency, 'ms', latency < 200),
          metric('Availability', avail, '%', avail >= 99.9),
          metric('Monthly cost', cost, '$', cost < 900),
        ],
        status: { web: hot(ratio >= 0.9), db: hot(c.replica === 0) },
        flow: 0.9,
        drop: clamp(ratio - 1, 0, 0.8),
        note: ratio >= 1 ? 'Web servers are overloaded.' : avail < 99.9 ? 'One failure takes you down: add redundancy.' : cost >= 900 ? 'It works, but it costs too much. What can the CDN take off your servers?' : 'Close.',
      };
    },
    success: 'The CDN halves the load, two servers and a replica survive any single failure.',
  },
  '2.2': {
    title: 'Slim the image',
    intro: 'Stack the layers of a container image for a Node.js app, from Dockerfile to registry.',
    goal: 'Image under 200 MB with a security score of at least 80.',
    parts: [
      fixed('file', 'Dockerfile', 'doc', 0, 'The recipe'),
      part('full', 'Full OS base (900 MB)', 'box', 1, 1, 1, 'Everything included, large'),
      part('slim', 'Slim base (80 MB)', 'pod', 1, 0, 1, 'Only what Node needs'),
      part('tools', 'Build tools (350 MB)', 'tool', 2, 1, 1, 'Compilers needed to build'),
      part('multi', 'Multi-stage build', 'chip', 2, 0, 1, 'Builds in one stage, ships only the result'),
      fixed('app', 'App code (50 MB)', 'cache', 3, 'Your code and dependencies'),
      part('user', 'Non-root user', 'wall', 4, 0, 1, 'The app cannot change the system'),
      fixed('reg', 'Registry', 'cloud', 5, 'Where images are stored'),
    ],
    evaluate: (c) => {
      const bases = c.full + c.slim;
      const size = c.full * 900 + c.slim * 80 + (c.tools && !c.multi ? 350 : 0) + 50;
      const score = bases === 0 ? 0 : (c.slim && !c.full ? 30 : 10) + (c.tools && !c.multi ? 0 : 20) + (c.user ? 40 : 0) + (c.tools || c.multi ? 10 : 0);
      return {
        metrics: [
          metric('Image size', bases ? size : 0, 'MB', bases === 1 && size < 200),
          metric('Security score', score, '/ 100', score >= 80),
          metric('Base images', bases, '', bases === 1),
        ],
        status: { full: hot(c.full === 1), tools: hot(c.tools === 1 && !c.multi), user: c.user ? 'ok' : 'ok' },
        flow: 0.5,
        drop: bases === 1 ? 0 : 0.8,
        note: bases === 0 ? 'An image needs exactly one base to build on.' : bases === 2 ? 'Two bases? An image starts FROM exactly one.' : size >= 200 ? 'The image is huge, so it is slow to pull and has more to attack.' : score < 80 ? 'Small, but would an attacker get root inside it?' : 'Nearly.',
      };
    },
    success: 'Slim base, compilers left behind by the multi-stage build, and no root.',
  },
  '2.3': {
    title: 'Scale the cluster',
    intro: 'The checkout service gets 2,400 requests per second. Each pod handles 300, and each node fits 4 pods.',
    goal: 'Serve all traffic, have no pending pods, and survive losing one node.',
    parts: [
      fixed('users', 'Customers', 'users', 0, '2,400 requests per second'),
      part('ing', 'Ingress', 'lb', 1, 0, 1, 'Routes outside traffic into the cluster'),
      part('pod', 'Checkout pod', 'pod', 2, 2, 16, '300 requests per second each'),
      part('node', 'Worker node', 'server', 3, 1, 6, '$200/month. Fits 4 pods'),
    ],
    evaluate: (c) => {
      const running = Math.min(c.pod, c.node * 4);
      const pending = c.pod - running;
      const served = c.ing ? clamp((running * 300) / 2400) : 0;
      const afterLoss = c.node > 1 ? clamp((Math.min(c.pod, (c.node - 1) * 4) * 300) / 2400) : 0;
      const cost = c.node * 200;
      return {
        metrics: [
          metric('Traffic served', served * 100, '%', served >= 1),
          metric('Pending pods', pending, '', pending === 0),
          metric('Served if a node dies', afterLoss * 100, '%', afterLoss >= 1),
          metric('Monthly cost', cost, '$', cost <= 1000),
        ],
        status: { pod: hot(running * 300 < 2400), node: hot(pending > 0), ing: c.ing ? 'ok' : 'down' },
        flow: 0.9,
        drop: 1 - served,
        note: !c.ing ? 'No ingress: outside traffic cannot reach the pods.' : pending > 0 ? 'Some pods are Pending: no node has room for them.' : served < 1 ? 'Not enough pods for the traffic.' : afterLoss < 1 ? 'Fine today, but losing one node would overload the rest.' : 'Check the cost.',
      };
    },
    success: 'Eight pods on three nodes: full capacity even when one node fails.',
  },
  '2.4': {
    title: 'Make infrastructure safe to change',
    intro: 'Five engineers change the cloud setup by clicking in the console. Things drift and break.',
    goal: 'No drift, no conflicting changes and no unsafe changes reaching production.',
    parts: [
      fixed('eng', 'Engineers', 'users', 0, 'Five people changing infrastructure'),
      part('code', 'Terraform code', 'doc', 1, 0, 1, 'Infrastructure described in files'),
      part('state', 'Remote state with locking', 'db', 2, 0, 1, 'Only one apply at a time'),
      part('review', 'Plan review in pull requests', 'eye', 2, 0, 1, 'A teammate reads the plan'),
      part('policy', 'Policy checks', 'wall', 3, 0, 1, 'Blocks public buckets and similar'),
      fixed('cloud', 'Cloud resources', 'cloud', 4, 'What actually runs'),
    ],
    evaluate: (c) => {
      const drift = c.code ? 0 : 8;
      const conflicts = c.code ? (c.state ? 0 : 4) : 6;
      const unsafe = c.code ? Math.max(0, 5 - (c.review ? 3 : 0) - (c.policy ? 2 : 0)) : 5;
      return {
        metrics: [
          metric('Drifted resources', drift, '', drift === 0),
          metric('Conflicting applies / month', conflicts, '', conflicts === 0),
          metric('Unsafe changes / month', unsafe, '', unsafe === 0),
        ],
        status: { cloud: hot(drift + conflicts + unsafe > 0), state: c.state && !c.code ? 'down' : 'ok', review: c.review && !c.code ? 'down' : 'ok', policy: c.policy && !c.code ? 'down' : 'ok' },
        flow: 0.5,
        drop: clamp((drift + conflicts + unsafe) / 20),
        note: !c.code ? 'Console clicks leave no record: everything else needs code first.' : conflicts ? 'Two engineers applied at once and corrupted the state.' : unsafe ? 'Risky changes still slip through.' : 'Done?',
      };
    },
    success: 'Code, locked state, reviewed plans and policy: infrastructure you can change safely.',
  },
  '2.5': {
    title: 'Build a safe pipeline',
    intro: 'About 10 changes a month contain a bug. Build the path from commit to production.',
    goal: 'At most 1 bug a month reaching all users, with lead time under 60 minutes.',
    parts: [
      fixed('dev', 'Developers', 'users', 0, 'Commits to main'),
      part('test', 'Test stage', 'eye', 1, 0, 3, '+12 min. Catches 40% of remaining bugs'),
      part('stage', 'Staging', 'server', 2, 0, 1, '+15 min. Catches 30% of remaining bugs'),
      part('canary', 'Canary release', 'pod', 3, 0, 1, '+10 min. A bad release reaches only 5% of users'),
      fixed('prod', 'Production', 'server', 4, 'All users'),
    ],
    evaluate: (c) => {
      let bugs = 10 * Math.pow(0.6, c.test) * (c.stage ? 0.7 : 1);
      const lead = 8 + c.test * 12 + c.stage * 15 + c.canary * 10;
      const allUsers = c.canary ? bugs * 0.15 : bugs;
      bugs = Math.round(bugs * 10) / 10;
      return {
        metrics: [
          metric('Bugs reaching everyone / month', allUsers, '', allUsers <= 1),
          metric('Lead time', lead, 'min', lead < 60),
        ],
        status: { prod: hot(allUsers > 1), test: hot(lead >= 60) },
        flow: 0.6,
        drop: clamp(allUsers / 10),
        note: lead >= 60 ? 'Safe but slow: each stage adds time. Which stage gives most safety per minute?' : allUsers > 1 ? 'Too many bugs reach every user.' : 'Good.',
      };
    },
    success: 'Tests catch most bugs and the canary limits the rest to a small slice of users.',
  },
};
