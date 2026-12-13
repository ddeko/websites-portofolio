import { gsap } from 'gsap';
import { store, PRODUCTS, CATEGORIES, COLORS, totalStock, stockState } from './store.js';

export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const fine = () => matchMedia('(hover: hover) and (pointer: fine)').matches;
export const money = (n) => store.format(n);
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const fmtDate = (iso, time = true) => new Date(iso).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', ...(time ? { hour: '2-digit', minute: '2-digit' } : {}) });

export const PHOTO_ALT = {
  22: 'Man in a dark suit crossing a marked asphalt road, shot from above',
  91: 'Close crop of a chunky knit cardigan, hands holding a twin-lens camera',
  338: 'Person in a grey knit hoodie looking out at a calm sea',
  375: 'Person in a hood and glasses among wild daisies',
  455: 'Legs in straight jeans and lace-up boots standing on rocks',
  473: 'Figure in a long dark coat on a jetty in the mist',
  604: 'Seated figure in jeans and ankle boots on a wooden step',
  660: 'Hands in a chunky knit sleeve holding a sparkler',
  662: 'Legs in black trousers and white sneakers on wet ground',
  669: 'Person in a hooded parka and rib beanie, seen from behind',
  786: 'Figure in a long hooded tunic standing in a pine forest',
  823: 'Woman in a rib beanie raising a film camera',
  832: 'Woman in a round-collar blouse reading, looking down',
  856: 'Man in a white poplin shirt and dark blazer holding a cup',
  858: 'Mid-stride legs in dark trousers on a sunlit pavement',
  883: 'Man in a quilted puffer jacket facing a mountain lake',
  1005: 'Person in a long wool coat and scarf, wearing sunglasses',
  1027: 'Close portrait of a woman with loose curls, looking aside',
  758: 'Woven stole with a geometric pattern draped over a knit',
  1011: 'Woman in a canoe on a still lake, seen from behind',
};

const CREDITS = [
  [22, 'Alejandro Escamilla'], [91, 'Jennifer Trovato'], [338, 'Patryk Sobczak'], [375, 'Wellington Sanipe'], [455, 'Amanda Sandlin'],
  [473, 'Todd Quackenbush'], [604, 'Chelsea Francis'], [660, 'Morgan Sessions'], [662, 'Caleb Ekeroth'], [669, 'Luke Pamer'],
  [786, 'Jordan Sanchez'], [823, 'Benjamin Combs'], [832, 'hieu le'], [856, 'Olu Eletu'], [858, 'Taylor Jacobs'], [883, 'Joshua Earle'],
  [1005, 'Matthew Wiebe'], [1027, 'Roksolana Zasiadko'], [758, 'Eli DeFaria'], [1011, 'Roberto Nickson'],
];

// ---------- product card ----------
export function swatches(p) {
  return `<span class="swatches" aria-label="Colours: ${esc(p.colors.join(', '))}">${p.colors.map((c) => `<i style="--c:${COLORS[c]}" title="${esc(c)}"></i>`).join('')}</span>`;
}
export function cardHTML(p, { h = 'h3', eager = false } = {}) {
  const st = stockState(totalStock(p));
  const sizes = Object.entries(p.stockBySize).map(([s, n]) => `<span${n ? '' : ' class="is-out"'}>${esc(s)}</span>`).join('');
  return `<a class="card" href="product.html?id=${p.id}" data-testid="product-card" data-id="${p.id}">
    <span class="card__media">
      <img src="${p.image}" alt="${esc(PHOTO_ALT[p.photo] || p.name)}" width="560" height="700" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">
      <span class="card__strip" aria-hidden="true"><b>Sizes</b>${sizes}</span>
      ${st.key !== 'in' ? `<span class="tag tag--${st.key}">${st.key === 'low' ? 'Low stock' : st.label}</span>` : ''}
    </span>
    <span class="card__meta">
      <span class="mono card__sku">${p.sku}</span>
      <${h} class="card__name">${esc(p.name)}<span class="card__en">${esc(p.en)}</span></${h}>
      <span class="card__price" data-price="${p.price}">${money(p.price)}</span>
      <span class="mono card__fabric">${esc(p.fabric.split(/\.\s/)[0].replace(/\.$/, ''))}</span>
      ${swatches(p)}
    </span>
  </a>`;
}
// re-price everything with data-price after a currency switch
export function repriceAll(root = document) {
  $$('[data-price]', root).forEach((el) => { el.textContent = money(+el.dataset.price); });
}

// ---------- toast ----------
let toastT;
export function toast(msg) {
  const t = $('#toast'); if (!t) return;
  t.textContent = msg; t.classList.add('is-on');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('is-on'), 2600);
}

// ---------- dialogs (native <dialog>, animated) ----------
export function openDialog(d, from = 'right') {
  if (d.open) return;
  d.showModal(); document.documentElement.classList.add('has-dialog');
  const panel = d.querySelector('.dlg__panel') || d;
  if (!reduced()) {
    const v = from === 'right' ? { xPercent: 100 } : from === 'top' ? { clipPath: 'inset(0 0 100% 0)' } : { yPercent: 6, autoAlpha: 0 };
    gsap.fromTo(panel, v, { xPercent: 0, yPercent: 0, autoAlpha: 1, clipPath: 'inset(0 0 0% 0)', duration: from === 'top' ? 0.6 : 0.5, ease: 'expo.out', clearProps: 'all' });
  }
}
export function closeDialog(d) {
  if (!d.open) return;
  const done = () => { d.close(); document.documentElement.classList.remove('has-dialog'); };
  const panel = d.querySelector('.dlg__panel') || d;
  if (reduced()) return done();
  const to = d.classList.contains('drawer') ? { xPercent: 100 } : d.classList.contains('menu') ? { clipPath: 'inset(0 0 100% 0)' } : { autoAlpha: 0, yPercent: 4 };
  gsap.to(panel, { ...to, duration: 0.35, ease: 'power3.in', onComplete: () => { done(); gsap.set(panel, { clearProps: 'all' }); } });
}
function wireDialog(d) {
  d.addEventListener('cancel', (e) => { e.preventDefault(); closeDialog(d); });
  d.addEventListener('click', (e) => { if (e.target === d) closeDialog(d); });
  d.addEventListener('close', () => document.documentElement.classList.remove('has-dialog'));
  $$('[data-close]', d).forEach((b) => b.addEventListener('click', () => closeDialog(d)));
}

// ---------- chrome ----------
const NAV = [
  ['shop', 'shop.html', 'Shop'],
  ['lookbook', './#lookbook', 'Lookbook'],
  ['orders', 'orders.html', 'Orders'],
];

function headerHTML(page) {
  return `
  <header class="hdr" id="top">
    <a class="hdr__logo" href="./"><span>BLOK<span class="sr-only">, home</span></span><span class="mono hdr__city" aria-hidden="true">JKT/SEL</span></a>
    <nav class="hdr__nav" aria-label="Primary">
      ${NAV.map(([k, href, label]) => `<a class="draw" href="${href}"${k === page ? ' aria-current="page"' : ''}>${label}</a>`).join('')}
    </nav>
    <div class="hdr__tools">
      <div class="cur" role="group" aria-label="Currency">
        <button type="button" data-cur="IDR">IDR</button><button type="button" data-cur="USD">USD</button>
      </div>
      <button type="button" class="bag" data-open-cart aria-haspopup="dialog">Bag <span class="bag__n" data-testid="cart-count" aria-live="polite">0</span></button>
      <button type="button" class="menu-btn" aria-haspopup="dialog" aria-controls="menu">Menu</button>
    </div>
  </header>`;
}

function menuHTML(page) {
  return `
  <dialog class="menu" id="menu" aria-label="Menu">
    <div class="dlg__panel menu__panel seng">
      <div class="menu__top"><span class="mono">Menu</span><button type="button" class="menu__close" data-close>Close</button></div>
      <nav aria-label="Mobile">
        <a href="./"${page === 'home' ? ' aria-current="page"' : ''}>Home</a>
        ${NAV.map(([k, href, label]) => `<a href="${href}"${k === page ? ' aria-current="page"' : ''}>${label}</a>`).join('')}
        <a href="cart.html"${page === 'cart' ? ' aria-current="page"' : ''}>Bag</a>
      </nav>
      <ul class="menu__cats mono">${CATEGORIES.map((c) => `<li><a href="shop.html?c=${c.id}">${c.label}</a></li>`).join('')}</ul>
      <p class="mono menu__addr">Jl. Melawai Raya 14, Blok M, Jakarta Selatan 12160</p>
    </div>
  </dialog>`;
}

function drawerHTML() {
  return `
  <dialog class="drawer" id="drawer" aria-labelledby="drawer-title">
    <div class="dlg__panel drawer__panel">
      <div class="drawer__top"><h2 id="drawer-title" class="drawer__title">Bag <span class="mono" id="drawer-n"></span></h2><button type="button" class="link-btn" data-close>Close</button></div>
      <div class="drawer__body" id="drawer-body"></div>
    </div>
  </dialog>`;
}

function footerHTML() {
  return `
  <footer class="ftr">
    <div class="ftr__grid">
      <div class="ftr__col">
        <h2 class="mono ftr__h">Shop</h2>
        <ul>${CATEGORIES.map((c) => `<li><a href="shop.html?c=${c.id}">${c.label}</a></li>`).join('')}</ul>
      </div>
      <div class="ftr__col">
        <h2 class="mono ftr__h">Help</h2>
        <ul>
          <li><a href="orders.html">Track an order</a></li>
          <li><a href="cart.html">Your bag</a></li>
          <li><a href="mailto:halo@blok.example">halo@blok.example</a></li>
          <li><a href="https://wa.me/6281200000000" rel="noopener">WhatsApp +62 812 0000 0000</a></li>
        </ul>
      </div>
      <div class="ftr__col">
        <h2 class="mono ftr__h">Studio</h2>
        <p>Jl. Melawai Raya 14<br>Blok M, Jakarta Selatan 12160<br>Mon to Sat, 11.00 to 20.00 WIB</p>
      </div>
      <div class="ftr__col">
        <h2 class="mono ftr__h">Terms</h2>
        <p>Free returns within 14 days. GoSend Instant inside Jakarta. DHL to 220 countries. Prices include PPN 11% at checkout.</p>
      </div>
    </div>
    <p class="ftr__mark" aria-hidden="true"><span>B</span><span>L</span><span>O</span><span>K</span></p>
    <div class="ftr__base">
      <p><strong>Concept store for a design portfolio.</strong> BLOK is a fictional label; no orders are real and no money moves.</p>
      <p class="mono ftr__credits">Photos via Unsplash (Unsplash License), converted to black and white, placeholders: ${CREDITS.map(([, a]) => esc(a)).filter((v, i, a) => a.indexOf(v) === i).join(', ')}.</p>
    </div>
  </footer>`;
}

export function drawerItemsHTML() {
  const items = store.cart.items();
  if (!items.length) return `<div class="empty"><p class="empty__big">Your bag is empty.</p><a class="btn" href="shop.html"><span>Shop drop 04</span></a></div>`;
  const sub = store.cart.subtotal();
  const freeAt = 1000000; const left = Math.max(0, freeAt - sub);
  return `
    <p class="ship-meter mono">${left ? `Spend ${money(left)} more, then use code ONGKIR for free shipping.` : 'Free shipping unlocked: use code ONGKIR at checkout.'}<span class="ship-meter__bar"><i style="--p:${Math.min(1, sub / freeAt)}"></i></span></p>
    <ul class="mini">
      ${items.map((i) => `
      <li class="mini__item">
        <img src="${i.product.image}" alt="" width="112" height="140" loading="lazy">
        <div>
          <p class="mini__name"><a href="product.html?id=${i.productId}">${esc(i.product.name)}</a></p>
          <p class="mono mini__opt">${esc(i.product.sku)}, ${esc(i.options.size || '')}, ${esc(i.options.color || '')}</p>
          <div class="qty qty--s" role="group" aria-label="Quantity for ${esc(i.product.name)}">
            <button type="button" data-q="-1" data-key="${esc(i.key)}" aria-label="One fewer">-</button><span>${i.qty}</span><button type="button" data-q="1" data-key="${esc(i.key)}" aria-label="One more">+</button>
          </div>
        </div>
        <div class="mini__right"><span>${money(i.lineTotal)}</span><button type="button" class="link-btn" data-rm="${esc(i.key)}">Remove</button></div>
      </li>`).join('')}
    </ul>
    <div class="drawer__foot">
      <p class="row"><span>Subtotal</span><strong>${money(sub)}</strong></p>
      <p class="mono muted">Shipping, PPN 11% and payment fees are worked out at checkout.</p>
      <div class="drawer__ctas"><a class="btn btn--ghost" href="cart.html"><span>View bag</span></a><a class="btn" href="checkout.html"><span>Checkout</span></a></div>
    </div>`;
}

function renderDrawer() {
  const body = $('#drawer-body'); if (!body) return;
  body.innerHTML = drawerItemsHTML();
  const n = store.cart.count(); $('#drawer-n').textContent = n ? `(${n})` : '';
}

export function openCart() { renderDrawer(); openDialog($('#drawer'), 'right'); }

// ---------- page curtain (seng blue panel wipe) ----------
// Product cards use a cross-document view transition (CSS: the next page is pasted over the last).
// Every other navigation skips it, and the skipped transition's promises are caught so nothing logs.
let pasteNav = false;
const canPaste = () => 'onpageswap' in window && fine() && !reduced();
function curtain() {
  addEventListener('pageshow', (e) => { if (e.persisted) { $('.curtain')?.remove(); pasteNav = false; } });
  addEventListener('pageswap', (e) => {
    const vt = e.viewTransition; if (!vt) return;
    [vt.ready, vt.finished, vt.updateCallbackDone].forEach((pr) => pr?.catch?.(() => {}));
    if (!pasteNav) vt.skipTransition();
  });
  addEventListener('pagereveal', (e) => {
    const vt = e.viewTransition; if (!vt) return;
    [vt.ready, vt.finished, vt.updateCallbackDone].forEach((pr) => pr?.catch?.(() => {}));
  });
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.hasAttribute('download')) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || !url.pathname.startsWith('/sites/fashion/')) return;
    if (url.pathname === location.pathname && url.search === location.search && url.hash) return; // same-page anchor
    if (reduced()) return;
    e.preventDefault();
    const c = document.createElement('div'); c.className = 'curtain'; c.setAttribute('aria-hidden', 'true');
    document.body.appendChild(c);
    try { sessionStorage.setItem('blk:enter', '1'); } catch {}
    gsap.fromTo(c, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 0.42, ease: 'expo.inOut', onComplete: () => { location.href = url.href; } });
  });
}

// ---------- boot ----------
export function boot(page) {
  const skip = `<a class="skip" href="#main">Skip to content</a>`;
  document.body.insertAdjacentHTML('afterbegin', skip + headerHTML(page) + menuHTML(page));
  document.body.insertAdjacentHTML('beforeend', footerHTML() + drawerHTML() + '<div class="toast" id="toast" role="status" aria-live="polite"></div>');
  try { sessionStorage.removeItem('blk:enter'); } catch {}

  const menu = $('#menu'), drawer = $('#drawer');
  wireDialog(menu); wireDialog(drawer);
  $('.menu-btn').addEventListener('click', () => openDialog(menu, 'top'));
  $$('[data-open-cart]').forEach((b) => b.addEventListener('click', openCart));
  drawer.addEventListener('click', (e) => {
    const q = e.target.closest('[data-q]'); const rm = e.target.closest('[data-rm]');
    if (q) { const it = store.cart.items().find((i) => i.key === q.dataset.key); if (it) store.cart.update(it.key, it.qty + +q.dataset.q); }
    if (rm) store.cart.remove(rm.dataset.rm);
  });

  const sync = () => {
    $$('[data-testid="cart-count"]').forEach((el) => { el.textContent = store.cart.count(); });
    $$('[data-cur]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cur === store.currency())));
    if (drawer.open) renderDrawer();
    repriceAll();
  };
  $$('[data-cur]').forEach((b) => b.addEventListener('click', () => store.setCurrency(b.dataset.cur)));
  store.on(sync); sync();
  curtain();
}

// ---------- scroll reveals (clip-path, quiet) ----------
export async function reveals(root = document) {
  if (reduced()) return;
  const { ScrollTrigger } = await import('gsap/ScrollTrigger');
  gsap.registerPlugin(ScrollTrigger);
  // only what starts below the fold gets hidden, so the first frame never flickers
  const els = $$('[data-reveal]', root).filter((el) => !el.dataset.revealed && el.getBoundingClientRect().top > innerHeight * 0.92);
  els.forEach((el) => { el.dataset.revealed = '1'; });
  if (!els.length) return ScrollTrigger;
  gsap.set(els, { clipPath: 'inset(0 0 100% 0)' });
  ScrollTrigger.batch(els, {
    start: 'top 94%', once: true,
    onEnter: (batch) => gsap.to(batch, { clipPath: 'inset(0 0 0% 0)', duration: 1.05, ease: 'expo.out', stagger: 0.06, clearProps: 'clipPath' }),
  });
  return ScrollTrigger;
}

export { gsap, store, PRODUCTS };
