// Page builder for the Selat Lines site. Run: node sites/logistics/_build.mjs
// Wraps every _src/<page>.part (front matter + <main> body) in the shared layout and writes
// <page>.html next to this file. {{chart ...}} tokens expand to the inline SVG chart.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PORTS, LOOP, FEEDERS, ISLANDS, ISLETS } from './js/chart-data.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const credits = JSON.parse(fs.readFileSync(path.join(here, '../../public/assets/logistics/credits.json'), 'utf8'));

const NAV = [
  ['services', 'services.html', 'Services'],
  ['network', 'network.html', 'Network'],
  ['about', 'about.html', 'About'],
  ['track', 'track.html', 'Track'],
];

const favicon = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" fill="#0E2B4A"/><rect x="5" y="17" width="22" height="9" fill="#FF5B1A" stroke="#0B0C0C" stroke-width="2"/><rect x="9" y="9" width="8" height="8" fill="#E7E7E2"/></svg>')}`;

// Ragged coastline: subdivide each edge and push the new points in and out with a seeded noise,
// twice, so the hard chart polygons read as surveyed shorelines.
function coast(points, seed, amp = 0.16, passes = 3) {
  let pts = points.trim().split(/\s+/).map((p) => p.split(',').map(Number));
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647) * 2 - 1;
  for (let k = 0; k < passes; k++) {
    const next = [];
    pts.forEach((a, i) => {
      const b = pts[(i + 1) % pts.length];
      next.push(a);
      const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
      const t = 0.5 + rnd() * 0.15, off = rnd() * len * amp;
      next.push([a[0] + dx * t - (dy / len) * off, a[1] + dy * t + (dx / len) * off]);
    });
    pts = next; amp *= 0.62;
  }
  return pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
}
const islet = (x, y, r, seed) => {
  const pts = []; for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + seed; const rr = r * (0.7 + ((seed * (i + 3) * 97) % 10) / 22); pts.push(`${(x + Math.cos(a) * rr).toFixed(1)},${(y + Math.sin(a) * rr).toFixed(1)}`); }
  return coast(pts.join(' '), 31 + seed * 7, 0.2, 1);
};

function chart({ id = 'chart', mode = 'static', focus = '', title = 'Chart of the Saruma islands', desc = '' } = {}) {
  const focusSet = new Set(focus.split(',').filter(Boolean));
  const grid = [];
  for (let x = 100; x < 1000; x += 100) grid.push(`<line x1="${x}" y1="0" x2="${x}" y2="620"/>`);
  for (let y = 100; y < 620; y += 100) grid.push(`<line x1="0" y1="${y}" x2="1000" y2="${y}"/>`);
  const ticks = [];
  for (let x = 100; x < 1000; x += 200) ticks.push(`<text x="${x + 6}" y="16">${(122 + x / 400).toFixed(2)}°E</text>`);
  const lane = (l, kind) => {
    const on = focusSet.size === 0 || focusSet.has(l.id) || focusSet.has(l.from) || focusSet.has(l.to);
    return `<g class="lane lane--${kind}${on ? '' : ' is-dim'}" data-lane="${l.id}" data-from="${l.from}" data-to="${l.to}">` +
      `<path class="lane__base" d="${l.d}"/><path class="lane__ink" d="${l.d}" pathLength="1"/><path class="lane__wake" d="${l.d}"/></g>`;
  };
  const ports = PORTS.map((p) => {
    const on = focusSet.size === 0 || focusSet.has(p.code) || [...focusSet].some((f) => f.includes(p.code));
    return `<g class="port${on ? '' : ' is-dim'}" data-port="${p.code}" transform="translate(${p.x} ${p.y})">` +
      `<rect class="port__mark" x="-7" y="-7" width="14" height="14"/>` +
      `<text class="port__code" x="${p.lx}" y="${p.ly}">${p.code}</text></g>`;
  }).join('');
  return `<svg class="chart chart--${mode}" id="${id}" viewBox="0 0 1000 620" role="img" aria-labelledby="${id}-t ${id}-d" data-chart="${mode}">
<title id="${id}-t">${title}</title><desc id="${id}-d">${desc || 'Seven Selat Lines ports on six islands, joined by the weekly loop and four feeder lanes out of Rakit.'}</desc>
<rect class="chart__sea" width="1000" height="620"/>
<g class="chart__grid" aria-hidden="true">${grid.join('')}</g>
<g class="chart__ticks" aria-hidden="true">${ticks.join('')}</g>
<g class="chart__islets" aria-hidden="true">${ISLETS.map(([x, y, s], i) => `<polygon points="${islet(x, y, s * 0.62, i + 1)}"/>`).join('')}</g>
<g class="chart__shoals" aria-hidden="true">${COASTS.map((p) => `<polygon points="${p}"/>`).join('')}</g>
<g class="chart__islands" aria-hidden="true">${COASTS.map((p) => `<polygon points="${p}"/>`).join('')}</g>
<g class="chart__lanes" aria-hidden="true">${FEEDERS.map((l) => lane(l, 'feeder')).join('')}${LOOP.map((l) => lane(l, 'loop')).join('')}</g>
<g class="chart__ports" aria-hidden="true">${ports}</g>
<g class="vessel" aria-hidden="true" transform="${mode === 'lost' ? 'translate(150 572) rotate(-150)' : 'translate(262 300) rotate(-56)'}"><g class="vessel__body"><path class="vessel__hull" d="M-20 -7 L12 -7 L22 0 L12 7 L-20 7 Z"/><rect class="vessel__box" x="-6" y="-4.5" width="7" height="9"/><rect class="vessel__box vessel__box--b" x="2" y="-4.5" width="7" height="9"/><rect class="vessel__bridge" x="-17" y="-5" width="8" height="10"/></g></g>
<g class="chart__compass" aria-hidden="true" transform="translate(950 560)"><circle r="24"/><path d="M0 -30 L6 0 L0 30 L-6 0 Z"/><text y="-36">N</text></g>
</svg>`;
}

const callDay = (code) => LOOP.filter((l) => l.to === code).map((l) => l.day).join(', ') || 'Feeder only';
const portList = () => '<ul class="ports">' + PORTS.map((p, i) => `<li><button class="port-btn" type="button" data-port-btn="${p.code}" aria-pressed="${i === 0}"><span class="port-btn__code mono">${p.code}</span><span class="port-btn__name">${p.name}</span></button></li>`).join('') + '</ul>';
const portTable = () => '<table class="table"><thead><tr><th scope="col">Port</th><th scope="col">Loop call</th><th scope="col">Berths</th><th scope="col">Depth</th><th scope="col">Cranes</th><th scope="col">Gate</th><th scope="col">Bonded</th></tr></thead><tbody>' + PORTS.map((p) => `<tr><th scope="row"><span class="mono">${p.code}</span> ${p.name}</th><td>${p.code === 'TAM' ? 'Mon out, Sat in' : callDay(p.code)}</td><td>${p.berths}</td><td>${p.depth}</td><td>${p.crane}</td><td>${p.gate}</td><td>${p.bonded ? 'Yes' : 'No'}</td></tr>`).join('') + '</tbody></table>';
const COASTS = ISLANDS.map((i, n) => coast(i.points, 101 + n * 53));
const expand = (body) => body.replace(/\{\{portlist\}\}/g, portList).replace(/\{\{porttable\}\}/g, portTable).replace(/\{\{chart([^}]*)\}\}/g, (_, args) => {
  const o = {};
  for (const m of args.matchAll(/(\w+)="([^"]*)"/g)) o[m[1]] = m[2];
  return chart(o);
});

function layout(meta, body, file) {
  const canonical = `https://selatlines.example/${file === 'index.html' ? '' : file}`;
  const nav = NAV.map(([k, href, label]) => `<li><a class="nav__link" href="${href}"${meta.nav === k ? ' aria-current="page"' : ''}><span>${label}</span></a></li>`).join('');
  const quoteCurrent = meta.nav === 'contact' ? ' aria-current="page"' : '';
  const ld = meta.page === 'home' ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Organization', name: 'Selat Lines (fictional)', description: meta.description, address: { '@type': 'PostalAddress', streetAddress: 'Gudang 4, Jalan Dermaga', addressLocality: 'Teluk Ambar' } })}</script>` : '';
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${meta.title}</title>
<meta name="description" content="${meta.description}">
${meta.page === 'notfound' ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${canonical}">
<meta property="og:url" content="${canonical}">`}
<meta property="og:type" content="website">
<meta property="og:site_name" content="Selat Lines">
<meta property="og:title" content="${meta.title}">
<meta property="og:description" content="${meta.description}">
<meta property="og:image" content="/assets/logistics/${meta.og || '617'}.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0E2B4A">
<link rel="icon" href="${favicon}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,100..900&family=IBM+Plex+Mono:wght@400;600&display=swap">
<link rel="stylesheet" href="./css/site.css">
<script>(function(){var q=function(e){var v=e.viewTransition;if(!v)return;if(matchMedia("(prefers-reduced-motion: reduce)").matches)v.skipTransition();[v.ready,v.finished,v.updateCallbackDone].forEach(function(p){p&&p.catch(function(){})});};addEventListener("pageswap",q);addEventListener("pagereveal",q);})();</script>
${ld}
</head>
<body data-page="${meta.page}">
<a class="skip" href="#main">Skip to content</a>
<header class="bar" data-bar>
  <a class="brand" href="./" aria-label="Selat Lines, home"><span class="brand__box" aria-hidden="true"></span><span class="brand__word">Selat<span> Lines</span></span></a>
  <nav class="nav" aria-label="Main">
    <ul class="nav__list">${nav}</ul>
  </nav>
  <a class="btn btn--orange bar__cta" href="contact.html"${quoteCurrent}><span>Request a quote</span></a>
  <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu" data-menu-open><span>Menu</span></button>
</header>
<div class="menu" id="menu" role="dialog" aria-modal="true" aria-label="Menu" hidden data-menu>
  <div class="menu__top"><span class="mono">Selat Lines / menu</span><button class="menu-btn menu-btn--close" type="button" data-menu-close><span>Close</span></button></div>
  <ul class="menu__list">
    <li><a href="./"${meta.page === 'home' ? ' aria-current="page"' : ''}>Home</a></li>
    ${NAV.map(([k, href, label]) => `<li><a href="${href}"${meta.nav === k ? ' aria-current="page"' : ''}>${label}</a></li>`).join('')}
    <li><a href="contact.html"${quoteCurrent}>Request a quote</a></li>
  </ul>
  <p class="menu__foot mono">Ops desk 24 h: +62 811 0000 4471 (fictional)</p>
</div>
<main id="main" tabindex="-1">
${expand(body)}
</main>
<footer class="foot">
  <div class="foot__grid">
    <div class="foot__col">
      <h2 class="foot__h">Company</h2>
      <ul><li><a href="about.html">About Selat</a></li><li><a href="services.html">All services</a></li><li><a href="network.html">Ports and lanes</a></li><li><a href="contact.html">Request a quote</a></li></ul>
    </div>
    <div class="foot__col">
      <h2 class="foot__h">Services</h2>
      <ul><li><a href="service-sea.html">Sea freight</a></li><li><a href="service-road.html">Inter-island trucking</a></li><li><a href="service-warehouse.html">Warehousing</a></li><li><a href="service-lastmile.html">Last mile</a></li></ul>
    </div>
    <div class="foot__col">
      <h2 class="foot__h">Head office</h2>
      <p class="mono">Gudang 4, Jalan Dermaga<br>Teluk Ambar, Saruma<br>Ops desk 24 h<br>+62 811 0000 4471</p>
    </div>
    <div class="foot__col foot__col--wide">
      <h2 class="foot__h">Colophon</h2>
      <p class="foot__small">Concept site for a design portfolio. Selat Lines, the Saruma islands, every port, vessel, figure and person here are fictional. Photos are placeholders from Unsplash via Picsum by ${credits.map((c) => c.author).join(', ')}.</p>
    </div>
  </div>
  <div class="foot__mark" aria-hidden="true" data-swell><span>S</span><span>E</span><span>L</span><span>A</span><span>T</span></div>
  <div class="foot__bottom mono"><span>Selat Lines, est. 1987 (fictional)</span><a href="#main" class="foot__top">Back to top</a></div>
</footer>
<script type="module" src="./js/main.js"></script>
</body>
</html>
`;
}

const src = path.join(here, '_src');
for (const f of fs.readdirSync(src).filter((n) => n.endsWith('.part'))) {
  const raw = fs.readFileSync(path.join(src, f), 'utf8');
  const [head, ...rest] = raw.split(/\r?\n---\r?\n/);
  const meta = Object.fromEntries(head.split(/\r?\n/).filter(Boolean).map((l) => { const i = l.indexOf(':'); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; }));
  const out = f.replace('.part', '.html');
  fs.writeFileSync(path.join(here, out), layout(meta, rest.join('\n---\n'), out));
  console.log('built', out);
}
