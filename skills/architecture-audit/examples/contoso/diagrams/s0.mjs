// Contoso as-is, drawn in the board format (worked example).
// Blue numbers (`step`) follow a request through the platform and match the numbered list of the section.
// Red letters (`mark`) are the weak points and match the lettered list of section 0.7.
// Dashed nodes and grey "ext" panels are what is still to confirm or outside the platform.
const N = (id, icon, label, sub, o) => [id, icon, label, sub || '', o || {}];

const arch = {
  id: 's0-arch',
  aria: 'As-is architecture. Users on the internal network or VPN reach Traefik on a single production host, which routes by path to about 20 apps in about 100 Docker containers. An in-house auth-service signs users in, with Entra SSO just connected. All apps share one PostgreSQL, one Redis and the local disks. Small models run on the CPU, language models on the DGX Spark at headquarters, and ShopAssist and ContentStudio call Azure, Google and OpenAI directly: models are called from five places. Product data is synchronised from the PIM every two hours and photos come from FTP servers each night. The platform has no access to Snowflake.',
  rows: [
    [{ w: 150 }, { kind: 'azure', id: 'msc', label: 'Microsoft cloud', icon: 'azure', nodes: [N('entra', 'entra', 'Microsoft Entra ID', 'SSO, just connected')] },
      { kind: 'ext', label: 'External', icon: 'world', span: 0.6, nodes: [N('google', 'google', 'Google sign-in', 'planned', { dash: true })] }, { w: 250 }],
    [{ w: 150, grow: true, nodes: [N('hq', 'laptop', 'HQ and brand teams', 'internal network or VPN only', { alignY: 'traefik' }), N('sellers', 'phone', 'Store sellers', 'ShopAssist pilot')], cols: 1 },
      { kind: 'onprem', id: 'hosting', label: 'Contoso hosting', icon: 'building', sub: 'HostCo data centre', span: 2.1, rows: [
        [{ kind: 'host', id: 'prodhost', label: 'HostCo prod host', icon: 'server', sub: 'end of life', span: 2.2, notes: ['_Former SAP development server, about 100 containers.'], nodes: [
            N('mc', 'eye', 'Ops dashboard', 'monitoring, deployments, logs'), N('cpu', 'server2', 'Models on CPU', 'Embedding Gemma, background removal', { mark: 'E', step: 5 }), N('auth', 'usercheck', 'auth-service', 'in-house: passwords, tokens, app portal', { mark: 'C', step: 3 }),
            N('traefik', 'traefik', 'Traefik', 'one host name, one path per app', { step: 1 }), N('apps', 'stack', 'About 20 apps', 'one host name for all, about 50 users each', { mark: 'B', step: 2 }), null,
            N('pg', 'postgres', 'PostgreSQL', 'central, over 200 GB, no replica', { mark: 'H' }), N('disk', 'nas', 'Local disks', 'media, 87 to 90% full', { mark: 'D', step: 4 }), N('redis', 'redis', 'Redis', 'shared')], cols: 3 },
          { kind: 'zone', id: 'hqsite', label: 'Contoso head office', icon: 'nvidia', nodes: [N('dgx', 'nvidia', 'DGX Spark', 'dev server and GPU for production LLMs', { mark: 'F', step: 6 })] }],
        [{ kind: 'zone', label: 'Other Contoso systems', icon: 'server2', nodes: [N('pim', 'diamond', 'PIM', 'sync every 2 hours', { step: 8 }), N('ftp', 'upload', 'FTP servers', 'photos, nightly batch'), N('pipe', 'refresh', 'Data pipelines', 'PIM sync, image embedding')] }]] },
      { w: 250, rows: [
        [{ kind: 'azure', id: 'azsc', label: 'Azure, used by ShopAssist', icon: 'azure', nodes: [N('speech', 'speech', 'Azure Speech', 'both directions', { step: 7 }), N('mistral', 'foundry', 'Foundry', 'Mistral small')] }],
        [{ kind: 'ext', id: 'apis', label: 'APIs called by ContentStudio', icon: 'world', nodes: [N('gemini', 'gemini', 'Google Gemini', 'images, video'), N('oai', 'openai', 'OpenAI', 'images')] }]] }],
    [{ kind: 'lane', label: 'Other Contoso platforms, outside the AI platform', icon: 'building', nodes: [
      N('snow', 'snowflake', 'Snowflake + Power BI', 'BI: tills, CRM, SAP data', { mark: 'I' }), N('sfcc', 'salesforce', 'Salesforce Commerce Cloud', 'e-commerce sites'), N('fab', 'laravel', 'New-product app', 'Product team: Laravel and Vue on Azure'),
      N('mule', 'mulesoft', 'MuleSoft', 'integration'), N('sap', 'sap', 'SAP', 'moved to RISE'), N('hrz', 'server', 'Store tills', 'Proxmox')] }]
  ],
  edges: [
    ['hq', 'traefik'], ['sellers:r', 'traefik:l'],
    ['traefik', 'apps'], ['apps:r', 'auth:b'], ['auth', '@msc', { label: 'SSO' }],
    ['apps', 'disk'], ['apps:t', 'cpu:b'],
    ['apps:r', 'dgx:l'], ['@hosting', '@azsc', { label: 'ShopAssist' }], ['@hosting', '@apis', { label: 'ContentStudio' }],
    ['pim', 'ftp', { noArrow: true }], ['ftp', 'pipe'],
    ['fab', 'mule'], ['mule', 'sap']
  ]
};

const infra = {
  id: 's0-compute',
  aria: 'As-is compute and network. Three machines carry the AI platform. The production host at HostCo is a former SAP development server: 20 cores, 1.5 TB of memory of which about 200 GB are used, no GPU, Docker with no orchestrator, up for 600 days, two of three volumes 87 to 90 percent full, to be shut down within months. The DGX Spark at headquarters has 20 ARM cores, 120 GB of memory, a full swap and 115 containers. The CI/CD virtual machine at HostCo has 15.6 GB of memory. Contoso also has two data centres run by HostCo, an Azure tenant with a few machines, and no AWS account.',
  rows: [
    [{ kind: 'onprem', label: 'HostCo data centre', icon: 'building', sub: 'run by HostCo for Contoso', span: 2, rows: [[
        { kind: 'host', label: 'Production host', icon: 'server', sub: 'end of life', nodes: [N('prod', 'server', 'HPE server', '20 cores, 1.5 TB RAM, about 200 GB used, no GPU', { mark: 'A' }), N('dock', 'package', 'Docker', 'about 100 containers, no orchestrator'), N('vol', 'nas', 'Three volumes', 'two of them 87 to 90% full', { mark: 'D' })], cols: 1, notes: ['!Up for 600 days. Shutdown planned within months.'] },
        { kind: 'host', label: 'CI/CD virtual machine', icon: 'vm', nodes: [N('civm', 'vm', 'CI/CD VM', '15.6 GB RAM, four runners')], cols: 1, notes: ['Builds every image, for x86 and ARM.'] }]] },
      { kind: 'onprem', label: 'Contoso headquarters', icon: 'building', nodes: [N('dgx', 'nvidia', 'DGX Spark', '20 ARM cores, 120 GB, swap full, 115 containers', { mark: 'F' })], cols: 1, notes: ['Development server, and GPU for production language models.'] }],
    [{ kind: 'lane', label: 'Hosting Contoso already has, outside the AI platform', icon: 'building', nodes: [N('dc2', 'building', 'Two data centres', 'run by HostCo'), N('az', 'azure', 'Azure tenant', 'a few machines'), N('hz', 'proxmox', 'Proxmox', 'Store tills'), N('aws', 'cloud', 'AWS', 'no account', { dash: true })] }]
  ],
  edges: []
};

const cicd = {
  id: 's0-cicd',
  aria: 'As-is CI/CD. One person writes the code and pushes it to Bitbucket. Bitbucket Pipelines run on one CI/CD virtual machine with four runners. The image is built there, once per processor type: x86 for production and ARM for the DGX Spark. A deployment job sends the built image to the target machine and starts it, injecting secrets at launch; Ops dashboard can trigger it. Development deployments land on the DGX Spark, production deployments on the single production host, with no acceptance step in between. Each other team has its own chain, with a different forge or coding assistant.',
  rows: [
    [{ kind: 'lane', label: 'The AI platform today', icon: 'refresh', nodes: [
      N('dev', 'users', 'One developer', 'writes and ships every app', { mark: 'J', step: 1 }), N('bb', 'bitbucket', 'Bitbucket', 'one repository per app'), N('pipe', 'refresh', 'Bitbucket Pipelines', 'four runners on one VM', { step: 2 }),
      N('build', 'package', 'Build', 'x86 for prod, ARM for dev', { step: 3 }), N('dep', 'rocket', 'Deploy job', 'sends the image, injects secrets', { mark: 'G', step: 4 })] }],
    [{ kind: 'ext', label: 'The other teams, each with its own chain', icon: 'world', span: 2.4, nodes: [N('ecom', 'salesforce', 'E-commerce', 'Jira, Bitbucket, Claude Code', { mark: 'K' }), N('fab', 'laravel', 'Product team', 'Laravel and Vue on Azure'), N('bi', 'snowflake', 'BI', 'Snowflake, Cortex Code')] },
      { kind: 'onprem', id: 'devt', label: 'Development', icon: 'nvidia', nodes: [N('dgx', 'nvidia', 'DGX Spark', 'development deployments', { step: 5 })] },
      { kind: 'onprem', id: 'prodt', label: 'Production', icon: 'server', nodes: [N('prod', 'server', 'Production host', 'no acceptance step before', { mark: 'A', step: 6 })] }]
  ],
  edges: [['dev', 'bb'], ['bb', 'pipe'], ['pipe', 'build'], ['build', 'dep'], ['dep:b', '@devt'], ['dep:b', '@prodt']]
};

export default [arch, infra, cicd];
