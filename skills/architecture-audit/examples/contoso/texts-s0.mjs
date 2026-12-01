// Reference prose, anonymised: the as-is of the Contoso example, in the ten-section structure.
// Blue numbers in 0.1 and 0.4 match the `step` marks of s0-arch and s0-cicd.
// Letters in 0.8 match the red `mark`s drawn on s0-arch, s0-compute and s0-cicd (diagrams/s0.mjs).
const fig = (id, cap) => ({ t: 'fig', id, cap });
const list = (...items) => ({ t: 'list', items });
const steps = (...items) => ({ t: 'steps', items });
const warn = (...items) => ({ t: 'steps', warn: true, items });
const small = html => ({ t: 'small', html });
const para = html => ({ t: 'p', html });
const cards = items => ({ t: 'cards', items });

export default {
  id: 's0', n: 0, badge: 'b0', short: '0 &middot; As-is', kicker: 'Starting point', title: 'The platform today',
  thesis: `What runs today, layer by layer. This portrait combines the ops dashboard and auth-service screens, the first notes and five workshops with the BI, e-commerce, product, platform and stores teams. Everything drawn dashed is still to confirm.`,
  subs: [
    { title: 'Overview', short: 'Overview', blocks: [
      fig('s0-arch', `One host carries the AI platform, and apps call models in five places. The band at the bottom shows the other Contoso platforms described in the workshops. Red letters mark the weak points listed in 0.8.`),
      para('Blue numbers follow a request through the diagram.'),
      steps(
        `Users reach <b>ai.contoso.com</b> from the internal network or the VPN. Nothing is reachable from the internet, which is a problem for sellers outside the network.`,
        `Traefik routes by path, such as /shopassist/ and /buyassist/. About 20 apps run in about 100 containers, and most have around 50 users.`,
        `Apps send users to <b>auth-service</b>, built in-house. Entra SSO was connected just before the workshop, with email and password kept as a fallback. Google sign-in is planned for one entity. A nightly directory sync disables leavers.`,
        `Apps share one central PostgreSQL and one Redis on the same host, and write media to its local disks.`,
        `Embedding Gemma and background removal run on the host's CPU, because the host has no GPU.`,
        `Local language models for the leases and content apps run on the <b>DGX Spark</b> at head office, which is also the dev server.`,
        `ShopAssist calls Azure for speech and Mistral small. ContentStudio calls Google and OpenAI directly. That makes five places where models run.`,
        `Product data is synced from the PIM every two hours, and photos are fetched from FTP servers at night. The platform has no access to Snowflake.`
      )
    ] },
    { title: 'Compute and network', short: 'Compute', blocks: [
      fig('s0-compute', `Three machines carry the AI platform, and the production one is due to be shut down within months. The band at the bottom lists the other hosting Contoso already has.`),
      list(
        `<b>Production</b> is a former SAP development server, an HPE machine at HostCo: 20 cores, 1.5 TB of RAM with about 200 GB used, no GPU, Docker without an orchestrator.`,
        `<b>It is at end of life.</b> Up for 600 days, two of its three volumes 87 to 90% full, due to be shut down within months.`,
        `<b>The DGX Spark</b> sits at head office: 20 Arm cores, 120 GB of memory, swap fully used, 115 running containers.`,
        `<b>The CI/CD machine</b> is a virtual machine at HostCo with 15.6 GB of RAM.`,
        `<b>Network.</b> One host name for every app, reached from the internal network or the VPN only. There is no DMZ entry for people outside the network.`,
        `<b>The rest of the estate.</b> Contoso also has two data centres managed by HostCo, an Azure tenant with a few machines, and no AWS account.`
      )
    ] },
    { title: 'Inference', short: 'Inference', blocks: [
      { t: 'table', cls: 'vm', head: ['Where', 'What runs or is called', 'Used by'], rows: [
        ['Production host CPU', 'Embedding Gemma, background removal', 'Search and image apps'],
        ['DGX Spark at head office', 'Local language models', 'Leases app, content apps'],
        ['Azure', 'Speech in both directions, Mistral small on Foundry', 'ShopAssist'],
        ['Google', 'Gemini for images and video', 'ContentStudio'],
        ['OpenAI', 'Images', 'ContentStudio']
      ] },
      small(`Five places, five sets of keys, no budget per app and no common gateway: token spend cannot be read per app, and a key leaked by one app exposes every app that shares it.`)
    ] },
    { title: 'CI/CD and deployment', short: 'CI/CD', blocks: [
      fig('s0-cicd', `The AI platform is built and deployed by one person through Bitbucket Pipelines. Each other team has its own chain, with a different forge or coding assistant.`),
      steps(
        `One person writes the code and pushes it to <b>Bitbucket</b>.`,
        `Bitbucket Pipelines run on one CI/CD virtual machine with four runners: global, global-ci, brand and seo.`,
        `The image is built there, once per CPU type: x86-64 for production, Arm for the DGX Spark.`,
        `A deploy job sends the pre-built image to the target machine and starts it, with secrets added at run time. The ops dashboard can launch it.`,
        `Dev deployments land on the DGX Spark.`,
        `Production deployments land on the single production host. There is no staging step in between.`
      )
    ] },
    { title: 'Data', short: 'Data', blocks: [list(
      `<b>One central PostgreSQL</b> serves every app: over 200 GB, on non-SSD disks, with no replica. Locks were reported and no backup was mentioned.`,
      `<b>Product data is copied</b> from the PIM every two hours, which makes a second master of product data and slows the PIM down during the sync.`,
      `<b>Media</b>, including generated 4K video, are written to the local disks of the production host.`,
      `<b>No access to Snowflake</b>, where the BI team keeps till, CRM and SAP data.`
    )] },
    { title: 'Software and identity', short: 'Software', blocks: [list(
      `<b>Stacks.</b> Mostly Python and React on the AI platform. Laravel and Vue in the product team, Salesforce Commerce Cloud in e-commerce.`,
      `<b>Identity.</b> The in-house auth-service holds local accounts, passwords, app permissions and scopes. Entra SSO has just been connected, with passwords kept as a fallback.`,
      `<b>One browser origin.</b> All apps live under one host name, so a flaw in one app can reach the sessions of the others.`,
      `<b>Secrets</b> are injected by the deploy job at run time. Where they are stored was not shown.`
    )] },
    { title: 'The other teams', short: 'Other teams', blocks: [list(
      `<b>BI</b> runs on Snowflake and Power BI, with till, CRM and SAP data. It uses Cortex Code and a Cortex chatbot, and its AI cost now equals its compute cost.`,
      `<b>E-commerce</b> runs the sites on Salesforce Commerce Cloud, with Jira, Bitbucket and Claude Code. Testing capacity is its main bottleneck.`,
      `<b>The product team</b> built a new-product app for buyers and about 100 suppliers: Laravel and Vue on Azure, written entirely with Claude Code, sending data to SAP and the PIM through MuleSoft.`,
      `<b>The stores team</b> maintains the till software, 600,000 lines of code, on Proxmox containers with GitLab, SonarQube and GitHub Copilot.`
    )] },
    { title: 'Weak points, by risk', short: 'Weak points', blocks: [para('Each letter is drawn on the diagrams. A is the highest risk.'), warn(
      `<b>One machine carries production</b>, and it has to be shut down within months.`,
      `<b>All apps share one browser origin</b>, so a flaw in one app can reach the sessions of the others.`,
      `<b>The identity service is home-built</b> and still accepts passwords. The Azure team does not yet allow one Entra registration per app.`,
      `<b>Disks are close to full</b>, and generated 4K video lands on them.`,
      `<b>Models run in five places</b> and are called directly by the apps, with no single view of keys, usage or cost.`,
      `<b>The DGX Spark</b>, a desk-side machine, serves production and hosts every dev container, on a different CPU type from production.`,
      `<b>Each release is pushed</b> onto a machine by a pipeline job, with no staging and no record in Git of what runs.`,
      `<b>PostgreSQL is central</b>, on non-SSD disks, with no replica. Locks were reported and no backup was mentioned.`,
      `<b>The platform cannot read Snowflake</b>, so it keeps its own copy of product data, and the PIM slows down under its sync.`,
      `<b>One person built and runs everything</b>, and the infrastructure team says it has little control over it.`,
      `<b>Each team has its own chain</b>: Bitbucket or GitLab, and Claude Code, GitHub Copilot or Cortex Code.`
    )] },
    { title: 'What the teams asked for', short: 'Priorities', blocks: [list(
      `<b>Priorities stated by the platform team, in order:</b> data security, resilience, cost, then scalability and maintainability.`,
      `<b>ShopAssist</b> must reach 3,000 to 5,000 sellers on their phones at a bearable cost per session.`,
      `<b>The Azure administrator</b> wants managed services and as few virtual machines to patch as possible.`,
      `<b>The infrastructure team</b> is most interested in the on-premises scenario.`,
      `<b>The builder</b> wants to keep local research and local inference for confidential cases.`,
      `<b>The stores team</b> does not want to be tied to one AI vendor.`
    ), { t: 'table', cls: 'vm', head: ['Use case', 'Team', 'What it needs from the platform'], rows: [
      ['ShopAssist for 3,000 to 5,000 sellers', 'Platform', 'Internet access for sellers, real-time voice, a cost per session that holds at scale'],
      ['Lease and contract analysis', 'Platform', 'Confidential documents processed without leaving the company, vision on scanned pages'],
      ['ContentStudio content generation', 'Marketing', 'Image and video models, a budget per app'],
      ['Apps vibe-coded by business teams', 'All', 'A safe road from a laptop to production, with review and sign-in built in']
    ] }] },
    { title: 'Points to confirm', short: 'To confirm', blocks: [cards([
      ['Backups', `No backup or restore test was mentioned for PostgreSQL. Ask what exists.`],
      ['Shutdown date', `When exactly the production server must be switched off, and in which HostCo site it sits.`],
      ['Forge and images', `Bitbucket Pipelines was named once. Confirm where the platform repositories live and where images are stored.`],
      ['Sellers off the network', `How ShopAssist will reach sellers who are outside the internal network.`],
      ['Model keys and data', `Who owns the Azure, Google and OpenAI keys, and what data is sent to each.`],
      ['Product team hosting', `Kubernetes and a managed PostgreSQL on Azure were read in the repository, not stated by the team.`],
      ['Product counts', `600,000 SKUs with history and 50,000 to 60,000 on sale were stated. A figure of 160,000 active items was also mentioned and is unclear.`]
    ])] }
  ]
};
