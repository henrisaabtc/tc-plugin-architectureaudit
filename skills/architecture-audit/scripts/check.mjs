// Geometric QA of a rendered diagram: finds what a reviewer would circle in red.
// Works on the geometry recorded by lib.render(). Widths are estimates (system sans), so a
// finding is a strong hint, not a proof: look at the diagram before and after a fix.
const hit = (a, b, m = 0) => a.x0 < b.x1 - m && b.x0 < a.x1 - m && a.y0 < b.y1 - m && b.y0 < a.y1 - m;
function segHitsBox(p, q, b) {
  // axis-aligned segments only (the renderer draws orthogonal lines)
  const x0 = Math.min(p[0], q[0]), x1 = Math.max(p[0], q[0]), y0 = Math.min(p[1], q[1]), y1 = Math.max(p[1], q[1]);
  if (x0 === x1) return x0 > b.x0 && x0 < b.x1 && y1 > b.y0 && y0 < b.y1;
  if (y0 === y1) return y0 > b.y0 && y0 < b.y1 && x1 > b.x0 && x0 < b.x1;
  return false;
}
const crossesBorder = (t, g) => hit(t, g) && !(t.x0 >= g.x0 && t.x1 <= g.x1 && t.y0 >= g.y0 && t.y1 <= g.y1);
const short = s => (s.length > 28 ? s.slice(0, 27) + '…' : s);

export function check(geo) {
  const issues = [];
  const T = geo.texts, I = geo.icons;
  // 1. text on text
  for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) {
    const a = T[i], b = T[j];
    if (a.owner === b.owner && a.kind !== 'text') continue;
    if (hit(a, b, 1.5)) issues.push(`text overlap: "${short(a.str)}" / "${short(b.str)}"`);
  }
  // 2. text on icon
  for (const t of T) for (const ic of I) if (t.owner !== ic.id && hit(t, ic, 2)) issues.push(`text on icon ${ic.id}: "${short(t.str)}"`);
  // 3. icon on icon
  for (let i = 0; i < I.length; i++) for (let j = i + 1; j < I.length; j++) if (hit(I[i], I[j], 1)) issues.push(`icons overlap: ${I[i].id} / ${I[j].id}`);
  // 4. lines through icons and node labels
  for (const p of geo.paths) {
    for (let k = 1; k < p.pts.length; k++) {
      const a = p.pts[k - 1], b = p.pts[k];
      for (const ic of I) if (ic.id !== p.from && ic.id !== p.to && segHitsBox(a, b, { x0: ic.x0 + 3, y0: ic.y0 + 3, x1: ic.x1 - 3, y1: ic.y1 - 3 })) issues.push(`line ${p.from || 'point'}→${p.to || 'point'} crosses icon ${ic.id}`);
      for (const t of T) if ((t.kind === 'node' && t.owner !== p.from && t.owner !== p.to) || t.kind === 'text' || t.kind === 'group') {
        if (segHitsBox(a, b, { x0: t.x0 + 1, y0: t.y0 + 2, x1: t.x1 - 1, y1: t.y1 - 1 })) issues.push(`line ${p.from || 'point'}→${p.to || 'point'} crosses text "${short(t.str)}"`);
      }
    }
  }
  // 5. text across a panel border, or off the canvas
  for (const t of T) {
    if (t.kind === 'edge' || t.kind === 'pill') continue;
    if (t.x0 < 0 || t.x1 > geo.w || t.y1 > geo.h) issues.push(`text off the canvas: "${short(t.str)}"`);
    for (const g of geo.groups) if (g.kind !== 'plain' && crossesBorder(t, { x0: g.x0 + 1, y0: g.y0 + 1, x1: g.x1 - 1, y1: g.y1 - 1 })) issues.push(`text crosses the border of "${short(g.id)}": "${short(t.str)}"`);
  }
  return [...new Set(issues)];
}
