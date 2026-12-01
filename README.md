# tc-plugin-architectureAudit

Runs an architecture audit the way the reference AI platform audit was done, and renders the deliverable in the same style.

## What it does
1. **Interviews you layer by layer** on the client's existing architecture: users, compute and hosting, network, identity, inference and models, software, data, CI/CD. It reads any documents you give first (transcripts, inventories, screenshots) and only asks for the gaps. Optionally it takes the list of AI use cases the client has identified.
2. **Plays back** the fact base, the contradictions and the weak points ranked by risk, and lets you correct them.
3. **Designs three target scenarios on the reference stack**: 1 full on-prem (Kubernetes on client VMs, NVIDIA NIM on a GPU VM), 2 hybrid (same, with tokens from Microsoft Foundry, OpenRouter, OpenAI), 3 full cloud (Azure landing zone, Container Apps, Foundry). The common ground is identical in all three: Entra sign-in, one stack, one project per app, two pipelines, conformity agent, slot machine, AI gateway, two families of data, provable backup.
4. **Draws and writes one HTML document**: as-is (10 sections, numbered flow and lettered weak points, other teams, points to confirm), each scenario in 8 sections (overview, Kubernetes and VMs or landing zone, inference, CI/CD, data, software stack, cost, pros and cons) and a synthesis (comparison, common ground, use cases by scenario, decisions, recommendation). Light and dark themes, readable on a phone, diagrams as inline SVG with the official Azure icons. French or English text; diagrams in English.

## Use
- `/tc-plugin-architectureAudit:architecture-audit`, or just ask: "audit the architecture of ACME", "fais-moi l'architecture cible en trois scénarios", "redo the reference audit for this client".
- To send questions to the client first: ask for the intake questionnaire (`skills/architecture-audit/templates/intake-questionnaire.md`).

## Inside
- `skills/architecture-audit/SKILL.md` — the workflow.
- `references/` — interview guide, reference target stack and good practices, writing rules, diagram format, cost model.
- `scripts/` — `init.mjs` (new project), `build.mjs` (render and check), `serve.mjs` (preview), `icons.mjs` (find an icon); `lib.mjs` (renderer from the original generator), `layout.mjs` (auto-layout of nested panels), `scenarios.mjs` (the 18 parameterised scenario diagrams), `check.mjs` (overlap checker), `page.mjs` (page style).
- `examples/contoso/` — a fictional client, Contoso, built from the reference audit as a worked example: `node scripts/build.mjs examples/contoso`.
- `assets/icons/` — Azure architecture icons and product logos.

Requires Node.js 18 or later.
