// Shared chrome for every Sandang Works page: header, mobile menu, mini order drawer, footer,
// currency toggle, small helpers and the "measure, then lock" motion language.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { store, CHART_BASE, COLOURS } from './store.js';
import { garmentSvg } from './drawing.js';

gsap.registerPlugin(ScrollTrigger);

export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const fmt = (n) => store.format(n);
export const num = (n) => new Intl.NumberFormat('en-US').format(n);
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];

export const thumb = (product, options = {}, extra = {}) => garmentSvg(product.type, {
  colour: COLOURS[options.colour] || COLOURS[product.options?.colour?.[0]] || '#F3F3EF',
  measure: false, ...extra,
});
export { CHART_BASE };

const NAV = [
  { href: 'shop.html', label: 'Blanks', key: 'shop' },
  { href: 'quote.html', label: 'OEM quote', key: 'quote' },
  { href: 'orders.html', label: 'Orders', key: 'orders' },
];

const roll = (label) => `<span class="roll"><span>${label}</span><span aria-hidden="true">${label}</span></span>`;

function header(current) {
  const cur = store.currency();
  return `
  <div class="bar">
    <a class="brand" href="index.html" aria-label="Sandang Works, home">
      <svg viewBox="0 0 28 28" width="28" height="28" aria-hidden="true"><rect x=".75" y=".75" width="26.5" height="26.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M6 20 L22 8 M6 8 h6 M16 20 h6" stroke="currentColor" stroke-width="1.5"/></svg>
      <span>Sandang<b>/</b>Works</span>
    </a>
    <nav class="nav" aria-label="Main">
      <ul>${NAV.map((n) => `<li><a href="${n.href}" ${current === n.key ? 'aria-current="page"' : ''}>${roll(n.label)}</a></li>`).join('')}</ul>
    </nav>
    <div class="bar__tools">
      <div class="cur" role="group" aria-label="Currency">
        <button type="button" data-cur="IDR" aria-pressed="${cur === 'IDR'}">IDR</button><button type="button" data-cur="USD" aria-pressed="${cur === 'USD'}">USD</button>
      </div>
      <a class="cartlink" href="cart.html" ${current === 'cart' ? 'aria-current="page"' : ''}>
        <span class="cartlink__label">Order</span><span class="cartlink__count" data-testid="cart-count">${store.cart.count()}</span><span class="cartlink__unit" aria-hidden="true">pcs</span>
      </a>
      <button type="button" class="menubtn" aria-expanded="false" aria-controls="menu"><span class="menubtn__lines" aria-hidden="true"></span><span class="sr">Menu</span></button>
    </div>
  </div>
  <div class="menu" id="menu" hidden>
    <nav aria-label="Mobile">
      <ol>${[{ href: 'index.html', label: 'Home', key: 'home' }, ...NAV, { href: 'cart.html', label: 'Order sheet', key: 'cart' }].map((n, i) => `<li><a href="${n.href}" ${current === n.key ? 'aria-current="page"' : ''}><span class="menu__n">${String(i + 1).padStart(2, '0')}</span>${n.label}</a></li>`).join('')}</ol>
    </nav>
    <p class="menu__foot">Plant 01 Majalaya, Bandung<br>Plant 02 Sukoharjo, Solo</p>
  </div>`;
}

function footer() {
  return `
  <div class="foot__grid">
    <div class="foot__mark" aria-hidden="true">Sandang/Works</div>
    <div>
      <h2 class="foot__h">Plants</h2>
      <p>Plant 01, Jl. Raya Laswi 118, Majalaya, Kab. Bandung 40382<br>Plant 02, Kawasan Industri Nguter, Sukoharjo, Jawa Tengah 57571</p>
    </div>
    <div>
      <h2 class="foot__h">Merchandising desk</h2>
      <p><a class="link" href="mailto:rfq@sandangworks.example">rfq@sandangworks.example</a><br><a class="link" href="https://wa.me/62225951234">WhatsApp +62 22 5950 1234</a><br>Monday to Saturday, 08.00 to 17.00 WIB</p>
    </div>
    <div>
      <h2 class="foot__h">Buy</h2>
      <ul class="foot__links"><li><a href="shop.html">Blank garments</a></li><li><a href="quote.html">OEM quote builder</a></li><li><a href="product.html?id=pp-sample">Order a sample</a></li><li><a href="orders.html">Order history</a></li></ul>
    </div>
  </div>
  <div class="foot__legal">
    <p>Concept store for a design portfolio. Sandang Works, its plants, addresses and capacity figures are fictional; nothing here can be bought.</p>
    <p>Photos: Padurariu Alexandru, Eli DeFaria on Unsplash via Picsum (placeholders). Garment flats, trims and fabric swatches drawn in SVG.</p>
  </div>`;
}

let drawerEl;
function drawer() {
  drawerEl = document.createElement('div');
  drawerEl.className = 'drawer';
  drawerEl.hidden = true;
  drawerEl.innerHTML = `<div class="drawer__scrim" data-close></div>
    <aside class="drawer__panel" role="dialog" aria-modal="true" aria-labelledby="drawer-title" tabindex="-1">
      <div class="drawer__head"><h2 id="drawer-title">Added to your order sheet</h2><button type="button" class="iconbtn" data-close aria-label="Close">×</button></div>
      <div class="drawer__body"></div>
      <div class="drawer__foot"><a class="btn btn--ink" href="cart.html" data-fill><span class="btn__fill" aria-hidden="true"></span><span>Review order sheet</span></a><button type="button" class="btn btn--ghost" data-close>Keep browsing</button></div>
    </aside>`;
  document.body.append(drawerEl);
  drawerEl.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closeDrawer(); });
  drawerEl.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeDrawer(); trap(e, drawerEl.querySelector('.drawer__panel')); });
}
let lastFocus;
export function openDrawer() {
  const items = store.cart.items();
  const sub = store.cart.subtotal();
  drawerEl.querySelector('.drawer__body').innerHTML = `<ul class="drawer__list">${items.map((i) => `
    <li><div class="drawer__thumb">${thumb(i.product, i.options)}</div><div><p class="drawer__name">${esc(i.product.name)}</p><p class="mono small">${num(i.qty)} pcs × ${fmt(i.unitPrice)}</p></div><p class="mono">${fmt(i.lineTotal)}</p></li>`).join('')}</ul>
    <dl class="sums"><div><dt>Subtotal, ex. PPN</dt><dd>${fmt(sub)}</dd></div><div><dt>30% deposit at checkout</dt><dd>${fmt(Math.round(sub * 1.11 * 0.3))}</dd></div></dl>`;
  lastFocus = document.activeElement;
  drawerEl.hidden = false;
  document.documentElement.classList.add('is-locked');
  requestAnimationFrame(() => { drawerEl.classList.add('is-open'); drawerEl.querySelector('.drawer__panel').focus(); });
}
export function closeDrawer() {
  drawerEl.classList.remove('is-open');
  document.documentElement.classList.remove('is-locked');
  setTimeout(() => { drawerEl.hidden = true; }, reduced() ? 0 : 400);
  lastFocus?.focus?.();
}

function trap(e, root) {
  if (e.key !== 'Tab') return;
  const f = $$('a[href],button:not([disabled]),input,select,textarea,[tabindex="0"]', root).filter((x) => x.offsetParent !== null);
  if (!f.length) return;
  if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); }
  else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); }
}

function wireHeader(root) {
  root.addEventListener('click', (e) => {
    const c = e.target.closest('[data-cur]');
    if (c) store.setCurrency(c.dataset.cur);
  });
  const btn = $('.menubtn', root); const menu = $('#menu', root);
  const set = (open) => {
    btn.setAttribute('aria-expanded', String(open));
    menu.hidden = !open;
    document.documentElement.classList.toggle('is-menu', open);
    if (open) $('a', menu).focus(); else btn.focus();
  };
  btn.addEventListener('click', () => set(menu.hidden));
  menu.addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
  root.addEventListener('keydown', (e) => { if (!menu.hidden) trap(e, root); });
}

function syncHeader() {
  const cur = store.currency();
  $$('[data-cur]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cur === cur)));
  const n = store.cart.count();
  $$('[data-testid="cart-count"]').forEach((el) => { if (el.textContent !== String(n)) { el.textContent = n; el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); } });

}

// Button fill from the pointer's side (primary CTAs)
function buttonFill() {
  if (reduced() || matchMedia('(hover: none)').matches) return;
  document.addEventListener('pointerover', (e) => {
    const btn = e.target.closest('[data-fill]'); if (!btn || btn.contains(e.relatedTarget)) return;
    const fill = btn.querySelector('.btn__fill'); if (!fill) return;
    const r = btn.getBoundingClientRect(); const at = `${e.clientX - r.left}px ${e.clientY - r.top}px`;
    gsap.set(fill, { clipPath: `circle(0% at ${at})` });
    btn.classList.add('is-filled');
    gsap.to(fill, { clipPath: `circle(150% at ${at})`, duration: 0.55, ease: 'power3.out', overwrite: true });
  });
  document.addEventListener('pointerout', (e) => {
    const btn = e.target.closest('[data-fill]'); if (!btn || btn.contains(e.relatedTarget)) return;
    const fill = btn.querySelector('.btn__fill'); if (!fill) return;
    const r = btn.getBoundingClientRect(); const at = `${e.clientX - r.left}px ${e.clientY - r.top}px`;
    btn.classList.remove('is-filled');
    gsap.to(fill, { clipPath: `circle(0% at ${at})`, duration: 0.45, ease: 'power3.out', overwrite: true });
  });
}

// "measure, then lock": hairline rules draw across, then content settles 8 px.
export function reveals(scope = document) {
  if (reduced()) return;
  $$('[data-rule]', scope).forEach((el) => {
    gsap.fromTo(el, { '--rule': 0 }, { '--rule': 1, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  });
  ScrollTrigger.batch($$('[data-reveal]', scope), {
    start: 'top 90%', once: true,
    onEnter: (els) => gsap.fromTo(els, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'expo.out', stagger: 0.06, overwrite: true }),
  });
}

// draw the dimension lines of any garment svg inside root
export function measureIn(root, delay = 0) {
  if (reduced() || !root) return;
  const lines = $$('.dim__line, .dim__ext', root);
  const labels = $$('.dim__label', root);
  lines.forEach((l) => { const len = l.getTotalLength?.() || 300; l.style.strokeDasharray = l.classList.contains('dim__ext') ? '2 3' : `${len}`; if (!l.classList.contains('dim__ext')) l.style.strokeDashoffset = len; });
  gsap.to($$('.dim__line', root), { strokeDashoffset: 0, duration: 0.9, ease: 'expo.inOut', delay, stagger: 0.12 });
  gsap.fromTo($$('.dim__ext', root), { opacity: 0 }, { opacity: 1, duration: 0.4, delay, stagger: 0.12 });
  gsap.fromTo(labels, { opacity: 0, y: 4 }, { opacity: 1, y: 0, duration: 0.5, delay: delay + 0.55, stagger: 0.12, ease: 'power3.out' });
}

export function mountChrome(current) {
  const h = $('#site-header'); const f = $('#site-footer');
  if (h) { h.innerHTML = header(current); wireHeader(h); }
  if (f) f.innerHTML = footer();
  drawer();
  store.on(syncHeader);
  buttonFill();
  // header steps aside while scrolling down on long pages, returns on scroll up
  if (h && !reduced()) {
    let last = 0;
    ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (s) => {
      const y = s.scroll(); const down = y > last && y > 160; last = y;
      h.classList.toggle('is-tucked', down && document.documentElement.classList.contains('is-menu') === false);
    } });
  }
}

export const emptyState = (title, body, href = 'shop.html', cta = 'Browse blanks') => `
  <div class="empty"><div class="empty__fig" aria-hidden="true">${garmentSvg('tee', { colour: '#E8E9E4', measure: false })}</div>
  <h2>${title}</h2><p>${body}</p><a class="btn btn--ink" href="${href}" data-fill><span class="btn__fill" aria-hidden="true"></span><span>${cta}</span></a></div>`;

export const statusBadge = (s) => `<span class="badge badge--${esc(s)}">${esc(store.statusLabel(s))}</span>`;

export const dateTime = (iso) => new Date(iso).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
