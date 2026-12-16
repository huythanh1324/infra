import type { Track } from './types';

export const track3: Track = {
  id: 3,
  slug: 'operations',
  title: 'Operations, reliability and security',
  tagline: 'Keeping systems healthy, fast and safe once they are running.',
  color: '#d9822b',
  modules: [
    {
      id: '3.1',
      slug: 'observability',
      title: 'Observability',
      summary: 'See inside running systems so you can tell what is wrong, and where, before users tell you.',
      levels: {
        beginner: {
          topics: 'Logs, metrics, dashboards',
          points: [
            'Logs are timestamped event messages; metrics are numbers over time (requests per second, CPU).',
            'Dashboards graph metrics so you can spot changes at a glance.',
            'Alerts notify a human when a metric crosses a threshold that matters to users.',
          ],
          quiz: [
            { q: 'Which is a metric?', options: ['"User 42 logged in"', 'Requests per second over time', 'A stack trace', 'A config file'], answer: 1, why: 'Metrics are numeric time series; the others are events or files.' },
            { q: 'A good alert is about…', options: ['Something users would notice', 'Every warning in the logs', 'Disk at 10%', 'Nothing'], answer: 0, why: 'Alerting on noise trains people to ignore alerts.' },
          ],
        },
        intermediate: {
          topics: 'Prometheus, Grafana, alerting, tracing',
          points: [
            'Prometheus scrapes metrics; Grafana visualises them; Alertmanager routes alerts.',
            'The RED method: Rate, Errors, Duration for every service.',
            'Distributed tracing follows one request across many services to show where time is spent.',
          ],
          quiz: [
            { q: 'Tracing is most useful for…', options: ['Finding which service in a chain is slow', 'Counting disk space', 'Storing passwords', 'Building images'], answer: 0, why: 'A trace shows each hop’s duration for one request.' },
            { q: 'RED stands for…', options: ['Rate, Errors, Duration', 'Read, Edit, Delete', 'Redis, Elastic, Docker', 'Run, Explain, Debug'], answer: 0, why: 'Three signals that describe a request-driven service.' },
          ],
        },
        advanced: {
          topics: 'OpenTelemetry, high-cardinality data, eBPF',
          points: [
            'OpenTelemetry is the vendor-neutral standard for emitting traces, metrics and logs.',
            'High-cardinality labels (user ID, request ID) can explode metric storage; put them in traces or logs.',
            'eBPF observes the kernel and network with no code changes in the app.',
          ],
          quiz: [
            { q: 'Adding user_id as a Prometheus label usually…', options: ['Explodes the number of time series', 'Makes queries faster', 'Has no effect', 'Encrypts metrics'], answer: 0, why: 'Each unique label value creates a new series.' },
            { q: 'eBPF lets you…', options: ['Run safe programs in the kernel to observe events', 'Train models', 'Write YAML faster', 'Replace DNS'], answer: 0, why: 'It powers modern profilers and network observability tools.' },
          ],
        },
      },
      game: {
        type: 'fix',
        title: 'Find the slow service',
        intro: 'The checkout page takes 4 seconds to load. Users are leaving. Look at the telemetry and find the culprit.',
        clues: [
          { label: 'Dashboard', detail: 'Checkout p95 latency jumped from 300 ms to 4.1 s at 14:02.' },
          { label: 'Trace of one request', detail: 'frontend 40 ms → cart 30 ms → pricing 3,900 ms → payments 60 ms' },
          { label: 'pricing service logs', detail: 'WARN slow query: SELECT * FROM discounts (no index) 3.8 s' },
          { label: 'Deploys today', detail: '14:00 pricing v3.1 "add seasonal discounts table"' },
        ],
        causes: ['The frontend is out of CPU', 'The payments provider is down', 'The new pricing release queries a table with no index', 'DNS is slow'],
        answer: 2,
        explain: 'The trace pins the time on pricing, its logs show an unindexed query, and it started right after the 14:00 deploy. Add the index or roll back pricing.',
      },
    },
    {
      id: '3.2',
      slug: 'site-reliability',
      title: 'Site reliability (SRE)',
      summary: 'Treat reliability as an engineering problem: set targets, measure them and learn from every incident.',
      levels: {
        beginner: {
          topics: 'Uptime, incidents, on-call',
          points: [
            '99.9% uptime still allows about 43 minutes of downtime a month.',
            'An incident is any unplanned disruption; the first goal is to restore service, then find the cause.',
            'On-call engineers take turns responding to alerts out of hours.',
          ],
          quiz: [
            { q: 'During an incident, the first priority is…', options: ['Finding someone to blame', 'Restoring service for users', 'Writing the postmortem', 'Refactoring code'], answer: 1, why: 'Mitigate first; investigate deeply after.' },
            { q: 'Roughly how much downtime does 99.9% allow per month?', options: ['43 seconds', '43 minutes', '7 hours', '3 days'], answer: 1, why: '0.1% of about 43,200 minutes is about 43 minutes.' },
          ],
        },
        intermediate: {
          topics: 'SLOs, error budgets, postmortems',
          points: [
            'An SLI is what you measure (success rate); an SLO is the target (99.9% over 30 days).',
            'The error budget is the allowed failure; when it runs out, slow down releases and fix reliability.',
            'Blameless postmortems focus on how the system allowed the mistake, not who made it.',
          ],
          quiz: [
            { q: 'If the error budget is used up, the team should…', options: ['Ship features faster', 'Prioritise reliability work', 'Raise the SLO', 'Turn off monitoring'], answer: 1, why: 'The budget balances speed against stability.' },
            { q: 'A blameless postmortem asks…', options: ['Who caused this?', 'What let this happen, and how do we prevent it?', 'Who should be fired?', 'Nothing, just close it'], answer: 1, why: 'People speak honestly only when they are not punished for it.' },
          ],
        },
        advanced: {
          topics: 'Chaos engineering, capacity planning',
          points: [
            'Chaos engineering breaks things on purpose, in a controlled way, to prove resilience.',
            'Capacity planning forecasts demand and keeps headroom for peaks and failures (N+1).',
            'Load shedding and graceful degradation keep core features alive under overload.',
          ],
          quiz: [
            { q: 'A chaos experiment should start with…', options: ['A hypothesis and a small blast radius', 'Deleting production at random', 'No monitoring', 'The biggest region'], answer: 0, why: 'Controlled experiments teach; uncontrolled ones are just outages.' },
            { q: 'N+1 capacity means…', options: ['You can lose one instance and still serve peak load', 'One extra engineer', 'Plus one region', 'One spare password'], answer: 0, why: 'Redundancy sized for failure, not just for average load.' },
          ],
        },
      },
      game: {
        type: 'simulate',
        title: 'Spend the error budget',
        intro: 'Your service has a 99.9% SLO over 30 days. You decide how fast to ship and how much to invest in testing.',
        goal: 'Ship at least 20 releases this month and stay within the error budget (43 minutes).',
        params: [
          { key: 'releases', label: 'Releases this month', min: 0, max: 60, step: 2, start: 40 },
          { key: 'tests', label: 'Test coverage', min: 0, max: 100, step: 10, start: 20, unit: '%' },
          { key: 'canary', label: 'Canary releases (0 off, 1 on)', min: 0, max: 1, step: 1, start: 0 },
        ],
        run: (p) => {
          const perRelease = (12 * (1 - p.tests / 120)) * (p.canary ? 0.3 : 1);
          const downtime = Math.round(p.releases * perRelease * 0.25);
          return [
            { label: 'Releases shipped', value: p.releases, good: p.releases >= 20 },
            { label: 'Downtime this month', value: downtime, unit: 'min', good: downtime <= 43 },
          ];
        },
        success: 'Within budget. Better tests and canaries let you ship fast without breaking the SLO.',
      },
    },
    {
      id: '3.3',
      slug: 'databases-storage',
      title: 'Databases and storage',
      summary: 'Store data so it is fast to read, safe from loss and correct under load.',
      levels: {
        beginner: {
          topics: 'SQL vs NoSQL, backups',
          points: [
            'SQL databases (PostgreSQL, MySQL) store tables with relations and strong guarantees.',
            'NoSQL databases (MongoDB, Redis, DynamoDB) trade some guarantees for flexibility or speed.',
            'A backup you have never restored is not a backup. Test restores.',
          ],
          quiz: [
            { q: 'PostgreSQL is a…', options: ['SQL database', 'Key-value cache only', 'Message queue', 'File system'], answer: 0, why: 'It is a relational database that speaks SQL.' },
            { q: 'The only way to know backups work is to…', options: ['Restore one', 'Take more', 'Encrypt them', 'Name them well'], answer: 0, why: 'Many teams discover broken backups during an outage.' },
          ],
        },
        intermediate: {
          topics: 'Replication, indexing, caching',
          points: [
            'Indexes make lookups fast at the cost of slower writes and more storage.',
            'Read replicas spread read traffic; the primary handles writes.',
            'Caches (Redis) serve hot data from memory; the hard part is invalidation.',
          ],
          quiz: [
            { q: 'A query filtering on email is slow on a big table. The first fix to try is…', options: ['An index on email', 'A bigger font', 'More replicas for writes', 'Deleting rows'], answer: 0, why: 'Without an index the database scans every row.' },
            { q: 'Read replicas help with…', options: ['Scaling reads', 'Scaling writes', 'Backups only', 'Schema design'], answer: 0, why: 'All writes still go to the primary.' },
          ],
        },
        advanced: {
          topics: 'Sharding, consistency models, distributed storage',
          points: [
            'Sharding splits data across machines by a key; a bad key creates hot shards.',
            'Strong consistency means everyone sees the latest write; eventual consistency allows a short delay.',
            'Distributed stores use replication factors and quorums to survive node loss.',
          ],
          quiz: [
            { q: 'Sharding by "country" for a global app risks…', options: ['Hot shards for big countries', 'Too much consistency', 'No indexes', 'Faster writes everywhere'], answer: 0, why: 'Uneven keys put most load on a few shards.' },
            { q: 'With 3 replicas, a write quorum of 2 means…', options: ['The write succeeds once 2 replicas confirm', 'Only 2 replicas exist', 'Reads are disabled', 'Data is lost'], answer: 0, why: 'Quorums trade latency for durability.' },
          ],
        },
      },
      game: {
        type: 'quickfire',
        title: 'Data vocabulary sprint',
        intro: 'Match each storage term to its meaning. Speed and streaks score points.',
        pairs: [
          { term: 'Index', meaning: 'Structure that makes lookups fast' },
          { term: 'Replica', meaning: 'Copy of a database that serves reads' },
          { term: 'Shard', meaning: 'One slice of data split by key' },
          { term: 'Cache', meaning: 'Fast in-memory copy of hot data' },
          { term: 'Transaction', meaning: 'Group of changes that all succeed or all fail' },
          { term: 'Eventual consistency', meaning: 'Replicas agree after a short delay' },
        ],
      },
    },
    {
      id: '3.4',
      slug: 'security',
      title: 'Security',
      summary: 'Protect systems and data from attackers by default, at every layer.',
      levels: {
        beginner: {
          topics: 'Passwords, MFA, least privilege',
          points: [
            'Use a password manager and unique passwords; turn on multi-factor authentication everywhere.',
            'Least privilege: every person and service gets only the access it needs.',
            'Most breaches start with stolen credentials or an unpatched system.',
          ],
          quiz: [
            { q: 'MFA protects you when…', options: ['Your password is stolen', 'Your laptop is slow', 'DNS fails', 'Disk is full'], answer: 0, why: 'An attacker also needs the second factor.' },
            { q: 'A new intern should get…', options: ['Production admin', 'Only the access their tasks need', 'The root password', 'Everyone’s email'], answer: 1, why: 'Least privilege limits accidents and attacks.' },
          ],
        },
        intermediate: {
          topics: 'Secrets, network policies, vulnerability scanning',
          points: [
            'Never commit secrets to Git; use a secrets manager (Vault, cloud secret stores).',
            'Network policies allow only the traffic each service needs.',
            'Scan dependencies and images for known vulnerabilities (CVEs) in CI.',
          ],
          quiz: [
            { q: 'You committed an API key to a public repo. First step?', options: ['Delete the commit and hope', 'Revoke and rotate the key immediately', 'Make the repo private', 'Do nothing'], answer: 1, why: 'Bots scrape public repos within minutes; the key is already compromised.' },
            { q: 'A default-deny network policy means…', options: ['Only explicitly allowed traffic flows', 'All traffic flows', 'DNS is disabled', 'Pods cannot start'], answer: 0, why: 'Allow-listing shrinks the attack surface.' },
          ],
        },
        advanced: {
          topics: 'Zero trust, supply chain security, threat modelling',
          points: [
            'Zero trust: authenticate and authorise every request, even inside the network.',
            'Supply chain security signs builds and verifies where every artifact came from (SLSA, Sigstore).',
            'Threat modelling asks what could go wrong before you build (STRIDE).',
          ],
          quiz: [
            { q: 'Zero trust replaces…', options: ['"Inside the firewall means trusted"', 'Encryption', 'Passwords', 'Logging'], answer: 0, why: 'Location on the network is no longer proof of identity.' },
            { q: 'Signing container images helps prove…', options: ['Who built them and that they were not altered', 'They are small', 'They are fast', 'They have no bugs'], answer: 0, why: 'Verification at deploy time blocks tampered images.' },
          ],
        },
      },
      game: {
        type: 'fix',
        title: 'Close the hole',
        intro: 'Your cloud bill tripled overnight and there are 200 unknown GPU servers mining crypto in your account. Find how the attacker got in.',
        clues: [
          { label: 'Cloud audit log', detail: 'RunInstances x200 by access key AKIA...7Q from an unfamiliar IP at 02:13' },
          { label: 'Key owner', detail: 'Key belongs to the "ci-deploy" user with AdministratorAccess.' },
          { label: 'GitHub search', detail: 'AKIA...7Q appears in a public repo: deploy/config.env, committed 3 days ago.' },
        ],
        causes: ['A zero-day in the hypervisor', 'An admin access key was committed to a public repo', 'A user clicked a phishing link', 'DNS hijacking'],
        answer: 1,
        explain: 'The key leaked in a public repo and had full admin rights. Revoke it, terminate the servers, move secrets to a secrets manager and scope CI to least privilege.',
      },
    },
    {
      id: '3.5',
      slug: 'distributed-systems',
      title: 'Distributed systems',
      summary: 'Many computers working as one, and the hard problems that appear when the network is unreliable.',
      levels: {
        beginner: {
          topics: 'Why systems split into services',
          points: [
            'Big apps split into services so teams can build, deploy and scale them independently.',
            'Every network call can be slow or fail, which a single program never had to worry about.',
            'More pieces bring more flexibility and more ways to break.',
          ],
          quiz: [
            { q: 'A main reason to split a system into services is…', options: ['Independent deploys and scaling', 'Fewer network calls', 'Simpler debugging', 'Less monitoring'], answer: 0, why: 'The trade-off is more complexity between services.' },
            { q: 'In a distributed system, a network call can…', options: ['Never fail', 'Be slow, fail, or succeed without you knowing', 'Only succeed', 'Skip the network'], answer: 1, why: 'Unreliable networks are the core challenge.' },
          ],
        },
        intermediate: {
          topics: 'Queues, APIs, retries, idempotency',
          points: [
            'Queues (Kafka, SQS, RabbitMQ) decouple producers from consumers and absorb spikes.',
            'Retries need exponential backoff and jitter, or they cause retry storms.',
            'Idempotent operations can run twice safely, which makes retries safe.',
          ],
          quiz: [
            { q: 'Why make "charge card" idempotent?', options: ['So a retry does not charge twice', 'To make it faster', 'To skip logging', 'To avoid TLS'], answer: 0, why: 'An idempotency key ensures duplicates are ignored.' },
            { q: 'Retrying instantly in a tight loop during an outage…', options: ['Makes the overload worse', 'Fixes it', 'Has no effect', 'Is best practice'], answer: 0, why: 'Use backoff and jitter to spread retries out.' },
          ],
        },
        advanced: {
          topics: 'Consensus (Raft), CAP, event sourcing',
          points: [
            'Consensus algorithms like Raft let a cluster agree on one leader and one log, even with failures.',
            'CAP: during a network partition you must choose consistency or availability.',
            'Event sourcing stores every change as an event and rebuilds state from the log.',
          ],
          quiz: [
            { q: 'During a partition, a CP system will…', options: ['Refuse some requests to stay consistent', 'Return stale data to stay available', 'Ignore the partition', 'Delete data'], answer: 0, why: 'Consistency is kept by giving up availability on one side.' },
            { q: 'Raft needs a majority of nodes so that…', options: ['Two leaders can never both be elected', 'It is faster', 'Fewer disks are used', 'DNS works'], answer: 0, why: 'Two majorities always overlap, preventing split brain.' },
          ],
        },
      },
      game: {
        type: 'simulate',
        title: 'Survive the retry storm',
        intro: 'The payments API had a 30-second blip. Thousands of clients retry. Tune the retry policy.',
        goal: 'Recover within 60 seconds and keep peak load under 3x normal.',
        params: [
          { key: 'retries', label: 'Max retries per request', min: 0, max: 10, step: 1, start: 8 },
          { key: 'backoff', label: 'Exponential backoff (0 off, 1 on)', min: 0, max: 1, step: 1, start: 0 },
          { key: 'jitter', label: 'Jitter (0 off, 1 on)', min: 0, max: 1, step: 1, start: 0 },
        ],
        run: (p) => {
          const amplification = 1 + p.retries * (p.backoff ? 0.15 : 0.6) * (p.jitter ? 0.5 : 1);
          const recovery = Math.round(30 + amplification * 8 + (p.retries === 0 ? 40 : 0));
          return [
            { label: 'Peak load', value: Math.round(amplification * 10) / 10, unit: 'x', good: amplification < 3 },
            { label: 'Time to recover', value: recovery, unit: 's', good: recovery <= 60 },
          ];
        },
        success: 'Recovered. A few retries with backoff and jitter help; many instant retries turn a blip into an outage.',
      },
    },
  ],
};
