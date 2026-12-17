import type { LabSpec } from './types';
import { clamp, fixed, hot, metric, part } from './kit';

export const labs9: Record<string, LabSpec> = {
  '9.1': {
    title: 'Deploy the model safely',
    intro: 'A chat app calls a model in Microsoft Foundry. Peak traffic is 350k tokens a minute, and the app ships today with an API key pasted in its config.',
    goal: 'Handle 350k tokens a minute with steady latency, no keys in code, private network access, monitoring, under $4,000 a month.',
    parts: [
      fixed('app', 'Chat app', 'users', 0, 'Peak 350k tokens a minute'),
      part('key', 'API key in app config', 'doc', 1, 1, 1, 'Works, but anyone with the config can call your model'),
      part('mi', 'Managed identity', 'chip', 1, 0, 1, 'Microsoft Entra auth with no secret to leak'),
      part('pe', 'Private endpoint', 'wall', 1, 0, 1, '$50/month. Keeps traffic off the public internet'),
      part('std', 'Standard deployment', 'model', 2, 1, 3, '$300/month base. 100k tokens a minute, shared capacity'),
      part('ptu', 'Provisioned deployment (PTU)', 'gpu', 2, 0, 2, '$2,000/month. 300k tokens a minute, reserved capacity'),
      part('mon', 'Azure Monitor and alerts', 'eye', 3, 0, 1, '$100/month. Usage, latency and error alerts'),
    ],
    evaluate: (c) => {
      const tpm = c.std * 100 + c.ptu * 300;
      const steady = c.ptu > 0;
      const secure = c.mi === 1 && c.key === 0;
      const cost = c.std * 300 + c.ptu * 2000 + c.pe * 50 + c.mon * 100;
      const over = tpm < 350;
      return {
        metrics: [
          metric('Capacity', tpm, 'k tokens/min', !over),
          metric('Steady latency at peak', steady ? 1 : 0, steady ? 'yes' : 'no', steady),
          metric('Keyless auth', secure ? 1 : 0, secure ? 'yes' : 'no', secure),
          metric('Private access', c.pe, c.pe ? 'yes' : 'no', c.pe === 1),
          metric('Monitoring', c.mon, c.mon ? 'yes' : 'no', c.mon === 1),
          metric('Cost', cost, '$/month', cost < 4000),
        ],
        status: { std: hot(over && c.std > 0), ptu: hot(over && c.ptu > 0), key: c.key ? 'hot' : 'ok' },
        flow: 0.85,
        drop: tpm === 0 ? 1 : clamp(1 - tpm / 350, 0, 0.9),
        note: tpm === 0 ? 'No deployment: every call fails.' : over ? 'Calls are throttled with 429 errors at peak.' : !steady ? 'Shared capacity: latency swings when the region is busy. Reserve some.' : c.key ? 'The API key in config is a leak waiting to happen.' : !c.mi ? 'With no key, the app needs another way to authenticate.' : !c.pe ? 'The endpoint is reachable from the public internet.' : !c.mon ? 'Nobody will know when quota runs out.' : cost >= 4000 ? 'Over budget. Do you need that much reserved capacity?' : 'Good.',
      };
    },
    success: 'One PTU deployment for steady base load, a standard deployment for burst, managed identity instead of keys, a private endpoint and monitoring.',
  },
  '9.2': {
    title: 'Keep the bot on script',
    intro: 'A customer chatbot gets jailbreak attempts, sometimes invents facts, and once mentioned a competitor. Too strict a filter blocks normal questions.',
    goal: 'Jailbreaks under 5%, harmful output under 3%, false blocks under 5%, ungrounded answers under 5%, and competitor names blocked.',
    parts: [
      fixed('users', 'Customers', 'users', 0, 'Mostly normal questions, some attacks'),
      part('shield', 'Prompt Shields', 'wall', 1, 0, 1, 'Detects jailbreak and prompt injection attempts'),
      part('med', 'Content filter (medium)', 'eye', 1, 0, 1, 'Blocks medium and high severity harm'),
      part('strict', 'Content filter (low threshold)', 'eye', 1, 0, 1, 'Blocks even low severity. Catches more, blocks more good questions'),
      part('block', 'Custom blocklist', 'doc', 1, 0, 1, 'Exact terms you never want in output'),
      fixed('model', 'Chat model', 'model', 2, 'Answers from your product docs'),
      part('ground', 'Groundedness detection', 'tool', 3, 0, 1, 'Flags answers not supported by the source docs'),
    ],
    evaluate: (c) => {
      const jail = c.shield ? 2 : 30;
      const harm = c.strict ? 0.5 : c.med ? 2 : 12;
      const fp = c.strict ? 12 : c.med ? 2 : 0;
      const ungrounded = c.ground ? 3 : 18;
      return {
        metrics: [
          metric('Jailbreaks that get through', jail, '%', jail < 5),
          metric('Harmful output', harm, '%', harm < 3),
          metric('Good questions blocked', fp, '%', fp < 5),
          metric('Ungrounded answers', ungrounded, '%', ungrounded < 5),
          metric('Competitor names blocked', c.block, c.block ? 'yes' : 'no', c.block === 1),
        ],
        status: { model: hot(jail >= 5 || harm >= 3), strict: hot(c.strict === 1), users: fp >= 5 ? 'hot' : 'ok' },
        flow: 0.75,
        drop: clamp((jail + harm + ungrounded + fp) / 100),
        note: jail >= 5 ? 'Attackers talk the model out of its instructions.' : harm >= 3 ? 'Harmful content reaches customers.' : fp >= 5 ? 'The filter is so strict that normal questions get refused.' : ungrounded >= 5 ? 'The bot states things the docs never said.' : !c.block ? 'Nothing stops the model naming a competitor.' : 'Good.',
      };
    },
    success: 'Prompt Shields for attacks, a medium filter (not the strictest), a blocklist for exact terms, and groundedness detection on the output.',
  },
  '9.3': {
    title: 'Ground the answers',
    intro: 'Employees ask questions about 20,000 internal documents. The model alone guesses. You have $1,000 a month.',
    goal: 'Answer accuracy of at least 85%, measured with an evaluation, one model, under $1,000 a month.',
    parts: [
      fixed('users', 'Employees', 'users', 0, 'Questions about policies and products'),
      part('index', 'Azure AI Search index', 'db', 1, 0, 1, '$250/month. Keyword search over chunked documents'),
      part('vec', 'Vector embeddings', 'chip', 1, 0, 1, '$100/month. Search by meaning, not just words'),
      part('sem', 'Semantic ranker', 'tool', 1, 0, 1, '$150/month. Re-ranks results so the best chunks come first'),
      part('small', 'Small model (mini)', 'model', 2, 0, 1, '$200/month. Fast and cheap'),
      part('large', 'Large model', 'model', 2, 1, 1, '$1,500/month. A little smarter'),
      part('eval', 'Evaluation run', 'eye', 3, 0, 1, '$50/month. Scores groundedness and relevance on a test set'),
    ],
    evaluate: (c) => {
      const models = c.small + c.large;
      const retrieval = c.index ? 20 + c.vec * 12 + c.sem * 10 : 0;
      const acc = models === 0 ? 0 : 45 + retrieval + (c.large ? 8 : 0);
      const cost = c.index * 250 + c.vec * 100 + c.sem * 150 + c.small * 200 + c.large * 1500 + c.eval * 50;
      return {
        metrics: [
          metric('Answer accuracy', acc, '%', acc >= 85),
          metric('Measured, not guessed', c.eval, c.eval ? 'yes' : 'no', c.eval === 1),
          metric('Models deployed', models, undefined, models === 1),
          metric('Cost', cost, '$/month', cost < 1000),
        ],
        status: { users: acc < 85 ? 'hot' : 'ok', index: c.index ? 'ok' : (c.vec || c.sem ? 'down' : 'ok') },
        flow: 0.7,
        drop: clamp((100 - acc) / 100),
        note: models === 0 ? 'No model to answer.' : models > 1 ? 'Pick one model for this app.' : !c.index ? 'The model is guessing. Give it your documents to retrieve from.' : acc < 85 ? 'Retrieval misses relevant chunks. Improve the search.' : cost >= 1000 ? 'Over budget. With good retrieval, does it need the large model?' : !c.eval ? 'It looks good, but you have no evidence. Evaluate it.' : 'Good.',
      };
    },
    success: 'Good retrieval (index, vectors, semantic ranker) lets a small model beat a large model guessing, at a fraction of the cost.',
  },
  '9.4': {
    title: 'Give the agent tools',
    intro: 'A support agent answers questions, looks up orders and issues refunds. Refunds over $50 must have a human approve them.',
    goal: 'Resolve at least 90% of requests, no unapproved refunds, tracing on, response time under 6 seconds.',
    parts: [
      fixed('users', 'Customers', 'users', 0, 'Questions, order status, refunds'),
      part('agent', 'Agent', 'model', 1, 0, 3, 'An agent with instructions. More agents add hand-offs'),
      part('kb', 'File search tool', 'doc', 2, 0, 1, 'Answers from the help centre docs'),
      part('orders', 'Order lookup (OpenAPI tool)', 'tool', 2, 0, 1, 'Reads order status'),
      part('refund', 'Refund tool', 'tool', 2, 0, 1, 'Issues refunds'),
      part('approve', 'Human approval step', 'users', 3, 0, 1, 'A person confirms refunds over $50'),
      part('trace', 'Tracing', 'eye', 3, 0, 1, 'Records every step and tool call'),
    ],
    evaluate: (c) => {
      const tools = c.kb + c.orders + c.refund;
      const resolved = c.agent ? 30 + c.kb * 25 + c.orders * 25 + c.refund * 15 : 0;
      const unsafe = c.refund === 1 && c.approve === 0;
      const latency = c.agent ? 2 + c.agent * 1.2 + tools * 0.4 + c.approve * 0.2 : 0;
      return {
        metrics: [
          metric('Requests resolved', resolved, '%', resolved >= 90),
          metric('Unapproved refunds', unsafe ? 1 : 0, unsafe ? 'yes' : 'no', !unsafe),
          metric('Tracing', c.trace, c.trace ? 'yes' : 'no', c.trace === 1),
          metric('Response time', latency, 's', c.agent > 0 && latency < 6),
        ],
        status: { refund: unsafe ? 'hot' : 'ok', agent: hot(c.agent > 2) },
        flow: 0.7,
        drop: clamp((100 - resolved) / 100),
        note: !c.agent ? 'There is no agent to answer.' : resolved < 90 ? 'The agent cannot do what customers ask. Which tools is it missing?' : unsafe ? 'The agent can refund any amount with nobody checking.' : latency >= 6 ? 'Too many hand-offs between agents. One agent is enough here.' : !c.trace ? 'When it gets something wrong you will not know why.' : 'Good.',
      };
    },
    success: 'One agent with three tools, a human approval step for refunds, and tracing on.',
  },
  '9.5': {
    title: 'Spot the defects',
    intro: 'A factory camera photographs parts. You must find scratches (specific to this factory), read serial numbers, and tag photos for the archive.',
    goal: 'Defect accuracy of at least 88%, serial numbers read, photos tagged, at most 16 hours of labelling.',
    parts: [
      fixed('cam', 'Factory camera', 'eye', 0, 'A photo of every part'),
      part('ia', 'Image Analysis (prebuilt)', 'cloud', 1, 0, 1, 'General tags and captions. Knows nothing about your scratches'),
      part('custom', 'Custom vision model', 'model', 1, 0, 1, 'Trained on your own labelled images'),
      part('ocr', 'OCR (Read)', 'doc', 1, 0, 1, 'Reads printed text in images'),
      part('batch', 'Labelled image batch', 'box', 2, 0, 4, '50 images, 4 hours of labelling each'),
      fixed('mes', 'Factory system', 'server', 3, 'Rejects bad parts'),
    ],
    evaluate: (c) => {
      const acc = c.custom ? Math.min(97, 50 + c.batch * 13) : c.ia ? 35 : 0;
      const hours = c.batch * 4;
      return {
        metrics: [
          metric('Defect accuracy', acc, '%', acc >= 88),
          metric('Serial numbers read', c.ocr, c.ocr ? 'yes' : 'no', c.ocr === 1),
          metric('Photos tagged', c.ia, c.ia ? 'yes' : 'no', c.ia === 1),
          metric('Labelling time', hours, 'h', hours <= 16),
        ],
        status: { batch: c.batch && !c.custom ? 'down' : 'ok', mes: acc < 88 ? 'hot' : 'ok' },
        flow: 0.6,
        drop: clamp((100 - acc) / 100),
        note: !c.custom ? (c.batch ? 'Labelled images do nothing without a custom model to train.' : 'A prebuilt model has never seen your scratches.') : acc < 88 ? 'The model needs more labelled examples.' : !c.ocr ? 'Serial numbers are text. Which service reads text?' : !c.ia ? 'The archive still needs general tags.' : 'Good.',
      };
    },
    success: 'A custom model with three batches of labels for defects, OCR for serial numbers, and prebuilt Image Analysis for tags.',
  },
  '9.6': {
    title: 'Understand the calls',
    intro: 'A call centre records calls in English and Spanish. Managers want accurate transcripts, English summaries, caller mood, routing by intent, and no card numbers stored.',
    goal: 'Word error under 10%, Spanish calls in English, sentiment scored, intents routed, no PII stored, under $1,500 a month.',
    parts: [
      fixed('calls', 'Recorded calls', 'users', 0, 'English and Spanish, product names and jargon'),
      part('stt', 'Speech to text', 'chip', 1, 0, 1, '$400/month. Base model'),
      part('cs', 'Custom speech model', 'model', 1, 0, 1, '$300/month. Trained on your product names'),
      part('human', 'Human transcribers', 'users', 1, 0, 1, '$3,000/month. Very accurate'),
      part('tr', 'Translator', 'cloud', 2, 0, 1, '$200/month. Spanish to English'),
      part('sent', 'Sentiment analysis', 'eye', 2, 0, 1, '$100/month'),
      part('pii', 'PII detection and redaction', 'wall', 2, 0, 1, '$100/month. Masks card numbers and names'),
      part('clu', 'Conversational language understanding', 'tool', 2, 0, 1, '$200/month. Detects the caller intent'),
      fixed('store', 'Transcript store', 'db', 3, 'What managers search'),
    ],
    evaluate: (c) => {
      const wer = c.human ? 4 : c.stt ? (c.cs ? 6 : 18) : 100;
      const cost = c.stt * 400 + c.cs * 300 + c.human * 3000 + c.tr * 200 + c.sent * 100 + c.pii * 100 + c.clu * 200;
      return {
        metrics: [
          metric('Word error rate', wer, '%', wer < 10),
          metric('Spanish calls in English', c.tr, c.tr ? 'yes' : 'no', c.tr === 1),
          metric('Sentiment scored', c.sent, c.sent ? 'yes' : 'no', c.sent === 1),
          metric('Intents routed', c.clu, c.clu ? 'yes' : 'no', c.clu === 1),
          metric('PII stored', c.pii ? 0 : 1, c.pii ? 'no' : 'yes', c.pii === 1),
          metric('Cost', cost, '$/month', cost < 1500),
        ],
        status: { cs: c.cs && !c.stt ? 'down' : 'ok', store: c.pii ? 'ok' : 'hot' },
        flow: 0.7,
        drop: clamp(wer / 100),
        note: wer === 100 ? 'Nothing turns the audio into text.' : wer >= 10 ? 'The base model mangles your product names. Teach it.' : cost >= 1500 ? 'Over budget. Is there a cheaper way to get accurate transcripts?' : !c.pii ? 'Card numbers end up in the transcript store.' : !c.tr ? 'Spanish calls are unreadable for managers.' : !c.sent ? 'Nobody knows which callers are upset.' : !c.clu ? 'Calls are not routed by what callers want.' : 'Good.',
      };
    },
    success: 'Speech to text with a custom model, then Translator, sentiment, PII redaction and CLU on the text.',
  },
  '9.7': {
    title: 'Mine the archive',
    intro: '50,000 scanned contracts sit in blob storage. Lawyers want to search them by meaning, find parties and dates, and pull out internal contract codes. Analysts want tables.',
    goal: 'At least 90% of content searchable, entities and contract codes extracted, search by meaning, tables for analysts, under $800 a month.',
    parts: [
      fixed('blob', 'Scanned contracts (blob)', 'disk', 0, 'Mostly images of pages'),
      part('indexer', 'Indexer', 'queue', 1, 0, 1, 'Pulls documents through the skillset on a schedule'),
      part('ocr', 'OCR skill', 'doc', 2, 0, 1, '$150/month. Text from scanned pages'),
      part('ent', 'Entity recognition skill', 'eye', 2, 0, 1, '$100/month. Parties, dates, places'),
      part('custom', 'Custom skill (Azure Function)', 'tool', 2, 0, 1, '$120/month. Your code finds contract codes'),
      part('index', 'Search index', 'db', 3, 0, 1, '$250/month. What lawyers query'),
      part('vec', 'Vector field and vectorizer', 'chip', 3, 0, 1, '$80/month. Search by meaning'),
      part('ks', 'Knowledge store', 'box', 3, 0, 1, '$60/month. Enriched data as tables'),
    ],
    evaluate: (c) => {
      const pipe = c.indexer === 1;
      const searchable = pipe && c.index ? (c.ocr ? 95 : 30) : 0;
      const ents = pipe && c.ent === 1;
      const codes = pipe && c.custom === 1;
      const meaning = c.index === 1 && c.vec === 1;
      const tables = pipe && c.ks === 1;
      const cost = c.ocr * 150 + c.ent * 100 + c.custom * 120 + c.index * 250 + c.vec * 80 + c.ks * 60;
      return {
        metrics: [
          metric('Content searchable', searchable, '%', searchable >= 90),
          metric('Parties and dates', ents ? 1 : 0, ents ? 'yes' : 'no', ents),
          metric('Contract codes', codes ? 1 : 0, codes ? 'yes' : 'no', codes),
          metric('Search by meaning', meaning ? 1 : 0, meaning ? 'yes' : 'no', meaning),
          metric('Tables for analysts', tables ? 1 : 0, tables ? 'yes' : 'no', tables),
          metric('Cost', cost, '$/month', cost < 800),
        ],
        status: { index: !pipe && c.index ? 'down' : 'ok', blob: pipe ? 'ok' : 'hot' },
        flow: pipe ? 0.7 : 0.1,
        drop: clamp((100 - searchable) / 100),
        note: !pipe ? 'Nothing moves documents out of storage.' : !c.index ? 'Enriched documents have no index to land in.' : searchable < 90 ? 'Most pages are images. Their text is invisible to search.' : !ents ? 'Parties and dates are not extracted.' : !codes ? 'No built-in skill knows your contract code format.' : !meaning ? 'Lawyers can only search exact words.' : !tables ? 'Analysts need the enrichments as tables.' : 'Good.',
      };
    },
    success: 'An indexer runs OCR, entity recognition and a custom skill, then fills a vector-enabled index and a knowledge store.',
  },
};
