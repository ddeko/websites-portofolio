// Terang: one driver, the hour of the sun over Indonesia (WIB), fanned out to every visual.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { Renderer, Program, Mesh, Triangle } from 'ogl';

gsap.registerPlugin(ScrollTrigger);
const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
root.classList.add('js');
// Coarse pointer, few cores or Save-Data: lighter shader, lower DPR, slower counters.
const low = matchMedia('(pointer: coarse)').matches || (navigator.hardwareConcurrency || 8) <= 4 || !!(navigator.connection && navigator.connection.saveData);

/* ---------------- model (illustrative fleet) ---------------- */
const wrap24 = (h) => ((h % 24) + 24) % 24;
const elev = (h) => Math.sin((Math.PI * (wrap24(h) - 6)) / 12);
const irr = (h) => { const s = elev(h); return s > 0 ? Math.pow(s, 1.2) : 0; };
const SOLAR_MWP = 212, HYDRO = 23.6, STORE_MWH = 180;
const SOC = [[0, 0.52], [6, 0.24], [8.5, 0.26], [15, 0.95], [18, 0.9], [24, 0.52]];
const sstep = (t) => t * t * (3 - 2 * t);
function soc(h) {
  h = wrap24(h);
  for (let i = 0; i < SOC.length - 1; i++) {
    const [a, va] = SOC[i], [b, vb] = SOC[i + 1];
    if (h <= b) return va + (vb - va) * sstep((h - a) / (b - a));
  }
  return SOC[0][1];
}
const solar = (h) => SOLAR_MWP * 0.81 * irr(h);
const hydro = (h) => HYDRO + 0.8 * Math.sin(h * 0.9);
const batt = (h) => (-(soc(h + 0.02) - soc(h - 0.02)) / 0.04) * STORE_MWH; // + discharging
const CUM = new Float32Array(1441);
for (let i = 1; i <= 1440; i++) { const h = (i - 0.5) / 60; CUM[i] = CUM[i - 1] + (solar(h) + hydro(h)) / 60; }
const energyToday = (h) => CUM[Math.max(0, Math.min(1440, Math.floor(wrap24(h) * 60)))];

/* ---------------- palette across the day ---------------- */
const hex = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const STOPS = [
  [5.6, '#f3e6e4', '#e8613f', '#a9a6d8'],
  [7, '#f7ece6', '#ee7a3c', '#b9c7e6'],
  [9.5, '#f1f5f8', '#f39c1a', '#93b5e8'],
  [12, '#f5f8fb', '#f5b400', '#7fa8ea'],
  [15, '#f4f5f2', '#f2a12a', '#8fb0e0'],
  [17, '#f7ebdf', '#e8823a', '#c0b2d6'],
  [18.5, '#f3e2dc', '#d9573a', '#a59ad0'],
].map(([h, g, s, c]) => [h, hex(g), hex(s), hex(c)]);
const NIGHT = { ground: hex('#101a2f'), sun: hex('#f0b35a'), cool: hex('#2b3f73') };
const isNight = (h) => { h = wrap24(h); return h < 5.6 || h > 18.5; };
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
function palette(h) {
  h = wrap24(h);
  if (isNight(h)) return NIGHT;
  for (let i = 0; i < STOPS.length - 1; i++) {
    const a = STOPS[i], b = STOPS[i + 1];
    if (h <= b[0]) { const t = sstep((h - a[0]) / (b[0] - a[0])); return { ground: mix(a[1], b[1], t), sun: mix(a[2], b[2], t), cool: mix(a[3], b[3], t) }; }
  }
  const l = STOPS[STOPS.length - 1];
  return { ground: l[1], sun: l[2], cool: l[3] };
}
const css = (c) => `rgb(${c.map(Math.round).join(' ')})`;
const fmtT = (h) => { h = wrap24(h); const m = Math.floor(h * 60) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
const fmt = (n, d = 0) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

/* ---------------- state ---------------- */
function nowWIB() {
  try {
    const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
    return (+p.find((x) => x.type === 'hour').value % 24) + +p.find((x) => x.type === 'minute').value / 60;
  } catch { return 10.5; }
}
const body = document.body;
const pin = body.dataset.pin != null ? +body.dataset.pin : null;
let stored = null;
try { stored = sessionStorage.getItem('terang-hour'); } catch {}
let live = false;
function initialHour() {
  if (pin != null) return pin;
  if (stored != null && !Number.isNaN(+stored)) return +stored;
  const n = nowWIB();
  if (n >= 6.75 && n <= 17.25) { live = true; return n; }
  return body.dataset.hour ? +body.dataset.hour : 10.5;
}
const state = { h: initialHour(), playing: !reduce && pin == null, lastApplied: -99 };
addEventListener('pagehide', () => { if (pin == null) try { sessionStorage.setItem('terang-hour', String(state.h)); } catch {} });

/* ---------------- shader (irradiance field) ---------------- */
const FRAG = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform float uTime, uIrr, uNight;
uniform vec2 uRes, uSun, uMouse;
uniform vec3 uGround, uSunC, uCool, uInk;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y); }
float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++){ v += a * noise(p); p *= 2.03; a *= 0.5; } return v; }
void main(){
  float asp = uRes.x / uRes.y;
  vec2 p = vec2(vUv.x * asp, vUv.y);
  vec2 s = vec2(uSun.x * asp, uSun.y) + (uMouse - 0.5) * vec2(asp, 1.0) * 0.035;
  float d = distance(p, s);
  float cl = fbm(p * 1.35 + vec2(uTime * 0.018, uTime * 0.006));
  float cloud = smoothstep(0.45, 0.85, cl);
  float field = uIrr * exp(-d * 1.2) * (1.0 - 0.45 * cloud);
  vec3 sky = mix(uGround, uCool, clamp(1.0 - vUv.y * 1.4, 0.0, 1.0) * 0.16);
  vec3 col = mix(sky, uSunC, clamp(field * 0.5, 0.0, 1.0));
  float dd = d + 0.05 * (cl - 0.5);
  float v = 14.0 * uIrr * exp(-dd * 1.2);
  float grad = max(1.2 * v / uRes.y, 1e-5);
  float f = fract(v);
  float px = min(f, 1.0 - f) / grad;
  float line = (1.0 - smoothstep(0.4, 1.4, px)) * smoothstep(0.6, 2.0, v);
  col = mix(col, uInk, line * 0.13);
  float star = step(0.9975, hash(floor(vUv * uRes / 3.0))) * uNight * (0.6 + 0.4 * sin(uTime * 2.0 + vUv.x * 40.0));
  col += star * 0.35;
  col += (hash(vUv * uRes + fract(uTime)) - 0.5) * 0.016;
  gl_FragColor = vec4(col, 1.0);
}`;
let gl = null;
function initGL() {
  if (reduce) return;
  if (navigator.connection && navigator.connection.saveData) return;
  const host = $('#gl');
  if (!host) return;
  try {
    const test = document.createElement('canvas');
    if (!(test.getContext('webgl2') || test.getContext('webgl'))) return;
    const renderer = new Renderer({ dpr: low ? 0.5 : Math.min(devicePixelRatio, 1.5), alpha: false, antialias: false });
    const ctx = renderer.gl;
    ctx.canvas.setAttribute('aria-hidden', 'true');
    host.appendChild(ctx.canvas);
    const uniforms = {
      uTime: { value: 0 }, uIrr: { value: 0.8 }, uNight: { value: 0 },
      uRes: { value: [innerWidth, innerHeight] }, uSun: { value: [0.5, 0.8] }, uMouse: { value: [0.5, 0.5] },
      uGround: { value: [0.96, 0.97, 0.98] }, uSunC: { value: [0.96, 0.7, 0] }, uCool: { value: [0.5, 0.65, 0.9] }, uInk: { value: [0.055, 0.114, 0.208] },
    };
    const program = new Program(ctx, {
      vertex: 'attribute vec2 uv; attribute vec2 position; varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position, 0.0, 1.0); }',
      fragment: low ? FRAG.replace('i < 4', 'i < 2') : FRAG, uniforms, depthTest: false, depthWrite: false,
    });
    const mesh = new Mesh(ctx, { geometry: new Triangle(ctx), program });
    const resize = () => { renderer.setSize(innerWidth, innerHeight); uniforms.uRes.value = [innerWidth, innerHeight]; };
    resize();
    addEventListener('resize', resize);
    const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
    addEventListener('pointermove', (e) => { mouse.tx = e.clientX / innerWidth; mouse.ty = 1 - e.clientY / innerHeight; }, { passive: true });
    gl = { renderer, mesh, uniforms, mouse, sun: { x: 0.5, y: 0.8, tx: 0.5, ty: 0.8 } };
    root.classList.add('gl-on');
  } catch { gl = null; }
}

/* ---------------- DOM targets ---------------- */
const T = {
  time: $$('[data-time]'),
  m: $$('[data-m]'),
  clockSun: $$('[data-clock-sun]'),
  dialSun: $('[data-dial-sun]'),
  dialRays: $('[data-dial-rays]'),
  dialClip: $('[data-dial-clip]'),
  slider: $('[data-scrub]'),
  wdth: $$('[data-wdth]'),
  cols: $$('[data-col]'),
  subsolar: $('[data-subsolar]'),
  marks: $$('[data-now-x]'),
  dots: $$('[data-now-dot]'),
  battery: $$('[data-battery]'),
  bars: $$('[data-bar]'),
  flow: $$('[data-flow]'),
  people: $$('.person__ph'),
};
/* Visibility: DOM targets inside off-screen zones are skipped; a zone refreshes when it scrolls in. */
let dirty = false;
const zoneIO = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
  for (const e of entries) { e.target.__vis = e.isIntersecting; if (e.isIntersecting) dirty = true; }
}, { rootMargin: '120px 0px' }) : null;
const zoned = new Set();
for (const list of Object.values(T)) for (const el of [].concat(list || [])) {
  const z = el.closest('header, section, figure, article, .hero__stage');
  el.__z = z;
  if (z && zoneIO && !zoned.has(z)) { zoned.add(z); zoneIO.observe(z); }
}
const on = (el) => !el.__z || el.__z.__vis !== false;
const DIAL = { w: 1200, h: 350, horizon: 300, amp: 270, depth: 44 };
const dialY = (h) => { const e = elev(h); return DIAL.horizon - (e > 0 ? DIAL.amp : DIAL.depth) * e; };

function sunMessage(h) {
  if (isNight(h)) return 'Night across the archipelago. Storage and hydro carry the island grids.';
  let lon = 105 + (12 - wrap24(h)) * 15;
  if (lon > 141) return 'Solar noon is still east of Papua. Eastern sites ramp first.';
  if (lon < 95) return 'Solar noon has passed west of Aceh. Eastern sites are winding down.';
  const where = lon > 131 ? 'Papua' : lon > 125 ? 'Maluku' : lon > 118.5 ? 'Sulawesi and Nusa Tenggara' : lon > 108 ? 'Kalimantan and Java' : 'Sumatra';
  return `Sun overhead near ${lon.toFixed(1)}°E, above ${where}.`;
}

function setText(el, v) { if (el.textContent !== v) el.textContent = v; }

function apply(h) {
  h = wrap24(h);
  state.h = h;
  const night = isNight(h);
  const pal = palette(h);
  const I = irr(h);
  root.classList.toggle('is-night', night);
  const rs = root.style;
  rs.setProperty('--ground', css(pal.ground));
  rs.setProperty('--sun', css(pal.sun));
  rs.setProperty('--cool', css(pal.cool));
  rs.setProperty('--irr', I.toFixed(3));
  const sx = (h / 24) * 100, sy = 60 - Math.max(-0.2, elev(h)) * 50;
  rs.setProperty('--sun-x', `${sx.toFixed(2)}%`);
  rs.setProperty('--sun-y', `${sy.toFixed(2)}%`);
  rs.setProperty('--wdth', (78 + 44 * I).toFixed(1));

  const sol = solar(h), hy = hydro(h), b = batt(h), s = soc(h), e = energyToday(h);
  const vals = {
    time: fmtT(h),
    irr: fmt(I * 1000),
    out: fmt(sol + hy + Math.max(0, b), 1),
    solar: fmt(sol, 1),
    hydro: fmt(hy, 1),
    store: fmt(Math.abs(b), 1),
    storedir: b > 0.5 ? 'discharging' : b < -0.5 ? 'charging' : 'holding',
    soc: fmt(s * 100),
    energy: fmt(e),
    co2: fmt(e * 0.79),
    homes: fmt(((sol + hy + Math.max(0, b)) * 1000) / 0.9),
    sunmsg: sunMessage(h),
    phase: night ? 'night' : h < 9 ? 'morning' : h < 15 ? 'midday' : 'afternoon',
  };
  for (const el of T.time) if (on(el)) setText(el, vals.time);
  for (const el of T.m) { if (!on(el)) continue; const v = vals[el.dataset.m]; if (v != null) setText(el, v); }

  // header mini arc: x 2..32, horizon y 16, amp 13
  for (const c of T.clockSun) { c.setAttribute('cx', (2 + (h / 24) * 30).toFixed(2)); c.setAttribute('cy', (16 - Math.max(-0.25, elev(h)) * 13).toFixed(2)); }

  state.sunPct = [h / 24, dialY(h) / DIAL.h];
  if (T.dialSun && on(T.dialSun)) {
    const x = (h / 24) * DIAL.w, y = dialY(h);
    T.dialSun.style.left = `${((x / DIAL.w) * 100).toFixed(2)}%`;
    T.dialSun.style.top = `${((y / DIAL.h) * 100).toFixed(2)}%`;
    T.dialRays.style.rotate = `${(h * 15).toFixed(1)}deg`;
    T.dialSun.classList.toggle('is-down', elev(h) < 0);
    T.dialClip.setAttribute('width', Math.max(0, Math.min(DIAL.w, x)).toFixed(1));
  }
  if (T.slider && on(T.slider) && !T.slider.matches(':active')) {
    T.slider.value = h.toFixed(2);
    T.slider.setAttribute('aria-valuetext', `${vals.time} WIB, ${vals.irr} watts per square metre`);
  }
  if (T.slider) T.slider.style.setProperty('--pct', `${((h / 24) * 100).toFixed(2)}%`);

  for (const g of T.cols) {
    if (!on(g)) continue;
    const local = h + (+g.dataset.col - 105) / 15;
    g.style.opacity = (0.14 + 0.86 * irr(local)).toFixed(3);
  }
  if (T.subsolar) {
    const lon = 105 + (12 - h) * 15;
    const show = !night && lon >= 95 && lon <= 141;
    T.subsolar.style.opacity = show ? 1 : 0;
    if (show) T.subsolar.setAttribute('transform', `translate(${((lon - 95) * 20).toFixed(1)} 0)`);
  }
  for (const m of T.marks) {
    if (!on(m)) continue;
    const w = +m.dataset.w || 240, x = (h / 24) * w;
    m.setAttribute('x1', x.toFixed(1)); m.setAttribute('x2', x.toFixed(1));
  }
  for (const d of T.dots) {
    if (!on(d)) continue;
    const w = +d.dataset.w || 240, ht = +d.dataset.h || 70;
    const kind = d.dataset.nowDot;
    const v = kind === 'soc' ? s : kind === 'solar' ? I : irr(h);
    d.setAttribute('cx', ((h / 24) * w).toFixed(1)); d.setAttribute('cy', (ht - v * (ht - 6)).toFixed(1));
  }
  for (const el of T.battery) if (on(el)) el.style.transform = `scaleY(${s.toFixed(3)})`;
  for (const el of T.bars) {
    if (!on(el)) continue;
    const k = el.dataset.bar, max = { solar: 172, hydro: 27, store: 45 }[k] || 1;
    const v = k === 'solar' ? sol : k === 'hydro' ? hy : Math.abs(b);
    el.style.transform = `scaleX(${Math.min(1, v / max).toFixed(3)})`;
  }
  if (gl) {
    gl.uniforms.uIrr.value = 0.25 + 0.75 * I;
    gl.uniforms.uNight.value = night ? 1 : 0;
    gl.uniforms.uGround.value = pal.ground.map((v) => v / 255);
    gl.uniforms.uSunC.value = pal.sun.map((v) => v / 255);
    gl.uniforms.uCool.value = pal.cool.map((v) => v / 255);
    gl.uniforms.uInk.value = night ? [0.93, 0.95, 0.97] : [0.055, 0.114, 0.208];
  }
  state.lastApplied = h;
}

/* ---------------- clock + dial controls ---------------- */
const pauseBtns = $$('[data-pause]');
function setPlaying(p) {
  state.playing = p;
  for (const b of pauseBtns) b.setAttribute('aria-pressed', String(!p));
}
if (reduce || pin != null) setPlaying(false);
for (const b of pauseBtns) b.addEventListener('click', () => setPlaying(!state.playing));

if (T.slider) {
  T.slider.addEventListener('input', () => { apply(+T.slider.value); T.slider.setAttribute('aria-valuetext', `${fmtT(+T.slider.value)} WIB`); });
}
const dialSvg = $('[data-dial]');
if (dialSvg) {
  let drag = false;
  const at = (e) => { const r = dialSvg.getBoundingClientRect(); apply(Math.max(0, Math.min(23.99, ((e.clientX - r.left) / r.width) * 24))); };
  dialSvg.addEventListener('pointerdown', (e) => { drag = true; dialSvg.setPointerCapture(e.pointerId); at(e); });
  dialSvg.addEventListener('pointermove', (e) => { if (drag) at(e); });
  const end = () => { drag = false; };
  dialSvg.addEventListener('pointerup', end); dialSvg.addEventListener('pointercancel', end);
}

/* ---------------- dial geometry, measured outside the ticker ---------------- */
const dialBox = { top: 0, left: 0, w: 0, h: 0 };
const measureDial = () => {
  if (!dialSvg) return;
  const r = dialSvg.getBoundingClientRect();
  dialBox.top = r.top + scrollY; dialBox.left = r.left; dialBox.w = r.width; dialBox.h = r.height;
};
if (dialSvg) { measureDial(); addEventListener('resize', measureDial); if ('ResizeObserver' in window) new ResizeObserver(measureDial).observe(dialSvg); }

/* ---------------- boot ---------------- */
initGL();
apply(state.h);
const liveNote = $('[data-live]');
if (liveNote) liveNote.textContent = pin != null ? 'Fixed hour for this page' : live ? 'Started at the current time in Jakarta' : 'Simulated day, running at 60x';

let lastT = gsap.ticker.time, lastApplyT = 0, lastRenderT = 0;
const APPLY_EVERY = low ? 0.25 : 0.1;   // counters at 4 Hz on light devices
const RENDER_EVERY = low ? 1 / 20 : 0;  // shader at ~20 fps on light devices
gsap.ticker.add((t) => {
  const dt = Math.min(0.1, t - lastT); lastT = t;
  if (state.playing) state.h = wrap24(state.h + dt / 60); // one simulated minute per second
  if ((state.playing || dirty) && t - lastApplyT >= APPLY_EVERY) { dirty = false; lastApplyT = t; apply(state.h); }
  if (gl && !document.hidden && t - lastRenderT >= RENDER_EVERY) {
    lastRenderT = t;
    const u = gl.uniforms;
    u.uTime.value = t;
    gl.mouse.x += (gl.mouse.tx - gl.mouse.x) * 0.05; gl.mouse.y += (gl.mouse.ty - gl.mouse.y) * 0.05;
    u.uMouse.value = [gl.mouse.x, gl.mouse.y];
    // the glow follows the dial sun while it is on screen, else a sky position from the same hour
    let tx = state.h / 24, ty = 0.62 + Math.max(-0.3, elev(state.h)) * 0.34;
    if (dialBox.w && state.sunPct) {
      const sy = (lenis ? lenis.scroll : scrollY);
      const px = dialBox.left + state.sunPct[0] * dialBox.w, py = dialBox.top - sy + state.sunPct[1] * dialBox.h;
      if (py > -200 && py < innerHeight + 200) { tx = px / innerWidth; ty = 1 - py / innerHeight; }
    }
    gl.sun.x += (tx - gl.sun.x) * 0.12; gl.sun.y += (ty - gl.sun.y) * 0.12;
    u.uSun.value = [gl.sun.x, gl.sun.y];
    gl.renderer.render({ scene: gl.mesh });
  }
});

/* ---------------- scroll ---------------- */
let lenis = null;
if (!reduce) {
  lenis = new Lenis({ autoRaf: false, lerp: 0.12 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
let lastY = 0;
ScrollTrigger.create({
  start: 0, end: 'max',
  onUpdate: (self) => {
    const y = self.scroll();
    root.classList.toggle('scrolled', y > 10);
    if (Math.abs(y - lastY) > 4 && !root.classList.contains('menu-open')) { root.classList.toggle('hdr-away', y > 200 && y > lastY); lastY = y; }
  },
});
addEventListener('focusin', (e) => { if (e.target.closest && e.target.closest('.hdr')) root.classList.remove('hdr-away'); });

/* ---------------- reveals (rise from the horizon) ---------------- */
if (!reduce) {
  for (const el of $$('[data-reveal]')) {
    gsap.from(el, {
      y: 36, clipPath: 'inset(100% 0% 0% 0%)', duration: 1.15, ease: 'expo.out', clearProps: 'transform,clipPath',
      delay: (+el.dataset.reveal || 0) * 0.06,
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
    });
  }
  const intro = $$('[data-intro]');
  if (intro.length) gsap.from(intro, { y: 40, clipPath: 'inset(100% 0% -10% 0%)', duration: 1.1, ease: 'expo.out', stagger: 0.07, clearProps: 'transform,clipPath' });
  const path = $('[data-dial-path]');
  if (path) {
    const len = path.getTotalLength();
    gsap.fromTo(path, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1.4, ease: 'expo.inOut', clearProps: 'strokeDasharray,strokeDashoffset' });
  }
}

/* ---------------- menu ---------------- */
const menuBtn = $('[data-menu]');
const nav = $('#site-nav');
if (menuBtn && nav) {
  const close = (focus = true) => { root.classList.remove('menu-open'); menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.querySelector('span').textContent = 'Menu'; if (focus) menuBtn.focus(); };
  menuBtn.addEventListener('click', () => {
    const open = !root.classList.contains('menu-open');
    if (!open) return close();
    root.classList.add('menu-open'); root.classList.remove('hdr-away');
    menuBtn.setAttribute('aria-expanded', 'true'); menuBtn.querySelector('span').textContent = 'Close';
    nav.querySelector('a').focus();
  });
  document.addEventListener('keydown', (e) => {
    if (!root.classList.contains('menu-open')) return;
    if (e.key === 'Escape') return close();
    if (e.key !== 'Tab') return;
    const items = [menuBtn, ...$$('a', nav)];
    const i = items.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); items[items.length - 1].focus(); }
    else if (!e.shiftKey && i === items.length - 1) { e.preventDefault(); items[0].focus(); }
  });
  matchMedia('(min-width: 901px)').addEventListener('change', (m) => { if (m.matches) close(false); });
}

/* ---------------- contact form ---------------- */
const form = $('[data-testid="contact-form"]');
if (form) {
  const success = $('[data-testid="form-success"]');
  const msg = (el) => {
    if (el.validity.valueMissing) return el.type === 'checkbox' ? 'Please confirm so we can reply.' : el.tagName === 'SELECT' ? 'Choose the closest option.' : 'This field is required.';
    if (el.validity.typeMismatch) return 'Use a full email address, like name@company.co.id.';
    if (el.validity.tooShort) return `A little more detail please (at least ${el.minLength} characters).`;
    return '';
  };
  const check = (el) => {
    const err = $(`#${el.id}-err`);
    const m = msg(el);
    el.setAttribute('aria-invalid', m ? 'true' : 'false');
    if (err) err.textContent = m;
    return !m;
  };
  const fields = $$('input, select, textarea', form).filter((el) => el.id && el.type !== 'submit');
  for (const el of fields) {
    el.addEventListener('blur', () => { if (el.value || el.getAttribute('aria-invalid')) check(el); });
    el.addEventListener('input', () => { if (el.getAttribute('aria-invalid') === 'true') check(el); });
    el.addEventListener('change', () => { if (el.getAttribute('aria-invalid') === 'true') check(el); });
  }
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const bad = fields.filter((el) => !check(el));
    if (bad.length) { bad[0].focus(); return; }
    const name = ($('#c-name', form) || {}).value || '';
    form.hidden = true;
    success.hidden = false;
    const who = $('[data-who]', success);
    if (who) who.textContent = name.split(' ')[0] || 'there';
    success.focus();
  });
}
