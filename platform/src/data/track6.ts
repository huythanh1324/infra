import type { Track } from './types';

export const track6: Track = {
  id: 6,
  slug: 'ai-infrastructure',
  title: 'AI infrastructure and MLOps',
  tagline: 'Where the two halves meet: running AI reliably and cheaply in production.',
  color: '#3d8f9e',
  modules: [
    {
      id: '6.1',
      slug: 'gpus-accelerators',
      title: 'GPUs and accelerators',
      summary: 'Why AI runs on GPUs, how their memory limits shape everything, and how clusters are wired together.',
      levels: {
        beginner: {
          topics: 'Why AI needs GPUs',
          points: [
            'Neural networks are mostly huge multiplications of numbers, done in parallel.',
            'A CPU has a few powerful cores; a GPU has thousands of simpler cores built for parallel maths.',
            'GPU memory (VRAM) limits how big a model you can load.',
          ],
          quiz: [
            { q: 'GPUs are good for AI because they…', options: ['Do many calculations in parallel', 'Have bigger hard drives', 'Run Windows faster', 'Need no power'], answer: 0, why: 'Matrix maths parallelises extremely well.' },
            { q: 'What usually limits the largest model a GPU can run?', options: ['Its memory (VRAM)', 'Its colour', 'Screen resolution', 'Keyboard speed'], answer: 0, why: 'All weights (and more) must fit in GPU memory.' },
          ],
        },
        intermediate: {
          topics: 'CUDA basics, GPU memory, picking hardware',
          points: [
            'A model in 16-bit precision needs about 2 bytes per parameter just for weights: 7B parameters ≈ 14 GB.',
            'Training needs several times more memory than inference (gradients, optimiser state, activations).',
            'CUDA is NVIDIA’s platform for GPU programming; frameworks like PyTorch use it under the hood.',
          ],
          quiz: [
            { q: 'Roughly how much memory do the weights of a 13B model need in 16-bit?', options: ['About 26 GB', 'About 1 GB', 'About 130 GB', 'About 13 MB'], answer: 0, why: '13 billion × 2 bytes ≈ 26 GB.' },
            { q: 'Training a model needs… memory than running it.', options: ['Much more', 'Less', 'Exactly the same', 'No'], answer: 0, why: 'Gradients and optimiser state multiply the footprint.' },
          ],
        },
        advanced: {
          topics: 'Interconnects (NVLink, InfiniBand), GPU clusters',
          points: [
            'NVLink connects GPUs inside a server at very high bandwidth; InfiniBand or RoCE connects servers.',
            'Collective operations (all-reduce) sync gradients across GPUs and are bound by interconnect speed.',
            'Cluster schedulers (Slurm, Kubernetes with GPU operators) share expensive GPUs fairly.',
          ],
          quiz: [
            { q: 'All-reduce in data-parallel training is used to…', options: ['Average gradients across GPUs', 'Load images', 'Compress the model', 'Log metrics'], answer: 0, why: 'Every replica must apply the same update.' },
            { q: 'Slow interconnects mostly hurt…', options: ['Multi-GPU training throughput', 'Single-GPU inference only', 'Disk usage', 'Code readability'], answer: 0, why: 'GPUs wait for each other to exchange data.' },
          ],
        },
      },
      game: {
        type: 'simulate',
        title: 'Size the GPU server',
        intro: 'You need to serve a 70B-parameter model to your users. Choose precision and GPUs.',
        goal: 'Fit the model in GPU memory with 20% headroom, for under $20 per hour.',
        params: [
          { key: 'bits', label: 'Precision (bits per weight)', min: 4, max: 16, step: 4, start: 16 },
          { key: 'gpus', label: 'Number of GPUs', min: 1, max: 8, step: 1, start: 1 },
          { key: 'mem', label: 'Memory per GPU', min: 24, max: 80, step: 8, start: 24, unit: 'GB' },
        ],
        run: (p) => {
          const needed = 70 * (p.bits / 8) * 1.2; // weights + KV cache headroom
          const have = p.gpus * p.mem;
          const cost = p.gpus * (p.mem >= 72 ? 3.5 : p.mem >= 40 ? 1.8 : 0.9);
          return [
            { label: 'Memory needed', value: Math.round(needed), unit: 'GB', good: true },
            { label: 'Memory available', value: have, unit: 'GB', good: have >= needed },
            { label: 'Cost', value: Math.round(cost * 10) / 10, unit: '$/h', good: cost < 20 },
          ];
        },
        success: 'It fits. Lower precision (quantisation) can halve or quarter the GPUs you need.',
      },
    },
    {
      id: '6.2',
      slug: 'training-at-scale',
      title: 'Model training at scale',
      summary: 'Train models that do not fit on one GPU, keep jobs running for weeks and spend compute wisely.',
      levels: {
        beginner: {
          topics: 'What training a model costs',
          points: [
            'Training large models takes thousands of GPUs for weeks, costing millions.',
            'Most teams start from a pre-trained model and adapt it instead of training from scratch.',
            'Checkpoints save progress so a crash does not lose weeks of work.',
          ],
          quiz: [
            { q: 'Why save checkpoints during training?', options: ['To resume after a failure', 'To make the model smaller', 'To speed up the GPU', 'For decoration'], answer: 0, why: 'Long jobs will hit hardware failures.' },
            { q: 'Most companies…', options: ['Adapt pre-trained models', 'Train frontier models from scratch', 'Avoid GPUs', 'Never use data'], answer: 0, why: 'Starting from a pre-trained model saves huge cost.' },
          ],
        },
        intermediate: {
          topics: 'Distributed training, checkpoints, Kubeflow or Ray',
          points: [
            'Data parallelism copies the model to every GPU and splits the batches.',
            'Frameworks like Ray, Kubeflow and PyTorch DDP handle launching and syncing workers.',
            'Track experiments (MLflow, Weights & Biases) to compare runs.',
          ],
          quiz: [
            { q: 'In data parallelism, each GPU holds…', options: ['A full copy of the model and a slice of the data', 'One layer', 'Only the optimiser', 'Nothing'], answer: 0, why: 'Gradients are averaged after each step.' },
            { q: 'Experiment tracking helps you…', options: ['Compare runs and reproduce the best one', 'Train faster automatically', 'Avoid GPUs', 'Write prompts'], answer: 0, why: 'Hyperparameters, metrics and artifacts are recorded.' },
          ],
        },
        advanced: {
          topics: 'Data, tensor and pipeline parallelism',
          points: [
            'Tensor parallelism splits individual layers across GPUs; it needs very fast links (NVLink).',
            'Pipeline parallelism places groups of layers on different GPUs and streams micro-batches.',
            'FSDP and ZeRO shard parameters, gradients and optimiser state to save memory.',
          ],
          quiz: [
            { q: 'Which parallelism needs the fastest interconnect?', options: ['Tensor parallelism', 'Data parallelism', 'None', 'Pipeline only'], answer: 0, why: 'It communicates within every layer’s computation.' },
            { q: 'ZeRO/FSDP mainly saves…', options: ['GPU memory', 'Disk space', 'Network ports', 'Labels'], answer: 0, why: 'Each GPU holds only a shard of the training state.' },
          ],
        },
      },
      game: {
        type: 'simulate',
        title: 'Split the giant model',
        intro: 'You must train a 30B model on a cluster of 80 GB GPUs within two weeks.',
        goal: 'Fit in memory and finish within 14 days.',
        params: [
          { key: 'gpus', label: 'GPUs', min: 8, max: 512, step: 8, start: 8 },
          { key: 'shard', label: 'Shard training state with FSDP (0 off, 1 on)', min: 0, max: 1, step: 1, start: 0 },
          { key: 'tp', label: 'Tensor parallel degree', min: 1, max: 8, step: 1, start: 1 },
        ],
        run: (p) => {
          const stateGB = 30 * 16; // ~16 bytes/param for weights, grads and Adam state
          const perGpu = p.shard ? stateGB / p.gpus + 20 : stateGB / p.tp + 20;
          const efficiency = 0.92 - p.tp * 0.02;
          const days = Math.round((5600 / (p.gpus * efficiency)) * 10) / 10;
          return [
            { label: 'Memory per GPU', value: Math.round(perGpu), unit: 'GB', good: perGpu <= 80 },
            { label: 'Training time', value: days, unit: 'days', good: days <= 14 },
          ];
        },
        success: 'Trained on time. Sharding fits the model; enough GPUs make the deadline.',
      },
    },
    {
      id: '6.3',
      slug: 'model-serving',
      title: 'Model serving',
      summary: 'Serve models to real users fast and cheaply, from a simple API to optimised inference engines.',
      levels: {
        beginner: {
          topics: 'Calling a model over an API',
          points: [
            'Most apps call a model through an HTTP API: send a prompt, get a response.',
            'Latency (how long a response takes) and throughput (how many per second) are the key numbers.',
            'Streaming sends tokens as they are generated so users see progress immediately.',
          ],
          quiz: [
            { q: 'Streaming responses improve…', options: ['How fast the answer feels to the user', 'Model accuracy', 'Training time', 'GPU memory'], answer: 0, why: 'Users see the first words in milliseconds.' },
            { q: 'Throughput means…', options: ['Requests handled per second', 'Time for one request', 'Model size', 'Number of layers'], answer: 0, why: 'Latency is per request; throughput is volume.' },
          ],
        },
        intermediate: {
          topics: 'vLLM, batching, autoscaling on Kubernetes',
          points: [
            'Continuous batching (vLLM, TGI) packs many requests onto one GPU, raising throughput a lot.',
            'Autoscale on queue length or GPU utilisation, not CPU.',
            'Cold starts are slow because model weights take time to load into GPU memory.',
          ],
          quiz: [
            { q: 'A good autoscaling signal for LLM servers is…', options: ['Request queue length', 'CPU usage only', 'Disk space', 'Time of day only'], answer: 0, why: 'GPU servers can be overloaded at low CPU.' },
            { q: 'Continuous batching mainly increases…', options: ['Throughput per GPU', 'Model size', 'Training speed', 'Accuracy'], answer: 0, why: 'More requests share each forward pass.' },
          ],
        },
        advanced: {
          topics: 'Quantisation, KV cache, speculative decoding',
          points: [
            'Quantisation stores weights in 8 or 4 bits to cut memory and speed up inference.',
            'The KV cache stores attention keys and values so earlier tokens are not recomputed.',
            'Speculative decoding lets a small model draft tokens that the large model verifies in one pass.',
          ],
          quiz: [
            { q: 'The KV cache grows with…', options: ['Sequence length and batch size', 'Disk speed', 'Number of engineers', 'Temperature'], answer: 0, why: 'Every token in every active sequence stores keys and values.' },
            { q: 'Speculative decoding speeds up generation by…', options: ['Drafting with a small model and verifying with the big one', 'Skipping tokens', 'Lowering quality on purpose', 'Using more temperature'], answer: 0, why: 'Several tokens can be accepted per large-model pass.' },
          ],
        },
      },
      game: {
        type: 'simulate',
        title: 'Survive the traffic spike',
        intro: 'Your chatbot is on the front page of a news site. Traffic jumps to 300 requests per second.',
        goal: 'Keep p95 time-to-first-token under 1 second and spend under $60 per hour.',
        params: [
          { key: 'replicas', label: 'GPU replicas', min: 1, max: 30, step: 1, start: 2 },
          { key: 'batching', label: 'Continuous batching (0 off, 1 on)', min: 0, max: 1, step: 1, start: 0 },
          { key: 'quant', label: '8-bit quantisation (0 off, 1 on)', min: 0, max: 1, step: 1, start: 0 },
        ],
        run: (p) => {
          const perReplica = 8 * (p.batching ? 4 : 1) * (p.quant ? 1.6 : 1);
          const capacity = p.replicas * perReplica;
          const load = 300;
          const ratio = load / capacity;
          const ttft = ratio >= 1 ? 9.9 : Math.round((0.25 + 0.6 * ratio / (1 - ratio * 0.5)) * 100) / 100;
          const cost = p.replicas * 2.5;
          return [
            { label: 'p95 time to first token', value: ttft, unit: 's', good: ttft < 1 },
            { label: 'Cost', value: cost, unit: '$/h', good: cost < 60 },
          ];
        },
        success: 'Spike survived. Batching and quantisation multiply what each GPU can serve.',
      },
    },
    {
      id: '6.4',
      slug: 'mlops-llmops',
      title: 'MLOps and LLMOps',
      summary: 'The practices and tools that take models from notebook to production and keep them good there.',
      levels: {
        beginner: {
          topics: 'The ML lifecycle',
          points: [
            'Lifecycle: collect data, train, evaluate, deploy, monitor, then retrain.',
            'A model that is never monitored slowly gets worse as the world changes.',
            'MLOps applies DevOps ideas (automation, versioning, testing) to machine learning.',
          ],
          quiz: [
            { q: 'Which step comes after deploying a model?', options: ['Monitoring', 'Nothing', 'Deleting data', 'Writing the first prompt'], answer: 0, why: 'Production behaviour must be watched.' },
            { q: 'MLOps is…', options: ['DevOps practices applied to machine learning', 'A GPU brand', 'A model type', 'A programming language'], answer: 0, why: 'Automation and versioning for data and models.' },
          ],
        },
        intermediate: {
          topics: 'Experiment tracking, model registry, CI for models',
          points: [
            'A model registry stores versioned models with their metrics and approval status.',
            'CI for models runs evaluation on every change and blocks regressions.',
            'Version code, data and model together so any prediction can be traced back.',
          ],
          quiz: [
            { q: 'A model registry is for…', options: ['Storing and promoting versioned models', 'Registering users', 'Buying GPUs', 'DNS'], answer: 0, why: 'It is the source of truth for what is in production.' },
            { q: 'CI for models should fail when…', options: ['Eval scores drop below the current model', 'A comment changes', 'It is Friday', 'Never'], answer: 0, why: 'Block regressions before they ship.' },
          ],
        },
        advanced: {
          topics: 'Monitoring drift, evaluation pipelines, A/B testing',
          points: [
            'Data drift: inputs change. Concept drift: the relationship between inputs and answers changes.',
            'LLM apps need online evals: sampled conversations scored by graders and humans.',
            'A/B tests compare models on real business metrics, not just offline scores.',
          ],
          quiz: [
            { q: 'Users start asking about a product launched after training. This is…', options: ['Data drift', 'Overfitting', 'A GPU fault', 'Tokenisation'], answer: 0, why: 'Production inputs no longer look like the training data.' },
            { q: 'An A/B test decides between models using…', options: ['Real user outcomes', 'Model size', 'Training cost only', 'Gut feeling'], answer: 0, why: 'Offline metrics do not always predict business impact.' },
          ],
        },
      },
      game: {
        type: 'fix',
        title: 'The model got worse overnight',
        intro: 'The support chatbot’s thumbs-up rate fell from 82% to 61% overnight. Nobody admits to changing anything.',
        clues: [
          { label: 'Model registry', detail: 'Production alias moved to "support-v7" at 23:40 by an automated pipeline.' },
          { label: 'v7 evaluation', detail: 'Eval job status: skipped (eval dataset path not found).' },
          { label: 'Pipeline config', detail: 'auto_promote: true; require_eval_pass: false' },
        ],
        causes: ['Users became harder to please', 'An untested model was auto-promoted because the eval step was skipped', 'The GPU overheated', 'The database ran out of space'],
        answer: 1,
        explain: 'The pipeline promoted v7 without a passing eval. Roll back to v6, fix the eval path and require a passing eval before any promotion.',
      },
    },
    {
      id: '6.5',
      slug: 'ai-cost-safety-governance',
      title: 'AI cost, safety and governance',
      summary: 'Run AI products responsibly: control spending, protect users and data, and meet the rules.',
      levels: {
        beginner: {
          topics: 'Why AI bills grow',
          points: [
            'Every request costs money in tokens; long prompts and chatty answers add up fast.',
            'One popular feature can multiply the bill overnight.',
            'Set budgets and alerts before launch, not after the invoice.',
          ],
          quiz: [
            { q: 'A simple way to lower LLM costs is…', options: ['Shorter prompts and answers', 'More temperature', 'Larger models everywhere', 'Disabling logs'], answer: 0, why: 'You pay per token in and out.' },
            { q: 'Budget alerts should be set…', options: ['Before launch', 'After a big bill', 'Never', 'Only for interns'], answer: 0, why: 'Prevention is cheaper than surprise.' },
          ],
        },
        intermediate: {
          topics: 'Cost tracking, rate limits, caching',
          points: [
            'Tag spending by feature and customer to see where money goes.',
            'Rate limits per user stop abuse and runaway loops.',
            'Prompt caching and response caching avoid paying twice for the same work; route easy tasks to small models.',
          ],
          quiz: [
            { q: 'Routing simple questions to a smaller model…', options: ['Cuts cost with little quality loss', 'Always breaks quality', 'Costs more', 'Is not possible'], answer: 0, why: 'Not every task needs the largest model.' },
            { q: 'Per-user rate limits protect against…', options: ['Abuse and runaway costs', 'Typos', 'Slow GPUs', 'Bad fonts'], answer: 0, why: 'One script can otherwise burn the budget.' },
          ],
        },
        advanced: {
          topics: 'Guardrails, privacy, compliance and audit',
          points: [
            'Guardrails screen inputs and outputs for harmful content, data leaks and injection.',
            'Minimise personal data sent to models; know where data is stored and for how long.',
            'Regulations such as the EU AI Act require risk assessment, documentation and audit trails for some systems.',
          ],
          quiz: [
            { q: 'Data minimisation means…', options: ['Sending only the personal data the task needs', 'Using small fonts', 'Deleting the model', 'Compressing images'], answer: 0, why: 'Less data shared means less to leak.' },
            { q: 'An audit trail for an AI system records…', options: ['Which model, inputs and decisions were made and when', 'Only the price', 'Only errors', 'Nothing'], answer: 0, why: 'Regulators and incident reviews need the history.' },
          ],
        },
      },
      game: {
        type: 'simulate',
        title: 'Run the AI product without going broke',
        intro: 'Your AI writing assistant has 50,000 daily users. Finance wants the bill down; product wants quality kept.',
        goal: 'Keep the daily bill under $1,500 and quality at or above 90%.',
        params: [
          { key: 'small', label: 'Share of requests routed to a small model', min: 0, max: 100, step: 10, start: 0, unit: '%' },
          { key: 'cache', label: 'Prompt caching (0 off, 1 on)', min: 0, max: 1, step: 1, start: 0 },
          { key: 'maxTokens', label: 'Max answer length', min: 100, max: 2000, step: 100, start: 2000, unit: 'tokens' },
        ],
        run: (p) => {
          const share = p.small / 100;
          const perReq = (share * 0.004 + (1 - share) * 0.03) * (p.maxTokens / 1000) * (p.cache ? 0.65 : 1);
          const bill = Math.round(50000 * 2 * perReq);
          const quality = Math.round(97 - Math.max(0, share - 0.6) * 40 - share * 4 - (p.maxTokens < 400 ? 12 : 0));
          return [
            { label: 'Daily bill', value: bill, unit: '$', good: bill < 1500 },
            { label: 'Quality score', value: quality, unit: '%', good: quality >= 90 },
          ];
        },
        success: 'Profitable and good. Routing, caching and sensible limits cut cost without users noticing.',
      },
    },
  ],
};
