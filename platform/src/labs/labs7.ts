import type { LabSpec } from './types';
import { clamp, fixed, hot, metric, part } from './kit';

export const labs7: Record<string, LabSpec> = {
  '7.1': {
    title: 'Move to the cloud',
    intro: 'Four on-premises servers run a web shop and one legacy app that needs full OS control. The hardware is due for replacement.',
    goal: 'Enough capacity (4 units), no up-front hardware spend, at most 8 admin hours a month, and OS control for the legacy app.',
    parts: [
      fixed('users', 'Customers', 'users', 0, 'Need 4 units of capacity'),
      part('onprem', 'On-premises server', 'server', 1, 4, 4, '$5,000 up front to replace, 1 unit, 3 admin h/month'),
      part('vm', 'Azure VM (IaaS)', 'box', 1, 0, 4, 'Pay monthly, 1 unit, 2 admin h/month, full OS control'),
      part('app', 'App Service (PaaS)', 'pod', 1, 0, 4, 'Pay monthly, 1 unit, 0.5 admin h/month, no OS access'),
    ],
    evaluate: (c) => {
      const cap = c.onprem + c.vm + c.app;
      const capex = c.onprem * 5000;
      const hours = c.onprem * 3 + c.vm * 2 + c.app * 0.5;
      const osControl = c.onprem + c.vm > 0;
      return {
        metrics: [
          metric('Capacity', cap, 'units', cap >= 4),
          metric('Up-front spend (CapEx)', capex, '$', capex === 0),
          metric('Admin time', hours, 'h/month', hours <= 8),
          metric('OS control for legacy app', osControl ? 1 : 0, osControl ? 'yes' : 'no', osControl),
        ],
        status: { onprem: hot(c.onprem > 0), app: 'ok' },
        flow: 0.8,
        drop: clamp(1 - cap / 4),
        note: cap < 4 ? 'Not enough capacity for the shop.' : capex > 0 ? 'Replacing hardware means a big up-front bill (CapEx).' : !osControl ? 'The legacy app needs OS access, which PaaS does not give.' : hours > 8 ? 'IaaS still needs patching and care. Could PaaS run the shop?' : 'Good.',
      };
    },
    success: 'One VM for the legacy app (IaaS), App Service for the shop (PaaS): no CapEx and little admin.',
  },
  '7.2': {
    title: 'Zones and regions',
    intro: 'An app needs 2 VMs running at all times. Place VMs across availability zones and the paired region.',
    goal: 'Keep 2 VMs running if any one zone fails, keep a disaster-recovery copy in the paired region, with at most 6 VMs.',
    parts: [
      fixed('users', 'Users', 'users', 0, 'Need 2 VMs of capacity'),
      part('z1', 'VM in zone 1', 'server', 1, 2, 4, 'Primary region, datacenter 1'),
      part('z2', 'VM in zone 2', 'box', 1, 0, 4, 'Primary region, datacenter 2'),
      part('z3', 'VM in zone 3', 'pod', 1, 0, 4, 'Primary region, datacenter 3'),
      part('pair', 'VM in paired region', 'cloud', 2, 0, 3, 'Disaster recovery copy'),
    ],
    evaluate: (c) => {
      const total = c.z1 + c.z2 + c.z3;
      const worst = Math.min(c.z2 + c.z3, c.z1 + c.z3, c.z1 + c.z2);
      const all = total + c.pair;
      return {
        metrics: [
          metric('VMs if worst zone fails', worst, '', worst >= 2),
          metric('DR copy in paired region', c.pair, '', c.pair >= 1),
          metric('Total VMs', all, '', all <= 6),
        ],
        status: { z1: hot(c.z1 > 0 && c.z2 + c.z3 < 2), z2: hot(c.z2 > 0 && c.z1 + c.z3 < 2), z3: hot(c.z3 > 0 && c.z1 + c.z2 < 2) },
        flow: 0.7,
        drop: clamp(1 - worst / 2) * 0.5,
        note: worst < 2 ? 'If the busiest zone fails, too few VMs survive.' : c.pair < 1 ? 'A whole-region outage would take everything down.' : all > 6 ? 'Protected, but more VMs than needed.' : 'Good.',
      };
    },
    success: 'One VM per zone survives a datacenter failure, and the paired region covers a regional disaster.',
  },
  '7.3': {
    title: 'Connect the office to Azure',
    intro: 'Staff in head office use an app in Azure. Compliance says traffic must not cross the public internet. The app needs 3 VM instances at peak.',
    goal: 'Private connectivity, latency under 20 ms, enough web instances, shared services reachable, under $1,400 a month.',
    parts: [
      fixed('office', 'Head office', 'users', 0, 'On-premises network'),
      part('vpn', 'VPN Gateway', 'router', 1, 0, 1, '$150/month. Encrypted, over the internet, about 40 ms'),
      part('er', 'ExpressRoute', 'wall', 1, 0, 1, '$800/month. Private circuit, about 10 ms'),
      part('vmss', 'Scale set instance', 'server', 2, 1, 6, '$70/month each, in the web subnet'),
      part('peer', 'VNet peering to shared services', 'lb', 3, 0, 1, '$40/month. Reaches DNS and identity servers'),
    ],
    evaluate: (c) => {
      const connected = c.vpn + c.er > 0;
      const privateLink = c.er === 1;
      const latency = c.er ? 10 : c.vpn ? 40 : 0;
      const cost = c.vpn * 150 + c.er * 800 + c.vmss * 70 + c.peer * 40;
      return {
        metrics: [
          metric('Office connected', connected ? 1 : 0, connected ? 'yes' : 'no', connected),
          metric('Avoids public internet', privateLink ? 1 : 0, privateLink ? 'yes' : 'no', privateLink),
          metric('Latency', latency, 'ms', connected && latency < 20),
          metric('Web instances', c.vmss, '', c.vmss >= 3),
          metric('Shared services reachable', c.peer, c.peer ? 'yes' : 'no', c.peer === 1),
          metric('Monthly cost', cost, '$', cost < 1400),
        ],
        status: { vmss: hot(c.vmss < 3), vpn: c.vpn && !c.er ? 'hot' : 'ok' },
        flow: connected ? 0.8 : 0.3,
        drop: connected ? clamp((3 - c.vmss) / 3) : 1,
        note: !connected ? 'The office has no route into Azure.' : !privateLink ? 'A VPN is encrypted but still crosses the public internet.' : c.vmss < 3 ? 'Not enough web instances for the peak.' : !c.peer ? 'The app cannot reach DNS and identity in the other VNet.' : cost >= 1400 ? 'Over budget: do you need both connections?' : 'Good.',
      };
    },
    success: 'ExpressRoute for a private, predictable link, a scale set for the web tier, and peering to shared services.',
  },
  '7.4': {
    title: 'Tier the storage',
    intro: 'Store 100 TB in 10 TB blocks: 10 TB is read daily, 30 TB monthly, and 60 TB about once a year. It must survive a regional outage.',
    goal: 'Store all 10 blocks, keep daily data instantly readable, survive a region outage, under $1,100 a month.',
    parts: [
      fixed('apps', 'Apps reading data', 'users', 0, 'Daily, monthly and yearly reads'),
      part('hot', 'Hot tier block (10 TB)', 'disk', 1, 10, 10, '$200/month. Instant, cheap to read'),
      part('cool', 'Cool tier block (10 TB)', 'box', 1, 0, 10, '$100/month. Instant, read fees'),
      part('arch', 'Archive tier block (10 TB)', 'db', 1, 0, 10, '$20/month. Hours to rehydrate'),
      part('grs', 'Geo-redundant storage (GRS)', 'cloud', 2, 0, 1, 'Copies data to the paired region: +60% cost'),
    ],
    evaluate: (c) => {
      const blocks = c.hot + c.cool + c.arch;
      // the hottest data takes the hottest tier available
      const tiers = [...Array(c.hot).fill('hot'), ...Array(c.cool).fill('cool'), ...Array(c.arch).fill('arch')];
      const need = [...Array(1).fill('daily'), ...Array(3).fill('monthly'), ...Array(6).fill('yearly')];
      let access = 0;
      let dailyInstant = true;
      need.forEach((n, i) => {
        const t = tiers[i];
        if (!t) return;
        if (n === 'daily' && t === 'cool') access += 150;
        if (n === 'daily' && t === 'arch') dailyInstant = false;
        if (n === 'monthly' && t === 'arch') access += 300;
      });
      const cost = (c.hot * 200 + c.cool * 100 + c.arch * 20) * (c.grs ? 1.6 : 1) + access;
      return {
        metrics: [
          metric('Data stored', blocks * 10, 'TB', blocks >= 10),
          metric('Daily data readable instantly', dailyInstant && c.hot >= 1 ? 1 : 0, dailyInstant && c.hot >= 1 ? 'yes' : 'no', dailyInstant && c.hot >= 1),
          metric('Survives region outage', c.grs, c.grs ? 'yes' : 'no', c.grs === 1),
          metric('Monthly cost', Math.round(cost), '$', cost < 1100),
        ],
        status: { hot: hot(c.hot > 2), arch: hot(c.arch > 6) },
        flow: 0.6,
        drop: blocks < 10 ? 0.5 : 0,
        note: blocks < 10 ? 'Some data has nowhere to live.' : !(dailyInstant && c.hot >= 1) ? 'Daily data must be in the Hot tier.' : c.arch > 6 ? 'Monthly data in Archive costs a fortune to rehydrate.' : !c.grs ? 'LRS keeps all copies in one region.' : cost >= 1100 ? 'Rarely read data is sitting in expensive tiers.' : 'Good.',
      };
    },
    success: 'Hot for daily, Cool for monthly, Archive for yearly, and GRS for regional resilience.',
  },
  '7.5': {
    title: 'Secure sign-in and access',
    intro: 'Every employee is an Owner of the subscription and signs in with only a password. Risk score: 100.',
    goal: 'Risk score of 15 or less, with sign-in friction of 2 or less.',
    parts: [
      fixed('staff', 'Employees', 'users', 0, '500 people'),
      fixed('entra', 'Microsoft Entra ID', 'router', 1, 'Identity provider'),
      part('mfa', 'MFA', 'tool', 2, 0, 1, '-35 risk, +3 friction (a prompt at every sign-in)'),
      part('ca', 'Conditional Access', 'eye', 2, 0, 1, '-15 risk, asks for MFA only when signals are risky (-2 friction)'),
      part('rbac', 'Least-privilege RBAC roles', 'wall', 2, 0, 1, '-25 risk. Readers and Contributors instead of Owners'),
      part('def', 'Defender for Cloud', 'eye', 3, 0, 1, '-15 risk. Secure score and threat alerts'),
      fixed('res', 'Azure resources', 'cloud', 4, 'Subscriptions and services'),
    ],
    evaluate: (c) => {
      const risk = 100 - c.mfa * 35 - c.ca * 15 - c.rbac * 25 - c.def * 15;
      const friction = Math.max(0, c.mfa * 3 - (c.ca && c.mfa ? 2 : 0));
      return {
        metrics: [metric('Risk score', risk, '', risk <= 15), metric('Sign-in friction', friction, '', friction <= 2)],
        status: { res: hot(risk > 50), staff: hot(friction > 2) },
        flow: 0.7,
        drop: clamp(risk / 150),
        note: risk > 15 && !c.mfa ? 'Passwords alone are the most common way in.' : !c.rbac ? 'Everyone is an Owner: one stolen account can delete everything.' : friction > 2 ? 'People are prompted constantly. Conditional Access can ask only when it matters.' : risk > 15 ? 'Some risk remains unwatched.' : 'Good.',
      };
    },
    success: 'MFA enforced smartly by Conditional Access, least-privilege roles, and Defender watching posture.',
  },
  '7.6': {
    title: 'Govern the subscription',
    intro: 'Costs surprise finance, resources appear in random regions, and someone deleted production last month. Fix it without blocking deployments.',
    goal: 'No cost surprises, costs reported per team, no non-compliant regions, no accidental deletions, and deployments still work.',
    parts: [
      fixed('teams', 'Teams deploying', 'users', 0, 'Five product teams'),
      part('owner', 'Everyone has Owner', 'users', 1, 1, 1, 'Anyone can change anything'),
      part('budget', 'Budgets and alerts', 'tool', 1, 0, 1, 'Cost Management warns before overspend'),
      part('tags', 'Required tags', 'doc', 1, 0, 1, 'cost-centre on every resource'),
      part('policy', 'Azure Policy: allowed regions', 'wall', 2, 0, 1, 'Denies resources outside approved regions'),
      part('dlock', 'Delete lock on production', 'disk', 2, 0, 1, 'Blocks deletion, allows changes'),
      part('rolock', 'ReadOnly lock on production', 'box', 2, 0, 1, 'Blocks deletion and every change'),
      fixed('sub', 'Subscription', 'cloud', 3, 'Production resources'),
    ],
    evaluate: (c) => {
      const surprises = c.budget ? 0 : 3;
      const reported = c.tags === 1;
      const badRegions = c.policy ? 0 : 7;
      const deletions = c.dlock || c.rolock ? 0 : c.owner ? 2 : 1;
      const deploysOk = !c.rolock;
      return {
        metrics: [
          metric('Cost surprises / quarter', surprises, '', surprises === 0),
          metric('Costs reported per team', reported ? 1 : 0, reported ? 'yes' : 'no', reported),
          metric('Resources in wrong regions', badRegions, '', badRegions === 0),
          metric('Accidental deletions / year', deletions, '', deletions === 0),
          metric('Deployments work', deploysOk ? 1 : 0, deploysOk ? 'yes' : 'no', deploysOk),
        ],
        status: { rolock: c.rolock ? 'hot' : 'ok', owner: c.owner ? 'hot' : 'ok', sub: hot(badRegions + deletions > 0) },
        flow: 0.6,
        drop: deploysOk ? clamp((surprises + badRegions + deletions) / 20) : 0.8,
        note: !deploysOk ? 'A ReadOnly lock blocks every update, so deployments fail.' : surprises ? 'Nobody hears about overspending until the invoice.' : !reported ? 'Finance cannot see which team spends what.' : badRegions ? 'Nothing stops resources in unapproved regions.' : deletions ? 'Production can still be deleted by mistake.' : 'Good.',
      };
    },
    success: 'Budgets, tags, policy and a delete lock: governed, and teams can still ship.',
  },
};
