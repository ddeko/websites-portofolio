// Home: walk the wall. One driver (walk progress + light position) feeds the track, the ruler,
// the metre counter and the spotlight, all on gsap's ticker.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initPage, art, label, $, $$, reduced, esc, store } from './ui.js';
import { WORKS, ARTISTS, SHOW, workById } from './data.js';

gsap.registerPlugin(ScrollTrigger);
initPage('home');

const HANG = [
  ['a03'], ['a01'], ['a05'], ['a07', 'm', 'oak'], ['a11'], ['a09', 's', 'black'], ['a12'], ['a04', 'u', 'oak'], ['a02'],
];

const wall = $('.wall'); const vp = $('.wall__vp'); const track = $('.wall__track');
const end = $('.wall__end');

function renderWall() {
  const html = HANG.map(([id, size, frame]) => {
    const w = workById(id);
    const figure = art(w, { sizeId: size, frameId: frame, eager: id === 'a03', vt: true });
    if (w.kind === 'ceramic') {
      return `<a class="hang hang--object" href="product.html?id=${w.id}"><span class="obj">${figure}<span class="plinth" aria-hidden="true"></span></span>${label(w, { tag: 'p' })}</a>`;
    }
    return `<a class="hang" href="product.html?id=${w.id}">${figure}${label(w, { tag: 'p' })}</a>`;
  }).join('');
  end.insertAdjacentHTML('beforebegin', html);
}
renderWall();

// px per cm, measured from a probe so CSS stays the single source of the scale
function measure(expr) {
  const p = document.createElement('i'); p.style.cssText = `position:absolute;visibility:hidden;width:${expr};height:1px`;
  vp.append(p); const v = p.getBoundingClientRect().width; p.remove(); return v;
}
const cmPx = () => measure('calc(100 * var(--cm))') / 100 || 2;
let cm = cmPx(); let totalM = 0;
const padLeft = () => measure('var(--pad)') || 0;
function layoutRuler() {
  cm = cmPx();
  const ruler = $('.wall__ruler');
  const usable = track.scrollWidth - padLeft();
  totalM = Math.floor(usable / (100 * cm));
  ruler.innerHTML = Array.from({ length: totalM + 1 }, (_, i) => `<span style="left:${padLeft() + i * 100 * cm}px">${i} m</span>`).join('');
  $('[data-total]').textContent = String(totalM);
  const ratio = Math.round(37.8 / cm); // 96 css px per 2.54 cm
  $('[data-scale]').textContent = `1:${ratio}`;
}

const hudM = $('[data-m]'); const meter = $('.wall__meter');
function hud(p) {
  hudM.textContent = (p * totalM).toFixed(1);
  meter.style.setProperty('--p', p.toFixed(4));
}

const native = reduced() || matchMedia('(max-width: 760px)').matches || matchMedia('(hover: none)').matches;

if (!native) {
  const dist = () => Math.max(0, track.scrollWidth - innerWidth);
  const hdr = () => $('.hdr')?.offsetHeight || 64;
  const tween = gsap.to([track, $('.wall__intro')], {
    x: () => -dist(), ease: 'none',
    scrollTrigger: {
      trigger: wall, start: () => `top ${hdr()}px`, end: () => `+=${dist()}`, pin: true, scrub: 0.9, invalidateOnRefresh: true,
      // come to rest in front of a work, never with its label cut by the edge
      snap: { snapTo: (v) => {
        const d = dist(); if (!d) return v;
        const pts = [0, 1, ...$$('.hang, .wall__end', track).map((it) => Math.min(1, Math.max(0, (it.offsetLeft + it.offsetWidth / 2 - innerWidth / 2) / d)))];
        return pts.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a));
      }, duration: { min: 0.3, max: 0.9 }, delay: 0.15, ease: 'power2.inOut' },
      onUpdate: (self) => hud(self.progress), onRefresh: layoutRuler,
    },
  });
  // keyboard: when a work receives focus, walk to it instead of letting the browser scroll the clipped box
  track.addEventListener('focusin', (e) => {
    vp.scrollLeft = 0;
    const item = e.target.closest('.hang, .wall__end'); if (!item) return;
    const st = tween.scrollTrigger; const d = dist(); if (!d) return;
    const x = Math.min(d, Math.max(0, item.offsetLeft + item.offsetWidth / 2 - innerWidth / 2));
    window.scrollTo({ top: st.start + (x / d) * (st.end - st.start), behavior: 'instant' });
  });
} else {
  wall.classList.add('is-native');
  $('[data-hint]').textContent = matchMedia('(hover: none)').matches ? 'Swipe sideways to walk along it.' : 'Scroll sideways or use the arrows to walk along it.';
  const onScroll = () => { const max = vp.scrollWidth - vp.clientWidth; hud(max > 0 ? vp.scrollLeft / max : 0); };
  vp.addEventListener('scroll', onScroll, { passive: true });
  $$('[data-step]').forEach((b) => b.addEventListener('click', () => {
    const items = $$('.hang, .wall__end', track); const mid = vp.scrollLeft + vp.clientWidth / 2;
    const centers = items.map((it) => it.offsetLeft + it.offsetWidth / 2);
    const dir = +b.dataset.step;
    const next = dir > 0 ? centers.find((c) => c > mid + 8) : [...centers].reverse().find((c) => c < mid - 8);
    const left = next === undefined ? (dir > 0 ? vp.scrollWidth : 0) : next - vp.clientWidth / 2;
    vp.scrollTo({ left, behavior: reduced() ? 'auto' : 'smooth' });
  }));
}
const lightEl = $('.wall__light');
const placeLight = () => { lightEl.style.top = `${vp.offsetTop}px`; requestAnimationFrame(() => lightEl.classList.add("is-lit")); };
layoutRuler(); hud(0); placeLight();
addEventListener('resize', () => { if (native) layoutRuler(); placeLight(); });
document.fonts?.ready.then(() => { layoutRuler(); ScrollTrigger.refresh(); });

// spotlight: follows a fine pointer with lag; drifts slowly at rest. Off under reduced motion.
if (!reduced()) {
  const light = { x: 50, y: 38 }; const target = { x: 50, y: 38 };
  let lastMove = -10; let visible = true; let t0 = 0;
  vp.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const r = vp.getBoundingClientRect();
    target.x = ((e.clientX - r.left) / r.width) * 100; target.y = ((e.clientY - r.top) / r.height) * 100;
    lastMove = gsap.ticker.time;
  });
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(vp);
  gsap.ticker.add((time) => {
    if (!visible) return;
    const idle = time - lastMove > 1.6;
    if (idle) {
      t0 += gsap.ticker.deltaRatio() / 60;
      target.x = 50 + Math.sin(t0 * 0.35) * 16; target.y = 36 + Math.cos(t0 * 0.27) * 7;
    }
    const k = idle ? 0.02 : 0.09;
    light.x += (target.x - light.x) * k; light.y += (target.y - light.y) * k;
    const w = vp.clientWidth; const hgt = vp.clientHeight;
    lightEl.style.transform = `translate3d(${(light.x / 100) * w - lightEl.offsetWidth / 2}px, ${(light.y / 100) * hgt - lightEl.offsetHeight / 2 + hgt * 0.15}px, 0)`;
  });
}

// exhibition, artists index
const show = $('[data-show-media]');
show.innerHTML = `<a href="product.html?id=a09" class="show__a" aria-label="Kabut Parangtritis I by Laksmi Pertiwi">${art(workById('a09'), { sizeId: 's', frameId: 'black', alt: true, vt: true })}</a>
  <a href="product.html?id=a11" class="show__a" aria-label="Wadah air hujan by Wulan Sari">${art(workById('a11'), { vt: true })}</a>`;
show.insertAdjacentHTML('afterend', '<p class="show__cap">Shown at the same scale: a 60 × 40 cm print in a black frame, and a vessel 32 cm tall.</p>');
$('[data-show-artists]').textContent = SHOW.artists.map((id) => ARTISTS.find((a) => a.id === id).name).join(' and ');

$('[data-artists]').innerHTML = ARTISTS.map((a) => {
  const works = WORKS.filter((w) => w.artist === a.id);
  return `<li><a class="arow" href="artists.html#${a.id}">
    <span class="arow__name">${esc(a.name)}</span>
    <span class="arow__meta arow__meta--b">${esc(a.practice)}</span>
    <span class="arow__meta arow__meta--c">Born ${a.born}, ${esc(a.place)}</span>
    <span class="arow__meta">${works.length} ${works.length === 1 ? 'work' : 'works'}</span>
    <span class="arow__thumb" aria-hidden="true">${art(works[0], { alt: false })}</span>
  </a></li>`;
}).join('');
