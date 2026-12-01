// Page assembly in the reference deliverable style: IBM Plex, a sticky part bar, one section per part,
// numbered sub-sections, diagrams on white sheets, light and dark themes, readable on a phone.
// The CSS is the reference stylesheet plus the additions of the final French deliverable.
export const STYLE = `
:root{
  --bg:#F3F5F8; --surface:#FFFFFF; --sunk:#EDF0F4;
  --ink:#131A24; --ink-2:#465162; --muted:#6A7585;
  --line:#DCE1E8; --line-strong:#B4BDCA;
  --onprem:#8A5A00; --azure:#0B5CAD; --azure-soft:#E3EEFB;
  --lab:#14693F; --lab-soft:#E2F3E9;
  --warn:#A4262C; --warn-soft:#FBE9EA;
  --sheet:#FFFFFF;
  --f-text:"IBM Plex Sans",system-ui,-apple-system,"Segoe UI",sans-serif;
  --f-head:"IBM Plex Sans Condensed","IBM Plex Sans",system-ui,sans-serif;
  --f-mono:"IBM Plex Mono",ui-monospace,Consolas,monospace;
}
@media (prefers-color-scheme: dark){
  :root:not([data-theme="light"]){
    --bg:#0E131A; --surface:#161D27; --sunk:#1C2531;
    --ink:#E8ECF1; --ink-2:#B5BFCC; --muted:#8B96A6;
    --line:#293341; --line-strong:#445062;
    --onprem:#E2B455; --azure:#74B4F7; --azure-soft:#122A45;
    --lab:#6FCF97; --lab-soft:#12301F;
    --warn:#F1888D; --warn-soft:#3A1719;
    --sheet:#FFFFFF;
    color-scheme:dark;
  }
}
:root[data-theme="dark"]{
  --bg:#0E131A; --surface:#161D27; --sunk:#1C2531;
  --ink:#E8ECF1; --ink-2:#B5BFCC; --muted:#8B96A6;
  --line:#293341; --line-strong:#445062;
  --onprem:#E2B455; --azure:#74B4F7; --azure-soft:#122A45;
  --lab:#6FCF97; --lab-soft:#12301F;
  --warn:#F1888D; --warn-soft:#3A1719;
  --sheet:#FFFFFF;
  color-scheme:dark;
}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--ink);font-family:var(--f-text);font-size:15px;line-height:1.55;
  padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px));padding-block:0 72px}
body::before{content:"";position:fixed;inset:0 0 auto;height:env(safe-area-inset-top,0px);z-index:10;background:var(--bg)}
.wrap{max-width:1320px;margin-inline:auto}
a{color:var(--azure)}
a:focus-visible{outline:2px solid var(--azure);outline-offset:2px;border-radius:3px}
h1,h2,h3,h4{font-family:var(--f-head);font-weight:600;line-height:1.15;text-wrap:balance;margin:0}
h1{font-size:38px;letter-spacing:-.01em}
h2{font-size:30px}
h3{font-size:21px}
h4{font-size:12.5px;letter-spacing:.09em;text-transform:uppercase;color:var(--ink-2);font-family:var(--f-text)}
p{margin:0}
.eyebrow{font-size:12.5px;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);font-weight:500}
header.top{padding-block:44px 22px;display:flex;flex-direction:column;gap:14px}
.lede{font-size:17px;color:var(--ink-2);max-width:74ch}
.legend{display:flex;flex-wrap:wrap;gap:8px 18px;font-size:13px;color:var(--ink-2);align-items:center}
.lg{display:inline-flex;align-items:center;gap:7px}
.sw{width:22px;height:14px;border-radius:4px;border:1.5px solid;display:inline-block}
.sw.az{background:#f3f8fe;border-color:#0f6cbd}
.sw.on{background:#fbf7ee;border-color:#9a6b12}
.sw.ex{background:#f5f6f8;border-color:#8a94a3;border-style:dashed}
.sw.lb{background:#eef7f1;border-color:#1d7a4c}
.sw.k8{background:#ffffff;border-color:#326ce5}
.sw.sn{background:#f0f9fd;border-color:#29a4d6}
nav.jump{position:sticky;top:env(safe-area-inset-top,0px);z-index:9;background:var(--bg);border-block:1px solid var(--line);
  display:flex;gap:4px;overflow-x:auto;white-space:nowrap;padding-block:8px}
nav.jump a{font-size:14px;font-weight:500;color:var(--ink-2);text-decoration:none;padding:5px 12px;border-radius:6px}
nav.jump a:hover{background:var(--sunk);color:var(--ink)}
section{padding-block:48px 0;display:flex;flex-direction:column;gap:30px;scroll-margin-top:56px}
.opt-head{display:flex;gap:16px;align-items:flex-start}
.badge{flex:none;min-width:48px;height:48px;padding-inline:8px;border-radius:9px;display:grid;place-items:center;font-family:var(--f-head);font-weight:600;font-size:25px;color:var(--bg)}
.badge.b0{background:var(--ink-2)}
.badge.b1{background:var(--onprem)}
.badge.b2{background:linear-gradient(135deg,var(--onprem) 50%,var(--azure) 50%)}
.badge.b3{background:var(--azure)}
.badge.bs{background:var(--lab)}
.opt-head>div{display:flex;flex-direction:column;gap:6px;min-width:0}
.thesis{font-size:16.5px;color:var(--ink-2);max-width:78ch}
.toc{display:flex;flex-wrap:wrap;gap:6px}
.toc a{font-size:13px;color:var(--ink-2);text-decoration:none;border:1px solid var(--line-strong);border-radius:999px;padding:3px 11px;background:var(--surface)}
.toc a:hover{color:var(--ink);border-color:var(--ink-2)}
.sub{display:flex;flex-direction:column;gap:14px;padding-top:26px;border-top:1px solid var(--line);scroll-margin-top:56px;min-width:0}
.sub>h3{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}
.sec-n{font-family:var(--f-mono);font-size:13px;color:var(--muted);font-weight:500}
.sub>p.intro{color:var(--ink-2);max-width:82ch}
figure{margin:0;border:1px solid var(--line-strong);border-radius:10px;background:var(--sheet);overflow:hidden}
.fig-scroll{overflow-x:auto;padding:10px;background:var(--sheet)}
figcaption{padding:10px 16px 13px;font-size:13.5px;color:var(--ink-2);border-top:1px solid var(--line);background:var(--surface)}
ul.flow{margin:0;padding-left:0;list-style:none;font-size:14.5px;color:var(--ink-2);display:flex;flex-direction:column;gap:7px;max-width:96ch}
ul.flow li{position:relative;padding-left:16px}
ul.flow li::before{content:"";position:absolute;left:2px;top:9px;width:5px;height:5px;border-radius:50%;background:var(--muted)}
.flow b,td b,.card b,.story b{color:var(--ink);font-weight:600}
ol.steps{margin:0;padding-left:0;list-style:none;font-size:14.5px;color:var(--ink-2);display:flex;flex-direction:column;gap:7px;max-width:96ch;counter-reset:s}
ol.steps li{position:relative;padding-left:30px;counter-increment:s}
ol.steps li::before{content:counter(s);position:absolute;left:0;top:2px;width:19px;height:19px;border-radius:50%;background:#0f6cbd;color:#fff;font-size:10.5px;font-weight:700;display:grid;place-items:center;font-family:var(--f-text)}
ol.steps.warn li::before{content:counter(s,upper-alpha);background:#c4314b}
ol.steps b{color:var(--ink);font-weight:600}
.stp{display:inline-grid;place-items:center;width:18px;height:18px;border-radius:50%;background:#0f6cbd;color:#fff;font-size:10px;font-weight:700}
.stp.w{background:#c4314b}
.tbl{overflow-x:auto;border:1px solid var(--line);border-radius:8px;background:var(--surface)}
table{border-collapse:collapse;width:100%;font-size:14px;min-width:640px}
th,td{text-align:left;vertical-align:top;padding:9px 12px;border-bottom:1px solid var(--line);color:var(--ink-2)}
th{font-family:var(--f-text);font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--ink-2);font-weight:600;background:var(--sunk);white-space:nowrap}
tr:last-child td{border-bottom:0}
td:first-child{color:var(--ink);font-weight:600}
table.cost td:nth-child(2),table.cost td:nth-child(3){white-space:nowrap;color:var(--ink)}
table.cost tr.total td,table.vm tr.total td,table.cmp tr.total td{background:var(--sunk);color:var(--ink);font-weight:600}
table.vm td:nth-child(2){white-space:nowrap;color:var(--ink)}
table.cmp{min-width:760px}
table.cmp td:first-child{white-space:nowrap}
.small{font-size:13px;color:var(--muted);max-width:110ch}
code{font-family:var(--f-mono);font-size:.9em;background:var(--sunk);border:1px solid var(--line);padding:0 5px;border-radius:4px;color:var(--ink);white-space:nowrap}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px}
.card{border:1px solid var(--line);border-top:3px solid var(--line-strong);border-radius:8px;background:var(--surface);padding:13px 15px;display:flex;flex-direction:column;gap:5px;font-size:14px;color:var(--ink-2);min-width:0}
.card b{font-size:14.5px}
.story{border:1px solid var(--line);border-radius:10px;background:var(--surface);padding:22px 26px;display:flex;flex-direction:column;gap:12px}
.story p{max-width:78ch;font-size:16px;color:var(--ink-2)}
.read{border:1px solid var(--line);border-left:3px solid var(--azure);border-radius:8px;background:var(--surface);padding:14px 18px;font-size:14.5px;color:var(--ink-2);max-width:96ch;display:flex;flex-direction:column;gap:6px}
.read b{color:var(--ink)}
.two{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:14px;align-items:start}
.pc{border:1px solid var(--line);border-radius:10px;background:var(--surface);padding:18px 20px;display:flex;flex-direction:column;gap:12px;min-width:0}
.pc.pro{border-top:3px solid var(--lab)} .pc.con{border-top:3px solid var(--warn)}
.pc.pro ul.flow li::before{background:var(--lab)} .pc.con ul.flow li::before{background:var(--warn)}
.foot{padding-block:40px 0;font-size:12.5px;color:var(--muted);max-width:96ch}
hr{border:0;border-top:1px solid var(--line);margin:48px 0 0}
@media (max-width:560px){h1{font-size:30px} h2{font-size:24px} h3{font-size:19px} .badge{min-width:40px;height:40px;font-size:21px} .story{padding:18px 16px}}

svg.dg{display:block;width:100%;min-width:1040px;height:auto;font-family:"Segoe UI",system-ui,-apple-system,"Helvetica Neue",Arial,sans-serif}
.dg .grp{stroke-width:1.2}
.dg .g-azure{fill:#f3f8fe;stroke:#0f6cbd}
.dg .g-sub{fill:#f7fbff;stroke:#5b9bd5}
.dg .g-vnet{fill:#ffffff;stroke:#0f6cbd;stroke-dasharray:6 4}
.dg .g-subnet{fill:#f6f9fd;stroke:#7fa6cc;stroke-dasharray:3 3}
.dg .g-k8s{fill:#ffffff;stroke:#326ce5}
.dg .g-onprem{fill:#fbf7ee;stroke:#9a6b12}
.dg .g-zone{fill:#fffdf7;stroke:#b8944a;stroke-dasharray:5 4}
.dg .g-host{fill:#ffffff;stroke:#9a6b12}
.dg .g-hostline{fill:none;stroke:#9a6b12;stroke-width:1.4}
.dg .g-k8sdev{fill:#ffffff;stroke:#326ce5;stroke-dasharray:7 4}
.dg .g-band{fill:#eef4fd;stroke:#326ce5}
.dg .g-banddev{fill:#f4f8fe;stroke:#326ce5;stroke-dasharray:7 4}
.dg .g-bandvm{fill:#fdf9f0;stroke:#b8944a;stroke-dasharray:5 4}
.dg .g-ext{fill:#f5f6f8;stroke:#8a94a3;stroke-dasharray:5 4}
.dg .g-lane{fill:#f4f6f9;stroke:#d5dbe3}
.dg .g-box{fill:#ffffff;stroke:#b4bdca}
.dg .g-lab{fill:#eef7f1;stroke:#1d7a4c}
.dg .g-snow{fill:#f0f9fd;stroke:#29a4d6}
.dg .g-xonly{fill:#fff8f2;stroke:#c2632a;stroke-dasharray:5 4}
.dg .g-risk{fill:#fdf1f2;stroke:#c4314b;stroke-dasharray:5 4}
.dg .gl{font-size:11.5px;font-weight:600;fill:#1b2430}
.dg .gl-azure,.dg .gl-vnet,.dg .gl-subnet,.dg .gl-sub,.dg .gl-k8s,.dg .gl-k8sdev,.dg .gl-band,.dg .gl-banddev{fill:#0b5cad}
.dg .gl-onprem,.dg .gl-zone,.dg .gl-host,.dg .gl-hostline,.dg .gl-bandvm{fill:#7a5200}
.dg .gl-lab{fill:#14603a}
.dg .gl-snow{fill:#0b6f95}
.dg .gl-xonly{fill:#8f3f0f}
.dg .gl-risk{fill:#a4262c}
.dg .gs{font-weight:400;fill:#5b6673;font-size:10.5px}
.dg .nl{font-size:11.5px;font-weight:600;fill:#1b2430}
.dg .ns{font-size:10.5px;fill:#5b6673}
.dg .ln{fill:none;stroke:#4a5563;stroke-width:1.3}
.dg .dash{stroke-dasharray:5 4}
.dg .ah{fill:#4a5563}
.dg .el{font-size:10.5px;fill:#33404d;paint-order:stroke;stroke:#ffffff;stroke-width:3.5px;stroke-linejoin:round}
.dg .sb{fill:#0f6cbd;stroke:#ffffff;stroke-width:1.5}
.dg .st{font-size:10px;font-weight:700;fill:#ffffff}
.dg .sbw{fill:#c4314b;stroke:#ffffff;stroke-width:1.5}
.dg .nb{fill:none;stroke:#8a94a3;stroke-dasharray:4 3}
.dg .tx{font-size:11px;fill:#33404d}
.dg .txb{font-size:11.5px;font-weight:600;fill:#1b2430}
.dg .txs{font-size:10.5px;fill:#5b6673}
.dg .bd{fill:#1b2430}
.dg .bt{font-size:9.5px;font-weight:700;fill:#ffffff}
.dg .pl{fill:#eef1f5;stroke:#b4bdca}
.dg .plt{font-size:9.5px;font-weight:700;fill:#33404d}
.dg .pl-x{fill:#fdeee3;stroke:#c2632a} .dg .plt-x{fill:#8f3f0f}
.dg .pl-i{fill:#e3eefb;stroke:#0f6cbd} .dg .plt-i{fill:#0b4f96}
.dg .pl-g{fill:#e2f3e9;stroke:#1d7a4c} .dg .plt-g{fill:#14603a}
.dg .mono{font-size:10.5px;fill:#1b2430;font-family:"Cascadia Mono",Consolas,"IBM Plex Mono",ui-monospace,monospace}
.dg .monos{font-size:10.5px;fill:#5b6673;font-family:"Cascadia Mono",Consolas,"IBM Plex Mono",ui-monospace,monospace}
.dg .txw{font-size:11px;fill:#8f3f0f}
`;

// French typography: non-breaking space before : ; ? ! and inside « ». Text only, never inside tags.
export function typo(html) {
  return String(html).split(/(<[^>]*>)/).map(part => part.startsWith('<') ? part
    : part.replace(/ ([:;?!])/g, '&nbsp;$1').replace(/« /g, '«&nbsp;').replace(/ »/g, '&nbsp;»')).join('');
}

const UI = {
  en: { parts: 'Parts of the document', sections: 'Sections of' },
  fr: { parts: 'Parties du document', sections: 'Sections de' }
};

export function page(DOC, svgs, sprite) {
  const lang = DOC.lang === 'fr' ? 'fr' : 'en';
  const T = lang === 'fr' ? typo : (s => String(s));
  const ui = UI[lang];
  const block = b => {
    switch (b.t) {
      case 'p': return `<p class="intro">${T(b.html)}</p>`;
      case 'read': return `<div class="read">${b.paras.map(p => `<p>${T(p)}</p>`).join('')}</div>`;
      case 'fig':
        if (!svgs[b.id]) throw new Error('missing diagram ' + b.id);
        return `<figure><div class="fig-scroll">${svgs[b.id]}</div>${b.cap ? `<figcaption>${T(b.cap)}</figcaption>` : ''}</figure>`;
      case 'list': return `<ul class="flow">${b.items.map(s => `<li>${T(s)}</li>`).join('')}</ul>`;
      case 'steps': return `<ol class="steps${b.warn ? ' warn' : ''}">${b.items.map(s => `<li>${T(s)}</li>`).join('')}</ol>`;
      case 'cards': return `<div class="cards">${b.items.map(c => `<div class="card"><b>${T(c[0])}</b><span>${T(c[1])}</span></div>`).join('')}</div>`;
      case 'table': return `<div class="tbl"><table${b.cls ? ` class="${b.cls}"` : ''}><thead><tr>${b.head.map(h => `<th>${T(h)}</th>`).join('')}</tr></thead><tbody>${b.rows.map(r => `<tr${r.total ? ' class="total"' : ''}>${(r.cells || r).map(c => `<td>${T(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
      case 'small': return `<p class="small">${T(b.html)}</p>`;
      case 'story': return `<div class="story">${b.paras.map(p => `<p>${T(p)}</p>`).join('')}</div>`;
      case 'two': return `<div class="two">${b.cols.map(c => `<div class="pc${c.cls ? ' ' + c.cls : ''}"><h4>${T(c.h)}</h4><ul class="flow">${c.items.map(s => `<li>${T(s)}</li>`).join('')}</ul></div>`).join('')}</div>`;
      default: throw new Error('unknown block type ' + b.t);
    }
  };
  const h = [];
  h.push(`<title>${DOC.title}</title>`);
  h.push('<meta name="claude:viewport-fit-sides" content="cover">');
  h.push('<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&amp;family=IBM+Plex+Sans:wght@400;500;600&amp;family=IBM+Plex+Sans+Condensed:wght@500;600&amp;display=swap">');
  h.push(`<style>${STYLE}</style>`);
  h.push(sprite);
  h.push('<div class="wrap">');
  h.push(`<header class="top"><div class="eyebrow">${DOC.eyebrow || ''}</div><h1>${T(DOC.h1)}</h1><p class="lede">${T(DOC.lede || '')}</p><div class="legend">${(DOC.legend || []).map(l => `<span class="lg">${l[0].startsWith('stp') ? `<span class="${l[0]}">${l[2]}</span>` : `<span class="sw ${l[0]}"></span>`}${T(l[1])}</span>`).join('')}</div>${DOC.read ? block({ t: 'read', paras: DOC.read }) : ''}</header>`);
  h.push(`<nav class="jump" aria-label="${ui.parts}">${DOC.parts.map(s => `<a href="#${s.id}">${s.short}</a>`).join('')}</nav>`);
  DOC.parts.forEach((s, si) => {
    if (si) h.push('<hr>');
    h.push(`<section id="${s.id}">`);
    h.push(`<div class="opt-head"><div class="badge ${s.badge}">${s.n}</div><div>${s.kicker ? `<div class="eyebrow">${s.kicker}</div>` : ''}<h2>${T(s.title)}</h2><p class="thesis">${T(s.thesis || '')}</p></div></div>`);
    h.push(`<nav class="toc" aria-label="${ui.sections} ${String(s.short).replace(/<[^>]*>/g, '').replace(/"/g, '')}">${s.subs.map((u, i) => `<a href="#${s.id}-${i + 1}">${u.short || u.title}</a>`).join('')}</nav>`);
    s.subs.forEach((u, i) => {
      h.push(`<div class="sub" id="${s.id}-${i + 1}"><h3><span class="sec-n">${s.n}.${i + 1}</span>${T(u.title)}</h3>${u.blocks.map(block).join('')}</div>`);
    });
    h.push('</section>');
  });
  h.push(`<p class="foot">${T(DOC.foot || '')}</p>`);
  h.push('</div>');
  h.push(`<script>
document.querySelectorAll('nav.jump a, nav.toc a').forEach(function (a) {
  a.addEventListener('click', function (e) {
    var id = (a.getAttribute('href') || '').slice(1);
    var el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  });
});
</script>`);
  return h.join('\n');
}

export function standalone(html, lang) {
  const cut = html.indexOf('<svg width="0"');
  return `<!doctype html>\n<html lang="${lang === 'fr' ? 'fr' : 'en'}">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n${html.slice(0, cut)}</head>\n<body>\n${html.slice(cut)}\n</body>\n</html>\n`;
}
