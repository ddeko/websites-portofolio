// Generative packshots: frosted glass bottles drawn as SVG (honest generative art, no fake photos).
// Pure function, no DOM: used by the build script to write /assets/beauty/p-*.svg.

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

function defs(id, c) {
  return `<defs>
  <linearGradient id="${id}g" x1="0" x2="1">
    <stop offset="0" stop-color="#fff" stop-opacity=".75"/>
    <stop offset=".18" stop-color="${c.liquid}" stop-opacity=".55"/>
    <stop offset=".55" stop-color="${c.liquid}" stop-opacity=".78"/>
    <stop offset=".86" stop-color="${c.deep}" stop-opacity=".85"/>
    <stop offset="1" stop-color="#fff" stop-opacity=".6"/>
  </linearGradient>
  <linearGradient id="${id}l" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${c.liquid}" stop-opacity=".25"/>
    <stop offset="1" stop-color="${c.deep}" stop-opacity=".95"/>
  </linearGradient>
  <linearGradient id="${id}c" x1="0" x2="1">
    <stop offset="0" stop-color="${c.cap}"/>
    <stop offset=".35" stop-color="#fff" stop-opacity=".55"/>
    <stop offset=".5" stop-color="${c.cap}"/>
    <stop offset="1" stop-color="#0f2a1f" stop-opacity=".9"/>
  </linearGradient>
  <radialGradient id="${id}s" cx=".5" cy=".5" r=".5">
    <stop offset="0" stop-color="#0f2a1f" stop-opacity=".32"/>
    <stop offset="1" stop-color="#0f2a1f" stop-opacity="0"/>
  </radialGradient>
</defs>`;
}

const shine = (x, y, h) => `<rect x="${x}" y="${y}" width="9" height="${h}" rx="4.5" fill="#fff" opacity=".55"/><rect x="${x + 16}" y="${y + 10}" width="3" height="${h * 0.6}" rx="1.5" fill="#fff" opacity=".35"/>`;
const label = (x, y, w, h, c) => `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#f4f7f2" opacity=".9"/>
  <text x="${x + w / 2}" y="${y + h * 0.42}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="${Math.min(22, w / 4.4)}" fill="#0f2a1f" letter-spacing="-.4">embun</text>
  <text x="${x + w / 2}" y="${y + h * 0.72}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="${Math.min(9.5, w / 11.5)}" fill="#3b5547" letter-spacing=".5">${esc(c.short.toUpperCase())}</text>
  <rect x="${x + w / 2 - 6}" y="${y + h * 0.82}" width="12" height="3" rx="1.5" fill="${c.deep}"/></g>`;

const forms = {
  pump: (id, c) => `<ellipse cx="200" cy="452" rx="92" ry="12" fill="url(#${id}s)"/>
  <rect x="186" y="78" width="28" height="22" rx="4" fill="url(#${id}c)"/>
  <path d="M200 80 h46 a6 6 0 0 1 6 6 v6 h-52z" fill="url(#${id}c)"/>
  <rect x="172" y="98" width="56" height="58" rx="10" fill="url(#${id}c)"/>
  <rect x="122" y="150" width="156" height="300" rx="34" fill="url(#${id}g)"/>
  <rect x="132" y="232" width="136" height="210" rx="26" fill="url(#${id}l)"/>
  ${label(150, 270, 100, 92, c)}${shine(138, 172, 250)}`,
  dropper: (id, c) => `<ellipse cx="200" cy="452" rx="74" ry="11" fill="url(#${id}s)"/>
  <path d="M186 96 q14 -30 28 0 v52 h-28z" fill="${c.cap}" opacity=".95"/>
  <rect x="172" y="146" width="56" height="54" rx="6" fill="url(#${id}c)"/>
  <rect x="140" y="196" width="120" height="254" rx="18" fill="url(#${id}g)"/>
  <rect x="150" y="246" width="100" height="196" rx="12" fill="url(#${id}l)"/>
  <rect x="196" y="200" width="8" height="210" rx="4" fill="#fff" opacity=".35"/>
  ${label(156, 300, 88, 88, c)}${shine(150, 214, 220)}`,
  toner: (id, c) => `<ellipse cx="200" cy="452" rx="80" ry="11" fill="url(#${id}s)"/>
  <rect x="166" y="92" width="68" height="70" rx="10" fill="url(#${id}c)"/>
  <rect x="134" y="156" width="132" height="294" rx="22" fill="url(#${id}g)"/>
  <rect x="144" y="196" width="112" height="246" rx="16" fill="url(#${id}l)"/>
  ${label(152, 276, 96, 96, c)}${shine(144, 172, 260)}`,
  tube: (id, c) => `<ellipse cx="200" cy="452" rx="70" ry="10" fill="url(#${id}s)"/>
  <path d="M136 96 h128 l-12 260 q-2 22 -24 22 h-56 q-22 0 -24 -22z" fill="url(#${id}g)"/>
  <rect x="134" y="86" width="132" height="16" rx="3" fill="${c.deep}" opacity=".55"/>
  <rect x="160" y="376" width="80" height="74" rx="12" fill="url(#${id}c)"/>
  ${label(156, 190, 88, 92, c)}${shine(150, 112, 220)}`,
  jar: (id, c) => `<ellipse cx="200" cy="452" rx="112" ry="13" fill="url(#${id}s)"/>
  <rect x="104" y="246" width="192" height="70" rx="16" fill="url(#${id}c)"/>
  <rect x="96" y="304" width="208" height="146" rx="34" fill="url(#${id}g)"/>
  <rect x="108" y="332" width="184" height="108" rx="26" fill="url(#${id}l)"/>
  ${label(150, 336, 100, 84, c)}${shine(110, 318, 110)}`,
  wand: (id, c) => `<ellipse cx="200" cy="452" rx="52" ry="9" fill="url(#${id}s)"/>
  <rect x="172" y="70" width="56" height="170" rx="12" fill="url(#${id}c)"/>
  <rect x="166" y="236" width="68" height="214" rx="14" fill="url(#${id}g)"/>
  <rect x="174" y="252" width="52" height="190" rx="10" fill="url(#${id}l)"/>
  <rect x="176" y="330" width="48" height="74" rx="5" fill="#f4f7f2" opacity=".9"/>
  <text x="200" y="372" text-anchor="middle" font-family="Georgia, serif" font-size="13" fill="#0f2a1f">embun</text>
  ${shine(172, 250, 180)}`,
  flask: (id, c) => `<ellipse cx="200" cy="452" rx="96" ry="12" fill="url(#${id}s)"/>
  <rect x="180" y="90" width="40" height="70" rx="8" fill="url(#${id}c)"/>
  <path d="M182 156 h36 v36 q78 30 78 120 v90 q0 48 -48 48 h-96 q-48 0 -48 -48 v-90 q0 -90 78 -120z" fill="url(#${id}g)"/>
  <path d="M116 300 q8 -50 84 -50 q76 0 84 50 v100 q0 38 -38 38 h-92 q-38 0 -38 -38z" fill="url(#${id}l)"/>
  ${label(150, 300, 100, 90, c)}${shine(120, 236, 170)}`,
};

/** c: { form, liquid, deep, cap, short } */
export function packshot(c, id = 'p') {
  const body = forms[c.form](id, c);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" width="400" height="500">${defs(id, c)}${body}</svg>`;
}

/** Bundles: several bottles, scaled and overlapped. */
export function bundleShot(list, id = 'b') {
  const n = list.length;
  const parts = list.map((c, i) => {
    const s = 0.56;
    const x = 200 - 200 * s + (i - (n - 1) / 2) * 78;
    const y = 500 - 500 * s - 16 + (i % 2) * 14;
    const inner = forms[c.form](`${id}${i}`, c);
    return `${defs(`${id}${i}`, c)}<g transform="translate(${x} ${y}) scale(${s})">${inner}</g>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" width="400" height="500">${parts.join('')}</svg>`;
}
