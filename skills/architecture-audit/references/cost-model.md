# Cost model

Every scenario has one cost table: **Cost line · Build, one-off · Run, per year · What it covers**, one line per item, a total row, then a `small` paragraph with the basis. Ranges only. The synthesis repeats the totals, never new figures.

## Basis (state it under every table; adapt rates if the user gives theirs)

> Order of magnitude, excluding VAT, to be replaced by quotes. Engineering is counted at €900 a day and one platform engineer at €110k to €120k a year, fully loaded. Hardware, licence and token lines use public prices checked on <date>. Not included: <master-data platform>, the seats for coding assistants, and what <client> already pays Microsoft.

Ask the user for their day rate and loaded engineer cost if the audit is for a client who will compare against internal costs; otherwise use the reference basis above and say so.

## Lines and reference ranges (20 to 30 apps)

Scale linearly with the app count and the VM count; re-check every vendor price on the web and date it.

| Line | S1 on-prem | S2 hybrid | S3 cloud | How to size |
|---|---|---|---|---|
| VM capacity | build €0–200k, run €15–30k | build €0–170k, run €15–30k | — | Nothing to buy if the virtualisation platform has room for the VM total; otherwise 2 to 3 hosts. Run: hosting, power, maintenance. |
| GPU host with one GPU | build €35–75k, run €4–8k | — | — | Certified 2U server with room for two cards plus one ~96 GB card (~€20k). Low = integrator, high = manufacturer list. |
| Platform set-up | build €185–250k (205–275 days) | build ~€160–220k | landing zone €150–220k | Clusters, storage, backup, network entries, forge, sign-in, monitoring, AI gateway (+ NVIDIA stack in S1). |
| Template, pipelines and agents | build €90–125k (100–140 days) | same | same | App template, two pipelines, conformity agent and rule book, slot machine, release notes. |
| Migration of the apps | ~5 days per app (€90–135k for 20–30 apps) | same | ~3–4 days per app | Project, own database, new sign-in, manifests, user stories. |
| Training and handover | €30–50k | €30–50k | €20–40k | More if the infra team has never run containers. |
| API gateway and API products | build: gateway in the platform set-up, then ~3–5 days per system or data-product API (contract, policies, tests); run: included, or a commercial licence if the client chooses one | same as S1 | API Management in the Azure fixed run; ~3–5 days per API | Count the systems and data products the use cases need. One API product per system, not per app. |
| Licences and subscriptions | run €20–50k | run €15–40k | run €15–35k | GitLab Premium, CodeRabbit, NVIDIA AI Enterprise per GPU (S1), optional Kubernetes support. |
| Azure fixed run | — | — | run €30–55k | Hub, firewall, Application Gateway, APIM, monitoring, backup. |
| Model tokens | run €15–100k | run €30–150k | run €30–150k | From the use cases: volume × price per model. Voice in real time dominates when present. |
| Platform team | run €220–360k (2–3 engineers) | same | run €165–240k (1.5–2) | Or the equivalent managed service. |
| **Total (reference)** | build €0.45–0.85M, run €0.3–0.55M | build €0.4–0.7M, run €0.3–0.6M | build €0.3–0.5M, run €0.3–0.6M | |

## Token estimate from use cases

For each use case with model needs: users × sessions per day × tokens (or minutes, images, seconds of video) per session × working days × unit price. Give low and high. Mark use cases with no volume as "not costed" rather than guessing.
