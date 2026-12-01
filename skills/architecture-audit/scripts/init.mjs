// Creates an audit project folder with the fixed structure.
//   node init.mjs <project-dir> [--lang fr|en] [--client "Name"]
// Writes: audit.mjs (document skeleton, every section in place, TODO markers the build will flag),
//         diagrams/s0.mjs (as-is diagram skeletons), work/facts.md (fact base), icons/ (empty).
// Never overwrites an existing file.
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const dir = path.resolve(args.find(a => !a.startsWith('--')) || 'architecture-audit');
const opt = k => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : null; };
const lang = opt('lang') === 'fr' ? 'fr' : 'en';
const client = opt('client') || 'Client';

const L = {
  en: {
    // Section titles of the reference document. Sections 2 and 3 are specialised per scenario (over).
    titles: [['The scenario on one page', 'Overview'], ['Kubernetes and virtual machines', 'Kubernetes and VMs'], ['Inference', 'Inference'], ['CI/CD: one GitLab project per app, two pipelines', 'CI/CD'], [`Data: ${client} master data and app data`, 'Data'], ['Software stack', 'Software'], ['Cost: build and run', 'Cost'], ['Advantages and drawbacks', 'Pros and cons']],
    over: { 1: { 2: 'Inference: NVIDIA on-prem, OpenRouter and OpenAI outside' }, 2: { 2: 'Inference: Microsoft Foundry, OpenRouter and OpenAI' }, 3: { 1: 'Landing zone and Container Apps', 2: 'Inference: Microsoft Foundry, OpenRouter and OpenAI' } },
    asis: [['Overview', 'Overview'], ['Compute and network', 'Compute'], ['Inference', 'Inference'], ['CI/CD and deployment', 'CI/CD'], ['Data', 'Data'], ['Software and identity', 'Software'], ['The other teams', 'Other teams'], ['Weak points, by risk', 'Weak points'], ['What the teams asked for', 'Priorities'], ['Points to confirm', 'To confirm']],
    synth: [['What changes from one scenario to the next', 'Comparison'], ['What does not change', 'Common ground'], ['Use cases by scenario', 'Use cases'], ['Decisions and points to confirm', 'Decisions'], ['Recommendation', 'Recommendation']],
    parts: ['0 &middot; As-is', '1 &middot; Full on-prem', '2 &middot; Hybrid', '3 &middot; Full cloud', '4 &middot; Synthesis'],
    kick: ['Starting point', 'Scenario 1', 'Scenario 2', 'Scenario 3', 'Synthesis'],
    ptitle: ['The platform today', 'Full on-prem', 'Hybrid', 'Full cloud', 'The three scenarios side by side'],
    pro: 'Advantages', con: 'Drawbacks', costHead: ['Cost line', 'Build, one-off', 'Run, per year', 'What it covers'], total: 'Total',
    legend: [['on', `${client} hardware`], ['k8', 'Kubernetes cluster or Container Apps environment'], ['az', 'Microsoft cloud'], ['sn', 'Master-data platform'], ['ex', 'Outside service, or to confirm'], ['stp', 'Step of a flow', '1'], ['stp w', 'Weak point', 'A']]
  },
  fr: {
    titles: [['Le scénario en une page', 'Vue d\'ensemble'], ['Kubernetes et machines virtuelles', 'Kubernetes et VM'], ['Inférence', 'Inférence'], ['CI/CD : un projet GitLab par app, deux pipelines', 'CI/CD'], [`Données : données de référence ${client} et données des apps`, 'Données'], ['Stack logicielle', 'Stack'], ['Coûts : build et run', 'Coûts'], ['Avantages et inconvénients', 'Avantages et limites']],
    over: { 1: { 2: 'Inférence : NVIDIA on-prem, OpenRouter et OpenAI à l\'extérieur' }, 2: { 2: 'Inférence : Microsoft Foundry, OpenRouter et OpenAI' }, 3: { 1: 'Landing zone et Container Apps', 2: 'Inférence : Microsoft Foundry, OpenRouter et OpenAI' } },
    asis: [['Vue d\'ensemble', 'Vue d\'ensemble'], ['Calcul et réseau', 'Calcul'], ['Inférence', 'Inférence'], ['CI/CD et déploiement', 'CI/CD'], ['Données', 'Données'], ['Logiciel et identité', 'Logiciel'], ['Les autres équipes', 'Autres équipes'], ['Points faibles, par risque', 'Points faibles'], ['Ce que les équipes attendent', 'Attentes'], ['Points à confirmer', 'À confirmer']],
    synth: [['Ce qui change d\'un scénario à l\'autre', 'Comparaison'], ['Ce qui ne change pas', 'Socle commun'], ['Les cas d\'usage par scénario', 'Cas d\'usage'], ['Décisions et points à confirmer', 'Décisions'], ['Recommandation', 'Recommandation']],
    parts: ['0 &middot; Existant', '1 &middot; Full on-prem', '2 &middot; Hybride', '3 &middot; Full cloud', '4 &middot; Synthèse'],
    kick: ['Point de départ', 'Scénario 1', 'Scénario 2', 'Scénario 3', 'Synthèse'],
    ptitle: ['L\'existant : la plateforme aujourd\'hui', 'Full on-prem', 'Hybride', 'Full cloud', 'Les trois scénarios côte à côte'],
    pro: 'Avantages', con: 'Inconvénients', costHead: ['Poste', 'Build (une fois)', 'Run (par an)', 'Ce que cela couvre'], total: 'Total',
    legend: [['on', `Matériel ${client}`], ['k8', 'Cluster Kubernetes ou environnement Container Apps'], ['az', 'Cloud Microsoft'], ['sn', 'Plateforme de données de référence'], ['ex', 'Service externe ou élément à confirmer'], ['stp', 'Étape d\'un flux', '1'], ['stp w', 'Point faible', 'A']]
  }
}[lang];

const J = v => JSON.stringify(v);
const scen = (n, figs) => `{
  id: 's${n}', n: ${n}, badge: 'b${n}', short: ${J(L.parts[n])}, kicker: ${J(L.kick[n])}, title: ${J(L.ptitle[n])},
  thesis: 'TODO: three or four sentences: where apps run, where models run, how code is delivered.',
  subs: subs([
    [fig('s${n}-arch'), list('TODO')],
    [fig('s${n}-compute'), list('TODO')],
    [fig('s${n}-inference'), list('TODO'), { t: 'table', cls: 'vm', head: ['Need', 'Place', 'Why'], rows: [['TODO', 'TODO', 'TODO']] }],
    [fig('s${n}-cicd'), list('TODO')],
    [fig('s${n}-data'), list('TODO')],
    [fig('s${n}-software'), list('TODO')],
    [costTable([['TODO', 'TODO', 'TODO', 'TODO'], { total: true, cells: [${J(L.total)}, 'TODO', 'TODO', 'TODO'] }]), small('TODO: basis of the estimate')],
    [two(['TODO'], ['TODO'])]
  ], ${J(L.over[n])})
}`;

const audit = `// ${client} architecture audit. Build: node <skill>/scripts/build.mjs <this folder>
// Structure and block types: <skill>/references/writing.md. Worked example: <skill>/examples/contoso/audit.mjs.
const fig = (id, cap) => ({ t: 'fig', id, cap });
const list = (...items) => ({ t: 'list', items });
const steps = (...items) => ({ t: 'steps', items });
const warn = (...items) => ({ t: 'steps', warn: true, items });
const small = html => ({ t: 'small', html });
const para = html => ({ t: 'p', html });
const cards = items => ({ t: 'cards', items });
const two = (pro, con) => ({ t: 'two', cols: [{ cls: 'pro', h: ${J(L.pro)}, items: pro }, { cls: 'con', h: ${J(L.con)}, items: con }] });
const costTable = rows => ({ t: 'table', cls: 'cost', head: ${J(L.costHead)}, rows });
const TITLES = ${J(L.titles)};
const subs = (blocks, titles = {}) => TITLES.map((t, i) => ({ title: titles[i] || t[0], short: t[1], blocks: blocks[i] }));
const CHECKED = 'TODO: date vendor facts were checked';

const s0 = {
  id: 's0', n: 0, badge: 'b0', short: ${J(L.parts[0])}, kicker: ${J(L.kick[0])}, title: ${J(L.ptitle[0])},
  thesis: 'TODO: what this portrait is built from (workshops, screens, documents). Everything drawn dashed is still to confirm.',
  subs: ${J(L.asis)}.map((t, i) => ({ title: t[0], short: t[1], blocks: [
    [fig('s0-arch', 'TODO caption'), para('TODO'), steps('TODO')],
    [fig('s0-compute'), list('TODO')],
    [list('TODO')],
    [fig('s0-cicd'), steps('TODO')],
    [list('TODO')],
    [list('TODO')],
    [list('TODO: one bullet per team or platform outside the audited scope: what it runs and how it touches the platform')],
    [warn('TODO: one item per red letter on the diagrams, A = highest risk')],
    [list('TODO: priorities, in the order the client gave them'),{ t: 'table', cls: 'vm', head: ['Use case', 'Team', 'Needs'], rows: [['TODO', 'TODO', 'TODO']] }],
    [cards([['TODO: topic', 'TODO: what is unknown and who can answer']])]
  ][i] }))
};

const s1 = ${scen(1)};
const s2 = ${scen(2)};
const s3 = ${scen(3)};

const synthesis = {
  id: 'synthesis', n: 4, badge: 'bs', short: ${J(L.parts[4])}, kicker: ${J(L.kick[4])}, title: ${J(L.ptitle[4])},
  thesis: 'TODO',
  subs: ${J(L.synth)}.map((t, i) => ({ title: t[0], short: t[1], blocks: [
    [{ t: 'table', cls: 'cmp', head: ['', ${J(L.parts[1])}, ${J(L.parts[2])}, ${J(L.parts[3])}], rows: [['TODO', 'TODO', 'TODO', 'TODO']] }],
    [list('TODO')],
    [{ t: 'table', cls: 'cmp', head: ['', ${J(L.parts[1])}, ${J(L.parts[2])}, ${J(L.parts[3])}], rows: [['TODO', 'TODO', 'TODO', 'TODO']] }],
    [cards([['TODO', 'TODO']])],
    [{ t: 'story', paras: ['TODO'] }]
  ][i] }))
};

export default {
  lang: '${lang}', file: '${client.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-architecture-audit.html',
  title: ${J(client + (lang === 'fr' ? ' Audit architecture' : ' Architecture Audit'))},
  eyebrow: ${J('TODO: ' + client + ' &middot; platform &middot; ' + (lang === 'fr' ? "Audit d'architecture" : 'Architecture audit'))},
  h1: 'TODO', lede: 'TODO',
  read: ['TODO: how to read this document'],
  legend: ${J(L.legend)},
  foot: 'TODO: icon credits, date vendor facts were checked, sources of the as-is.',
  // Scenario parameters: see references/target-stack.md (Adapting to the client). Defaults = reference stack.
  target: {
    client: ${J(client)}, domain: 'TODO.example.com',
    staff: [${J(client + ' staff')}, 'office network or VPN'], externals: ['Partners, suppliers', 'internet'],
    master: { name: 'Snowflake', icon: 'snowflake', sources: [['sap', 'SAP'], ['users', 'CRM']] },
    sites: { dc: ${J(client + ' data centre')}, hq: ${J(client + ' headquarters')}, dr: ${J(client + ' recovery site')} },
    apps: { count: 'TODO', examples: ['TODO'] },
    departments: ['TODO'], systems: [['server', 'TODO']]
  },
  parts: [s0, s1, s2, s3, synthesis]
};
`;

const s0 = `// As-is diagrams, in the board format (references/diagram-format.md). Model: <skill>/examples/contoso/diagrams/s0.mjs
// Blue \`step\` numbers follow a request and match the numbered list of section 0.1.
// Red \`mark\` letters are the weak points and match the lettered list of section 0.7, ordered by risk.
const N = (id, icon, label, sub, o) => [id, icon, label, sub || '', o || {}];

const arch = {
  id: 's0-arch', aria: 'TODO: the whole diagram in one paragraph.',
  rows: [
    [{ kind: 'onprem', label: 'TODO hosting', icon: 'building', nodes: [N('todo', 'box', 'TODO', 'to confirm', { dash: true })] }]
  ],
  edges: []
};
const compute = { id: 's0-compute', aria: 'TODO', rows: [[{ kind: 'onprem', label: 'TODO', icon: 'server', nodes: [N('srv', 'server', 'TODO', '')] }]], edges: [] };
const cicd = { id: 's0-cicd', aria: 'TODO', rows: [[{ kind: 'lane', label: 'TODO', icon: 'refresh', nodes: [N('dev', 'users', 'TODO', '')] }]], edges: [] };

export default [arch, compute, cicd];
`;

const facts = `# Fact base · ${client}

Status: stated (the client said it) · measured (seen in a screen, log or export) · assumption (ours, say why) · to confirm.

## Layer 0 · Engagement
| Fact | Status | Source |
|---|---|---|

## Layer 1 · Overview and users
| Fact | Status | Source |
|---|---|---|

## Layer 2 · Compute and hosting
| Fact | Status | Source |
|---|---|---|

## Layer 3 · Network and access
| Fact | Status | Source |
|---|---|---|

## Layer 4 · Identity and security
| Fact | Status | Source |
|---|---|---|

## Layer 5 · Inference and models
| Fact | Status | Source |
|---|---|---|

## Layer 6 · Software and apps
| Fact | Status | Source |
|---|---|---|

## Layer 7 · Data
| Fact | Status | Source |
|---|---|---|

## Layer 8 · CI/CD and delivery
| Fact | Status | Source |
|---|---|---|

## Layer 9 · Use cases and constraints
| Use case | Team | Users | Data class | Model needs | Volume | Status |
|---|---|---|---|---|---|---|

## Contradictions
## Weak points, ranked (A = highest risk)
## Priorities and constraints, in the client's order
`;

const write = (f, c) => { const p = path.join(dir, f); fs.mkdirSync(path.dirname(p), { recursive: true }); if (fs.existsSync(p)) { console.log('kept   ' + p); return; } fs.writeFileSync(p, c); console.log('wrote  ' + p); };
write('audit.mjs', audit);
write('diagrams/s0.mjs', s0);
write('work/facts.md', facts);
fs.mkdirSync(path.join(dir, 'icons'), { recursive: true });
console.log(`\nproject ready (${lang}). Build with: node "${path.join(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), 'build.mjs')}" "${dir}"`);
