import type { Track } from './types';

export const track8: Track = {
  id: 8,
  slug: 'azure-architect',
  title: 'Azure solutions architect (AZ-305)',
  tagline: 'Design identity, data, continuity and infrastructure solutions on Azure, and justify every choice.',
  color: '#5b5fc7',
  exam: {
    code: 'AZ-305',
    name: 'Designing Microsoft Azure Infrastructure Solutions',
    url: 'https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/az-305',
    asOf: 'April 17, 2026',
  },
  modules: [
    {
      id: '8.1',
      slug: 'identity-governance-monitoring',
      title: 'Identity, governance and monitoring design',
      summary: 'Design how people and apps sign in, who may do what, how the estate is organised and governed, and where logs go.',
      skills: ['Design solutions for logging and monitoring', 'Design authentication and authorization solutions', 'Design governance'],
      levels: {
        beginner: {
          topics: 'Logging and monitoring solutions; routing logs',
          points: [
            'Azure Monitor is the hub: platform metrics are collected automatically; logs go to Log Analytics workspaces and are queried with KQL.',
            'Diagnostic settings route resource logs to a Log Analytics workspace (analysis), a storage account (cheap archive) or Event Hubs (stream to other tools such as a SIEM).',
            'Use fewer, central workspaces unless data residency, access separation or billing require more.',
            'Application Insights monitors app performance and failures; Insights (VM, container, network) give ready-made views.',
          ],
          quiz: [
            { q: 'Logs must stream to a third-party SIEM in near real time. Route them to\u2026', options: ['Event Hubs', 'A storage account', 'Azure Files', 'A resource lock'], answer: 0, why: 'Event Hubs is the streaming destination for diagnostic settings.' },
            { q: 'Keep logs for 7 years as cheaply as possible:', options: ['Archive them to a storage account', 'Keep them in Application Insights', 'Email them daily', 'Put them in Cosmos DB'], answer: 0, why: 'Storage is the low-cost long-term destination.' },
          ],
        },
        intermediate: {
          topics: 'Authentication, identity management, authorising access to Azure and on-premises resources',
          points: [
            'Use Microsoft Entra ID with MFA, passwordless and Conditional Access; give apps managed identities instead of stored credentials.',
            'Hybrid identity: Microsoft Entra Connect with password hash sync (simplest, resilient), pass-through authentication, or federation.',
            'Authorise Azure access with RBAC at the narrowest scope; use Privileged Identity Management (PIM) for just-in-time admin rights.',
            'Publish on-premises web apps securely with Microsoft Entra application proxy; store secrets, keys and certificates in Azure Key Vault.',
          ],
          quiz: [
            { q: 'An app on a VM must read from a storage account without any stored secret. Use\u2026', options: ['A managed identity with an RBAC role', 'An access key in app settings', 'A shared admin account', 'A public container'], answer: 0, why: 'Managed identities get Entra tokens automatically.' },
            { q: 'Admins should hold Owner rights only when needed, with approval. Use\u2026', options: ['Privileged Identity Management', 'Resource locks', 'Tags', 'Azure Advisor'], answer: 0, why: 'PIM gives just-in-time, time-bound, approved elevation.' },
          ],
        },
        advanced: {
          topics: 'Management group, subscription and resource group structure; tagging; compliance; identity governance',
          points: [
            'Shape management groups around policy and access needs (for example Platform, Landing zones, Sandbox), not the org chart; keep the hierarchy shallow.',
            'Use subscriptions as scale, billing and blast-radius boundaries; resource groups for things that share a lifecycle.',
            'Enforce tagging and compliance with Azure Policy initiatives; track regulatory standards in Microsoft Defender for Cloud.',
            'Identity governance: access reviews, entitlement management (access packages) and lifecycle workflows keep access correct over time.',
          ],
          quiz: [
            { q: 'Guest users from partners should lose access automatically unless reconfirmed every quarter. Use\u2026', options: ['Access reviews', 'Resource locks', 'Availability zones', 'Diagnostic settings'], answer: 0, why: 'Access reviews recertify or remove access on a schedule.' },
            { q: 'Require a cost-center tag on every resource group across 40 subscriptions. Best approach?', options: ['Azure Policy assigned at a management group', 'Ask teams by email', 'A lock on each subscription', 'Manual monthly audit'], answer: 0, why: 'One policy at the management group covers all subscriptions beneath it.' },
          ],
        },
      },
      game: {
        type: 'fix',
        title: 'The leaked connection string',
        intro: 'Security found a storage account key in a public code repository. It belonged to a web app\u2019s configuration. Investigate and choose the right redesign.',
        clues: [
          { label: 'App configuration', detail: 'StorageConnectionString=DefaultEndpointsProtocol=https;AccountKey=... (stored in app settings and committed to Git)' },
          { label: 'Identity settings', detail: 'System-assigned managed identity: Off' },
          { label: 'Storage account', detail: 'Shared key access: Enabled. No RBAC assignments for the app.' },
        ],
        causes: ['Rotate the key and keep it in app settings', 'Enable a managed identity, grant it a data role on storage, disable shared keys, and rotate the leaked key', 'Make the repository private', 'Move the storage account to another region'],
        answer: 1,
        explain: 'Remove secrets entirely: the managed identity authenticates with Entra ID and RBAC, and disabling shared key access stops keys being used at all.',
      },
    },
    {
      id: '8.2',
      slug: 'data-storage-design',
      title: 'Data storage design',
      summary: 'Choose and size relational, semi-structured and unstructured storage, protect it, and move and analyse data.',
      skills: ['Design data storage solutions for relational data', 'Design data storage solutions for semi-structured and unstructured data', 'Design data integration'],
      levels: {
        beginner: {
          topics: 'Relational data: Azure SQL Database, SQL Managed Instance, SQL Server on VMs',
          points: [
            'Azure SQL Database is fully managed PaaS for new cloud apps.',
            'Azure SQL Managed Instance offers near 100% compatibility with on-premises SQL Server (SQL Agent, cross-database queries) for easy migration.',
            'SQL Server on Azure VMs gives full OS and instance control when you need it.',
            'Azure Database for PostgreSQL and MySQL are managed open-source options.',
          ],
          quiz: [
            { q: 'A legacy app uses SQL Agent jobs and cross-database queries, and you want PaaS. Choose\u2026', options: ['Azure SQL Managed Instance', 'Azure SQL Database single database', 'Table storage', 'Cosmos DB'], answer: 0, why: 'Managed Instance supports instance-level features.' },
            { q: 'You need to install third-party software on the database server OS. Choose\u2026', options: ['SQL Server on an Azure VM', 'Azure SQL Database', 'SQL Managed Instance', 'Blob storage'], answer: 0, why: 'Only IaaS gives OS access.' },
          ],
        },
        intermediate: {
          topics: 'Service and compute tiers, scalability, data protection',
          points: [
            'Purchasing models: vCore (choose cores and memory) or DTU (bundled). Tiers: General Purpose, Business Critical (low latency, built-in replicas) and Hyperscale (up to 128 TB, fast scaling).',
            'Serverless compute auto-pauses and bills per second for intermittent workloads; elastic pools share resources across many databases.',
            'Scale reads with read scale-out replicas; scale writes with sharding or Hyperscale.',
            'Protect data with Transparent Data Encryption, Always Encrypted, dynamic data masking and auditing.',
          ],
          quiz: [
            { q: 'A SaaS vendor has 300 small databases with unpredictable, non-overlapping peaks. Most cost-effective?', options: ['An elastic pool', 'One Business Critical database each', 'SQL on VMs', 'Archive storage'], answer: 0, why: 'Elastic pools share capacity across databases.' },
            { q: 'Card numbers must stay encrypted even from database administrators. Use\u2026', options: ['Always Encrypted', 'Dynamic data masking only', 'TDE only', 'A resource lock'], answer: 0, why: 'Always Encrypted keeps keys on the client side.' },
          ],
        },
        advanced: {
          topics: 'Semi-structured and unstructured data, durability, integration and analysis',
          points: [
            'Azure Cosmos DB stores semi-structured data globally with single-digit millisecond latency and five consistency levels, from strong to eventual.',
            'Blob storage and Data Lake Storage Gen2 (hierarchical namespace) hold unstructured data; tiers and lifecycle rules balance cost and performance.',
            'Durability: redundancy (ZRS, GZRS), soft delete, versioning and immutable (WORM) storage.',
            'Integrate with Azure Data Factory pipelines; analyse with Microsoft Fabric, Azure Synapse Analytics or Azure Databricks; stream with Azure Stream Analytics.',
          ],
          quiz: [
            { q: 'Regulators require that audit files cannot be changed or deleted for 5 years. Use\u2026', options: ['Immutable blob storage with a time-based retention policy', 'Soft delete only', 'The Hot tier', 'A tag'], answer: 0, why: 'Immutability policies enforce write once, read many.' },
            { q: 'Copy data nightly from on-premises SQL Server into a data lake, transforming it on the way. Use\u2026', options: ['Azure Data Factory', 'Azure DNS', 'Event Grid only', 'Azure Advisor'], answer: 0, why: 'Data Factory orchestrates extract, transform and load.' },
          ],
        },
      },
      game: {
        type: 'quickfire',
        title: 'Right store for the data',
        intro: 'Match each requirement to the Azure data service.',
        pairs: [
          { term: 'Azure SQL Database', meaning: 'Managed relational database for new apps' },
          { term: 'SQL Managed Instance', meaning: 'Lift-and-shift SQL Server with instance features' },
          { term: 'Cosmos DB', meaning: 'Global semi-structured data with tunable consistency' },
          { term: 'Data Lake Storage Gen2', meaning: 'Hierarchical storage for big data analytics' },
          { term: 'Data Factory', meaning: 'Pipelines that move and transform data' },
          { term: 'Hyperscale tier', meaning: 'Relational database up to 128 TB' },
        ],
      },
    },
    {
      id: '8.3',
      slug: 'business-continuity',
      title: 'Business continuity design',
      summary: 'Design backup, disaster recovery and high availability that meet recovery targets for compute, databases and files.',
      skills: ['Design solutions for backup and disaster recovery', 'Design for high availability'],
      levels: {
        beginner: {
          topics: 'Recovery objectives: RTO and RPO',
          points: [
            'RTO (recovery time objective) is how long the business can be down; RPO (recovery point objective) is how much data it can lose, measured in time.',
            'Backups protect against deletion, corruption and ransomware; replication protects against outages.',
            'Azure Backup stores backups in Recovery Services or Backup vaults.',
            'Azure Site Recovery replicates VMs to another region and fails them over.',
          ],
          quiz: [
            { q: '"We can lose at most 15 minutes of orders" describes the\u2026', options: ['RPO', 'RTO', 'SLA', 'TCO'], answer: 0, why: 'RPO measures acceptable data loss.' },
            { q: 'Fail VMs over to another region during a disaster with\u2026', options: ['Azure Site Recovery', 'Azure Advisor', 'Resource locks', 'Tags'], answer: 0, why: 'Site Recovery orchestrates replication and failover.' },
          ],
        },
        intermediate: {
          topics: 'Backup and recovery for compute, databases and unstructured data',
          points: [
            'VMs: Azure Backup for point-in-time restores; Site Recovery for regional failover with minutes of RPO.',
            'Azure SQL: automatic backups with point-in-time restore, long-term retention, geo-restore, and active geo-replication or failover groups for low RPO and RTO.',
            'Blob data: soft delete, versioning, point-in-time restore, object replication and geo-redundant storage.',
            'Match the solution to the objective: tighter RTO and RPO cost more.',
          ],
          quiz: [
            { q: 'An Azure SQL database needs automatic regional failover with one connection string. Use\u2026', options: ['An auto-failover group', 'Long-term retention', 'Geo-restore', 'An elastic pool'], answer: 0, why: 'Failover groups give a listener endpoint that follows the primary.' },
            { q: 'Recover a blob that someone overwrote yesterday. Enable\u2026', options: ['Blob versioning', 'The Archive tier', 'A ReadOnly lock', 'ZRS only'], answer: 0, why: 'Versioning keeps previous versions of each blob.' },
          ],
        },
        advanced: {
          topics: 'High availability for compute, relational and semi-structured or unstructured data',
          points: [
            'Compute: spread VMs across availability zones (99.99% SLA for zonal VMs) with scale sets and a zone-redundant load balancer; use zone-redundant App Service and AKS.',
            'Relational: zone-redundant Azure SQL, the Business Critical tier\u2019s built-in replicas, and failover groups across regions.',
            'Cosmos DB: multiple regions and multi-region writes for very high availability.',
            'Storage: ZRS within a region, GZRS or RA-GZRS across regions.',
          ],
          quiz: [
            { q: 'Highest availability for a global app on Cosmos DB:', options: ['Multiple regions with multi-region writes', 'One region with LRS', 'A single VM', 'Archive tier'], answer: 0, why: 'Multi-region writes keep writes available through a regional outage.' },
            { q: 'Two VMs in different availability zones behind a load balancer protect against\u2026', options: ['A datacenter failure in the region', 'A whole-region outage', 'Accidental deletion', 'Ransomware'], answer: 0, why: 'Zones protect within a region; backups and other regions cover the rest.' },
          ],
        },
      },
      game: {
        type: 'simulate',
        title: 'Meet the recovery targets',
        intro: 'An order system needs RPO of 5 minutes and RTO of 1 hour in a regional disaster. Choose the protection.',
        goal: 'RPO at most 5 minutes, RTO at most 60 minutes, under $2,500 a month.',
        params: [
          { key: 'backup', label: 'Backup frequency (hours between backups)', min: 1, max: 24, step: 1, start: 24, unit: 'h' },
          { key: 'asr', label: 'Site Recovery replication for VMs (0 off, 1 on)', min: 0, max: 1, step: 1, start: 0 },
          { key: 'geo', label: 'SQL failover group to paired region (0 off, 1 on)', min: 0, max: 1, step: 1, start: 0 },
        ],
        run: (p) => {
          const rpo = p.geo ? 0.1 : p.backup * 60;
          const rto = p.asr && p.geo ? 30 : p.asr ? 240 : 600;
          const cost = 300 + Math.round(24 / p.backup) * 20 + p.asr * 900 + p.geo * 1100;
          return [
            { label: 'Data loss (RPO)', value: rpo, unit: 'min', good: rpo <= 5 },
            { label: 'Downtime (RTO)', value: rto, unit: 'min', good: rto <= 60 },
            { label: 'Monthly cost', value: cost, unit: '$', good: cost < 2500 },
          ];
        },
        success: 'Replication, not backups, meets tight RPO and RTO. Daily backups still guard against corruption.',
      },
    },
    {
      id: '8.4',
      slug: 'compute-design',
      title: 'Compute solution design',
      summary: 'Pick the right compute for each workload: virtual machines, containers, serverless or batch.',
      skills: ['Design compute solutions'],
      levels: {
        beginner: {
          topics: 'Specifying compute from workload requirements',
          points: [
            'Start from requirements: control needed, scaling pattern, start-up time, run duration, team skills and cost.',
            'More control means more management: VMs \u2192 containers \u2192 App Service \u2192 Functions.',
            'Choose the most managed option that still meets the requirements.',
            'Consider licensing, OS needs and network integration early.',
          ],
          quiz: [
            { q: 'Which option needs the least server management?', options: ['Azure Functions', 'Azure VMs', 'AKS', 'VM Scale Sets'], answer: 0, why: 'Functions are fully serverless.' },
            { q: 'A vendor app needs a specific Windows registry setting and a kernel driver. Choose\u2026', options: ['Azure VMs', 'Azure Functions', 'App Service', 'Logic Apps'], answer: 0, why: 'Only VMs give that level of OS control.' },
          ],
        },
        intermediate: {
          topics: 'VM-based and container-based solutions',
          points: [
            'VMs: pick size families (general, compute, memory, GPU), use scale sets for elasticity and zones for availability, Azure Dedicated Host for isolation.',
            'Azure Container Instances: single containers fast, no orchestration.',
            'Azure Container Apps: serverless containers with scale to zero, events (KEDA) and Dapr; AKS: full Kubernetes control.',
            'Use Azure Container Registry for images.',
          ],
          quiz: [
            { q: 'Microservices that should scale to zero and need no Kubernetes expertise. Choose\u2026', options: ['Azure Container Apps', 'AKS', 'Azure VMs', 'Azure Batch'], answer: 0, why: 'Container Apps is serverless Kubernetes-based hosting.' },
            { q: 'A platform team needs custom Kubernetes operators and full cluster control. Choose\u2026', options: ['AKS', 'Container Instances', 'Functions', 'App Service'], answer: 0, why: 'AKS exposes the Kubernetes API fully.' },
          ],
        },
        advanced: {
          topics: 'Serverless and batch processing',
          points: [
            'Azure Functions: event-driven code, Consumption or Flex Consumption plans (scale to zero), Premium for no cold starts and VNet access; Durable Functions for workflows.',
            'Azure Logic Apps: low-code workflows with hundreds of connectors.',
            'Azure Batch runs large-scale parallel and HPC jobs on pools of VMs, including low-priority or spot nodes.',
            'Use spot VMs and scale to zero for interruptible, bursty work.',
          ],
          quiz: [
            { q: 'Render 10,000 video frames in parallel overnight at low cost. Choose\u2026', options: ['Azure Batch with spot nodes', 'One large VM', 'Logic Apps', 'Azure SQL'], answer: 0, why: 'Batch schedules parallel jobs across pools.' },
            { q: 'A Function must never have cold starts and needs VNet integration. Choose the\u2026', options: ['Premium plan', 'Consumption plan', 'Free tier', 'Archive tier'], answer: 0, why: 'Premium keeps pre-warmed instances.' },
          ],
        },
      },
      game: {
        type: 'quickfire',
        title: 'Match the compute',
        intro: 'Match each workload to the best Azure compute service.',
        pairs: [
          { term: 'Azure Batch', meaning: 'Thousands of parallel HPC tasks' },
          { term: 'Container Apps', meaning: 'Serverless microservices that scale to zero' },
          { term: 'AKS', meaning: 'Full Kubernetes control for a platform team' },
          { term: 'Functions', meaning: 'Code triggered by events, billed per run' },
          { term: 'Virtual machines', meaning: 'Full OS control for a vendor app' },
          { term: 'Logic Apps', meaning: 'Low-code workflows with connectors' },
        ],
      },
    },
    {
      id: '8.5',
      slug: 'application-architecture',
      title: 'Application architecture design',
      summary: 'Messaging, events, APIs, caching, configuration and automated deployment for cloud applications.',
      skills: ['Design an application architecture'],
      levels: {
        beginner: {
          topics: 'Messaging architecture',
          points: [
            'Messages carry commands that must be processed; events announce that something happened.',
            'Azure Queue Storage: simple, cheap, large queues.',
            'Azure Service Bus: enterprise messaging with queues, topics and subscriptions, sessions (ordering), transactions and dead-lettering.',
            'Queues decouple producers from consumers and absorb load spikes.',
          ],
          quiz: [
            { q: 'Orders must be processed in order per customer, with dead-lettering. Use\u2026', options: ['Service Bus with sessions', 'Queue Storage', 'Event Grid', 'Azure DNS'], answer: 0, why: 'Service Bus sessions give FIFO per session key.' },
            { q: 'One message must reach several independent subscribers. Use a Service Bus\u2026', options: ['Topic', 'Queue', 'Dead-letter queue', 'Lock'], answer: 0, why: 'Topics fan out to subscriptions.' },
          ],
        },
        intermediate: {
          topics: 'Event-driven architecture and API integration',
          points: [
            'Azure Event Grid routes discrete events (a blob was created, a resource changed) to handlers with push delivery.',
            'Azure Event Hubs ingests millions of streaming events per second (telemetry, logs) for analytics.',
            'Azure API Management publishes, secures, throttles and versions APIs behind one gateway.',
            'Pick by need: commands \u2192 Service Bus; discrete events \u2192 Event Grid; streams \u2192 Event Hubs.',
          ],
          quiz: [
            { q: 'Ingest telemetry from 2 million IoT devices for real-time analytics. Use\u2026', options: ['Event Hubs', 'Event Grid', 'Queue Storage', 'App Configuration'], answer: 0, why: 'Event Hubs is built for high-throughput streams.' },
            { q: 'Expose internal APIs to partners with keys, rate limits and versioning. Use\u2026', options: ['API Management', 'Azure Front Door only', 'Service Bus', 'Azure Files'], answer: 0, why: 'API Management is the API gateway.' },
          ],
        },
        advanced: {
          topics: 'Caching, configuration management, automated deployment',
          points: [
            'Azure Managed Redis (the successor to Azure Cache for Redis) caches hot data and sessions in memory; use cache-aside with sensible expiry.',
            'Azure App Configuration centralises settings and feature flags; Key Vault holds the secrets they reference.',
            'Automate deployments with Bicep or ARM templates through GitHub Actions or Azure Pipelines.',
            'Use deployment slots, blue-green or canary releases to deploy without downtime.',
          ],
          quiz: [
            { q: 'Turn a feature on for 10% of users without redeploying. Use\u2026', options: ['App Configuration feature flags', 'A resource lock', 'Azure Batch', 'Archive tier'], answer: 0, why: 'Feature flags change behaviour at run time.' },
            { q: 'Product pages are read 1,000 times more than they change and the database is overloaded. Add\u2026', options: ['A Redis cache with cache-aside', 'More Event Grid topics', 'An extra subscription', 'A tag'], answer: 0, why: 'A cache serves repeated reads from memory.' },
          ],
        },
      },
      game: {
        type: 'build',
        title: 'Wire an event-driven order flow',
        intro: 'Order the components so a new order flows through an event-driven design. Two pieces do not belong.',
        steps: ['Client calls the API through API Management', 'Order API writes the order to Azure SQL', 'Order API sends an "OrderPlaced" message to a Service Bus topic', 'Billing and shipping subscriptions each receive it', 'Functions process each subscription', 'Event Grid notifies when the invoice PDF lands in Blob storage'],
        distractors: ['Billing polls the database every second', 'Shipping reads the client\u2019s browser cookies'],
        success: 'Decoupled: each service reacts to messages and events instead of calling the others directly.',
      },
    },
    {
      id: '8.6',
      slug: 'migration-network-design',
      title: 'Migration and network design',
      summary: 'Plan migrations with the Cloud Adoption Framework, and design connectivity, performance, security and load balancing.',
      skills: ['Design migrations', 'Design network solutions'],
      levels: {
        beginner: {
          topics: 'Cloud Adoption Framework; evaluating workloads for migration',
          points: [
            'The Microsoft Cloud Adoption Framework guides adoption through Strategy, Plan, Ready, Adopt, Govern, Secure and Manage.',
            'Azure Migrate discovers on-premises servers, maps dependencies, assesses readiness and estimates cost.',
            'Migration approaches: rehost (lift and shift to IaaS), refactor or replatform (move to PaaS), rearchitect, rebuild, replace (with SaaS).',
            'Migrate in waves, starting with low-risk workloads.',
          ],
          quiz: [
            { q: 'Discover 500 servers and their dependencies before migrating. Use\u2026', options: ['Azure Migrate', 'Azure Advisor', 'Azure Policy', 'Event Grid'], answer: 0, why: 'Azure Migrate does discovery, dependency mapping and assessment.' },
            { q: 'Moving a VM as-is to an Azure VM is\u2026', options: ['Rehost', 'Refactor', 'Rebuild', 'Replace'], answer: 0, why: 'Rehosting is lift and shift.' },
          ],
        },
        intermediate: {
          topics: 'Migrating workloads, databases and unstructured data; connectivity to the internet and on-premises',
          points: [
            'Databases: Azure Database Migration Service, with online (minimal downtime) or offline modes.',
            'Files and blobs: AzCopy, Azure Storage Mover, Azure File Sync, or Data Box for very large data.',
            'Internet: public IPs, NAT gateway for outbound, Azure Front Door or Application Gateway for inbound web traffic.',
            'On-premises: site-to-site VPN, ExpressRoute (private, predictable), or Azure Virtual WAN for many branches.',
          ],
          quiz: [
            { q: 'Migrate a busy SQL Server database to Azure SQL Managed Instance with minimal downtime. Use\u2026', options: ['Database Migration Service in online mode', 'Data Box', 'Export to CSV by hand', 'Azure Advisor'], answer: 0, why: 'Online mode keeps syncing until cutover.' },
            { q: 'VMs in a private subnet need outbound internet with a fixed public IP. Use\u2026', options: ['NAT gateway', 'ExpressRoute', 'Private endpoint', 'Azure DNS'], answer: 0, why: 'NAT gateway provides scalable outbound SNAT.' },
          ],
        },
        advanced: {
          topics: 'Network performance, network security, load balancing and routing',
          points: [
            'Performance: accelerated networking, proximity placement groups, ExpressRoute, and Front Door or CDN to bring content closer to users.',
            'Security: NSGs and application security groups, Azure Firewall, Web Application Firewall, DDoS Protection, and Private Link to keep PaaS traffic private.',
            'Load balancing: Azure Load Balancer (layer 4, regional), Application Gateway (layer 7, regional, WAF), Front Door (layer 7, global), Traffic Manager (DNS-based, global).',
            'Hub-and-spoke topologies centralise shared services such as firewalls and gateways.',
          ],
          quiz: [
            { q: 'A global web app needs layer 7 routing to the nearest healthy region, TLS offload and WAF. Choose\u2026', options: ['Azure Front Door', 'Azure Load Balancer', 'Traffic Manager only', 'NAT gateway'], answer: 0, why: 'Front Door is the global layer 7 entry point with WAF.' },
            { q: 'Reach Azure SQL Database only over a private IP from your VNet. Use\u2026', options: ['A private endpoint (Private Link)', 'A public IP', 'Traffic Manager', 'Azure Arc'], answer: 0, why: 'Private Link maps the service into your VNet.' },
          ],
        },
      },
      game: {
        type: 'quickfire',
        title: 'Load balancer showdown',
        intro: 'Match each Azure networking service to its job.',
        pairs: [
          { term: 'Load Balancer', meaning: 'Layer 4, regional TCP and UDP balancing' },
          { term: 'Application Gateway', meaning: 'Layer 7, regional, with WAF' },
          { term: 'Front Door', meaning: 'Layer 7, global entry point with WAF' },
          { term: 'Traffic Manager', meaning: 'DNS-based global routing' },
          { term: 'NAT gateway', meaning: 'Outbound internet for private subnets' },
          { term: 'Private Link', meaning: 'PaaS services on a private IP' },
        ],
      },
    },
  ],
};
