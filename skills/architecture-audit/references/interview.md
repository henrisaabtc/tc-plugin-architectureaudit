# Interview guide: collecting the as-is, layer by layer

The interview fills `work/facts.md`. Every fact gets a source and a status. Nothing is designed until the fact base is reviewed with the user.

## Rules

- **Read before you ask.** If the user gives documents (workshop transcripts, inventories, diagrams, screenshots, previous audits, RFPs), read them all first, pre-fill `facts.md`, and ask only for the gaps. Never ask a question the documents already answer; ask to confirm it instead.
- **One layer per round.** A round is one `AskUserQuestion` call (up to 4 multiple-choice questions, the user can always pick "Other" and type) followed, when needed, by one short free-text request for the figures the options cannot carry (counts, sizes, names). Show the layer name in the question header.
- **Offer the common answers as options**, most likely first. Keep option labels short; put the nuance in the description.
- **"Unknown" is a valid answer.** Record it as `to confirm` and move on. The deliverable draws it dashed and lists it in the decisions section.
- **Never invent a figure.** A number in the deliverable is either from the user, from a document (cite it), or a stated assumption marked `assumption`.
- **Fast path.** If the user says "go fast" or answers in bulk, accept a pasted inventory or the filled questionnaire (`templates/intake-questionnaire.md`) and skip to the gaps.
- **Stop after layer 9 and play back.** Show the fact base summary by layer, the contradictions found, and the weak points you see, ranked. Ask the user to correct it before any target design.

## Fact base format (`work/facts.md`)

```
## Layer 2 · Compute and hosting
| Fact | Status | Source |
| Production runs on one HPE server at the hosting provider, 20 cores, 1.5 TB RAM | stated | platform workshop 00:14:20 |
| Hypervisor of the main data centre | to confirm | — |
| About 200 GB of RAM used | measured | screenshot of the ops dashboard |
```
Status is one of: `stated` (the client said it), `measured` (seen in a screen, log or export), `assumption` (yours, say why), `to confirm`.

## The rounds

### Round 0 · Engagement framing (always first)
Ask:
1. **Client and scope** (free text): client name, sector, size (people, sites, countries), what platform is audited (an AI platform, a data platform, an app estate…).
2. **Language of the deliverable**: French / English. (The diagrams stay in English in both, as in the reference deliverable.)
3. **Sources available**: documents to read (paths), workshop transcripts, nothing yet.
4. **Readers**: IT leadership choosing a scenario, platform builders, both.

Also capture: the domain the apps live under (e.g. `ai.client.com`), the cloud provider of reference (Azure by default, same as the reference audit), deadlines and budget envelope if any.

### Round 1 · Overview and users
- Who uses the apps: staff only / staff + external users (sellers, suppliers, partners, customers) / public.
- From where: office network or VPN only / internet / both.
- How many apps, how many users per app, the 3 to 5 most important apps by name.
- What the platform is for, in the client's words.

### Round 2 · Compute and hosting
- Where production runs: own data centre / hosted by a provider (name) / public cloud (which) / mixed.
- Machines: list each machine (role, CPU, RAM, disk, GPU, age, end of life?).
- Virtualisation: VMware vSphere / Proxmox / Hyper-V / Nutanix / KVM / none. (Decides GPU support in scenario 1: NVIDIA AI Enterprise does not list Proxmox.)
- Containers: Docker without orchestrator / Docker Compose / Kubernetes (which distribution) / none.
- Second site or recovery site: yes (where) / no.
- Cloud tenants already owned: Azure / AWS / GCP / none, and what runs there.

### Round 3 · Network and access
- Entry: one reverse proxy (Traefik, Nginx, HAProxy…) / load balancer / direct.
- Internet exposure: none / DMZ with WAF / cloud front door.
- VPN and site links; link between data centre and cloud (VPN, ExpressRoute, none).
- Outbound control: firewall allow-list / open.
- DNS and domain naming of apps: one host per app / one path per app.

### Round 4 · Identity and security
- Sign-in: Microsoft Entra ID / Okta / Keycloak / in-house service / local accounts per app.
- External users' identity: Entra External ID / B2C / local accounts / none.
- Back-end authentication: every API checks a token / only the front end is protected / unknown.
- Secrets: vault (which) / environment variables / in code or images / unknown.
- Constraints from the security team (e.g. "one app registration per app not allowed", "no internet exposure").

### Round 5 · Inference and models
- Where models run today: list every place (local CPU, local GPU, which GPU box, cloud API) and which app calls it.
- Providers and contracts: Azure OpenAI / Microsoft Foundry / OpenAI direct / Google / Anthropic / Mistral / OpenRouter / other.
- Model types used: chat, embeddings, vision, speech (in/out), real-time voice, image, video.
- Is there an AI gateway (LiteLLM, APIM, Kong…)? Budgets per app? Token spend per month?
- Data classes: what must never leave the data centre (contracts, HR, health, customer data)?
- GPUs owned: model, memory, where, used for dev or prod.

### Round 6 · Software and apps
- Stacks per app: front end, back end, database (React, Vue, Angular / FastAPI, Django, Node.js, Laravel, .NET, Java / PostgreSQL, MongoDB, MySQL, SQL Server…).
- Who builds: one developer / a team / business "vibe coders" with Claude Code or Codex / a vendor.
- App template or conventions: none / informal / a template repository.
- Monitoring and logs: tool, coverage, alerts.

### Round 7 · Data
- Master data platform: Snowflake / Microsoft Fabric / Databricks / BigQuery / a data warehouse (which) / none.
- Source systems feeding it: SAP, CRM, PIM, tills, e-commerce, HR… (names).
- How apps get master data today: read the platform / copy it themselves / call source systems.
- **How apps reach internal systems and other apps' APIs today**: direct database or API calls / an integration platform (MuleSoft, Boomi, webMethods…) / an API gateway (which one). If there is a gateway: is it governed (catalogue, API owners, subscriptions per app, quotas, call logs), and who runs it? List every direct call you find: each one becomes a weak point.
- App databases: one shared database / one per app; engine; size; replicas.
- Files and media: local disk / NAS / object storage.
- Backup and restore: tool, frequency, retention, last tested restore, recovery objectives (RPO/RTO).

### Round 8 · CI/CD and delivery
- Forge: GitLab (self-managed or SaaS) / GitHub / Bitbucket / Azure DevOps / none.
- Pipelines: tool, where runners run, what they do (build, test, scan, deploy).
- Environments: dev / acceptance / prod; how a version reaches production; who approves.
- Code review and scanning: none / human review / CodeRabbit / SonarQube / Trivy / other.
- Registry for images.

### Round 9 · Use cases (optional) and constraints for the target
- Ask: "Do you have a list of AI use cases the company has identified? Paste it, give a file, or skip."
  For each use case capture: name, owning team, users (count, internal/external), data class (confidential/standard), model needs (chat, vision, voice, image, video), volume, status (idea, pilot, live).
- Integration: is there a governed API or integration platform the target must reuse (MuleSoft, Azure API Management, Kong, Apigee), and who owns the APIs of each system?
- Constraints for the target: data residency, sovereignty, budget envelope, team size and skills (has the infra team run containers?), contracts in place (Microsoft EA/MCA, GitLab licences…), deadlines (end-of-life machines).
- Preferences: forge per scenario (default GitLab everywhere, as in the reference audit), cloud region, hybrid definition (default: reference hybrid = on-prem apps, cloud tokens).

## Play-back (end of the interview)

Present, in chat, in this order:
1. The fact base summary, one short paragraph per layer, with the count of `to confirm` items.
2. Contradictions between what the user said and the documents.
3. The weak points you see, ranked by risk, each in one line (they become the red letters A, B, C… on the as-is diagrams).
4. The priorities and constraints you will design against, in the client's order.
5. The target parameters you will use (`target` in `audit.mjs`), in plain words: client name, domain, sites, sizing, GPU or not, providers, forge, departments, systems that stay on-prem.

Then ask one question: "Is this right? Correct anything before I design the three scenarios."
