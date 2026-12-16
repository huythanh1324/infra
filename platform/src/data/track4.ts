import type { Track } from './types';

export const track4: Track = {
  id: 4,
  slug: 'ai-foundations',
  title: 'AI and ML foundations',
  tagline: 'The ideas behind every AI system, from data to neural networks.',
  color: '#1a9e75',
  modules: [
    {
      id: '4.1',
      slug: 'what-ai-is',
      title: 'What AI is',
      summary: 'Cut through the hype: what artificial intelligence, machine learning and deep learning actually mean, and where their limits are.',
      levels: {
        beginner: {
          topics: 'AI vs ML vs deep learning, everyday examples',
          points: [
            'AI is the broad goal of machines doing tasks that need intelligence.',
            'Machine learning is AI that learns patterns from data instead of following hand-written rules.',
            'Deep learning is machine learning with large neural networks; it powers chatbots, image and speech tools.',
          ],
          quiz: [
            { q: 'Which is the narrowest term?', options: ['AI', 'Machine learning', 'Deep learning', 'Computing'], answer: 2, why: 'Deep learning is a kind of machine learning, which is a kind of AI.' },
            { q: 'A spam filter that learns from emails you mark is…', options: ['Machine learning', 'A database', 'A firewall', 'Not AI at all'], answer: 0, why: 'It improves from labelled examples.' },
          ],
        },
        intermediate: {
          topics: 'Supervised, unsupervised, reinforcement learning',
          points: [
            'Supervised learning learns from labelled examples (photo → "cat").',
            'Unsupervised learning finds structure without labels (grouping customers).',
            'Reinforcement learning learns by trial, error and reward (game-playing agents).',
          ],
          quiz: [
            { q: 'Grouping customers by behaviour with no labels is…', options: ['Supervised', 'Unsupervised', 'Reinforcement', 'Rule-based'], answer: 1, why: 'Clustering finds groups without known answers.' },
            { q: 'An agent learning chess by playing and winning is…', options: ['Reinforcement learning', 'Unsupervised', 'Regression', 'Search engine'], answer: 0, why: 'It learns from rewards for good outcomes.' },
          ],
        },
        advanced: {
          topics: 'History, limits, AI safety and ethics',
          points: [
            'Progress came in waves: symbolic AI, statistical ML, then deep learning with big data and GPUs.',
            'Models can be confidently wrong (hallucination) and inherit bias from their data.',
            'AI safety studies how to keep powerful systems reliable, honest and aligned with human intent.',
          ],
          quiz: [
            { q: 'A model trained mostly on one group’s data may…', options: ['Perform worse for other groups', 'Become faster', 'Need no testing', 'Refuse to run'], answer: 0, why: 'Bias in data becomes bias in predictions.' },
            { q: 'Deep learning took off in the 2010s mainly because of…', options: ['GPUs and large datasets', 'New keyboards', 'Faster DNS', 'Spreadsheets'], answer: 0, why: 'The ideas were older; compute and data made them work.' },
          ],
        },
      },
      game: {
        type: 'quickfire',
        title: 'Is this AI?',
        intro: 'Match each idea to its meaning. Quick answers earn streak bonuses.',
        pairs: [
          { term: 'Machine learning', meaning: 'Learning patterns from data instead of fixed rules' },
          { term: 'Supervised learning', meaning: 'Learning from labelled examples' },
          { term: 'Unsupervised learning', meaning: 'Finding structure without labels' },
          { term: 'Reinforcement learning', meaning: 'Learning from rewards by trial and error' },
          { term: 'Hallucination', meaning: 'A model confidently making things up' },
          { term: 'Bias', meaning: 'Systematic unfairness learned from data' },
        ],
      },
    },
    {
      id: '4.2',
      slug: 'math-for-ml',
      title: 'Math for ML',
      summary: 'Just enough math to understand how models learn: vectors, gradients and probability, taught with pictures first.',
      levels: {
        beginner: {
          topics: 'Averages, graphs, probability intuition',
          points: [
            'A model is a function: numbers in, a prediction out.',
            'Learning means adjusting the function so its predictions get closer to the right answers.',
            'Probability expresses how confident a model is, from 0 (never) to 1 (certain).',
          ],
          quiz: [
            { q: 'A model saying "0.9 probability of rain" means…', options: ['It is fairly confident it will rain', 'It will rain 0.9 mm', 'It is broken', 'It never rains'], answer: 0, why: 'Probabilities express confidence between 0 and 1.' },
            { q: 'Training a model means…', options: ['Adjusting it to reduce prediction errors', 'Buying more data', 'Printing it', 'Renaming it'], answer: 0, why: 'Learning is error reduction.' },
          ],
        },
        intermediate: {
          topics: 'Linear algebra, gradients, statistics',
          points: [
            'Data is stored as vectors and matrices; neural networks are mostly matrix multiplications.',
            'The gradient points uphill on the loss; gradient descent steps the other way.',
            'The learning rate sets the step size: too small is slow, too large overshoots.',
          ],
          quiz: [
            { q: 'Gradient descent moves parameters…', options: ['Opposite to the gradient of the loss', 'In a random direction', 'Along the gradient to increase loss', 'Not at all'], answer: 0, why: 'Going downhill reduces the loss.' },
            { q: 'A learning rate that is too high causes…', options: ['Loss jumping around or exploding', 'Very slow training only', 'Perfect results', 'Smaller models'], answer: 0, why: 'Big steps overshoot the minimum.' },
          ],
        },
        advanced: {
          topics: 'Optimisation theory, information theory',
          points: [
            'Optimisers such as Adam adapt the step size per parameter using gradient history.',
            'Cross-entropy loss comes from information theory: it measures surprise at the true answer.',
            'Loss landscapes of deep networks have many saddle points; noise in SGD helps escape them.',
          ],
          quiz: [
            { q: 'Adam differs from plain SGD by…', options: ['Adapting per-parameter learning rates', 'Using no gradients', 'Only working on images', 'Removing the loss'], answer: 0, why: 'It keeps running averages of gradients and their squares.' },
            { q: 'Cross-entropy is low when…', options: ['The model gives high probability to the correct answer', 'The model is large', 'The data is small', 'The learning rate is zero'], answer: 0, why: 'Less surprise at the truth means lower loss.' },
          ],
        },
      },
      game: {
        type: 'simulate',
        title: 'Roll down the loss curve',
        intro: 'You are training a model. Pick a learning rate and number of steps, then watch where the loss lands.',
        goal: 'Get the final loss below 0.10 in at most 200 steps without diverging.',
        params: [
          { key: 'lr', label: 'Learning rate', min: 0.001, max: 1.2, step: 0.001, start: 0.005 },
          { key: 'steps', label: 'Training steps', min: 10, max: 500, step: 10, start: 50 },
        ],
        run: (p) => {
          // gradient descent on f(x) = x^2 starting at x = 3, with curvature 2
          let x = 3;
          for (let i = 0; i < p.steps; i++) {
            x = x - p.lr * 2 * x;
            if (Math.abs(x) > 1e6) break;
          }
          const loss = Math.min(x * x, 999999);
          return [
            { label: 'Final loss', value: Math.round(loss * 1000) / 1000, good: loss < 0.1 },
            { label: 'Steps used', value: p.steps, good: p.steps <= 200 },
          ];
        },
        success: 'Converged. Too small a learning rate crawls; above 1.0 here it overshoots and diverges.',
      },
    },
    {
      id: '4.3',
      slug: 'data',
      title: 'Data',
      summary: 'Models are only as good as their data. Learn to collect, split, clean and question it.',
      levels: {
        beginner: {
          topics: 'Datasets, labels, train vs test',
          points: [
            'A dataset is a collection of examples; labels are the right answers you want predicted.',
            'Split data into training data (to learn from) and test data (to check on unseen examples).',
            'Testing on training data gives a falsely good score.',
          ],
          quiz: [
            { q: 'Why keep a separate test set?', options: ['To measure performance on unseen data', 'To make training faster', 'To store backups', 'It is not needed'], answer: 0, why: 'Real users bring examples the model has never seen.' },
            { q: 'In "photo → dog", "dog" is the…', options: ['Label', 'Feature', 'Optimiser', 'GPU'], answer: 0, why: 'The label is the answer to predict.' },
          ],
        },
        intermediate: {
          topics: 'Cleaning, feature engineering, bias',
          points: [
            'Real data has duplicates, missing values and wrong labels; cleaning is most of the work.',
            'Data leakage is when information about the answer sneaks into the inputs.',
            'Check that every important group is represented, or the model will be biased.',
          ],
          quiz: [
            { q: 'A model predicting loan default uses "account closed for default" as an input. This is…', options: ['Data leakage', 'Good feature engineering', 'Regularisation', 'Augmentation'], answer: 0, why: 'The input contains the answer, so test scores are fake.' },
            { q: 'Duplicate rows across train and test sets make scores…', options: ['Look better than reality', 'Look worse', 'Unchanged', 'Impossible to compute'], answer: 0, why: 'The model has already seen those test examples.' },
          ],
        },
        advanced: {
          topics: 'Data pipelines at scale, synthetic data',
          points: [
            'Production pipelines version data and record lineage, so any model can be reproduced.',
            'Synthetic data from simulators or models can fill gaps but can also amplify errors.',
            'Data quality checks in the pipeline catch schema changes and drift before training.',
          ],
          quiz: [
            { q: 'Data versioning lets you…', options: ['Reproduce exactly what a model was trained on', 'Compress images', 'Skip testing', 'Avoid labels'], answer: 0, why: 'Reproducibility needs the exact data snapshot.' },
            { q: 'A risk of training only on model-generated data is…', options: ['Errors and blind spots compound', 'Too much diversity', 'Faster GPUs', 'Smaller files'], answer: 0, why: 'Models can collapse towards their own mistakes.' },
          ],
        },
      },
      game: {
        type: 'fix',
        title: 'Find the poisoned data',
        intro: 'Your cat vs dog classifier scored 99% in testing but gets half of real user photos wrong. Investigate the data.',
        clues: [
          { label: 'Training photos', detail: 'All dog photos were taken outdoors on grass; all cat photos indoors.' },
          { label: 'User photos', detail: 'Many dogs indoors on sofas are predicted "cat".' },
          { label: 'Saliency map', detail: 'The model mostly looks at the background, not the animal.' },
        ],
        causes: ['The GPU is faulty', 'The model learned the background (grass vs indoors), not the animal', 'The learning rate is too high', 'There are too many dog photos'],
        answer: 1,
        explain: 'A spurious correlation in the data: background predicted the label. Collect dogs indoors and cats outdoors so only the animal is informative.',
      },
    },
    {
      id: '4.4',
      slug: 'classic-ml',
      title: 'Classic machine learning',
      summary: 'Regression, classification and decision trees still solve most business problems. Learn to train, evaluate and tune them.',
      levels: {
        beginner: {
          topics: 'Regression, classification, decision trees',
          points: [
            'Regression predicts a number (house price); classification predicts a category (spam or not).',
            'A decision tree asks yes/no questions about the inputs until it reaches an answer.',
            'Start simple: a basic model is a baseline every fancier model must beat.',
          ],
          quiz: [
            { q: 'Predicting tomorrow’s temperature is…', options: ['Regression', 'Classification', 'Clustering', 'Sorting'], answer: 0, why: 'The output is a number.' },
            { q: 'Predicting "fraud" or "not fraud" is…', options: ['Classification', 'Regression', 'Compression', 'Routing'], answer: 0, why: 'The output is a category.' },
          ],
        },
        intermediate: {
          topics: 'Evaluation metrics, overfitting, scikit-learn',
          points: [
            'Overfitting: great on training data, poor on new data. The model memorised instead of generalising.',
            'Accuracy misleads on rare events; use precision, recall and F1.',
            'Cross-validation gives a more reliable estimate than one train/test split.',
          ],
          quiz: [
            { q: 'Fraud is 1% of transactions. A model that always says "not fraud" has…', options: ['99% accuracy and is useless', '1% accuracy', 'Perfect recall', 'High precision'], answer: 0, why: 'Accuracy hides that it catches no fraud at all.' },
            { q: 'Training score 99%, test score 70% suggests…', options: ['Overfitting', 'Underfitting', 'Perfect model', 'Data is too small to matter'], answer: 0, why: 'A large gap means the model does not generalise.' },
          ],
        },
        advanced: {
          topics: 'Ensembles, hyperparameter search, interpretability',
          points: [
            'Ensembles (random forests, gradient boosting) combine many weak models into a strong one.',
            'Hyperparameter search (grid, random, Bayesian) tunes settings the model cannot learn itself.',
            'SHAP values and feature importance explain which inputs drove a prediction.',
          ],
          quiz: [
            { q: 'Gradient boosting builds trees…', options: ['One after another, each fixing the last’s errors', 'All at once, independently', 'Without data', 'Only for images'], answer: 0, why: 'Sequential correction is what makes it boosting.' },
            { q: 'SHAP values help you…', options: ['Explain individual predictions', 'Train faster', 'Store data', 'Deploy models'], answer: 0, why: 'They attribute a prediction to each input feature.' },
          ],
        },
      },
      game: {
        type: 'simulate',
        title: 'Tune without overfitting',
        intro: 'You are training a decision tree. Deeper trees fit training data better, but do they generalise?',
        goal: 'Get test accuracy above 85% with a train/test gap under 8 points.',
        params: [
          { key: 'depth', label: 'Max tree depth', min: 1, max: 20, step: 1, start: 18 },
          { key: 'data', label: 'Training examples (thousands)', min: 1, max: 50, step: 1, start: 2 },
        ],
        run: (p) => {
          const train = Math.min(99.5, 60 + p.depth * 3.2);
          const capacityPenalty = Math.max(0, p.depth - 4 - Math.log2(p.data) * 1.5) * 2.2;
          const underfit = Math.max(0, 6 - p.depth) * 4;
          const test = Math.max(50, Math.min(train, 90 - capacityPenalty - underfit + Math.log2(p.data)));
          const gap = train - test;
          return [
            { label: 'Train accuracy', value: Math.round(train * 10) / 10, unit: '%', good: true },
            { label: 'Test accuracy', value: Math.round(test * 10) / 10, unit: '%', good: test > 85 },
            { label: 'Gap', value: Math.round(gap * 10) / 10, unit: 'pts', good: gap < 8 },
          ];
        },
        success: 'Well tuned. More data lets you use a deeper tree before it starts memorising.',
      },
    },
    {
      id: '4.5',
      slug: 'deep-learning',
      title: 'Deep learning',
      summary: 'Neural networks that learn their own features, from recognising digits to the transformers behind modern AI.',
      levels: {
        beginner: {
          topics: 'What a neuron and a network are',
          points: [
            'An artificial neuron multiplies inputs by weights, adds them up and passes the result through an activation.',
            'Stacking layers of neurons lets a network learn increasingly abstract features.',
            'Training adjusts millions of weights using examples and gradients.',
          ],
          quiz: [
            { q: 'What does training change in a neural network?', options: ['The weights', 'The number of GPUs', 'The input data', 'The programming language'], answer: 0, why: 'Weights are the learned parameters.' },
            { q: 'Deeper layers in an image network tend to detect…', options: ['More abstract features like faces', 'Only single pixels', 'File names', 'Nothing'], answer: 0, why: 'Early layers find edges; later layers combine them into objects.' },
          ],
        },
        intermediate: {
          topics: 'CNNs, training loops, PyTorch',
          points: [
            'The training loop: forward pass, compute loss, backward pass (backpropagation), optimiser step.',
            'CNNs use small sliding filters, which suits images.',
            'PyTorch builds the network as Python code and computes gradients automatically.',
          ],
          quiz: [
            { q: 'Backpropagation computes…', options: ['Gradients of the loss for every weight', 'The final prediction', 'The dataset size', 'GPU temperature'], answer: 0, why: 'It applies the chain rule backwards through the layers.' },
            { q: 'In PyTorch, optimizer.zero_grad() is needed because…', options: ['Gradients accumulate by default', 'It speeds up the GPU', 'It saves the model', 'It loads data'], answer: 0, why: 'Without it, gradients from previous steps add up.' },
          ],
        },
        advanced: {
          topics: 'Transformers, attention, training at scale',
          points: [
            'Attention lets each token weigh every other token when building its representation.',
            'Transformers stack attention and feed-forward layers and train in parallel across a sequence.',
            'Scale needs mixed precision, gradient checkpointing and distributed training.',
          ],
          quiz: [
            { q: 'Self-attention cost grows with sequence length…', options: ['Quadratically', 'Not at all', 'Logarithmically', 'Linearly always'], answer: 0, why: 'Every token attends to every other token.' },
            { q: 'Transformers replaced RNNs largely because they…', options: ['Train in parallel across the sequence', 'Use less data', 'Need no GPUs', 'Have no parameters'], answer: 0, why: 'Parallelism made huge training runs practical.' },
          ],
        },
      },
      game: {
        type: 'build',
        title: 'Train a digit recogniser',
        intro: 'Put one step of the training loop in order. Two pieces do not belong.',
        steps: ['Load a batch of digit images and labels', 'Forward pass: network predicts digits', 'Compute the loss against the labels', 'Backward pass: compute gradients', 'Optimiser updates the weights', 'Repeat with the next batch'],
        distractors: ['Delete the labels to save memory', 'Shuffle the weights randomly each step'],
        success: 'That is the loop behind every neural network, from digit recognisers to large language models.',
      },
    },
  ],
};
