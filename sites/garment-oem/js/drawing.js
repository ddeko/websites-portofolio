// Technical flat drawings of each garment block, as SVG strings.
// One coordinate space (viewBox -16 -24 432 520) for every block, so dimension lines and print
// zones share the same rules. Colour, decoration, placement and measurements are parameters.

const SHORT = 'M158 46 C172 66 228 66 242 46 L300 60 L372 128 L338 170 L306 146 L306 424 L94 424 L94 146 L62 170 L28 128 L100 60 Z';
const BOXY = 'M154 44 C170 66 230 66 246 44 L312 58 L378 140 L342 182 L314 160 L314 424 L86 424 L86 160 L58 182 L22 140 L88 58 Z';
const LONG = 'M158 46 C172 66 228 66 242 46 L300 60 L340 150 L372 380 L336 388 L306 190 L306 424 L94 424 L94 190 L64 388 L28 380 L60 150 L100 60 Z';
const COVERALL = 'M168 24 C178 40 222 40 232 24 L280 34 L312 104 L336 268 L308 274 L288 142 L288 214 L298 444 L212 444 L200 262 L188 444 L102 444 L112 214 L112 142 L92 274 L64 268 L88 104 L120 34 Z';
const TOTE = 'M96 150 L304 150 L314 436 L86 436 Z';

// luminance to pick a detail-line colour that reads on the garment fill
function lum(hex) {
  const n = parseInt(hex.replace('#', ''), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
export const isDark = (hex) => lum(hex) < 0.18;

const BLOCKS = {
  tee: { outline: SHORT, chestY: 146, x0: 94, x1: 306, top: 46, hem: 424, hps: 242 },
  heavy: { outline: BOXY, chestY: 160, x0: 86, x1: 314, top: 44, hem: 424, hps: 246 },
  polo: { outline: SHORT, chestY: 146, x0: 94, x1: 306, top: 46, hem: 424, hps: 242 },
  hoodie: { outline: LONG, chestY: 190, x0: 94, x1: 306, top: 46, hem: 424, hps: 242 },
  shirt: { outline: LONG, chestY: 190, x0: 94, x1: 306, top: 46, hem: 424, hps: 242 },
  uniform: { outline: LONG, chestY: 190, x0: 94, x1: 306, top: 46, hem: 424, hps: 242 },
  coverall: { outline: COVERALL, chestY: 142, x0: 112, x1: 288, top: 24, hem: 444, hps: 232 },
  tote: { outline: TOTE, chestY: 150, x0: 96, x1: 304, top: 150, hem: 436, hps: 304 },
};

// print zones per placement (front view unless noted)
export const ZONES = {
  chest: { x: 222, y: 104, w: 48, h: 44, label: 'Left chest 9 × 9 cm' },
  front: { x: 138, y: 118, w: 124, h: 140, label: 'Centre front 28 × 32 cm' },
  back: { x: 132, y: 96, w: 136, h: 160, label: 'Full back 30 × 38 cm', back: true },
  sleeve: { x: 324, y: 104, w: 26, h: 26, label: 'Sleeve 7 × 7 cm' },
};

function details(type, line, back) {
  const s = `fill="none" stroke="${line}" stroke-width="1.4"`;
  const d = `fill="none" stroke="${line}" stroke-width="1" stroke-dasharray="3 3"`;
  const neckBack = back ? 'M158 46 C172 54 228 54 242 46' : 'M158 46 C172 66 228 66 242 46';
  switch (type) {
    case 'tee': case 'heavy': {
      const w = type === 'heavy' ? 8 : 0;
      return `<path d="${back ? 'M152 50 C170 60 230 60 248 50' : 'M150 50 C168 80 232 80 250 50'}" ${s}/>
        <path d="M${100 - w} 60 C${110 - w} 100 ${100 - w} 130 ${94 - w} ${146 + w}" ${s}/><path d="M${300 + w} 60 C${290 + w} 100 ${300 + w} 130 ${306 + w} ${146 + w}" ${s}/>
        <path d="M${363 + w / 2} 120 L${329 + w / 2} ${162 + w}" ${d}/><path d="M${37 - w / 2} 120 L${71 - w / 2} ${162 + w}" ${d}/>
        <path d="M${94 - w} 406 L${306 + w} 406" ${d}/><path d="M${94 - w} 412 L${306 + w} 412" ${d}/>`;
    }
    case 'polo':
      return `${back ? '<path d="M158 46 C172 56 228 56 242 46" ' + s + '/>' : `<path d="M158 46 L176 86 L200 70 L224 86 L242 46" ${s}/><rect x="190" y="68" width="20" height="74" ${s}/>
        <circle cx="200" cy="86" r="3" ${s}/><circle cx="200" cy="106" r="3" ${s}/><circle cx="200" cy="126" r="3" ${s}/>`}
        <path d="M100 60 C110 100 100 130 94 146" ${s}/><path d="M300 60 C290 100 300 130 306 146" ${s}/>
        <path d="M363 120 L329 162" ${s}/><path d="M37 120 L71 162" ${s}/>
        <path d="M94 396 L102 396 L102 424" ${s}/><path d="M306 396 L298 396 L298 424" ${s}/><path d="M94 412 L306 412" ${d}/>`;
    case 'hoodie':
      return `${back ? '' : `<path d="M170 52 C170 8 230 8 230 52" ${s}/><path d="M188 62 L186 116" ${s}/><path d="M212 62 L214 116" ${s}/>
        <path d="M128 296 L272 296 L292 382 L108 382 Z" ${s}/><path d="M140 300 L124 378" ${d}/><path d="M260 300 L276 378" ${d}/>`}
        <path d="M300 60 C296 110 302 160 306 190" ${s}/><path d="M100 60 C104 110 98 160 94 190" ${s}/>
        <path d="M368 352 L332 360" ${s}/><path d="M32 352 L68 360" ${s}/><path d="M94 392 L306 392" ${s}/>
        <path d="M94 400 L306 400" ${d}/><path d="M94 408 L306 408" ${d}/>`;
    case 'shirt': case 'uniform': {
      const pockets = type === 'shirt'
        ? `<rect x="122" y="150" width="54" height="62" ${s}/><path d="M122 168 L176 168" ${s}/><rect x="224" y="150" width="54" height="62" ${s}/><path d="M224 168 L278 168" ${s}/><path d="M162 150 L162 168" ${d}/>`
        : `<rect x="226" y="150" width="50" height="58" ${s}/>`;
      return `${back ? `<path d="M100 60 L300 60" ${s}/><path d="M100 96 C150 104 250 104 300 96" ${s}/><path d="M192 96 L192 424" ${d}/><path d="M208 96 L208 424" ${d}/>` : `<path d="M158 46 L168 88 L198 68 Z" ${s}/><path d="M242 46 L232 88 L202 68 Z" ${s}/>
        <path d="M200 68 L200 424" ${s}/><path d="M206 68 L206 424" ${d}/>
        ${[100, 150, 200, 250, 300, 350, 400].map((y) => `<circle cx="196" cy="${y}" r="3" ${s}/>`).join('')}${pockets}`}
        <path d="M300 60 C296 110 302 160 306 190" ${s}/><path d="M100 60 C104 110 98 160 94 190" ${s}/>
        <path d="M366 340 L330 348" ${s}/><path d="M34 340 L70 348" ${s}/><path d="M94 414 L306 414" ${d}/>`;
    }
    case 'coverall':
      return `${back ? '' : `<path d="M168 24 L178 58 L198 40 Z" ${s}/><path d="M232 24 L222 58 L202 40 Z" ${s}/><path d="M200 40 L200 262" ${s}/><path d="M206 40 L206 250" ${d}/>`}
        <path d="M112 214 L288 214" ${s}/>
        <rect x="112" y="150" width="176" height="12" fill="#C8CBCE" stroke="${line}" stroke-width="1"/>
        <path d="M300 186 L323 182 L325 194 L302 198 Z" fill="#C8CBCE" stroke="${line}" stroke-width="1"/>
        <path d="M100 186 L77 182 L75 194 L98 198 Z" fill="#C8CBCE" stroke="${line}" stroke-width="1"/>
        <path d="M107 370 L193 370 L192 382 L107 382 Z" fill="#C8CBCE" stroke="${line}" stroke-width="1"/>
        <path d="M207 370 L293 370 L293 382 L208 382 Z" fill="#C8CBCE" stroke="${line}" stroke-width="1"/>
        <path d="M280 34 C284 70 286 110 288 142" ${s}/><path d="M120 34 C116 70 114 110 112 142" ${s}/>`;
    case 'tote':
      return `<path d="M96 166 L304 166" ${d}/><path d="M88 420 L312 420" ${d}/>`;
    default: return '';
  }
}

function toteHandles(fill, line) {
  const h = (a, b) => `M${a} 152 C${a} 52 ${b} 52 ${b} 152`;
  return [h(128, 186), h(214, 272)].map((p) => `<path d="${p}" fill="none" stroke="${line}" stroke-width="15" stroke-linecap="butt"/><path d="${p}" fill="none" stroke="${fill}" stroke-width="12"/>`).join('');
}

function decoration(method, zone, ink, uid) {
  if (!method || method === 'none' || !zone) return '';
  const { x, y, w, h } = zone;
  if (method === 'screen') {
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${uid}-hatch)" stroke="${ink}" stroke-width="1.6"/>`;
  }
  if (method === 'dtf') {
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${uid}-cmyk)" stroke="${ink}" stroke-width="1.2"/>`;
  }
  // embroidery: satin stitch rows
  const rows = Math.max(3, Math.floor(h / 6));
  let p = '';
  for (let i = 1; i < rows; i++) { const yy = y + (h / rows) * i; p += `M${x + 4} ${yy.toFixed(1)} L${x + w - 4} ${yy.toFixed(1)} `; }
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${ink}" stroke-width="1.4" stroke-dasharray="2 2"/><path d="${p}" stroke="${ink}" stroke-width="1.6" stroke-dasharray="5 2"/>`;
}

/**
 * garmentSvg(type, { colour, method, placements, dims, view, title, measure, id })
 *  dims: { chest, length } in cm, drawn as dimension lines when measure !== false
 */
export function garmentSvg(type = 'tee', o = {}) {
  const b = BLOCKS[type] || BLOCKS.tee;
  const fill = o.colour || '#F3F3EF';
  const dark = isDark(fill);
  const line = '#121416';
  const detail = dark ? 'rgba(255,255,255,.72)' : 'rgba(18,20,22,.78)';
  const ink = dark ? '#F3F3EF' : '#1F3FD1';
  const back = o.view === 'back';
  const uid = o.id || 'g' + Math.random().toString(36).slice(2, 7);
  const zones = (o.placements || []).filter((p) => (ZONES[p]?.back || false) === back).map((p) => {
    if (type === 'tote') return p === 'sleeve' ? null : { x: 132, y: 220, w: 136, h: 150 };
    if (type === 'coverall' && p === 'chest') return { x: 222, y: 70, w: 44, h: 40 };
    if (type === 'coverall' && p === 'front') return null;
    if (p === 'sleeve' && ['hoodie', 'shirt', 'uniform', 'coverall'].includes(type)) return { x: 318, y: 150, w: 22, h: 22 };
    return ZONES[p];
  }).filter(Boolean);
  const dims = o.dims || {};
  const measure = o.measure !== false && dims.chest;
  const dimY = b.hem + 34;
  const dimX = 398;
  const dimLines = measure ? `
    <g class="dim" stroke="#1F3FD1" fill="#1F3FD1" font-family="IBM Plex Mono, monospace" font-size="13">
      <path class="dim__ext" d="M${b.x0} ${b.chestY} L${b.x0} ${dimY + 8} M${b.x1} ${b.chestY} L${b.x1} ${dimY + 8}" stroke-width=".8" stroke-dasharray="2 3" fill="none"/>
      <path class="dim__line" d="M${b.x0} ${dimY} L${b.x1} ${dimY}" stroke-width="1.2" fill="none" marker-start="url(#${uid}-a)" marker-end="url(#${uid}-a)"/>
      <text class="dim__label" x="${(b.x0 + b.x1) / 2}" y="${dimY - 8}" text-anchor="middle" stroke="none">${type === 'tote' ? 'W' : '½ chest'} ${dims.chest} cm</text>
      <path class="dim__ext" d="M${b.hps} ${b.top} L${dimX + 8} ${b.top} M${b.x1} ${b.hem} L${dimX + 8} ${b.hem}" stroke-width=".8" stroke-dasharray="2 3" fill="none"/>
      <path class="dim__line" d="M${dimX} ${b.top} L${dimX} ${b.hem}" stroke-width="1.2" fill="none" marker-start="url(#${uid}-a)" marker-end="url(#${uid}-a)"/>
      <text class="dim__label" x="${dimX - 8}" y="${(b.top + b.hem) / 2}" text-anchor="middle" stroke="none" transform="rotate(-90 ${dimX - 8} ${(b.top + b.hem) / 2})">${type === 'tote' ? 'H' : 'Length'} ${dims.length} cm</text>
    </g>` : '';
  const hood = type === 'hoodie' ? `<path d="M150 56 C136 -6 264 -6 250 56 Z" fill="${fill}" stroke="${line}" stroke-width="2"/>` : '';
  const title = o.title ? `<title>${o.title}</title>` : '';
  return `<svg class="garment" viewBox="-16 -24 440 ${measure ? 524 : 490}" xmlns="http://www.w3.org/2000/svg" role="img"${o.title ? '' : ' aria-hidden="true"'} focusable="false">${title}
    <defs>
      <marker id="${uid}-a" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 5 L10 0 M0 5 L10 10 M5 0 L5 10" stroke="#1F3FD1" stroke-width="1.2" fill="none"/></marker>
      <pattern id="${uid}-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="${ink}" opacity=".18"/><path d="M0 0 L0 6" stroke="${ink}" stroke-width="2.4"/></pattern>
      <linearGradient id="${uid}-cmyk" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#00A3D9"/><stop offset=".35" stop-color="#E3007B"/><stop offset=".7" stop-color="#F4D400"/><stop offset="1" stop-color="#1A1B1D"/></linearGradient>
    </defs>
    ${hood}${type === 'tote' ? toteHandles(fill, line) : ''}
    <path class="garment__body" d="${b.outline}" fill="${fill}" stroke="${line}" stroke-width="2" stroke-linejoin="round"/>
    <g class="garment__detail">${details(type, detail, back)}</g>
    <path class="garment__stitch" d="${type === 'tote' ? 'M92 428 L308 428' : type === 'coverall' ? 'M112 206 L288 206' : `M${b.x0} ${b.hem - 9} L${b.x1} ${b.hem - 9}`}" fill="none" stroke="${dark ? '#F3F3EF' : '#1F3FD1'}" stroke-width="1.6" stroke-dasharray="6 4"/>
    <g class="garment__print">${zones.map((z) => decoration(o.method, z, ink, uid)).join('')}</g>
    ${dimLines}
  </svg>`;
}

export const measureFor = (chartBase, sizeLabel = 'M') => {
  const steps = { S: -1, M: 0, L: 1, XL: 2, XXL: 3 };
  const k = Object.keys(steps).find((s) => new RegExp(`^${s}\\b`).test(sizeLabel)) || 'M';
  return { chest: chartBase.chest + steps[k] * 2, length: chartBase.length + steps[k] * 2 };
};

// Rendered fabric swatch: jersey loops for knits, twill for drill and oxford, plain weave for canvas.
export function fabricSwatch(type, colour = '#F3F3EF', id = 'sw') {
  const dark = isDark(colour);
  const line = dark ? 'rgba(255,255,255,.28)' : 'rgba(18,20,22,.32)';
  const weave = ['shirt', 'uniform', 'coverall'].includes(type) ? 'twill' : type === 'tote' ? 'plain' : 'knit';
  const pat = weave === 'knit'
    ? `<pattern id="${id}-p" width="12" height="14" patternUnits="userSpaceOnUse"><path d="M1 0 C3 6 5 9 6 14 M11 0 C9 6 7 9 6 14" fill="none" stroke="${line}" stroke-width="1.4"/></pattern>`
    : weave === 'twill'
      ? `<pattern id="${id}-p" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(-30)"><path d="M0 2 H8 M0 6 H8" stroke="${line}" stroke-width="1.8"/></pattern>`
      : `<pattern id="${id}-p" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M0 2.5 H5 M5 7.5 H10" stroke="${line}" stroke-width="3"/><path d="M7.5 0 V5 M2.5 5 V10" stroke="${line}" stroke-width="3" opacity=".6"/></pattern>`;
  return `<svg class="swatchfig" viewBox="0 0 300 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>${pat}</defs><rect width="300" height="220" fill="${colour}"/><rect width="300" height="220" fill="url(#${id}-p)"/></svg>`;
}
