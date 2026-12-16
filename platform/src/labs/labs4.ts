import type { LabSpec } from './types';
import { clamp, fixed, hot, metric, part } from './kit';

export const labs4: Record<string, LabSpec> = {
  '4.1': {
    title: 'Rules or learning?',
    intro: 'Build a spam filter. Hand-written rules are quick to start; a model learns from labelled emails.',
    goal: 'Reach 90% accuracy with no more than 5 hours of upkeep a week.',
    parts: [
      fixed('mail', 'Incoming email', 'users', 0, '50,000 emails a day'),
      part('rule', 'Hand-written rule', 'doc', 1, 1, 6, '+6% accuracy, 1.5 hours a week to maintain'),
      part('data', 'Labelled emails (10k)', 'disk', 1, 0, 4, 'Examples the model learns from'),
      part('model', 'ML model', 'model', 2, 0, 1, '1 hour a week. Learns from the labelled data'),
      fixed('inbox', 'Inbox', 'box', 3, 'Spam filtered out'),
    ],
    evaluate: (c) => {
      const ruleAcc = Math.min(85, 50 + c.rule * 6);
      const modelAcc = c.model ? Math.min(97, 55 + c.data * 11) : 0;
      const acc = Math.max(ruleAcc, modelAcc, c.model && c.rule ? Math.min(98, modelAcc + c.rule) : 0);
      const upkeep = c.rule * 1.5 + c.model * 1;
      return {
        metrics: [metric('Accuracy', acc, '%', acc >= 90), metric('Upkeep', upkeep, 'h/week', upkeep <= 5)],
        status: { rule: hot(c.rule >= 4), model: c.model && c.data === 0 ? 'down' : 'ok' },
        flow: 0.8,
        drop: clamp((100 - acc) / 100),
        note: c.model && c.data === 0 ? 'A model with no labelled data has nothing to learn from.' : upkeep > 5 ? 'Every rule needs maintaining as spammers adapt.' : acc < 90 ? 'Red packets are spam that got through.' : 'Good.',
      };
    },
    success: 'The model learns patterns no one would write by hand, and more data keeps improving it.',
  },
  '4.2': {
    title: 'Combine the evidence',
    intro: 'Forecast rain from sensors. Each sensor adds evidence, but two of the same kind say nearly the same thing.',
    goal: 'Reach at least 82% forecast accuracy on a $250 budget.',
    parts: [
      fixed('sky', 'Weather', 'cloud', 0, 'What is really happening'),
      part('cam', 'Cloud camera', 'eye', 1, 0, 2, '$120. Strong evidence'),
      part('hum', 'Humidity sensor', 'chip', 1, 0, 2, '$60. Moderate evidence'),
      part('pres', 'Pressure sensor', 'router', 1, 0, 2, '$90. Strong evidence'),
      fixed('model', 'Forecast model', 'model', 2, 'Combines probabilities'),
    ],
    evaluate: (c) => {
      const gain = (n: number, first: number, second: number) => (n >= 1 ? first : 0) + (n >= 2 ? second : 0);
      const acc = 50 + gain(c.cam, 18, 3) + gain(c.hum, 14, 2) + gain(c.pres, 16, 3);
      const cost = c.cam * 120 + c.hum * 60 + c.pres * 90;
      const dupes = (c.cam > 1 ? 1 : 0) + (c.hum > 1 ? 1 : 0) + (c.pres > 1 ? 1 : 0);
      return {
        metrics: [metric('Forecast accuracy', acc, '%', acc >= 82), metric('Cost', cost, '$', cost <= 250)],
        status: { cam: hot(c.cam > 1), hum: hot(c.hum > 1), pres: hot(c.pres > 1) },
        flow: 0.5,
        drop: clamp((100 - acc) / 120),
        note: dupes ? 'A second sensor of the same kind adds little new information: they are correlated.' : cost > 250 ? 'Over budget.' : acc < 82 ? 'Not enough independent evidence yet.' : 'Good.',
      };
    },
    success: 'Independent signals multiply your confidence; correlated ones mostly repeat each other.',
  },
  '4.3': {
    title: 'Build a training dataset',
    intro: 'You are training a dog-or-cat classifier. Real users take photos indoors and outdoors.',
    goal: 'Real-world accuracy of at least 88% for under $3,000.',
    parts: [
      part('out', 'Outdoor photos (5k)', 'disk', 0, 1, 2, '$400 per batch'),
      part('in', 'Indoor photos (5k)', 'box', 0, 0, 2, '$400 per batch'),
      part('clean', 'Cleaning and de-duplication', 'tool', 1, 0, 1, '$300. Removes broken and duplicate images'),
      part('label', 'Labeller', 'users', 2, 1, 4, '$500 each. Two or more can cross-check'),
      fixed('model', 'Model training', 'model', 3, 'Learns from what you give it'),
    ],
    evaluate: (c) => {
      const batches = c.out + c.in;
      const diversity = c.out && c.in ? 1 : 0.55;
      const labelQ = c.label >= 2 ? 0.98 : c.label === 1 ? 0.9 : 0;
      const sizeQ = Math.min(1, 0.7 + batches * 0.1);
      const acc = batches === 0 || c.label === 0 ? 0 : 100 * diversity * labelQ * sizeQ * (c.clean ? 1 : 0.94) + (diversity === 1 ? 2 : 0);
      const cost = batches * 400 + c.clean * 300 + c.label * 500;
      return {
        metrics: [metric('Real-world accuracy', Math.min(99, acc), '%', acc >= 88), metric('Cost', cost, '$', cost < 3000)],
        status: { out: hot(!c.in), label: hot(c.label < 2), model: batches === 0 || c.label === 0 ? 'down' : 'ok' },
        flow: 0.6,
        drop: clamp((100 - acc) / 100),
        note: batches === 0 ? 'No photos, no model.' : c.label === 0 ? 'Unlabelled photos teach nothing.' : !(c.out && c.in) ? 'The model only ever sees one kind of background, so it learns the background.' : c.label < 2 ? 'One labeller makes mistakes no one catches.' : 'Good.',
      };
    },
    success: 'Diverse, clean, cross-checked data: the model learns the animal, not the background.',
  },
  '4.4': {
    title: 'Grow a random forest',
    intro: 'Predict which customers will cancel. One feature, "cancellation date", is leaking the answer.',
    goal: 'Real-world accuracy of at least 85% with training under 60 seconds.',
    parts: [
      part('data', 'Training data (100k rows)', 'disk', 0, 1, 5, '6 s of training each'),
      part('leak', 'Feature: cancellation date', 'doc', 1, 1, 1, 'Only known after a customer cancels'),
      part('feat', 'Feature: usage history', 'doc', 1, 1, 1, 'Known in advance', { fixed: true }),
      part('tree', 'Decision tree', 'pod', 2, 1, 20, '3 s of training each'),
      fixed('pred', 'Predictions', 'model', 3, 'Who will cancel?'),
    ],
    evaluate: (c) => {
      const base = 62 + Math.min(18, (c.tree - 1) * 2.2) + Math.min(10, (c.data - 1) * 3);
      const val = c.leak ? 99 : base;
      const real = c.leak ? base - 20 : base;
      const time = c.data * 6 + c.tree * 3;
      return {
        metrics: [
          metric('Validation accuracy', Math.min(99, val), '%', true),
          metric('Real-world accuracy', Math.min(95, real), '%', real >= 85),
          metric('Training time', time, 's', time < 60),
        ],
        status: { leak: c.leak ? 'hot' : 'ok', tree: hot(c.tree < 5) },
        flow: 0.6,
        drop: clamp((100 - real) / 100),
        note: c.leak ? 'Validation looks perfect, but the leaky feature does not exist when you predict.' : time >= 60 ? 'Too slow to retrain. Balance trees and data.' : real < 85 ? 'A single tree is weak; a forest of them votes better.' : 'Good.',
      };
    },
    success: 'Leak removed, and a forest of trees on enough data beats any single tree.',
  },
  '4.5': {
    title: 'Design a neural network',
    intro: 'Classify photos into 10 categories. Convolution layers find visual features; dense layers decide.',
    goal: 'Reach 90% accuracy with training under 30 minutes.',
    parts: [
      fixed('img', 'Images', 'doc', 0, '60,000 training photos'),
      part('conv', 'Convolution layer', 'chip', 1, 0, 6, 'Finds edges, textures, shapes'),
      part('dense', 'Dense layer', 'pod', 2, 1, 5, 'Combines features into a decision'),
      part('gpu', 'GPU', 'gpu', 3, 0, 2, 'Trains about 4x faster each'),
      fixed('out', 'Prediction', 'model', 4, 'One of 10 categories'),
    ],
    evaluate: (c) => {
      const acc = Math.min(97, 45 + Math.min(c.conv, 4) * 11 + Math.min(c.dense, 2) * 4 - Math.max(0, c.dense - 2) * 3 - Math.max(0, c.conv - 4) * 1);
      const time = (c.conv * 12 + c.dense * 4 + 5) / (1 + c.gpu * 3);
      return {
        metrics: [metric('Accuracy', acc, '%', acc >= 90), metric('Training time', time, 'min', time < 30)],
        status: { conv: hot(c.conv < 3), dense: hot(c.dense > 2), gpu: hot(time >= 30) },
        flow: 0.7,
        drop: clamp((100 - acc) / 100),
        note: c.conv < 3 ? 'Without enough convolution layers the network cannot see shapes.' : c.dense > 2 ? 'Extra dense layers start memorising the training set.' : time >= 30 ? 'Training on CPU takes forever.' : 'Good.',
      };
    },
    success: 'Convolutions to see, a couple of dense layers to decide, a GPU to train fast.',
  },
};
