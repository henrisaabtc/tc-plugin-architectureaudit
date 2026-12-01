// Builds the audit deliverable from a project folder.
//   node build.mjs <project-dir> [--only <diagram-id,...>] [--quiet]
// The project folder holds:
//   audit.mjs or audit.json   the document: header, parts, sections, blocks, and `target` (scenario parameters)
//   diagrams/*.mjs|*.json     optional: as-is diagrams and overrides (same id as a template diagram replaces it)
//   icons/*.svg               optional: client-specific icons, used before the bundled ones
// It writes to <project-dir>/out/:
//   <file>.html     the standalone deliverable (doc.file, default "architecture-audit.html")
//   page.html       the same page as a fragment, ready to publish as an artifact
//   diagrams.html   every diagram on one page with its id, for visual QA
//   qa.txt          every finding of the checks below
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { render, sprite, missing, addIconDir, used } from './lib.mjs';
import { layoutBoard, isBoard } from './layout.mjs';
import { check } from './check.mjs';
import { page, standalone, STYLE } from './page.mjs';
import { scenarioDiagrams, withDefaults } from './scenarios.mjs';

const args = process.argv.slice(2);
const dir = path.resolve(args.find(a => !a.startsWith('--')) || '.');
const only = (() => { const i = args.indexOf('--only'); return i >= 0 ? args[i + 1].split(',') : null; })();
const quiet = args.includes('--quiet');

async function load(file) {
  if (file.endsWith('.json')) return JSON.parse(fs.readFileSync(file, 'utf8'));
  const m = await import(pathToFileURL(file).href + '?t=' + Date.now());
  return m.default;
}

const docFile = ['audit.mjs', 'audit.json'].map(f => path.join(dir, f)).find(f => fs.existsSync(f));
if (!docFile) { console.error('No audit.mjs or audit.json in ' + dir); process.exit(1); }
const DOC = await load(docFile);
addIconDir(path.join(dir, 'icons'));

// 1. diagrams: templates first, then the project's own (which win on the same id)
const specs = new Map();
if (DOC.target && DOC.templates !== false) {
  const T = withDefaults(DOC.target);
  for (const s of scenarioDiagrams(T)) specs.set(s.id, s);
}
const own = [...(DOC.diagrams || [])];
const ddir = path.join(dir, 'diagrams');
if (fs.existsSync(ddir)) for (const f of fs.readdirSync(ddir).sort()) if (/\.(mjs|json)$/.test(f)) { const d = await load(path.join(ddir, f)); own.push(...(Array.isArray(d) ? d : [d])); }
for (const s of own) specs.set(s.id, s);

const svgs = {}, findings = [];
for (const [id, s] of specs) {
  if (only && !only.includes(id)) continue;
  let raw;
  try { raw = isBoard(s) ? layoutBoard(s) : s; } catch (e) { findings.push(`[${id}] LAYOUT ERROR: ${e.message}`); continue; }
  try {
    const r = render(raw);
    svgs[id] = r.svg;
    for (const f of check(r.geo)) findings.push(`[${id}] ${f}`);
  } catch (e) { findings.push(`[${id}] RENDER ERROR: ${e.message}`); }
}
const sp = sprite();
const out = path.join(dir, 'out');
fs.mkdirSync(out, { recursive: true });

// 2. diagrams-only page, for visual QA
const dpage = `<!doctype html><html><head><meta charset="utf-8"><title>Diagrams</title><style>${STYLE} body{padding:16px} h2{font:600 15px var(--f-text);margin:28px 0 8px}</style></head><body>${sp}${Object.entries(svgs).map(([id, s]) => `<h2 id="${id}">${id}</h2><figure><div class="fig-scroll">${s}</div></figure>`).join('')}</body></html>`;
fs.writeFileSync(path.join(out, 'diagrams.html'), dpage);

// 3. the document
if (!only) {
  const placed = new Set();
  for (const p of DOC.parts || []) for (const u of p.subs || []) for (const b of u.blocks || []) if (b.t === 'fig') {
    placed.add(b.id);
    if (!svgs[b.id]) findings.push(`[doc] section "${p.short} / ${u.title}" shows diagram "${b.id}", which does not exist`);
  }
  for (const id of Object.keys(svgs)) if (!placed.has(id)) findings.push(`[doc] diagram "${id}" is not placed in any section`);
  for (const p of DOC.parts || []) {
    if (/^s[123]$/.test(p.id) && (p.subs || []).length !== 8) findings.push(`[doc] scenario ${p.id} has ${(p.subs || []).length} sections; the standard is 8`);
    if (!p.subs?.length) findings.push(`[doc] part ${p.id} has no section`);
  }
  const text = JSON.stringify(DOC);
  for (const w of ['TODO', 'TBD', 'lorem', 'XXX']) if (text.includes(w)) findings.push(`[doc] the text still contains "${w}"`);
  {
    try {
      const safe = Object.fromEntries([...placed].map(id => [id, svgs[id] || `<p style="padding:20px;color:#a4262c">Missing diagram ${id}</p>`]));
      const html = page(DOC, { ...svgs, ...safe }, sp);
      fs.writeFileSync(path.join(out, 'page.html'), html);
      const file = DOC.file || 'architecture-audit.html';
      fs.writeFileSync(path.join(out, file), standalone(html, DOC.lang));
      if (!quiet) console.log('document: ' + path.join(out, file) + ' (' + Math.round(Buffer.byteLength(html) / 1024) + ' KB)');
    } catch (e) { findings.push(`[doc] PAGE ERROR: ${e.message}`); }
  }
}
if (missing.size) findings.push(`[icons] unknown icon keys (drawn as a box): ${[...missing].join(', ')}`);
fs.writeFileSync(path.join(out, 'qa.txt'), findings.join('\n') + '\n');
console.log(`diagrams: ${Object.keys(svgs).length} | icons used: ${used.size} | findings: ${findings.length}`);
console.log('diagram sheet: ' + path.join(out, 'diagrams.html'));
if (findings.length && !quiet) console.log(findings.slice(0, 60).join('\n') + (findings.length > 60 ? `\n... ${findings.length - 60} more in out/qa.txt` : ''));
