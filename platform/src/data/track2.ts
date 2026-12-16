import type { Track } from './types';

export const track2: Track = {
  id: 2,
  slug: 'cloud-platforms',
  title: 'Cloud and platforms',
  tagline: 'How modern applications are packaged, deployed and scaled.',
  color: '#7a4fd6',
  modules: [
    {
      id: '2.1',
      slug: 'cloud-fundamentals',
      title: 'Cloud fundamentals',
      summary: 'Rent computers, storage and databases by the minute. Learn the building blocks every cloud shares and how to avoid surprise bills.',
      levels: {
        beginner: {
          topics: 'Regions, compute, storage, pricing',
          points: [
            'A cloud region is a group of data centres in one area; pick one close to your users.',
            'Compute (VMs), object storage (files) and managed databases are the three building blocks you meet first.',
            'You pay for what you use, so idle resources still cost money until you delete them.',
          ],
          quiz: [
            { q: 'Why choose a region close to your users?', options: ['It is always cheaper', 'Lower latency', 'It has more storage', 'It avoids passwords'], answer: 1, why: 'Shorter distance means faster responses.' },
            { q: 'Which is object storage?', options: ['Amazon S3', 'A CPU', 'A VPN', 'A DNS record'], answer: 0, why: 'S3 (and GCS, Azure Blob) store files as objects in buckets.' },
          ],
        },
        intermediate: {
          topics: 'VPCs, IAM, managed databases, serverless',
          points: [
            'A VPC is your private network in the cloud, split into public and private subnets.',
            'IAM decides who (people or services) can do what; give the least privilege needed.',
            'Serverless functions run your code on demand with no servers to manage, billed per request.',
          ],
          quiz: [
            { q: 'Where should a production database usually live?', options: ['Public subnet with an open port', 'Private subnet', 'On a laptop', 'In object storage'], answer: 1, why: 'Private subnets keep the database unreachable from the internet.' },
            { q: 'Least privilege means…', options: ['Give everyone admin', 'Grant only the permissions a role needs', 'Use one shared password', 'Disable logging'], answer: 1, why: 'Smaller permissions limit the damage of a leaked credential.' },
          ],
        },
        advanced: {
          topics: 'Multi-region design, cost optimisation, multi-cloud',
          points: [
            'Multi-region designs survive a regional outage but add data replication and consistency problems.',
            'Reserved and spot capacity can cut compute costs by 40 to 90 percent for the right workloads.',
            'Data transfer between regions and out to the internet is often the hidden cost.',
          ],
          quiz: [
            { q: 'Spot instances are best for…', options: ['A single critical database', 'Batch jobs that can be interrupted', 'DNS servers', 'Payment processing'], answer: 1, why: 'Spot capacity can be reclaimed at short notice.' },
            { q: 'A common surprise on cloud bills is…', options: ['Egress data transfer', 'Free tier', 'IAM users', 'Tags'], answer: 0, why: 'Moving data out of a region or cloud is billed per GB.' },
          ],
        },
      },
      game: {
        type: 'simulate',
        title: 'Launch on a budget',
        intro: 'Your web app launches tomorrow with 2,000 visitors per hour. Choose the setup.',
        goal: 'Keep response time under 300 ms and the monthly bill under $400.',
        params: [
          { key: 'vms', label: 'Web servers', min: 1, max: 10, step: 1, start: 1 },
          { key: 'size', label: 'Server size (vCPUs)', min: 1, max: 8, step: 1, start: 1 },
          { key: 'cdn', label: 'CDN for images (0 off, 1 on)', min: 0, max: 1, step: 1, start: 0 },
        ],
        run: (p) => {
          const capacity = p.vms * p.size * 400 * (p.cdn ? 1.8 : 1);
          const load = 2000;
          const latency = Math.round(80 + 220 * Math.pow(load / capacity, 1.6));
          const cost = Math.round(p.vms * p.size * 30 + (p.cdn ? 45 : 0));
          return [
            { label: 'Response time', value: Math.min(latency, 9999), unit: 'ms', good: latency < 300 },
            { label: 'Monthly bill', value: cost, unit: '$', good: cost < 400 },
          ];
        },
        success: 'Launched on budget. Offloading images to a CDN is often cheaper than adding servers.',
      },
    },
    {
      id: '2.2',
      slug: 'containers',
      title: 'Containers',
      summary: 'Package an app with everything it needs so it runs the same everywhere. Containers are how almost all modern software ships.',
      levels: {
        beginner: {
          topics: 'What a container is, running Docker',
          points: [
            'A container bundles your app, its libraries and settings into one portable unit.',
            'An image is the recipe; a container is a running copy of it.',
            'docker run nginx downloads the nginx image and starts it in seconds.',
          ],
          quiz: [
            { q: 'Image vs container:', options: ['They are the same', 'An image is the template; a container is a running instance', 'A container is the template', 'Images only run on Windows'], answer: 1, why: 'You can start many containers from one image.' },
            { q: 'What problem do containers mainly solve?', options: ['"It works on my machine" differences', 'Slow internet', 'Writing code', 'Screen resolution'], answer: 0, why: 'The same image runs the same on a laptop and in production.' },
          ],
        },
        intermediate: {
          topics: 'Dockerfiles, images, registries, Compose',
          points: [
            'A Dockerfile lists build steps; each step creates a cached layer.',
            'Put rarely changing steps (installing dependencies) before frequently changing ones (copying code) to keep builds fast.',
            'Registries store images; Docker Compose runs several containers together for local development.',
          ],
          quiz: [
            { q: 'Why COPY package.json and install before copying the rest of the code?', options: ['It is required by Docker', 'So the dependency layer stays cached when only code changes', 'It makes images bigger', 'It encrypts the code'], answer: 1, why: 'Layer caching skips the slow install when dependencies have not changed.' },
            { q: 'Docker Compose is mainly for…', options: ['Running multi-container apps locally', 'Building kernels', 'Managing DNS', 'Training models'], answer: 0, why: 'One YAML file starts the app, database and cache together.' },
          ],
        },
        advanced: {
          topics: 'Image security, runtimes, build optimisation',
          points: [
            'Multi-stage builds compile in one image and copy only the result into a tiny runtime image.',
            'Run as a non-root user, scan images for CVEs and pin base images by digest.',
            'Under Docker sit containerd and runc, which use namespaces and cgroups.',
          ],
          quiz: [
            { q: 'A multi-stage build helps by…', options: ['Leaving compilers out of the final image', 'Adding more layers', 'Running two apps at once', 'Skipping tests'], answer: 0, why: 'Smaller images start faster and have less to attack.' },
            { q: 'Pinning a base image by digest ensures…', options: ['The exact same bytes every build', 'Automatic updates', 'Smaller images', 'Faster networking'], answer: 0, why: 'Tags can move; digests cannot.' },
          ],
        },
      },
      game: {
        type: 'build',
        title: 'Pack the image',
        intro: 'Order the Dockerfile lines for a Node.js app so builds stay fast and the image is correct. Two lines do not belong.',
        steps: ['FROM node:20-slim', 'WORKDIR /app', 'COPY package*.json ./', 'RUN npm ci --omit=dev', 'COPY . .', 'USER node', 'CMD ["node", "server.js"]'],
        distractors: ['RUN rm -rf /', 'COPY ~/.ssh /root/.ssh'],
        success: 'Clean image: dependencies cached in their own layer, code copied last, running as a non-root user.',
      },
    },
    {
      id: '2.3',
      slug: 'kubernetes',
      title: 'Kubernetes',
      summary: 'Run containers across many machines, keep them healthy and scale them automatically. Kubernetes is the standard platform for this.',
      levels: {
        beginner: {
          topics: 'Pods, deployments, services',
          points: [
            'A pod is the smallest unit: one or more containers that run together.',
            'A deployment keeps the desired number of pod replicas running and replaces any that die.',
            'A service gives pods a stable name and spreads traffic across them.',
          ],
          quiz: [
            { q: 'If a pod managed by a deployment crashes, Kubernetes…', options: ['Does nothing', 'Starts a replacement to match the desired replicas', 'Deletes the deployment', 'Emails the admin'], answer: 1, why: 'Controllers constantly move actual state towards desired state.' },
            { q: 'What gives a set of pods one stable address?', options: ['A service', 'A node', 'A volume', 'A secret'], answer: 0, why: 'Pod IPs change; the service name stays the same.' },
          ],
        },
        intermediate: {
          topics: 'Config, storage, ingress, Helm, autoscaling',
          points: [
            'ConfigMaps and Secrets keep settings out of images.',
            'Requests and limits tell the scheduler how much CPU and memory a pod needs and may use.',
            'The Horizontal Pod Autoscaler adds replicas when CPU or custom metrics rise; Helm packages all the YAML.',
          ],
          quiz: [
            { q: 'A pod that uses more memory than its limit will…', options: ['Be OOMKilled', 'Get more memory automatically', 'Move to another cloud', 'Slow down only'], answer: 0, why: 'Memory is not compressible, so the kernel kills the container.' },
            { q: 'Ingress is used to…', options: ['Route outside HTTP traffic to services', 'Store data', 'Schedule pods', 'Build images'], answer: 0, why: 'Ingress maps hostnames and paths to services.' },
          ],
        },
        advanced: {
          topics: 'Operators, scheduling, multi-cluster, networking (CNI)',
          points: [
            'Operators encode human run-books as controllers with custom resources.',
            'Affinity, taints and tolerations control which nodes a pod may land on.',
            'CNI plugins (Cilium, Calico) implement pod networking and network policies.',
          ],
          quiz: [
            { q: 'To keep general pods off GPU nodes you would use…', options: ['A taint on the GPU nodes', 'A bigger service', 'A ConfigMap', 'An ingress rule'], answer: 0, why: 'Only pods that tolerate the taint can be scheduled there.' },
            { q: 'An operator is…', options: ['A person on call', 'A controller that manages an app using custom resources', 'A type of node', 'A CNI plugin'], answer: 1, why: 'Operators automate tasks such as database failover and upgrades.' },
          ],
        },
      },
      game: {
        type: 'fix',
        title: 'Rescue the crashing cluster',
        intro: 'The checkout service is down. Pods keep restarting and customers cannot pay. Investigate, then choose the root cause.',
        clues: [
          { label: 'kubectl get pods', detail: 'checkout-7d9f  0/1  CrashLoopBackOff  12 restarts' },
          { label: 'kubectl describe pod', detail: 'Last State: Terminated  Reason: OOMKilled  Exit Code: 137' },
          { label: 'Deployment YAML', detail: 'resources.limits.memory: 128Mi' },
          { label: 'Recent change', detail: 'v2.4 added an in-memory product cache (about 300 MB).' },
        ],
        causes: ['The node is out of disk space', 'The image tag does not exist', 'The new cache needs more memory than the 128Mi limit', 'The service selector is wrong'],
        answer: 2,
        explain: 'Exit code 137 and OOMKilled mean the container passed its memory limit. Raise the limit (and request) above the cache size, or shrink the cache.',
      },
    },
    {
      id: '2.4',
      slug: 'infrastructure-as-code',
      title: 'Infrastructure as code',
      summary: 'Describe servers, networks and databases in files, review them like code and create them with one command.',
      levels: {
        beginner: {
          topics: 'Why IaC, first Terraform file',
          points: [
            'Clicking in a console is hard to repeat and review; code is repeatable and reviewable.',
            'Terraform files declare the resources you want; Terraform works out how to create them.',
            'The loop: terraform init, plan (preview), apply (make it so).',
          ],
          quiz: [
            { q: 'What does terraform plan do?', options: ['Creates resources', 'Shows what would change without changing it', 'Deletes everything', 'Installs Terraform'], answer: 1, why: 'Always read the plan before apply.' },
            { q: 'A key benefit of IaC is…', options: ['Changes can be reviewed in pull requests', 'No cloud account needed', 'Servers become free', 'No need for networking'], answer: 0, why: 'Infrastructure changes get the same review as code.' },
          ],
        },
        intermediate: {
          topics: 'Modules, state, environments',
          points: [
            'State maps your code to real resources; store it remotely with locking.',
            'Modules package reusable pieces such as "a VPC" or "a database".',
            'Separate state per environment (dev, staging, prod) to limit blast radius.',
          ],
          quiz: [
            { q: 'Why lock remote state?', options: ['To stop two people applying at once', 'To encrypt the code', 'To make plans faster', 'To hide resources'], answer: 0, why: 'Concurrent applies can corrupt state.' },
            { q: 'A plan says "-/+ destroy and then create replacement" for a database. You should…', options: ['Apply quickly', 'Stop and check which attribute forces replacement', 'Delete state', 'Ignore it'], answer: 1, why: 'Replacing a database can mean losing its data.' },
          ],
        },
        advanced: {
          topics: 'Policy as code, drift, large-scale IaC',
          points: [
            'Policy as code (OPA, Sentinel) blocks plans that break rules, such as public buckets.',
            'Drift is when reality no longer matches code; detect it with scheduled plans.',
            'Large estates split into many small states with clear ownership.',
          ],
          quiz: [
            { q: 'Drift happens when…', options: ['Someone changes resources outside of Terraform', 'Terraform is upgraded', 'You add a comment', 'State is locked'], answer: 0, why: 'Manual console changes make code and reality disagree.' },
            { q: 'Policy as code is used to…', options: ['Automatically reject non-compliant changes', 'Write application code', 'Speed up apply', 'Replace state'], answer: 0, why: 'Rules run on every plan before anything changes.' },
          ],
        },
      },
      game: {
        type: 'fix',
        title: 'Spot the destroy',
        intro: 'You renamed a database resource in Terraform to tidy up the code. The plan output looks scary. Investigate before you apply.',
        clues: [
          { label: 'Your change', detail: 'resource "aws_db_instance" "main" renamed to "primary"' },
          { label: 'terraform plan', detail: '- aws_db_instance.main will be destroyed / + aws_db_instance.primary will be created' },
          { label: 'Plan summary', detail: 'Plan: 1 to add, 0 to change, 1 to destroy.' },
        ],
        causes: ['Terraform thinks the renamed resource is a new database and will delete the old one; add a moved block', 'AWS is having an outage', 'The plan is just a preview, so applying is safe', 'The database is too large for Terraform'],
        answer: 0,
        explain: 'Terraform tracks resources by address. A rename looks like delete + create. A moved { from = aws_db_instance.main  to = aws_db_instance.primary } block keeps the real database.',
      },
    },
    {
      id: '2.5',
      slug: 'ci-cd-gitops',
      title: 'CI/CD and GitOps',
      summary: 'Test and ship every change automatically and safely, with Git as the source of truth.',
      levels: {
        beginner: {
          topics: 'What a pipeline is',
          points: [
            'Continuous integration (CI) builds and tests every change automatically.',
            'Continuous delivery (CD) deploys tested changes with little or no manual work.',
            'A pipeline is the series of stages a change passes through: build, test, deploy.',
          ],
          quiz: [
            { q: 'CI mainly…', options: ['Builds and tests every change', 'Writes code for you', 'Monitors servers', 'Buys cloud capacity'], answer: 0, why: 'Catching problems on every commit keeps main healthy.' },
            { q: 'Which stage should run before deploy?', options: ['Tests', 'Celebrate', 'Delete logs', 'Nothing'], answer: 0, why: 'Never deploy untested changes.' },
          ],
        },
        intermediate: {
          topics: 'Build, test and deploy pipelines, Argo CD',
          points: [
            'Pipelines are defined in YAML (GitHub Actions, GitLab CI) next to the code.',
            'GitOps tools like Argo CD watch a Git repo and make the cluster match it.',
            'Promote the same image from staging to production; never rebuild between them.',
          ],
          quiz: [
            { q: 'In GitOps, to deploy you…', options: ['Merge a change to the config repo', 'SSH into servers', 'Email ops', 'Edit pods by hand'], answer: 0, why: 'The controller syncs the cluster to what Git says.' },
            { q: 'Why deploy the same image to staging and prod?', options: ['What you tested is exactly what ships', 'It is cheaper to store', 'Prod needs no tests', 'Images expire'], answer: 0, why: 'Rebuilding can pull in different dependencies.' },
          ],
        },
        advanced: {
          topics: 'Progressive delivery, canary and blue-green',
          points: [
            'Canary releases send a small share of traffic to the new version and watch metrics.',
            'Blue-green keeps two environments and switches traffic in one step, with instant rollback.',
            'Automated analysis (error rate, latency) can promote or roll back without a human.',
          ],
          quiz: [
            { q: 'A canary showing a higher error rate should…', options: ['Be promoted to 100%', 'Be rolled back automatically', 'Be ignored', 'Restart the CI server'], answer: 1, why: 'The whole point is to limit damage to a small slice.' },
            { q: 'Blue-green deployment’s main benefit is…', options: ['Instant switch and rollback', 'No need for tests', 'Lower cost', 'Fewer servers'], answer: 0, why: 'The old environment stays ready until you are sure.' },
          ],
        },
      },
      game: {
        type: 'build',
        title: 'Ship it safely',
        intro: 'Wire up a delivery pipeline for a change to the checkout service. Two stages do not belong.',
        steps: ['Developer opens a pull request', 'CI builds the image and runs tests', 'Reviewer approves and merges', 'Image is pushed to the registry', 'Deploy to staging and run smoke tests', 'Canary to 5% of production traffic', 'Promote to 100%'],
        distractors: ['Deploy straight to production on every commit', 'Disable tests to go faster'],
        success: 'Shipped safely: every step catches a different kind of problem before customers do.',
      },
    },
  ],
};
