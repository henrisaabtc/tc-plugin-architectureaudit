// Worked example: the reference AI platform audit, condensed from the delivered document.
// Read it as the model of tone, structure and density. Build it with:
//   node <skill>/scripts/build.mjs <skill>/examples/contoso
// Part 0 is the as-is (diagrams in diagrams/s0.mjs). Parts 1 to 3 are the three scenarios, whose
// diagrams come from the templates (scripts/scenarios.mjs) filled with `target`. Part 4 is the synthesis.
const fig = (id, cap) => ({ t: 'fig', id, cap });
const list = (...items) => ({ t: 'list', items });
const steps = (...items) => ({ t: 'steps', items });
const warn = (...items) => ({ t: 'steps', warn: true, items });
const small = html => ({ t: 'small', html });
const para = html => ({ t: 'p', html });
const cards = items => ({ t: 'cards', items });
const two = (pro, con) => ({ t: 'two', cols: [{ cls: 'pro', h: 'Advantages', items: pro }, { cls: 'con', h: 'Drawbacks', items: con }] });
const e = (a, b) => (b ? `&euro;${a}&ndash;${b}` : `&euro;${a}`);
const NONE = '&mdash;';
const CHECKED = '30 November 2026';
const costTable = rows => ({ t: 'table', cls: 'cost', head: ['Cost line', 'Build, one-off', 'Run, per year', 'What it covers'], rows });
const BASIS = `Order of magnitude, excluding VAT, to be replaced by quotes. Engineering is counted at &euro;900 a day and one platform engineer at &euro;110k to &euro;120k a year, fully loaded. Hardware, licence and token lines use public prices checked on ${CHECKED}. Not included: Snowflake, the seats for Claude Code and Codex, and what Contoso already pays Microsoft.`;
const TITLES = [['The scenario on one page', 'Overview'], ['Compute and network', 'Compute'], ['Inference', 'Inference'], ['CI/CD', 'CI/CD'], ['Data', 'Data'], ['Software and identity', 'Software'], ['Cost: build and run', 'Cost'], ['Advantages and drawbacks', 'Pros and cons']];
const subs = (blocks, titles = {}) => TITLES.map((t, i) => ({ title: titles[i] || t[0], short: t[1], blocks: blocks[i] }));

// ---------------------------------------------------------------- shared paragraphs (scenarios read the same way)
const PIPELINES = `<b>One GitLab project per app, two pipelines.</b> One pipeline delivers to development on every change. The other delivers to production when the owner tags a version.`;
const FAMILIES = `<b>Two families of data.</b> Contoso master data stays in Snowflake: apps read it and never copy it. Each app keeps its own data in its own PostgreSQL or MongoDB database.`;
const cicdBlocks = (s, cloud) => [fig(s + '-cicd'), list(
  `<b>One project, one monorepo.</b> Each app has one GitLab project, created from the Contoso template. Front end, back end, deployment, documentation and tests live together.`,
  `<b>Dev pipeline.</b> It runs on every merge request and on every merge. It reviews, scans, builds and tests the change, then delivers it to development.`,
  `<b>Conformity review.</b> A Contoso agent reads the change against a versioned rule book: sign-in, authorisation, tech stack, data, models, secrets, container, documentation. A blocking finding stops the pipeline, and the agent proposes the fix.`,
  `<b>Slot machine.</b> An AI verdict is a draw, not a proof, so every test is drawn three times. A story passes only when all three runs pass. A split result goes to a person.`,
  `<b>Prod pipeline.</b> It runs when the owner tags a version. The tested image is promoted, never rebuilt, and scanned again. An agent writes the release note. The owner approves, with IT for external apps.`,
  cloud ? `<b>Secrets.</b> One Key Vault per app and per environment, read by the container app with its managed identity.` : `<b>Secrets.</b> Sealed files that only the target cluster can open into Kubernetes Secrets. No pipeline holds a cluster key: each cluster pulls its own changes with Flux.`
), small(`Checked on ${CHECKED}. Required approvals and protected environments need GitLab Premium. Trivy and its vulnerability database run from copies pinned by digest.`)];
const dataBlocks = (s, cloud) => [fig(s + '-data'), { t: 'two', cols: [
  { h: 'Family 1 &middot; Contoso master data', items: [`<b>Snowflake holds the single copy</b> of shared data: tills, CRM, supply, products.`, `<b>Apps read data products</b>, never raw tables.`, `<b>Access by role.</b> One read-only role per app. Every read is logged.`, `<b>No app writes to Snowflake.</b> A correction goes to the source system through its API.`] },
  { h: 'Family 2 &middot; App-specific data', items: [`<b>PostgreSQL by default, MongoDB when the app stores documents.</b> Nothing else.`, cloud ? `<b>One managed database per app</b>, in the spoke of the app, on a private endpoint.` : `<b>One database per app</b>, run as a container by an operator, with a replica on another worker VM and its data in a persistent volume.`, `<b>Backup.</b> One app can be restored alone, to a chosen minute.`] }
] }];
const softwareBlocks = s => [fig(s + '-software'), list(
  `<b>Three accepted choices.</b> React with TypeScript in front. FastAPI in Python, or Node.js in TypeScript, behind. PostgreSQL or MongoDB for data. One Docker image per service.`,
  `<b>Why so few.</b> These are the stacks that coding assistants write best, and one stack means one template, one pipeline and one rule book.`,
  `<b>Sign-in before any app code runs</b>, with Entra ID for staff and External ID for outsiders. Contoso stores no password, and the home-built sign-in service is retired.`,
  `<b>The back end is authenticated too.</b> The API checks the signed token and the role on every request.`
)];

const s0 = {
  id: 's0', n: 0, badge: 'b0', short: '0 &middot; As-is', kicker: 'Starting point', title: 'The platform today',
  thesis: `What runs today, layer by layer. This portrait combines the Ops dashboard and auth-service screens, the first notes and five workshops with the BI, e-commerce, product, platform and stores teams. Everything drawn dashed is still to confirm.`,
  subs: [
    { title: 'Overview', short: 'Overview', blocks: [fig('s0-arch', `One server carries the whole AI platform, and apps call models in five different places. Red letters point to the weak points in 0.7.`), para('Blue numbers follow a request through the diagram.'), steps(
      `Users reach <b>ai.contoso.com</b> from the internal network or the VPN. Nothing is exposed to the internet, which is a problem for store sellers.`,
      `Traefik routes by path, for example /shopassist/. About 20 apps run this way in about 100 containers.`,
      `Apps send the user to the in-house <b>auth-service</b>. Entra SSO was connected just before the workshop; e-mail and password remain as a fallback.`,
      `Every app shares one PostgreSQL and one Redis on the same server, and writes media to its local disks.`,
      `Embedding Gemma and background removal run on the CPU of the server, which has no GPU.`,
      `Local language models run on the <b>DGX Spark</b> at headquarters, which is also the development server.`,
      `ShopAssist calls Azure for voice and Mistral; ContentStudio calls Google and OpenAI directly. Models are called from five places.`,
      `Product data is synchronised from the PIM every two hours. The platform has no access to Snowflake.`)] },
    { title: 'Compute and network', short: 'Compute', blocks: [fig('s0-compute'), list(
      `<b>Production</b> runs on a former SAP development server at HostCo: 20 cores, 1.5 TB of memory of which about 200 GB used, no GPU, Docker with no orchestrator.`,
      `<b>The server is at end of life.</b> Up for 600 days, two of three volumes 87 to 90% full, shutdown planned within months.`,
      `<b>Network.</b> One host name, internal network or VPN only. No DMZ entry for external users.`)] },
    { title: 'Inference', short: 'Inference', blocks: [{ t: 'table', cls: 'vm', head: ['Where', 'What runs or is called', 'Used by'], rows: [
      ['Production server CPU', 'Embedding Gemma, background removal', 'Search, image apps'], ['DGX Spark', 'Local language models', 'Leases app, content apps'], ['Azure', 'Speech, Mistral Small on Foundry', 'ShopAssist'], ['Google', 'Gemini, images and video', 'ContentStudio'], ['OpenAI', 'Images', 'ContentStudio']] },
      small(`Five places, five sets of keys, no budget per app and no common gateway. Token spend cannot be read per app.`)] },
    { title: 'CI/CD', short: 'CI/CD', blocks: [fig('s0-cicd'), steps(
      `One person writes the code and pushes it to <b>Bitbucket</b>.`, `Bitbucket Pipelines run on a single CI/CD virtual machine with four runners.`, `The image is built once per processor type: x86 for production, ARM for the DGX Spark.`,
      `A deployment job sends the image to the target machine and starts it, injecting secrets at launch.`, `Development deployments land on the DGX Spark.`, `Production deployments land on the single production server, with no acceptance step in between.`)] },
    { title: 'Data', short: 'Data', blocks: [list(`<b>One central PostgreSQL</b> for every app, over 200 GB, no replica, on spinning disks.`, `<b>Product data</b> is copied from the PIM every two hours: a second master of product data.`, `<b>No access to Snowflake</b>, where the BI team keeps tills, CRM and SAP data.`)] },
    { title: 'Software and identity', short: 'Software', blocks: [list(`<b>Stacks</b>: mostly Python and React, some Laravel and Vue in other teams.`, `<b>Identity</b>: the in-house auth-service holds local accounts, passwords, app permissions and scopes. Entra SSO has just been connected.`)] },
    { title: 'Weak points, by risk', short: 'Weak points', blocks: [para('Each letter is drawn on the diagrams. The order is the order of risk.'), warn(
      `<b>Models in five places</b>, with five sets of keys and no budget per app.`, `<b>One entry, internal only</b>: store sellers cannot reach the apps.`, `<b>Home-built sign-in</b> with local passwords.`, `<b>Local disks 87 to 90% full</b>, holding media of every app.`,
      `<b>No orchestrator</b>: about 100 containers started by hand.`, `<b>Production depends on the DGX Spark</b>, a development box.`, `<b>The production server is at end of life</b>, with no acceptance environment.`,
      `<b>One shared database</b> with no replica: one app can stop every app.`, `<b>No access to Snowflake</b>: apps copy master data.`, `<b>Ops dashboard is the only monitoring</b>.`, `<b>One person</b> builds and ships everything.`)] },
    { title: 'What the teams asked for', short: 'Priorities', blocks: [{ t: 'table', cls: 'vm', head: ['Use case or need', 'Team', 'What it needs from the platform'], rows: [
      ['ShopAssist for 5,000 sellers', 'Platform', 'Internet access, voice in real time, scale'], ['Lease and contract analysis', 'Platform', 'Confidential documents stay in-house'], ['ContentStudio content generation', 'Marketing', 'Image and video models, budget per app'], ['Vibe-coded apps by business teams', 'All', 'A safe way from a laptop to production']] }] }
  ]
};

const s1 = {
  id: 's1', n: 1, badge: 'b1', short: '1 &middot; Full on-prem', kicker: 'Scenario 1', title: 'Full on-prem',
  thesis: `Everything Contoso builds runs on Contoso virtual machines, in two Kubernetes clusters. Models run first on one NVIDIA GPU that Contoso owns; OpenRouter and OpenAI serve what Contoso does not host. GitLab delivers every app through two pipelines.`,
  subs: subs([
    [fig('s1-arch'), list(`<b>Two clusters, thirteen virtual machines</b>, on Contoso's existing virtualisation platform.`, `<b>Two entries, one identity.</b> Staff come in from the office network or the VPN, outsiders through a reverse proxy in the DMZ. Everyone signs in with Microsoft Entra.`, `<b>Local models first.</b> One GPU VM runs a chat model and a vision model. Confidential data stays local.`, PIPELINES, FAMILIES)],
    [fig('s1-compute'), cards([['Clusters', 'Kubernetes (RKE2), the same version in both. One namespace per app, closed to the others.'], ['Network', 'One perimeter firewall. Internet users reach a reverse proxy with a WAF in the DMZ. Outbound traffic is denied except a short list.'], ['Storage and backup', 'Volumes replicated with Longhorn. Change logs to object storage every few minutes. One restore tested every month.'], ['Recovery and growth', 'Backups and GitLab copied to the recovery site; rebuild in one working day. More capacity means one more worker VM.']])],
    [fig('s1-inference'), { t: 'table', cls: 'vm', head: ['Need', 'Place', 'Why'], rows: [['Confidential documents', 'Local, NIM chat', 'The request never leaves the data centre.'], ['Everyday assistants', 'Local first, then outside', 'No token bill; outside absorbs the peaks.'], ['Image and video generation', 'OpenRouter', 'Models Contoso cannot host.'], ['Voice in real time', 'OpenAI', 'Needs a hosted model.']] }, small(`Checked on ${CHECKED}. Two NIM services on one GPU is not covered by NVIDIA's documentation: prove the split on the real card before purchase.`)],
    cicdBlocks('s1'), dataBlocks('s1'), softwareBlocks('s1'),
    [costTable([['Capacity for the 13 virtual machines', e('0', '200k'), e('15', '30k'), 'Nothing to buy if the virtualisation platform has room.'], ['GPU host with one GPU', e('35', '75k'), e('4', '8k'), 'One 2U server with room for two cards, one 96 GB card.'], ['Platform set-up', e('185', '250k'), NONE, 'About 205 to 275 days.'], ['Template, pipelines and agents', e('90', '125k'), 'in the team', 'About 100 to 140 days.'], ['Migration of the 20 to 30 apps', e('90', '135k'), NONE, 'About 5 days per app.'], ['Licences', NONE, e('20', '50k'), 'GitLab Premium, CodeRabbit, NVIDIA AI Enterprise.'], ['Model tokens', NONE, e('15', '100k'), 'OpenRouter and OpenAI.'], ['Platform team', NONE, e('220', '360k'), 'Two to three engineers with on-call.'], { total: true, cells: ['Total', e('0.45', '0.85M'), e('0.3', '0.55M'), 'Of which hardware: &euro;35k to &euro;275k.'] }]), small(BASIS)],
    [two([`Apps, data and everyday models stay on Contoso hardware.`, `Predictable cost: local inference has no token bill.`, `An open stack that can move to scenario 2 or 3 later.`], [`One GPU is one point of failure and a hard ceiling.`, `Contoso operates everything: two to three engineers, and the infrastructure team has not run containers yet.`, `Recovery is a rebuild at the second site: about one working day.`])]
  ], { 2: 'Inference: NVIDIA on-prem, OpenRouter and OpenAI outside' })
};

const s2 = {
  id: 's2', n: 2, badge: 'b2', short: '2 &middot; Hybrid', kicker: 'Scenario 2', title: 'Hybrid',
  thesis: `Exactly scenario 1, with one difference: no model runs on Contoso hardware. Every model call goes out to three token providers: Microsoft Foundry, OpenRouter and OpenAI. There is no GPU to buy.`,
  subs: subs([
    [fig('s2-arch'), list(`<b>Two clusters, twelve virtual machines</b>, as in scenario 1 without the GPU worker.`, `<b>Every model call goes out</b>, through the AI gateway: Microsoft Foundry first, then OpenRouter and OpenAI.`, PIPELINES, FAMILIES)],
    [fig('s2-compute'), para('Identical to scenario 1, without the GPU host and the GPU worker.')],
    [fig('s2-inference'), list(`<b>Foundry is the default place</b> and the only one for confidential data, deployed in the EU data zone.`, `<b>If the internet link stops, no model answers.</b> The apps keep running.`)],
    cicdBlocks('s2'), dataBlocks('s2'), softwareBlocks('s2'),
    [costTable([['Capacity for the 12 virtual machines', e('0', '170k'), e('15', '30k'), 'As scenario 1, without the GPU worker.'], ['Platform set-up and agents', e('260', '350k'), NONE, 'As scenario 1, without the NVIDIA stack.'], ['Migration and training', e('120', '185k'), NONE, 'About 5 days per app.'], ['Model tokens', NONE, e('30', '150k'), 'Foundry, OpenRouter, OpenAI.'], ['Platform team and licences', NONE, e('235', '400k'), 'Two to three engineers.'], { total: true, cells: ['Total', e('0.4', '0.7M'), e('0.3', '0.6M'), 'No fixed Azure bill: Foundry is paid per token.'] }]), small(BASIS)],
    [two([`No GPU to buy, run or size in advance.`, `The strongest models, paid per use.`], [`Confidential data leaves the data centre, protected by contract and region.`, `No model answers without the internet.`])]
  ])
};

const s3 = {
  id: 's3', n: 3, badge: 'b3', short: '3 &middot; Full cloud', kicker: 'Scenario 3', title: 'Full cloud',
  thesis: `Everything Contoso builds runs in one Azure landing zone, with no server and no cluster to operate. Each department has its own spoke, which is its own subscription and its own bill. Every app is one container app on its own address.`,
  subs: subs([
    [fig('s3-arch'), list(`<b>One landing zone, hub and spokes</b>, in France Central.`, `<b>One container app per app</b>, on its own address under ai.contoso.com.`, `<b>Foundry first</b>, then OpenRouter and OpenAI, through one AI gateway.`, PIPELINES, FAMILIES)],
    [fig('s3-compute'), cards([['Hub', 'One public entry with a WAF, one firewall for the way out, one site link.'], ['Spokes', 'One per department, plus a common spoke and an API gateway spoke.'], ['Recovery', 'Three zones in the region; backups copied to a second region.']])],
    [fig('s3-inference'), list(`<b>No model runs on a machine Contoso operates.</b>`, `<b>The cost of models reaches the right department</b>, from the gateway counters to a monthly statement.`)],
    cicdBlocks('s3', true), dataBlocks('s3', true), softwareBlocks('s3'),
    [costTable([['Landing zone and platform set-up', e('150', '220k'), NONE, 'Hub, spokes, policies, templates.'], ['Template, pipelines and agents', e('90', '125k'), 'in the team', 'As scenarios 1 and 2.'], ['Migration of the apps', e('60', '110k'), NONE, 'About 3 to 4 days per app.'], ['Azure run', NONE, e('30', '55k'), 'Fixed part of the platform.'], ['Model tokens', NONE, e('30', '150k'), 'Foundry, OpenRouter, OpenAI.'], ['Platform team', NONE, e('165', '240k'), 'One and a half to two engineers.'], { total: true, cells: ['Total', e('0.3', '0.5M'), e('0.3', '0.6M'), 'No hardware. The rest follows usage and is re-billed per department.'] }]), small(BASIS)],
    [two([`Nothing to rack, patch or size in advance.`, `One bill per department, by design.`], [`Apps and models depend on the internet link of each site.`, `Spend follows usage: it needs budgets and a monthly review.`])]
  ], { 1: 'Landing zone and Container Apps' })
};

const synth = {
  id: 'synthesis', n: 4, badge: 'bs', short: '4 &middot; Synthesis', kicker: 'Synthesis', title: 'The three scenarios side by side',
  thesis: `The three scenarios share the same way to build, deliver and secure apps. What differs is where apps and models run, and so what Contoso must buy, operate and accept on confidentiality.`,
  subs: [
    { title: 'What changes from one scenario to the next', short: 'Comparison', blocks: [{ t: 'table', cls: 'cmp', head: ['', '1 &middot; Full on-prem', '2 &middot; Hybrid', '3 &middot; Full cloud'], rows: [
      ['Where apps run', 'Two Kubernetes clusters on 13 Contoso VMs', 'Two Kubernetes clusters on 12 Contoso VMs', 'Azure Container Apps, in a landing zone'],
      ['Where models run', 'A local NVIDIA GPU first', 'Microsoft Foundry first', 'Microsoft Foundry first'],
      ['Confidential data', 'Stays in the Contoso data centre', 'Sent to Foundry, EU data zone', 'Stays in the Microsoft cloud, EU data zone'],
      ['Platform team', 'Two to three engineers', 'Two to three engineers', 'One and a half to two engineers'],
      { total: true, cells: ['Build, one-off', e('0.45', '0.85M'), e('0.4', '0.7M'), e('0.3', '0.5M')] },
      { total: true, cells: ['Run, per year', e('0.3', '0.55M'), e('0.3', '0.6M'), e('0.3', '0.6M')] }] }] },
    { title: 'What does not change', short: 'Common ground', blocks: [list(PIPELINES, `<b>One identity.</b> Entra ID and External ID, with MFA.`, `<b>One stack</b>, brought by the template.`, `<b>One AI gateway</b>, the only holder of provider keys.`, FAMILIES)] },
    { title: 'Decisions and points to confirm', short: 'Decisions', blocks: [cards([['One Entra app registration per app', 'Not allowed by the Azure team so far.'], ['Hypervisor (scenario 1)', 'It decides the GPU support: NVIDIA AI Enterprise does not list Proxmox.'], ['Shared cluster (scenarios 1 and 2)', 'Internal and external apps share production. Security must accept it.']])] },
    { title: 'Recommendation', short: 'Recommendation', blocks: [{ t: 'story', paras: [`<b>Start with the common ground now</b>: template, pipelines, AI gateway and Entra sign-in do not depend on the hosting choice.`, `<b>Choose scenario 2 if Contoso accepts Foundry's contractual protection for confidential data</b>, and scenario 1 if leases and HR files must never leave the data centre.`] }] }
  ]
};

export default {
  lang: 'en', file: 'contoso-architecture-audit.html',
  title: 'Contoso AI Platform Audit',
  eyebrow: 'Contoso Retail &middot; AI platform &middot; Architecture audit',
  h1: 'AI platform: as-is and three target architectures',
  lede: `The AI platform as it runs today, then three target scenarios: full on-prem, hybrid and full cloud. Each scenario is described the same way, in eight sections, so they compare at a glance.`,
  read: [`<b>How to read this document.</b> Part 0 is the as-is, layer by layer, with its weak points. Parts 1 to 3 are the scenarios, always in the same order: overview, compute and network, inference, CI/CD, data, software and identity, cost, advantages and drawbacks. Part 4 puts them side by side.`],
  legend: [['on', 'Contoso hardware'], ['k8', 'Kubernetes cluster or Container Apps environment'], ['az', 'Microsoft cloud'], ['sn', 'Snowflake'], ['ex', 'Outside service, or to confirm'], ['stp', 'Step of a flow', '1'], ['stp w', 'Weak point', 'A']],
  foot: `Azure icons are Microsoft's official architecture icons. Other logos belong to their owners and only identify the products named. Vendor information checked on ${CHECKED}.`,
  target: {
    client: 'Contoso', domain: 'ai.contoso.com',
    staff: ['Contoso staff', 'office network or VPN'], externals: ['Sellers, suppliers', 'internet'],
    master: { sources: [['sap', 'SAP'], ['diamond', 'PIM'], ['salesforce', 'Commerce Cloud'], ['store', 'Tills'], ['users', 'CRM']] },
    sites: { dc: 'Contoso data centre', hq: 'Contoso headquarters', dr: 'Contoso recovery site' },
    apps: { count: '20 to 30', examples: ['ShopAssist', 'ContentStudio'] },
    departments: ['Retail', 'Marketing'], systems: [['sap', 'SAP'], ['diamond', 'PIM'], ['store', 'Tills']]
  },
  parts: [s0, s1, s2, s3, synth]
};
