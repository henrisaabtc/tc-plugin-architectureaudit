// The three target scenarios of the reference architecture, as parameterised board diagrams.
//   s1  Full on-prem : two Kubernetes clusters on client VMs, one GPU VM (NVIDIA NIM), outside providers via the AI gateway
//   s2  Hybrid       : s1 with no model on client hardware; tokens from Microsoft Foundry, OpenRouter, OpenAI
//   s3  Full cloud   : one Azure landing zone (hub and spokes), Azure Container Apps, managed databases, Foundry
// Six diagrams per scenario, same order and same vocabulary everywhere:
//   <s>-arch, <s>-compute, <s>-inference, <s>-cicd, <s>-data, <s>-software
// Every client-specific word comes from `target` (see DEFAULTS and references/target-stack.md).
// Diagram text stays in English in every deliverable, as in the reference document (vendor vocabulary).

export const DEFAULTS = {
  client: 'Client',
  domain: 'ai.client.com',
  region: 'France Central',
  staff: ['Client staff', 'office network or VPN'],
  externals: ['Partners, suppliers', 'internet'],          // null when no external user reaches the apps
  idp: ['Microsoft Entra ID', 'staff, MFA'],
  extIdp: ['Entra External ID', 'outsiders'],
  master: {
    name: 'Snowflake', icon: 'snowflake', kind: 'snow', what: 'master data',
    sources: [['sap', 'SAP'], ['diamond', 'PIM'], ['users', 'CRM']],
    readers: [['gauge', 'Power BI', 'reports'], ['users', 'Analysts', 'ask with their own rights']]
  },
  forge: 'gitlab',                                         // 'gitlab' or 'github', or { s1, s2, s3 }
  review: ['CodeRabbit', 'code review'],
  apps: { count: '20 to 30', examples: ['App A', 'App B'] },
  sites: { dc: 'Client data centre', hq: 'Client headquarters', dr: 'Client recovery site' },
  hosts: 3,
  k8s: 'RKE2',
  sizes: {
    cp: '4 vCPU, 16 GB', worker: '16 vCPU, 128 GB', gpu: '16 vCPU, 128 GB',
    devcp: '4 vCPU, 16 GB', devworker: '8 vCPU, 64 GB', forge: '8 vCPU, 32 GB', runner: '8 vCPU, 32 GB'
  },
  workers: 3, devWorkers: 2, runners: 2,
  gpu: {
    card: 'one 96 GB GPU', halves: ['Half 1 · 48 GB', 'Half 2 · 48 GB'],
    models: [['chat', 'NIM, chat completion', 'open model, up to 40B parameters'], ['eye', 'NIM, vision-language', 'reads images and scanned documents']],
    dev: ['nvidia', 'DGX Spark', 'development inference'] // null when there is no development GPU box
  },
  outside: [
    ['route', 'OpenRouter', 'one contract, many model makers', 'For what is not hosted: image and video generation, other chat models.'],
    ['openai', 'OpenAI', 'direct contract', 'For OpenAI models: voice in real time, speech in and out.']
  ],
  foundry: ['foundry', 'Microsoft Foundry', 'EU data zone, paid per token'],
  gateway: { onprem: 'LiteLLM, pinned copy', cloud: 'API Management' },
  departments: ['Department A', 'Department B'],
  systems: [['sap', 'SAP'], ['diamond', 'PIM'], ['server', 'Other systems']], // systems of record that stay on-prem in s3
  saas: []                                                  // extra SaaS shown in the overview: [icon, label, sub]
};

const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
function merge(a, b) { const o = { ...a }; for (const k of Object.keys(b || {})) o[k] = isObj(a[k]) && isObj(b[k]) ? merge(a[k], b[k]) : b[k]; return o; }
export const withDefaults = t => merge(DEFAULTS, t || {});

const N = (id, icon, label, sub, o) => [id, icon, label, sub || '', o || {}];
const forgeOf = (T, s) => (typeof T.forge === 'string' ? T.forge : (T.forge[s] || 'gitlab'));
const FORGE = {
  gitlab: { name: 'GitLab', icon: 'gitlab', project: 'GitLab project', change: 'Merge request', changeSub: 'every change, no direct push', ci: '.gitlab-ci.yml', ciSub: 'three lines: includes the shared pipeline', reg: 'registry' },
  github: { name: 'GitHub', icon: 'github', project: 'GitHub repository', change: 'Pull request', changeSub: 'every change, protected main branch', ci: '.github/workflows/', ciSub: 'calls the shared reusable workflow', reg: 'registry' }
};
const short = s => String(s).split(/[ ,]/)[0];

// ---------------------------------------------------------------- overview, on-prem family (s1, s2)
function archOnprem(T, s) {
  const F = FORGE[forgeOf(T, s)], gpu = s === 's1';
  const M = T.master;
  const fed = 'fed by ' + M.sources.map(x => x[1]).join(', ');
  const right = gpu
    ? [[{ kind: 'ext', id: 'outside', label: 'Outside model providers', icon: 'world', nodes: T.outside.map((o, i) => N('out' + i, o[0], o[1], o[2])), notes: ['Reached over the internet, by the AI gateway only.', '**Confidential data never takes this road. It stays on the GPU VM.'] }],
       ...(T.gpu.dev ? [[{ kind: 'onprem', id: 'hq', label: T.sites.hq, icon: 'building', nodes: [N('devbox', T.gpu.dev[0], T.gpu.dev[1], T.gpu.dev[2])] }]] : [])]
    : [[{ kind: 'lane', id: 'outside', label: 'Three token providers', icon: 'world', rows: [
        [{ kind: 'azure', label: 'Azure, client subscription', icon: 'azure', nodes: [N('fnd', T.foundry[0], T.foundry[1], 'the default place')] }],
        [{ kind: 'ext', label: 'Direct contracts', icon: 'world', nodes: T.outside.map((o, i) => N('out' + i, o[0], o[1], o[2])) }]] }]];
  return {
    id: s + '-arch',
    aria: `Scenario ${s.slice(1)} on one page. Everything ${T.client} builds runs in the ${T.sites.dc} on two Kubernetes clusters made of virtual machines. ${gpu ? 'The production cluster holds a GPU virtual machine with NVIDIA NIM models, and the AI gateway reaches outside providers for what is not hosted.' : 'No model runs on client hardware: every model call leaves through the AI gateway to Microsoft Foundry first, then to direct contracts.'} Staff and outsiders sign in with Microsoft Entra. Apps read ${M.what} in ${M.name} and never write to it. ${F.name} holds one project per app and runs two pipelines, one to each cluster. Backups go to object storage and are copied to the recovery site.`,
    rows: [
      [{ w: 150 }, { kind: 'azure', id: 'idp', label: 'Microsoft cloud, sign-in', icon: 'azure', nodes: [N('entra', 'entra', T.idp[0], T.idp[1]), ...(T.externals ? [N('extid', 'entraext', T.extIdp[0], T.extIdp[1])] : [])] },
        { kind: M.kind || 'snow', id: 'master', label: M.name, icon: M.icon, sub: M.what, span: 0.85, nodes: [N('mdp', 'grid', 'Data products', fed)] }, { w: 260 }],
      [{ w: 150, rows: [
          [{ id: 'usersp', grow: true, nodes: [N('staff', 'laptop', T.staff[0], T.staff[1], { alignY: 'gwi' }), ...(T.externals ? [N('extu', 'phone', T.externals[0], T.externals[1], { alignY: 'fw' })] : [])], cols: 1 }],
          [{ kind: 'ext', label: 'SaaS', icon: 'world', nodes: [N('cr', 'chat', T.review[0], T.review[1]), ...T.saas.map((x, i) => N('saas' + i, x[0], x[1], x[2]))], cols: 1 }]] },
        { kind: 'onprem', id: 'dc', label: T.sites.dc, icon: 'building', rows: [
          [...(T.externals ? [{ kind: 'zone', id: 'dmz', label: 'DMZ', icon: 'shield', w: 150, items: [{ gap: 72 }, { nodes: [N('fw', 'firewall', 'Firewall + WAF', 'reverse proxy'), N('gwx', 'traefik', 'Gateway', 'external entry')], cols: 1 }] }] : []),
            { kind: 'k8s', id: 'prod', label: 'Production cluster', icon: 'k8s', sub: `${3 + T.workers + (gpu ? 1 : 0)} VMs`, nodes: [N('gwi', 'traefik', 'Gateway', 'internal entry'), N('apps', 'stack', 'Apps', 'React + API, one namespace each'), N('aigw', 'router', 'AI gateway', 'one address, one key per app')], rows: [[
              { kind: 'zone', label: 'App data', icon: 'database', span: 0.8, nodes: [N('pg', 'postgres', 'PostgreSQL', 'per app'), N('mongo', 'leaf', 'MongoDB', 'per app')] },
              gpu ? { kind: 'zone', id: 'gpuvm', label: 'GPU VM', icon: 'nvidia', sub: T.gpu.card, span: 1.3, nodes: [...T.gpu.models.map((m, i) => N('nim' + i, m[0], m[1].replace('NIM, ', 'NIM '), m[2].split(',')[0])), N('dyn', 'split', 'Dynamo', 'with a 2nd GPU', { dash: true, bw: 92 })] }
                  : { kind: 'zone', label: 'Models', icon: 'cloud', sub: 'none on client hardware', span: 1.3, notes: ['No GPU, no model server.', 'Every model call goes out through the AI gateway, which holds the provider keys and the budget of each app.'] }]] }],
          [{ kind: 'zone', id: 'forge', label: F.name, icon: F.icon, nodes: [N('proj', 'branch', 'Projects', 'one per app, monorepo'), N('reg', 'package', 'Registry', 'versioned images'), N('pprod', 'rocket', 'Prod pipeline', 'on a version tag'), N('pdev', 'checklist', 'Dev pipeline', 'on every change')] },
            { kind: 'k8sdev', id: 'dev', label: 'Development cluster', icon: 'k8s', sub: `${1 + T.devWorkers} VMs`, span: 1.1, nodes: [N('dapps', 'stack', 'Apps in dev', 'same images as prod'), N('slot', 'slot', 'Test slots', 'AI test agents, three draws'), N('ddb', 'database', 'Dev databases', 'test data only'), N('dgw', 'router', 'AI gateway', 'dev keys')] }],
          [{ kind: 'zone', label: 'Shared by both clusters', icon: 'eye', nodes: [N('mon', 'grafana', 'Monitoring', gpu ? 'apps, clusters, GPU, model cost' : 'apps, clusters, model cost'), N('bkp', 'backup', 'Backups', 'databases, volumes, cluster state, ' + F.name), N('obj', 'nas', 'Object storage', 'S3, versioned')] }]] },
        { w: 260, rows: [...right, [{ kind: 'onprem', id: 'drsite', label: T.sites.dr, icon: 'building', nodes: [N('dr', 'backup', 'Off-site copies', 'restore, then rebuild')] }]] }]
    ],
    edges: [
      ['staff', 'gwi'], ...(T.externals ? [['extu', 'fw'], ['fw', 'gwx'], ['gwx', '@prod']] : []),
      ['gwi', 'apps'], ['apps', 'aigw'],
      ['@prod', '@idp', { label: 'sign-in' }],
      ['@prod', '@master', { label: 'apps read, never write' }],
      ['aigw', '@outside', { label: gpu ? 'outside models' : 'model calls' }],
      ['proj', 'cr', { dash: true }],
      ['@forge', '@prod', { label: 'prod pipeline' }], ['@forge', '@dev'],
      ...(gpu && T.gpu.dev ? [['dgw:r', 'devbox:l', { mx: '@dc:r+7' }]] : [['dgw', '@outside', { dash: true }]]),
      ['bkp', 'obj'], ['obj:r', 'dr:l', { mx: '@dc:r+7' }]
    ]
  };
}

// ---------------------------------------------------------------- overview, full cloud (s3)
function archCloud(T) {
  const F = FORGE[forgeOf(T, 's3')], M = T.master;
  const fed = 'fed by ' + M.sources.map(x => x[1]).join(', ');
  const spoke = (d, i) => ({ kind: 'vnet', label: d + ' spoke', icon: 'vnet', rows: [[{ kind: 'k8s', label: 'Container Apps', icon: 'acaenv', nodes: [N('app' + i, 'aca', 'Apps', T.apps.examples[i] ? T.apps.examples[i] + ' and others' : 'one per app')] }]], nodes: [N('db' + i, 'azpg', 'Databases', 'one per app'), N('kv' + i, 'keyvault', 'Key Vaults', 'one per app')] });
  return {
    id: 's3-arch',
    aria: `Scenario 3 on one page. Everything ${T.client} builds runs in one Azure landing zone, built as a hub and spokes, in ${T.region}. Users enter through one public entry, Application Gateway with its web application firewall, and every app has its own address under ${T.domain}. Each department has its own spoke, which is its own subscription and its own bill, with Container Apps environments, one database and one Key Vault per app. Apps sign users in with Microsoft Entra and read ${M.what} in ${M.name} without writing to it. The API gateway spoke is the only way to the systems that stay in the ${T.sites.dc}. The common spoke holds shared apps, the registry, the runners, Microsoft Foundry and the AI gateway, the only component that reaches the outside model providers. The hub and platform services are shared: firewall, site link, monitoring, cost management, policy and backups copied to a second region.`,
    rows: [
      [{ w: 150 }, { kind: 'azure', id: 'idp', label: 'Microsoft cloud, sign-in', icon: 'azure', nodes: [N('entra', 'entra', T.idp[0], T.idp[1]), ...(T.externals ? [N('extid', 'entraext', T.extIdp[0], T.extIdp[1])] : [])] },
        { kind: M.kind || 'snow', id: 'master', label: M.name, icon: M.icon, sub: M.what, span: 0.85, nodes: [N('mdp', 'grid', 'Data products', fed)] }, { w: 260 }],
      [{ w: 150, rows: [
          [{ nodes: [N('staff', 'laptop', T.staff[0], 'office, store or home'), ...(T.externals ? [N('extu', 'phone', T.externals[0], T.externals[1])] : [])], cols: 1 }],
          [{ kind: 'ext', label: 'SaaS', icon: 'world', nodes: [N('forge', F.icon, F.name, 'one project per app'), N('cr', 'chat', T.review[0], T.review[1]), ...T.saas.map((x, i) => N('saas' + i, x[0], x[1], x[2]))], cols: 1 }]] },
        { kind: 'azure', id: 'lz', label: 'Azure landing zone', icon: 'azure', sub: T.region, rows: [
          [{ kind: 'sub', id: 'entry', label: 'One public entry', icon: 'world', w: 150, nodes: [N('agw', 'appgw', 'Application Gateway', 'web firewall, one address per app'), N('dns', 'dns', 'DNS zone', '*.' + T.domain)], cols: 1 },
            { kind: 'sub', id: 'spokes', label: 'Department spokes', icon: 'subscription', sub: 'own subscription, own bill', span: 2, rows: [T.departments.slice(0, 2).map(spoke)] },
            { kind: 'sub', id: 'apimspoke', label: 'API gateway spoke', icon: 'subscription', nodes: [N('apim', 'apim', 'API gateway', 'API Management')], notes: ['**The only way to client systems.', 'Apps have no network route to the data centre.'] }],
          [{ kind: 'sub', id: 'common', label: 'Common spoke', icon: 'subscription', nodes: [N('run', 'terminal', 'Runners', 'dev and prod pipelines'), N('reg', 'acr', 'Registry', 'versioned images'), N('sapp', 'aca', 'Shared apps', 'used by every department'), N('fnd', T.foundry[0], T.foundry[1], 'EU data zone'), N('aigw', 'aigw', 'AI gateway', 'one address, one budget per app')] }],
          [{ kind: 'sub', label: 'Hub and platform services', icon: 'vnet', sub: 'shared by every spoke', nodes: [N('fw', 'azfw', 'Firewall', 'outbound allow-list'), N('vpn', 'vpngw', 'Site link', 'VPN, ExpressRoute later'), N('mon', 'monitor', 'Monitoring', 'apps, gateways, model usage'), N('cost', 'cost', 'Cost Management', 'one bill per department'), N('pol', 'policy', 'Policy', 'rules on every subscription'), N('bkp', 'backup', 'Backups', 'databases and files')] }]] },
        { w: 260, rows: [
          [{ kind: 'onprem', id: 'dc', label: T.sites.dc, icon: 'building', nodes: T.systems.map((x, i) => N('sys' + i, x[0], x[1], '')), notes: ['Systems of record stay where they are.', '**Reached by the API gateway only.'] }],
          [{ kind: 'ext', id: 'outside', label: 'Outside model providers', icon: 'world', nodes: T.outside.map((o, i) => N('out' + i, o[0], o[1], o[2])), notes: ['_By the AI gateway only. Never confidential data.'] }],
          [{ kind: 'azure', id: 'region2', label: 'Azure, second region', icon: 'azure', nodes: [N('dr', 'backup', 'Backup copies', 'restore, then rebuild')] }]] }]
    ],
    edges: [
      ['staff', 'agw'], ...(T.externals ? [['extu', 'agw']] : []),
      ['agw', '@spokes'],
      ['@spokes', '@idp', { label: 'sign-in' }],
      ['@spokes', '@master', { label: 'apps read, never write' }],
      ['apim', '@dc', { label: 'site link' }],
      ['aigw', 'fnd', { label: 'Foundry first' }],
      ['aigw:r', '@outside', { label: 'outside models', ls: 0 }],
      ['forge:r', '@common'], ['run', 'reg'], ['forge', 'cr', { dash: true }],
      ['bkp:r', 'dr:l', { mx: '@lz:r+7' }]
    ]
  };
}

// ---------------------------------------------------------------- compute: Kubernetes and VMs (s1, s2)
function computeOnprem(T, s) {
  const gpu = s === 's1', H = T.hosts, F = FORGE[forgeOf(T, s)], Z = T.sizes;
  const cols = H + (gpu ? 1 : 0);
  const pad = (arr) => { const a = [...arr]; while (a.length % cols) a.push(null); return a; };
  const host = i => 'host ' + ((i % H) + 1);
  const cp = Array.from({ length: 3 }, (_, i) => N('pcp' + i, 'k8s', 'Control-plane VM', `${host(i)} · ${Z.cp}`));
  const wk = Array.from({ length: T.workers }, (_, i) => N('pw' + i, 'k8s', 'Worker VM', `${host(i)} · ${Z.worker}`));
  const prodNodes = [];
  // row 1: control planes (+ GPU worker in the GPU column), row 2+: workers
  for (let i = 0; i < Math.max(3, H); i++) prodNodes.push(cp[i] || null);
  if (gpu) prodNodes.push(N('pgpu', 'nvidia', 'GPU worker VM', `GPU host · ${Z.gpu}, one GPU passed through`));
  prodNodes.splice(cols); // first row exactly
  const prodGrid = [...pad(prodNodes), ...pad(wk)];
  const dev = pad([N('dcp', 'k8s', 'Control-plane VM', `host 1 · ${Z.devcp}`), ...Array.from({ length: T.devWorkers }, (_, i) => N('dw' + i, 'k8s', 'Worker VM', `${host(i + 1)} · ${Z.devworker}`))]);
  const deliv = pad(F.name === 'GitLab'
    ? [N('glvm', 'gitlab', 'GitLab VM', `host 1 · ${Z.forge}`), ...Array.from({ length: T.runners }, (_, i) => N('rn' + i, 'terminal', `Runner VM, ${i ? 'prod' : 'dev'}`, `${host(i + 1)} · ${Z.runner}`))]
    : Array.from({ length: T.runners }, (_, i) => N('rn' + i, 'terminal', `Self-hosted runner VM, ${i ? 'prod' : 'dev'}`, `${host(i)} · ${Z.runner}`)));
  const total = 3 + T.workers + (gpu ? 1 : 0) + 1 + T.devWorkers + (F.name === 'GitLab' ? 1 : 0) + T.runners;
  const band = (kind, label, icon, note, nodes, sub) => ({ kind, label, icon, sub, rows: [[{ w: 150, notes: note }, { nodes, cols }]] });
  return {
    id: s + '-compute',
    aria: `Scenario ${s.slice(1)} Kubernetes and virtual machines. ${total} virtual machines run on ${H} existing hosts${gpu ? ' plus one new GPU host' : ''}. The production cluster has three control-plane VMs, ${T.workers} workers${gpu ? ' and one GPU worker' : ''}. The development cluster has one control-plane VM and ${T.devWorkers} workers. ${F.name === 'GitLab' ? 'GitLab and its runners' : 'The pipeline runners'} sit outside the clusters. A perimeter firewall, a reverse proxy in the DMZ, one virtual address per cluster, replicated volume storage and object storage complete the platform. Backups are copied to the recovery site. Inside each cluster, every app has its own namespace with a front end, an API, a database in a persistent volume and its secrets.`,
    rows: [
      [{ kind: 'onprem', id: 'dc', label: T.sites.dc, icon: 'building', sub: 'production site, existing virtualisation platform', span: 4, rows: [
          [band('zone', 'Physical hosts', 'server', ['_The hosts of the existing virtualisation platform.'], [...Array.from({ length: H }, (_, i) => N('h' + i, 'server', 'Host ' + (i + 1), 'existing')), ...(gpu ? [N('hg', 'server', 'GPU host', 'room for two cards', { badge: 'new' })] : [])])],
          [band('band', 'Production cluster', 'k8s', ['_One control plane and one worker on each host. Any one host can fail.', ...(T.externals ? ['_External apps run here too, behind their own entry.'] : [])], prodGrid, `${3 + T.workers + (gpu ? 1 : 0)} VMs`)],
          [band('banddev', 'Development cluster', 'k8s', ['_Small on purpose. Same images and manifests as production.'], dev, `${1 + T.devWorkers} VMs`)],
          [band('bandvm', 'Delivery', F.icon, [`_${F.name === 'GitLab' ? 'GitLab and its runners sit' : 'The runners sit'} outside the clusters.`], deliv)],
          [{ kind: 'zone', label: 'Network and storage', icon: 'lan', nodes: [N('fw', 'firewall', 'Perimeter firewall', 'outbound allow-list'), ...(T.externals ? [N('waf', 'shield', 'DMZ reverse proxy', 'WAF, for apps opened to the internet')] : []), N('vip', 'haproxy', 'Virtual addresses', 'one entry per cluster'), N('vol', 'nas', 'Volume storage', 'replicated across the worker VMs'), N('obj', 'backup', 'Object storage', 'S3, for backups and files')] }]] },
        { w: 250, rows: [
          ...(gpu && T.gpu.dev ? [[{ kind: 'onprem', label: T.sites.hq, icon: 'building', nodes: [N('devbox', T.gpu.dev[0], T.gpu.dev[1], T.gpu.dev[2])] }]] : []),
          [{ kind: 'onprem', id: 'drsite', label: T.sites.dr, icon: 'building', nodes: [N('dr', 'backup', 'Backup copies', 'databases, volumes, cluster state, ' + F.name)] }],
          [{ kind: 'ext', label: 'Starting sizes', icon: 'gauge', notes: [
            `**Production cluster, ${3 + T.workers + (gpu ? 1 : 0)} VMs`, `_3 control planes: ${Z.cp}`, `_${T.workers} workers: ${Z.worker}`, ...(gpu ? [`_1 GPU worker: ${Z.gpu}`] : []),
            `**Development cluster, ${1 + T.devWorkers} VMs`, `_1 control plane: ${Z.devcp}`, `_${T.devWorkers} workers: ${Z.devworker}`,
            `**Delivery, ${(F.name === 'GitLab' ? 1 : 0) + T.runners} VMs`, ...(F.name === 'GitLab' ? [`_GitLab: ${Z.forge}`] : []), `_${T.runners} runners: ${Z.runner}`,
            `**Total: ${total} VMs`, '_Starting points, to re-size after the app inventory.'] }]] }],
      [{ kind: 'k8s', label: 'Inside each cluster', icon: 'k8s', sub: 'the same in development and in production', nodes: [N('ns', 'box', 'One namespace per app', 'closed to the others'), N('ife', 'template', 'Front end', 'container'), N('iapi', 'api', 'API', 'container, 2 or more copies'), N('idb', 'postgres', 'Database', 'container, run by an operator'), N('ivol', 'nas', 'Persistent volume', 'replicated, backed up'), N('isec', 'lock', 'Kubernetes Secrets', 'encrypted, per namespace')] }]
    ],
    edges: [['obj:r', 'dr:l', { mx: '@dc:r+7' }], ['ife', 'iapi'], ['iapi', 'idb'], ['idb', 'ivol']]
  };
}

// ---------------------------------------------------------------- compute: landing zone (s3)
function computeCloud(T) {
  return {
    id: 's3-compute',
    aria: `Scenario 3 landing zone and Container Apps. The landing zone is a hub and three kinds of spoke, each in its own subscription, in ${T.region}. The hub holds Application Gateway with its web application firewall as the only public entry, the public DNS zone for ${T.domain}, the firewall with its outbound allow-list, private DNS and the site link to the ${T.sites.dc}. A department spoke holds two Container Apps environments, production and development, with one container app, one managed database and one Key Vault per app. The common spoke holds shared apps, the AI gateway, Microsoft Foundry, the pipeline runners and the registry. The API gateway spoke holds API Management with no public address. Management holds monitoring, cost management, budgets, policy, security posture and backups copied to a second region.`,
    rows: [
      [{ kind: 'azure', id: 'lz', label: 'Azure landing zone', icon: 'azure', sub: T.region + ', three availability zones', span: 4, rows: [
          [{ kind: 'sub', id: 'hub', label: 'Hub', icon: 'vnet', sub: 'one way in, one way out, one link to the data centre', nodes: [N('agw', 'appgw', 'Application Gateway', 'web firewall, the only public entry'), N('dns', 'dns', 'Public DNS', '*.' + T.domain), N('fw', 'azfw', 'Firewall', 'outbound allow-list'), N('pdns', 'dnsresolver', 'Private DNS', 'names of private services'), N('vpn', 'vpngw', 'Site link gateway', 'VPN, ExpressRoute later')] }],
          [{ kind: 'sub', id: 'dspoke', label: 'Department spoke', icon: 'subscription', sub: 'one per department', span: 1.1, rows: [
              [{ kind: 'k8s', label: 'Production', icon: 'acaenv', nodes: [N('papp', 'aca', 'Container apps', 'one per app'), N('pdb', 'azpg', 'Databases', 'PostgreSQL or MongoDB'), N('pkv', 'keyvault', 'Key Vaults', 'one per app')] }],
              [{ kind: 'k8sdev', label: 'Development', icon: 'acaenv', nodes: [N('dapp', 'aca', 'Container apps', 'dev and test slots'), N('ddb', 'azpg', 'Databases', 'test data only'), N('dkv', 'keyvault', 'Key Vaults', 'dev secrets')] }]], notes: ['_No public address in a spoke. Private endpoints only.'] },
            { kind: 'sub', id: 'cspoke', label: 'Common spoke', icon: 'subscription', sub: 'shared apps and services', span: 1.1, rows: [
              [{ kind: 'k8s', label: 'Production', icon: 'acaenv', nodes: [N('sapp', 'aca', 'Shared apps', 'used by everyone'), N('aigw', 'aigw', 'AI gateway', 'the only way to models'), N('fnd', T.foundry[0], T.foundry[1], 'models in the EU data zone')] }],
              [{ kind: 'k8sdev', label: 'Development', icon: 'acaenv', nodes: [N('sdapp', 'aca', 'Shared apps', 'dev and test slots'), N('run', 'terminal', 'Runners', 'throw-away, one per job'), N('reg', 'acr', 'Registry', 'images, by version')] }]], notes: ['_Paid by all: split between departments by an agreed key.'] },
            { kind: 'sub', id: 'aspoke', label: 'API gateway spoke', icon: 'subscription', span: 0.6, nodes: [N('apim', 'apim', 'API gateway', 'API Management, no public address')], notes: ['**One product per system.', 'One identity and one quota per calling app.', 'Development apps reach test systems only.', '_The only spoke routed to the data centre.'] }],
          [{ kind: 'sub', label: 'Management', icon: 'mg', sub: 'one place to watch, to budget and to audit', nodes: [N('mon', 'monitor', 'Monitoring', 'logs, metrics, traces'), N('cost', 'cost', 'Cost Management', 'per subscription and per app'), N('bud', 'budgets', 'Budgets', 'alerts per department and app'), N('pol', 'policy', 'Policy', 'rules on every subscription'), N('def', 'defender', 'Defender', 'security posture'), N('bkp', 'backup', 'Backups', 'databases and files')] }]] },
        { w: 240, rows: [
          [{ kind: 'onprem', id: 'dc', label: T.sites.dc, icon: 'building', nodes: [N('sys', 'server', 'Client systems', T.systems.map(x => x[1]).join(', '))] }],
          [{ kind: 'azure', label: 'Azure, second region', icon: 'azure', nodes: [N('dr', 'backup', 'Backup copies', 'locked against deletion')] }],
          [{ kind: 'box', label: 'How the bill is split', icon: 'cost', notes: ['**Department spoke', '_Its subscription is its bill: apps, databases and vaults, dev and prod.', '**Common spoke', '_Split between departments by a key agreed once a year.', '**Model tokens', '_Metered per app by the AI gateway, charged to the department of the app.', '_Every resource carries two tags, app and owner.'] }]] }],
      [{ kind: 'k8s', label: 'Inside each container app', icon: 'aca', sub: 'the same in development and in production', nodes: [N('icopy', 'copy', 'Two or more copies', 'in separate zones, more under load'), N('ife', 'template', 'Front end', 'container'), N('iapi', 'api', 'API', 'container, in the same copy'), N('idb', 'azpg', 'Database', 'managed service, private endpoint'), N('ikv', 'keyvault', 'Key Vault', 'secrets, read by the app only'), N('iid', 'mi', 'Managed identity', 'no password to the database or the gateways')] }]
    ],
    edges: [
      ['@hub', '@dspoke', { both: true, label: 'peering' }], ['@hub', '@cspoke', { both: true, label: 'peering' }], ['@hub', '@aspoke', { both: true, label: 'peering' }],
      ['vpn', '@dc', { label: 'site link' }], ['papp', 'pdb'], ['dapp', 'ddb'], ['aigw', 'fnd'], ['run', 'reg'],
      ['bkp:r', 'dr:l', { mx: '@lz:r+7' }], ['ife', 'iapi'], ['iapi', 'idb']
    ]
  };
}

// ---------------------------------------------------------------- inference
function inference(T, s) {
  const local = s === 's1', cloud = s === 's3';
  const gwKind = cloud ? 'azure' : 'onprem';
  const callers = { kind: 'lane', label: 'Who calls a model', icon: 'users', w: 220, nodes: [N('capps', 'stack', 'Apps in production', 'internal and external'), N('cpipe', 'agent', 'Pipeline agents', 'conformity review, tests, release notes'), N('cdev', 'terminal', 'Development', 'apps in dev, developers')], cols: 1 };
  const gateway = { kind: gwKind, id: 'gwp', label: 'AI gateway', icon: cloud ? 'aigw' : 'router', sub: cloud ? T.gateway.cloud + ', common spoke' : 'one in each cluster', w: 300,
    nodes: [N('gw', cloud ? 'aigw' : 'router', 'One address for every app', 'speaks the OpenAI API')],
    notes: ['**On every call', 'Checks the identity or key of the calling app.', 'Applies its budget and its quota.', 'Picks the place from the class of the data.', 'Records usage and cost per app.', 'Keeps no prompt and no answer.',
      '**The only way out', 'Provider keys exist here only. Only the gateway reaches the providers.',
      '**One dialect', 'Every place speaks the OpenAI API. An app changes model by changing a name.'] };
  const outside = { kind: 'ext', id: 'outside', label: local ? 'Outside · two providers, reached over the internet' : 'Direct contracts, reached over the internet', icon: 'world',
    rows: [T.outside.map((o, i) => ({ nodes: [N('out' + i, o[0], o[1], o[2])], notes: [o[3] || '', '_One key and one budget per app. No training on client data.'] }))] };
  let places;
  if (local) {
    places = { span: 1, rows: [
      [{ kind: 'onprem', id: 'local', label: 'Local · one GPU VM in the production cluster', icon: 'nvidia', nodes: [...T.gpu.models.map((m, i) => N('nim' + i, m[0], m[1], m[2])), N('dyn', 'split', 'NVIDIA Dynamo', 'routes across GPUs: added with the second', { dash: true, bw: 150 })],
        rows: [[{ kind: 'band', label: T.gpu.halves[0], icon: 'gpu' }, { kind: 'band', label: T.gpu.halves[1], icon: 'gpu' }, { w: 200, notes: ['**' + T.gpu.card + ',', '_passed whole to the VM.'] }]],
        notes: ['Each model has its own half: one cannot starve or crash the other. Embeddings and small models stay on CPU in the cluster.', '!One GPU is one point of failure. If the GPU VM stops, standard calls go outside and confidential calls wait.'] }],
      [outside]] };
  } else {
    places = { span: 1, rows: [
      [{ kind: 'azure', id: 'local', label: cloud ? 'Microsoft Foundry · common spoke' : 'Microsoft Foundry · client Azure subscription', icon: 'azure', rows: [[
        { w: 170, nodes: [N('fnd', T.foundry[0], T.foundry[1], T.foundry[2])] },
        { notes: ['**The default place', 'Chat, vision on documents, speech and images, from the models Microsoft sells itself, deployed in the EU data zone.', cloud ? 'Reached on a private path, with the Azure identity of the gateway.' : 'Reached over the site link or the internet, with one key per app held by the gateway.', '_Paid per token on the Azure invoice. No GPU to buy, no model to run.'] }]] }],
      [outside]] };
  }
  const dev = local && T.gpu.dev
    ? { kind: 'zone', label: 'Development · the ' + T.gpu.dev[1], icon: 'flask', rows: [[{ w: 150, nodes: [N('devbox', T.gpu.dev[0], T.gpu.dev[1], 'at ' + T.sites.hq)] }, { notes: ['NIM runs on it with the same API as production, and the same chat model can be loaded. It is slower, and it stands alone.', 'It serves the development cluster, the test slots and research.', '**Production never calls it.'] }]] }
    : { kind: 'zone', label: 'Development', icon: 'flask', notes: ['Development calls the same providers through the same gateway, with its own keys and small budgets.', '**No model runs on a development machine.'] };
  const which = { kind: 'lane', label: 'Which place answers', icon: 'split', span: 1.1, pills: local
    ? [['confidential', 'x', 'Local only. The request never leaves the data centre.'], ['standard', 'i', 'Local first. Outside when the GPU is busy or stopped.'], ['not hosted locally', '', 'Outside: image, video, real-time voice, the largest models.']]
    : [['confidential', 'x', 'Foundry only, models sold by Microsoft, EU data zone.'], ['standard', 'i', 'Foundry first, then the direct contracts.'], ['not on Foundry', '', `${T.outside.map(o => o[1]).join(' or ')}, by the gateway only.`]] };
  const bottom = local
    ? { kind: 'lane', label: 'The NVIDIA stack on the GPU VM, layer by layer', icon: 'stack', nodes: [N('l1', 'server', 'GPU host', 'one physical GPU'), N('l2', 'vm', 'GPU VM', 'worker of the production cluster'), N('l3', 'nvidia', 'GPU Operator', 'driver, metrics, splits the GPU in two'), N('l4', 'nvidia', 'NIM Operator', 'installs, caches and updates the models'), N('l5', 'nvidia', 'NIM services', 'chat and vision, each with its engine'), N('l6', 'split', 'Dynamo', 'with the second GPU', { dash: true, bw: 130 }), N('l7', 'certificate', 'AI Enterprise', 'licence and support')] }
    : { kind: 'lane', label: 'How the cost of models reaches the right department', icon: 'cost', nodes: [N('c1', 'key', 'App identity', 'each app calls with its own'), N('c2', 'router', 'Gateway counts', 'tokens per app and per model'), N('c3', 'gauge', 'Monthly budget', 'alerts, then stops'), N('c4', 'history', 'Usage log', 'kept, no prompt content'), N('c5', 'checklist', 'Invoices checked', 'the providers against the log'), N('c6', 'percent', 'Monthly statement', 'each department pays for its apps')] };
  return {
    id: s + '-inference',
    aria: `Scenario ${s.slice(1)} inference. Apps in production, the pipeline agents and development all call one AI gateway, which speaks the OpenAI API, checks the calling app, applies its budget, picks the place from the class of the data and records the cost. ${local ? `The local place is one GPU virtual machine in the production cluster with ${T.gpu.card}, running ${T.gpu.models.map(m => m[1]).join(' and ')}. NVIDIA Dynamo is added with a second GPU. Confidential data stays local.` : 'No model runs on client hardware. Microsoft Foundry, deployed in the EU data zone, is the default place and the only one for confidential data.'} ${T.outside.map(o => o[1]).join(' and ')} serve what the first place does not, reached by the gateway only.`,
    rows: [[callers, gateway, places], [dev, which], [bottom]],
    edges: [
      ['capps', 'gw'], ['cpipe', 'gw'], ['cdev', 'gw', { dash: true }],
      ['gw:r', '@local', { label: local ? 'local first' : 'Foundry first', ls: 0 }],
      ['gw:r', '@outside', local ? { label: 'outside', ls: -1 } : {}],
      ...(local ? [['l1', 'l2'], ['l2', 'l3'], ['l3', 'l4'], ['l4', 'l5'], ['l5', 'l6', { dash: true }], ['l6', 'l7', { dash: true }]] : [['c1', 'c2'], ['c2', 'c3'], ['c3', 'c4'], ['c4', 'c5'], ['c5', 'c6']])
    ]
  };
}

// ---------------------------------------------------------------- CI/CD
function cicd(T, s) {
  const F = FORGE[forgeOf(T, s)], cloud = s === 's3';
  const envDev = cloud ? 'Development environment' : 'Development cluster', envProd = cloud ? 'Production environment' : 'Production cluster';
  const app = (T.apps.examples[0] || 'app').toLowerCase().replace(/[^a-z0-9]+/g, '');
  const reg = cloud ? `${short(T.client).toLowerCase()}.azurecr.io` : `registry.${T.domain}`;
  return {
    id: s + '-cicd',
    aria: `Scenario ${s.slice(1)} delivery chain. Every app has one ${F.project}, one monorepo with front end, back end, deployment, documentation and tests. A vibe coder works with Claude Code or Codex and every change is a ${F.change.toLowerCase()}. The dev pipeline runs on every change: the conformity agent reviews it, ${T.review[0]} reviews the code and Trivy scans it, one image per service is built and named by convention, AI test agents play each user story three times, and the app is deployed to development. The prod pipeline runs when the app owner tags a version: the same image is promoted without a rebuild and scanned again, an agent writes the release note, the owner approves, with IT for external apps, and the app is deployed to production with automatic rollback. ${cloud ? 'Secrets live in Azure Key Vault, one vault per app and per environment, read with the managed identity of the app.' : 'Secrets are sealed files that only the target cluster can open into Kubernetes Secrets.'}`,
    rows: [
      [{ kind: 'lane', label: `1 · One ${F.project} per app, one monorepo`, icon: F.icon, rows: [[
        { span: 1.1, nodes: [N('dev', 'users', 'Vibe coder', 'business or IT'), N('cc', 'terminal', 'Claude Code or Codex', 'guided by the rules file'), N('proj', F.icon, F.project, 'one per app, created from the template'), N('mr', 'pr', F.change, F.changeSub)] },
        { kind: 'box', label: 'What is in the monorepo', icon: 'filecode', mono: [['frontend/', 'React, TypeScript'], ['backend/', 'FastAPI, or Node.js with TypeScript'], ['deploy/', cloud ? 'container app parameters, per environment' : 'what each cluster must run, sealed secrets'], ['docs/', 'architecture, API, deployment, data'], ['tests/', 'unit tests, user stories for the test agents'], [F.ci, F.ciSub], ['AGENTS.md', 'the rules for coding assistants'], ['CHANGELOG.md', 'written by the pipeline']] }]] }],
      [{ kind: cloud ? 'azure' : 'onprem', id: 'devp', label: '2 · Dev pipeline: runs on every change and on every merge to main', icon: 'checklist', rows: [[
        { span: 4, nodes: [N('conf', 'agent', 'Conformity review', 'the agent checks the change'), N('vuln', 'trivy', 'Vulnerability check', T.review[0] + ' review, Trivy scan'), N('build', 'package', 'Build and version', 'one image per service, named by convention'), N('slot', 'slot', 'Slot machine', 'AI test agents play each user story three times'), N('ddep', 'rocket', 'Deploy to dev', cloud ? 'a new revision of the container app' : 'the cluster pulls the new version itself')], notes: ['_A blocking finding stops the pipeline. The agent posts the reason and a proposed fix on the ' + F.change.toLowerCase() + '.'] },
        { kind: 'k8sdev', id: 'devenv', label: envDev, icon: cloud ? 'acaenv' : 'k8s', nodes: [N('dns', 'stack', `app.dev.${T.domain}`, 'test slots, then the dev copy of the app')] }]] }],
      [{ kind: cloud ? 'azure' : 'onprem', id: 'prodp', label: '3 · Prod pipeline: runs when the app owner tags a version', icon: 'rocket', rows: [[
        { span: 4, nodes: [N('tag', 'tag', 'Version tag', 'v1.5.0 on main, by the app owner'), N('promo', 'copy', 'Same image, promoted', 'never rebuilt, scanned again'), N('notes', 'history', 'Release note', 'written by an agent from the merged changes'), N('appr', 'usercheck', 'Approval', 'the owner, plus IT for external apps'), N('pdep', 'rocket', 'Deploy to prod', cloud ? 'new revision, previous kept for rollback' : 'pulled by the cluster, automatic rollback')], notes: ['_The image that runs in production is the one tested in development: nothing is built twice.' + (cloud ? '' : ' No pipeline holds a cluster key.')] },
        { kind: 'k8s', id: 'prodenv', label: envProd, icon: cloud ? 'acaenv' : 'k8s', nodes: [N('pns', 'stack', `app.${T.domain}`, cloud ? 'one container app per app' : 'one namespace per app')] }]] }],
      [{ kind: 'box', label: 'What the conformity agent checks', icon: 'agent', kv: [['Authentication', 'Entra ID sign-in. No local accounts.'], ['Authorisation', 'Every API route checks token and role.'], ['Tech stack', 'React. FastAPI or Node.js with TypeScript.'], ['Data', `PostgreSQL or MongoDB. ${T.master.name} read-only.`], ['Models', 'Through the AI gateway only.'], ['Secrets', 'None in code, image or pipeline.'], ['Container', 'Non-root, health checks, pinned base image.'], ['Documentation', 'The docs/ folder matches the code.']], notes: ['_The rule book is a versioned file in ' + F.name + '. Blocking rules stop the pipeline.'] },
       { kind: 'box', label: 'Image name and version', icon: 'tag', items: [{ notes: [{ t: `${reg}/apps/<app>/<service>:<version>`, cls: 'mono' }] }, { kv: [['Change', `for the test slot, deleted after 7 days: .../${app}/backend:mr218-3f9c2ab1`], ['Development', `on every merge to main: .../${app}/backend:dev-3f9c2ab1`], ['Release', `the dev image, with a new tag: .../${app}/backend:1.5.0`]] }, { notes: ['Never rebuilt, never overwritten, never "latest". Deployed by digest.'] }] },
       cloud
        ? { kind: 'box', label: 'Secrets stay in Key Vault', icon: 'lock', nodes: [N('kv', 'keyvault', 'Key Vault', 'one per app and environment'), N('mi', 'mi', 'Managed identity', 'of the container app'), N('ca', 'aca', 'Container app', 'reads at start-up')], notes: ['A development identity cannot open a production vault.', 'Never in code, in an image or in a pipeline variable.'] }
        : { kind: 'box', label: 'Secrets stay in Kubernetes', icon: 'lock', nodes: [N('sfile', 'filecode', 'Sealed file', 'encrypted, in deploy/'), N('sctl', 'key', 'Controller', 'holds the cluster key'), N('ksec', 'lock', 'Kubernetes Secret', 'in the app namespace')], notes: ['One key per cluster: a dev secret cannot open in prod.', 'Never in code, in an image or in a pipeline variable.'] }]
    ],
    edges: [
      ['dev', 'cc'], ['cc', 'proj'], ['proj', 'mr'], ['mr', '@devp'],
      ['conf', 'vuln'], ['vuln', 'build'], ['build', 'slot'], ['slot', 'ddep'], ['ddep', '@devenv'],
      ['ddep', '@prodp', { label: 'the owner decides to release' }],
      ['tag', 'promo'], ['promo', 'notes'], ['notes', 'appr'], ['appr', 'pdep'], ['pdep', '@prodenv'],
      ...(cloud ? [['kv', 'mi'], ['mi', 'ca']] : [['sfile', 'sctl'], ['sctl', 'ksec']])
    ]
  };
}

// ---------------------------------------------------------------- data
function data(T, s) {
  const M = T.master, cloud = s === 's3';
  const fam2 = cloud
    ? { kind: 'azure', label: 'Family 2 · App-specific data', icon: 'database', sub: 'one managed database per app, in the spoke of the app', rows: [
        [{ kind: 'k8s', label: 'One app, one container app', icon: 'aca', nodes: [N('api', 'aca', 'Container app', 'FastAPI or Node.js'), N('dbc', 'azpg', 'Managed database', 'PostgreSQL flexible server, or DocumentDB for MongoDB'), N('rep', 'copy', 'Standby', 'in another zone')], notes: ['**No database runs as a container.', '_Reached on a private endpoint, with the managed identity of the app.'] }],
        [{ kind: 'box', label: 'Backup', icon: 'backup', nodes: [N('blob', 'blob', 'Blob Storage', 'files and media'), N('pitr', 'backup', 'Continuous backup', 'restore one app to a chosen minute'), N('off', 'azure', 'Second region', 'copy of the backups')] }],
        [{ kind: 'box', label: 'Rules for app data', icon: 'checklist', notes: ['PostgreSQL by default. MongoDB when the app stores documents. Nothing else.', 'One database per app. Only that app connects to it.', 'Schema changes are migrations kept in the monorepo.', `Master data is read from ${M.name}. An app may keep a search index of it, never a second master.`, 'Development databases hold test data only.'] }]] }
    : { kind: 'onprem', label: 'Family 2 · App-specific data', icon: 'database', sub: 'one database per app, inside the cluster', rows: [
        [{ kind: 'k8s', label: 'One app, one namespace', icon: 'k8s', nodes: [N('api', 'box', 'API container', 'FastAPI or Node.js'), N('dbc', 'postgres', 'Database container', 'PostgreSQL or MongoDB, run by an operator'), N('rep', 'copy', 'Replica', 'on another worker VM'), null, N('vol', 'nas', 'Persistent volume', 'replicated storage'), N('vol2', 'nas', 'Its own volume', '')], cols: 3, notes: ['**The data lives in the volume: not in the container, not on one machine.', '_A container can be replaced without losing a row.'] }],
        [{ kind: 'box', label: 'Backup', icon: 'backup', nodes: [N('obj', 'backup', 'Object storage', 'S3, versioned, in the data centre'), N('off', 'building', 'Off-site copy', T.sites.dr)], notes: ['Change log archived every few minutes. One app restorable alone, to a chosen minute.'] }],
        [{ kind: 'box', label: 'Rules for app data', icon: 'checklist', notes: ['PostgreSQL by default. MongoDB when the app stores documents. Nothing else.', 'One database per app. Only that app connects to it.', 'Schema changes are migrations kept in the monorepo.', `Master data is read from ${M.name}. An app may keep a search index of it, never a second master.`, 'Files and media go to object storage, not to the database.', 'Development databases hold test data only.'] }]] };
  return {
    id: s + '-data',
    aria: `Scenario ${s.slice(1)} data, in two families. Family 1 is ${T.client} ${M.what}. The source systems ${M.sources.map(x => x[1]).join(', ')} load into ${M.name}, which holds the single copy as raw data, modelled data and data products. ${M.readers.map(x => x[1]).join(', ')} and apps read the data products. Each app has one read-only role, and a correction goes back to the source system through its API. No app writes to ${M.name}. Family 2 is app-specific data: each app has its own PostgreSQL or MongoDB database, ${cloud ? 'as a managed Azure service with continuous backup' : 'run as a container by an operator with its data in persistent volumes, archived to object storage and copied to the recovery site'}, so one app can be restored alone to a chosen minute.`,
    rows: [[
      { kind: 'lane', label: `Family 1 · ${T.client} ${M.what}`, icon: M.icon, sub: 'shared, governed, read by apps', rows: [[
        { kind: 'ext', id: 'srcs', label: 'Source systems', icon: 'server', w: 140, nodes: M.sources.map((x, i) => N('src' + i, x[0], x[1], x[2] || '')), cols: 1 },
        { span: 1.4, rows: [
          [{ kind: M.kind || 'snow', id: 'mstore', label: M.name, icon: M.icon, sub: 'the single copy', nodes: [N('raw', 'database', 'Raw data', 'loaded from the sources'), N('model', 'stack', 'Modelled data', 'one model per domain'), N('marts', 'grid', 'Data products', 'marts and semantic views')], cols: 1,
            rows: [[{ kind: 'box', label: 'Access rules', icon: 'lock', notes: ['One read-only role per app.', 'A person reads with their own rights, through Entra sign-in.', 'Row and column rules are set by the data owner.', `No app writes to ${M.name}.`, 'Every read is logged.'] }]] }]] },
        { kind: 'box', label: 'Who reads it', icon: 'eye', w: 150, nodes: [...M.readers.map((x, i) => N('rd' + i, x[0], x[1], x[2] || '')), N('apps', 'stack', 'Apps', 'read-only, one role per app'), N('wb', 'api', 'System APIs', 'a correction goes back to the source')], cols: 1 }]] },
      fam2]],
    edges: [
      ...M.sources.map((x, i) => ['src' + i, '@mstore']),
      ['raw', 'model'], ['model', 'marts'],
      ...M.readers.map((x, i) => ['marts', 'rd' + i]), ['marts', 'apps'], ['apps', 'wb'],
      ['api', 'dbc'], ['dbc', 'rep', { both: true }],
      ...(cloud ? [['pitr', 'off']] : [['dbc', 'vol'], ['rep', 'vol2'], ['obj', 'off']])
    ]
  };
}

// ---------------------------------------------------------------- software stack
function software(T, s) {
  const cloud = s === 's3', M = T.master;
  return {
    id: s + '-software',
    aria: `Scenario ${s.slice(1)} software stack. Three choices are accepted: React with TypeScript in front, FastAPI in Python or Node.js in TypeScript behind, PostgreSQL or MongoDB for data. Each service is one Docker image${cloud ? ' and the images of an app run together in one container app' : ' and runs on Kubernetes'}. The browser reaches ${cloud ? 'Application Gateway' : 'the gateway'}. ${cloud ? 'The built-in sign-in of Container Apps' : 'A sign-in proxy'} signs the user in with Entra ID or External ID through OpenID Connect and keeps a session cookie. The API checks the signed token and the role on every request, then talks to its own database, to the AI gateway for models and to ${M.name} with a read-only role. PHP, Java, .NET, other databases, home-made sign-in and model keys inside an app are not accepted for new apps.`,
    rows: [
      [{ w: 200 }, { kind: 'azure', id: 'idp', label: 'Microsoft Entra', icon: 'azure', nodes: [N('entra', 'entra', 'Entra ID', T.idp[1]), ...(T.externals ? [N('extid', 'entraext', 'External ID', T.externals[0].toLowerCase())] : [])] }, { span: 1.6 }],
      [{ kind: 'lane', label: 'Device', icon: 'laptop', w: 200, nodes: [N('user', 'laptop', 'Browser', 'React app, no token stored')] },
       { kind: cloud ? 'k8s' : 'k8s', id: 'runtime', label: cloud ? 'Container Apps environment' : 'Kubernetes cluster', icon: cloud ? 'acaenv' : 'k8s', sub: cloud ? 'one container app per app' : 'one namespace per app', nodes: [
          N('gw', cloud ? 'appgw' : 'traefik', cloud ? 'Application Gateway' : 'Gateway', 'TLS, one host per app'), N('authp', 'key', cloud ? 'Built-in sign-in' : 'Sign-in proxy', 'OpenID Connect, session cookie'), N('api', 'api', 'API', 'FastAPI or Node.js: checks every token'), N('db', cloud ? 'azpg' : 'database', 'Own database', 'PostgreSQL or MongoDB'),
          null, N('aigw', cloud ? 'aigw' : 'router', 'AI gateway', 'app identity, budget'), N('snow', M.icon, M.name, 'read-only role'), cloud ? N('apim', 'apim', 'API gateway', 'client systems') : N('other', 'stack', 'Another app', 'short-lived workload token')], cols: 4,
         notes: ['**Given by the app template', '_Gateway and sign-in configuration, token check for FastAPI and Node.js, network rule: the API accepts traffic from the gateway only, role helper, health checks, logs.', '_A request without a valid token is refused, even from inside. Roles come from Entra groups, one set per app.'] }],
      [{ kind: 'lane', label: 'Accepted stack', icon: 'checklist', sub: 'what the template gives and the conformity agent accepts', span: 2.2, nodes: [N('fe', 'atom', 'Front end', 'React, TypeScript'), N('be1', 'bolt', 'Back end, choice 1', 'FastAPI, Python'), N('be2', 'hex', 'Back end, choice 2', 'Node.js, TypeScript'), N('dbs', 'postgres', 'Database', 'PostgreSQL or MongoDB'), N('img', 'package', 'Packaging', 'one Docker image per service')] },
       { kind: 'xonly', label: 'Not accepted for new apps', icon: 'lock', notes: ['PHP and Laravel, Java, .NET.', 'Any other database engine.', 'Home-made sign-in or local passwords.', 'Model or provider keys inside an app.', '_Existing apps on another stack keep running. They move when they are next rewritten.'] }]
    ],
    edges: [
      ['user', 'gw', { label: T.domain.length < 26 ? 'app.' + T.domain : 'https' }], ['gw', 'authp'], ['authp', '@idp', { label: 'sign-in' }], ['authp', 'api', { label: 'signed token' }], ['api', 'db'],
      ['api', 'aigw'], ['api', 'snow'], ['api', cloud ? 'apim' : 'other']
    ]
  };
}

export function scenarioDiagrams(T) {
  const out = [];
  for (const s of ['s1', 's2', 's3']) {
    if (T.scenarios && !T.scenarios.includes(s)) continue;
    out.push(s === 's3' ? archCloud(T) : archOnprem(T, s));
    out.push(s === 's3' ? computeCloud(T) : computeOnprem(T, s));
    out.push(inference(T, s), cicd(T, s), data(T, s), software(T, s));
  }
  return out;
}
