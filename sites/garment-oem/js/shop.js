import { gsap } from 'gsap';
import { mountChrome, esc, fmt, num, $, reduced } from './ui.js';
import { garmentSvg } from './drawing.js';
import { store, PRODUCTS, COLOURS, CHART_BASE } from './store.js';

mountChrome('shop');

const params = new URLSearchParams(location.search);
const state = { cat: params.get('cat') || 'All', gsm: 'all', sort: 'featured' };
const cats = ['All', ...new Set(PRODUCTS.map((p) => p.category))];

function chips() {
  $('#chips').innerHTML = cats.map((c) => {
    const n = c === 'All' ? PRODUCTS.length : PRODUCTS.filter((p) => p.category === c).length;
    return `<button type="button" class="chip" data-cat="${esc(c)}" aria-pressed="${state.cat === c}">${esc(c)}<span>${n}</span></button>`;
  }).join('');
}

const inGsm = (p) => state.gsm === 'all' || (p.sample ? false
  : state.gsm === 'light' ? p.gsm <= 160 : state.gsm === 'mid' ? p.gsm > 160 && p.gsm <= 220 : p.gsm > 220);

function card(p) {
  const low = p.tiers ? p.tiers.at(-1) : null;
  const colours = p.options.colour || [];
  const chart = CHART_BASE[p.type] || CHART_BASE.tee;
  return `<a class="card" data-testid="product-card" href="product.html?id=${p.id}">
    <div class="card__fig">
      <span class="card__ref">${esc(p.ref)}</span>${p.sample ? '<span class="card__tag">OEM</span>' : ''}
      ${garmentSvg(p.type, { colour: COLOURS[colours[0]] || '#F5F6F2', dims: chart, id: 'c-' + p.id })}
    </div>
    <div class="card__body">
      <h2 class="card__name">${esc(p.name)}</h2>
      <p class="card__meta"><span>${p.sample ? 'To your spec' : `${p.gsm} GSM`}</span><span>MOQ ${p.moq}</span><span>${esc(p.category)}</span></p>
      ${colours.length ? `<div class="card__swatches" aria-label="${colours.length} stock colours">${colours.map((c) => `<i style="background:${COLOURS[c]}" title="${esc(c)}"></i>`).join('')}</div>` : ''}
      <p class="card__price"><b>${fmt(p.price)}</b><span>${low ? `to ${fmt(low.price)} at ${num(low.min)}+` : 'per style'}</span></p>
    </div>
  </a>`;
}

function render() {
  let list = PRODUCTS.filter((p) => (state.cat === 'All' || p.category === state.cat) && inGsm(p));
  const by = { 'price-asc': (a, b) => a.price - b.price, 'price-desc': (a, b) => b.price - a.price, gsm: (a, b) => a.gsm - b.gsm, moq: (a, b) => a.moq - b.moq };
  if (by[state.sort]) list = [...list].sort(by[state.sort]);
  $('#grid').innerHTML = list.length ? list.map(card).join('') : '<p class="empty">No blanks match those filters. Try another weight.</p>';
  $('#count').textContent = `${list.length} ${list.length === 1 ? 'line' : 'lines'}${state.cat !== 'All' ? ` in ${state.cat}` : ''}`;
  if (!reduced()) gsap.from('#grid .card', { opacity: 0, y: 12, duration: 0.6, ease: 'expo.out', stagger: 0.04, clearProps: 'all' });
}

$('#chips').addEventListener('click', (e) => {
  const b = e.target.closest('[data-cat]'); if (!b) return;
  state.cat = b.dataset.cat; chips(); render();
  const u = new URL(location.href); if (state.cat === 'All') u.searchParams.delete('cat'); else u.searchParams.set('cat', state.cat);
  history.replaceState(null, '', u);
});
$('#gsm').addEventListener('change', (e) => { state.gsm = e.target.value; render(); });
$('#sort').addEventListener('change', (e) => { state.sort = e.target.value; render(); });
store.on(() => render());

chips(); render();
