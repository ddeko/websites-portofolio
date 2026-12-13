// The chart driver. One variable (voyage position, 0..6 legs) drives lane ink, the vessel,
// the port lights and the manifest readout. Idle: the vessel rolls and the wake flows.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PORTS, LOOP, FEEDERS } from './chart-data.js';
import { motion } from './main.js';

const byCode = Object.fromEntries(PORTS.map((p) => [p.code, p]));
const TOTAL_NM = LOOP.reduce((s, l) => s + l.nm, 0);
const scaleFor = (svg) => (svg.clientWidth < 600 ? 1.7 : svg.clientWidth < 900 ? 1.25 : 1);

export function voyage() {
  const section = document.querySelector('[data-voyage]');
  const svg = section?.querySelector('svg.chart');
  if (!svg) return;
  const legs = LOOP.map((l) => {
    const g = svg.querySelector(`[data-lane="${l.id}"]`);
    const base = g.querySelector('.lane__base');
    return { ...l, g, ink: g.querySelector('.lane__ink'), wake: g.querySelector('.lane__wake'), base, len: base.getTotalLength() };
  });
  const ports = Object.fromEntries([...svg.querySelectorAll('[data-port]')].map((el) => [el.dataset.port, el]));
  const vessel = svg.querySelector('.vessel');
  const body = svg.querySelector('.vessel__body');
  const m = Object.fromEntries([...document.querySelectorAll('[data-m]')].map((el) => [el.dataset.m, el]));
  const sched = [...document.querySelectorAll('.sched li')];
  const cum = []; legs.reduce((s, l, i) => ((cum[i] = s), s + l.nm), 0);

  let leg = -1;
  let pos = 0;
  let k = scaleFor(svg);
  let vx = 0, vy = 0, va = 0;

  function place(x) {
    pos = x;
    const i = Math.min(legs.length - 1, Math.floor(x));
    const f = Math.min(1, x - i);
    legs.forEach((l, j) => {
      l.ink.style.strokeDashoffset = j < i ? 0 : j === i ? 1 - f : 1;
      l.g.classList.toggle('is-active', j === i);
    });
    const L = legs[i];
    const at = L.base.getPointAtLength(f * L.len);
    const ahead = L.base.getPointAtLength(Math.min(L.len, f * L.len + 2));
    const back = L.base.getPointAtLength(Math.max(0, f * L.len - 2));
    vx = at.x; vy = at.y; va = (Math.atan2(ahead.y - back.y, ahead.x - back.x) * 180) / Math.PI;
    vessel.setAttribute('transform', `translate(${vx.toFixed(1)} ${vy.toFixed(1)}) rotate(${va.toFixed(1)}) scale(${k})`);
    // ports: passed ones lit, the one we are at highlighted
    const passed = new Set(legs.slice(0, i).map((l) => l.to));
    if (f > 0.97) passed.add(L.to);
    for (const [code, el] of Object.entries(ports)) {
      el.classList.toggle('is-on', passed.has(code) || code === 'TAM');
      el.classList.toggle('is-here', (f < 0.05 && code === L.from) || (f > 0.95 && code === L.to));
    }
    if (i !== leg) {
      leg = i;
      m.leg.textContent = `${i + 1} / ${legs.length}`;
      sched.forEach((li, j2) => { li.classList.toggle('is-active', j2 === i); li.classList.toggle('is-done', j2 < i); });
      m.day.textContent = L.day;
      m.from.textContent = `${L.from} ${byCode[L.from].name}`;
      m.to.textContent = `${L.to} ${byCode[L.to].name}`;
      m.nm.textContent = `${L.nm} nm`;
    }
    m.log.textContent = `${Math.round(cum[i] + L.nm * f)} nm`;
    m.bar.style.transform = `scaleX(${(cum[i] + L.nm * f) / TOTAL_NM})`;
  }

  if (motion.reduce) {
    svg.classList.add('is-static');
    place(0);
    legs.forEach((l) => { l.ink.style.strokeDashoffset = 0; });
    Object.values(ports).forEach((el) => el.classList.add('is-on'));
    m.leg.textContent = '6 legs'; m.to.textContent = 'TAM Teluk Ambar'; m.log.textContent = `${TOTAL_NM} nm loop`;
    m.bar.style.transform = 'scaleX(1)';
    return;
  }

  // First frame: already under way on leg one, so the chart reads at a glance.
  const START = 0.45;
  const st = ScrollTrigger.create({
    trigger: section,
    start: () => `top ${document.querySelector('[data-bar]').offsetHeight}px`,
    end: 'bottom bottom',
    invalidateOnRefresh: true,
    onUpdate: (self) => place(START + self.progress * (legs.length - START)),
    onRefresh: () => { k = scaleFor(svg); },
  });
  place(START + st.progress * (legs.length - START));

  // Idle: roll and bob on the swell, wake flows on the active lane. Paused off screen.
  let visible = false;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(svg);
  gsap.ticker.add((t) => {
    if (!visible) return;
    const roll = Math.sin(t * 1.7) * 5;
    const bob = Math.sin(t * 1.15) * 1.6;
    body.setAttribute('transform', `translate(0 ${bob.toFixed(2)}) rotate(${roll.toFixed(2)})`);
    const l = legs[leg];
    if (l) l.wake.style.strokeDashoffset = (t * 18).toFixed(1);
  });
}

const lanesOf = (code) => [...LOOP, ...FEEDERS].filter((l) => l.from === code || l.to === code);

export function network() {
  const svg = document.querySelector('svg.chart--network');
  const card = document.querySelector('[data-port-card]');
  const btns = [...document.querySelectorAll('[data-port-btn]')];
  if (!svg || !card) return;
  const f = Object.fromEntries([...card.querySelectorAll('[data-pc]')].map((el) => [el.dataset.pc, el]));

  function select(code, announce = true) {
    const p = byCode[code];
    const lanes = lanesOf(code);
    const linked = new Set(lanes.flatMap((l) => [l.from, l.to]));
    svg.classList.add('has-focus');
    svg.querySelectorAll('.lane').forEach((g) => g.classList.toggle('is-on', lanes.some((l) => l.id === g.dataset.lane)));
    svg.querySelectorAll('.port').forEach((g) => {
      g.classList.toggle('is-on', g.dataset.port === code);
      g.classList.toggle('is-link', linked.has(g.dataset.port));
    });
    btns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.portBtn === code)));
    f.code.textContent = p.code; f.name.textContent = p.name; f.role.textContent = p.role;
    f.berths.textContent = p.berths; f.depth.textContent = p.depth; f.crane.textContent = p.crane; f.gate.textContent = p.gate;
    f.bonded.textContent = p.bonded ? 'Yes' : 'No';
    f.lanes.textContent = [...linked].filter((c) => c !== code).join(', ');
    if (announce && !motion.reduce) gsap.fromTo(card, { y: 16, opacity: 0.4 }, { y: 0, opacity: 1, duration: 0.5, ease: 'expo.out', clearProps: 'transform,opacity' });
    // lanes draw in from the port
    if (!motion.reduce) {
      svg.querySelectorAll('.lane.is-on .lane__ink').forEach((p2) => gsap.fromTo(p2, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.9, ease: 'expo.out' }));
    }
  }
  btns.forEach((b) => b.addEventListener('click', () => select(b.dataset.portBtn)));
  svg.querySelectorAll('.port').forEach((g) => g.addEventListener('click', () => select(g.dataset.port)));
  select('TAM', false);
}

export function lost() {
  const svg = document.querySelector('svg.chart--lost');
  if (!svg || motion.reduce) return;
  const body = svg.querySelector('.vessel__body');
  gsap.ticker.add((t) => {
    body.setAttribute('transform', `translate(${(Math.sin(t * 0.4) * 6).toFixed(2)} ${(Math.sin(t * 0.9) * 3).toFixed(2)}) rotate(${(Math.sin(t * 0.7) * 9).toFixed(2)})`);
  });
}
