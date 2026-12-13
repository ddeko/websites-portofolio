// Trayek: one clock (gsap.ticker), one palette (html[data-livery]), one motion verb (pull in, pull away).
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

const html = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const motion = !reduce;
const ease = { inOut: 'expo.inOut', out: 'expo.out', soft: 'power3.out' };

/* ---------- smooth scroll on desktop, native elsewhere ---------- */
let lenis = null;
if (motion && fine) {
  lenis = new Lenis({ lerp: 0.12, wheelMultiplier: 1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

/* ---------- scroll speed, shared by the hero type and the ticker ---------- */
const speed = { v: 0 };
ScrollTrigger.create({
  start: 0, end: 'max',
  onUpdate: (self) => {
    speed.v = gsap.utils.clamp(-1, 1, self.getVelocity() / 2500);
    // the header pulls away on the way down and returns on the way up
    if (!html.classList.contains('menu-open')) html.classList.toggle('hdr-away', self.direction > 0 && self.scroll() > 240);
  },
});
gsap.ticker.add(() => { speed.v *= Math.pow(0.92, gsap.ticker.deltaRatio()); });

/* ---------- the livery driver: the chapter in view paints the whole page ---------- */
const board = document.querySelector('[data-board]');
let currentLivery = html.dataset.livery;
function setBoard(text) {
  if (!board || !text || board.dataset.now === text) return;
  board.dataset.now = text;
  const old = board.querySelector('span:not(.out)');
  const next = document.createElement('span');
  next.textContent = text;
  if (!motion || !old || !board.dataset.ready) { board.replaceChildren(next); board.dataset.ready = '1'; return; }
  next.className = 'in';
  board.append(next);
  gsap.delayedCall(0.03, () => { old.classList.add('out'); next.classList.remove('in'); });
  setTimeout(() => old.remove(), 650);
}
function paint(livery) { if (livery && html.dataset.livery !== livery) html.dataset.livery = livery; }

const chapters = [...document.querySelectorAll('main [data-livery], footer[data-livery]')];
if (motion && chapters.length) {
  html.classList.add('drive');
  chapters.forEach((sec) => ScrollTrigger.create({
    trigger: sec, start: 'top 55%', end: 'bottom 55%',
    onToggle: (self) => {
      if (!self.isActive) return;
      currentLivery = sec.dataset.livery; paint(currentLivery); setBoard(sec.dataset.stop);
    },
  }));
}
if (chapters[0]) setBoard(chapters[0].dataset.stop);

/* Work index: a row lends the page its project's livery while it is pointed at or focused. */
document.querySelectorAll('[data-lend]').forEach((row) => {
  if (!motion) return;
  const lend = () => paint(row.dataset.lend);
  const back = () => paint(currentLivery);
  row.addEventListener('pointerenter', lend); row.addEventListener('focus', lend);
  row.addEventListener('pointerleave', back); row.addEventListener('blur', back);
});

/* ---------- signature type: letters stretch on the width axis like a sign on a passing bus ----------
   The in-flow letters keep their resting width (so nothing reflows and the layout never shifts);
   a live copy of each glyph rides on top, and neighbours are pushed along with transforms. */
const kin = document.querySelector('[data-kinetic]');
if (kin && motion) {
  const boxes = [...kin.querySelectorAll('.k')];
  const glyphs = boxes.map((b) => { const g = document.createElement('span'); g.className = 'k__g'; g.textContent = b.textContent; b.append(g); return g; });
  kin.classList.add('live');
  const ptr = { x: -9999, y: -9999, on: 0 };
  let base = [];
  const measure = () => {
    base = boxes.map((b) => { const r = b.getBoundingClientRect(); return { cx: r.left + r.width / 2, cy: r.top + r.height / 2, w: b.offsetWidth, line: b.offsetTop }; });
  };
  measure();
  if (fine) addEventListener('pointermove', (e) => { ptr.x = e.clientX; ptr.y = e.clientY; ptr.on = 1; }, { passive: true });
  const intro = { p: 0 };
  gsap.to(intro, { p: 1, duration: 1.8, ease: ease.out, delay: 0.15 });
  const widths = [];
  const tick = (t) => {
    const sv = Math.abs(speed.v);
    for (let i = 0; i < glyphs.length; i++) {
      const b = base[i];
      const near = ptr.on * Math.exp(-((ptr.x - b.cx) ** 2 + (ptr.y - b.cy) ** 2) / (2 * 180 * 180));
      const wave = Math.sin(t * 1.4 - i * 0.45);
      // intro: letters arrive condensed and pull out to full width, left to right
      const arrive = gsap.utils.clamp(0, 1, intro.p * 1.7 - i * 0.04);
      let w = 100 + wave * 14 + near * 25 + sv * 24;
      w = 62 + (w - 62) * arrive;
      const g = 720 + wave * 80 + near * 180 + sv * 80;
      const wc = gsap.utils.clamp(62, 125, w);
      if (fine) {
        glyphs[i].style.setProperty('--w', wc.toFixed(1));
        glyphs[i].style.setProperty('--g', gsap.utils.clamp(300, 900, g).toFixed(0));
      } else widths[i] = wc;
    }
    let dx = 0, line = null;
    for (let i = 0; i < glyphs.length; i++) {
      if (base[i].line !== line) { line = base[i].line; dx = 0; }
      if (fine) {
        glyphs[i].style.transform = `translate3d(${dx.toFixed(1)}px,0,0)`;
        dx += glyphs[i].offsetWidth - base[i].w;
      } else {
        // phones: the same stretch as a horizontal scale, so no glyph is re-shaped and nothing is measured
        const k = 0.45 + 0.55 * (widths[i] / 100);
        glyphs[i].style.transform = `translate3d(${dx.toFixed(1)}px,0,0) scaleX(${k.toFixed(3)})`;
        dx += base[i].w * (k - 1);
      }
    }
  };
  const run = (on) => (on ? gsap.ticker.add(tick) : gsap.ticker.remove(tick));
  ScrollTrigger.create({ trigger: kin, start: 'top bottom', end: 'bottom top', onToggle: (s) => run(s.isActive) });
  addEventListener('resize', measure);
  document.fonts?.ready.then(measure);
}

/* ---------- route ticker under the hero ---------- */
const track = document.querySelector('[data-ticker]');
if (track && motion) {
  let x = 0;
  const tick = () => {
    const half = track.scrollWidth / 2;
    x -= (0.6 + Math.abs(speed.v) * 9) * gsap.ticker.deltaRatio();
    if (-x >= half) x += half;
    gsap.set(track, { x });
  };
  ScrollTrigger.create({ trigger: track, start: 'top bottom', end: 'bottom top', onToggle: (s) => (s.isActive ? gsap.ticker.add(tick) : gsap.ticker.remove(tick)) });
}

/* ---------- footer word: the width axis opens as you arrive at the last stop ---------- */
document.querySelectorAll('[data-stretch]').forEach((el) => {
  if (!motion) return;
  gsap.fromTo(el, { '--sw': 62 }, {
    '--sw': 125, ease: 'none',
    scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom 70%', scrub: 0.6, invalidateOnRefresh: true },
  });
});

/* ---------- stacking route cards: the card underneath settles back ---------- */
const cards = gsap.utils.toArray('.card');
if (motion) {
  cards.forEach((card, i) => {
    const next = cards[i + 1];
    if (!next) return;
    gsap.to(card.querySelector('.card__in'), {
      scale: 0.93, ease: 'none',
      scrollTrigger: { trigger: next, start: 'top bottom', end: 'top 25%', scrub: true, invalidateOnRefresh: true },
    });
  });
}

/* ---------- headings pull in from the right, once ---------- */
if (motion) {
  gsap.utils.toArray('[data-pull]').forEach((el) => {
    gsap.from(el, { x: 70, duration: 1.2, ease: ease.out, scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
  });
}

/* ---------- cursor: the native one stays; a ring follows it and a route placard shows the project ----------
   On the work index the placard docks in its own column at the row's right edge, so it never covers a description. */
if (fine && motion) {
  const c = document.createElement('div');
  c.className = 'cursor'; c.setAttribute('aria-hidden', 'true');
  c.innerHTML = '<div class="cursor__ring"></div>';
  const card = document.createElement('div');
  card.className = 'cursor__card'; card.setAttribute('aria-hidden', 'true');
  card.innerHTML = '<img alt="" width="240" height="300" decoding="async"><p><span data-c-code></span><span data-c-name></span></p>';
  document.body.append(c, card);
  const img = card.querySelector('img');
  const code = card.querySelector('[data-c-code]');
  const name = card.querySelector('[data-c-name]');
  const qx = gsap.quickTo(c, 'x', { duration: 0.35, ease: ease.soft });
  const qy = gsap.quickTo(c, 'y', { duration: 0.35, ease: ease.soft });
  const kx = gsap.quickTo(card, 'x', { duration: 0.5, ease: ease.soft });
  const ky = gsap.quickTo(card, 'y', { duration: 0.5, ease: ease.soft });
  const kr = gsap.quickTo(card, 'rotate', { duration: 0.6, ease: ease.soft });
  new Set([...document.querySelectorAll('[data-preview]')].map((a) => a.dataset.preview)).forEach((src) => { const i = new Image(); i.src = src; });
  let lastX = 0, px = 0, py = 0, shown = false, dock = null;
  const place = (snap) => {
    const w = card.offsetWidth, h = card.offsetHeight;
    let x = px + 18, y = py + 18, r = gsap.utils.clamp(-10, 10, (px - lastX) * 0.5);
    if (dock) {
      const rr = dock.getBoundingClientRect();
      x = rr.right - w; y = gsap.utils.clamp(70, innerHeight - h - 12, py - h / 2); r = 0;
    } else {
      if (x + w > innerWidth - 12) x = px - w - 18;
      if (y + h > innerHeight - 12) y = py - h - 18;
    }
    if (snap) gsap.set(card, { x, y, rotate: r }); else { kx(x); ky(y); kr(r); }
  };
  const update = (target) => {
    const p = target?.closest?.('[data-preview]');
    if (p) {
      if (img.getAttribute('src') !== p.dataset.preview) img.src = p.dataset.preview;
      code.textContent = p.dataset.code || ''; name.textContent = p.dataset.name || '';
    }
    const was = card.classList.contains('is-on');
    dock = p?.closest('[data-dock]') ? p : null;
    card.classList.toggle('is-on', !!p);
    if (p && !was) place(true);
    c.classList.toggle('is-preview', !!p);
    c.classList.toggle('is-link', !p && !!target?.closest?.('a, button, select, label, input, textarea'));
  };
  addEventListener('pointermove', (e) => {
    px = e.clientX; py = e.clientY;
    if (!shown) { shown = true; gsap.set(c, { x: px, y: py, opacity: 1 }); }
    qx(px); qy(py);
    update(e.target); place(false); lastX = px;
  }, { passive: true });
  document.addEventListener('pointerleave', () => { gsap.to(c, { opacity: 0, duration: 0.3 }); card.classList.remove('is-on'); });
  document.addEventListener('pointerenter', () => gsap.to(c, { opacity: 1, duration: 0.3 }));
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: () => shown && update(document.elementFromPoint(px, py)) });
}

/* ---------- page change: the next livery pulls up, then the page leaves with it ---------- */
const LIVERY = { '': 'metromini', 'index.html': 'metromini', 'work.html': 'aspal', 'about.html': 'busway', 'services.html': 'kopaja', 'contact.html': 'metromini', 'work-kopi-lima-lantai.html': 'metromini', 'work-pasar-malam.html': 'busway', 'work-sinyal.html': 'mikrolet' };
const STOP = { '': 'Home', 'index.html': 'Home', 'work.html': 'Work', 'about.html': 'About', 'services.html': 'Services', 'contact.html': 'Contact', 'work-kopi-lima-lantai.html': 'Route 05', 'work-pasar-malam.html': 'Route 12', 'work-sinyal.html': 'Route 98' };
if (motion) {
  document.addEventListener('click', (e) => {
    const a = e.target.closest?.('a[href]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank') return;
    const url = new URL(a.href, location.href);
    const file = url.pathname.split('/').pop();
    if (url.origin !== location.origin || !(file in LIVERY) || !url.pathname.includes('/sites/agency/') || (url.pathname === location.pathname && url.hash)) return;
    e.preventDefault();
    const bus = document.createElement('div');
    bus.className = `bus l-${LIVERY[file]}`; bus.setAttribute('aria-hidden', 'true');
    bus.innerHTML = `<span>Next stop: ${STOP[file]}</span>`;
    document.body.append(bus);
    try { sessionStorage.setItem('trayek-bus', '1'); } catch {}
    gsap.to(bus, { clipPath: 'inset(0 0 0 0%)', duration: 0.6, ease: ease.inOut, onComplete: () => { location.href = url.href; } });
  });
  // coming back through the history cache: never leave a bus parked over the page
  addEventListener('pageshow', (e) => { if (e.persisted) document.querySelectorAll('.bus').forEach((b) => b.remove()); });
}

/* ---------- menu (phones) ---------- */
const menuBtn = document.querySelector('[data-menu]');
const menu = document.getElementById('site-menu');
if (menuBtn && menu) {
  const links = () => [...menu.querySelectorAll('a')];
  const set = (open) => {
    html.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.querySelector('[data-menu-label]').textContent = open ? 'Close' : 'Menu';
    if (open) { html.classList.remove('hdr-away'); lenis?.stop(); links()[0]?.focus(); } else { lenis?.start(); }
  };
  menuBtn.addEventListener('click', () => set(!html.classList.contains('menu-open')));
  document.addEventListener('keydown', (e) => {
    if (!html.classList.contains('menu-open')) return;
    if (e.key === 'Escape') { set(false); menuBtn.focus(); }
    if (e.key === 'Tab') {
      const items = [menuBtn, ...links()];
      const i = items.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); items[items.length - 1].focus(); }
      else if (!e.shiftKey && i === items.length - 1) { e.preventDefault(); items[0].focus(); }
    }
  });
  matchMedia('(min-width: 861px)').addEventListener('change', (m) => m.matches && set(false));
}

/* ---------- Jakarta time in the header (the studio keeps WIB hours) ---------- */
const clock = document.querySelector('[data-clock]');
if (clock) {
  const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit' });
  const show = () => { clock.textContent = `${fmt.format(new Date())} WIB`; };
  show(); setInterval(show, 20000);
}

/* ---------- project brief form ---------- */
const form = document.querySelector('[data-testid="contact-form"]');
if (form) {
  const ok = document.querySelector('[data-testid="form-success"]');
  const messages = {
    valueMissing: (f) => f.dataset.missing || 'This one is required.',
    typeMismatch: () => 'That email address looks incomplete.',
    tooShort: (f) => `A little more, please: at least ${f.minLength} characters.`,
  };
  const fields = [...form.querySelectorAll('input, select, textarea')].filter((f) => f.willValidate && f.type !== 'checkbox' || f.required);
  const check = (f) => {
    const err = document.getElementById(`${f.id}-err`);
    let msg = '';
    if (!f.validity.valid) {
      const key = Object.keys(messages).find((k) => f.validity[k]);
      msg = key ? messages[key](f) : 'Please check this field.';
    }
    if (err) err.textContent = msg;
    f.setAttribute('aria-invalid', String(!!msg));
    return !msg;
  };
  fields.forEach((f) => {
    f.addEventListener('blur', () => { if (f.value || f.dataset.touched) check(f); f.dataset.touched = '1'; });
    f.addEventListener('input', () => { if (f.getAttribute('aria-invalid') === 'true') check(f); });
    f.addEventListener('change', () => { if (f.getAttribute('aria-invalid') === 'true') check(f); });
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const bad = fields.filter((f) => !check(f));
    if (bad.length) { bad[0].focus(); return; }
    const data = new FormData(form);
    ok.querySelector('[data-echo-name]').textContent = String(data.get('name')).split(' ')[0];
    ok.querySelector('[data-echo-timeline]').textContent = form.timeline.selectedOptions[0].textContent.toLowerCase();
    form.hidden = true;
    ok.hidden = false;
    ok.focus();
    if (motion) gsap.from(ok, { x: 80, duration: 1, ease: ease.out });
  });
}

/* fonts and images change layout: let triggers re-measure once they land */
document.fonts?.ready.then(() => ScrollTrigger.refresh());
addEventListener('load', () => ScrollTrigger.refresh());
