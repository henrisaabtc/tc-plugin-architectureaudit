// Reference prose, anonymised: the scenarios 1 and 2 of the Contoso example, at the density of the delivered document.
// Generated from the reference audit; edit freely. Block helpers are the same as in audit.mjs.
// All prose of the v3 document: the simplified scenarios, the same eight sections in each.
// Scenarios 1 and 2 are written here. Scenario 2 is scenario 1 without local inference, so the
// sections that do not change are built by the same functions. Scenario 3 lives in texts-s3.mjs.
const fig = id => ({ t: 'fig', id });
const list = (...items) => ({ t: 'list', items });
const small = html => ({ t: 'small', html });
const para = html => ({ t: 'p', html });
const e = (a, b) => (b ? `&euro;${a}&ndash;${b}` : `&euro;${a}`);
const NONE = '&mdash;';
const CHECKED = '30 November 2026';
const BASIS = `Order of magnitude, excluding VAT, to be replaced by quotes. Engineering is counted at &euro;900 a day and one platform engineer at &euro;110k to &euro;120k a year, fully loaded. Hardware, licence and token lines use public prices checked on ${CHECKED}. Not included: Snowflake, the seats for Claude Code and Codex, and what Contoso already pays Microsoft.`;

// The production GPU of scenario 1, in one place. Figures checked on CHECKED; change them here if the card changes.
const GPU = {
  card: 'An NVIDIA RTX PRO 6000 Blackwell Server Edition',
  mem: '96 GB',
  vs: 'A public test on a 35-billion-parameter model shows two to four times the output of a DGX Spark when several requests run at once.',
  host: e('35', '75k'),
  totalBuild: e('0.45', '0.85M'),
  totalNote: 'Of which hardware: &euro;35k to &euro;275k, depending on the room left on the virtualisation platform.'
};

const TITLES = [
  ['The scenario on one page', 'Overview'],
  ['Kubernetes and virtual machines', 'Kubernetes and VMs'],
  ['Inference: NVIDIA on-prem, OpenRouter and OpenAI outside', 'Inference'],
  ['CI/CD: one GitLab project per app, two pipelines', 'CI/CD'],
  ['Data: Contoso master data and app data', 'Data'],
  ['Software stack', 'Software'],
  ['Cost: build and run', 'Cost'],
  ['Advantages and drawbacks', 'Pros and cons']
];
// over: section titles that differ in one scenario, by index
const subs = (blocks, over = {}) => TITLES.map((t, i) => ({ title: over[i] || t[0], short: t[1], blocks: blocks[i] }));
const costTable = rows => ({ t: 'table', cls: 'cost', head: ['Cost line', 'Build, one-off', 'Run, per year', 'What it covers'], rows });

// ---------------------------------------------------------------- What scenarios 1 and 2 share
const ENTRIES = `<b>Two entries, one identity.</b> Staff come in from the office network or the VPN. Sellers and suppliers come in from the internet, through a reverse proxy in the DMZ. Everyone signs in with Microsoft Entra.`;
const PIPELINES = `<b>One GitLab project per app, two pipelines.</b> One pipeline delivers to development on every change. The other delivers to production when the owner tags a version.`;
const APIGW = `<b>One door to systems and data.</b> Apps never call a system, another app or Snowflake directly. The API gateway in each cluster publishes one governed API per system and per data product. Each app has its own subscription, approved by the API owner, with scopes, quotas and a log of every call. Only the gateway holds the credentials of the systems.`;
const FAMILIES = `<b>Two families of data.</b> Contoso master data stays in Snowflake: apps read it through the API gateway and never copy it. Each app keeps its own data in its own PostgreSQL or MongoDB database.`;
const SAME = 'Identical to scenario 1.';
const intro = text => (text ? [para(text)] : []);

// p.gpu: true when the production cluster has a GPU worker. p.count: the number of VMs, in a word.
const k8sCards = p => ({ t: 'cards', items: [
  ['Clusters', `Kubernetes (the RKE2 distribution), the same version in both. Development: one control-plane VM and two workers. Production: ${p.gpu ? 'three control-plane VMs, three workers and one GPU worker' : 'three control-plane VMs and three workers'}. One namespace per app, closed to the others by default.`],
  ['Virtual machines', `${p.count[0].toUpperCase() + p.count.slice(1)} VMs built from one base template. A patch is a new template and a rolling replacement, not ${p.count} systems kept by hand. The three control-plane VMs of production never share a host.`],
  ['Network', `One perimeter firewall. Staff reach the internal address of the production cluster. Internet users reach a reverse proxy with a web application firewall in the DMZ, which forwards to a separate external address. Outbound traffic is denied except a short list of named services.`],
  ['Storage and backup', `Volumes are replicated across the worker VMs with Longhorn, so a database survives the loss of one VM. Database change logs go to object storage every few minutes, with a full copy daily and 30 days kept. One restore is tested every month.`],
  ['Recovery and growth', `Backups and GitLab are copied to Contoso's recovery site. If the main site is lost, production is rebuilt there from Git and the data restored: one working day, with a drill twice a year. More capacity means one more worker VM, then one more host.`]
] });
const vmTable = p => ({ t: 'table', cls: 'vm', head: ['Virtual machine', 'Count', 'Starting size', 'Role'], rows: [
  ['Production, control plane', '3', '4 vCPU, 16 GB, 100 GB disk', 'Runs Kubernetes itself. One per host, so one host can fail.'],
  ['Production, worker', '3', '16 vCPU, 128 GB, 1 TB disk', 'Runs the apps, their databases and the gateways.'],
  ...(p.gpu ? [['Production, GPU worker', '1', `16 vCPU, 128 GB, 1 TB disk, one ${GPU.mem} GPU`, 'Runs the models. The GPU belongs to this VM alone.']] : []),
  ['Development, control plane', '1', '4 vCPU, 16 GB, 100 GB disk', 'One is enough: if it stops, apps in development keep running.'],
  ['Development, worker', '2', '8 vCPU, 64 GB, 300 GB disk', 'Runs every app in development, and the test slots.'],
  ['GitLab', '1', '8 vCPU, 32 GB, 500 GB disk', 'Projects, pipelines and the image registry.'],
  ['GitLab runner', '2', '8 vCPU, 32 GB, 200 GB disk', 'One runs the dev pipeline, one runs the prod pipeline.'],
  { total: true, cells: ['Total', p.total, p.capacity, 'Starting points, to re-size after the app inventory. Today the apps use about 200 GB of memory on one server.'] }
] });

const cicdBlocks = (sid, note) => [...intro(note), fig(`${sid}-cicd`), list(
  `<b>One project, one monorepo.</b> Each app has one GitLab project, created from the Contoso template. Front end, back end, deployment values, documentation and tests live together. The <code>docs</code> folder is written for people and for coding assistants.`,
  `<b>Dev pipeline.</b> It runs on every merge request and on every merge. It reviews, scans, builds and tests the change, then delivers it to the development cluster.`,
  `<b>Conformity review.</b> A Contoso agent reads the change against a versioned rule book: sign-in, authorisation, tech stack, data, models, secrets, container, documentation. A blocking finding stops the pipeline, and the agent proposes the fix.`,
  `<b>Vulnerability check.</b> Trivy scans libraries, images, manifests and secrets. CodeRabbit reviews the code and runs its own security checkers. CodeRabbit is a cloud service: the change leaves the data centre for that review, through an outbound tunnel.`,
  `<b>Slot machine.</b> An AI verdict is a draw, not a proof, so every test is drawn three times. The change runs in a throw-away test slot, and AI test agents play each user story in a real browser. A story passes only when all three runs pass. A split result goes to a person. Ordinary unit tests run first and stay the floor.`,
  `<b>Prod pipeline.</b> It runs when the owner tags a version. The tested image is promoted, never rebuilt, and scanned again. An agent writes the release note from the merged changes. The owner approves, with IT for external apps. The production cluster then pulls the version, and rolls back by itself if the health checks fail.`,
  `<b>Names, versions, secrets.</b> Every image is named <code>registry/apps/app/service:version</code>, and a release is the tested image under a new tag. Secrets are sealed files that only the target cluster can open into Kubernetes Secrets. No pipeline holds a cluster key.`
), small(`Checked on ${CHECKED}. GitLab advises against deploying to production by pushing from a pipeline, so each cluster pulls its own changes with Flux. Required approvals and protected environments need GitLab Premium. Sealed files use the Sealed Secrets controller. Trivy and its vulnerability database run from copies kept in the GitLab registry and pinned by digest: in March 2026, attackers replaced official Trivy releases for several hours.`)];

const dataBlocks = (sid, note) => [...intro(note), fig(`${sid}-data`), { t: 'two', cols: [
  { h: 'Family 1 &middot; Contoso master data', items: [
    `<b>Snowflake holds the single copy</b> of shared data: tills, CRM, supply, products. SAP, the PIM, Commerce Cloud and the tills feed it.`,
    `<b>Apps read data products through the API gateway</b>: the marts and semantic views published by the BI team, each one exposed as a governed API. Never raw tables, never a direct connection.`,
    `<b>Access by subscription.</b> Each app subscribes to the data-product APIs it needs, and the data owner approves. The gateway reads Snowflake with one read-only role, whose key is a Kubernetes Secret of the gateway alone: no app holds a Snowflake credential. People read with their own rights. Every read is logged, at the gateway and in Snowflake.`,
    `<b>No app writes to Snowflake.</b> A correction goes to the source system through the API gateway, and comes back by the normal load.`,
    `<b>One change from today.</b> The platform team feeds its own copy of the product data from the PIM. That copy stops being a master: product data is read from Snowflake, and the search app keeps only its index.`
  ] },
  { h: 'Family 2 &middot; App-specific data', items: [
    `<b>PostgreSQL by default, MongoDB when the app stores documents.</b> Nothing else.`,
    `<b>One database per app</b>, run as a container by an operator, with a replica on another worker VM.`,
    `<b>The data lives in a persistent volume</b>: not in the container, and not on one machine's disk.`,
    `<b>Backup.</b> The change log is archived every few minutes to object storage, with a copy at Contoso's recovery site. One app can be restored alone, to a chosen minute.`,
    `<b>Only what the app creates.</b> Master data is read from Snowflake. An app may keep a search index of it, never a second master.`
  ] }
] }, small(`PostgreSQL runs with the CloudNativePG operator. MongoDB runs with the Percona operator, because MongoDB's own free operator has no built-in backup. Object storage is an S3-compatible service on Contoso storage, to choose with the infrastructure team. Checked on ${CHECKED}.`)];

const softwareBlocks = (sid, note) => [...intro(note), fig(`${sid}-software`), list(
  `<b>Three accepted choices.</b> React with TypeScript in front. FastAPI in Python, or Node.js in TypeScript, behind. PostgreSQL or MongoDB for data. One Docker image per service.`,
  `<b>Why so few.</b> These are the stacks that coding assistants write best. One stack also means one template, one pipeline and one rule book to maintain.`,
  `<b>Sign-in at the gateway.</b> Before any app code runs, a proxy signs the user in with OpenID Connect: Entra ID for staff, External ID for outsiders, with MFA. Contoso stores no password, and the home-built sign-in service is retired.`,
  `<b>The back end is authenticated too.</b> The API checks the signed token and the role on every request. A call without a token is refused, even from inside the cluster.`,
  `<b>One way out for each kind of call.</b> Models through the AI gateway. Systems of record, Snowflake data products and other apps' APIs through the API gateway, never directly. A network policy lets an app namespace reach the two gateways and nothing else outside it.`,
  `<b>The template brings it all.</b> Sign-in, token check, health checks, logs, the pipeline file and the <code>docs</code> folder come with the project. The conformity agent checks that they are still there.`,
  `<b>Existing apps.</b> An app on another stack keeps running. It moves to the accepted stack when it is next rewritten.`
), small(`The API gateway is an open-source gateway run from a pinned copy, for example Kong Gateway, Gravitee or Apache APISIX, or the integration platform Contoso already governs (MuleSoft): to choose with the integration team. What matters is the governance: a catalogue of API products with owners, a subscription per app, scopes, quotas and call logs.`)];

// ---------------------------------------------------------------- 1. Full on-prem
const s1 = {
  kicker: 'Scenario 1',
  id: 's1', n: 1, badge: 'b1', short: '1 &middot; Full on-prem', title: 'Full on-prem',
  thesis: `Everything Contoso builds runs on Contoso virtual machines, in two Kubernetes clusters: a small one for development and one for production. Models run first on one NVIDIA GPU that Contoso owns. OpenRouter and OpenAI serve what Contoso does not host. GitLab delivers every app through two pipelines.`,
  subs: subs([
    // 1. Overview
    [fig('s1-arch'), list(
      `<b>Two clusters, thirteen virtual machines.</b> A small cluster for development and one for production, on Contoso's existing virtualisation platform. Apps in production survive the loss of one host.`,
      ENTRIES,
      `<b>Local models first.</b> One virtual machine with one GPU runs the NVIDIA stack, with a chat model and a vision model. OpenRouter and OpenAI serve what Contoso does not host. Confidential data stays local.`,
      APIGW,
      PIPELINES,
      FAMILIES
    ), small(`Six outside services remain: Microsoft Entra for sign-in, Snowflake, OpenRouter, OpenAI, CodeRabbit and NVIDIA's download site. The build runners also fetch open-source libraries, through a caching proxy. The firewall denies everything else.`)],

    // 2. Kubernetes and virtual machines
    [fig('s1-compute'), k8sCards({ gpu: true, count: 'thirteen' }), vmTable({ gpu: true, total: '13', capacity: '120 vCPU, 800 GB of memory, about 6 TB of disk' }),
      small(`The hypervisor of Contoso's platform is to confirm, because it decides the support for the GPU. NVIDIA AI Enterprise supports a GPU passed to a virtual machine on VMware vSphere, on Red Hat or Ubuntu KVM and on Nutanix. Its list does not include Proxmox. Checked on ${CHECKED}.`)],

    // 3. Inference
    [fig('s1-inference'), list(
      `<b>One GPU for production.</b> ${GPU.card}: one server card with ${GPU.mem} of memory, passed whole to one virtual machine, which is a worker of the production cluster. ${GPU.vs}`,
      `<b>Two NVIDIA NIM services.</b> One serves chat completion with an open model of up to 40 billion parameters. One serves a vision-language model, which reads images and scanned documents. NIM packages each model with its engine and speaks the OpenAI API. The GPU is split into two isolated halves of 48 GB, one per model.`,
      `<b>The rest of the NVIDIA stack.</b> The GPU Operator installs the driver, splits the card and reports GPU metrics. The NIM Operator installs, caches and updates the models. NVIDIA AI Enterprise is the licence and the support.`,
      `<b>Dynamo comes with the second GPU.</b> Dynamo is NVIDIA's layer that routes requests across several GPUs. With one GPU it has nothing to route: NVIDIA's own documentation says the model's engine alone is then probably sufficient. NIM does not run under Dynamo in production yet. Dynamo is installed when the second card arrives.`,
      `<b>The DGX Spark for development.</b> It runs NIM with the same API, at headquarters, and can load the same chat model. It is slower and it stands alone. Production never depends on it.`,
      `<b>Two outside providers.</b> OpenRouter for what Contoso does not host: image and video generation, and other chat models. OpenAI directly for real-time voice and speech. Each app has its own key and budget at both, and neither may train on Contoso data.`,
      `<b>One gateway, one rule.</b> Only the gateway holds provider keys and reaches the internet. It gives each app a key and a budget, and picks the place from the class of the data. Confidential data stays local.`
    ), { t: 'table', cls: 'vm', head: ['Need', 'Place', 'Why'], rows: [
      ['Chat and extraction on confidential documents', 'Local, NIM chat', 'Leases, contracts, HR files. The request never leaves the data centre.'],
      ['Reading scanned documents and product photos', 'Local, NIM vision', 'Same rule, and no cost per page.'],
      ['Everyday assistants and agents', 'Local first, then outside', 'No token bill. The outside providers absorb the peaks.'],
      ['Search: embeddings and small models', 'Local, on CPU', 'As today. They do not need the GPU.'],
      ['Image and video generation', 'OpenRouter', 'ContentStudio. Models Contoso cannot host. Marketing content, no personal data.'],
      ['Voice in real time', 'OpenAI', 'ShopAssist. Speech in and out needs a hosted model.'],
      ['Pipeline agents: review, tests, release notes', 'Outside, local for confidential projects', 'Review and testing need the strongest models. Source code is not customer data.']
    ] }, small(`Checked on ${CHECKED}. NVIDIA's NIM documentation does not cover two NIM services on one GPU: the split in two halves must be proven on the real card before purchase. In a 48 GB half, a 40-billion-parameter model runs at 4-bit precision; 8-bit leaves too little working memory. NVIDIA lists two chat models, of 30 and 49 billion parameters, as verified on both this card and the DGX Spark. OpenRouter's European route carries chat models, not image generation. OpenAI grants European data residency on request. The AI gateway is an open-source proxy, for example LiteLLM, run from a pinned copy.`)],

    // 4 to 6. CI/CD, data, software stack
    cicdBlocks('s1'), dataBlocks('s1'), softwareBlocks('s1'),

    // 7. Cost
    [costTable([
      ['Capacity for the 13 virtual machines', e('0', '200k'), e('15', '30k'), 'Nothing to buy if the virtualisation platform has room for 120 vCPU, 800 GB of memory and 6 TB of disk. Otherwise two to three hosts, at 2026 memory prices. Run: hosting, power, maintenance.'],
      ['GPU host with one GPU', GPU.host, e('4', '8k'), `One certified 2U server with room for two cards, and one ${GPU.mem} card at about &euro;20k. The low figure is an integrator build, the high one a manufacturer list price. Run: power, hosting, maintenance.`],
      ['Platform set-up', e('185', '250k'), NONE, 'About 205 to 275 days: two clusters, storage, backup, network entries, GitLab, sign-in, monitoring, the NVIDIA stack, the AI gateway.'],
      ['Template, pipelines and agents', e('90', '125k'), 'in the team', 'About 100 to 140 days: app template, the two pipelines, the conformity agent and its rule book, the slot machine, release notes.'],
      ['Migration of the 20 to 30 apps', e('90', '135k'), NONE, 'About 5 days per app: GitLab project, own database, new sign-in, manifests, user stories.'],
      ['Training and handover', e('30', '50k'), NONE, 'The infrastructure team has not run containers yet.'],
      ['Licences and subscriptions', NONE, e('20', '50k'), 'GitLab Premium, CodeRabbit, NVIDIA AI Enterprise for one GPU, optional Kubernetes support.'],
      ['Model tokens at OpenRouter and OpenAI', NONE, e('15', '100k'), `Driven by ShopAssist voice. The platform team's own simulation gives &euro;15k to &euro;100k a year.`],
      ['Platform team', NONE, e('220', '360k'), 'Two to three engineers with on-call, or the equivalent managed service.'],
      { total: true, cells: ['Total', GPU.totalBuild, e('0.3', '0.55M'), GPU.totalNote] }
    ]), small(BASIS)],

    // 8. Pros and cons
    [{ t: 'two', cols: [
      { cls: 'pro', h: 'Advantages', items: [
        `Apps, their data and the everyday models stay on Contoso hardware, in Contoso's data centre.`,
        `Small enough to explain on one page: two clusters, thirteen virtual machines, one way in for code, one way out to models.`,
        `Reuses the virtualisation platform and the infrastructure team's skills. The only new hardware is one GPU host.`,
        `Development and production are alike: same VM template, same images, same model API. Today development is ARM and production is x86.`,
        `Predictable cost: local inference has no token bill, and outside spend is capped per app.`,
        `An open stack that can move to scenario 2 or 3 later.`
      ] },
      { cls: 'con', h: 'Drawbacks', items: [
        `One GPU is one point of failure and a hard ceiling. If it stops, confidential workloads wait.`,
        `Contoso operates everything: two clusters, storage, GitLab and the GPU stack. Two to three engineers, and the infrastructure team has not run containers yet.`,
        `External apps share the production cluster with internal ones. Only the reverse proxy sits in the DMZ. Contoso's security team must accept it, or a third cluster comes back.`,
        `It is not fully on-prem: sign-in, Snowflake, two model providers and CodeRabbit are outside, and source code goes to CodeRabbit for review.`,
        `Growth means buying hardware in advance. ShopAssist's 5,000 sellers must be sized before launch.`,
        `Recovery is a rebuild at the second site: about one working day, not minutes.`
      ] }
    ] }]
  ])
};

// ---------------------------------------------------------------- 2. Hybrid
// Scenario 1 with no model on Contoso hardware: Microsoft Foundry, OpenRouter and OpenAI sell the tokens.
const s2 = {
  kicker: 'Scenario 2',
  id: 's2', n: 2, badge: 'b2', short: '2 &middot; Hybrid', title: 'Hybrid',
  thesis: `Exactly scenario 1, with one difference: no model runs on Contoso hardware. Apps, data, clusters and GitLab stay on Contoso virtual machines. Every model call goes out to three token providers: Microsoft Foundry, OpenRouter and OpenAI. There is no GPU to buy and no DGX Spark.`,
  subs: subs([
    // 1. Overview
    [fig('s2-arch'), list(
      `<b>The platform of scenario 1.</b> Two clusters on Contoso's existing virtualisation platform, with twelve virtual machines instead of thirteen. Apps in production survive the loss of one host.`,
      ENTRIES,
      `<b>Every model is a service.</b> No GPU, no model server and no DGX Spark. The AI gateway sends each call to Microsoft Foundry first, then to OpenRouter or OpenAI. Confidential data goes to Foundry only.`,
      APIGW,
      PIPELINES,
      FAMILIES
    ), small(`Six outside services remain: Microsoft Entra for sign-in, Snowflake, Microsoft Foundry, OpenRouter, OpenAI and CodeRabbit. The build runners also fetch open-source libraries, through a caching proxy. The firewall denies everything else.`)],

    // 2. Kubernetes and virtual machines
    [para('Same as scenario 1, without the GPU host and the GPU virtual machine.'), fig('s2-compute'), k8sCards({ gpu: false, count: 'twelve' }),
      vmTable({ gpu: false, total: '12', capacity: '104 vCPU, 672 GB of memory, about 5 TB of disk' }),
      small(`With no GPU, the choice of hypervisor no longer matters: any platform that runs Linux virtual machines is enough.`)],

    // 3. Inference
    [fig('s2-inference'), list(
      `<b>No model on Contoso hardware.</b> No GPU host, no GPU virtual machine, no NVIDIA stack and no DGX Spark. There is nothing to buy, to license or to run for models.`,
      `<b>Microsoft Foundry is the default place.</b> One Foundry resource in Contoso's own Azure subscription, in a European region, paid per token with no fixed fee. It serves chat, vision on documents, speech and images.`,
      `<b>Confidential data goes to Foundry only</b>, and only to the models Microsoft sells itself, in the European data zone. Prompts are processed inside the EU, are not passed to the model maker and are not used for training. The protection is by contract and by region, no longer by location.`,
      `<b>Two more providers.</b> OpenRouter for what Foundry does not carry: video generation, and models from Google, ByteDance and other makers. OpenAI directly for the few features that are not yet on Foundry. Each takes over when Foundry is down.`,
      `<b>One gateway, one rule.</b> Only the gateway holds provider keys and reaches the internet. It gives each app a key and a budget, and picks the provider from the class of the data.`,
      `<b>Development uses the same providers.</b> The development cluster has its own gateway, its own keys and small budgets. There is no separate machine for development models.`,
      `<b>The internet link becomes vital.</b> Every model call crosses it. If it drops, apps keep running but no model answers. Scenario 1 keeps its local models in that case.`
    ), { t: 'table', cls: 'vm', head: ['Need', 'Provider', 'Why'], rows: [
      ['Chat and extraction on confidential documents', 'Foundry, European data zone', 'Leases, contracts, HR files. They leave the data centre, under Contoso\'s Microsoft contract.'],
      ['Reading scanned documents and product photos', 'Foundry', 'A vision model, paid per page read.'],
      ['Everyday assistants and agents', 'Foundry first, then OpenAI or OpenRouter', 'One default place. The two others take over when it is down.'],
      ['Search: embeddings and small models', 'Inside the app, on CPU', 'As today. They are app code, not a platform service, and need no GPU.'],
      ['Image generation', 'Foundry', 'ContentStudio. OpenAI and FLUX image models are in the European data zone.'],
      ['Video, and models from Google or ByteDance', 'OpenRouter', 'ContentStudio campaigns. Foundry does not carry them. Marketing content, no personal data.'],
      ['Voice in real time', 'Foundry, France Central', 'ShopAssist. Azure speech, as today, processed in the region of the resource.'],
      ['Pipeline agents: review, tests, release notes', 'Foundry or OpenAI', 'Review and testing need the strongest models. Source code is not customer data.']
    ] }, small(`Checked on ${CHECKED}. Foundry's European data zone processes prompts inside the EU Data Boundary and costs 10% more than the global rate. It covers the models Microsoft sells itself, such as OpenAI's and Mistral's. Claude on Foundry is operated by Anthropic and has no European zone, so it is not for confidential data. Microsoft may keep samples of prompts for abuse review, inside Europe, and switching that off needs its approval. OpenRouter's European route carries chat models, not image generation. OpenAI grants European data residency on request. The AI gateway is an open-source proxy, for example LiteLLM, run from a pinned copy.`)],

    // 4 to 6. CI/CD, data, software stack
    cicdBlocks('s2', SAME), dataBlocks('s2', SAME), softwareBlocks('s2', SAME),

    // 7. Cost
    [costTable([
      ['Capacity for the 12 virtual machines', e('0', '170k'), e('13', '26k'), 'Nothing to buy if the virtualisation platform has room for 104 vCPU, 672 GB of memory and 5 TB of disk. Otherwise two to three hosts, at 2026 memory prices. Run: hosting, power, maintenance.'],
      ['GPU and model hardware', 'none', 'none', 'No GPU host, no GPU, no licence for a model stack.'],
      ['Platform set-up', e('170', '225k'), NONE, 'About 190 to 250 days: two clusters, storage, backup, network entries, GitLab, sign-in, monitoring, the AI gateway, the Foundry resource and its rules.'],
      ['Template, pipelines and agents', e('90', '125k'), 'in the team', 'About 100 to 140 days: app template, the two pipelines, the conformity agent and its rule book, the slot machine, release notes.'],
      ['Migration of the 20 to 30 apps', e('90', '135k'), NONE, 'About 5 days per app: GitLab project, own database, new sign-in, manifests, user stories. Apps that call a local model today switch to the gateway.'],
      ['Training and handover', e('25', '45k'), NONE, 'The infrastructure team has not run containers yet. No GPU skills to learn.'],
      ['Licences and subscriptions', NONE, e('15', '45k'), 'GitLab Premium, CodeRabbit, optional Kubernetes support.'],
      ['Model tokens at Foundry, OpenRouter and OpenAI', NONE, e('25', '140k'), `ShopAssist: &euro;15k to &euro;100k a year by the platform team's own simulation. Every other app, served by the local GPU in scenario 1: &euro;10k to &euro;40k a year, an estimate to measure after three months. Foundry's European rate is 10% above its global rate.`],
      ['Platform team', NONE, e('220', '360k'), 'Two to three engineers with on-call, or the equivalent managed service.'],
      { total: true, cells: ['Total', e('0.4', '0.7M'), e('0.3', '0.6M'), 'Of which hardware: &euro;0 to &euro;170k. No fixed Azure bill: Foundry is paid per token.'] }
    ]), small(BASIS)],

    // 8. Pros and cons
    [{ t: 'two', cols: [
      { cls: 'pro', h: 'Advantages', items: [
        `Nothing to buy for models: no GPU host, no GPU, no licence, and no GPU set-up to prove before purchase.`,
        `The strongest models from the first day, and each new one as it is released.`,
        `No single GPU to fail or to fill. Three providers back each other up, and capacity follows usage: ShopAssist's 5,000 sellers need no model sizing.`,
        `A simpler platform to run: twelve ordinary virtual machines, on any hypervisor, with no GPU skills.`,
        `Apps and their databases still stay on Contoso hardware, in Contoso's data centre.`,
        `Foundry comes under the Microsoft contract and the Azure tenant Contoso already has.`
      ] },
      { cls: 'con', h: 'Drawbacks', items: [
        `Every prompt leaves the data centre, confidential documents included. They are protected by contract and by region, not by location.`,
        `The internet link becomes vital: without it, no app has a model. Scenario 1 keeps its local models.`,
        `A token bill that follows usage and needs budgets and an owner. Under heavy use it can exceed the cost of the GPU of scenario 1.`,
        `Three providers mean three contracts and three sets of data terms to keep aligned.`,
        `Providers retire models on their own calendar, and apps must follow.`,
        `What scenario 1 leaves open stays open: Contoso operates two clusters, storage and GitLab, and external apps share the production cluster.`
      ] }
    ] }]
  ], { 2: 'Inference: Microsoft Foundry, OpenRouter and OpenAI' })
};

export { s1, s2, CHECKED, BASIS, PIPELINES, FAMILIES, APIGW };
