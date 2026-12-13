// The signature: one driver value (how far the louvres are open) feeds the blades, the light
// bands on the wordmark and the photo behind. Rest value = the real sun over Ubud right now.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { studios } from './data.js';
import { describe, louvreRest } from './sun.js';

export function startLouvre({ reduced, touch }) {
  const hero = document.querySelector('[data-hero]');
  if (!hero) return;
  const stage = hero.querySelector('.hero__stage');
  const readout = hero.querySelector('[data-sun-text]');
  const ubud = studios[0];

  let rest = 0.5;
  const state = { intro: reduced ? 1 : 0, p: 0 };
  const idle = { x: 0, y: 0, ax: 0, ay: 0 };
  let last = -1;

  function readSun() {
    const d = describe(ubud);
    rest = louvreRest(d.elevation);
    if (readout) readout.textContent = `${d.time} WITA. ${d.sun}, louvres ${Math.round(rest * 100)}% open.`;
  }
  readSun();
  gsap.delayedCall(30, function again() { readSun(); gsap.delayedCall(30, again); });

  // o: 0 = closed, 1 = fully open. Intro opens from closed to the sun's rest value; scroll opens fully.
  function apply(t = 0) {
    const base = rest * state.intro;
    let o = base + (1 - base) * state.p;
    if (!reduced && state.p < 0.98) o += (Math.sin(t * 0.9) * 0.04 + idle.y * 0.06) * (1 - state.p);
    o = Math.min(1, Math.max(0, o));
    const k = 1 - o * 0.93;
    if (Math.abs(k - last) < 0.0005) return;
    last = k;
    stage.style.setProperty('--k', k.toFixed(4));
    stage.style.setProperty('--s', (1.08 - 0.08 * state.p + idle.x * 0.004).toFixed(4));
  }

  if (reduced) { apply(); return; }

  gsap.to(state, { intro: 1, duration: 2.2, ease: 'expo.inOut', delay: document.documentElement.classList.contains('arriving') ? 0.5 : 0.15 });
  ScrollTrigger.create({
    trigger: hero, start: 'top top', end: 'bottom bottom', scrub: true,
    onUpdate: (s) => { state.p = s.progress; },
  });

  if (!touch) addEventListener('pointermove', (e) => { idle.ax = e.clientX / innerWidth - 0.5; idle.ay = e.clientY / innerHeight - 0.5; }, { passive: true });
  let visible = true;
  ScrollTrigger.create({ trigger: hero, start: 'top bottom', end: 'bottom top', onToggle: (s) => { visible = s.isActive; } });
  gsap.ticker.add((t) => {
    if (!visible) return;
    const r = gsap.ticker.deltaRatio();
    const k = 1 - Math.pow(0.94, r);
    idle.x += (idle.ax - idle.x) * k; idle.y += (idle.ay - idle.y) * k;
    apply(t);
  });
}
