import type { LabSpec } from './types';
import { clamp, fixed, hot, metric, part } from './kit';

export const labs5: Record<string, LabSpec> = {
  '5.1': {
    title: 'Route to the right model',
    intro: '100 requests per second: 70 are easy, 30 are hard. Small models are cheap; large models are smart.',
    goal: 'Quality of at least 90%, every request served, under $40 an hour.',
    parts: [
      fixed('users', 'Requests', 'users', 0, '70% easy, 30% hard'),
      part('router', 'Model router', 'lb', 1, 0, 1, 'Sends easy requests to small models'),
      part('small', 'Small model replica', 'model', 2, 0, 4, '$2/hour. 50 requests/s. Fine for easy tasks'),
      part('large', 'Large model replica', 'gpu', 2, 1, 8, '$12/hour. 15 requests/s. Handles anything'),
    ],
    evaluate: (c) => {
      const sCap = c.small * 50;
      const lCap = c.large * 15;
      let served: number;
      let quality: number;
      if (c.router && c.small > 0) {
        const easyServed = Math.min(70, sCap) + Math.min(Math.max(0, 70 - sCap), Math.max(0, lCap - 30));
        const hardServed = Math.min(30, lCap);
        served = easyServed + hardServed;
        quality = served ? (easyServed * 0.95 + hardServed * 0.93) / served : 0;
      } else if (c.large > 0) {
        served = Math.min(100, lCap);
        quality = 0.94;
      } else {
        served = Math.min(100, sCap);
        quality = 0.7 * 0.95 + 0.3 * 0.4;
      }
      const cost = c.small * 2 + c.large * 12;
      return {
        metrics: [
          metric('Requests served', served, '%', served >= 100),
          metric('Quality', quality * 100, '%', quality >= 0.9),
          metric('Cost', cost, '$/h', cost < 40),
        ],
        status: { large: hot(lCap < (c.router && c.small ? 30 : 100)), small: hot(c.router === 1 && c.small > 0 && sCap < 70), router: c.router && !c.small ? 'down' : 'ok' },
        flow: 1,
        drop: clamp(1 - served / 100),
        note: served < 100 ? 'Requests are queueing: not enough capacity.' : cost >= 40 ? 'Using the large model for easy questions is expensive.' : quality < 0.9 ? 'Small models fumble the hard questions.' : 'Good.',
      };
    },
    success: 'The router sends easy work to cheap models and saves the large one for hard questions.',
  },
  '5.2': {
    title: 'Assemble the prompt',
    intro: 'Build the prompt for a support-reply assistant from parts. Every part costs tokens on every request.',
    goal: 'Quality of at least 85% with prompts under 1,200 tokens, measured by an eval set.',
    parts: [
      fixed('q', 'Customer message', 'users', 0, 'What the customer wrote'),
      part('role', 'Role', 'doc', 1, 0, 1, '+8 quality, 50 tokens'),
      part('ctx', 'Account context', 'db', 1, 0, 1, '+20 quality, 400 tokens'),
      part('ex', 'Example reply', 'doc', 1, 0, 4, '+8 quality each (up to 2), 250 tokens each'),
      part('fmt', 'Output format', 'chip', 1, 0, 1, '+12 quality, 60 tokens'),
      part('rules', 'Rules', 'wall', 1, 0, 1, '+8 quality, 80 tokens'),
      fixed('llm', 'LLM', 'model', 2, 'Writes the reply'),
      part('eval', 'Eval set', 'eye', 3, 0, 1, 'Scores replies so quality is measured, not guessed'),
    ],
    evaluate: (c) => {
      const quality = 40 + c.role * 8 + c.ctx * 20 + Math.min(c.ex, 2) * 8 + c.fmt * 12 + c.rules * 8;
      const tokens = 100 + c.role * 50 + c.ctx * 400 + c.ex * 250 + c.fmt * 60 + c.rules * 80;
      return {
        metrics: [
          metric('Quality', Math.min(100, quality), '%', quality >= 85),
          metric('Prompt size', tokens, 'tokens', tokens < 1200),
          metric('Measured by evals', c.eval, c.eval ? 'yes' : 'no', c.eval === 1),
        ],
        status: { llm: hot(tokens >= 1200), ex: hot(c.ex > 2) },
        flow: 0.6,
        drop: clamp((100 - quality) / 100),
        note: c.ex > 2 ? 'More than two examples adds tokens without adding quality.' : tokens >= 1200 ? 'The prompt is getting expensive.' : quality < 85 ? 'The model is guessing what you want.' : !c.eval ? 'Looks good, but how do you know? Add an eval set.' : 'Good.',
      };
    },
    success: 'Context, format, rules and an example or two, checked by evals.',
  },
  '5.3': {
    title: 'Build a RAG pipeline',
    intro: 'Answer questions from a 2,000-page handbook. Some questions quote exact error codes.',
    goal: 'Answer accuracy of at least 90% with latency under 1.5 seconds.',
    parts: [
      fixed('user', 'Questions', 'users', 0, 'Employees asking things'),
      part('vec', 'Vector search', 'router', 1, 0, 1, 'Finds passages by meaning (needs the vector DB)'),
      part('kw', 'Keyword search', 'eye', 1, 0, 1, 'Finds exact terms like error codes'),
      part('rerank', 'Reranker', 'tool', 2, 0, 1, '+300 ms. Re-scores the top passages'),
      part('db', 'Vector database', 'db', 2, 0, 1, 'Stores embedded chunks of the handbook'),
      fixed('llm', 'LLM', 'model', 3, 'Writes the answer from the passages'),
    ],
    evaluate: (c) => {
      const vecOk = c.vec && c.db;
      let acc = 45;
      if (vecOk && c.kw) acc = 85;
      else if (vecOk) acc = 76;
      else if (c.kw) acc = 64;
      if ((vecOk || c.kw) && c.rerank) acc += 8;
      const latency = 700 + (vecOk ? 150 : 0) + c.kw * 80 + c.rerank * 300;
      return {
        metrics: [metric('Answer accuracy', acc, '%', acc >= 90), metric('Latency', latency, 'ms', latency < 1500), metric('Made-up answers', Math.round((100 - acc) * 0.6), '%', acc >= 90)],
        status: { llm: hot(acc < 70), vec: c.vec && !c.db ? 'down' : 'ok' },
        flow: 0.7,
        drop: clamp((100 - acc) / 100),
        note: c.vec && !c.db ? 'Vector search has nothing to search: add the vector database.' : acc === 45 ? 'With no retrieval, the model guesses and makes things up.' : !c.kw ? 'Exact error codes get lost in meaning-based search.' : !c.rerank ? 'The right passage is often found but ranked too low.' : 'Good.',
      };
    },
    success: 'Hybrid search finds the right passages, the reranker puts the best on top.',
  },
  '5.4': {
    title: 'Equip the agent',
    intro: 'A travel agent must find, price and book trips. Every tool call costs money, and booking moves real money.',
    goal: 'Task success of at least 85%, zero unapproved payments, under $0.50 a task.',
    parts: [
      fixed('user', 'Traveller', 'users', 0, 'Asks for a trip'),
      fixed('agent', 'Agent', 'model', 1, 'Plans and calls tools'),
      part('search', 'Flight search', 'tool', 2, 0, 1, '+40% success, $0.10 a task'),
      part('calc', 'Calculator', 'chip', 2, 0, 1, '+10% success, $0.01 a task'),
      part('memory', 'Memory', 'disk', 2, 0, 1, '+8% success, cuts wasted steps by 30%'),
      part('book', 'Booking API', 'cloud', 3, 0, 1, '+25% success, $0.05 a task'),
      part('approve', 'Human approval gate', 'wall', 3, 0, 1, 'Asks the traveller before paying'),
    ],
    evaluate: (c) => {
      const success = Math.min(97, 15 + c.search * 40 + c.calc * 10 + c.memory * 8 + c.book * 25);
      const steps = (c.search * 0.15 + c.book * 0.08 + c.calc * 0.02 + 0.1) * (c.memory ? 0.7 : 1);
      const cost = steps + c.search * 0.1 + c.calc * 0.01 + c.book * 0.05;
      const unsafe = c.book && !c.approve ? 3 : 0;
      return {
        metrics: [
          metric('Task success', success, '%', success >= 85),
          metric('Unapproved payments / 100 tasks', unsafe, '', unsafe === 0),
          metric('Cost per task', cost, '$', cost < 0.5),
        ],
        status: { book: hot(unsafe > 0), agent: hot(success < 50) },
        flow: 0.6,
        drop: clamp((100 - success) / 100),
        note: unsafe ? 'The agent is paying without asking. Irreversible actions need a human check.' : success < 85 ? 'The agent lacks the tools to finish the job.' : cost >= 0.5 ? 'Too many wasted steps: memory helps it stop repeating itself.' : 'Good.',
      };
    },
    success: 'The right tools, memory to stay efficient, and a human check before money moves.',
  },
  '5.5': {
    title: 'Fine-tune safely',
    intro: 'Teach a model your brand voice. You have a raw dump of old support emails and budget for some curated examples.',
    goal: 'Style match of at least 85%, bad replies under 2%, under $300.',
    parts: [
      part('raw', 'Raw inbox dump (5k)', 'disk', 0, 1, 1, 'Free, but includes rude and outdated replies'),
      part('cur', 'Curated examples (100)', 'doc', 0, 0, 6, '$40 per batch. Checked by your team'),
      part('val', 'Validation set', 'eye', 1, 0, 1, '$30. Stops training before it overfits'),
      part('lora', 'LoRA adapter', 'chip', 2, 0, 1, '$20. Trains a small add-on'),
      part('full', 'Full fine-tune GPU', 'gpu', 2, 0, 4, '$80 each. Needs 4 to train the whole model'),
      fixed('base', 'Base model', 'model', 3, 'The model you start from'),
    ],
    evaluate: (c) => {
      const training = c.lora || c.full >= 4;
      const style = training ? Math.min(96, 45 + c.cur * 9 + c.raw * 15 - (c.cur >= 4 && !c.val ? 15 : 0) + (c.full >= 4 ? 4 : 0)) : 40;
      const bad = training ? (c.raw ? 14 : 0.8) + (c.cur >= 4 && !c.val ? 3 : 0) : 0.5;
      const cost = c.cur * 40 + c.val * 30 + c.lora * 20 + c.full * 80;
      return {
        metrics: [metric('Style match', style, '%', style >= 85), metric('Bad replies', bad, '%', bad < 2), metric('Cost', cost, '$', cost < 300)],
        status: { raw: c.raw ? 'hot' : 'ok', full: c.full > 0 && c.full < 4 ? 'down' : 'ok', base: training ? 'ok' : 'down' },
        flow: 0.5,
        drop: clamp(bad / 20),
        note: !training ? 'Nothing is training: add a LoRA adapter, or enough GPUs for a full fine-tune.' : c.raw ? 'The model faithfully learned the rude replies in the raw dump.' : c.cur >= 4 && !c.val ? 'Without a validation set, training runs too long and the model overfits.' : style < 85 ? 'Not enough good examples yet.' : 'Good.',
      };
    },
    success: 'A few hundred curated examples, a validation set and a cheap LoRA adapter.',
  },
};
