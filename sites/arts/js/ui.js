// Shared chrome for Galeri Sela: header, footer, currency, cart count, mini cart, menu,
// artwork rendering at true proportions, wall labels, reveals.
import { store, GALLERY, ARTISTS, WORKS, KINDS, artistOf, workById, sizesOf, frameOf, outerSize } from './data.js';

export { store };
export { param, PAYMENT_METHODS, qrSvg, TEST_CARDS, formatCardNumber, formatExpiry, cardBrand, paymentMethod } from '/shared/commerce.js';
// The shared core does not recompute totals when the payment method changes (fee stays the old one),
// so totals are recomputed from the order lines for display.
export const orderTotals = (o) => store.totals({ itemsList: o.items, shippingId: o.shippingId, promoCode: o.totals?.promo?.code, paymentId: o.paymentId });
export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const money = (idr, cls = '') => `<span class="price ${cls}" data-idr="${Math.round(idr)}">${store.format(idr)}</span>`;
export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];

document.documentElement.classList.add('js');

const NAV = [
  { href: 'shop.html', label: 'Works', key: 'shop' },
  { href: 'artists.html', label: 'Artists', key: 'artists' },
  { href: 'index.html#exhibition', label: 'Exhibition', key: 'show' },
  { href: 'index.html#visit', label: 'Visit', key: 'visit' },
];

function header(active) {
  const links = NAV.map((n) => `<li><a class="draw" href="${n.href}"${n.key === active ? ' aria-current="page"' : ''}>${n.label}</a></li>`).join('');
  return `
  <div class="hdr__in">
    <a class="hdr__brand" href="index.html" aria-label="Galeri Sela, home"><span>Galeri</span> <em>Sela</em></a>
    <nav class="hdr__nav" aria-label="Main"><ul>${links}</ul></nav>
    <div class="hdr__tools">
      <div class="cur" role="group" aria-label="Currency">
        <button type="button" data-cur="IDR">IDR</button><button type="button" data-cur="USD">USD</button>
      </div>
      <a class="draw hdr__orders" href="orders.html"${active === 'orders' ? ' aria-current="page"' : ''}>Orders</a>
      <a class="hdr__cart" href="cart.html"${active === 'cart' ? ' aria-current="page"' : ''}><span class="hdr__cart-l">Cart</span> <span class="count" data-testid="cart-count" aria-label="items in cart">0</span></a>
      <button type="button" class="hdr__menu" aria-haspopup="dialog" aria-controls="menu">Menu</button>
    </div>
  </div>
  <dialog class="menu" id="menu" aria-label="Menu">
    <div class="menu__top"><span class="hdr__brand" aria-hidden="true"><span>Galeri</span> <em>Sela</em></span><button type="button" class="menu__close">Close</button></div>
    <nav aria-label="Mobile"><ul>
      <li><a href="index.html">Home</a></li>${NAV.map((n) => `<li><a href="${n.href}">${n.label}</a></li>`).join('')}
      <li><a href="orders.html">Your orders</a></li><li><a href="cart.html">Cart</a></li>
    </ul></nav>
    <div class="cur" role="group" aria-label="Currency in menu"><button type="button" data-cur="IDR">IDR</button><button type="button" data-cur="USD">USD</button></div>
    <p class="menu__meta">${GALLERY.address}<br>${GALLERY.hours}</p>
  </dialog>`;
}

function footer() {
  const credits = [
    ['Bromo', 'Harman Abiwardani', 'https://unsplash.com/photos/WLUHO9A_xik'],
    ['Kabut I', 'Taylor Leopold', 'https://unsplash.com/photos/COE-CIGj8VA'],
    ['Kabut II', 'Taylor Leopold', 'https://unsplash.com/photos/OHS0yA7OkrQ'],
    ['Selatan', 'Yuriy Khimanin', 'https://unsplash.com/photos/o4H20aIIAt8'],
  ].map(([w, n, u]) => [`${w} by ${n}`, u]);
  return `
  <div class="ftr__in">
    <p class="ftr__mark" aria-hidden="true">Galeri <em>Sela</em></p>
    <div class="ftr__cols">
      <div><h2 class="ftr__h">Visit</h2><p>${GALLERY.address}<br>${GALLERY.hours}<br>Entry is free.</p></div>
      <div><h2 class="ftr__h">Collect</h2><ul>
        <li><a href="shop.html">All works</a></li><li><a href="artists.html">Artists</a></li>
        <li><a href="orders.html">Your orders</a></li><li><a href="cart.html">Cart</a></li></ul></div>
      <div><h2 class="ftr__h">Ask</h2><ul>
        <li><a href="mailto:${GALLERY.email}">${GALLERY.email}</a></li><li>WhatsApp ${GALLERY.whatsapp}</li></ul></div>
      <div class="ftr__note"><h2 class="ftr__h">Colophon</h2>
        <p>Concept store for a design portfolio. Galeri Sela, its artists, works, address and prices are fictional.</p>
        <p>Photographs by ${credits.map(([n, u]) => `<a href="${u}" rel="noopener">${n}</a>`).join(', ')} via Unsplash, used as placeholders. Paintings, textiles and ceramics are generative SVG drawings made for this site.</p></div>
    </div>
    <p class="ftr__base"><span>Set in Newsreader and Instrument Sans.</span><a href="#top">Back to top</a></p>
  </div>`;
}

// ---------- artwork at true proportions ----------
/** returns the markup of an artwork, framed or not; --ow/--oh are the outer size in cm */
export function art(work, { sizeId, frameId = 'none', eager = false, alt = true, vt = false } = {}) {
  const size = sizesOf(work).find((s) => s.id === sizeId) || sizesOf(work)[0];
  const fId = work.framing ? frameId : 'none';
  const o = outerSize(work, size, fId);
  const mat = fId !== 'none' && (work.kind === 'photo' || work.kind === 'paper') ? 6 : 0;
  const style = `--ow:${o.w};--oh:${o.h};--f:${fId === 'none' ? 0 : (3 / o.w).toFixed(4)};--m:${(mat / o.w).toFixed(4)};--fc:${frameOf(fId).color || 'transparent'}`;
  const a = artistOf(work);
  const altText = alt ? `${work.title} by ${a.name}, ${work.medium.toLowerCase()}` : '';
  const ratio = work.image.endsWith('.jpg') ? [1500, 1000] : [size.w * 10, size.h * 10];
  return `<span class="art art--${work.kind}" data-frame="${fId}" style="${style}"><span class="art__frame"><img src="${work.image}" alt="${esc(altText)}" width="${ratio[0]}" height="${ratio[1]}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"${vt ? ` data-vt="${work.id}"` : ''}></span></span>`;
}

export const dims = (s, work) => `${s.w} × ${s.h}${work.d ? ` × ${work.d}` : ''} cm`;
export function editionText(work, s) {
  if (work.unique) return 'Unique work';
  return `Edition of ${s.edition}`;
}
export function availability(work) {
  const sizes = sizesOf(work);
  const left = sizes.reduce((n, s) => n + s.left, 0);
  if (!left) return { sold: true, text: 'Sold' };
  if (work.unique) return { sold: false, text: 'Available' };
  return { sold: false, text: `${left} of ${sizes.reduce((n, s) => n + s.edition, 0)} available` };
}

/** museum wall label */
export function label(work, { link = false, price = true, tag = 'h3' } = {}) {
  const a = artistOf(work); const s = sizesOf(work)[0]; const av = availability(work);
  const title = `<i>${esc(work.title)}</i>, ${work.year}`;
  return `<div class="label">
    <p class="label__artist">${esc(a.name)} <span>(b. ${a.born}, ${a.place})</span></p>
    <${tag} class="label__title">${link ? `<a href="product.html?id=${work.id}" data-vt-link="${work.id}">${title}</a>` : title}</${tag}>
    <p class="label__meta">${esc(work.medium)}<br>${dims(s, work)}${work.sizes?.length > 1 ? `, ${work.sizes.length} sizes` : ''}<br>${editionText(work, s)}</p>
    ${price ? `<p class="label__price">${av.sold ? '<span class="dot" aria-hidden="true"></span>Sold' : `${work.sizes?.length > 1 ? 'From ' : ''}${money(work.price)}`}</p>` : ''}
  </div>`;
}

// ---------- chrome ----------
function syncCurrency() {
  const c = store.currency();
  $$('[data-cur]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cur === c)));
  $$('[data-idr]').forEach((el) => { el.textContent = store.format(+el.dataset.idr); });
}
function syncCount() {
  const n = store.cart.count();
  $$('[data-testid="cart-count"]').forEach((el) => { el.textContent = String(n); el.setAttribute('aria-label', `${n} ${n === 1 ? 'item' : 'items'} in cart`); el.classList.toggle('is-empty', !n); });
}

export function toast(msg) {
  let t = $('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.append(t); }
  t.textContent = msg; t.classList.add('is-on');
  clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('is-on'), 3200);
}

// mini cart drawer, opened after adding a work
export function openDrawer(lastKey) {
  let d = $('#drawer');
  if (!d) {
    d = document.createElement('dialog'); d.id = 'drawer'; d.className = 'drawer'; d.setAttribute('aria-label', 'Added to cart');
    document.body.append(d);
    d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-close]')) d.close(); });
  }
  const items = store.cart.items();
  const it = items.find((i) => i.key === lastKey) || items[items.length - 1];
  const w = it && workById(it.productId);
  d.innerHTML = `<div class="drawer__in">
    <div class="drawer__top"><h2 class="drawer__h">Added to your cart</h2><button type="button" class="link-btn" data-close>Close</button></div>
    ${w ? `<div class="drawer__item">${art(w, { sizeId: it.product.sizeId, frameId: it.product.frameId, alt: false })}
      <div><p class="label__artist">${esc(artistOf(w).name)}</p><p class="drawer__title"><i>${esc(w.title)}</i>, ${w.year}</p>
      <p class="label__meta">${Object.values(it.options).map(esc).join('<br>')}</p><p>${money(it.unitPrice)}</p></div></div>` : ''}
    <p class="drawer__sum"><span>${store.cart.count()} ${store.cart.count() === 1 ? 'work' : 'works'} in your cart</span>${money(store.cart.subtotal())}</p>
    <div class="drawer__actions"><a class="btn" href="checkout.html"><span>Checkout</span></a><a class="btn btn--ghost" href="cart.html"><span>View cart</span></a></div>
    <p class="drawer__note">Every work ships with a signed certificate of authenticity and full insurance.</p>
  </div>`;
  if (!d.open) d.showModal();
  syncCurrency();
}

function menu() {
  const m = $('#menu'); const btn = $('.hdr__menu');
  btn?.addEventListener('click', () => { m.showModal(); btn.setAttribute('aria-expanded', 'true'); });
  m?.addEventListener('close', () => { btn.setAttribute('aria-expanded', 'false'); btn.focus(); });
  $('.menu__close', m)?.addEventListener('click', () => m.close());
  $$('a', m).forEach((a) => a.addEventListener('click', () => m.close()));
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

// zoom into the artwork: name the clicked image so the cross-document view transition morphs it
function viewTransitions() {
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href*="product.html"]'); if (!a) return;
    $$('[style*="view-transition-name"]').forEach((el) => { el.style.viewTransitionName = ''; });
    const id = new URL(a.href, location.href).searchParams.get('id');
    const img = a.querySelector('img') || $(`img[data-vt="${id}"]`);
    if (img) img.style.viewTransitionName = 'artwork';
  });
  // a transition skipped by a fast redirect (e.g. payment -> order) rejects its promises; that is expected, not an error
  const quiet = (e) => { const vt = e.viewTransition; if (vt) { vt.ready.catch(() => {}); vt.finished.catch(() => {}); vt.updateCallbackDone?.catch(() => {}); } };
  window.addEventListener('pagereveal', quiet);
  window.addEventListener('pageswap', quiet);
  // coming back from a product page: name the matching card so it morphs back
  window.addEventListener('pageshow', () => { $$('img[style*="view-transition-name"]').forEach((el) => { el.style.viewTransitionName = ''; }); });
}

export function initPage(active) {
  const h = $('#site-header'); if (h) { h.innerHTML = header(active); h.classList.add('hdr'); }
  const f = $('#site-footer'); if (f) { f.innerHTML = footer(); f.classList.add('ftr'); }
  $$('[data-cur]').forEach((b) => b.addEventListener('click', () => store.setCurrency(b.dataset.cur)));
  store.on(() => { syncCurrency(); syncCount(); });
  syncCurrency(); syncCount(); menu(); viewTransitions();
  reveals();
}

export { ARTISTS, WORKS, KINDS, artistOf, workById, sizesOf };
