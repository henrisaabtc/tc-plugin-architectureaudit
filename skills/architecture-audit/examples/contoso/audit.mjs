// Worked example: a fictional retailer, Contoso, audited with the reference method.
// The prose is the reference audit's own, anonymised, at the density of the delivered document:
//   texts-s0.mjs    part 0, the as-is, ten sections (diagrams in diagrams/s0.mjs)
//   texts-s12.mjs   scenarios 1 and 2, eight sections each (scenario 2 reuses scenario 1's functions)
//   texts-s3.mjs    scenario 3, eight sections
//   this file       header, synthesis, and `target`, which fills the 18 scenario diagrams of scripts/scenarios.mjs
// Build: node <skill>/scripts/build.mjs <skill>/examples/contoso
import s0 from './texts-s0.mjs';
import { s1, s2, CHECKED, PIPELINES, FAMILIES, APIGW } from './texts-s12.mjs';
import s3 from './texts-s3.mjs';

const list = (...items) => ({ t: 'list', items });
const small = html => ({ t: 'small', html });
const para = html => ({ t: 'p', html });
const cards = items => ({ t: 'cards', items });
const e = (a, b) => (b ? `&euro;${a}&ndash;${b}` : `&euro;${a}`);
const P = ['1 &middot; Full on-prem', '2 &middot; Hybrid', '3 &middot; Full cloud'];

// The synthesis only repeats facts already written in the scenarios: the totals are those of each Cost section.
const synthesis = {
  id: 'synthesis', n: 4, badge: 'bs', short: '4 &middot; Synthesis', kicker: 'Synthesis', title: 'The three scenarios side by side',
  thesis: `The three scenarios share the same way to build, deliver and secure apps. What sets them apart is where apps and models run, and so what Contoso must buy, operate and accept on confidentiality.`,
  subs: [
    { title: 'What changes from one scenario to the next', short: 'Comparison', blocks: [{ t: 'table', cls: 'cmp', head: ['', ...P], rows: [
      ['Where apps run', 'Two Kubernetes clusters on 13 Contoso VMs', 'Two Kubernetes clusters on 12 Contoso VMs', 'Azure Container Apps, in a hub-and-spoke landing zone'],
      ['Way to systems and data', 'API gateway in each cluster: the only way to systems, data products and other apps', 'Same as scenario 1', 'API Management in its own spoke: the only way to the data centre, data products and other apps'],
      ['Where models run', 'A local NVIDIA GPU first, then OpenRouter and OpenAI', 'Microsoft Foundry first, then OpenRouter and OpenAI', 'Microsoft Foundry first, then OpenRouter and OpenAI'],
      ['Confidential data', 'Stays in the Contoso data centre', 'Sent to Foundry, EU data zone: protected by contract and region', 'Stays in the Microsoft cloud, EU data zone: protected by contract and region'],
      ['App databases', 'PostgreSQL or MongoDB in containers, with an operator and a persistent volume', 'Same as scenario 1', 'Managed Azure services: PostgreSQL flexible server, DocumentDB'],
      ['If the internet link drops', 'Local models keep answering', 'Apps keep running, but no model answers', 'Apps and models are in the cloud: a site without internet cannot reach them'],
      ['Disaster recovery', 'Rebuild at the recovery site: about one working day', 'Same as scenario 1', 'Three zones; rebuild in a second region: about one working day'],
      ['Charge-back per department', 'To organise', 'To organise', 'Built in: one subscription per department'],
      ['Hardware to buy', `VM capacity ${e('0', '200k')}, GPU host ${e('35', '75k')}`, `VM capacity ${e('0', '170k')}`, 'None'],
      ['Platform team', 'Two to three engineers', 'Two to three engineers', 'One and a half to two engineers'],
      { total: true, cells: ['Build, one-off', e('0.45', '0.85M'), e('0.4', '0.7M'), e('0.3', '0.5M')] },
      { total: true, cells: ['Run, per year', e('0.3', '0.55M'), e('0.3', '0.6M'), e('0.3', '0.6M')] }
    ] }, small(`Amounts repeat the totals of each scenario's Cost section, on the same basis: orders of magnitude excluding VAT, to be replaced by quotes, public prices checked on ${CHECKED}. "To organise" means the scenario has no built-in mechanism: charge-back stays possible, built from the gateway counters and agreed keys.`)] },

    { title: 'What does not change', short: 'Common ground', blocks: [para(`Whichever scenario is chosen, the following foundation is the same. It carries most of the value, and it can start before the hosting choice is made.`), list(
      PIPELINES,
      `<b>Automatic checks on every change.</b> The conformity agent and its rule book, Trivy, CodeRabbit, and the slot machine that plays each user story three times.`,
      `<b>One identity.</b> Entra ID for staff, External ID for outsiders, with MFA. The home-built sign-in service is retired, and the back end checks every request too.`,
      `<b>One stack.</b> React and TypeScript, FastAPI or Node.js, PostgreSQL or MongoDB, one Docker image per service, all brought by the template.`,
      `<b>One AI gateway.</b> It alone holds the provider keys, gives each app a budget and picks the destination from the class of the data.`,
      APIGW.replace('The API gateway in each cluster', 'The API gateway'),
      FAMILIES,
      `<b>One database per app</b>, backed up continuously and restorable alone, to the minute.`
    )] },

    { title: 'Use cases by scenario', short: 'Use cases', blocks: [{ t: 'table', cls: 'cmp', head: ['Use case', ...P], rows: [
      ['ShopAssist for 3,000 to 5,000 sellers', 'Voice through OpenAI; app open to the internet through the DMZ. Size the GPU before launch.', 'Voice on Foundry or OpenAI; same entry as scenario 1.', 'Voice on Foundry or OpenAI; public entry with a WAF. Reserved capacity once the volume is known.'],
      ['Lease and contract analysis', 'Local NIM chat and vision: documents never leave the data centre.', 'Foundry only, EU data zone: contract and region, not location.', 'Foundry only, EU data zone, private path.'],
      ['ContentStudio content generation', 'OpenRouter for image and video, budget per app.', 'Foundry for images, OpenRouter for video.', 'Foundry for images, OpenRouter for video.'],
      ['Apps vibe-coded by business teams', 'Template, two pipelines, conformity agent: the same in the three scenarios.', 'Same', 'Same']
    ] }] },

    { title: 'Decisions and points to confirm', short: 'Decisions', blocks: [para(`These points come from the scenario sections. They decide the choice or the estimate, and are worth settling early.`), cards([
      ['One Entra app registration per app', `The three scenarios create one Entra app registration per app, which the Azure team has not allowed so far.`],
      ['API gateway product (scenarios 1 and 2)', `An open-source gateway (Kong Gateway, Gravitee, Apache APISIX) or the MuleSoft platform the product team already uses. Choose with the integration team; the governance rules are the same.`],
      ['Hypervisor (scenario 1)', `It decides GPU support: NVIDIA AI Enterprise does not list Proxmox.`],
      ['GPU validation (scenario 1)', `Two NIM services on one GPU are not documented by NVIDIA: prove it on the real card before purchase.`],
      ['Shared cluster (scenarios 1 and 2)', `Internal and external apps share the production cluster. The security team must accept it, or a third cluster is needed.`],
      ['App exposure (scenario 3)', `Each app has a protected public address. If security wants internal apps unreachable from outside, a private entry is needed.`],
      ['Microsoft contract (scenario 3)', `Splitting shared costs assumes an Enterprise Agreement or a Microsoft Customer Agreement.`],
      ['GitLab hosting (scenario 3)', `GitLab.com stores code in the United States. To keep code in Europe, GitLab runs on a VM in the common spoke.`],
      ['Snowflake account (scenario 3)', `Its cloud and region decide whether the path to Snowflake can stay private.`]
    ])] },

    { title: 'Recommendation', short: 'Recommendation', blocks: [{ t: 'story', paras: [
      `<b>Start the common ground now.</b> The template, the two pipelines, the conformity agent, Entra sign-in and the AI gateway do not depend on where the apps run. They remove most of the weak points of the as-is, and they make any later move a redeployment rather than a rewrite.`,
      `<b>Move production off the end-of-life host first.</b> Whatever the scenario, the first apps to migrate are the ones that cannot survive its shutdown: ShopAssist and the apps that share its database.`,
      `<b>Choose scenario 2 if Contoso accepts that confidential documents are protected by Microsoft's contract and the EU data zone</b>, rather than by staying in the data centre: it is scenario 1 without a GPU to buy, size and run. <b>Choose scenario 1 if leases and HR files must never leave the building.</b> Scenario 3 fits once the Azure team allows one app registration per app and the security team accepts public, protected app addresses.`,
      `<b>Decide next:</b> the confidentiality rule for leases and HR files, the hypervisor of the main data centre, and whether external apps may share a cluster with internal ones.`
    ] }] }
  ]
};

export default {
  lang: 'en', file: 'contoso-architecture-audit.html',
  title: 'Contoso AI Platform Audit',
  eyebrow: 'Contoso Retail &middot; AI platform &middot; Architecture audit',
  h1: 'Target architecture of the AI platform',
  lede: `This document presents the AI platform as it runs today, then three target scenarios: full on-prem, hybrid and full cloud. Each scenario is described the same way, in eight sections, so they compare at a glance. A synthesis puts them side by side at the end.`,
  read: [
    `<b>How to read this document.</b> Part 0 describes the as-is: what runs, how it is delivered, and the weak points to address. Parts 1 to 3 each describe one target scenario, always in the same order: overview, hosting, inference, CI/CD, data, software stack, cost, advantages and drawbacks.`,
    `Diagrams and the technical terms in common use (cluster, pipeline, landing zone, gateway) stay in English, to match the vendors' documentation and the teams' vocabulary.`
  ],
  legend: [['on', 'Contoso hardware'], ['k8', 'Kubernetes cluster or Container Apps environment'], ['az', 'Microsoft cloud'], ['sn', 'Snowflake'], ['ex', 'Outside service, or to confirm'], ['stp', 'Step described in the text', '1'], ['stp w', 'Current weak point', 'A']],
  foot: `Azure icons are Microsoft's official architecture icons. Other logos belong to their owners and only identify the products named. Vendor information was checked on ${CHECKED}. The as-is draws on workshops with the BI, e-commerce, product, platform and stores teams.`,
  target: {
    client: 'Contoso', domain: 'ai.contoso.com',
    staff: ['Contoso staff', 'office network or VPN'], externals: ['Sellers, suppliers', 'internet'],
    master: { sources: [['sap', 'SAP'], ['diamond', 'PIM'], ['salesforce', 'Commerce Cloud'], ['store', 'Tills'], ['users', 'CRM']] },
    sites: { dc: 'Contoso data centre', hq: 'Contoso headquarters', dr: 'Contoso recovery site' },
    usage: 'Today the apps use about 200 GB on one server.',
    apps: { count: '20 to 30', examples: ['ShopAssist', 'ContentStudio'] },
    departments: ['Retail', 'Marketing'], systems: [['sap', 'SAP'], ['diamond', 'PIM'], ['store', 'Tills']]
  },
  parts: [s0, s1, s2, s3, synthesis]
};
