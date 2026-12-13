// Generates the honest generative artworks for Galeri Sela (fictional) as SVG files.
import fs from 'node:fs';
import path from 'node:path';
const out = process.argv[2];
fs.mkdirSync(out, { recursive: true });

let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const r = (a, b) => a + (b - a) * rnd();
const f = (n) => Math.round(n * 10) / 10;

const grain = (id, op = 0.18, freq = 0.9) => `
  <filter id="${id}" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="2" seed="3" result="n"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 ${op} 0"/>
    <feComposite in2="SourceGraphic" operator="in"/>
    <feBlend in2="SourceGraphic" mode="multiply"/>
  </filter>`;
const rough = (id, freq = 0.012, scale = 26, s = 2) => `
  <filter id="${id}" x="-5%" y="-5%" width="110%" height="110%">
    <feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="3" seed="${s}" result="t"/>
    <feDisplacementMap in="SourceGraphic" in2="t" scale="${scale}" xChannelSelector="R" yChannelSelector="G"/>
  </filter>`;
const svg = (w, h, defs, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><defs>${defs}</defs>${body}</svg>`;
const write = (name, s) => { fs.writeFileSync(path.join(out, name), s); console.log(name, (s.length / 1024).toFixed(1) + 'KB'); };

// a01 Sawah sesudah hujan, 120 x 150
{
  const W = 1200, H = 1500; let b = `<rect width="${W}" height="${H}" fill="#cfd6d1"/>`;
  b += `<g filter="url(#ro)">`;
  b += `<rect x="-40" y="0" width="${W + 80}" height="380" fill="#d9ddd6"/>`;
  b += `<rect x="-40" y="300" width="${W + 80}" height="70" fill="#9fa99b"/>`;
  b += `<path d="M-40 370 Q 200 330 420 362 T 820 350 T 1240 360 V 420 H -40Z" fill="#33452f"/>`;
  let y = 420; const greens = ['#5f7d43', '#7e9a52', '#9fb36a', '#6b8a4b', '#b8c37e', '#4e6b3c', '#8ea65c'];
  let i = 0;
  while (y < H + 40) {
    const h = 40 + (y - 420) * 0.09 + r(0, 30);
    const c = greens[i++ % greens.length];
    b += `<path d="M-40 ${f(y)} L ${W + 40} ${f(y + r(-14, 14))} V ${f(y + h)} H -40Z" fill="${c}"/>`;
    if (rnd() > 0.35) b += `<path d="M ${f(r(-40, 500))} ${f(y + h * 0.55)} l ${f(r(300, 800))} ${f(r(-8, 8))} l 0 ${f(h * 0.16)} l ${f(-r(300, 800))} 0Z" fill="#dfe5de" opacity="0.85"/>`;
    y += h;
  }
  b += `</g><rect width="${W}" height="${H}" fill="#fff" filter="url(#gr)" opacity="1" style="mix-blend-mode:multiply"/>`;
  write('a01.svg', svg(W, H, rough('ro', 0.008, 34, 5) + grain('gr', 0.22), b));
}
// a02 Kemarau, 100 x 100
{
  const W = 1000, H = 1000;
  let b = `<rect width="${W}" height="${H}" fill="#7e3a1c"/><g filter="url(#ro)">`;
  b += `<rect x="70" y="70" width="860" height="470" fill="#c9792f"/>`;
  b += `<rect x="70" y="580" width="860" height="350" fill="#a14f22"/>`;
  b += `<rect x="70" y="545" width="860" height="22" fill="#e2b46a" opacity="0.8"/>`;
  b += `<circle cx="690" cy="300" r="70" fill="#efd3a0"/></g>`;
  b += `<rect width="${W}" height="${H}" fill="#fff" filter="url(#gr)" style="mix-blend-mode:multiply"/>`;
  write('a02.svg', svg(W, H, rough('ro', 0.02, 22, 9) + grain('gr', 0.25), b));
}
// a03 Merapi, jam biru, 160 x 110
{
  const W = 1600, H = 1100;
  let defs = `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#121a3d"/><stop offset=".55" stop-color="#2d3f78"/><stop offset="1" stop-color="#8090b8"/></linearGradient>`;
  let b = `<rect width="${W}" height="${H}" fill="url(#sky)"/><g filter="url(#ro)">`;
  b += `<path d="M 640 760 C 760 520, 820 340, 870 300 C 900 290, 930 300, 950 320 C 1010 420, 1120 600, 1300 760 Z" fill="#46557f"/>`;
  b += `<path d="M 880 300 C 860 220, 930 170, 900 90 C 890 60, 960 40, 1000 30" stroke="#c9cfe0" stroke-width="60" fill="none" opacity="0.35" stroke-linecap="round" filter="url(#bl)"/>`;
  b += `<path d="M -40 720 Q 300 690 640 740 T 1300 750 T 1640 720 V 1140 H -40 Z" fill="#1a2236"/>`;
  b += `<path d="M -40 860 Q 500 820 900 870 T 1640 850 V 1140 H -40 Z" fill="#0f1524"/></g>`;
  for (let i = 0; i < 26; i++) b += `<circle cx="${f(r(60, 1540))}" cy="${f(r(800, 1040))}" r="${f(r(2, 4.5))}" fill="#f3d38a" opacity="${f(r(0.5, 1))}"/>`;
  b += `<rect width="${W}" height="${H}" fill="#fff" filter="url(#gr)" style="mix-blend-mode:multiply"/>`;
  write('a03.svg', svg(W, H, defs + rough("ro", 0.01, 30, 4) + grain("gr", 0.28) + `<filter id="bl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="18"/></filter>`, b));
}
// a04 Garis pantai, studi 7, 42 x 56 (ink on daluang bark paper)
{
  const W = 840, H = 1120;
  let b = `<rect width="${W}" height="${H}" fill="#e6dcc4"/><rect width="${W}" height="${H}" fill="#fff" filter="url(#fib)" style="mix-blend-mode:multiply"/><g filter="url(#ro)" fill="none" stroke="#17161a" stroke-linecap="round">`;
  let y = 250;
  for (let i = 0; i < 9; i++) {
    const sw = [30, 7, 3, 18, 2, 12, 4, 24, 3][i];
    const x0 = r(80, 160), x1 = r(680, 770);
    const a = r(-90, 90);
    b += `<path d="M ${f(x0)} ${f(y)} C ${f(x0 + 180)} ${f(y + a)}, ${f(x1 - 260)} ${f(y - a)}, ${f(x1)} ${f(y + r(-12, 12))}" stroke-width="${sw}" opacity="${f(r(0.7, 0.95))}"/>`;
    y += r(48, 92);
  }
  b += `</g>`;
  const fib = `<filter id="fib"><feTurbulence type="fractalNoise" baseFrequency="0.004 0.12" numOctaves="3" seed="11" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0.55  0 0 0 0 0.45  0 0 0 0 0.3  0 0 0 0.35 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>`;
  write('a04.svg', svg(W, H, rough('ro', 0.03, 9, 6) + fib, b));
}
// a05 Parang hujan, 105 x 210 (batik tulis)
{
  const W = 1050, H = 2100;
  const tile = `<pattern id="parang" width="150" height="150" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
    <rect width="150" height="150" fill="#ede5d3"/>
    <rect y="0" width="150" height="70" fill="#1f2b55"/>
    <path d="M 0 60 C 10 10, 60 10, 60 35 C 60 55, 30 55, 30 40" stroke="#ede5d3" stroke-width="7" fill="none"/>
    <path d="M 75 60 C 85 10, 135 10, 135 35 C 135 55, 105 55, 105 40" stroke="#ede5d3" stroke-width="7" fill="none"/>
    <path d="M 0 12 H 150" stroke="#6b3e22" stroke-width="5"/>
    <rect y="84" width="150" height="10" fill="#6b3e22"/>
    <g fill="#6b3e22"><path d="M 37 115 l 12 12 l -12 12 l -12 -12 Z"/><path d="M 112 115 l 12 12 l -12 12 l -12 -12 Z"/></g>
    <rect y="146" width="150" height="4" fill="#1f2b55"/>
  </pattern>`;
  const crackle = `<filter id="cr"><feTurbulence type="turbulence" baseFrequency="0.018" numOctaves="2" seed="21" result="t"/><feColorMatrix in="t" type="matrix" values="0 0 0 0 0.12  0 0 0 0 0.17  0 0 0 0 0.33  -2.2 0 0 0 0.34"/><feComposite in2="SourceGraphic" operator="in"/></filter>`;
  let b = `<g filter="url(#ro)"><rect width="${W}" height="${H}" fill="url(#parang)"/></g>`;
  b += `<rect x="0" y="0" width="${W}" height="70" fill="#6b3e22"/><rect x="0" y="${H - 70}" width="${W}" height="70" fill="#6b3e22"/>`;
  b += `<rect width="${W}" height="${H}" fill="#fff" filter="url(#cr)"/>`;
  b += `<rect width="${W}" height="${H}" fill="#fff" filter="url(#gr)" style="mix-blend-mode:multiply"/>`;
  write('a05.svg', svg(W, H, tile + crackle + rough('ro', 0.02, 6, 3) + grain('gr', 0.15), b));
}
// a06 Kawung, malam, 90 x 90
{
  const W = 900, H = 900;
  const petal = (cx, cy, rot) => `<g transform="translate(${cx} ${cy}) rotate(${rot})"><ellipse rx="30" ry="15" fill="#e3d7bb"/><ellipse rx="19" ry="7" fill="none" stroke="#162048" stroke-width="2.5"/><circle r="3.5" fill="#7a4524"/></g>`;
  const tile = `<pattern id="kw" width="100" height="100" patternUnits="userSpaceOnUse">
    <rect width="100" height="100" fill="#162048"/>
    ${petal(25, 25, 45)}${petal(75, 25, -45)}${petal(25, 75, -45)}${petal(75, 75, 45)}
    <circle cx="50" cy="50" r="5" fill="#7a4524"/><circle cx="0" cy="0" r="5" fill="#7a4524"/><circle cx="100" cy="0" r="5" fill="#7a4524"/><circle cx="0" cy="100" r="5" fill="#7a4524"/><circle cx="100" cy="100" r="5" fill="#7a4524"/>
  </pattern>`;
  let b = `<rect width="${W}" height="${H}" fill="#162048"/><g filter="url(#ro)"><rect x="50" y="50" width="800" height="800" fill="url(#kw)"/></g>`;
  b += `<rect x="50" y="50" width="800" height="800" fill="none" stroke="#7a4524" stroke-width="10"/>`;
  b += `<rect width="${W}" height="${H}" fill="#fff" filter="url(#gr)" style="mix-blend-mode:multiply"/>`;
  write('a06.svg', svg(W, H, tile + rough('ro', 0.025, 5, 8) + grain('gr', 0.2), b));
}
// a11 vessel, Kasongan terracotta, 24 x 32 cm
{
  const W = 480, H = 640;
  const defs = `<linearGradient id="clay" x1="0" x2="1"><stop offset="0" stop-color="#5e2c18"/><stop offset=".32" stop-color="#a65a36"/><stop offset=".45" stop-color="#c27a52"/><stop offset=".75" stop-color="#874325"/><stop offset="1" stop-color="#4c2312"/></linearGradient>
  <radialGradient id="sh" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>`;
  const body = `M 190 40 L 290 40 C 292 70, 300 90, 330 120 C 420 200, 470 330, 440 460 C 420 560, 340 610, 300 630 L 180 630 C 140 610, 60 560, 40 460 C 10 330, 60 200, 150 120 C 180 90, 188 70, 190 40 Z`;
  let b = `<ellipse cx="240" cy="632" rx="180" ry="10" fill="url(#sh)"/><g filter="url(#gr)"><path d="${body}" fill="url(#clay)"/></g>`;
  b += `<path d="M 190 40 L 290 40" stroke="#3d1c0e" stroke-width="8" stroke-linecap="round"/>`;
  b += `<path d="M 60 330 C 160 350, 320 350, 425 330" stroke="#4c2312" stroke-width="2" fill="none" opacity=".6"/>`;
  b += `<path d="M 165 170 C 120 240, 110 330, 130 420" stroke="#e7b08a" stroke-width="14" fill="none" opacity=".25" stroke-linecap="round"/>`;
  write('a11.svg', svg(W, H, defs + grain('gr', 0.3, 0.7), b));
}
// a12 moon jar, ash glaze, 36 x 38 cm
{
  const W = 720, H = 760;
  const defs = `<radialGradient id="gl" cx=".38" cy=".35" r=".75"><stop offset="0" stop-color="#f4f1ea"/><stop offset=".6" stop-color="#dcd6c8"/><stop offset="1" stop-color="#a9a293"/></radialGradient>
  <radialGradient id="sh" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".25"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
  <filter id="sp"><feTurbulence type="fractalNoise" baseFrequency="0.35" numOctaves="1" seed="4" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0.3  0 0 0 0 0.28  0 0 0 0 0.25  0 0 0 14 -8.9"/><feComposite in2="SourceGraphic" operator="in"/></filter>`;
  const body = `M 250 30 L 470 30 C 470 60, 480 70, 520 90 C 680 160, 720 330, 690 450 C 660 580, 560 700, 470 735 L 250 735 C 160 700, 50 580, 30 450 C 5 330, 45 160, 200 90 C 240 70, 250 60, 250 30 Z`;
  let b = `<ellipse cx="360" cy="740" rx="250" ry="12" fill="url(#sh)"/><path d="${body}" fill="url(#gl)"/><path d="${body}" fill="#fff" filter="url(#sp)" opacity=".7"/>`;
  b += `<path d="M 40 400 C 200 430, 520 430, 690 395" stroke="#bdb5a4" stroke-width="3" fill="none"/>`;
  b += `<path d="M 300 300 C 320 420, 300 560, 330 700" stroke="#8f8a6b" stroke-width="22" fill="none" opacity=".18" stroke-linecap="round"/>`;
  write('a12.svg', svg(W, H, defs, b));
}
