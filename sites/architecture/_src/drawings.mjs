// Build-time SVG drawings for the case studies. Diagrams, not survey drawings: the sun angles and
// sun paths are computed for each site's latitude; the building outlines are schematic.
const rad = Math.PI / 180;
const INK = '#ece6da', MUTED = '#a39b8c', SUN = '#e3a947', LINE = 'rgba(236,230,218,0.35)';
const f = (n) => Math.round(n * 10) / 10;

export function sectionSvg(p, jun, dec) {
  const s = p.section;
  const W = 700, H = 430, gy = 330;
  const levels = s.levels;
  const fh = Math.min(42, 200 / levels);
  const bw = s.roof === 'long' ? 360 : s.stilts ? 240 : 250;
  const x0 = (W - bw) / 2, x1 = x0 + bw;
  const base = s.stilts ? gy - 46 : gy;
  const top = base - levels * fh;
  const parts = [];
  const id = `h-${p.id}`;
  parts.push(`<defs><pattern id="${id}" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" stroke="${LINE}" stroke-width="1"/></pattern></defs>`);

  // ground or water
  if (s.stilts) {
    for (let i = 0; i < 5; i++) parts.push(`<line x1="${20 + i * 6}" y1="${gy + 6 + i * 9}" x2="${W - 20 - i * 6}" y2="${gy + 6 + i * 9}" stroke="${LINE}" stroke-dasharray="${18 - i * 3} 6"/>`);
    parts.push(`<line x1="20" y1="${gy}" x2="${W - 20}" y2="${gy}" stroke="${INK}"/><text x="24" y="${gy - 6}">Highest water</text>`);
  } else if (s.slope) {
    parts.push(`<path d="M20 ${gy - 70} L${x0} ${gy - 70} L${x0} ${gy} L${W - 20} ${gy + 30} L${W - 20} ${H - 20} L20 ${H - 20} Z" fill="url(#${id})"/>`);
    parts.push(`<path d="M20 ${gy - 70} L${x0} ${gy - 70} L${x0} ${gy} L${W - 20} ${gy + 30}" fill="none" stroke="${INK}" stroke-width="1.5"/>`);
  } else {
    parts.push(`<rect x="20" y="${gy}" width="${W - 40}" height="${H - 20 - gy}" fill="url(#${id})"/><line x1="20" y1="${gy}" x2="${W - 20}" y2="${gy}" stroke="${INK}" stroke-width="1.5"/>`);
  }

  // posts for stilts
  if (s.stilts) for (let x = x0 + 14; x < x1; x += (bw - 28) / 4) parts.push(`<line x1="${f(x)}" y1="${base}" x2="${f(x)}" y2="${gy + 44}" stroke="${INK}" stroke-width="3"/>`);

  // slabs (cut: solid poché)
  const wl = s.well ? x0 + bw * 0.38 : null, wr = s.well ? x0 + bw * 0.62 : null;
  for (let l = 0; l <= levels; l++) {
    const y = base - l * fh;
    if (l === levels && s.roof !== 'flat') continue;
    if (s.well && l > 0) {
      parts.push(`<rect x="${f(x0)}" y="${f(y - 4)}" width="${f(wl - x0)}" height="5" fill="${INK}"/><rect x="${f(wr)}" y="${f(y - 4)}" width="${f(x1 - wr)}" height="5" fill="${INK}"/>`);
    } else parts.push(`<rect x="${f(x0)}" y="${f(y - 4)}" width="${bw}" height="5" fill="${INK}"/>`);
    if (l < levels && !s.stilts) parts.push(`<text x="${f(x0 - 52)}" y="${f(y - 6)}">+${(l * 3.2).toFixed(2)}</text>`);
  }
  // walls (elevation: thin)
  parts.push(`<line x1="${x0}" y1="${base}" x2="${x0}" y2="${f(top)}" stroke="${MUTED}"/><line x1="${x1}" y1="${base}" x2="${x1}" y2="${f(top)}" stroke="${MUTED}"/>`);
  if (s.well) {
    for (let l = 0; l < levels; l++) parts.push(`<circle cx="${f((wl + wr) / 2 - 10 + (l % 2) * 20)}" cy="${f(base - l * fh - fh / 2)}" r="7" fill="none" stroke="#7d9a6a"/>`);
    parts.push(`<path d="M${f((wl + wr) / 2)} ${f(base - 10)} L${f((wl + wr) / 2)} ${f(top - 26)}" stroke="${MUTED}" stroke-dasharray="3 4" marker-end="url(#a-${p.id})"/>`);
    parts.push(`<defs><marker id="a-${p.id}" viewBox="0 0 8 8" refX="4" refY="4" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill="${MUTED}"/></marker></defs><text x="${f(wr + 6)}" y="${f(top - 16)}">warm air out</text>`);
  }
  // roof
  const ov = s.roof === 'long' ? 60 : 36;
  if (s.roof === 'flat') parts.push(`<rect x="${x0 - 20}" y="${f(top - 6)}" width="${bw + 40}" height="6" fill="${INK}"/>`);
  if (s.roof === 'mono' || s.roof === 'long') parts.push(`<path d="M${x0 - ov} ${f(top + 10)} L${x1 + ov} ${f(top - (s.roof === 'long' ? 18 : 40))}" stroke="${INK}" stroke-width="5"/>`);
  if (s.roof === 'vault') parts.push(`<path d="M${x0 - 30} ${f(base - fh * 0.6)} Q${(x0 + x1) / 2} ${f(top - 130)} ${x1 + 30} ${f(base - fh * 0.6)}" fill="none" stroke="${INK}" stroke-width="5"/>`);
  // louvres on both faces
  if (s.louvres) for (let l = 0; l < levels; l++) for (let k = 0; k < 4; k++) {
    const y = base - l * fh - fh + 8 + k * ((fh - 12) / 4);
    parts.push(`<line x1="${x0 - 10}" y1="${f(y)}" x2="${x0 - 2}" y2="${f(y + 5)}" stroke="${INK}"/><line x1="${x1 + 2}" y1="${f(y + 5)}" x2="${x1 + 10}" y2="${f(y)}" stroke="${INK}"/>`);
  }
  // sun rays: June from the north (left), December from the south (right)
  const ray = (elev, fromLeft, label, ty) => {
    const tx = fromLeft ? x0 + 6 : x1 - 6;
    const yy = base - fh * Math.min(levels, 2) + 6;
    const len = 300;
    const dx = Math.cos(elev * rad) * len, dy = Math.sin(elev * rad) * len;
    const sx = fromLeft ? tx - dx : tx + dx, sy = yy - dy;
    return `<line x1="${f(sx)}" y1="${f(sy)}" x2="${f(tx)}" y2="${f(yy)}" stroke="${SUN}" stroke-dasharray="6 5"/><circle cx="${f(sx)}" cy="${f(sy)}" r="5" fill="${SUN}"/><text x="${fromLeft ? 24 : W - 24}" y="${ty}" text-anchor="${fromLeft ? 'start' : 'end'}" style="fill:${SUN}">${label}</text>`;
  };
  parts.push(ray(jun, true, `21 June, noon, ${jun}°`, 24), ray(dec, false, `21 December, noon, ${dec}°`, 24));
  parts.push(`<text x="24" y="${H - 6}">N</text><text x="${W - 24}" y="${H - 6}" text-anchor="end">S</text>`);
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Schematic section of ${p.title} with the noon sun at ${jun} degrees in June and ${dec} degrees in December">${parts.join('')}</svg>`;
}

function sunAt(lat, decl, hourAngle) {
  const phi = lat * rad, d = decl * rad, h = hourAngle * rad;
  const el = Math.asin(Math.sin(phi) * Math.sin(d) + Math.cos(phi) * Math.cos(d) * Math.cos(h)) / rad;
  let az = Math.atan2(Math.sin(h), Math.cos(h) * Math.sin(phi) - Math.tan(d) * Math.cos(phi)) / rad + 180;
  return { el, az: (az + 360) % 360 };
}

export function sunPathSvg(p) {
  const W = 420, R = 170, cx = W / 2, cy = W / 2;
  const pt = ({ el, az }) => { const r = ((90 - el) / 90) * R; return [cx + r * Math.sin(az * rad), cy - r * Math.cos(az * rad)]; };
  const parts = [];
  for (const e of [0, 30, 60]) parts.push(`<circle cx="${cx}" cy="${cy}" r="${f(((90 - e) / 90) * R)}" fill="none" stroke="${e ? LINE : MUTED}"${e ? ' stroke-dasharray="2 4"' : ''}/>`);
  parts.push(`<line x1="${cx}" y1="${cy - R - 8}" x2="${cx}" y2="${cy + R + 8}" stroke="${LINE}"/><line x1="${cx - R - 8}" y1="${cy}" x2="${cx + R + 8}" y2="${cy}" stroke="${LINE}"/>`);
  parts.push(`<text x="${cx}" y="${cy - R - 14}" text-anchor="middle">N</text><text x="${cx}" y="${cy + R + 22}" text-anchor="middle">S</text><text x="${cx + R + 14}" y="${cy + 4}">E</text><text x="${cx - R - 14}" y="${cy + 4}" text-anchor="end">W</text>`);
  parts.push(`<text x="${cx + 4}" y="${f(cy - (60 / 90) * R) - 4}">30°</text><text x="${cx + 4}" y="${f(cy - (30 / 90) * R) - 4}">60°</text>`);
  const paths = [[23.44, 'June'], [0, 'March, September'], [-23.44, 'December']];
  for (const [decl, name] of paths) {
    const pts = [];
    for (let h = -110; h <= 110; h += 2.5) { const s = sunAt(p.lat, decl, h); if (s.el > 0) pts.push(pt(s)); }
    parts.push(`<polyline points="${pts.map(([x, y]) => `${f(x)},${f(y)}`).join(' ')}" fill="none" stroke="${SUN}" stroke-width="${decl ? 1.5 : 1}"${decl ? '' : ' stroke-dasharray="5 4"'}/>`);
    for (const hr of [9, 12, 15]) { const [x, y] = pt(sunAt(p.lat, decl, (hr - 12) * 15)); parts.push(`<circle cx="${f(x)}" cy="${f(y)}" r="3" fill="${SUN}"/>`); }
    const [lx, ly] = pt(sunAt(p.lat, decl, 0));
    parts.push(`<text x="${f(lx + 8)}" y="${f(ly + (decl > 0 ? -6 : 14))}" style="fill:${SUN}">${name}</text>`);
  }
  parts.push(`<rect x="${cx - 18}" y="${cy - 10}" width="36" height="20" fill="${INK}" opacity="0.9"/>`);
  return `<svg viewBox="-20 -20 ${W + 40} ${W + 40}" role="img" aria-label="Sun path diagram for ${p.title} at latitude ${Math.abs(p.lat).toFixed(1)} degrees south, with dots at 9:00, noon and 15:00">${parts.join('')}</svg>`;
}
