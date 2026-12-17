import type { LabSpec } from './types';
import { clamp, fixed, hot, metric, part } from './kit';

export const labs8: Record<string, LabSpec> = {
  '8.1': {
    title: 'Route the logs',
    intro: 'Forty resources emit logs. Security wants a feed in its SIEM, auditors want 7 years of retention, engineers want to query across everything.',
    goal: 'Cross-resource queries, 7-year retention under $300 a month, a live SIEM feed, and total cost under $900.',
    parts: [
      fixed('res', 'Azure resources', 'server', 0, 'Diagnostic settings on each', 3),
      part('law', 'Log Analytics workspace', 'db', 1, 3, 4, '$400/month each. Interactive KQL queries'),
      part('sa', 'Storage account (archive)', 'disk', 1, 0, 1, '$60/month. Cheap long-term retention'),
      part('eh', 'Event Hubs', 'queue', 1, 0, 1, '$120/month. Streams logs out'),
      fixed('siem', 'Security SIEM', 'eye', 2, 'Third-party security tool'),
    ],
    evaluate: (c) => {
      const cross = c.law === 1;
      const retention = c.sa ? 60 : c.law ? 1200 : 0;
      const cost = c.law * 400 + c.sa * 60 + c.eh * 120;
      return {
        metrics: [
          metric('Query across all resources', cross ? 1 : 0, cross ? 'yes' : 'no', cross),
          metric('7-year retention cost', retention, '$/month', retention > 0 && retention < 300),
          metric('SIEM receives logs', c.eh, c.eh ? 'yes' : 'no', c.eh === 1),
          metric('Total cost', cost, '$/month', cost < 900),
        ],
        status: { law: hot(c.law > 1), siem: c.eh ? 'ok' : 'down' },
        flow: 0.8,
        drop: c.eh ? 0 : 0.3,
        note: c.law === 0 ? 'No workspace: nothing can be queried.' : c.law > 1 ? 'Logs are split across workspaces, so queries cannot see everything and costs multiply.' : !c.sa ? 'Keeping 7 years in Log Analytics is expensive. Archive to storage.' : !c.eh ? 'The SIEM needs a streaming destination.' : 'Good.',
      };
    },
    success: 'One central workspace for queries, storage for cheap retention, Event Hubs to stream to the SIEM.',
  },
  '8.2': {
    title: 'Place the data',
    intro: 'A global shop has orders (relational, transactions), a product catalogue (JSON, read worldwide) and product images. Analysts want nightly reports.',
    goal: 'Every kind of data in a fitting store, global catalogue reads under 20 ms, nightly analytics, at most 10 admin hours a month.',
    parts: [
      fixed('app', 'Shop app', 'users', 0, 'Orders, catalogue, images'),
      part('sqldb', 'Azure SQL Database', 'db', 1, 0, 1, 'Managed relational database'),
      part('sqlvm', 'SQL Server on a VM', 'server', 1, 1, 1, 'Relational, but you patch and back it up (20 h/month)'),
      part('cosmos', 'Cosmos DB (multi-region)', 'cache', 1, 0, 1, 'Global JSON data, single-digit ms'),
      part('blob', 'Blob storage', 'disk', 1, 0, 1, 'Images and files'),
      part('adf', 'Data Factory to a lakehouse', 'queue', 2, 0, 1, 'Nightly pipeline for analytics'),
      fixed('bi', 'Reports', 'eye', 3, 'Analysts'),
    ],
    evaluate: (c) => {
      const relational = c.sqldb + c.sqlvm > 0;
      const catalogMs = c.cosmos ? 8 : relational ? 140 : 999;
      const images = c.blob === 1;
      const hours = c.sqlvm * 20 + c.sqldb * 2 + c.cosmos * 1 + c.blob * 0.5 + c.adf * 1;
      return {
        metrics: [
          metric('Orders stored relationally', relational ? 1 : 0, relational ? 'yes' : 'no', relational),
          metric('Catalogue read time worldwide', catalogMs, 'ms', catalogMs < 20),
          metric('Images stored', images ? 1 : 0, images ? 'yes' : 'no', images),
          metric('Nightly analytics', c.adf, c.adf ? 'yes' : 'no', c.adf === 1),
          metric('Admin time', hours, 'h/month', hours <= 10),
        ],
        status: { sqlvm: hot(c.sqlvm === 1), bi: c.adf ? 'ok' : 'down' },
        flow: 0.7,
        drop: clamp((catalogMs > 20 ? 0.3 : 0) + (images ? 0 : 0.3)),
        note: !relational ? 'Orders need a relational store with transactions.' : catalogMs >= 20 ? 'Users far from the database wait for every catalogue read.' : !images ? 'Images have nowhere to live.' : !c.adf ? 'Analysts have no data to report on.' : hours > 10 ? 'A self-managed SQL VM costs a lot of admin time. Is there a PaaS option?' : 'Good.',
      };
    },
    success: 'Azure SQL for orders, Cosmos DB for the global catalogue, Blob for images, Data Factory for analytics.',
  },
  '8.3': {
    title: 'Protect against disaster',
    intro: 'VMs, an Azure SQL database and a blob store run an order system. Targets: RPO 5 minutes, RTO 1 hour, and recovery from ransomware.',
    goal: 'Meet RPO and RTO in a regional disaster, recover from ransomware, under $3,000 a month.',
    parts: [
      fixed('vms', 'App VMs', 'server', 0, 'Primary region', 2),
      part('backup', 'Azure Backup (vault)', 'disk', 1, 0, 1, '$300/month. Point-in-time restores, immutable vault'),
      part('asr', 'Azure Site Recovery', 'cloud', 1, 0, 1, '$900/month. Replicates VMs to the paired region'),
      part('fog', 'SQL auto-failover group', 'router', 2, 0, 1, '$1,100/month. Geo-replica with automatic failover'),
      part('ver', 'Blob versioning and soft delete', 'doc', 2, 0, 1, '$100/month. Undo overwrites and deletes'),
      fixed('sql', 'Azure SQL Database', 'db', 3, 'Orders'),
    ],
    evaluate: (c) => {
      const rpo = c.fog ? 1 : 60;
      const rto = c.asr && c.fog ? 30 : c.asr ? 240 : 720;
      const ransomware = c.backup && c.ver;
      const cost = c.backup * 300 + c.asr * 900 + c.fog * 1100 + c.ver * 100;
      return {
        metrics: [
          metric('RPO', rpo, 'min', rpo <= 5),
          metric('RTO', rto, 'min', rto <= 60),
          metric('Ransomware recovery', ransomware ? 1 : 0, ransomware ? 'yes' : 'no', !!ransomware),
          metric('Monthly cost', cost, '$', cost < 3000),
        ],
        status: { sql: hot(!c.fog), vms: hot(!c.asr) },
        flow: 0.6,
        drop: clamp((rpo > 5 ? 0.2 : 0) + (rto > 60 ? 0.2 : 0)),
        note: rpo > 5 ? 'Without geo-replication the database could lose an hour of orders.' : rto > 60 ? 'Rebuilding VMs by hand in another region takes hours.' : !ransomware ? 'Replication copies corruption too. You also need backups and versioning.' : 'Good.',
      };
    },
    success: 'Replication meets RPO and RTO; backups and versioning recover from ransomware.',
  },
  '8.4': {
    title: 'Host three workloads',
    intro: 'Host a vendor app that needs OS access, microservices needing 6 units of capacity, and a nightly render of 40 node-hours that must finish in 8 hours.',
    goal: 'Host everything, render within 8 hours, at most 12 admin hours a month, under $2,000 a month.',
    parts: [
      fixed('work', 'Workloads', 'users', 0, 'Vendor app, microservices, render job'),
      part('vm', 'Virtual machine', 'server', 1, 0, 3, '$150/month, 3 admin h. Full OS control'),
      part('aca', 'Container Apps replica', 'pod', 1, 0, 6, '$80/month, 0.5 admin h. 2 units, scales to zero'),
      part('aks', 'AKS node', 'chip', 1, 3, 6, '$140/month, 3 admin h. 2 units'),
      part('batch', 'Batch spot node', 'gpu', 2, 0, 10, '$40/month. Runs render tasks in parallel'),
    ],
    evaluate: (c) => {
      const vendor = c.vm >= 1;
      const micro = c.aca * 2 + c.aks * 2;
      const render = c.batch > 0 ? 40 / c.batch : 999;
      const hours = c.vm * 3 + c.aca * 0.5 + c.aks * 3;
      const cost = c.vm * 150 + c.aca * 80 + c.aks * 140 + c.batch * 40;
      return {
        metrics: [
          metric('Vendor app hosted', vendor ? 1 : 0, vendor ? 'yes' : 'no', vendor),
          metric('Microservice capacity', micro, 'units', micro >= 6),
          metric('Render time', render, 'h', render <= 8),
          metric('Admin time', hours, 'h/month', hours <= 12),
          metric('Monthly cost', cost, '$', cost < 2000),
        ],
        status: { aks: hot(c.aks > 0 && hours > 12), batch: hot(render > 8) },
        flow: 0.8,
        drop: clamp((vendor ? 0 : 0.3) + (micro >= 6 ? 0 : 0.3)),
        note: !vendor ? 'The vendor app needs an OS you control.' : micro < 6 ? 'Not enough capacity for the microservices.' : render > 8 ? 'The render will not finish overnight.' : hours > 12 ? 'Running Kubernetes yourself costs admin time. Is there a serverless container option?' : 'Good.',
      };
    },
    success: 'A VM for the vendor app, Container Apps for microservices, and Batch spot nodes for the render.',
  },
  '8.5': {
    title: 'Decouple the order flow',
    intro: 'The order API calls billing directly, and billing goes down for maintenance weekly. The database is overloaded by catalogue reads. Partners call the API with no limits.',
    goal: 'No lost orders during billing outages, database load under 80%, and partner traffic secured and throttled.',
    parts: [
      fixed('clients', 'Clients and partners', 'users', 0, 'Web, mobile, partner systems'),
      part('apim', 'API Management', 'lb', 1, 0, 1, 'Keys, rate limits and versioning'),
      fixed('api', 'Order API', 'server', 2, 'Takes orders, serves the catalogue'),
      part('bus', 'Service Bus topic', 'queue', 3, 0, 1, 'Holds orders until billing and shipping take them'),
      part('redis', 'Redis cache', 'cache', 3, 0, 1, 'Serves catalogue reads from memory'),
      part('config', 'App Configuration', 'doc', 3, 0, 1, 'Central settings and feature flags'),
      fixed('db', 'Azure SQL', 'db', 4, 'Orders and catalogue'),
    ],
    evaluate: (c) => {
      const lost = c.bus ? 0 : 4;
      const dbLoad = c.redis ? 45 : 140;
      const secured = c.apim === 1;
      return {
        metrics: [
          metric('Orders lost / week', lost, '', lost === 0),
          metric('Database load', dbLoad, '%', dbLoad < 80),
          metric('Partner API secured and throttled', secured ? 1 : 0, secured ? 'yes' : 'no', secured),
          metric('Settings centralised', c.config, c.config ? 'yes' : 'no', true),
        ],
        status: { db: dbLoad >= 100 ? 'hot' : 'ok', api: hot(!c.apim) },
        flow: 0.9,
        drop: clamp(lost / 10 + (dbLoad > 100 ? 0.3 : 0)),
        note: lost ? 'When billing is down, direct calls fail and orders are lost.' : dbLoad >= 80 ? 'The database answers the same catalogue reads over and over.' : !secured ? 'Partners can flood the API with no keys or limits.' : 'Good.',
      };
    },
    success: 'API Management at the edge, a Service Bus topic between services, and Redis in front of the database.',
  },
  '8.6': {
    title: 'Design the network',
    intro: 'Global customers reach a web app in Azure; head office reaches internal apps; the SQL database must not be public; all outbound traffic must be inspected.',
    goal: 'Private office link, global latency under 80 ms, SQL private, outbound traffic inspected, under $3,500 a month.',
    parts: [
      fixed('users', 'Customers and office', 'users', 0, 'Worldwide plus head office'),
      part('fd', 'Azure Front Door with WAF', 'cloud', 1, 0, 1, '$400/month. Global layer 7 entry'),
      part('er', 'ExpressRoute', 'wall', 1, 0, 1, '$900/month. Private link to the office'),
      part('vpn', 'Site-to-site VPN', 'router', 1, 1, 1, '$150/month. Encrypted over the internet'),
      part('fw', 'Azure Firewall in the hub', 'wall', 2, 0, 1, '$1,000/month. Inspects outbound traffic'),
      fixed('app', 'Web app (spoke VNet)', 'server', 3, 'Peered to the hub'),
      part('pe', 'Private endpoint for SQL', 'chip', 4, 0, 1, '$10/month. SQL gets a private IP'),
      fixed('sql', 'Azure SQL Database', 'db', 5, 'Customer data'),
    ],
    evaluate: (c) => {
      const privateOffice = c.er === 1;
      const latency = c.fd ? 45 : 180;
      const cost = c.fd * 400 + c.er * 900 + c.vpn * 150 + c.fw * 1000 + c.pe * 10;
      return {
        metrics: [
          metric('Office link avoids internet', privateOffice ? 1 : 0, privateOffice ? 'yes' : 'no', privateOffice),
          metric('Global latency', latency, 'ms', latency < 80),
          metric('SQL reachable only privately', c.pe, c.pe ? 'yes' : 'no', c.pe === 1),
          metric('Outbound traffic inspected', c.fw, c.fw ? 'yes' : 'no', c.fw === 1),
          metric('Monthly cost', cost, '$', cost < 3500),
        ],
        status: { sql: hot(!c.pe), app: hot(!c.fd) },
        flow: 0.9,
        drop: clamp((c.fd ? 0 : 0.2) + (c.pe ? 0 : 0.2)),
        note: !c.fd ? 'Users far away wait on every request to one region.' : !privateOffice ? 'The VPN crosses the public internet.' : !c.pe ? 'The database is still on a public endpoint.' : !c.fw ? 'Outbound traffic leaves uninspected.' : cost >= 3500 ? 'Over budget: is the VPN still needed?' : 'Good.',
      };
    },
    success: 'Front Door for global users, ExpressRoute for the office, a hub firewall, and Private Link for SQL.',
  },
};
