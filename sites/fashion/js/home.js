import { boot, cardHTML, money, esc, PHOTO_ALT, reveals, reduced, fine, gsap, $, $$ } from './ui.js';
import { PRODUCTS, LOOKS, CATEGORIES, store } from './store.js';

boot('home');

// ---------- drop grid ----------
const featured = [...PRODUCTS].sort((a, b) => a.featured - b.featured).slice(0, 8);
$('#drop-grid').innerHTML = featured.map((p) => cardHTML(p, { h: 'h3' })).join('');

// ---------- lookbook spread ----------
const byId = (id) => store.getProduct(id);
$('#look-grid').innerHTML = LOOKS.map((l, i) => `
  <article class="look__item">
    <figure class="look__img" data-reveal><img src="/assets/fashion/${l.photo}.jpg" alt="${esc(PHOTO_ALT[l.photo])}" width="1200" height="1500" loading="lazy" decoding="async"></figure>
    <div class="look__cap">
      <span class="look__n" aria-hidden="true">${l.n}</span>
      <h3 class="look__title"><span class="sr-only">Look ${l.n}: </span>${esc(l.title)}</h3>
      <ul class="look__pieces" aria-label="Pieces in look ${l.n}">
        ${l.pieces.map((id) => { const p = byId(id); return `<li><a href="product.html?id=${p.id}"><span>${esc(p.name)}</span><span data-price="${p.price}">${money(p.price)}</span></a></li>`; }).join('')}
      </ul>
    </div>
  </article>`).join('');

// ---------- category index ----------
$('#cats').innerHTML = CATEGORIES.map((c) => {
  const list = PRODUCTS.filter((p) => p.category === c.id);
  const from = Math.min(...list.map((p) => p.price));
  return `<a class="cat-row" href="shop.html?c=${c.id}">
    <span class="mono cat-row__n">${String(list.length).padStart(2, '0')} ${list.length === 1 ? 'piece' : 'pieces'}</span>
    <span class="cat-row__name">${c.label}</span>
    <span class="mono cat-row__from">From <span data-price="${from}">${money(from)}</span></span>
    <span class="cat-row__pic" aria-hidden="true"><img src="${list[0].image}" alt="" width="560" height="700" loading="lazy" decoding="async"></span>
  </a>`;
}).join('');

reveals();

// ---------- signature: fly-posting the hoarding ----------
const POSTERS = [
  [22, 'Look 01', 'BLK-OW-01'], [669, 'Parka Hujan', 'BLK-OW-01'], [1027, 'Look 02', 'BLK-SH-02'], [856, 'Kemeja Poplin', 'BLK-SH-01'],
  [473, 'Look 03', 'BLK-OW-03'], [823, 'Kupluk Rib', 'BLK-AC-01'], [604, 'Look 04', 'BLK-KN-01'], [832, 'Blus Kerah', 'BLK-SH-02'],
  [883, 'Puffer Kota', 'BLK-OW-02'], [786, 'Tunik Panjang', 'BLK-MD-01'], [660, 'SS27', 'Campaign'], [338, 'Hoodie Rajut', 'BLK-KN-02'],
  [858, 'SS27', 'Campaign'], [1011, 'SS27', 'Campaign'],
];
const HOME_D = [[0.2, 0.44, -5], [0.55, 0.6, 4], [0.84, 0.38, -3]]; // the composed first frame (fractions of the hoarding)
// phones: two posters at most, and only inside the letter band, so the h1 and the copy stay clear
const narrow = () => innerWidth < 761;
const band = () => { const h = hero.getBoundingClientRect(), w = $('.wordmark', hero).getBoundingClientRect(); return { top: w.top - h.top, mid: w.top - h.top + w.height / 2, h: w.height }; };
const homeSpots = () => { const W = hero.clientWidth, H = hero.clientHeight; if (narrow()) { const b = band(); return [[W * 0.27, b.mid, -5], [W * 0.73, b.mid + 4, 4]]; } return HOME_D.map(([fx, fy, r]) => [W * fx, H * fy, r]); };
const clampY = (y) => { if (!narrow()) return y; const b = band(); return b.mid + Math.max(-b.h * 0.08, Math.min(b.h * 0.08, y - b.mid)); };

const hero = $('[data-hero]');

// the wordmark is one text run (one LCP candidate); letter-spacing stretches it edge to edge
const word = $('.wordmark__t', hero);
const fitWord = () => { word.style.setProperty('--ls', '0px'); const W = word.parentElement.clientWidth; const w = word.getBoundingClientRect().width; word.style.setProperty('--ls', `${Math.max(0, (W - w) / 3)}px`); };
fitWord(); addEventListener('resize', fitWord); document.fonts?.ready.then(fitWord);
const trail = $('.trail', hero);
const hint = $('[data-hint]');
const rm = reduced();
const touch = !fine();
if (rm) hint.textContent = 'Stills from the SS27 lookbook, pasted by hand';
else if (touch) hint.textContent = 'Drag sideways across the hoarding to paste the lookbook';

const pool = POSTERS.map(([id, a, b]) => {
  const f = document.createElement('figure');
  f.className = 'poster';
  f.innerHTML = `<img src="/assets/fashion/${id}-s.jpg" alt="" width="560" height="700" decoding="async"><figcaption><span>${a}</span><span>${b}</span></figcaption>`;
  return f;
});
// first three go in now (they are the first frame); the rest join once the page has loaded
pool.slice(0, 3).forEach((f) => trail.appendChild(f));
const addRest = () => pool.slice(3).forEach((f) => trail.appendChild(f));
if (!reduced()) { if (document.readyState === 'complete') addRest(); else addEventListener('load', addRest, { once: true }); }

const place = (f, x, y, rot) => {
  const w = f.offsetWidth || 180, h = f.offsetHeight || 240;
  gsap.set(f, { x: x - w / 2, y: y - h / 2, rotation: rot });
};
const homeFrame = () => {
  pool.slice(0, 3).forEach((f) => f.classList.remove('is-spare'));
  const s = homeSpots(); if (s.length < 3) pool[2].classList.add('is-spare');
  s.forEach(([x, y, r], i) => place(pool[i], x, y, r));
};

if (rm) {
  hero.classList.add('hero--static');
  homeFrame();
  addEventListener('resize', homeFrame);
} else {
  let n = 0, z = 10, last = null, lastUser = -1e9, auto = { t: 0, x: 0, y: 0, count: 0, last: null };
  let inView = true, introDone = false;
  const staying = new Set();
  const strip = (f, delay) => gsap.to(f, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.6, ease: 'expo.inOut', delay, onComplete: () => gsap.set(f, { visibility: 'hidden' }) });

  const paste = (x, y, { stay = false, rot } = {}) => {
    const f = pool[n++ % pool.length];
    if (!f.isConnected) return;
    gsap.killTweensOf(f);
    staying.delete(f);
    const r = rot ?? gsap.utils.random(-8, 8);
    place(f, x, y, r);
    gsap.set(f, { zIndex: ++z, visibility: 'visible', clipPath: 'inset(0% 0% 0% 0%)' });
    // slap: arrives a touch large and tilted, settles flat against the panel
    gsap.fromTo(f, { scale: 1.22, rotation: r * 1.8, opacity: 0 }, { scale: 1, rotation: r, opacity: 1, duration: 0.42, ease: 'expo.out' });
    if (stay) staying.add(f); else strip(f, 1.15);
    if (narrow()) { live.push(f); while (live.length > 2) { const old = live.shift(); if (old !== f) { staying.delete(old); strip(old, 0); } } }
  };
  const live = [];

  // intro: wordmark rises out of the panel, then the first frame's three posters are slapped on
  const tl = gsap.timeline({ paused: true, onComplete: () => { introDone = true; } });
  tl.fromTo(word, { clipPath: 'inset(45% 0% 0% 0%)', yPercent: 10 }, { clipPath: 'inset(0% 0% 0% 0%)', yPercent: 0, duration: 1.1, ease: 'expo.out' })
    .from(['.hero__sub', '.hero__foot > *'], { opacity: 0, y: 14, duration: 0.8, ease: 'power3.out', stagger: 0.06 }, 0.35)
    .add(() => { const s = homeSpots(); s.forEach(([x, y, r], i) => gsap.delayedCall(i * 0.14, () => { n = i; paste(x, y, { stay: true, rot: r }); })); n = s.length; }, 0.7);

  // wait (briefly) for the display face so the wordmark never reflows on screen
  const fontReady = document.fonts ? document.fonts.load('900 100px "Big Shoulders Display"') : Promise.resolve();
  Promise.race([fontReady, new Promise((r) => setTimeout(r, 900))]).catch(() => {}).then(() => { fitWord(); gsap.set('.wordmark', { visibility: 'visible' }); tl.play(); });

  const releaseStaying = () => { [...staying].forEach((f, i) => strip(f, 0.1 + i * 0.08)); staying.clear(); };

  hero.addEventListener('pointermove', (e) => {
    if (!introDone) return;
    const r = hero.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    lastUser = performance.now(); auto.count = 0;
    if (staying.size) releaseStaying();
    if (!last) { last = { x, y }; return; }
    const step = Math.max(70, Math.min(120, hero.clientWidth * 0.07));
    if (Math.hypot(x - last.x, y - last.y) > step) { paste(x, clampY(y)); last = { x, y }; }
  }, { passive: true });
  hero.addEventListener('pointerleave', () => { last = null; });

  // idle: when nobody moves, a slow ghost hand keeps posting along the hoarding, then rests
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; }).observe(hero);
  gsap.ticker.add((time, dt) => {
    if (!introDone || !inView || document.hidden) return;
    if (performance.now() - lastUser < 900) return;
    auto.t += dt / 1000;
    const W = hero.clientWidth, H = hero.clientHeight;
    const x = W * (0.5 + 0.4 * Math.sin(auto.t * 0.42 + 1.2));
    const y = narrow() ? clampY(band().mid + band().h * 0.08 * Math.sin(auto.t * 0.83)) : H * (0.48 + 0.2 * Math.sin(auto.t * 0.83));
    if (!auto.last) { auto.last = { x, y }; return; }
    if (Math.hypot(x - auto.last.x, y - auto.last.y) > (narrow() ? W * 0.42 : Math.max(150, W * 0.12))) {
      if (staying.size) releaseStaying();
      paste(x, y); auto.last = { x, y }; auto.count++;
    }
  });
}
