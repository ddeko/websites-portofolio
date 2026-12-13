// Site chrome shared by every Embun page: window layer, header, mobile menu, footer, bag drawer,
// currency toggle, live cart count, reveals. Each page imports { boot } and calls it first.
import { store, imgFor, fmt } from './store.js';
import { initDew } from './dew.js';
import { gsap } from 'gsap';

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

const NAV = [
  { href: 'shop.html', label: 'Shop', key: 'shop' },
  { href: 'shop.html?cat=routine', label: 'Routines', key: 'routine' },
  { href: 'quiz.html', label: 'Skin quiz', key: 'quiz' },
  { href: 'orders.html', label: 'Orders', key: 'orders' },
];

const roll = (label) => `<span class="roll"><span>${label}</span><span aria-hidden="true">${label}</span></span>`;

function header(current) {
  const links = NAV.map((n) => `<li><a class="nav__link" href="${n.href}"${n.key === current ? ' aria-current="page"' : ''}>${roll(n.label)}</a></li>`).join('');
  return `
  <a class="skip" href="#main">Skip to content</a>
  <header class="bar" id="bar">
    <a class="brand" href="index.html"><span class="brand__drop" aria-hidden="true"></span>embun<span class="sr-only">, home</span></a>
    <nav class="nav" aria-label="Main"><ul>${links}</ul></nav>
    <div class="bar__tools">
      <div class="cur" role="group" aria-label="Currency">
        <button type="button" class="cur__btn" data-cur="IDR">IDR</button><button type="button" class="cur__btn" data-cur="USD">USD</button>
      </div>
      <a class="bag" href="cart.html"><span class="bag__label">Bag</span><span class="sr-only">, items:</span><span class="bag__count" data-testid="cart-count" aria-live="polite">0</span></a>
      <button type="button" class="menu-btn" aria-expanded="false" aria-controls="sheet"><span class="sr-only">Menu</span><span class="menu-btn__bars" aria-hidden="true"></span></button>
    </div>
  </header>
  <div class="sheet glass" id="sheet" role="dialog" aria-modal="true" aria-label="Menu" hidden>
    <nav aria-label="Mobile"><ul>${NAV.map((n) => `<li><a href="${n.href}"${n.key === current ? ' aria-current="page"' : ''}>${n.label}</a></li>`).join('')}
      <li><a href="cart.html">Bag</a></li></ul></nav>
    <div class="cur" role="group" aria-label="Currency"><button type="button" class="cur__btn" data-cur="IDR">IDR</button><button type="button" class="cur__btn" data-cur="USD">USD</button></div>
    <p class="sheet__note">Free samples with every order. GoSend same day in Jabodetabek and Bandung.</p>
  </div>`;
}

function footer() {
  return `
  <footer class="foot">
    <div class="foot__panel glass">
      <p class="foot__word" aria-hidden="true">embun</p>
      <div class="foot__cols">
        <div><h2 class="foot__h">Shop</h2><ul>
          <li><a href="shop.html?cat=serum">Serums</a></li><li><a href="shop.html?cat=sunscreen">Sunscreen</a></li>
          <li><a href="shop.html?cat=lip">Lip tint</a></li><li><a href="shop.html?cat=routine">Routines</a></li></ul></div>
        <div><h2 class="foot__h">Help</h2><ul>
          <li><a href="orders.html">Track an order</a></li><li><a href="quiz.html">Skin quiz</a></li>
          <li><a href="mailto:halo@embun.example">halo@embun.example</a></li><li><a href="cart.html">Your bag</a></li></ul></div>
        <div class="foot__about"><h2 class="foot__h">About this store</h2>
          <p>Concept store for a design portfolio. Embun, its products, reviews and BPOM numbers are fictional placeholders. Nothing here is for sale.</p>
          <p class="foot__credit">Photos from Unsplash via Picsum, placeholders: Noah Baslé (window), McDobbie Hu, Buzo Jesús, 贝莉儿 NG, Brian Jimenez, Schicka, Nithya Ramanujam. Bottles are generated SVG.</p>
        </div>
      </div>
    </div>
  </footer>`;
}

function drawer() {
  return `<div class="drawer" id="drawer" hidden>
    <div class="drawer__scrim" data-close></div>
    <aside class="drawer__panel glass" role="dialog" aria-modal="true" aria-labelledby="drawer-title" tabindex="-1">
      <div class="drawer__head"><h2 id="drawer-title" class="drawer__title">Added to your bag</h2>
        <button type="button" class="icon-btn" data-close aria-label="Close bag">×</button></div>
      <div class="drawer__body"></div>
      <div class="drawer__foot">
        <p class="drawer__sub"><span>Subtotal</span><span data-drawer-sub></span></p>
        <p class="drawer__hint">Pick two free samples in your bag.</p>
        <div class="drawer__actions"><a class="btn btn--glass" href="cart.html"><span>View bag</span></a><a class="btn" href="checkout.html"><span>Checkout</span></a></div>
      </div>
    </aside></div>`;
}

let lastFocus = null;
export function openDrawer() {
  const d = $('#drawer'); if (!d) return;
  const items = store.cart.items();
  $('.drawer__body', d).innerHTML = items.length ? `<ul class="mini">${items.map((i) => `
    <li class="mini__item"><img src="${imgFor(i.product, i.options)}" alt="" width="56" height="70">
    <div><p class="mini__name">${esc(i.product.name)}</p><p class="mini__meta">${esc(optText(i))}, qty ${i.qty}</p></div>
    <p class="mini__price">${i.lineTotal ? fmt(i.lineTotal) : 'Free'}</p></li>`).join('')}</ul>` : '<p>Your bag is empty.</p>';
  $('[data-drawer-sub]', d).textContent = fmt(store.cart.subtotal());
  lastFocus = document.activeElement;
  d.hidden = false;
  requestAnimationFrame(() => d.classList.add('is-open'));
  $('.drawer__panel', d).focus();
}
export function closeDrawer() {
  const d = $('#drawer'); if (!d || d.hidden) return;
  d.classList.remove('is-open');
  setTimeout(() => { d.hidden = true; }, reduced() ? 0 : 350);
  lastFocus?.focus?.();
}

export function optText(i) {
  const bits = [];
  if (i.options?.shade) bits.push(`Shade ${i.options.shade}`);
  if (i.options?.plan) bits.push(`Subscription, ${i.options.plan.toLowerCase()}`);
  if (i.product.sample) bits.push('Free sample');
  if (!bits.length) bits.push(i.product.size || 'One-time');
  return bits.join(', ');
}

function trap(container, e) {
  if (e.key !== 'Tab') return;
  const f = $$('a[href], button:not([disabled]), input, select, [tabindex]:not([tabindex="-1"])', container).filter((x) => x.offsetParent !== null);
  if (!f.length) return;
  const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}

function wireChrome() {
  // currency
  const syncCur = () => { $$('.cur__btn').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cur === store.currency()))); $$('.cur').forEach((c) => c.classList.toggle('is-usd', store.currency() === 'USD')); };
  $$('.cur__btn').forEach((b) => b.addEventListener('click', () => store.setCurrency(b.dataset.cur)));
  // cart count
  const syncCount = () => $$('[data-testid="cart-count"]').forEach((el) => { el.textContent = String(store.cart.count()); });
  store.on(() => { syncCur(); syncCount(); });
  syncCur(); syncCount();

  // mobile sheet
  const btn = $('.menu-btn'), sheet = $('#sheet');
  const setSheet = (open) => {
    btn.setAttribute('aria-expanded', String(open));
    sheet.hidden = !open;
    document.documentElement.classList.toggle('sheet-open', open);
    if (open) $('a', sheet).focus(); else btn.focus();
  };
  btn.addEventListener('click', () => setSheet(sheet.hidden));
  sheet.addEventListener('keydown', (e) => { if (e.key === 'Escape') setSheet(false); trap(sheet, e); });

  // drawer
  const d = $('#drawer');
  d.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closeDrawer(); });
  d.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeDrawer(); trap(d, e); });

  // header steps aside on scroll down, returns on scroll up (read on the one gsap clock)
  let lastY = scrollY;
  const bar = $('#bar');
  gsap.ticker.add(() => {
    const y = scrollY;
    if (Math.abs(y - lastY) < 6) return;
    const hide = y > lastY && y > 240 && !document.documentElement.classList.contains('sheet-open') && !bar.contains(document.activeElement);
    bar.classList.toggle('is-hidden', hide);
    lastY = y;
  });
}

function reveals() {
  const els = $$('[data-reveal]');
  if (reduced() || !('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('is-in')); return; }
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  els.forEach((e) => io.observe(e));
}
export const observeReveals = reveals;

/** Mount the chrome. opts: { current, fog, intro } */
export function boot({ current = '', fog = 0.86, beads = 0.6, intro = null } = {}) {
  document.documentElement.classList.add('js');
  const win = document.createElement('div');
  win.className = 'window';
  win.setAttribute('aria-hidden', 'true');
  win.innerHTML = '<img class="window__photo" src="/assets/beauty/window/958.jpg" srcset="/assets/beauty/window/958-720.jpg 720w, /assets/beauty/window/958.jpg 1600w" sizes="100vw" alt="" width="1920" height="1200" decoding="async"><div class="window__veil"></div><div class="window__beads"></div>';
  document.body.prepend(win);
  document.body.insertAdjacentHTML('afterbegin', header(current));
  document.body.insertAdjacentHTML('beforeend', footer() + drawer() + '<div class="toast" role="status" aria-live="polite"></div>');
  wireChrome();
  reveals();
  const dew = initDew(win, { fog, beads, intro });
  return { dew };
}

let toastT;
export function toast(msg) {
  const t = $('.toast'); if (!t) return;
  t.textContent = msg; t.classList.add('is-on');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('is-on'), 2600);
}

export function stars(n) {
  const full = Math.round(n);
  return `<span class="stars" aria-hidden="true">${'★'.repeat(full)}${'☆'.repeat(5 - full)}</span>`;
}

/** product card markup used by shop, home and related lists */
export function card(p, { big = false } = {}) {
  return `<a class="card glass${big ? ' card--big' : ''}" href="product.html?id=${p.id}" data-testid="product-card" data-reveal>
    <span class="card__media"><img src="${p.image}" alt="${esc(p.name)} bottle, generated illustration" width="400" height="500" decoding="async"></span>
    ${p.badge ? `<span class="card__badge">${esc(p.badge)}</span>` : ''}
    <span class="card__body">
      <span class="card__name">${esc(p.name)}</span>
      <span class="card__line">${esc(p.tagline)}</span>
      ${big ? `<span class="card__key"><span class="kicker">Key active</span>${esc(p.actives[0].name)}${p.actives[0].pct ? `, ${p.actives[0].pct}` : ''}. ${esc(p.actives[0].role)}.</span><span class="card__cta">Choose and add to bag <span class="arrow" aria-hidden="true">→</span></span>` : ''}
      <span class="card__meta"><span class="card__price" data-price="${p.price}">${fmt(p.price)}</span><span class="card__rate">${stars(p.rating)}<span>${p.rating.toFixed(1)}</span><span class="sr-only"> out of 5 from ${p.reviews} reviews</span></span></span>
    </span>
  </a>`;
}

/** re-render [data-price] nodes when the currency changes */
export function livePrices(root = document) {
  const run = () => $$('[data-price]', root).forEach((el) => { el.textContent = fmt(+el.dataset.price); });
  store.on(run);
  run();
  return run;
}

