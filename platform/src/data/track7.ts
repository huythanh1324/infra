import type { Track } from './types';

export const track7: Track = {
  id: 7,
  slug: 'azure-fundamentals',
  title: 'Azure fundamentals (AZ-900)',
  tagline: 'Cloud concepts and the core of Microsoft Azure: architecture, services, security, cost and governance.',
  color: '#0f6cbd',
  exam: {
    code: 'AZ-900',
    name: 'Microsoft Azure Fundamentals',
    url: 'https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/az-900',
    asOf: 'July 20, 2026',
  },
  modules: [
    {
      id: '7.1',
      slug: 'cloud-concepts',
      title: 'Cloud concepts',
      summary: 'What cloud computing is, who is responsible for what, the cloud models and service types, and why organisations move to the cloud.',
      skills: ['Describe cloud computing', 'Describe the benefits of using cloud services', 'Describe cloud service types'],
      levels: {
        beginner: {
          topics: 'Cloud computing, the consumption-based model, public, private and hybrid cloud',
          points: [
            'Cloud computing is renting compute, storage, networking and software over the internet instead of owning the hardware.',
            'The consumption-based model means you pay only for what you use, with no up-front hardware cost (operational expense, OpEx, instead of capital expense, CapEx).',
            'Public cloud is shared infrastructure run by a provider; private cloud is used by one organisation; hybrid cloud connects the two.',
            'Serverless means the provider runs the servers for you; you supply code or configuration and pay per execution.',
          ],
          quiz: [
            { q: 'A company wants to keep some sensitive systems on premises but burst into Azure at peak times. Which model fits?', options: ['Hybrid cloud', 'Public cloud only', 'Private cloud only', 'Multi-tenant SaaS'], answer: 0, why: 'Hybrid cloud connects on-premises (private) resources with the public cloud.' },
            { q: 'Moving to the cloud usually shifts spending from\u2026', options: ['CapEx to OpEx', 'OpEx to CapEx', 'Software to hardware', 'Salaries to licences'], answer: 0, why: 'You stop buying hardware up front and pay for usage as an operating cost.' },
          ],
        },
        intermediate: {
          topics: 'Shared responsibility model, IaaS, PaaS and SaaS, pricing models',
          points: [
            'In the shared responsibility model the provider always owns physical security; you always own your data, accounts and identities.',
            'IaaS (virtual machines) gives you the most control and responsibility; PaaS (App Service, Azure SQL Database) hands the OS and runtime to Azure; SaaS (Microsoft 365) hands nearly everything to the provider.',
            'Use IaaS for lift-and-shift migrations, PaaS for building apps without managing servers, SaaS for ready-made software.',
            'Pricing options include pay-as-you-go, reservations (1 or 3 years, big discounts) and spot capacity for interruptible work.',
          ],
          quiz: [
            { q: 'Who patches the operating system of an Azure virtual machine?', options: ['The customer', 'Microsoft', 'Nobody, it is automatic', 'The hardware vendor'], answer: 0, why: 'A VM is IaaS: the OS is the customer\u2019s responsibility.' },
            { q: 'Which is an example of PaaS?', options: ['Azure App Service', 'Azure Virtual Machines', 'Microsoft 365', 'A physical server'], answer: 0, why: 'App Service runs your code while Azure manages the OS and runtime.' },
          ],
        },
        advanced: {
          topics: 'High availability, scalability, reliability, predictability, security, governance and manageability',
          points: [
            'High availability keeps services running through failures, measured by SLAs such as 99.9% or 99.99%.',
            'Scalability means adding resources to meet demand: vertical (bigger machines) or horizontal (more machines); elasticity does this automatically.',
            'Reliability is recovering from failure; predictability is consistent performance and cost; both come from the cloud\u2019s global, redundant design.',
            'Security, governance (policies, compliance standards) and manageability (templates, monitoring, automation) are built into the platform.',
          ],
          quiz: [
            { q: 'Adding more VMs behind a load balancer is\u2026', options: ['Horizontal scaling', 'Vertical scaling', 'Reserved capacity', 'Hybrid cloud'], answer: 0, why: 'Scaling out adds instances; scaling up makes one instance bigger.' },
            { q: 'Two services each have a 99.9% SLA and both must work. The combined SLA is about\u2026', options: ['99.8%', '99.9%', '99.99%', '100%'], answer: 0, why: 'Composite SLA = 0.999 \u00d7 0.999 \u2248 0.998.' },
          ],
        },
      },
      game: {
        type: 'quickfire',
        title: 'Who runs what?',
        intro: 'Match each cloud term to its meaning. Streaks earn bonus points.',
        pairs: [
          { term: 'IaaS', meaning: 'You manage the OS; the provider manages the hardware' },
          { term: 'PaaS', meaning: 'You bring code; the provider runs the platform' },
          { term: 'SaaS', meaning: 'Ready-made software used over the internet' },
          { term: 'Hybrid cloud', meaning: 'On-premises and public cloud working together' },
          { term: 'Serverless', meaning: 'Pay per execution with no servers to manage' },
          { term: 'Elasticity', meaning: 'Resources grow and shrink with demand automatically' },
        ],
      },
    },
    {
      id: '7.2',
      slug: 'azure-architecture',
      title: 'Azure core architecture',
      summary: 'How Azure is laid out worldwide, and how resources are organised from management groups down to single resources.',
      skills: ['Describe the core architectural components of Azure'],
      levels: {
        beginner: {
          topics: 'Datacenters, regions, resources and resource groups',
          points: [
            'Azure runs in datacenters around the world, grouped into regions such as West Europe or East US.',
            'A resource is anything you create: a VM, a storage account, a database.',
            'A resource group is a folder for resources that share a lifecycle; deleting the group deletes everything in it.',
            'Every resource belongs to exactly one resource group.',
          ],
          quiz: [
            { q: 'What happens when you delete a resource group?', options: ['All resources in it are deleted', 'Only empty resources are deleted', 'Resources move to another group', 'Nothing until you confirm each resource'], answer: 0, why: 'Resource groups share a lifecycle with their contents.' },
            { q: 'Can a resource be in two resource groups at once?', options: ['No', 'Yes', 'Only VMs', 'Only in the same region'], answer: 0, why: 'A resource belongs to exactly one resource group.' },
          ],
        },
        intermediate: {
          topics: 'Availability zones, region pairs, sovereign regions',
          points: [
            'Availability zones are physically separate datacenters within one region, each with its own power, cooling and networking; enabled regions have at least three.',
            'Deploying across zones protects against a datacenter failure.',
            'Region pairs are two regions in the same geography (often 300+ miles apart) used for disaster recovery and staggered updates.',
            'Sovereign regions, such as Azure Government and Azure operated by 21Vianet in China, are isolated for legal and compliance reasons.',
          ],
          quiz: [
            { q: 'To survive the loss of one datacenter in a region, deploy across\u2026', options: ['Availability zones', 'Resource groups', 'Subscriptions', 'Tags'], answer: 0, why: 'Zones are separate datacenters inside the region.' },
            { q: 'Azure Government is an example of\u2026', options: ['A sovereign region', 'A region pair', 'A management group', 'A resource lock'], answer: 0, why: 'Sovereign regions are isolated instances of Azure for compliance needs.' },
          ],
        },
        advanced: {
          topics: 'Subscriptions, management groups and the hierarchy',
          points: [
            'A subscription is a billing and access boundary; organisations often split subscriptions by environment or department.',
            'Management groups hold subscriptions so policy and access can be applied to many at once.',
            'The hierarchy is: management groups \u2192 subscriptions \u2192 resource groups \u2192 resources.',
            'Policies and role assignments are inherited downward through the hierarchy.',
          ],
          quiz: [
            { q: 'Which order is correct, from top to bottom?', options: ['Management group, subscription, resource group, resource', 'Subscription, management group, resource, resource group', 'Resource group, subscription, management group, resource', 'Resource, resource group, subscription, management group'], answer: 0, why: 'Management groups contain subscriptions, which contain resource groups, which contain resources.' },
            { q: 'A policy assigned at a management group applies to\u2026', options: ['All subscriptions and resources beneath it', 'Only that management group', 'Only new resource groups', 'Only the root tenant'], answer: 0, why: 'Assignments inherit down the hierarchy.' },
          ],
        },
      },
      game: {
        type: 'build',
        title: 'Build the hierarchy',
        intro: 'Order the Azure hierarchy from the top level down to a single VM. Two pieces do not belong.',
        steps: ['Root management group', 'Management group: Production', 'Subscription: Prod-Web', 'Resource group: rg-web-eu', 'Virtual machine: web-01'],
        distractors: ['Availability zone inside the VM', 'Resource group containing a subscription'],
        success: 'Correct: management groups hold subscriptions, which hold resource groups, which hold resources.',
      },
    },
    {
      id: '7.3',
      slug: 'azure-compute-networking',
      title: 'Azure compute and networking',
      summary: 'Virtual machines, containers and functions, app hosting choices, and how Azure networks connect everything.',
      skills: ['Describe Azure compute and networking services'],
      levels: {
        beginner: {
          topics: 'VMs, containers and functions; web apps',
          points: [
            'Virtual machines give full control of an OS; containers package an app with its dependencies; Azure Functions run code in response to events.',
            'Azure App Service hosts web apps and APIs without managing servers.',
            'Containers can run on Azure Container Instances, Azure Container Apps or Azure Kubernetes Service (AKS).',
            'A VM needs supporting resources: a disk, a network interface, a virtual network and often a public IP.',
          ],
          quiz: [
            { q: 'Code that runs only when a file lands in storage is a good fit for\u2026', options: ['Azure Functions', 'A dedicated VM', 'ExpressRoute', 'A management group'], answer: 0, why: 'Functions are event-driven and billed per execution.' },
            { q: 'Which is NOT required to run an Azure VM?', options: ['A management lock', 'A disk', 'A network interface', 'A virtual network'], answer: 0, why: 'Locks are optional governance tools.' },
          ],
        },
        intermediate: {
          topics: 'Scale sets, availability sets, Azure Virtual Desktop; virtual networks, subnets, peering',
          points: [
            'Virtual Machine Scale Sets run many identical VMs that scale automatically.',
            'Availability sets spread VMs across fault domains (racks) and update domains (maintenance groups) within a datacenter.',
            'Azure Virtual Desktop delivers Windows desktops and apps from the cloud.',
            'A virtual network (VNet) is your private network in Azure, split into subnets; VNet peering connects VNets privately over Microsoft\u2019s backbone.',
          ],
          quiz: [
            { q: 'Which spreads VMs across racks and maintenance groups in one datacenter?', options: ['Availability set', 'Region pair', 'Resource group', 'VNet peering'], answer: 0, why: 'Availability sets use fault domains and update domains.' },
            { q: 'Two VNets need to talk privately. Use\u2026', options: ['VNet peering', 'A public IP on every VM', 'Azure DNS only', 'Resource locks'], answer: 0, why: 'Peering links VNets over the Microsoft backbone.' },
          ],
        },
        advanced: {
          topics: 'Azure DNS, VPN Gateway, ExpressRoute, public and private endpoints',
          points: [
            'Azure DNS hosts DNS zones on Azure\u2019s infrastructure.',
            'VPN Gateway sends encrypted traffic between Azure and on-premises over the public internet.',
            'ExpressRoute is a private, dedicated connection to Azure that does not cross the public internet, with more reliability and predictable latency.',
            'A public endpoint is reachable from the internet; a private endpoint gives a service a private IP inside your VNet.',
          ],
          quiz: [
            { q: 'A bank needs a private connection to Azure that never crosses the public internet. Choose\u2026', options: ['ExpressRoute', 'VPN Gateway', 'Public endpoint', 'Azure DNS'], answer: 0, why: 'ExpressRoute uses a dedicated private circuit.' },
            { q: 'A private endpoint gives a storage account\u2026', options: ['A private IP address in your VNet', 'A public DNS name only', 'Faster disks', 'A new region'], answer: 0, why: 'Traffic stays on your private network.' },
          ],
        },
      },
      game: {
        type: 'quickfire',
        title: 'Pick the Azure service',
        intro: 'Match each Azure service to what it does.',
        pairs: [
          { term: 'Scale Sets', meaning: 'Many identical VMs that scale automatically' },
          { term: 'App Service', meaning: 'Hosts web apps without managing servers' },
          { term: 'Functions', meaning: 'Runs code in response to events' },
          { term: 'VPN Gateway', meaning: 'Encrypted link to on-premises over the internet' },
          { term: 'ExpressRoute', meaning: 'Private dedicated connection to Azure' },
          { term: 'VNet peering', meaning: 'Connects two virtual networks privately' },
        ],
      },
    },
    {
      id: '7.4',
      slug: 'azure-storage',
      title: 'Azure storage',
      summary: 'Storage services, access tiers, redundancy options, account types, and tools for moving and migrating data.',
      skills: ['Describe Azure storage services'],
      levels: {
        beginner: {
          topics: 'Storage services and storage accounts',
          points: [
            'A storage account holds Azure Storage services: Blob (objects and files), Files (SMB/NFS shares), Queues (messages), Tables (NoSQL key-value) and Disks (VM disks).',
            'Blob storage is for unstructured data such as images, videos and backups.',
            'Azure Files offers file shares that many machines can mount.',
            'Storage account names must be globally unique because they become part of a public URL.',
          ],
          quiz: [
            { q: 'Where would you store millions of product photos?', options: ['Blob storage', 'Queue storage', 'Table storage', 'A resource lock'], answer: 0, why: 'Blob storage is built for unstructured objects.' },
            { q: 'Several VMs need to mount the same shared folder. Use\u2026', options: ['Azure Files', 'Queue storage', 'Azure DNS', 'Table storage'], answer: 0, why: 'Azure Files provides SMB and NFS shares.' },
          ],
        },
        intermediate: {
          topics: 'Access tiers and redundancy',
          points: [
            'Blob access tiers: Hot (frequent access), Cool (at least 30 days), Cold (at least 90 days), Archive (offline, at least 180 days, hours to rehydrate).',
            'LRS keeps 3 copies in one datacenter; ZRS keeps 3 copies across availability zones.',
            'GRS copies LRS data to the paired region; GZRS combines ZRS with a copy in the paired region.',
            'RA-GRS and RA-GZRS also let you read from the secondary region.',
          ],
          quiz: [
            { q: 'Legal records must be kept 7 years and are almost never read. Cheapest tier?', options: ['Archive', 'Hot', 'Cool', 'Premium'], answer: 0, why: 'Archive is cheapest to store but slow to read.' },
            { q: 'Which redundancy survives a whole-region outage?', options: ['GRS', 'LRS', 'ZRS', 'None of them'], answer: 0, why: 'GRS replicates to the paired region.' },
          ],
        },
        advanced: {
          topics: 'Account types, moving files and migration',
          points: [
            'Standard general-purpose v2 accounts suit most workloads; premium accounts (block blobs, file shares, page blobs) use SSDs for low latency.',
            'AzCopy is a command-line tool for copying data; Azure Storage Explorer is a graphical app; Azure File Sync caches Azure file shares on Windows servers.',
            'Azure Migrate discovers, assesses and migrates servers, databases and web apps.',
            'Azure Data Box is a physical device shipped to you for moving terabytes when the network is too slow.',
          ],
          quiz: [
            { q: 'You must move 80 TB with a slow internet link. Use\u2026', options: ['Azure Data Box', 'AzCopy over the internet', 'Azure File Sync', 'Storage Explorer'], answer: 0, why: 'Shipping a device beats weeks of upload.' },
            { q: 'Keep a fast local cache of an Azure file share on an office Windows server with\u2026', options: ['Azure File Sync', 'Azure Migrate', 'Archive tier', 'ExpressRoute'], answer: 0, why: 'File Sync tiers files between the server and Azure Files.' },
          ],
        },
      },
      game: {
        type: 'fix',
        title: 'The surprise storage bill',
        intro: 'A team moved 50 TB of old backups to Azure. The storage bill is 4 times higher than planned. Investigate.',
        clues: [
          { label: 'Storage account settings', detail: 'Default access tier: Hot. Redundancy: GZRS.' },
          { label: 'Access logs', detail: 'The backups have not been read in 14 months.' },
          { label: 'Requirement', detail: 'Keep for 7 years; restore within 24 hours is acceptable; one region is fine.' },
        ],
        causes: ['Azure overcharged the account', 'Rarely read data sits in the Hot tier with more redundancy than needed', 'AzCopy duplicated the files', 'The VNet is misconfigured'],
        answer: 1,
        explain: 'Move the backups to Archive (or Cold) with a lifecycle policy, and use LRS or ZRS since one region is acceptable.',
      },
    },
    {
      id: '7.5',
      slug: 'azure-identity-security',
      title: 'Azure identity, access and security',
      summary: 'Microsoft Entra ID, sign-in methods, Conditional Access, role-based access control, Zero Trust and Defender for Cloud.',
      skills: ['Describe Azure identity, access, and security'],
      levels: {
        beginner: {
          topics: 'Microsoft Entra ID, SSO, MFA and passwordless',
          points: [
            'Microsoft Entra ID is Azure\u2019s cloud identity service: users, groups, apps and sign-in.',
            'Single sign-on (SSO) lets one identity sign in to many apps.',
            'Multifactor authentication (MFA) asks for something you know, have or are, such as a phone app prompt.',
            'Passwordless methods include Windows Hello for Business, the Microsoft Authenticator app and FIDO2 security keys.',
          ],
          quiz: [
            { q: 'A password plus a code from your phone is\u2026', options: ['Multifactor authentication', 'Single sign-on', 'RBAC', 'A resource lock'], answer: 0, why: 'Two different kinds of factor.' },
            { q: 'Which is a passwordless method?', options: ['FIDO2 security key', 'A longer password', 'Security questions', 'A shared account'], answer: 0, why: 'FIDO2 keys replace passwords with cryptographic sign-in.' },
          ],
        },
        intermediate: {
          topics: 'External identities, Entra Domain Services, Conditional Access, RBAC',
          points: [
            'External identities let partners (B2B collaboration) or customers sign in with their own accounts.',
            'Microsoft Entra Domain Services provides managed domain join, Group Policy, LDAP and Kerberos for legacy apps without running domain controllers.',
            'Conditional Access uses signals (user, location, device, risk) to allow, block or require MFA.',
            'Azure RBAC assigns a role (such as Owner, Contributor or Reader) to a security principal at a scope; it is inherited downward.',
          ],
          quiz: [
            { q: 'Require MFA only when users sign in from outside the office. Use\u2026', options: ['Conditional Access', 'A resource lock', 'Azure Policy', 'Tags'], answer: 0, why: 'Conditional Access acts on signals like location.' },
            { q: 'A user who can view but not change resources needs the role\u2026', options: ['Reader', 'Contributor', 'Owner', 'User Access Administrator'], answer: 0, why: 'Reader is read-only.' },
          ],
        },
        advanced: {
          topics: 'Zero Trust, defense in depth, Microsoft Defender for Cloud',
          points: [
            'Zero Trust: verify explicitly, use least-privilege access and assume breach.',
            'Defense in depth layers protections: physical, identity and access, perimeter, network, compute, application and data.',
            'Microsoft Defender for Cloud assesses security posture (secure score), recommends fixes and protects workloads in Azure, on premises and other clouds.',
            'No single control is enough; each layer slows an attacker down.',
          ],
          quiz: [
            { q: 'Which is a Zero Trust principle?', options: ['Assume breach', 'Trust the internal network', 'Share admin accounts', 'Disable logging'], answer: 0, why: 'Zero Trust treats every request as potentially hostile.' },
            { q: 'Which tool gives a secure score and security recommendations across Azure and hybrid resources?', options: ['Microsoft Defender for Cloud', 'Azure Advisor only', 'Azure DNS', 'Storage Explorer'], answer: 0, why: 'Defender for Cloud manages security posture and threat protection.' },
          ],
        },
      },
      game: {
        type: 'build',
        title: 'Layer the defences',
        intro: 'Order the defense-in-depth layers from the outside in. Two pieces do not belong.',
        steps: ['Physical security', 'Identity and access', 'Perimeter', 'Network', 'Compute', 'Application', 'Data'],
        distractors: ['Shared admin password', 'Public storage container'],
        success: 'Seven layers, outside to inside: each one protects the data at the centre.',
      },
    },
    {
      id: '7.6',
      slug: 'azure-management-governance',
      title: 'Azure management and governance',
      summary: 'Control costs, enforce rules, deploy with code and monitor everything in Azure.',
      skills: ['Describe cost management in Azure', 'Describe features and tools in Azure for governance and compliance', 'Describe features and tools for managing and deploying Azure resources', 'Describe monitoring tools in Azure'],
      levels: {
        beginner: {
          topics: 'Cost factors, the pricing calculator, Cost Management, tags',
          points: [
            'Costs depend on resource type and size, usage time, region, data leaving Azure (egress) and the pricing option.',
            'The pricing calculator estimates the cost of resources before you deploy them.',
            'Microsoft Cost Management shows spending, sets budgets and sends alerts.',
            'Tags are name/value labels (such as cost-centre=marketing) for organising and reporting on resources.',
          ],
          quiz: [
            { q: 'Estimate monthly cost before building anything with\u2026', options: ['The pricing calculator', 'Azure Monitor', 'Resource locks', 'Azure Arc'], answer: 0, why: 'The calculator estimates prices for planned resources.' },
            { q: 'To report costs per department, add\u2026', options: ['Tags', 'Locks', 'More subscriptions only', 'Availability zones'], answer: 0, why: 'Tags group resources in cost reports.' },
          ],
        },
        intermediate: {
          topics: 'Azure Policy, resource locks, Microsoft Purview; portal, Cloud Shell, CLI, PowerShell',
          points: [
            'Azure Policy enforces rules, such as allowed regions or required tags, and can deny, audit or modify resources.',
            'Resource locks prevent accidents: CanNotDelete (Delete) or ReadOnly.',
            'Microsoft Purview discovers, classifies and governs data across Azure, on premises and other clouds.',
            'Manage Azure through the portal, or script it with Azure CLI or Azure PowerShell, both available in the browser through Cloud Shell.',
          ],
          quiz: [
            { q: 'Stop anyone creating resources outside Europe. Use\u2026', options: ['Azure Policy', 'A resource lock', 'Tags', 'Azure Advisor'], answer: 0, why: 'Policy can deny non-compliant deployments.' },
            { q: 'Stop a production database being deleted by mistake, while still allowing changes. Use a\u2026', options: ['Delete (CanNotDelete) lock', 'ReadOnly lock', 'Tag', 'Budget'], answer: 0, why: 'A delete lock blocks deletion but allows updates.' },
          ],
        },
        advanced: {
          topics: 'Azure Arc, IaC, ARM and templates; Advisor, Service Health, Azure Monitor',
          points: [
            'Azure Arc extends Azure management to servers, Kubernetes and data services on premises and in other clouds.',
            'Azure Resource Manager (ARM) is the deployment and management layer; ARM templates (JSON) and Bicep describe infrastructure as code.',
            'Azure Advisor recommends improvements for reliability, security, performance, operational excellence and cost; Service Health reports Azure outages and planned maintenance affecting you.',
            'Azure Monitor collects metrics and logs; Log Analytics queries logs, alerts notify you, and Application Insights monitors application performance.',
          ],
          quiz: [
            { q: 'Manage on-premises servers from the Azure portal with\u2026', options: ['Azure Arc', 'Azure DNS', 'ExpressRoute', 'Archive tier'], answer: 0, why: 'Arc projects outside resources into Azure.' },
            { q: 'Was your app\u2019s outage caused by an Azure platform incident in your region? Check\u2026', options: ['Azure Service Health', 'The pricing calculator', 'Resource locks', 'Tags'], answer: 0, why: 'Service Health shows incidents affecting your resources.' },
          ],
        },
      },
      game: {
        type: 'quickfire',
        title: 'Governance tool match',
        intro: 'Match each Azure management tool to its purpose.',
        pairs: [
          { term: 'Azure Policy', meaning: 'Enforces rules on resource settings' },
          { term: 'Resource lock', meaning: 'Prevents deletion or changes by mistake' },
          { term: 'Azure Advisor', meaning: 'Personalised best-practice recommendations' },
          { term: 'Service Health', meaning: 'Azure incidents and maintenance affecting you' },
          { term: 'Azure Arc', meaning: 'Manages non-Azure servers from Azure' },
          { term: 'ARM template', meaning: 'Infrastructure described as JSON code' },
        ],
      },
    },
  ],
};
