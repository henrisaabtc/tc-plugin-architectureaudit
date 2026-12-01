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
    models: [['chat', 'NIM, chat completion', 'open model, up to 40B parameters', 'NIM chat', '40B model'], ['eye', 'NIM, vision-language', 'reads images and scanned documents', 'NIM VLM', 'vision']],
    note: 'A 40B chat model takes about 20 GB at 4-bit precision and 40 GB at 8-bit. The rest of its half is working memory for conversations.',
    dev: ['nvidia', 'DGX Spark', 'development inference'] // null when there is no development GPU box
  },
  outside: [
    // [icon, label, sub, role when a local GPU is first, role when Foundry is first, contract terms]
    ['route', 'OpenRouter', 'one contract, many model makers', 'For what is not hosted: image and video generation, other chat models.', 'For what Foundry does not carry: video generation, models from Google, ByteDance and others.', 'European route, zero retention, allowed providers listed, one key and one budget per app.'],
    ['openai', 'OpenAI', 'direct contract', 'For OpenAI models: voice in real time, speech in and out.', 'For the few OpenAI features not yet on Foundry, and as the fallback when Foundry is down.', 'European project, no training on client data, one project and one budget per app.']
  ],
  foundryModels: [['chat', 'Chat and reasoning', 'assistants, agents, document extraction'], ['eye', 'Vision', 'scanned documents, product photos'], ['mic', 'Speech', 'voice, in and out'], ['photo', 'Images', 'generate and edit']],
  foundry: ['foundry', 'Microsoft Foundry', 'EU data zone, paid per token'],
  gateway: { onprem: 'LiteLLM, pinned copy', cloud: 'API Management' },
  // The API gateway is the only way from an app to a system, to the master-data platform or to another app.
  apiGateway: { onprem: 'open-source gateway, pinned copy', cloud: 'API Management' },
  departments: ['Department A', 'Department B'],
  systems: [['sap', 'SAP'], ['diamond', 'PIM'], ['server', 'Other systems']], // systems of record that stay on-prem in s3
  usage: null,                                              // measured load today, e.g. 'Today the apps use about 200 GB on one server.'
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
const WORD = ['no', 'one', 'two', 'three', 'four', 'five', 'six'];

// ---------------------------------------------------------------- overview, on-prem family (s1, s2)
function archOnprem(T, s) {
  const F = FORGE[forgeOf(T, s)], gpu = s === 's1';
  const M = T.master;
  const fed = 'fed by ' + M.sources.map(x => x[1]).join(', ');
  const right = gpu
    ? [[{ kind: 'ext', id: 'outside', label: 'Outside model providers', icon: 'world', nodes: T.outside.map((o, i) => N('out' + i, o[0], o[1], o[2])), notes: ['Reached over the internet, by the AI gateway only.', '**Confidential data never takes this road. It stays on the GPU VM.'] }],
       ...(T.gpu.dev ? [[{ kind: 'onprem', id: 'hq', label: T.sites.hq, icon: 'building', nodes: [N('devbox', T.gpu.dev[0], T.gpu.dev[1], T.gpu.dev[2])] }]] : [])]
    : [[{ kind: 'lane', id: 'outside', label: 'Three token providers', icon: 'world', rows: [
        [{ kind: 'azure', label: `Azure, ${T.client} subscription`, icon: 'azure', nodes: [N('fnd', T.foundry[0], T.foundry[1], 'the default place')] }],
        [{ kind: 'ext', label: 'Direct contracts', icon: 'world', nodes: T.outside.map((o, i) => N('out' + i, o[0], o[1], o[2])) }]] }]];
  return {
    id: s + '-arch',
    aria: `Scenario ${s.slice(1)} on one page. Everything ${T.client} builds runs in the ${T.sites.dc} on two Kubernetes clusters made of virtual machines. ${gpu ? 'The production cluster holds a GPU virtual machine with NVIDIA NIM models, and the AI gateway reaches outside providers for what is not hosted.' : 'No model runs on client hardware: every model call leaves through the AI gateway to Microsoft Foundry first, then to direct contracts.'} Staff and outsiders sign in with Microsoft Entra. Apps never call a system directly: the API gateway in the production cluster is the only way to the ${T.client} systems of record, to the data products of ${M.name}, which apps read and never write, and to other apps' APIs. ${F.name} holds one project per app and runs two pipelines, one to each cluster. Backups go to object storage and are copied to the recovery site.`,
    rows: [
      [{ w: 150 }, { kind: 'azure', id: 'idp', label: 'Microsoft cloud, sign-in', icon: 'azure', nodes: [N('entra', 'entra', T.idp[0], T.idp[1]), ...(T.externals ? [N('extid', 'entraext', T.extIdp[0], T.extIdp[1])] : [])] },
        { kind: M.kind || 'snow', id: 'master', label: M.name, icon: M.icon, sub: M.what, span: 0.85, nodes: [N('mdp', 'grid', 'Data products', fed)] }, { w: 260 }],
      [{ w: 150, rows: [
          [{ id: 'usersp', grow: true, nodes: [N('staff', 'laptop', T.staff[0], T.staff[1], { alignY: 'gwi' }), ...(T.externals ? [N('extu', 'phone', T.externals[0], T.externals[1], { alignY: 'fw' })] : [])], cols: 1 }],
          [{ kind: 'ext', label: 'SaaS', icon: 'world', nodes: [N('cr', 'chat', T.review[0], T.review[1]), ...T.saas.map((x, i) => N('saas' + i, x[0], x[1], x[2]))], cols: 1 }]] },
        { kind: 'onprem', id: 'dc', label: T.sites.dc, icon: 'building', rows: [
          [...(T.externals ? [{ kind: 'zone', id: 'dmz', label: 'DMZ', icon: 'shield', w: 150, items: [{ gap: 72 }, { nodes: [N('fw', 'firewall', 'Firewall + WAF', 'reverse proxy'), N('gwx', 'traefik', 'Gateway', 'external entry')], cols: 1 }] }] : []),
            { kind: 'k8s', id: 'prod', label: 'Production cluster', icon: 'k8s', sub: `${3 + T.workers + (gpu ? 1 : 0)} VMs`, nodes: [N('gwi', 'traefik', 'Gateway', 'internal entry'), N('apps', 'stack', 'Apps', 'React + API, one namespace each'), N('aigw', 'router', 'AI gateway', 'one address, one key per app'), null, N('apigw', 'plug', 'API gateway', 'the only way to systems and data'), null], cols: 3, rows: [[
              { kind: 'zone', label: 'App data', icon: 'database', span: 0.8, nodes: [N('pg', 'postgres', 'PostgreSQL', 'per app'), N('mongo', 'leaf', 'MongoDB', 'per app')] },
              gpu ? { kind: 'zone', id: 'gpuvm', label: 'GPU VM', icon: 'nvidia', sub: T.gpu.card, span: 1.3, nodes: [...T.gpu.models.map((m, i) => N('nim' + i, m[0], m[3] || m[1], m[4] || m[2])), N('dyn', 'split', 'Dynamo', 'with a 2nd GPU', { dash: true })] }
                  : { kind: 'zone', label: 'Models', icon: 'cloud', sub: 'none on client hardware', span: 1.3, notes: ['**No GPU to buy, no model server to run.', 'Every model call leaves through the AI gateway, to three token providers.', ...(T.gpu.dev ? [`_No ${T.gpu.dev[1]} either.`] : [])] }]] }],
          [{ kind: 'zone', id: 'forge', label: F.name, icon: F.icon, nodes: [N('proj', 'branch', 'Projects', 'one per app, monorepo'), N('reg', 'package', 'Registry', 'versioned images'), N('pprod', 'rocket', 'Prod pipeline', 'on a version tag'), N('pdev', 'checklist', 'Dev pipeline', 'on every change')] },
            { kind: 'k8sdev', id: 'dev', label: 'Development cluster', icon: 'k8s', sub: `${1 + T.devWorkers} VMs`, span: 1.1, nodes: [N('dapps', 'stack', 'Apps in dev', 'same images as prod'), N('slot', 'slot', 'Test slots', 'AI test agents, three draws'), N('ddb', 'database', 'Dev databases', 'test data only'), N('dgw', 'router', 'AI gateway', 'dev keys')] }],
          [{ kind: 'zone', label: 'Shared by both clusters', icon: 'eye', nodes: [N('mon', 'grafana', 'Monitoring', gpu ? 'apps, clusters, GPU, model cost' : 'apps, clusters, model cost'), N('bkp', 'backup', 'Backups', 'databases, volumes, cluster state, ' + F.name), N('obj', 'nas', 'Object storage', 'S3, versioned')] }]] },
        { w: 260, rows: [...right, [{ kind: 'onprem', id: 'systems', label: `${T.client} systems`, icon: 'server', sub: 'of record', nodes: T.systems.map((x, i) => N('sys' + i, x[0], x[1], '')), cols: 3, notes: ['_Reached through the API gateway only.'] }], [{ kind: 'onprem', id: 'drsite', label: T.sites.dr, icon: 'building', nodes: [N('dr', 'backup', 'Off-site copies', 'restore, then rebuild')] }]] }]
    ],
    edges: [
      ['staff', 'gwi'], ...(T.externals ? [['extu', 'fw'], ['fw', 'gwx'], ['gwx', '@prod']] : []),
      ['gwi', 'apps'], ['apps', 'aigw'], ['apps', 'apigw'], ['apigw:r', '@systems', { label: 'systems of record', ls: 0 }],
      ['@prod', '@idp', { label: 'sign-in' }],
      ['@prod', '@master', { label: 'data products, through the API gateway' }],
      ['aigw', '@outside', { label: gpu ? 'outside models' : 'every model call' }],
      ['proj', 'cr', { dash: true }],
      ['@forge', '@prod', { label: 'prod pipeline' }], ['@forge', '@dev'],
      ...(gpu && T.gpu.dev ? [['dgw:r', 'devbox:l', { mx: '@dc:r+7' }]] : [['dgw:r', '@outside', { dash: true, label: 'same providers, dev keys', ls: 0 }]]),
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
    aria: `Scenario 3 on one page. Everything ${T.client} builds runs in one Azure landing zone, built as a hub and spokes, in ${T.region}. Users enter through one public entry, Application Gateway with its web application firewall, and every app has its own address under ${T.domain}. Each department has its own spoke, which is its own subscription and its own bill, with Container Apps environments, one database and one Key Vault per app. Apps sign users in with Microsoft Entra. The API gateway spoke is the only way from an app to the systems that stay in the ${T.sites.dc}, to the data products of ${M.name}, which apps read and never write, and to other apps' APIs. The common spoke holds shared apps, the registry, the runners, Microsoft Foundry and the AI gateway, the only component that reaches the outside model providers. The hub and platform services are shared: firewall, site link, monitoring, cost management, policy and backups copied to a second region.`,
    rows: [
      [{ w: 150 }, { kind: 'azure', id: 'idp', label: 'Microsoft cloud, sign-in', icon: 'azure', nodes: [N('entra', 'entra', T.idp[0], T.idp[1]), ...(T.externals ? [N('extid', 'entraext', T.extIdp[0], T.extIdp[1])] : [])] },
        { kind: M.kind || 'snow', id: 'master', label: M.name, icon: M.icon, sub: M.what, span: 0.85, nodes: [N('mdp', 'grid', 'Data products', fed)] }, { w: 260 }],
      [{ w: 150, rows: [
          [{ nodes: [N('staff', 'laptop', T.staff[0], 'office, store or home'), ...(T.externals ? [N('extu', 'phone', T.externals[0], T.externals[1])] : [])], cols: 1 }],
          [{ kind: 'ext', label: 'SaaS', icon: 'world', nodes: [N('forge', F.icon, F.name, 'one project per app'), N('cr', 'chat', T.review[0], T.review[1]), ...T.saas.map((x, i) => N('saas' + i, x[0], x[1], x[2]))], cols: 1 }]] },
        { kind: 'azure', id: 'lz', label: 'Azure landing zone', icon: 'azure', sub: T.region, rows: [
          [{ kind: 'sub', id: 'entry', label: 'One public entry', icon: 'world', w: 150, nodes: [N('agw', 'appgw', 'Application Gateway', 'web firewall, one address per app'), N('dns', 'dns', 'DNS zone', '*.' + T.domain)], cols: 1 },
            { kind: 'sub', id: 'spokes', label: 'Department spokes', icon: 'subscription', sub: 'own subscription, own bill', span: 2, rows: [T.departments.slice(0, 2).map(spoke)] },
            { kind: 'sub', id: 'apimspoke', label: 'API gateway spoke', icon: 'subscription', nodes: [N('apim', 'apim', 'API gateway', 'API Management')], notes: ['**The only way to systems and data.', `${T.client} systems, ${M.name} data products, other apps.`, '_One product per system, one subscription per app.'] }],
          [{ kind: 'sub', id: 'common', label: 'Common spoke', icon: 'subscription', nodes: [N('run', 'terminal', 'Runners', 'dev and prod pipelines'), N('reg', 'acr', 'Registry', 'versioned images'), N('sapp', 'aca', 'Shared apps', 'used by every department'), N('fnd', T.foundry[0], T.foundry[1], 'EU data zone'), N('aigw', 'aigw', 'AI gateway', 'one address, one budget per app')] }],
          [{ kind: 'sub', label: 'Hub and platform services', icon: 'vnet', sub: 'shared by every spoke', nodes: [N('fw', 'azfw', 'Firewall', 'outbound allow-list'), N('vpn', 'vpngw', 'Site link', 'VPN, ExpressRoute later'), N('mon', 'monitor', 'Monitoring', 'apps, gateways, model usage'), N('cost', 'cost', 'Cost Management', 'one bill per department'), N('pol', 'policy', 'Policy', 'rules on every subscription'), N('bkp', 'backup', 'Backups', 'databases and files')] }]] },
        { w: 260, rows: [
          [{ kind: 'onprem', id: 'dc', label: T.sites.dc, icon: 'building', nodes: T.systems.map((x, i) => N('sys' + i, x[0], x[1], '')), notes: ['Systems of record stay where they are.', '**Reached by the API gateway only.', '_Nothing else in Azure has a route to this network.'] }],
          [{ kind: 'ext', id: 'outside', label: 'Outside model providers', icon: 'world', nodes: T.outside.map((o, i) => N('out' + i, o[0], o[1], o[2])), notes: ['_By the AI gateway only. Never confidential data.'] }],
          [{ kind: 'azure', id: 'region2', label: 'Azure, second region', icon: 'azure', nodes: [N('dr', 'backup', 'Backup copies', 'restore, then rebuild')] }]] }]
    ],
    edges: [
      ['staff', 'agw'], ...(T.externals ? [['extu', 'agw']] : []),
      ['agw', '@spokes'],
      ['@spokes', '@idp', { label: 'sign-in' }],
      ['@spokes', '@apimspoke'],
      ['@apimspoke', '@master', { label: 'data products, read-only' }],
      ['apim', '@dc', { label: 'site link' }],
      ['aigw', 'fnd', { label: 'Foundry first' }],
      ['aigw:r', '@outside', { label: 'outside models', ls: 0 }],
      ['forge:r', '@common'], ['run', 'reg'], ['forge', 'cr', { dash: true }],
      ['bkp:r', 'dr:l', { mx: '@lz:r+7' }]
    ]
  };
}

// ---------------------------------------------------------------- compute: Kubernetes and VMs (s1, s2)
// Physical hosts are vertical columns crossing the three bands (production, development, delivery),
// as in the reference drawing: one control plane and one worker per host, the GPU host on the right.
function computeOnprem(T, s) {
  const gpu = s === 's1', H = T.hosts, F = FORGE[forgeOf(T, s)], Z = T.sizes, GL = F.name === 'GitLab';
  const cols = H + (gpu ? 1 : 0);
  const colNodes = Array.from({ length: cols }, () => []);
  // place [node, column] pairs in a grid with `cols` columns, filling the first free row of each column
  const grid = items => {
    const rows = [];
    for (const [n, c] of items) { let r = 0; while (rows[r] && rows[r][c]) r++; rows[r] = rows[r] || Array(cols).fill(null); rows[r][c] = n; colNodes[c].push(n[0]); }
    return rows.flat();
  };
  const prod = grid([
    ...Array.from({ length: 3 }, (_, i) => [N('pcp' + i, 'k8s', 'Control-plane VM', Z.cp), i % H]),
    ...(gpu ? [[N('pgpu', 'nvidia', 'GPU worker VM', `${Z.gpu}, one GPU passed through`), H]] : []),
    ...Array.from({ length: T.workers }, (_, i) => [N('pw' + i, 'k8s', 'Worker VM', Z.worker), i % H])
  ]);
  const dev = grid([[N('dcp', 'k8s', 'Control-plane VM', Z.devcp), 0], ...Array.from({ length: T.devWorkers }, (_, i) => [N('dw' + i, 'k8s', 'Worker VM', Z.devworker), (i + 1) % H])]);
  const deliv = grid(GL
    ? [[N('glvm', 'gitlab', 'GitLab VM', Z.forge), 0], ...Array.from({ length: T.runners }, (_, i) => [N('rn' + i, 'terminal', `Runner VM, ${i ? 'prod' : 'dev'}`, Z.runner), (i + 1) % H])]
    : Array.from({ length: T.runners }, (_, i) => [N('rn' + i, 'terminal', `Runner VM, ${i ? 'prod' : 'dev'}`, Z.runner), i % H]));
  const nProd = 3 + T.workers + (gpu ? 1 : 0), nDev = 1 + T.devWorkers, nDel = (GL ? 1 : 0) + T.runners, total = nProd + nDev + nDel;
  // totals of vCPU and memory, from sizes written "16 vCPU, 128 GB"
  const sz = k => { const m = /(\d+)\s*vCPU\D+(\d+)\s*GB/.exec(Z[k] || ''); return m ? [+m[1], +m[2]] : [0, 0]; };
  const tally = [['cp', 3], ['worker', T.workers], ['gpu', gpu ? 1 : 0], ['devcp', 1], ['devworker', T.devWorkers], ['forge', GL ? 1 : 0], ['runner', T.runners]]
    .reduce((a, [k, n]) => [a[0] + sz(k)[0] * n, a[1] + sz(k)[1] * n], [0, 0]);
  // the VM count goes in the notes column: a subtitle would run into the first host column
  const band = (kind, id, label, icon, sub, notes, nodes) => ({ kind, id, label, icon, rows: [[{ w: 150, notes: [...(sub ? ['**' + sub] : []), ...notes] }, { nodes, cols }]] });
  const columns = [
    ...Array.from({ length: H }, (_, i) => ({ label: 'Host ' + (i + 1), icon: 'server', nodes: colNodes[i], top: 'prodband', bottom: 'delivband' })),
    ...(gpu ? [{ label: 'GPU host', icon: 'server', sub: 'new', nodes: colNodes[H], top: 'prodband', bottom: 'delivband' }] : [])
  ].filter(c => c.nodes.length);
  const right = gpu
    ? [...(T.gpu.dev ? [[{ kind: 'onprem', label: T.sites.hq, icon: 'building', nodes: [N('devbox', T.gpu.dev[0], T.gpu.dev[1], 'development inference and research')] }]] : [])]
    : [[{ kind: 'azure', label: `Azure, ${T.client} subscription`, icon: 'azure', nodes: [N('fnd', T.foundry[0], T.foundry[1], 'every model, paid per token')] }]];
  return {
    id: s + '-compute',
    aria: `Scenario ${s.slice(1)} Kubernetes and virtual machines. ${total} virtual machines run on ${H} hosts of the existing ${T.client} virtualisation platform${gpu ? ', plus one new host that carries the GPU' : '. There is no GPU host'}. The production cluster uses ${nProd} virtual machines: one control-plane machine and one worker on each host${gpu ? ', and one GPU worker on the GPU host' : ''}. The development cluster uses ${nDev}: one control-plane machine and ${T.devWorkers} workers. ${GL ? 'GitLab and its runners are' : 'The pipeline runners are'} ${nDel} more virtual machines outside the clusters. A perimeter firewall, ${T.externals ? 'a reverse proxy in the DMZ, ' : ''}one virtual address per cluster, replicated volume storage and object storage complete the platform. ${gpu ? (T.gpu.dev ? `The ${T.gpu.dev[1]} stays at ${T.sites.hq} for development inference.` : '') : `The only resource in Azure is Microsoft Foundry, in the ${T.client} subscription, which serves every model and is paid per token.`} Backups are copied to the ${T.sites.dr}. Inside each cluster, every app has its own namespace with a front end, an API, a database in a persistent volume and its secrets.`,
    rows: [
      [{ kind: 'onprem', id: 'dc', label: T.sites.dc, icon: 'building', sub: 'production site, existing virtualisation platform', span: 4, items: [
          { gap: 26 },
          { row: [band('band', 'prodband', 'Production cluster', 'k8s', `${nProd} VMs`, [`_One control plane and one worker on each host. Any one of the ${WORD[H] || H} can fail.`, ...(T.externals ? ['_External apps run here too, behind their own entry.'] : []), ...(gpu ? ['_The GPU belongs to this VM. It cannot move to another host.'] : [])], prod)] },
          { row: [band('banddev', 'devband', 'Development cluster', 'k8s', `${nDev} VMs`, ['_Small on purpose. Same images and same manifests as production.', ...(gpu && T.gpu.dev ? [`_Development inference runs on the ${T.gpu.dev[1]}, not here.`] : [])], dev)] },
          { row: [band('bandvm', 'delivband', 'Delivery', F.icon, '', [`_${GL ? 'GitLab and its runners sit' : 'The runners sit'} outside the clusters.`, ...(gpu ? ['_Room kept on the GPU host for a second GPU.'] : [])], deliv)] },
          { row: [{ kind: 'zone', label: 'Network and storage', icon: 'lan', nodes: [N('fw', 'firewall', 'Perimeter firewall', 'outbound allow-list'), ...(T.externals ? [N('waf', 'shield', 'DMZ reverse proxy', 'WAF, for apps opened to the internet')] : []), N('vip', 'haproxy', 'Virtual addresses', 'one entry per cluster, internal and external'), N('vol', 'nas', 'Volume storage', 'replicated across the worker VMs'), N('obj', 'backup', 'Object storage', 'S3, for backups and files')] }] }] },
        { w: 250, rows: [
          ...right,
          [{ kind: 'onprem', label: T.sites.dr, icon: 'building', nodes: [N('dr', 'backup', 'Backup copies', 'databases, volumes, cluster state, ' + F.name)] }],
          [{ kind: 'ext', label: 'Starting sizes', icon: 'gauge', notes: [
            `**Production cluster, ${nProd} VMs`, `_3 control planes: ${Z.cp}`, `_${T.workers} workers: ${Z.worker}`, ...(gpu ? [`_1 GPU worker: ${Z.gpu}`] : []),
            `**Development cluster, ${nDev} VMs`, `_1 control plane: ${Z.devcp}`, `_${T.devWorkers} workers: ${Z.devworker}`,
            `**Delivery, ${nDel} VMs`, ...(GL ? [`_GitLab: ${Z.forge}`] : []), `_${T.runners} runners: ${Z.runner}`,
            '**Total', `_${total} VMs, ${tally[0]} vCPU, ${tally[1]} GB of memory, plus disks.`, ...(gpu ? [] : ['**No GPU host, no GPU VM', '_Any hypervisor that runs Linux VMs is enough.']),
            '_Starting points, to re-size after the app inventory.', ...(T.usage ? ['_' + T.usage] : [])] }]] }],
      [{ kind: 'k8s', label: 'Inside each cluster', icon: 'k8s', sub: 'the same in development and in production', nodes: [N('ns', 'box', 'One namespace per app', 'closed to the others'), N('ife', 'template', 'Front end', 'container'), N('iapi', 'api', 'API', 'container, 2 or more copies'), N('idb', 'postgres', 'Database', 'container, run by an operator'), N('ivol', 'nas', 'Persistent volume', 'replicated, backed up'), N('isec', 'lock', 'Kubernetes Secrets', 'encrypted, per namespace'), N('igw', 'plug', 'API gateway', 'own namespace: the only way out to systems and data')] }]
    ],
    columns,
    edges: [['obj:r', 'dr:l', { mx: '@dc:r+7' }], ['ife', 'iapi'], ['iapi', 'idb'], ['idb', 'ivol']]
  };
}

// ---------------------------------------------------------------- compute: landing zone (s3)
function computeCloud(T) {
  return {
    id: 's3-compute',
    aria: `Scenario 3 landing zone and Container Apps. The landing zone is a hub and three kinds of spoke, each in its own subscription, in ${T.region}. The hub holds Application Gateway with its web application firewall as the only public entry, the public DNS zone for ${T.domain}, the firewall with its outbound allow-list, private DNS and the site link to the ${T.sites.dc}. A department spoke holds two Container Apps environments, production and development, with one container app, one managed database and one Key Vault per app. The common spoke holds shared apps, the AI gateway, Microsoft Foundry, the pipeline runners and the registry. The API gateway spoke holds API Management with no public address: the only way from an app to the systems in the data centre, to the master-data products and to other apps' APIs. Management holds monitoring, cost management, budgets, policy, security posture and backups copied to a second region.`,
    rows: [
      [{ kind: 'azure', id: 'lz', label: 'Azure landing zone', icon: 'azure', sub: T.region + ', three availability zones', span: 4, rows: [
          [{ kind: 'sub', id: 'hub', label: 'Hub', icon: 'vnet', sub: 'one way in, one way out, one link to the data centre', nodes: [N('agw', 'appgw', 'Application Gateway', 'web firewall, the only public entry'), N('dns', 'dns', 'Public DNS', '*.' + T.domain), N('fw', 'azfw', 'Firewall', 'outbound allow-list'), N('pdns', 'dnsresolver', 'Private DNS', 'names of private services'), N('vpn', 'vpngw', 'Site link gateway', 'VPN, ExpressRoute later')] }],
          [{ kind: 'sub', id: 'dspoke', label: 'Department spoke', icon: 'subscription', sub: 'one per department', span: 1.1, rows: [
              [{ kind: 'k8s', label: 'Production', icon: 'acaenv', nodes: [N('papp', 'aca', 'Container apps', 'one per app'), N('pdb', 'azpg', 'Databases', 'PostgreSQL or MongoDB'), N('pkv', 'keyvault', 'Key Vaults', 'one per app')] }],
              [{ kind: 'k8sdev', label: 'Development', icon: 'acaenv', nodes: [N('dapp', 'aca', 'Container apps', 'dev and test slots'), N('ddb', 'azpg', 'Databases', 'test data only'), N('dkv', 'keyvault', 'Key Vaults', 'dev secrets')] }]], notes: ['_No public address in a spoke. Private endpoints only.'] },
            { kind: 'sub', id: 'cspoke', label: 'Common spoke', icon: 'subscription', sub: 'shared apps and services', span: 1.1, rows: [
              [{ kind: 'k8s', label: 'Production', icon: 'acaenv', nodes: [N('sapp', 'aca', 'Shared apps', 'used by everyone'), N('aigw', 'aigw', 'AI gateway', 'the only way to models'), N('fnd', T.foundry[0], T.foundry[1], 'models in the EU data zone')] }],
              [{ kind: 'k8sdev', label: 'Development', icon: 'acaenv', nodes: [N('sdapp', 'aca', 'Shared apps', 'dev and test slots'), N('run', 'terminal', 'Runners', 'throw-away, one per job'), N('reg', 'acr', 'Registry', 'images, by version')] }]], notes: ['_Paid by all: split between departments by an agreed key.'] },
            { kind: 'sub', id: 'aspoke', label: 'API gateway spoke', icon: 'subscription', span: 0.6, nodes: [N('apim', 'apim', 'API gateway', 'API Management, no public address')], notes: ['**One product per system and per data product.', 'One identity and one subscription per calling app.', 'Development apps reach test systems only.', '_The only spoke routed to the data centre, and the only way from an app to systems and data.'] }],
          [{ kind: 'sub', label: 'Management', icon: 'mg', sub: 'one place to watch, to budget and to audit', nodes: [N('mon', 'monitor', 'Monitoring', 'logs, metrics, traces'), N('cost', 'cost', 'Cost Management', 'per subscription and per app'), N('bud', 'budgets', 'Budgets', 'alerts per department and app'), N('pol', 'policy', 'Policy', 'rules on every subscription'), N('def', 'defender', 'Defender', 'security posture'), N('bkp', 'backup', 'Backups', 'databases and files')] }]] },
        { w: 240, rows: [
          [{ kind: 'onprem', id: 'dc', label: T.sites.dc, icon: 'building', nodes: [N('sys', 'server', `${T.client} systems`, T.systems.map(x => x[1]).join(', '))] }],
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
const andList = a => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
function inference(T, s) {
  const local = s === 's1', cloud = s === 's3', C = T.client;
  const outNames = T.outside.map(o => o[1]);
  const names = local ? outNames : ['Foundry', ...outNames];
  const callers = { kind: 'lane', label: 'Who calls a model', icon: 'users', w: 220, cols: 1, nodes: [
    N('capps', cloud ? 'aca' : 'stack', 'Apps in production', cloud ? 'in every spoke' : 'internal and external'),
    N('cpipe', 'agent', 'Pipeline agents', 'conformity review, tests, release notes'),
    N('cdev', 'terminal', 'Development', 'apps in dev, developers')] };
  const gateway = { kind: cloud ? 'azure' : 'onprem', id: 'gwp', label: 'AI gateway', icon: cloud ? 'aigw' : 'router', sub: cloud ? T.gateway.cloud + ', common spoke' : 'one in each cluster', w: 300,
    nodes: [N('gw', cloud ? 'aigw' : 'router', 'One address for every app', 'speaks the OpenAI API')],
    notes: ['**On every call',
      cloud ? 'Checks the identity of the calling app.' : 'Checks the key of the calling app.',
      'Applies its budget and its quota.',
      local ? 'Picks the place from the class of the data.' : 'Picks the provider from the class of the data.',
      cloud ? 'Records tokens and cost per app.' : 'Records usage and cost per app.',
      'Keeps no prompt and no answer.',
      '**The only way out',
      'Provider keys exist here only.',
      cloud ? `Only the gateway may leave Azure for models, and to ${WORD[outNames.length]} names only: ${andList(outNames)}.`
            : `Only the gateway may reach the internet, and only ${WORD[names.length]} names: ${andList(names)}.`,
      '**One dialect',
      local ? `NIM, ${andList(outNames)} all speak the OpenAI API. An app changes model by changing a name.`
            : `The ${WORD[names.length]} providers speak the OpenAI API. An app changes model by changing a name.`] };
  const outside = { kind: 'ext', id: 'outside', label: local ? `Outside · ${WORD[outNames.length]} providers, reached over the internet` : `Outside Azure · ${WORD[outNames.length]} more providers, direct contracts`, icon: 'world',
    rows: [T.outside.map((o, i) => ({ nodes: [N('out' + i, o[0], o[1], o[2])], notes: ['**' + (local ? o[3] : o[4] || o[3]), '_' + (o[5] || 'One key and one budget per app. No training on client data.')] }))] };
  let first;
  if (local) {
    first = { kind: 'onprem', id: 'local', label: 'Local · one GPU VM in the production cluster', icon: 'nvidia',
      nodes: [...T.gpu.models.map((m, i) => N('nim' + i, m[0], m[1], m[2])), N('dyn', 'split', 'NVIDIA Dynamo', 'routes across GPUs: added with the second', { dash: true })],
      rows: [[{ kind: 'band', label: T.gpu.halves[0], icon: 'gpu' }, { kind: 'band', label: T.gpu.halves[1], icon: 'gpu' }, { w: 200, notes: ['**' + T.gpu.card + ',', '_passed whole to the VM.'] }]],
      notes: [...(T.gpu.note ? [T.gpu.note] : []), 'Each model has its own half: one cannot starve or crash the other. Embeddings and small models stay on CPU in the cluster, as today.',
        '!One GPU is one point of failure. If the GPU VM stops, standard calls go outside and confidential calls wait.'] };
  } else {
    first = { kind: 'azure', id: 'local', label: cloud ? 'Azure · Microsoft Foundry, in the common spoke' : `Azure · Microsoft Foundry, in the ${C} subscription`, icon: 'foundry',
      nodes: T.foundryModels.map((m, i) => N('fm' + i, m[0], m[1], m[2])),
      notes: cloud
        ? ['The default place. Paid per token on the Azure invoice: nothing to buy, nothing to run.', 'Models sold by Microsoft run in the European data zone: prompts stay in the EU and are not used for training.', 'Only the gateway may call it, on a private path, with its Azure identity. There is no key to keep.',
           '!Capacity is shared with other customers: at peak hours, requests can be throttled.', '_Reserved capacity removes that risk for a fixed monthly price, once the real volume is known.']
        : ['The default place. Paid per token: nothing to buy, nothing to run, no fixed monthly cost.', 'Models sold by Microsoft run in the European data zone: prompts stay in the EU and are not used for training.', 'Only the gateway may call it. Its key is a Kubernetes Secret of the gateway.',
           '!Confidential documents leave the data centre. They are protected by contract and by region, not by location.', '!Every model call crosses the internet. If the link drops, apps keep running but no model answers.'] };
  }
  const dev = local
    ? (T.gpu.dev
      ? { kind: 'zone', label: 'Development · the ' + T.gpu.dev[1], icon: 'flask', rows: [[{ w: 150, nodes: [N('devbox', T.gpu.dev[0], T.gpu.dev[1], 'at ' + T.sites.hq)] }, { notes: ['NIM runs on it with the same API as production, and the same chat model can be loaded. It is slower, and it stands alone.', 'It serves the development cluster, the test slots and research.', '**Production never calls it.'] }]] }
      : { kind: 'zone', label: 'Development', icon: 'flask', notes: ['Development calls the same places through its own gateway, with its own keys and small budgets.'] })
    : cloud
      ? { kind: 'lane', label: 'Development · same providers, separate budgets', icon: 'flask', rows: [[{ w: 150, nodes: [N('dbud', 'gauge', 'Dev budgets', 'small, per app')] }, { notes: [`Development apps call the same ${WORD[names.length]} providers, through the same gateway, with their own identities and small budgets.`, 'Test revisions and pipeline agents use them too.', T.gpu.dev ? `**No ${T.gpu.dev[1]} and no GPU anywhere.` : '**No GPU anywhere.'] }]] }
      : { kind: 'lane', label: 'Development · same providers, separate keys', icon: 'key', rows: [[{ w: 150, nodes: [N('dk', 'key', 'Dev keys', 'small budgets')] }, { notes: [`The development cluster calls the same ${WORD[names.length]} providers, through its own gateway, with its own keys and small budgets.`, 'Test slots and pipeline agents use them too.', T.gpu.dev ? `**No ${T.gpu.dev[1]} and no GPU anywhere.` : '**No GPU anywhere.'] }]] };
  const which = { kind: 'lane', label: local ? 'Which place answers' : 'Which provider answers', icon: 'split', span: 1.05, pills: local
    ? [['confidential', 'x', 'Local only. The request never leaves the data centre.'], ['standard', 'i', 'Local first. Outside when the GPU is busy or stopped.'], ['not hosted locally', '', 'Outside: image, video, real-time voice, the largest models.']]
    : [['confidential', 'x', 'Foundry only: models sold by Microsoft, European data zone.'], ['standard', 'i', `Foundry first. ${andList(outNames.slice().reverse()).replace(' and ', ' or ')} when Foundry is down.`], ['not on Foundry', '', outNames.length === 2 ? `${outNames[0]} for other makers. ${outNames[1]} for its newest features.` : `${andList(outNames)}, by the gateway only.`]] };
  const bottom = local
    ? { kind: 'lane', label: 'The NVIDIA stack on the GPU VM, layer by layer', icon: 'stack', nodes: [N('l1', 'server', 'GPU host', 'one physical GPU'), N('l2', 'vm', 'GPU VM', 'worker of the production cluster'), N('l3', 'nvidia', 'GPU Operator', 'driver, metrics, splits the GPU in two'), N('l4', 'nvidia', 'NIM Operator', 'installs, caches and updates the models'), N('l5', 'nvidia', 'NIM services', 'chat and vision, each with its engine'), N('l6', 'split', 'Dynamo', 'with the second GPU', { dash: true }), N('l7', 'certificate', 'AI Enterprise', 'licence and support')] }
    : cloud
      ? { kind: 'lane', label: 'How the cost of models reaches the right department', icon: 'cost', nodes: [N('c1', 'aca', 'App', 'calls with its own identity'), N('c2', 'aigw', 'AI gateway', 'counts tokens per app and per model'), N('c3', 'budgets', 'Monthly budget', 'per app: an alert, then a stop'), N('c4', 'appinsights', 'Usage log', 'who, which model, how many tokens'), N('c5', 'certificate', `${WORD[names.length][0].toUpperCase() + WORD[names.length].slice(1)} invoices`, `${andList(['Azure', ...outNames])}: checked against the log`), N('c6', 'cost', 'Monthly statement', 'tokens and price, per app'), N('c7', 'building', 'Department', 'pays for its apps')] }
      : { kind: 'lane', label: `What ${C} sets up in Azure: one resource, no network to build`, icon: 'azure', nodes: [N('a1', 'subscription', 'One subscription', 'for the AI platform'), N('a2', 'foundry', 'One Foundry resource', 'in a European region'), N('a3', 'grid', 'Model deployments', 'a short list, in the European data zone'), N('a4', 'lock', 'Access rule', 'the gateway only: its address and its key'), N('a5', 'budgets', 'Budgets and alerts', 'per app in the gateway, in total in Azure'), N('a6', 'gauge', 'Cost per app', 'recorded by the gateway, no prompt kept')] };
  const chain = (p, n) => Array.from({ length: n - 1 }, (_, i) => [p + (i + 1), p + (i + 2)]);
  return {
    id: s + '-inference',
    aria: `Scenario ${s.slice(1)} inference. Apps in production, the pipeline agents and development all call one AI gateway${cloud ? ', which is API Management in the common spoke,' : ''} which speaks the OpenAI API, checks the calling app, applies its budget, picks the place from the class of the data and records the cost. ${local
      ? `The local place is one GPU virtual machine in the production cluster with ${T.gpu.card}, running ${andList(T.gpu.models.map(m => m[1]))}, the GPU split into two isolated halves, one per model. NVIDIA Dynamo is added with a second GPU. Confidential data stays local.${T.gpu.dev ? ` Development uses the ${T.gpu.dev[1]} at ${T.sites.hq} with the same API.` : ''} The NVIDIA stack is built in layers: GPU host, GPU virtual machine, GPU Operator, NIM Operator, NIM services, then Dynamo, under the NVIDIA AI Enterprise licence.`
      : `No model runs on a machine that ${C} operates. Microsoft Foundry, in the ${cloud ? 'common spoke' : C + ' Azure subscription'}, deployed in the European data zone and paid per token, is the default place and the only one for confidential data, for ${andList(T.foundryModels.map(m => m[1].toLowerCase()))}.`} ${andList(outNames)} serve what the first place does not, reached by the gateway only. ${local ? '' : cloud ? 'The cost of models reaches the right department in a chain, from the app identity to a monthly statement.' : `In Azure, ${C} sets up one subscription, one Foundry resource, a short list of model deployments, an access rule for the gateway, budgets and alerts.`}`,
    rows: [[callers, gateway, { span: 1, rows: [[first], [outside]] }], [dev, which], [bottom]],
    edges: [
      ['capps', 'gw'], ['cpipe', 'gw'], ['cdev', 'gw', { dash: true }],
      ['gw:r', '@local', local ? { label: 'local first', ls: 0 } : {}],
      ['gw:r', '@outside', local ? { label: 'outside', ls: -1 } : {}],
      ...(local ? [...chain('l', 5), ['l5', 'l6', { dash: true }], ['l6', 'l7', { dash: true }]] : cloud ? chain('c', 7) : chain('a', 6))
    ]
  };
}

// ---------------------------------------------------------------- CI/CD
function cicd(T, s) {
  const F = FORGE[forgeOf(T, s)], cloud = s === 's3', C = T.client, chg = F.change.toLowerCase();
  const envDev = cloud ? 'Development environment' : 'Development cluster', envProd = cloud ? 'Production environment' : 'Production cluster';
  const app = (T.apps.examples[0] || 'app').toLowerCase().replace(/[^a-z0-9]+/g, '');
  const reg = cloud ? `${short(C).toLowerCase().replace(/[^a-z0-9]/g, '')}ai.azurecr.io` : `registry.${T.domain}`;
  const mono = t => ({ notes: [{ t, cls: 'mono' }] });
  return {
    id: s + '-cicd',
    aria: `Scenario ${s.slice(1)} delivery chain. Every app has one ${F.project}, which is one monorepo with a front end folder, a back end folder, deployment ${cloud ? 'parameters' : 'values'}, documentation and tests. A vibe coder works with Claude Code or Codex and every change is a ${chg}. The dev pipeline runs on every ${chg} and on every merge to main: the ${C} conformity agent reviews the change, ${T.review[0]} reviews the code and Trivy scans it, one image per service is built and named by convention, AI test agents play each user story three times ${cloud ? 'against a test revision' : 'in a test slot'}, and the app is deployed to ${cloud ? 'the development environment of its spoke' : 'the development cluster'}. The prod pipeline runs when the app owner tags a version: the same image is promoted without a rebuild and scanned again, an agent writes the release note from the merged changes, the owner approves, with IT for external apps, and the app is deployed to production ${cloud ? 'as a new revision, with the previous revision kept for an instant rollback' : 'with automatic rollback'}. The conformity agent checks authentication, authorisation, tech stack, data, ${cloud ? 'outside calls' : 'models'}, secrets, containers and documentation. Images are named registry, apps, app, service and version. ${cloud ? 'Secrets live in Azure Key Vault, one vault per app and per environment, read by the container app with its managed identity.' : 'Secrets are sealed files in the repository that only the cluster can open into Kubernetes Secrets.'}`,
    rows: [
      [{ kind: 'lane', label: `1 · One ${F.project} per app, one monorepo`, icon: F.icon, rows: [[
        { span: 1.1, nodes: [N('dev', 'users', 'Vibe coder', 'business or IT'), N('cc', 'terminal', 'Claude Code or Codex', `guided by the ${C} rules file`), N('proj', F.icon, F.project, 'one per app, created from the template'), N('mr', 'pr', F.change, F.changeSub)] },
        { kind: 'box', label: 'What is in the monorepo', icon: 'filecode', mono: [['frontend/', 'React, TypeScript'], ['backend/', 'FastAPI, or Node.js with TypeScript'], ['deploy/', cloud ? 'parameters for dev and prod, no secrets' : 'what each cluster must run, sealed secrets'], ['docs/', 'architecture, API, deployment, data'], ['tests/', 'unit tests, user stories for the test agents'], [F.ci, F.ciSub], ['AGENTS.md', `the ${C} rules for coding assistants`], ['CHANGELOG.md', 'written by the pipeline']] }]] }],
      [{ kind: cloud ? 'azure' : 'onprem', id: 'devp', label: `2 · Dev pipeline: runs on every ${chg} and on every merge to main`, icon: 'checklist', rows: [[
        { span: 4, nodes: [N('conf', 'agent', 'Conformity review', `the ${C} agent checks the change`), N('vuln', 'trivy', 'Vulnerability check', T.review[0] + ' review, Trivy scan'), N('build', 'package', 'Build and version', 'one image per service, named by convention'), N('slot', 'slot', 'Slot machine', 'AI test agents play each user story three times'), N('ddep', 'rocket', 'Deploy to dev', cloud ? 'new revision, image pinned by digest' : 'the cluster pulls the new version itself')], notes: [`_A blocking finding stops the pipeline. The agent posts the reason and a proposed fix on the ${chg}.`] },
        { kind: 'k8sdev', id: 'devenv', label: envDev, icon: cloud ? 'acaenv' : 'k8s', nodes: [N('dns', cloud ? 'aca' : 'stack', `app.dev.${T.domain}`, cloud ? 'a test revision, then the dev revision' : 'test slots, then the dev namespace of the app')] }]] }],
      [{ kind: cloud ? 'azure' : 'onprem', id: 'prodp', label: '3 · Prod pipeline: runs when the app owner tags a version', icon: 'rocket', rows: [[
        { span: 4, nodes: [N('tag', 'tag', 'Version tag', 'v1.5.0 on main, by the app owner'), N('promo', 'copy', 'Same image, promoted', 'never rebuilt, scanned again'), N('notes', 'history', 'Release note', 'written by an agent from the merged changes'), N('appr', 'usercheck', 'Approval', 'the owner, plus IT for external apps'), N('pdep', 'rocket', 'Deploy to prod', cloud ? 'new revision, instant rollback' : 'pulled by the cluster, automatic rollback')],
          notes: [cloud ? '_The image that runs in production is the one that was tested in development. Nothing is built twice.' : '_The image that runs in production is the one tested in development: nothing is built twice. Each cluster pulls its own changes: no pipeline holds a cluster key.'] },
        { kind: 'k8s', id: 'prodenv', label: envProd, icon: cloud ? 'acaenv' : 'k8s', nodes: [N('pns', cloud ? 'aca' : 'stack', `app.${T.domain}`, cloud ? 'one container app per app' : 'one namespace per app')] }]] }],
      [{ kind: 'box', label: 'What the conformity agent checks', icon: 'agent', kv: [['Authentication', 'Entra ID sign-in. No local accounts.'], ['Authorisation', cloud ? 'Every API route checks identity and role.' : 'Every API route checks token and role.'], ['Tech stack', 'React. FastAPI or Node.js with TypeScript.'], ['Data', 'Own database only: PostgreSQL or MongoDB.'], ['Models', 'Through the AI gateway only.'], ['Systems, data', 'Through the API gateway only. No direct call.'], ['Secrets', cloud ? 'In Key Vault. None in code or pipeline.' : 'None in code, image or pipeline.'], ['Container', 'Non-root, health checks, pinned base image.'], ['Documentation', 'The docs/ folder matches the code.']], notes: [`_The rule book is a versioned file in ${F.name}. Blocking rules stop the pipeline.`] },
       { kind: 'box', label: 'Image name and version', icon: 'tag', items: [
         mono(`${reg}/apps/<app>/<service>:<version>`),
         { kv: [[F.change, 'for the test slot, deleted after 7 days']] }, mono(`.../apps/${app}/backend:mr218-3f9c2ab1`),
         { kv: [['Development', 'on every merge to main']] }, mono(`.../apps/${app}/backend:dev-3f9c2ab1`),
         { kv: [['Release', 'the dev image, with a new tag']] }, mono(`.../apps/${app}/backend:1.5.0`),
         { notes: ['Never rebuilt, never overwritten, never "latest".', 'Deployed by digest. Labels record commit, pipeline and date.'] }] },
       cloud
        ? { kind: 'box', label: 'Secrets live in Azure Key Vault', icon: 'keyvault', nodes: [N('sown', 'usercheck', 'App owner', 'writes the value'), N('skv', 'keyvault', 'Key Vault', 'one per app and environment'), N('sapp', 'aca', 'Container app', 'reads it with its managed identity')], notes: ['One vault per app and per environment: dev cannot open prod.', 'Database, registry and gateways need no secret at all.', 'Never in code, in an image or in a pipeline variable.', 'The pipeline signs in to Azure with a short-lived token.'] }
        : { kind: 'box', label: 'Secrets stay in Kubernetes', icon: 'lock', nodes: [N('sfile', 'filecode', 'Sealed file', 'encrypted, in deploy/'), N('sctl', 'key', 'Controller', 'holds the cluster key'), N('ksec', 'lock', 'Kubernetes Secret', 'in the app namespace')], notes: ['One key per cluster: a dev secret cannot open in prod.', 'Encrypted at rest. Read by the app namespace only.', 'Never in code, in an image or in a pipeline variable.', 'Changed by ' + chg + '. Cluster keys are backed up offline.'] }]
    ],
    edges: [
      ['dev', 'cc'], ['cc', 'proj'], ['proj', 'mr'], ['mr', '@devp'],
      ['conf', 'vuln'], ['vuln', 'build'], ['build', 'slot'], ['slot', 'ddep'], ['ddep', '@devenv'],
      ['ddep', '@prodp', { label: 'the owner decides to release' }],
      ['tag', 'promo'], ['promo', 'notes'], ['notes', 'appr'], ['appr', 'pdep'], ['pdep', '@prodenv'],
      ...(cloud ? [['sown', 'skv'], ['sapp', 'skv']] : [['sfile', 'sctl'], ['sctl', 'ksec']])
    ]
  };
}

// ---------------------------------------------------------------- data
function data(T, s) {
  const M = T.master, cloud = s === 's3', C = T.client;
  const rules = ['PostgreSQL by default. MongoDB when the app stores documents. Nothing else.',
    cloud ? 'One database per app. Only that app connects, with its managed identity.' : 'One database per app. Only that app connects to it.',
    ...(cloud ? ['No database runs as a container: Container Apps are for stateless services.'] : []),
    'Schema changes are migrations kept in the monorepo.',
    `Master data is read from ${M.name} through the API gateway. An app may keep a search index of it, never a second master.`,
    cloud ? 'Files and media go to Blob Storage, not to the database.' : 'Files and media go to object storage, not to the database.',
    'Development databases hold test data only.'];
  const fam2 = cloud
    ? { kind: 'azure', label: 'Family 2 · App-specific data', icon: 'database', sub: 'one database per app, in the spoke of the app', rows: [
        [{ kind: 'sub', label: 'One app, one resource group', icon: 'rg', nodes: [N('api', 'aca', 'Container app', 'FastAPI or Node.js'), N('dbc', 'azpg', 'PostgreSQL', 'managed by Azure, by default'), N('mdb', 'leaf', 'MongoDB', 'as Azure DocumentDB, when the app stores documents'), null, N('sby', 'copy', 'Standby copy', 'in another zone, for critical apps'), N('blob', 'blob', 'Blob Storage', 'files and media')], cols: 3,
          notes: ['**The data lives in a managed service, not in a container.', '_Azure patches it, backs it up and replaces a failed machine.'] }],
        [{ kind: 'box', label: 'Backup', icon: 'backup', nodes: [N('bk', 'backup', 'Automatic backups', 'up to 35 days back'), N('off', 'azure', 'Second region', 'for the apps that need it')], notes: ['Continuous, with no job to write or to watch. One app restorable alone, to a chosen minute.'] }],
        [{ kind: 'box', label: 'Rules for app data', icon: 'checklist', notes: rules }]] }
    : { kind: 'onprem', label: 'Family 2 · App-specific data', icon: 'database', sub: 'one database per app, inside the cluster', rows: [
        [{ kind: 'k8s', label: 'One app, one namespace', icon: 'k8s', nodes: [N('api', 'box', 'API container', 'FastAPI or Node.js'), N('dbc', 'postgres', 'Database container', 'PostgreSQL or MongoDB, run by an operator'), N('rep', 'copy', 'Replica', 'on another worker VM'), null, N('vol', 'nas', 'Persistent volume', 'replicated storage'), N('vol2', 'nas', 'Its own volume', '')], cols: 3,
          notes: ['**The data lives in the volume: not in the container, not on one machine.', '_A container can be replaced without losing a row.'] }],
        [{ kind: 'box', label: 'Backup', icon: 'backup', nodes: [N('obj', 'backup', 'Object storage', 'S3, versioned, in the data centre'), N('off', 'building', 'Off-site copy', T.sites.dr)], notes: ['Change log archived every few minutes. One app restorable alone, to a chosen minute.'] }],
        [{ kind: 'box', label: 'Rules for app data', icon: 'checklist', notes: rules }]] };
  return {
    id: s + '-data',
    aria: `Scenario ${s.slice(1)} data, in two families. Family 1 is ${C} ${M.what}. The source systems ${andList(M.sources.map(x => x[1]))} load into ${M.name}, which holds the single copy as raw data, modelled data and data products. ${andList(M.readers.map(x => x[1]))} read the data products with their own rights. Apps read them only through the API gateway, which publishes each data product as a governed API, gives each app its own subscription and reads with one read-only role; a correction goes back to the source system through the API gateway too. No app writes to ${M.name}. Family 2 is app-specific data. Each app has its own database, PostgreSQL by default or MongoDB, ${cloud ? 'as a managed Azure service in the spoke of the app, reached on a private path with the managed identity of the app. No database runs as a container. Files and media go to Blob Storage. Azure backs the database up continuously, so one app can be restored alone to a chosen minute, and a copy can be kept in a second region.' : `run as a container by an operator in the app namespace, with a replica on another worker machine and its data in persistent volumes. The change log is archived to object storage and copied to the ${T.sites.dr}, so one app can be restored alone to a chosen minute.`}`,
    rows: [[
      { kind: 'lane', label: `Family 1 · ${C} ${M.what}`, icon: M.icon, sub: 'shared, governed, read by apps', rows: [[
        { kind: 'ext', id: 'srcs', label: 'Source systems', icon: 'server', w: 140, nodes: M.sources.map((x, i) => N('src' + i, x[0], x[1], x[2] || '')), cols: 1 },
        { span: 1.4, rows: [
          [{ kind: M.kind || 'snow', id: 'mstore', label: M.name, icon: M.icon, sub: 'the single copy', nodes: [N('raw', 'database', 'Raw data', 'loaded from the sources'), N('model', 'stack', 'Modelled data', M.domains || 'one model per domain'), N('marts', 'grid', 'Data products', 'marts and semantic views')], cols: 1,
            rows: [[{ kind: 'box', label: 'Access rules', icon: 'lock', notes: ['One data-product API per product, one subscription per app.', `The API gateway reads with one read-only role: no app holds a ${M.name} credential.`, 'A person reads with their own rights, through Entra sign-in.', 'Row and column rules are set by the data owner.', `No app writes to ${M.name}.`, 'Every read is logged, at the gateway and in the platform.'] }]] }]] },
        { kind: 'box', label: 'Who reads it', icon: 'eye', w: 150, nodes: [...M.readers.map((x, i) => N('rd' + i, x[0], x[1], x[2] || '')), N('dgw', cloud ? 'apim' : 'plug', 'API gateway', 'data products as governed APIs'), N('apps', cloud ? 'aca' : 'stack', 'Apps', 'one subscription each, never direct')], cols: 1, notes: ['_A correction goes back to the source system through the API gateway.'] }]] },
      fam2]],
    edges: [
      ...M.sources.map((x, i) => ['src' + i, '@mstore']),
      ['raw', 'model'], ['model', 'marts'],
      ...M.readers.map((x, i) => ['marts', 'rd' + i]), ['marts', 'dgw'], ['dgw', 'apps'],
      ...(cloud ? [['api', 'dbc'], ['dbc', 'sby'], ['bk', 'off']] : [['api', 'dbc'], ['dbc', 'rep', { both: true }], ['dbc', 'vol'], ['rep', 'vol2'], ['obj', 'off']])
    ]
  };
}

// ---------------------------------------------------------------- software stack
function software(T, s) {
  const cloud = s === 's3', M = T.master, C = T.client;
  const entra = { kind: 'azure', id: 'idp', label: 'Microsoft Entra', icon: 'azure', nodes: [N('entra', 'entra', 'Entra ID', `${C} staff, MFA`), ...(T.externals ? [N('extid', 'entraext', 'External ID', T.externals[0].toLowerCase())] : [])] };
  const stack = [{ kind: 'lane', label: 'Accepted stack', icon: 'checklist', sub: 'what the app template gives and what the conformity agent accepts', span: 2.2, nodes: [N('fe2', 'atom', 'Front end', 'React, TypeScript'), N('be1', 'bolt', 'Back end, choice 1', 'FastAPI, Python'), N('be2', 'hex', 'Back end, choice 2', 'Node.js, TypeScript'), N('dbs', 'postgres', 'Database', 'PostgreSQL or MongoDB'), N('img', 'package', 'Packaging', 'one Docker image per service')] },
    { kind: 'xonly', label: 'Not accepted for new apps', icon: 'lock', notes: ['PHP and Laravel, Java, .NET.', 'Any other database engine.', 'Home-made sign-in or local passwords.', 'Model or provider keys inside an app.', '_Existing apps on another stack keep running. They move when they are next rewritten.'] }];
  const behind = { kind: 'lane', id: 'behind', label: 'Behind the API gateway', icon: 'lock', w: 210, cols: 1, nodes: [N('snow', M.icon, M.name, 'data products, read-only'), N('sys', 'server', `${C} systems`, T.systems.map(x => x[1]).join(', ')), N('other', 'stack', 'Other apps', 'their published APIs')], notes: ['_One subscription per app, approved by the API owner.'] };
  const runtime = cloud
    ? { kind: 'azure', id: 'runtime', label: 'Azure landing zone', icon: 'azure', items: [
        { row: [{ span: 1.25, nodes: [N('gw', 'appgw', 'Application Gateway', 'web firewall, one address per app'), N('authp', 'key', 'Built-in sign-in', 'OpenID Connect, session cookie')] },
                { kind: 'k8s', id: 'capp', label: 'One container app', icon: 'aca', sub: 'front end and API together', span: 1.35, nodes: [N('fe', 'template', 'Front end', 'serves the React app, passes /api on'), N('api', 'api', 'API', 'FastAPI or Node.js: checks every role')] },
                { span: 0.65, nodes: [N('db', 'azpg', 'Own database', 'PostgreSQL or MongoDB, managed service')] }] },
        { nodes: [null, N('aigw', 'aigw', 'AI gateway', 'app identity, budget, Foundry first'), N('apigw', 'apim', 'API gateway', 'the only way to systems and data'), null], cols: 4 },
        { notes: ['**Given by the app template, the same in dev and prod', '_Sign-in settings and the Entra registration. Role check for FastAPI and Node.js. Managed identity for the database, the vault and the two gateways. Health checks, logs and traces.', '_Without a valid session, a request never reaches a container. Roles come from Entra groups, one set per app.'] }] }
    : { kind: 'k8s', id: 'runtime', label: 'Kubernetes cluster', icon: 'k8s', sub: 'one namespace per app', cols: 4, nodes: [
          N('gw', 'traefik', 'Gateway', 'TLS, one host per app'), N('authp', 'key', 'Sign-in proxy', 'OpenID Connect, session cookie'), N('api', 'api', 'API', 'FastAPI or Node.js: checks every token'), N('db', 'database', 'Own database', 'PostgreSQL or MongoDB, in a volume'),
          null, N('aigw', 'router', 'AI gateway', s === 's1' ? 'app key, budget, local first' : 'app key, budget, Foundry first'), N('apigw', 'plug', 'API gateway', 'the only way to systems and data'), null],
        notes: ['**Given by the app template', '_Gateway and proxy configuration. Token check for FastAPI and Node.js. Network policy: the API accepts traffic from the entry gateway only, and reaches nothing outside its namespace but the AI gateway and the API gateway. Role helper, health checks, logs.', '_A request without a valid token is refused, even from inside the cluster. Roles come from Entra groups, one set per app.'] };
  return {
    id: s + '-software',
    aria: `Scenario ${s.slice(1)} software stack. Three choices are accepted. The front end is React with TypeScript. The back end is FastAPI in Python, or Node.js in TypeScript. The database is PostgreSQL or MongoDB. Each service is one Docker image${cloud ? ' and the images of an app run together in one container app' : ' and runs on Kubernetes'}. The browser reaches ${cloud ? 'Application Gateway, which holds one address per app' : 'the gateway'}. ${cloud ? 'The built-in sign-in of Container Apps' : 'A sign-in proxy'} signs the user in with Entra ID or External ID through OpenID Connect and keeps a session cookie, before any app code runs. The API checks the signed token and the role on every request, then talks to its own database, to the AI gateway for models, and to the API gateway for everything else: the data products of ${M.name}, the ${C} systems and other apps' APIs. It never calls them directly. PHP, Java, .NET, other databases, home-made sign-in and model keys inside an app are not accepted for new apps.`,
    rows: [[{ w: 200 }, entra, { span: 1.6 }], [{ kind: 'lane', label: 'Device', icon: 'laptop', w: 200, nodes: [N('user', 'laptop', 'Browser', 'React app, no token stored')] }, runtime, behind], stack],
    edges: cloud
      ? [['user', 'gw', { label: 'app.' + T.domain }], ['gw', 'authp', { label: 'private path' }], ['authp', '@idp', { label: 'sign-in: code flow with PKCE' }], ['authp', 'fe'], ['fe', 'api'], ['api', 'db'], ['api:b', 'aigw:t', { my: '@capp:b+14' }], ['api:b', 'apigw:t', { my: '@capp:b+14' }], ['apigw:r', '@behind']]
      : [['user', 'gw', { label: T.domain.length < 26 ? 'app.' + T.domain : 'https' }], ['gw', 'authp'], ['authp', '@idp', { label: 'sign-in: code flow with PKCE' }], ['authp', 'api', { label: 'request + signed token' }], ['api', 'db'], ['api', 'aigw'], ['api', 'apigw'], ['apigw:r', '@behind']]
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
