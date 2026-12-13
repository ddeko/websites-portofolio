// Selat Lines: one clock (gsap.ticker), Lenis on fine pointers, page modules by data-page.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText);

const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
const page = document.body.dataset.page;
export const motion = { reduce, finePointer };
const LOCK = 'expo.out';

if (!reduce) root.classList.add('js-motion');

// ---------- smooth scroll on the shared ticker ----------
let lenis = null;
if (!reduce && finePointer) {
  lenis = new Lenis({ autoRaf: false, lerp: 0.12 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
// in-page anchors (skip link, back to top) keep focus behaviour
document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
  const id = a.getAttribute('href').slice(1);
  const target = id ? document.getElementById(id) : null;
  if (!target) return;
  e.preventDefault();
  if (lenis) lenis.scrollTo(target, { offset: -70, duration: 1.1 }); else target.scrollIntoView();
  target.focus({ preventScroll: true });
}));

// ---------- mobile menu ----------
const menu = document.querySelector('[data-menu]');
const openBtn = document.querySelector('[data-menu-open]');
const closeBtn = document.querySelector('[data-menu-close]');
function trap(e) {
  if (e.key === 'Escape') return closeMenu();
  if (e.key !== 'Tab') return;
  const items = [...menu.querySelectorAll('a, button')];
  const first = items[0], last = items[items.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}
function openMenu() {
  menu.hidden = false; openBtn.setAttribute('aria-expanded', 'true');
  document.body.style.overflow = 'hidden'; lenis?.stop();
  document.addEventListener('keydown', trap);
  if (!reduce) gsap.fromTo(menu.querySelectorAll('.menu__list li'), { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.6, stagger: 0.05, ease: LOCK });
  closeBtn.focus();
}
function closeMenu() {
  menu.hidden = true; openBtn.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = ''; lenis?.start();
  document.removeEventListener('keydown', trap);
  openBtn.focus();
}
openBtn?.addEventListener('click', openMenu);
closeBtn?.addEventListener('click', closeMenu);

// ---------- kinetic wordmark: letters swell in width like a passing swell ----------
const REST = [124, 84, 112, 92, 120];
document.querySelectorAll('[data-swell]').forEach((wrap) => {
  const letters = [...wrap.children];
  const set = (i, w) => { letters[i].style.setProperty('--w', w.toFixed(1)); letters[i].style.setProperty('--g', w.toFixed(1)); };
  letters.forEach((_, i) => set(i, REST[i % REST.length]));
  if (reduce) return;
  let visible = false, px = -1, amp = 1;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(wrap);
  if (finePointer) {
    wrap.addEventListener('pointermove', (e) => { const r = wrap.getBoundingClientRect(); px = (e.clientX - r.left) / r.width; });
    wrap.addEventListener('pointerleave', () => { px = -1; });
  }
  const cur = letters.map((_, i) => REST[i % REST.length]);
  gsap.ticker.add((t) => {
    if (!visible) return;
    letters.forEach((_, i) => {
      const c = (i + 0.5) / letters.length;
      let target = 100 + 22 * Math.sin(t * 0.8 - i * 0.95) * amp;
      if (px >= 0) target = 72 + 53 * Math.max(0, 1 - Math.abs(px - c) * 3.2);
      cur[i] += (target - cur[i]) * 0.08;
      set(i, cur[i]);
    });
  });
});

// ---------- intro and reveals (hoist and lock) ----------
async function intro() {
  if (reduce) return;
  await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1200))]);
  // Phones keep the painted headline (it is the LCP); desktop gets the hoisted lines.
  if (finePointer) document.querySelectorAll('[data-lines]').forEach((el) => {
    const split = SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'line' });
    gsap.from(split.lines, { yPercent: 108, duration: 1.15, stagger: 0.09, ease: LOCK, delay: 0.08 });
  });
  const lead = document.querySelectorAll('.hero__lede, .hero__actions, .hero__kicker, .page-hero__lede, .svc-hero__lede, .spec, .stack');
  gsap.from(lead, { y: 40, opacity: 0, duration: 1, stagger: 0.06, ease: LOCK, delay: 0.25, clearProps: 'transform,opacity' });
  const heroMedia = document.querySelector('.hero__media');
  if (heroMedia && finePointer) gsap.from(heroMedia, { clipPath: 'inset(100% 0 0 0)', duration: 1.3, ease: 'expo.inOut', clearProps: 'clipPath' });

  const media = finePointer ? ', .wide, .duo .frame, .split__media, .svc-map__chart, .network-photos .frame' : '';
  const targets = document.querySelectorAll('.section-head, .rows li, .slip, .box, .log__list li, .facts__grid > div, .table-wrap, .cutoff__card, .cta-band' + media);
  targets.forEach((el) => {
    gsap.from(el, {
      y: 70, opacity: 0, duration: 1, ease: LOCK, clearProps: 'transform,opacity',
      scrollTrigger: { trigger: el, start: 'top 92%', once: true },
    });
  });
}
intro();

// ---------- counters on the fact band ----------
document.querySelectorAll('[data-count]').forEach((el) => {
  if (reduce) return;
  const end = +el.textContent;
  const o = { v: 0 };
  ScrollTrigger.create({
    trigger: el, start: 'top 90%', once: true,
    onEnter: () => gsap.to(o, { v: end, duration: 1.4, ease: 'power3.out', onUpdate: () => { el.textContent = Math.round(o.v); } }),
  });
});

// ---------- page modules ----------
const mods = {
  home: () => import('./chart.js').then((m) => m.voyage()),
  network: () => import('./chart.js').then((m) => m.network()),
  notfound: () => import('./chart.js').then((m) => m.lost()),
  track: () => import('./track.js').then((m) => m.track()),
  contact: () => import('./form.js').then((m) => m.quoteForm()),
};
mods[page]?.();

addEventListener('load', () => ScrollTrigger.refresh());
