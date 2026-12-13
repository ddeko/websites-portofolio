import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { studios } from './data.js';
import { describe } from './sun.js';
import { startLouvre } from './louvre.js';
import { startIndex } from './index-list.js';
import { startForm } from './contact.js';

gsap.registerPlugin(ScrollTrigger);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const touch = matchMedia('(hover: none)').matches;
const root = document.documentElement;
export const ctx = { reduced, touch, lenis: null };

/* ---------- one clock: Lenis on gsap.ticker ---------- */
if (!reduced) {
  const lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 0.95 });
  ctx.lenis = lenis;
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

/* ---------- header steps aside on scroll down ---------- */
let lastY = 0;
const heroEl = document.querySelector('[data-hero], .case-hero');
const solidAt = () => (heroEl ? heroEl.offsetHeight - innerHeight * (heroEl.matches('[data-hero]') ? 1 : 0.15) : 40);
const setSolid = (y) => root.classList.toggle('hdr-solid', y > solidAt());
setSolid(scrollY);
ScrollTrigger.create({
  start: 0, end: 'max',
  onUpdate: (self) => {
    const y = self.scroll();
    setSolid(y);
    if (Math.abs(y - lastY) < 6) return;
    root.classList.toggle('hdr-away', y > 200 && y > lastY && !root.classList.contains('menu-open'));
    lastY = y;
  },
});

/* ---------- menu (focus trapped, Escape closes) ---------- */
const menu = document.getElementById('menu');
const openBtn = document.querySelector('.hdr .menu-btn');
const closeBtn = menu?.querySelector('.menu__close');
function setMenu(open) {
  if (!menu || !openBtn) return;
  openBtn.setAttribute('aria-expanded', String(open));
  root.classList.toggle('menu-open', open);
  if (open) {
    menu.hidden = false;
    ctx.lenis?.stop();
    if (!reduced) {
      gsap.fromTo(menu, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.7, ease: 'expo.inOut' });
      gsap.fromTo(menu.querySelectorAll('li a'), { yPercent: 110 }, { yPercent: 0, duration: 0.9, ease: 'expo.out', stagger: 0.05, delay: 0.25 });
    }
    menu.querySelector('a')?.focus();
  } else {
    menu.hidden = true;
    ctx.lenis?.start();
    openBtn.focus();
  }
}
openBtn?.addEventListener('click', () => setMenu(true));
closeBtn?.addEventListener('click', () => setMenu(false));
menu?.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') setMenu(false);
  if (e.key !== 'Tab') return;
  const f = [...menu.querySelectorAll('a, button')];
  const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
});

/* ---------- page transition: the louvres close, the page changes, the louvres open ---------- */
const curtain = document.querySelector('.curtain');
const blades = curtain ? [...curtain.children] : [];
function arrive() {
  if (!root.classList.contains('arriving') || !curtain) return;
  const nav = window.__kisiNav || {};
  gsap.set(blades, { clipPath: 'inset(0% 0 0% 0)' });
  root.classList.remove('arriving');
  gsap.set(curtain, { visibility: 'visible' });
  const tl = gsap.timeline({ delay: 0.08, onComplete: () => { gsap.set(curtain, { visibility: 'hidden' }); window.__kisiBlades?.(null); } });
  tl.to(blades, { clipPath: 'inset(50% 0 50% 0)', duration: nav.img ? 0.9 : 0.8, ease: 'expo.inOut', stagger: { each: 0.035, from: nav.img ? 'end' : 'start' } });
  const title = document.querySelector('[data-case-title]');
  if (title) tl.from(title, { yPercent: 40, clipPath: 'inset(0 0 100% 0)', duration: 1.1, ease: 'expo.out' }, 0.35);
}
arrive();
addEventListener('pageshow', (e) => { if (e.persisted && curtain) { root.classList.remove('arriving'); gsap.set(curtain, { visibility: 'hidden' }); gsap.set(blades, { clipPath: 'inset(50% 0 50% 0)' }); } });

let leaving = false;
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href]');
  if (!a || reduced || leaving || e.defaultPrevented) return;
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0 || a.target === '_blank' || a.hasAttribute('download')) return;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin || !url.pathname.startsWith(location.pathname.replace(/[^/]*$/, ''))) return;
  if (url.pathname === location.pathname && url.hash) return;
  e.preventDefault();
  leaving = true;
  if (!menu?.hidden) { menu.hidden = true; root.classList.remove('menu-open'); }
  const img = a.dataset.cover || null;
  try { sessionStorage.setItem('kisi-nav', JSON.stringify({ img })); } catch {}
  window.__kisiBlades?.(img);
  gsap.set(curtain, { visibility: 'visible' });
  gsap.fromTo(blades, { clipPath: 'inset(50% 0 50% 0)' }, {
    clipPath: 'inset(0% 0 0% 0)', duration: 0.7, ease: 'expo.inOut', stagger: { each: 0.035, from: 'start' },
    onComplete: () => { location.href = url.href; },
  });
  setTimeout(() => { leaving = false; }, 2500);
});

/* ---------- reveals ---------- */
const narrow = matchMedia('(max-width: 760px)').matches;
if (!reduced) {
  // images open like louvres: slats rotate about their centre line as the image scrolls in
  gsap.utils.toArray('[data-louvre]').forEach((el) => {
    gsap.fromTo(el, { '--o': 0 }, {
      '--o': 1, ease: 'none',
      scrollTrigger: { trigger: el, start: narrow ? 'top 110%' : 'top 92%', end: narrow ? 'top 82%' : 'top 35%', scrub: narrow ? 0.3 : 0.6, onLeave: () => el.classList.add('is-open'), onEnterBack: () => el.classList.remove('is-open') },
    });
    const im = el.querySelector('img');
    if (im) gsap.fromTo(im, { scale: 1.12 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  // full-bleed images open from a slit, like one big blade turning
  gsap.utils.toArray('[data-slit]').forEach((el) => {
    gsap.fromTo(el, { clipPath: narrow ? 'inset(12% 0% 12% 0%)' : 'inset(44% 0% 44% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: el.parentElement, start: narrow ? 'top bottom' : 'top 85%', end: narrow ? 'top 40%' : 'top 5%', scrub: narrow ? 0.3 : 0.6 } });
    gsap.fromTo(el.querySelector('img'), { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  // section-cut type: the cutting plane drops through the word
  gsap.utils.toArray('[data-cut]').forEach((el) => {
    const top = el.getBoundingClientRect().top + scrollY < innerHeight;
    if (top) gsap.fromTo(el, { '--cut': '100%' }, { '--cut': '46%', duration: 1.6, ease: 'expo.out', delay: root.classList.contains('arriving') ? 0.6 : 0.2 });
    else gsap.fromTo(el, { '--cut': '100%' }, { '--cut': '46%', ease: 'none', scrollTrigger: { trigger: el, start: 'top 90%', end: 'top 45%', scrub: 0.6 } });
  });
  // big headings rise out of a slot
  gsap.utils.toArray('.sec-head h2, .ftr__cta h2, .pair__text h2').forEach((el) => {
    gsap.from(el, { yPercent: 35, clipPath: 'inset(0 0 100% 0)', duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  });
  gsap.utils.toArray('.index li').forEach((el, i) => {
    gsap.from(el, { clipPath: 'inset(0 0 100% 0)', y: 24, duration: 1, ease: 'expo.out', delay: (i % 6) * 0.04, scrollTrigger: { trigger: el, start: 'top 94%', once: true } });
  });
} else {
  document.querySelectorAll('[data-louvre]').forEach((el) => el.classList.add('is-open'));
}

/* ---------- live sun readouts for both studios ---------- */
function tickSun() {
  const now = new Date();
  for (const s of studios) {
    const d = describe(s, now);
    document.querySelectorAll(`[data-sun="${s.id}"]`).forEach((el) => {
      const t = el.querySelector('[data-time]');
      if (t) t.textContent = `${d.time} ${s.zone}`;
      const txt = el.querySelector('[data-sun-text]');
      if (txt && !el.hasAttribute('data-louvre-readout')) txt.textContent = `${d.sun}.`;
    });
  }
  gsap.delayedCall(30, tickSun);
}
tickSun();

startLouvre(ctx);
startIndex(ctx);
startForm();

addEventListener('load', () => ScrollTrigger.refresh());
document.fonts?.ready.then(() => ScrollTrigger.refresh());
