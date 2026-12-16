import type { LabSpec } from './types';
import { clamp, fixed, hot, metric, part } from './kit';

export const labs6: Record<string, LabSpec> = {
  '6.1': {
    title: 'Fit a 70B model',
    intro: 'Serve a 70-billion-parameter model. At 16 bits it needs about 168 GB of GPU memory with headroom.',
    goal: 'Fit the model in GPU memory for under $10 an hour.',
    parts: [
      fixed('model', '70B model', 'model', 0, '140 GB of weights at 16-bit'),
      part('q8', '8-bit quantisation', 'tool', 1, 0, 1, 'Halves memory, tiny quality loss'),
      part('q4', '4-bit quantisation', 'chip', 1, 0, 1, 'Quarters memory, small quality loss'),
      part('small', 'GPU, 24 GB', 'gpu', 2, 1, 8, '$0.90/hour each'),
      part('big', 'GPU, 80 GB', 'server', 2, 0, 4, '$3.50/hour each'),
    ],
    evaluate: (c) => {
      const bits = c.q4 ? 4 : c.q8 ? 8 : 16;
      const need = 70 * (bits / 8) * 1.2;
      const have = c.small * 24 + c.big * 80;
      const cost = c.small * 0.9 + c.big * 3.5;
      const quality = bits === 16 ? 100 : bits === 8 ? 99.5 : 97;
      return {
        metrics: [
          metric('Memory needed', need, 'GB', true),
          metric('Memory available', have, 'GB', have >= need),
          metric('Cost', cost, '$/h', cost < 10),
          metric('Quality kept', quality, '%', quality >= 97),
        ],
        status: { small: hot(have < need), big: hot(have < need), model: have < need ? 'down' : 'ok' },
        flow: have >= need ? 0.8 : 0.3,
        drop: have >= need ? 0 : 1,
        note: have < need ? 'Out of memory: the model does not fit on these GPUs.' : cost >= 10 ? 'It fits, but expensively. Could fewer bits per weight help?' : 'Good.',
      };
    },
    success: 'Quantisation shrinks the model so far fewer GPUs can hold it.',
  },
  '6.2': {
    title: 'Plan a training run',
    intro: 'Train a 30B model: about 560 GPU-days of work. Each node has 8 GPUs with 80 GB each. Hardware fails every few days.',
    goal: 'Fit in memory, finish within 14 days, and spend under $45,000.',
    parts: [
      fixed('data', 'Dataset', 'disk', 0, '2 trillion tokens'),
      part('node', 'GPU node (8 GPUs)', 'gpu', 1, 1, 10, '$500 per node per day'),
      part('fsdp', 'Sharding (FSDP)', 'tool', 2, 0, 1, 'Splits training state across all GPUs'),
      part('ckpt', 'Checkpoint storage', 'db', 2, 0, 1, 'Resume after a failure instead of restarting'),
      fixed('model', 'Model', 'model', 3, '30B parameters'),
    ],
    evaluate: (c) => {
      const gpus = c.node * 8;
      const perGpu = c.fsdp ? 480 / gpus + 20 : 480 + 20;
      const fits = perGpu <= 80;
      const days = fits ? (560 / (gpus * 0.9)) * (c.ckpt ? 1.05 : 1.8) : 999;
      const cost = fits ? c.node * days * 500 : 0;
      return {
        metrics: [
          metric('Memory per GPU', perGpu, 'GB', fits),
          metric('Training time', days, 'days', days <= 14),
          metric('Cost', cost, '$', fits && cost < 45000),
        ],
        status: { node: hot(!fits || days > 14), model: fits ? 'ok' : 'down' },
        flow: fits ? 0.8 : 0.3,
        drop: fits ? (c.ckpt ? 0 : 0.3) : 1,
        note: !fits ? 'The full training state (about 480 GB) cannot fit on one GPU. Shard it.' : !c.ckpt ? 'Every hardware failure restarts training from zero.' : days > 14 ? 'Not enough GPUs to finish in time.' : 'Good.',
      };
    },
    success: 'Sharded state fits, checkpoints survive failures, and six nodes finish on time.',
  },
  '6.3': {
    title: 'Serve the traffic spike',
    intro: 'Your chatbot is trending: 300 requests per second. Each plain GPU replica serves 8.',
    goal: 'Time to first token under 1 second, under $60 an hour.',
    parts: [
      fixed('users', 'Users', 'users', 0, '300 requests per second'),
      part('gw', 'API gateway', 'lb', 1, 1, 1, 'Spreads requests and rate-limits abusers', { fixed: true }),
      part('cache', 'Response cache', 'cache', 2, 0, 1, 'Answers repeated questions instantly (20%)'),
      part('gpu', 'GPU replica', 'gpu', 3, 2, 30, '$2.50/hour. 8 requests per second plain'),
      part('batch', 'Continuous batching', 'tool', 4, 0, 1, '4x more requests per GPU'),
      part('quant', '8-bit quantisation', 'chip', 4, 0, 1, '1.6x more requests per GPU'),
    ],
    evaluate: (c) => {
      const load = 300 * (c.cache ? 0.8 : 1);
      const per = 8 * (c.batch ? 4 : 1) * (c.quant ? 1.6 : 1);
      const ratio = load / Math.max(1, c.gpu * per);
      const ttft = ratio >= 1 ? 9.9 : 0.25 + (0.6 * ratio) / (1 - ratio * 0.5);
      const cost = c.gpu * 2.5;
      return {
        metrics: [metric('Time to first token', ttft, 's', ttft < 1), metric('Cost', cost, '$/h', cost < 60)],
        status: { gpu: hot(ratio >= 0.85) },
        flow: 1,
        drop: clamp(ratio - 1, 0, 0.9),
        note: ratio >= 1 ? 'GPUs are saturated and requests time out.' : cost >= 60 ? 'Throwing GPUs at it works but costs a fortune.' : 'Good.',
      };
    },
    success: 'Caching, batching and quantisation multiply what each GPU can serve.',
  },
  '6.4': {
    title: 'Guard the model pipeline',
    intro: 'A pipeline retrains your model weekly. Last quarter, two bad models went straight to all users.',
    goal: 'No bad models reaching all users, drift caught within a day, rollback under 10 minutes.',
    parts: [
      fixed('data', 'Fresh data', 'disk', 0, 'Weekly'),
      fixed('train', 'Training pipeline', 'tool', 1, 'Retrains automatically'),
      part('eval', 'Evaluation gate', 'eye', 2, 0, 1, 'Blocks models that score worse'),
      part('reg', 'Model registry', 'db', 2, 0, 1, 'Versioned models, one-click rollback'),
      part('canary', 'Canary rollout', 'pod', 3, 0, 1, 'New model sees 5% of traffic first'),
      fixed('prod', 'Production', 'server', 4, 'All users'),
      part('drift', 'Drift monitor', 'eye', 4, 0, 1, 'Alerts when live data changes'),
    ],
    evaluate: (c) => {
      let bad = 2 * (c.eval ? 0.2 : 1) * (c.canary ? 0.1 : 1);
      bad = Math.round(bad * 100) / 100;
      const detect = c.drift ? 0.5 : 14;
      const rollback = c.reg ? 3 : 90;
      return {
        metrics: [
          metric('Bad models reaching everyone / quarter', bad, '', bad < 0.1),
          metric('Time to catch drift', detect, 'days', detect <= 1),
          metric('Rollback time', rollback, 'min', rollback < 10),
        ],
        status: { prod: hot(bad >= 0.1), train: 'ok' },
        flow: 0.5,
        drop: clamp(bad / 2),
        note: bad >= 0.1 ? 'Untested models can still reach every user.' : detect > 1 ? 'The world changes and nobody notices for weeks.' : rollback >= 10 ? 'Rolling back means retraining an old model by hand.' : 'Good.',
      };
    },
    success: 'Evals, canaries, a registry and drift monitoring: models stay good after launch.',
  },
  '6.5': {
    title: 'Run AI without going broke',
    intro: '50,000 daily users of an AI writing tool. Finance wants the bill down; legal wants unsafe output blocked.',
    goal: 'Daily bill under $1,500, quality of at least 90%, unsafe output under 0.1%.',
    parts: [
      fixed('users', 'Users', 'users', 0, '100,000 requests a day'),
      part('cache', 'Prompt cache', 'cache', 1, 0, 1, 'Cuts input cost by 35%'),
      part('router', 'Model router', 'lb', 2, 0, 1, 'Sends 60% of requests to the small model'),
      part('small', 'Small model', 'model', 3, 0, 1, '$0.004 a request'),
      part('large', 'Large model', 'gpu', 3, 1, 1, '$0.03 a request', { fixed: true }),
      part('guard', 'Guardrail filter', 'wall', 4, 0, 1, '$50 a day. Blocks unsafe output'),
    ],
    evaluate: (c) => {
      const share = c.router && c.small ? 0.6 : 0;
      const per = (share * 0.004 + (1 - share) * 0.03) * (c.cache ? 0.65 : 1);
      const bill = 100000 * per + c.guard * 50;
      const quality = 96 - share * 6;
      const unsafe = c.guard ? 0.02 : 0.6;
      return {
        metrics: [
          metric('Daily bill', bill, '$', bill < 1500),
          metric('Quality', quality, '%', quality >= 90),
          metric('Unsafe output', unsafe, '%', unsafe < 0.1),
        ],
        status: { large: hot(share === 0), router: c.router && !c.small ? 'down' : 'ok' },
        flow: 0.9,
        drop: clamp(unsafe),
        note: c.router && !c.small ? 'The router has no small model to send work to.' : bill >= 1500 ? 'Every request goes to the most expensive model.' : unsafe >= 0.1 ? 'Unsafe replies reach users.' : 'Good.',
      };
    },
    success: 'Caching and routing cut the bill by more than half, and the guardrail keeps output safe.',
  },
};
