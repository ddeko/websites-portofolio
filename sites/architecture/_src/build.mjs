// Generates the static pages of the Kisi Studio site from js/data.js.
//   node sites/architecture/_src/build.mjs
// Edit content in js/data.js and markup here, then re-run. Output: sites/architecture/*.html
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { projects, studios, team, types, img } from '../js/data.js';
import { noonElevation } from '../js/sun.js';
import { sectionSvg, sunPathSvg } from './drawings.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.resolve(here, '..');
const credits = JSON.parse(fs.readFileSync(path.resolve(out, '../../public/assets/architecture/credits.json'), 'utf8'));
const DOMAIN = 'https://kisistudio.example';
const LW = 1600, LH = 1067, PW = 1000, PH = 1250;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const pageOf = (p) => `project-${p.id}.html`;
const favicon = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' fill='%230e0d0b'/%3E%3Cg fill='%23e3a947'%3E%3Crect x='6' y='7' width='20' height='3'/%3E%3Crect x='6' y='14.5' width='20' height='3'/%3E%3Crect x='6' y='22' width='20' height='3'/%3E%3C/g%3E%3C/svg%3E";

function head({ title, desc, file, image = img('315'), extra = '' }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${DOMAIN}/${file === 'index.html' ? '' : file}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Kisi Studio">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${DOMAIN}${image}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0e0d0b">
<link rel="icon" href="${favicon}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,100..900&display=swap">
<link rel="stylesheet" href="css/style.css">
<script>(function(){var d=document.documentElement;d.classList.add('js');try{var n=sessionStorage.getItem('kisi-nav');sessionStorage.removeItem('kisi-nav');if(n&&!matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('arriving');window.__kisiNav=JSON.parse(n);}}catch(e){}})();</script>
${extra}<script type="module" src="js/main.js"></script>
</head>`;
}

const roll = (t) => `<span class="roll"><span>${t}</span><span aria-hidden="true">${t}</span></span>`;
const BLADES = 12;
const curtain = `<div class="curtain" aria-hidden="true">${'<i></i>'.repeat(BLADES)}</div>
<script>(function(){var c=document.querySelector('.curtain'),b=c.children,n=b.length;
window.__kisiBlades=function(src){var w=innerWidth,h=innerHeight,bh=h/n,cw=Math.max(w,h*1.5),ch=cw/1.5;
for(var i=0;i<n;i++){var s=b[i].style;s.top=(i*bh)+'px';s.height=(bh+1)+'px';
if(src){s.backgroundImage='url('+src+')';s.backgroundSize=cw+'px '+ch+'px';s.backgroundPosition=((w-cw)/2)+'px '+((h-ch)/2-i*bh)+'px';}else{s.backgroundImage='none';}}
c.classList.toggle('has-img',!!src);};
__kisiBlades(window.__kisiNav&&window.__kisiNav.img);})();</script>`;

function header(current) {
  const items = [['work.html', 'Work'], ['about.html', 'About'], ['contact.html', 'Contact']];
  const cur = (f) => (f === current ? ' aria-current="page"' : '');
  return `<a class="skip" href="#main">Skip to content</a>
${curtain}
<header class="hdr">
  <a class="mark" href="./"${cur('index.html')}><svg viewBox="0 0 22 22" aria-hidden="true"><rect x="3" y="3" width="16" height="2.6" fill="currentColor"/><rect x="3" y="9.7" width="16" height="2.6" fill="currentColor"/><rect x="3" y="16.4" width="16" height="2.6" fill="currentColor"/></svg>Kisi <small>Architects in Ubud and Bandung</small></a>
  <nav class="nav" aria-label="Main">
    ${items.map(([f, t]) => `<a href="${f}"${cur(f)}>${roll(t)}</a>`).join('\n    ')}
  </nav>
  <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu">Menu</button>
</header>
<div class="menu" id="menu" role="dialog" aria-modal="true" aria-label="Menu" hidden>
  <button class="menu-btn menu__close" type="button">Close</button>
  <nav aria-label="Menu"><ul>
    <li><a href="./"${cur('index.html')}>Home</a></li>
    ${items.map(([f, t]) => `<li><a href="${f}"${cur(f)}>${t}</a></li>`).join('\n    ')}
  </ul></nav>
  <div class="menu__foot label"><span>ubud@kisistudio.example</span><span>bandung@kisistudio.example</span></div>
</div>`;
}

const btn = (href, text, cls = 'btn--sun') => `<a class="btn ${cls}" href="${href}"><span class="btn__slats" aria-hidden="true"><i></i><i></i><i></i><i></i></span>${text} <span class="btn__arrow" aria-hidden="true">→</span></a>`;

function footer() {
  return `<footer class="ftr">
  <div class="wrap grid">
    <div class="ftr__cta">
      <h2 class="h-xl">Building in Bali or Java?</h2>
      <p>Send us the site, a rough budget and when you hope to start. A founding architect from the nearer studio replies within a week.</p>
      ${btn('contact.html', 'Start a project')}
    </div>
    <div class="ftr__cols">
      <div><h2 class="label">Studios</h2><ul>${studios.map((s) => `<li><a href="mailto:${s.email}">${s.email}</a></li>`).join('')}<li><a href="tel:+62361000000">+62 361 000 000</a></li></ul></div>
      <div><h2 class="label">Pages</h2><ul><li><a href="work.html">Work</a></li><li><a href="about.html">About</a></li><li><a href="contact.html">Contact</a></li><li><a href="https://www.instagram.com/" rel="noopener">Instagram</a></li></ul></div>
    </div>
  </div>
  <div class="ftr__word wrap" aria-hidden="true"><span>Kisi</span></div>
  <div class="ftr__ground" aria-hidden="true"></div>
  <div class="ftr__small wrap">
    <p>© 2026 Kisi Studio. Concept site for a design portfolio: the studio, its people and its projects are fictional.</p>
    <p>Photographs are placeholders from Unsplash via Lorem Picsum, credited on the <a href="about.html">about page</a>. Set in Archivo.</p>
  </div>
</footer>`;
}

const page = (meta, current, main) => `${head(meta)}
<body>
${header(current)}
<main id="main" tabindex="-1">
${main}
</main>
${footer()}
</body>
</html>
`;

const cutWord = (word, tag = 'h1', extra = '') => `<div class="cut" data-cut${extra} style="--cut-size:${Math.min(19, 102 / word.length).toFixed(1)}cqi"><span class="cut__elev" aria-hidden="true">${word}</span><${tag} class="cut__solid">${word}</${tag}><span class="cut__line" aria-hidden="true"></span></div>`;

function row(p) {
  return `<li data-type="${p.type}"><a href="${pageOf(p)}" data-cover="${img(p.cover)}" data-preview="${img(p.cover, true)}" data-caption="${esc(p.place)}">
      <img class="index__thumb" src="${img(p.cover, true)}" alt="" width="${PW}" height="${PH}" loading="lazy" decoding="async">
      <span class="index__title">${p.title}<small>${p.meaning}</small></span><span class="index__slot" aria-hidden="true"></span><span class="index__type">${p.type}</span><span class="index__place">${p.place}</span><span class="index__year num">${p.status === 'Built' ? p.year : p.status}</span>
    </a></li>`;
}
const preview = `<figure class="preview" aria-hidden="true"><img alt="" width="${PW}" height="${PH}"><figcaption></figcaption></figure>`;

// ---------------------------------------------------------------- home
const sel = ['sumur', 'bale-danau', 'sirip', 'ayung'].map((id) => projects.find((p) => p.id === id));
const ubud = studios[0];
const jsonld = `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Organization', name: 'Kisi Studio', description: 'Fictional architecture studio (design portfolio concept).', url: DOMAIN, email: 'ubud@kisistudio.example', address: studios.map((s) => ({ '@type': 'PostalAddress', addressLocality: s.area, addressCountry: 'ID' })) })}</script>\n`;

const home = page({ title: 'Kisi Studio, architects in Ubud and Bandung', desc: 'Kisi is a fictional architecture studio in Ubud and Bandung designing houses, retreats and workplaces for heat, rain and shade. A design portfolio concept.', file: 'index.html', extra: `<link rel="preload" as="image" href="${img('315')}" fetchpriority="high">\n${jsonld}` }, 'index.html', `
<section class="hero" data-hero aria-label="Introduction">
  <div class="hero__stage">
    <img class="hero__img" src="${img('315')}" width="${LW}" height="${LH}" alt="Looking up a planted light well at Sumur, balconies on four sides around a bright square of sky" fetchpriority="high" decoding="async">
    <div class="hero__blades" aria-hidden="true">${'<i></i>'.repeat(14)}</div>
    <div class="hero__type"><h1 class="hero__word">Kisi<span class="vh"> Studio, architects in Ubud and Bandung</span></h1></div>
    <div class="hero__type hero__shade" aria-hidden="true"><span class="hero__word">Kisi</span></div>
    <div class="hero__meta">
      <p class="hero__lede">Houses, retreats and workplaces for heat, rain and shade, from two studios in Ubud and Bandung.</p>
      <p class="hero__sun" data-sun="ubud" data-louvre-readout><b>Ubud now</b><span data-sun-text>8°30′S, 115°14′E</span></p>
    </div>
    <p class="hero__cue" aria-hidden="true">Scroll</p>
  </div>
</section>

<section class="statement wrap grid">
  <h2 class="label">The name</h2>
  <p class="h-l">In Indonesian, <em>kisi‑kisi</em> are the slats of a louvre. We design buildings the way a louvre works: open to air and view, closed to glare and rain, set by hand for the hour.</p>
  <div class="prose"><p>Eleven architects in two studios, working on houses, small hotels, workplaces and civic buildings across Bali and Java. Most of our clients will live with the building for decades, so we design for the fortieth wet season as much as the first.</p></div>
</section>

<section aria-labelledby="sel-h">
  <div class="sec-head wrap grid"><h2 class="h-xl" id="sel-h">Selected work</h2><a class="link more" href="work.html">All six projects <span class="more__arr" aria-hidden="true">→</span></a></div>
  <ul class="index wrap" data-index>
    ${sel.map(row).join('\n    ')}
  </ul>
</section>

<section class="pair wrap grid">
  <div class="pair__media">
    <figure><div class="frame" data-louvre><img src="${img('208')}" width="${LW}" height="${LH}" alt="A dark room with a gridded window full of green leaves" loading="lazy" decoding="async"></div>
    <figcaption>The old drying shed at Rumah Teh, kept as we found it: a dark room and one window onto the trees.</figcaption></figure>
  </div>
  <div class="pair__text">
    <h2 class="h-l">Before we draw a plan, we draw the sun, the rain and the air.</h2>
    <ul class="principles">
      <li><b>Sun</b><p>We plot the sun's path over every site and set each louvre, eave and fin against it. On the equator, the sun comes from the north half the year and the south the other half.</p></li>
      <li><b>Rain</b><p>Roofs come first. They are steep enough to shed a tropical storm, wide enough to keep walls dry, and they decide where the water goes next.</p></li>
      <li><b>Air</b><p>Rooms are one deep, with openings on two sides, so the breeze can cross them. Air conditioning is the backup, not the plan.</p></li>
    </ul>
    <p style="margin-top:2rem"><a class="link more" href="about.html">How the studio works <span class="more__arr" aria-hidden="true">→</span></a></p>
  </div>
</section>

<section class="bleed" aria-label="The ravine at Ayung">
  <div class="bleed__clip" data-slit><img src="${img('28')}" width="${LW}" height="${LH}" alt="A clear river running over rocks below a green, forested ravine" loading="lazy" decoding="async"></div>
  <div class="bleed__cap"><p>The ravine at Ayung. Nine rooms will step down to this river without cutting a tree.</p><a class="link more" href="${pageOf(projects.find((p) => p.id === 'ayung'))}" data-cover="${img('466')}">Ayung, on site in Sayan <span class="more__arr" aria-hidden="true">→</span></a></div>
</section>

<section class="studios wrap grid" aria-labelledby="studios-h">
  <div class="studios__head"><h2 class="label" id="studios-h">Two studios, one climate</h2><p class="muted" style="max-width:34ch">The sun in both studios, right now. We use the same numbers to set every louvre we draw.</p></div>
  ${studios.map((s) => `<article class="studio" data-sun="${s.id}">
    ${cutWord(s.name, 'h3')}
    <dl>
      <dt>Studio</dt><dd>${s.area}</dd>
      <dt>Local time</dt><dd class="num" data-time>${s.zone}</dd>
      <dt>Sun</dt><dd class="sun" data-sun-text>${s.lat < -8 ? '8°30′S' : '6°53′S'}</dd>
      <dt>Write</dt><dd><a class="link" href="mailto:${s.email}">${s.email}</a></dd>
    </dl>
  </article>`).join('\n  ')}
</section>
${preview}`);

// ---------------------------------------------------------------- work
const work = page({ title: 'Work: six buildings by Kisi Studio', desc: 'Houses, retreats, a tea house, a bamboo workshop and a fin-wrapped workplace in Bali and West Java. Fictional projects by Kisi Studio.', file: 'work.html' }, 'work.html', `
<section class="phead wrap grid">
  <div style="grid-column:1/-1">${cutWord('Work')}</div>
  <p class="label">Six projects, 2021 to 2026</p>
  <p class="lede">From a bamboo workshop for a village cooperative to fourteen flats around a planted well. Every one is set out against the sun on its own site.</p>
</section>
<section class="wrap" aria-label="Projects">
  <div class="filters" role="group" aria-label="Filter projects by type">
    <button type="button" aria-pressed="true" data-filter="all">All</button>
    ${types.map((t) => `<button type="button" aria-pressed="false" data-filter="${t}">${t}</button>`).join('\n    ')}
    <p class="count label" aria-live="polite" data-count>Showing 6 projects</p>
  </div>
  <ul class="index" data-index>
    ${projects.map(row).join('\n    ')}
  </ul>
</section>
<div style="height:clamp(3rem,8vh,6rem)"></div>
${preview}`);

// ---------------------------------------------------------------- about
const steps = [
  ['Walk the site', 'At least twice: once at noon, once in the rain. We note where water runs and where the wind comes from.'],
  ['Draw the sun', 'A sun path for the exact latitude, then a section through the main room at the solstices.'],
  ['Build a slice', 'A full-size mock-up of one bay, louvres and all, before anything is ordered.'],
  ['Choose the hands', 'We pick materials by who can work them nearby, and design the joints with the people who will make them.'],
  ['Return in the wet', 'We visit through the first rainy season and adjust what the drawings got wrong.'],
];
const about = page({ title: 'About Kisi Studio: people and approach', desc: 'How Kisi Studio works: the sun, the rain and the air before the plan. Two studios, eleven architects, five steps from site walk to first wet season. Fictional.', file: 'about.html' }, 'about.html', `
<section class="phead wrap grid">
  <div style="grid-column:1/-1">${cutWord('Studio')}</div>
  <p class="label">Ubud and Bandung, since 2014</p>
  <p class="lede">One studio among the rice terraces, one in the hills above a city. The climates are close; the ways of building are not, and we borrow from both.</p>
</section>
<section class="about-pair wrap grid">
  <figure class="frame" data-louvre><img src="${img('775', true)}" width="${PW}" height="${PH}" alt="Sunlight falling through high windows in shafts across a dusty workshop" loading="lazy" decoding="async"></figure>
  <div class="prose">
    <h2 class="h-l">We start with shade, not with form.</h2>
    <p>Kisi was set up by two architects who met on a building site in Lombok and kept arguing about eaves. Ayu ran a studio in Ubud building houses in stone and timber; Raka worked in Bandung on concrete housing for the city. They found they were solving the same problem: how to keep a room cool, dry and bright without a machine.</p>
    <p>Today the two studios share drawings every week and staff move between them. Ubud leads the timber and bamboo work, Bandung the concrete and the larger buildings. Every project has one founding architect from start to handover.</p>
    <p><span class="note">Placeholder: the studio's history is fictional</span></p>
  </div>
</section>
<section class="wrap grid" aria-labelledby="process-h">
  <div class="sec-head grid" style="grid-column:1/-1;padding-top:0"><h2 class="h-xl" id="process-h">Five steps, every project</h2><p class="muted" style="max-width:30ch">The order never changes, whatever the size of the building.</p></div>
  <ol class="process">
    ${steps.map(([t, d]) => `<li><b>${t}</b><p>${d}</p></li>`).join('\n    ')}
  </ol>
</section>
<section class="wrap grid" aria-labelledby="people-h">
  <div class="sec-head grid" style="grid-column:1/-1"><h2 class="h-xl" id="people-h">People</h2><p><span class="note">Placeholder team: names and roles are fictional</span></p></div>
  <ul class="people">
    ${team.map(([n, r, s]) => `<li><b>${n}</b><span>${r}</span><em>${s}</em></li>`).join('\n    ')}
  </ul>
</section>
<section class="wrap grid" id="credits" aria-labelledby="credits-h" style="padding-bottom:clamp(3rem,8vh,5rem)">
  <div class="sec-head grid" style="grid-column:1/-1"><h2 class="h-l" id="credits-h">Photographs</h2><p class="muted" style="max-width:34ch">Placeholders from Unsplash (Unsplash License) via Lorem Picsum, to be replaced with the studio's own photography.</p></div>
  <ul class="people" style="grid-column:1/-1">
    ${credits.map((c) => `<li><b style="font-size:var(--t-m)">${esc(c.author)}</b><span>Photo ${c.id}</span><em><a class="link" href="${esc(c.source)}" rel="noopener">Source</a></em></li>`).join('\n    ')}
  </ul>
</section>`);

// ---------------------------------------------------------------- contact
const contact = page({ title: 'Start a project with Kisi Studio', desc: 'Tell Kisi Studio about your site and what you want to build in Bali or Java. A founding architect replies within a week. Demo form, nothing is sent.', file: 'contact.html' }, 'contact.html', `
<section class="phead wrap grid">
  <div style="grid-column:1/-1">${cutWord('Contact')}</div>
  <p class="label">Project inquiries</p>
  <p class="lede">Tell us about the site and what you want to build. A founding architect reads every inquiry and replies within a week.</p>
</section>
<section class="contact wrap grid" aria-label="Inquiry">
  <div class="contact__side">
    ${studios.map((s) => `<div><h2 class="label">${s.name} studio</h2><p>${s.area}<br>Placeholder address</p><p><a class="link" href="mailto:${s.email}">${s.email}</a></p></div>`).join('\n    ')}
    <div><h2 class="label">What helps</h2><p>A site plan or a phone photo of the land, a rough budget, and when you hope to start. We do not need drawings.</p></div>
  </div>
  <form class="form" data-testid="contact-form" novalidate>
    <div class="field"><label for="f-name">Your name</label><input id="f-name" name="name" type="text" autocomplete="name" required aria-describedby="e-name"><p class="err" id="e-name" aria-live="polite"></p></div>
    <div class="field"><label for="f-email">Email</label><input id="f-email" name="email" type="email" autocomplete="email" required aria-describedby="e-email"><p class="err" id="e-email" aria-live="polite"></p></div>
    <div class="field"><label for="f-type">What are you building?</label><select id="f-type" name="type" required aria-describedby="e-type"><option value="">Choose one</option><option>A house</option><option>A small hotel or retreat</option><option>A workplace</option><option>A public or community building</option><option>Something else</option></select><p class="err" id="e-type" aria-live="polite"></p></div>
    <div class="field"><label for="f-site">Where is the site?</label><input id="f-site" name="site" type="text" required placeholder="Village or town, island" aria-describedby="e-site"><p class="err" id="e-site" aria-live="polite"></p></div>
    <div class="field"><label for="f-phone">Phone or WhatsApp <span class="opt">(optional)</span></label><input id="f-phone" name="phone" type="tel" autocomplete="tel"></div>
    <div class="field"><label for="f-budget">Budget <span class="opt">(optional)</span></label><select id="f-budget" name="budget"><option value="">Not sure yet</option><option>Under IDR 5 billion</option><option>IDR 5 to 15 billion</option><option>Over IDR 15 billion</option></select></div>
    <div class="field field--wide"><label for="f-msg">Tell us about the project</label><textarea id="f-msg" name="message" required aria-describedby="e-msg" placeholder="Who will use it, what the land is like, when you hope to start"></textarea><p class="err" id="e-msg" aria-live="polite"></p></div>
    <label class="check"><input type="checkbox" name="consent" required aria-describedby="e-consent"><span>Kisi Studio may keep these details to reply to this inquiry.<br><span class="err" id="e-consent" aria-live="polite"></span></span></label>
    <div class="form__foot"><button class="btn btn--sun" type="submit"><span class="btn__slats" aria-hidden="true"><i></i><i></i><i></i><i></i></span>Send inquiry <span class="btn__arrow" aria-hidden="true">→</span></button><p class="label">Demo form: nothing is sent</p></div>
  </form>
  <div class="success" data-testid="form-success" role="status" tabindex="-1" hidden>
    <p class="h-l">Thank you<span data-who></span>. Your inquiry is on the drawing table.</p>
    <p>A founding architect from the nearer studio will write back within a week. This is a demo, so nothing was actually sent.</p>
    <p style="margin-top:1.5rem"><a class="link" href="work.html">Look at the work meanwhile</a></p>
  </div>
</section>`);

// ---------------------------------------------------------------- 404
const lost = `${head({ title: 'Page not found, Kisi Studio', desc: 'This page is not on our drawings. Go back to the work of Kisi Studio, a fictional architecture studio in Ubud and Bandung.', file: '404.html' })}
<body>
${header('')}
<main id="main" tabindex="-1">
<section class="lost">
  <div class="lost__glow" aria-hidden="true"></div>
  <div class="lost__blades" aria-hidden="true">${'<i></i>'.repeat(14)}</div>
  <p class="label">Error 404</p>
  <h1>Louvres closed. No room here.</h1>
  <p>This page is not on our drawings. It may have moved when we redrew the site, or it was never built.</p>
  <div class="lost__links">${btn('./', 'Back to the start')} ${btn('work.html', 'See the work', 'btn--ink')}</div>
</section>
</main>
${footer()}
</body>
</html>
`;

// ---------------------------------------------------------------- case studies
function caseStudy(p, i) {
  const next = projects[(i + 1) % projects.length];
  const decl = 23.44;
  const jun = Math.round(noonElevation(p.lat, decl));
  const dec = Math.round(noonElevation(p.lat, -decl));
  const g = p.gallery;
  const figure = ([id, cap], extra = '') => `<figure${extra}><div class="frame" data-louvre><img src="${img(id)}" width="${LW}" height="${LH}" alt="${esc(cap)}" loading="lazy" decoding="async"></div><figcaption>${cap}</figcaption></figure>`;
  const ld = `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'CreativeWork', name: p.title, about: p.summary, creator: { '@type': 'Organization', name: 'Kisi Studio' }, locationCreated: p.place, dateCreated: String(p.year) })}</script>\n`;
  return page({ title: `${p.title}, ${p.place}: Kisi Studio`, desc: `${p.summary} ${p.type}, ${p.place}. A fictional project by Kisi Studio.`.slice(0, 160), file: pageOf(p), image: img(p.cover), extra: ld }, '', `
<article>
<header class="case-hero">
  <img src="${img(p.cover)}" width="${LW}" height="${LH}" alt="${esc(p.alt)}" fetchpriority="high" decoding="async">
  <div class="case-hero__text">
    <p class="label"><a class="link" href="work.html">Work</a>&nbsp;&nbsp;/&nbsp;&nbsp;${p.type}</p>
    <h1 data-case-title>${p.title}</h1>
    <div class="case-hero__sub"><p>${p.summary}</p><p class="label">${p.title} means “${p.meaning}”</p></div>
  </div>
</header>
<section class="facts wrap grid" aria-label="Facts">
  <dl>
    <div><dt class="label">Location</dt><dd>${p.place}</dd></div>
    <div><dt class="label">Type</dt><dd>${p.type}</dd></div>
    <div><dt class="label">Year</dt><dd class="num">${p.year}</dd></div>
    <div><dt class="label">Status</dt><dd>${p.status}</dd></div>
    <div><dt class="label">Floor area</dt><dd class="num">${p.area}</dd></div>
    <div><dt class="label">Altitude</dt><dd class="num">${p.elevation}</dd></div>
  </dl>
</section>
<section class="chapter wrap grid"><h2 class="label">Brief</h2><div class="chapter__body"><p class="h-l">${p.brief}</p></div></section>
<section class="chapter wrap grid"><h2 class="label">Site</h2><div class="chapter__body"><p class="h-l">${p.site}</p>
  <div class="site-pair">${figure(g[0])}<p class="muted" style="font-size:var(--t-s)">${Math.abs(p.lat).toFixed(2)}°S, ${p.lon.toFixed(2)}°E. At noon the sun stands ${jun}° above the northern horizon in June and ${dec}° above the southern one in December, so every face of the building takes direct sun at some point in the year.</p></div>
</div></section>
<section class="chapter wrap grid"><h2 class="label">Design</h2><div class="chapter__body"><p class="h-l">${p.idea}</p></div></section>
<section class="bleed" aria-label="${esc(g[1][1])}">
  <div class="bleed__clip" data-slit><img src="${img(g[1][0])}" width="${LW}" height="${LH}" alt="${esc(g[1][1])}" loading="lazy" decoding="async"></div>
  <div class="bleed__cap"><p>${g[1][1]}.</p></div>
</section>
<section class="chapter wrap grid"><h2 class="label">Materials</h2><div class="chapter__body">
  <ul class="mats">${p.materials.map(([m, n]) => `<li><b>${m}</b><span>${n}</span></li>`).join('')}</ul>
</div></section>
<section class="chapter wrap grid" aria-labelledby="dr-${p.id}"><h2 class="label" id="dr-${p.id}">Drawings</h2><div class="chapter__body"><p class="h-l">The section is cut north to south, through the main room, with the noon sun at both solstices.</p></div>
  <div class="drawings">
    <figure class="drawing">${sectionSvg(p, jun, dec)}<figcaption class="label">Section A, north to south, 1:200 (diagram)</figcaption></figure>
    <figure class="drawing">${sunPathSvg(p)}<figcaption class="label">Sun path at ${Math.abs(p.lat).toFixed(2)}°S, solstices and equinox</figcaption></figure>
  </div>
</section>
<section class="gallery wrap" aria-label="Photographs">${figure(g[2])}</section>
<section class="chapter wrap grid"><h2 class="label">Outcome</h2><div class="chapter__body"><p class="h-l">${p.outcome}</p><p class="muted" style="margin-top:1.5rem"><span class="note">Placeholder project: fictional brief, site and figures</span></p></div></section>
</article>
<a class="next" href="${pageOf(next)}" data-cover="${img(next.cover)}">
  <img src="${img(next.cover)}" width="${LW}" height="${LH}" alt="" loading="lazy" decoding="async">
  <span class="next__inner"><span class="label">Next project</span><span class="next__title">${next.title}</span><span class="muted">${next.type}, ${next.place}</span></span>
</a>`);
}

const files = { 'index.html': home, 'work.html': work, 'about.html': about, 'contact.html': contact, '404.html': lost };
projects.forEach((p, i) => (files[pageOf(p)] = caseStudy(p, i)));
for (const [f, html] of Object.entries(files)) fs.writeFileSync(path.join(out, f), html);
console.log('wrote', Object.keys(files).join(', '));
