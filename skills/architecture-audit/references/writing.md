# Writing the deliverable

## Readers and voice

Two readers: IT leadership, who must choose a scenario, and the platform builders, who must build it. Be opinionated: say what you would choose and why, and push back on weak client ideas (in your reply, and in the drawbacks and decisions sections).

Plain language, as in the reference document:
- One idea per sentence. Short sentences. Active voice.
- No unexplained acronym on first use in a part (write "web application firewall (WAF)" once, then WAF).
- Numbers with units: "16 vCPU, 128 GB", "about 200 GB", "&euro;35k to &euro;75k".
- Ranges, never single figures, for anything estimated.
- Name the client's own systems and apps (ShopAssist, SAP, the PIM), not generic placeholders.
- Bold lead-in for each list item: `<b>One GPU for production.</b> One server card...`.
- French deliverable: write natural French, keep technical terms in common use in English (cluster, pipeline, landing zone, gateway, container app), and keep the diagrams in English. `page.mjs` adds the French non-breaking spaces itself; write « » for quotes.

## Document structure (fixed)

| Part | id | badge | Sections |
|---|---|---|---|
| 0 · As-is | `s0` | `b0` | 1 Overview · 2 Compute and network · 3 Inference · 4 CI/CD and deployment · 5 Data · 6 Software and identity · 7 The other teams · 8 Weak points, by risk · 9 What the teams asked for · 10 Points to confirm |
| 1 · Full on-prem | `s1` | `b1` | the 8 scenario sections |
| 2 · Hybrid | `s2` | `b2` | the 8 scenario sections |
| 3 · Full cloud | `s3` | `b3` | the 8 scenario sections |
| 4 · Synthesis | `synthesis` | `bs` | Comparison · What does not change · Use cases by scenario (if use cases) · Decisions and points to confirm · Recommendation |

The 8 scenario sections, same order in all three scenarios. Titles say what the section decides, as in the reference document (`init.mjs` writes them):

| # | Title | Content and density (reference: about 4,000 words per scenario, all sections together) |
|---|---|---|
| 1 | **The scenario on one page** | fig `<s>-arch`; 5 bullets (shared bullets such as "Two entries, one identity", "One project per app, two pipelines", "Two families of data" written once as constants and reused word for word); a `small` listing the outside services that remain. |
| 2 | **Kubernetes and virtual machines** (s1, s2) · **Landing zone and Container Apps** (s3) | fig `<s>-compute`; `cards` (5: clusters or landing zone, virtual machines or subscriptions, network, storage and backup, recovery and growth); on-prem a `table cls:'vm'` (VM, count, starting size, role, total row); a `small` with the checked vendor facts (e.g. hypervisor support for the GPU). |
| 3 | **Inference: NVIDIA on-prem, OpenRouter and OpenAI outside** (s1) · **Inference: Microsoft Foundry, OpenRouter and OpenAI** (s2, s3) | fig `<s>-inference`; 6 to 7 bullets (the first place, its models, the rest of the stack, the development box, the outside providers, the gateway rule); a `table cls:'vm'` **Need / Place / Why**, one row per use case or need (this is where the use cases land); a `small` with dated vendor facts and their limits. |
| 4 | **CI/CD: one GitLab project per app, two pipelines** | fig `<s>-cicd`; 7 bullets (one project one monorepo, dev pipeline, conformity review, vulnerability check, slot machine, prod pipeline, names versions secrets); a `small` with checked facts (licence tier needed, pull deployment, pinned scanners). |
| 5 | **Data: <client> master data and app data** | fig `<s>-data`; `two` columns Family 1 / Family 2, 5 bullets each, including what changes from today; a `small` naming the operators or managed services. |
| 6 | **Software stack** | fig `<s>-software`; 7 bullets (three accepted choices, why so few, sign-in at the gateway, back end authenticated, **one way out: the AI gateway for models, the API gateway for systems, data and other apps, never a direct call**, the template brings it all, existing apps). |
| 7 | **Cost: build and run** | `table cls:'cost'` (Cost line / Build, one-off / Run, per year / What it covers; 8 to 10 lines and a total row); `small` with the basis. See `cost-model.md`. |
| 8 | **Advantages and drawbacks** | `two` with `cls:'pro'` and `cls:'con'`, 5 to 6 items each; drawbacks are honest and specific. |

Scenario header: `kicker` "Scenario n", `title`, `thesis` (3 to 4 sentences: where apps run, where models run, how code is delivered). When scenario 2 reuses scenario 1, say so ("Identical to scenario 1.") and build the shared sections with the same functions, as `examples/contoso/texts-s12.mjs` does.

## As-is part (reference: about 1,400 words)

1. **Overview**: the overview diagram with a caption (`fig(id, cap)`), one line "Blue numbers follow a request through the diagram.", and a `steps` list whose numbers match the blue `step` marks.
2. **Compute and network**: the compute diagram, then a list of machines, network entries and sites, with figures (cores, memory, disk use, uptime, end of life).
3. **Inference**: every place a model runs or is called, as a table (where, what, used by), and what that costs or risks.
4. **CI/CD and deployment**: the CI/CD diagram and a `steps` list matching its blue numbers.
5. **Data** and 6. **Software and identity**: lists, with the figures the client gave.
7. **The other teams**: one bullet per team or platform outside the audited scope (BI, e-commerce, other products): what it runs, its tools, how it touches the platform. Draw them in a grey band at the bottom of the overview diagram.
8. **Weak points, by risk**: a `steps` list with `warn: true` (letters A, B, C…) whose letters match the red `mark`s on the diagrams. A is the highest risk. Each item: one sentence of fact and consequence.
9. **What the teams asked for**: the priorities in the client's order, then the use cases as a `table cls:'vm'` (Use case / Team / What it needs from the platform).
10. **Points to confirm**: `cards`, one per open question: what is unknown, and who can answer it.

Every as-is claim is traceable to a source (workshop, screen, document). Unconfirmed items are drawn dashed (`{ dash: true }`) and written "to confirm".

## Synthesis part

- **Comparison** `table cls:'cmp'`: rows Where apps run · Where models run · Confidential data · App databases · If the internet stops · Disaster recovery · Charge-back per department · Hardware to buy · Platform team · Build (total row) · Run (total row). Figures copied from the scenario cost totals, never new ones.
- **What does not change**: the common ground, as bullets.
- **Use cases by scenario** (if use cases): `table cls:'cmp'` with one row per use case and, per scenario, where it runs and any blocker.
- **Decisions and points to confirm**: `cards`, one per decision, naming the scenario it affects.
- **Recommendation**: `story` with 2 to 4 paragraphs: what to start now regardless of the choice, which scenario under which condition, what to decide next.

## Header and footer

`title` (2 to 4 words, browser tab), `eyebrow` (Client · Platform · Architecture audit), `h1`, `lede`, `read` (how to read the document), `legend` (default below), `foot` (icon credits and the date vendor facts were checked).

Default legend:
```js
legend: [['on', '<Client> hardware'], ['k8', 'Kubernetes cluster or Container Apps environment'], ['az', 'Microsoft cloud'], ['sn', '<master-data platform>'], ['ex', 'Outside service, or to confirm'], ['stp', 'Step of a flow', '1'], ['stp w', 'Weak point', 'A']]
```

## Block types (in `subs[i].blocks`)

| t | fields | renders |
|---|---|---|
| `p` | `html` | intro paragraph |
| `fig` | `id`, `cap?` | diagram on a white sheet, optional caption |
| `list` | `items[]` | bullet list |
| `steps` | `items[]`, `warn?` | numbered blue list, or lettered red list with `warn: true` |
| `cards` | `items[[title, text]]` | card grid |
| `table` | `head[]`, `rows[]` (array or `{ total: true, cells }`), `cls?` (`cost`, `vm`, `cmp`) | table |
| `small` | `html` | footnote in grey |
| `story` | `paras[]` | framed prose |
| `two` | `cols[{ h, items, cls? }]` | two columns (`pro`, `con`) |
| `read` | `paras[]` | blue-ruled reading note |

## Quality bar (check before delivering)

- Every as-is claim has a source; every uncertain item says "to confirm".
- **No direct call.** No diagram and no sentence shows an app calling a system of record, another app's API, a database that is not its own, or the master-data platform directly: every such path goes through the governed API gateway (people reading the master data with their own rights are not apps). In the as-is, every direct call found is a weak point.
- No vendor claim from memory when it may have changed: check current documentation or prices (web search) and date the check (`small` lines and `foot`).
- Same vocabulary and same order in every scenario; shared paragraphs are written once and reused (constants in `audit.mjs`).
- Costs are ranges with a stated basis; the synthesis totals equal the scenario totals.
- Diagrams: no overlap (build reports 0 findings), one colour per hosting location, same layout in every scenario.
- No TODO, TBD or placeholder left (the build flags them).
