// Reference prose, anonymised: the scenario 3 of the Contoso example, at the density of the delivered document.
// Generated from the reference audit; edit freely. Block helpers are the same as in audit.mjs.
// Prose of Scenario 3 (full cloud, simplified): the same eight sections as scenarios 1 and 2 in texts.mjs.
// The default export has the shape of the s1 and s2 objects there. To merge Scenario 3 into the main
// document, see MERGE at the end of this file.
const fig = id => ({ t: 'fig', id });
const list = (...items) => ({ t: 'list', items });
const small = html => ({ t: 'small', html });
const e = (a, b) => (b ? `&euro;${a}&ndash;${b}` : `&euro;${a}`);
const NONE = '&mdash;';
const CHECKED = '30 November 2026';
const BASIS = `Order of magnitude, excluding VAT, to be replaced by quotes. Engineering is counted at &euro;900 a day and one platform engineer at &euro;110k to &euro;120k a year, fully loaded. Cloud, licence and token lines use public list prices checked on ${CHECKED}. Not included: Snowflake, the seats for Claude Code and Codex, and what Contoso already pays Microsoft.`;
const costTable = rows => ({ t: 'table', cls: 'cost', head: ['Cost line', 'Build, one-off', 'Run, per year', 'What it covers'], rows });

// Same sentences as in scenarios 1 and 2, so the three read alike.
const PIPELINES = `<b>One GitLab project per app, two pipelines.</b> One pipeline delivers to development on every change. The other delivers to production when the owner tags a version.`;
const FAMILIES = `<b>Two families of data.</b> Contoso master data stays in Snowflake: apps read it through the API gateway and never copy it. Each app keeps its own data in its own PostgreSQL or MongoDB database.`;

const s3 = {
  kicker: 'Scenario 3',
  id: 's3', n: 3, badge: 'b3', short: '3 &middot; Full cloud', title: 'Full cloud',
  thesis: `Everything Contoso builds runs in one Azure landing zone, with no server and no cluster for Contoso to operate. Each department has its own spoke, which is its own subscription and its own bill. Every app is one container app on its own address. Models come from Microsoft Foundry first, then from OpenRouter and OpenAI. GitLab delivers every app through two pipelines.`,
  subs: [
    // 1. Overview
    { title: 'The scenario on one page', short: 'Overview', blocks: [fig('s3-arch'), list(
      `<b>A hub and spokes.</b> One spoke per department, one common spoke for what everyone shares, and one spoke for the API gateway. The hub holds the single way in, the single way out and the link to Contoso.`,
      `<b>One spoke, one bill.</b> A spoke is an Azure subscription, and Azure reports the cost of each subscription on its own line. What a department runs is re-billed by reading one number.`,
      `<b>One entry, one address per app.</b> Staff, sellers and suppliers all come in through Application Gateway and its web application firewall. Every app has its own address, such as <code>shopassist.ai.contoso.com</code>. Everyone signs in with Microsoft Entra. Traefik and its routing by path are retired.`,
      `<b>Nothing to operate underneath.</b> Each app is one container app on Azure Container Apps. There is no Kubernetes cluster, no server and no database engine for Contoso to patch.`,
      `<b>Foundry first.</b> The AI gateway sends each model call to Microsoft Foundry first, then to OpenRouter or OpenAI. Confidential data goes to Foundry only.`,
      `<b>One door to systems and data.</b> SAP, the PIM and the tills stay in Contoso's data centre. Apps reach them, Snowflake's data products and each other's APIs through the API gateway spoke, with one subscription per app, and by no other route.`,
      PIPELINES,
      FAMILIES
    ), small(`Five outside services remain: Snowflake, OpenRouter, OpenAI, GitLab and CodeRabbit. Microsoft Entra and Microsoft Foundry belong to the same Microsoft cloud as the landing zone. The firewall denies every other destination. The department names in the diagrams are examples.`)] },

    // 2. Landing zone and Container Apps
    { title: 'Landing zone and Container Apps', short: 'Landing zone', blocks: [fig('s3-compute'), { t: 'cards', items: [
      ['Spokes', `One Azure subscription per department, created from one template: network, two environments, budget, access rights. The common spoke holds what everyone uses. The API gateway spoke is the only one routed to Contoso's data centre.`],
      ['Container apps', `Each app is one container app: its front end and its API run side by side and scale together. Production keeps at least two copies, in separate zones. Development stops when nobody uses it, and then costs nothing. Azure runs and patches the machines underneath.`],
      ['Network', `Application Gateway, in the hub, is the only public entry. It filters each request and passes it to the right environment over the private network. No spoke has a public address. Outbound traffic leaves through the hub firewall, which denies everything except a short list of named services.`],
      ['Storage and backup', `Container Apps are built for services that keep no data. Databases are managed services with continuous backup, 30 days kept. Files go to Blob Storage, with versions. One restore is tested every month.`],
      ['Recovery and growth', `Three zones absorb the loss of one building. If the whole region is lost, the landing zone is rebuilt from code in a second region and the data restored from the copies kept there: one working day, with a drill twice a year. Growth needs no purchase.`]
    ] }, { t: 'table', cls: 'vm', head: ['Subscription', 'Count', 'What it holds', 'Who pays'], rows: [
      ['Hub', '1', 'Application Gateway and its web application firewall, the public DNS zone, the outbound firewall, private DNS, the gateway of the site link.', 'Shared. Split between departments by the agreed key, or kept by IT.'],
      ['Department spoke', '1 per department', 'Two Container Apps environments. For each app and each environment: one container app, one database, one Key Vault. File storage.', 'The department. The total of the subscription is its bill.'],
      ['Common spoke', '1', 'Shared apps, the AI gateway, Microsoft Foundry, the image registry, the pipeline runners.', 'Shared, by the agreed key. Model tokens follow the meter of the gateway.'],
      ['API gateway spoke', '1', 'API Management, and the only route to the Contoso data centre.', 'Shared, by the agreed key or by number of calls.'],
      ['Management', '1', 'Logs and metrics, cost reports and budgets, policy, security posture, backup copies.', 'Shared, or kept by IT.'],
      { total: true, cells: ['Total', 'departments + 4', 'Five departments make nine subscriptions, all created from the same templates.', 'Start with the departments that own several apps. The others use the common spoke.'] }
    ] }, small(`Billing, checked on ${CHECKED}. Microsoft's guidance takes the subscription as the unit of management and of cost, and allows one per business unit. Its default is also one subscription per environment: here development and production share the subscription of the department, in separate environments, resource groups and vaults, so that a department has one bill. A shared subscription is split by a cost allocation rule of Azure Cost Management, with fixed percentages. That feature exists for Enterprise and Microsoft Customer agreements, so the type of Contoso's agreement is to confirm. Azure budgets send alerts; they do not stop spending.`),
    small(`Entry, checked on ${CHECKED}. The public entry is Application Gateway, which Microsoft documents in front of a private Container Apps environment. Azure Front Door was set aside: Microsoft states that it does not support Server-Sent Events, the usual way for an AI app to stream its answer to the browser. Application Gateway supports them once its response buffering is switched off. Microsoft's general advice is one gateway per application, in its spoke. Here one gateway in the hub serves every app, because one team runs them all; it carries about 50 apps, each with a development and a production address. It holds one certificate for every address under ai.contoso.com, kept in Key Vault and renewed once a year. Protection of its public address against flooding attacks is an option, at about &euro;180 a month.`),
    small(`Container Apps, checked on ${CHECKED}. France Central has three availability zones, and Container Apps spreads the copies of an app across them at no extra price. Apps inside one environment can reach each other on the network: Microsoft calls an environment "a shared trust boundary". Each app is therefore protected by sign-in, not by a network wall, and an app that needs a wall of its own gets its own environment. Microsoft's general advice is one container app per service. Contoso's apps are small and release front end and API together, so they run in one container app; an app whose API must scale alone is split in two. A request is limited to 240 seconds by default: longer work runs as a job. Container Apps Express, a lighter variant released in September 2026, has no built-in sign-in and no multi-container apps, so it is not used.`)] },

    // 3. Inference
    { title: 'Inference: Microsoft Foundry, OpenRouter and OpenAI', short: 'Inference', blocks: [fig('s3-inference'), list(
      `<b>No model to run.</b> No GPU, no model server and no licence for a model stack. The DGX Spark leaves the platform and stays a research tool at headquarters.`,
      `<b>Microsoft Foundry is the default place.</b> One Foundry resource in the common spoke, paid per token on the Azure invoice. It serves chat, vision on documents, speech and images. Apps and Foundry sit in the same cloud and the same region, so these calls never cross the internet.`,
      `<b>Confidential data goes to Foundry only</b>, and only to the models Microsoft sells itself, in the European data zone. Prompts are processed inside the EU, are not passed to the model maker and are not used for training. The protection is by contract and by region, not by location.`,
      `<b>Two more providers.</b> OpenRouter for what Foundry does not carry: video generation, and models from Google, ByteDance and other makers. OpenAI directly for the few features that are not yet on Foundry. Each takes over when Foundry is down.`,
      `<b>One gateway, one rule.</b> The AI gateway is Azure API Management, in the common spoke. Only the gateway holds provider keys and reaches the two outside providers. It knows each app by its Azure identity, applies its budget, and picks the provider from the class of the data.`,
      `<b>Tokens are re-billed like the rest.</b> The gateway counts tokens per app and per model. Each month the three invoices are checked against that count, and each department is charged for its own apps.`,
      `<b>Development uses the same gateway</b>, with its own identities and small budgets. There is no separate machine for development models.`
    ), { t: 'table', cls: 'vm', head: ['Need', 'Provider', 'Why'], rows: [
      ['Chat and extraction on confidential documents', 'Foundry, European data zone', 'Leases, contracts, HR files. They stay inside the Microsoft cloud, under Contoso\'s Microsoft contract.'],
      ['Reading scanned documents and product photos', 'Foundry', 'A vision model, paid per page read.'],
      ['Everyday assistants and agents', 'Foundry first, then OpenAI or OpenRouter', 'One default place. The two others take over when it is down.'],
      ['Search: embeddings and small models', 'Inside the app, on CPU', 'As today. They are app code, not a platform service, and need no GPU.'],
      ['Image generation', 'Foundry', 'ContentStudio. OpenAI and FLUX image models are in the European data zone.'],
      ['Video, and models from Google or ByteDance', 'OpenRouter', 'ContentStudio campaigns. Foundry does not carry them. Marketing content, no personal data.'],
      ['Voice in real time', 'Foundry, France Central', 'ShopAssist. Azure speech, as today, processed in the region of the resource. A real-time voice model is also offered in the European data zone.'],
      ['Pipeline agents: review, tests, release notes', 'Foundry or OpenAI', 'Review and testing need the strongest models. Source code is not customer data.']
    ] }, small(`Checked on ${CHECKED}. Foundry's European data zone processes prompts inside the EU Data Boundary and costs 10 to 20% more than the global rate, depending on the model. It covers the models Microsoft sells itself, such as OpenAI's and Mistral's, in France Central and Sweden Central. Claude on Foundry is operated by Anthropic and has no European zone, so it is not for confidential data. Microsoft may keep samples of prompts for abuse review, inside Europe, and switching that off needs its approval. OpenRouter's European route carries chat models, not image or video generation, so those requests leave Europe and carry marketing content only. OpenAI grants European data residency on request.`),
    small(`The AI gateway is Azure API Management, Standard v2 tier. It limits tokens per calling app, sends token counts to Azure Monitor and switches to the next provider when one fails. Azure AI Gateway, a dedicated product generally available since 17 November 2026, is Microsoft's lead path, but it does not carry audio or real-time calls yet and its private entry is in preview: to review at build time. Whether the gateway can count the tokens of a real-time voice session is to confirm; if not, ShopAssist voice is charged from the Foundry invoice.`)] },

    // 4. CI/CD
    { title: 'CI/CD: one GitLab project per app, two pipelines', short: 'CI/CD', blocks: [fig('s3-cicd'), list(
      `<b>One project, one monorepo.</b> Each app has one GitLab project, created from the Contoso template. Front end, back end, deployment parameters, documentation and tests live together. The <code>docs</code> folder is written for people and for coding assistants.`,
      `<b>Dev pipeline.</b> It runs on every merge request and on every merge. It reviews, scans, builds and tests the change, then delivers it to the development environment in the spoke of the app.`,
      `<b>Conformity review.</b> A Contoso agent reads the change against a versioned rule book: sign-in, authorisation, tech stack, data, outside calls, secrets, container, documentation. A blocking finding stops the pipeline, and the agent proposes the fix.`,
      `<b>Vulnerability check.</b> Trivy scans libraries, images, deployment files and secrets. CodeRabbit reviews the code and runs its own security checkers. CodeRabbit is a cloud service, connected to GitLab.`,
      `<b>Slot machine.</b> An AI verdict is a draw, not a proof, so every test is drawn three times. The change runs as a test revision of the app: the whole new version, at its own address, with no user traffic. AI test agents play each user story in a real browser. A story passes only when all three runs pass. A split result goes to a person. Ordinary unit tests run first and stay the floor.`,
      `<b>Prod pipeline.</b> It runs when the owner tags a version. The tested image is promoted, never rebuilt, and scanned again. An agent writes the release note from the merged changes. The owner approves, with IT for external apps. The version is deployed as a new revision, which takes the traffic once its health checks pass. The previous revision stays ready: going back is a switch, not a rebuild.`,
      `<b>Names, versions, secrets.</b> Every image is named <code>registry/apps/app/service:version</code>, and a release is the tested image under a new tag. Secrets live in Azure Key Vault, one vault per app and per environment, read by the container app with its own Azure identity. The pipeline holds no password: it signs in to Azure with a short-lived token.`
    ), small(`Checked on ${CHECKED}. GitLab is shown as GitLab.com, the hosted service: nothing to run, but the code is stored in the United States. If Contoso wants its code in France, GitLab runs on one virtual machine in the common spoke and the pipelines do not change. Either way GitLab must be reachable from the internet, because Azure checks its signature before trusting a pipeline. Required approvals and protected environments need GitLab Premium. Pipeline jobs run on runners inside the common spoke, since GitLab's own runners cannot reach a private network: GitLab's autoscaler creates one throw-away virtual machine per job and deletes it. They are the only virtual machines of the scenario. Release tags are locked in Azure Container Registry. Trivy and its vulnerability database run from copies kept in the registry and pinned by digest: in March 2026, attackers replaced official Trivy releases for several hours. Test revisions use revision labels, which are generally available; the newer "deployment labels" mode is still in preview and is not used.`)] },

    // 5. Data
    { title: 'Data: Contoso master data and app data', short: 'Data', blocks: [fig('s3-data'), { t: 'two', cols: [
      { h: 'Family 1 &middot; Contoso master data', items: [
        `<b>Snowflake holds the single copy</b> of shared data: tills, CRM, supply, products. SAP, the PIM, Commerce Cloud and the tills feed it.`,
        `<b>Apps read data products through the API gateway</b>: the marts and semantic views published by the BI team, each one exposed as a governed API in API Management. Never raw tables, never a direct connection.`,
        `<b>Access by subscription.</b> Each app subscribes to the data-product APIs it needs, and the data owner approves. API Management reads Snowflake with its own Azure identity and one read-only role: no app holds a Snowflake credential. People read with their own rights. Every read is logged, at the gateway and in Snowflake.`,
        `<b>No app writes to Snowflake.</b> A correction goes to the source system through the API gateway, and comes back by the normal load.`,
        `<b>One change from today.</b> The platform team feeds its own copy of the product data from the PIM. That copy stops being a master: product data is read from Snowflake, and the search app keeps only its index.`
      ] },
      { h: 'Family 2 &middot; App-specific data', items: [
        `<b>PostgreSQL by default, MongoDB when the app stores documents.</b> Nothing else.`,
        `<b>One database per app, as a managed Azure service</b>, in the spoke of the app. Azure patches it and replaces a failed machine. The small apps of a department share one database server, each with its own database and its own access. A critical app gets a server of its own, with a standby copy in another zone.`,
        `<b>No database in a container.</b> Container Apps are built for services that keep no data, so a database cannot live there. This is where scenario 3 differs most from the two others.`,
        `<b>Backup.</b> Azure backs each server up continuously, up to 35 days back. One app can be restored alone, to a chosen minute. Apps that need it keep a copy in a second region.`,
        `<b>Only what the app creates.</b> Master data is read from Snowflake through the API gateway. An app may keep a search index of it, never a second master. Files and media go to Blob Storage.`
      ] }
    ] }, small(`Checked on ${CHECKED}. PostgreSQL is Azure Database for PostgreSQL, flexible server, versions 14 to 18. Microsoft sells its cheapest tier, Burstable, for non-production use, so production uses General Purpose: this is why small apps share a server. A restore always creates a new server, from which one app's database is taken back. MongoDB is Azure DocumentDB, a Microsoft service that speaks the MongoDB protocol, versions 5 to 8. It is compatible with MongoDB, not MongoDB itself, so each app is tested on it first; MongoDB Atlas, billed through the Azure invoice, is the fallback. Snowflake accepts an Azure managed identity for a service user since August 2025. The cloud and region of Contoso's Snowflake account are to confirm: they decide whether the path to it can be private.`)] },

    // 6. Software stack
    { title: 'Software stack', short: 'Software', blocks: [fig('s3-software'), list(
      `<b>Three accepted choices.</b> React with TypeScript in front. FastAPI in Python, or Node.js in TypeScript, behind. PostgreSQL or MongoDB for data. One Docker image per service.`,
      `<b>Why so few.</b> These are the stacks that coding assistants write best. One stack also means one template, one pipeline and one rule book to maintain.`,
      `<b>Sign-in before any code.</b> Container Apps signs the user in with OpenID Connect before the request reaches a container: Entra ID for staff, External ID for outsiders, with MFA. There is no sign-in proxy to run. Contoso stores no password, and the home-built sign-in service is retired.`,
      `<b>The back end checks too.</b> The API receives the verified identity and checks the role on every request. It cannot be reached from outside its container app. Another app never calls it directly: it goes through the API gateway, with its own subscription.`,
      `<b>One way out for each kind of call.</b> Models through the AI gateway. Contoso systems, Snowflake data products and other apps' APIs through the API gateway, never directly. Container apps have no network route to the data centre or to Snowflake.`,
      `<b>No password between services.</b> Each app has one Azure identity. Its database, its vault, the registry and the two gateways recognise that identity. Most apps hold no secret at all.`,
      `<b>The template brings it all.</b> Sign-in, role check, health checks, logs, the pipeline file and the <code>docs</code> folder come with the project. The conformity agent checks that they are still there.`,
      `<b>Existing apps.</b> An app on another stack keeps running. It moves to the accepted stack when it is next rewritten.`
    ), small(`Checked on ${CHECKED}. The built-in sign-in of Container Apps runs beside every copy of an app and intercepts each request. The gateway passes the address of the app unchanged, as Microsoft recommends, so the sign-in sends the user back to the right place. With Entra External ID it is documented for Azure App Service, which uses the same engine: to confirm on Container Apps before the first external app. The template creates one Entra registration per app, which the Azure team has not allowed so far: a decision to take early.`)] },

    // 7. Cost
    { title: 'Cost: build and run', short: 'Cost', blocks: [costTable([
      ['Hardware', 'none', 'none', 'Nothing to buy, for apps or for models.'],
      ['Platform set-up', e('115', '170k'), NONE, 'About 130 to 190 days: landing zone and its rules, hub, spoke template, public entry, the two gateways, the Foundry resource, registry, runners, sign-in, monitoring, cost reports, backup.'],
      ['Template, pipelines and agents', e('90', '125k'), 'in the team', 'About 100 to 140 days: app template, the two pipelines, the conformity agent and its rule book, the slot machine, release notes.'],
      ['Migration of the 20 to 30 apps', e('90', '135k'), NONE, 'About 5 days per app: GitLab project, own database, new sign-in, deployment parameters, user stories. Data moves to a managed database and files to Blob Storage.'],
      ['Training and handover', e('20', '35k'), NONE, 'One platform to learn, and no cluster. The Azure team and the the product team team already work on Azure.'],
      ['Azure, shared platform', NONE, e('30', '55k'), 'Fixed, whatever the number of apps: public entry, firewall, site link, the two gateways at about &euro;7.5k each, registry, monitoring. The range is mostly the firewall tier.'],
      ['Azure, apps and data', NONE, e('35', '100k'), 'Follows the apps and lands in the subscription of each department. A typical app with two copies costs about &euro;650 a year to run. A database server with its standby costs about &euro;3.6k a year. The top of the range is one server per app.'],
      ['Licences and subscriptions', NONE, e('12', '35k'), 'GitLab Premium and CodeRabbit, for 20 to 40 builders.'],
      ['Model tokens at Foundry, OpenRouter and OpenAI', NONE, e('25', '140k'), `ShopAssist: &euro;15k to &euro;100k a year by the platform team's own simulation. Every other app: &euro;10k to &euro;40k a year, an estimate to measure after three months.`],
      ['Platform team', NONE, e('165', '240k'), 'One and a half to two engineers. There is no cluster, no server and no GPU to keep running.'],
      { total: true, cells: ['Total', e('0.3', '0.5M'), e('0.3', '0.6M'), 'No hardware. About &euro;30k to &euro;55k a year is fixed. The rest follows usage and is re-billed per department.'] }
    ]), small(BASIS), small(`Azure prices are list prices for France Central on ${CHECKED}, before any discount of Contoso's Microsoft agreement. They assume five department spokes, 20 to 30 apps of about 50 users, and ShopAssist at 5,000 sellers. An idle development app costs nothing to run. A production app pays for its two copies even when nobody uses it, at a lower idle rate.`)] },

    // 8. Pros and cons
    { title: 'Advantages and drawbacks', short: 'Pros and cons', blocks: [{ t: 'two', cols: [
      { cls: 'pro', h: 'Advantages', items: [
        `The least to operate: no cluster, no server, no database engine and no GPU. Azure patches everything underneath the containers.`,
        `Re-billing is built in. Each department has its own subscription and Azure reports its cost on its own line. Model tokens follow the meter of the gateway.`,
        `One address per app, behind one guarded entry. The browser treats each app as its own site, which removes today's weakness of one shared address for all apps.`,
        `Grows on demand, across three zones. ShopAssist's 5,000 sellers need no sizing in advance, and a development environment costs nothing when idle.`,
        `Fewer secrets. An app reaches its database, its vault, Snowflake and the gateways with an Azure identity, and the pipeline stores no password.`,
        `The fastest start: nothing to buy, which fits the shutdown of the current server. The images, the GitLab projects and the pipelines are those of scenarios 1 and 2, so moving later changes only the last step.`
      ] },
      { cls: 'con', h: 'Drawbacks', items: [
        `A monthly bill that follows usage and needs an owner. About &euro;30k to &euro;55k a year is due before the first app runs: entry, firewall, site link and gateways.`,
        `Every app has an address on the internet, guarded by the web firewall and by sign-in. If Contoso's security team wants internal apps unreachable from outside, a private entry is added and staff then depend on the site link.`,
        `Apps of one department share an environment and can reach each other on its network. Each is protected by sign-in, not by a wall of its own.`,
        `Every prompt and every document is processed in the cloud. Confidential cases rely on contract and region, not on location, and no local model remains as a fallback.`,
        `Dependence on one supplier, and on its outages. Container Apps and its built-in sign-in exist only in Azure: leaving means hosting the same images elsewhere and adding a sign-in proxy.`,
        `A spoke per department follows the organisation chart: a reorganisation moves apps from one subscription to another. Databases are managed services here, not containers as in scenarios 1 and 2, and MongoDB becomes a compatible service to test app by app.`
      ] }
    ] }] }
  ]
};

export default s3;
