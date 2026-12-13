import { boot, cardHTML, esc, reveals, reduced, gsap, $, $$ } from './ui.js';
import { PRODUCTS, CATEGORIES, COLORS, SIZES, totalStock } from './store.js';

boot('shop');

const q = new URLSearchParams(location.search);
const state = {
  c: q.get('c') || 'all',
  size: (q.get('size') || '').split(',').filter(Boolean),
  color: (q.get('color') || '').split(',').filter(Boolean),
  instock: q.get('instock') === '1',
  sort: q.get('sort') || 'featured',
};
if (!['all', ...CATEGORIES.map((c) => c.id)].includes(state.c)) state.c = 'all';

const allColors = [...new Set(PRODUCTS.flatMap((p) => p.colors))];
const allSizes = [...SIZES, 'One size'];

$('#filter-form').innerHTML = `
  <fieldset class="f-group"><legend>Category</legend><div class="chips">
    ${[{ id: 'all', label: 'All' }, ...CATEGORIES].map((c) => `<label class="chip"><input type="radio" name="c" value="${c.id}" aria-label="${c.label}"${state.c === c.id ? ' checked' : ''}><span>${c.label}<span class="mono" aria-hidden="true">${c.id === 'all' ? PRODUCTS.length : PRODUCTS.filter((p) => p.category === c.id).length}</span></span></label>`).join('')}
  </div></fieldset>
  <fieldset class="f-group"><legend>Size</legend><div class="chips">
    ${allSizes.map((s) => `<label class="chip"><input type="checkbox" name="size" value="${s}" aria-label="Size ${s}"${state.size.includes(s) ? ' checked' : ''}><span>${s}</span></label>`).join('')}
  </div><p class="hint">Shows pieces with that size in stock.</p></fieldset>
  <fieldset class="f-group"><legend>Colour</legend><div class="chips">
    ${allColors.map((c) => `<label class="chip"><input type="checkbox" name="color" value="${c}" aria-label="${c}"${state.color.includes(c) ? ' checked' : ''}><span><i style="--c:${COLORS[c]}" aria-hidden="true"></i>${c}</span></label>`).join('')}
  </div></fieldset>
  <fieldset class="f-group"><legend>Availability</legend><div class="chips">
    <label class="chip"><input type="checkbox" name="instock" value="1" aria-label="Hide sold-out sizes"${state.instock ? ' checked' : ''}><span>Hide sold-out sizes</span></label>
  </div></fieldset>
  <button type="button" class="link-btn wipe" id="reset" style="justify-self:start">Reset filters</button>`;
$('#sort').value = state.sort;

// filters open on desktop, collapsible on phones
const mq = matchMedia('(min-width: 961px)');
const syncOpen = () => { if (mq.matches) $('#filters').open = true; };
syncOpen(); mq.addEventListener('change', syncOpen);

function apply() {
  let list = PRODUCTS.filter((p) => state.c === 'all' || p.category === state.c);
  if (state.size.length) list = list.filter((p) => state.size.some((s) => (p.stockBySize[s] ?? 0) > 0));
  if (state.color.length) list = list.filter((p) => p.colors.some((c) => state.color.includes(c)));
  if (state.instock) list = list.filter((p) => totalStock(p) > 0);
  const s = state.sort;
  list = [...list].sort((a, b) => s === 'price-asc' ? a.price - b.price : s === 'price-desc' ? b.price - a.price : s === 'name' ? a.name.localeCompare(b.name) : s === 'stock' ? totalStock(b) - totalStock(a) : a.featured - b.featured);
  return list;
}

function syncUrl() {
  const p = new URLSearchParams();
  if (state.c !== 'all') p.set('c', state.c);
  if (state.size.length) p.set('size', state.size.join(','));
  if (state.color.length) p.set('color', state.color.join(','));
  if (state.instock) p.set('instock', '1');
  if (state.sort !== 'featured') p.set('sort', state.sort);
  history.replaceState(null, '', p.toString() ? `?${p}` : location.pathname);
}

let first = true;
function render() {
  const list = apply();
  const grid = $('#shop-grid');
  grid.innerHTML = list.length ? list.map((p, i) => cardHTML(p, { h: 'h2', eager: i < 3 })).join('') :
    `<div class="no-results" style="grid-column:1/-1"><p class="empty__big">Nothing in that combination.</p><p>Try another size or colour, or clear the filters.</p><button type="button" class="btn" data-reset><span>Clear filters</span></button></div>`;
  const cat = CATEGORIES.find((c) => c.id === state.c);
  $('#shop-count').textContent = `${list.length} of ${PRODUCTS.length} pieces`;
  const n = (state.c !== 'all') + state.size.length + state.color.length + state.instock;
  $('#filter-n').textContent = n ? `${n} active` : '';
  $('#shop-active').textContent = [cat ? cat.label : 'All pieces', ...state.size, ...state.color].join(', ');
  document.title = `${cat ? cat.label : 'Shop all'} | BLOK`;
  if (!first && !reduced()) gsap.fromTo($$('.card__media', grid), { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.8, ease: 'expo.out', stagger: 0.04, clearProps: 'clipPath' });
  first = false;
}

$('#filter-form').addEventListener('change', (e) => {
  const f = e.currentTarget;
  state.c = f.c.value || 'all';
  state.size = $$('input[name=size]:checked', f).map((i) => i.value);
  state.color = $$('input[name=color]:checked', f).map((i) => i.value);
  state.instock = f.instock.checked;
  syncUrl(); render();
});
$('#sort').addEventListener('change', (e) => { state.sort = e.target.value; syncUrl(); render(); });
const reset = () => {
  Object.assign(state, { c: 'all', size: [], color: [], instock: false });
  $$('#filter-form input').forEach((i) => { i.checked = i.name === 'c' && i.value === 'all'; });
  syncUrl(); render();
};
$('#reset').addEventListener('click', reset);
$('#shop-grid').addEventListener('click', (e) => { if (e.target.closest('[data-reset]')) reset(); });

render();
reveals();
