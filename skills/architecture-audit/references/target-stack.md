# Target stack: the reference architecture and its good practices

The three scenarios reuse the reference target stack as is. Adapt names, sizes and counts to the client; change a technology only when a client fact forces it, and then say why in the scenario text and in your reply.

## The common ground (identical in all three scenarios)

These are the good practices. They carry most of the value and can start before the hosting choice is made. Write them the same way in every scenario.

| Practice | What it means | Why |
|---|---|---|
| **Two kinds of app** | Internal apps: Entra ID sign-in mandatory, back end authenticated too. External apps: same, plus an agent review **and** a manual IT review before release. | Outsiders widen the attack surface; IT signs off what faces the internet. |
| **One identity** | Microsoft Entra ID for staff (MFA), Entra External ID for outsiders. Sign-in happens before any app code runs (sign-in proxy, or Container Apps built-in sign-in). No local password anywhere; any home-built sign-in service is retired. | One place to revoke a leaver; MFA for everyone. |
| **The back end is authenticated** | The API checks the signed token and the role on every request, even from inside the cluster. Roles come from Entra groups, one set per app. | A network boundary is not an authorisation. |
| **One accepted stack** | React + TypeScript; FastAPI (Python) or Node.js (TypeScript); PostgreSQL by default, MongoDB for documents; one Docker image per service. Not accepted for new apps: PHP/Laravel, Java, .NET, other databases, home-made sign-in, model keys inside an app. Existing apps keep running and move when next rewritten. | The stacks coding assistants write best; one template, one pipeline, one rule book. |
| **One project per app, one monorepo** | `frontend/ backend/ deploy/ docs/ tests/`, `AGENTS.md` (rules for coding assistants), a 3-line CI file including the shared pipeline, `CHANGELOG.md` written by the pipeline. Created from the client template. | Everything an assistant or a reviewer needs is in one place. |
| **Two pipelines** | Dev pipeline on every merge request and merge to main: conformity agent, code review (CodeRabbit) and Trivy scan, build one image per service, "slot machine" tests, deploy to dev. Prod pipeline on a version tag by the app owner: same image promoted (never rebuilt), scanned again, release note by an agent, approval (owner, plus IT for external apps), deploy with automatic rollback. | What runs in prod is what was tested; no human builds by hand. |
| **Conformity agent** | Reads each change against a versioned rule book: authentication, authorisation, stack, data, models, secrets, container, documentation. A blocking finding stops the pipeline and the agent proposes the fix. | Vibe-coded apps meet the same bar as IT-built ones. |
| **Slot machine** | An AI verdict is a draw, not a proof: AI test agents play each user story three times in a throw-away test slot; a story passes only if all three pass; a split result goes to a person. Unit tests run first and stay the floor. | Non-deterministic testers need repetition. |
| **Image naming** | `registry/apps/<app>/<service>:<version>`; `mr<id>-<sha>` for a change, `dev-<sha>` on main, `1.5.0` for a release. Never rebuilt, never overwritten, never `latest`; deployed by digest. | Traceability from production back to the commit. |
| **Secrets** | Never in code, image or pipeline variable. On-prem: Sealed Secrets, one key per cluster, opened into Kubernetes Secrets. Cloud: one Key Vault per app and environment, read with the managed identity. | A dev secret cannot open in prod. |
| **GitOps pull** | On-prem clusters pull their changes with Flux; no pipeline holds a cluster key. (GitLab advises against push-deploying to prod.) | The cluster credential never leaves the cluster. |
| **One AI gateway** | The only holder of provider keys and the only component allowed to reach model providers. Speaks the OpenAI API. Checks the calling app, applies its budget and quota, picks the place from the data class, records usage and cost per app, keeps no prompt and no answer. On-prem: LiteLLM (pinned copy). Cloud: API Management AI gateway. | One budget per app, one place to change a model, confidential data routed by rule. |
| **Inference in two kinds of place** | A "first place" (local GPU in scenario 1, Microsoft Foundry in 2 and 3) and direct contracts for what the first place lacks (OpenRouter for image/video and other makers, OpenAI for real-time voice and speech). Confidential data goes to the first place only. A development GPU box (e.g. DGX Spark) serves development and research; production never depends on it. | Cost and confidentiality are decided per call, not per app. |
| **Two families of data** | Family 1, master data: one platform (Snowflake in the reference audit) holds the single copy as raw → modelled → data products. Apps read data products only, with one read-only role per app; every read is logged; a correction goes back to the source system through its API; no app writes to the master platform. Family 2, app data: one PostgreSQL or MongoDB database per app, only that app connects, migrations in the monorepo, files to object storage, dev databases hold test data only. | No second master; one app can be restored alone. |
| **Backup you can prove** | Per app, per database, to a chosen minute (change log archived every few minutes, daily full copy, 30 days kept), copied off-site; one restore tested every month; recovery drill twice a year; stated RPO/RTO. | An untested backup is a hope. |
| **Infrastructure as templates** | Infrastructure code lives in templates owned by the platform team; app teams write none. An agent proposes the hosting profile from a closed catalogue. | Vibe coders ship apps, not infrastructure. |

## Scenario 1 · Full on-prem (template ids `s1-*`)

- **Compute.** Two Kubernetes clusters (RKE2) on VMs of the existing virtualisation platform. Production: 3 control-plane VMs (4 vCPU, 16 GB), 3 workers (16 vCPU, 128 GB), 1 GPU worker (16 vCPU, 128 GB, one GPU passed through) on a new GPU host with room for two cards. Development: 1 control plane, 2 workers (8 vCPU, 64 GB). Delivery: GitLab VM (8 vCPU, 32 GB), 2 runner VMs. One control plane and one worker per host, so any one host can fail. VMs from one base template; a patch is a new template and a rolling replacement.
- **Network.** One perimeter firewall with an outbound allow-list. Staff reach the internal entry; internet users reach a reverse proxy with WAF in the DMZ, forwarding to a separate external entry. One virtual address per cluster.
- **Storage.** Longhorn replicated volumes; S3-compatible object storage in the data centre (to choose with the infra team); copies to the recovery site.
- **Inference.** One GPU (reference: NVIDIA RTX PRO 6000 Blackwell Server Edition, 96 GB) split into two isolated halves (MIG): one NIM for chat (open model up to ~40B parameters at 4-bit), one NIM for vision-language. GPU Operator, NIM Operator, NVIDIA AI Enterprise licence. Dynamo only with the second GPU. Embeddings and small models stay on CPU. Outside: OpenRouter (EU route, zero retention, allowed providers listed) and OpenAI (EU project, no training). The DGX Spark serves development.
- **Recovery.** Rebuild at the recovery site from Git plus data restore: about one working day.
- **Watch-outs to state.** Hypervisor support for GPU passthrough (Proxmox not on the NVIDIA AI Enterprise list); two NIM on one GPU must be proven on the real card before purchase; one GPU is one point of failure; internal and external apps share the production cluster (security must accept, or a third cluster); the team may never have run containers.

## Scenario 2 · Hybrid (template ids `s2-*`)

Reference definition: **scenario 1 with no model on client hardware.** Apps, data, clusters and GitLab stay on-prem; every model call goes out through the AI gateway to Microsoft Foundry (default, EU data zone, paid per token on the Azure invoice), then OpenRouter and OpenAI. No GPU to buy, no DGX Spark dependency. 12 VMs instead of 13.
- **Watch-outs.** If the internet link stops, apps run but no model answers. Confidential data is protected by contract and region, not by location. One Entra app registration per app may need the Azure team's approval.
- If the client defines hybrid differently (e.g. apps in the cloud, data on-prem), say so in the play-back, agree the definition, and override the `s2-*` diagrams in `diagrams/` with board specs, keeping the same six ids and the same vocabulary.

## Scenario 3 · Full cloud, Azure (template ids `s3-*`)

- **Landing zone, hub and spokes**, one subscription each: hub (Application Gateway + WAF as the only public entry, public DNS, Azure Firewall with outbound allow-list, private DNS, VPN gateway to the data centre, ExpressRoute later); one spoke per department (own subscription = own bill) with Container Apps environments for prod and dev, one managed database and one Key Vault per app; a common spoke (shared apps, AI gateway, Microsoft Foundry, runners, Container Registry); an API gateway spoke (API Management, no public address, the only route to on-prem systems); management (Monitor, Cost Management, budgets, Policy, Defender, Backup copied to a second region).
- **Apps.** One container app per app (front end and API containers side by side), two or more copies across zones, managed identity to database, vault and gateways. No database in a container: PostgreSQL flexible server or Azure DocumentDB (MongoDB-compatible).
- **Inference.** Foundry first (models sold by Microsoft, EU data zone, private path), then OpenRouter and OpenAI by the gateway only. Model cost chain: app identity → gateway counts tokens per app and model → monthly budget alerts then stops → usage log → provider invoices checked against it → monthly statement per department.
- **Watch-outs.** Each app has a public, protected address (a private entry is needed if internal apps must be unreachable from outside); GitLab.com stores code in the US (run GitLab on a VM in the common spoke to keep code in the EU); cost split needs an EA or MCA contract; the master-data platform's cloud and region decide whether the path stays private.

## Adapting to the client (fill `target` in `audit.mjs`)

| Client fact | What to set |
|---|---|
| Client name, app domain | `client`, `domain` |
| Users | `staff`, `externals` (`null` when no outsider uses the apps: the DMZ and External ID disappear) |
| Identity provider is not Entra | keep Entra as target (reference practice) unless the client has a strategic IdP; then rename `idp` and say why |
| Master-data platform | `master.name`, `master.icon` (snowflake, databricks, synapse; Microsoft Fabric has no bundled icon: drop its SVG in the project `icons/` folder or use `database`), `master.sources`, `master.readers` |
| Sites | `sites.dc`, `sites.hq`, `sites.dr` |
| Hosts on the virtualisation platform | `hosts` (2 to 6) |
| App inventory and load | `workers`, `devWorkers`, `sizes` written as `"16 vCPU, 128 GB"` (the compute diagram adds up the totals), `usage` (the measured load today, one sentence, e.g. "Today the apps use about 200 GB on one server."; the reference client used ~200 GB for ~100 containers) |
| GPU | `gpu.card`, `gpu.halves`, `gpu.models` as `[icon, label, sub, short label, short sub]` (the short pair is used in the overview), `gpu.note` (the sizing sentence under the GPU); `gpu.dev = null` when there is no development GPU box |
| Outside providers | `outside` as `[icon, label, sub, role when a local GPU is first, role when Foundry is first, contract terms]` (keep OpenRouter + OpenAI unless the client has contracts elsewhere, e.g. Anthropic, Mistral) |
| Models bought on Foundry | `foundryModels` as `[icon, label, sub]` (default: chat and reasoning, vision, speech, images); name the client's use cases in the subs |
| Forge | `forge` (`'gitlab'`, `'github'` or `{ s1, s2, s3 }`); keep GitLab if the client already pays for it |
| Departments that pay for their own apps | `departments` (first two are drawn as named spokes) |
| Systems of record that stay on-prem | `systems` |
| Region | `region` |
| Extra SaaS in the overview | `saas` |
| Only some scenarios wanted | `scenarios: ['s1','s3']` |

When a template cannot express a client fact (another cloud, no Kubernetes allowed, a mainframe), copy the template's structure into a board spec in `diagrams/<id>.mjs` with the same id; the project spec replaces the template one.
