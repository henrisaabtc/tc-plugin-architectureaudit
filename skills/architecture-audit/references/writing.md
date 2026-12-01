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
| 0 · As-is | `s0` | `b0` | 1 Overview · 2 Compute and network · 3 Inference · 4 CI/CD · 5 Data · 6 Software and identity · 7 Weak points, by risk · 8 What the teams asked for (use cases and priorities; omit if none) |
| 1 · Full on-prem | `s1` | `b1` | the 8 scenario sections |
| 2 · Hybrid | `s2` | `b2` | the 8 scenario sections |
| 3 · Full cloud | `s3` | `b3` | the 8 scenario sections |
| 4 · Synthesis | `synthesis` | `bs` | Comparison · What does not change · Use cases by scenario (if use cases) · Decisions and points to confirm · Recommendation |

The 8 scenario sections, same order and same titles in all three scenarios (a scenario may specialise a title, e.g. "Landing zone and Container Apps" for section 2 of scenario 3):
1. **The scenario on one page** — fig `<s>-arch`, then 4 to 6 bullets (shared bullets like "Two families of data" written identically in every scenario), then a `small` line listing the outside services that remain.
2. **Compute and network** — fig `<s>-compute`, `cards` (clusters or landing zone, VMs, network, storage and backup, recovery and growth), and for on-prem a `table cls:'vm'` (VM, count, size, role, total row).
3. **Inference** — fig `<s>-inference`, bullets, then a `table cls:'vm'` **Need / Place / Why** that maps the client's use cases to the places (this is where the use cases land), then a `small` with checked vendor facts.
4. **CI/CD** — fig `<s>-cicd`, bullets (monorepo, dev pipeline, conformity review, vulnerability check, slot machine, prod pipeline, names/versions/secrets), `small` with checked facts.
5. **Data** — fig `<s>-data`, `two` columns Family 1 / Family 2, `small`.
6. **Software and identity** — fig `<s>-software`, bullets (three choices, why so few, sign-in at the gateway, back end authenticated, the template brings it all, existing apps).
7. **Cost: build and run** — `table cls:'cost'` (Cost line / Build, one-off / Run, per year / What it covers, total row), then `small` with the basis. See `cost-model.md`.
8. **Advantages and drawbacks** — `two` with `cls:'pro'` and `cls:'con'`, 4 to 6 items each, honest drawbacks.

Scenario header: `kicker` "Scenario n", `title`, `thesis` (3 to 4 sentences: where apps run, where models run, how code is delivered).

## As-is part

- Section 1 has the overview diagram, a caption (`fig(id, cap)`), one line "Blue numbers follow a request through the diagram.", and a `steps` list whose numbers match the blue `step` marks on the diagram.
- Weak points: a `steps` list with `warn: true` (letters A, B, C…) whose letters match the red `mark`s on the diagrams, ordered by risk. Each item: bold name, one sentence of consequence.
- Every as-is claim traceable to a source (workshop, screen, document). Unconfirmed items are drawn dashed (`{ dash: true }`) and written "to confirm".
- Use cases (if given): `table cls:'vm'` with Use case / Team / What it needs from the platform.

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
- No vendor claim from memory when it may have changed: check current documentation or prices (web search) and date the check (`small` lines and `foot`).
- Same vocabulary and same order in every scenario; shared paragraphs are written once and reused (constants in `audit.mjs`).
- Costs are ranges with a stated basis; the synthesis totals equal the scenario totals.
- Diagrams: no overlap (build reports 0 findings), one colour per hosting location, same layout in every scenario.
- No TODO, TBD or placeholder left (the build flags them).
