import { boot, $, card, livePrices, observeReveals, esc } from '../ui.js';
import { visibleProducts } from '../store.js';
import { CATEGORIES } from '../data.js';
import { param } from '/shared/commerce.js';

const state = { cat: param('cat') || '', skin: param('skin') || '', sort: 'featured' };
const chips = $('#chips');
chips.innerHTML = [{ id: '', label: 'All' }, ...CATEGORIES].map((c) => `<button type="button" class="chip" data-cat="${c.id}">${esc(c.label)}</button>`).join('');
$('#skin').value = state.skin;

// a lone card in the last row stretches across the empty columns instead of leaving a hole
function fillLast() {
  const grid = $('#grid');
  const cards = grid.querySelectorAll('.card');
  cards.forEach((c) => { c.classList.remove('card--fill'); c.style.gridColumn = ''; });
  const cols = getComputedStyle(grid).gridTemplateColumns.split(' ').filter(Boolean).length;
  const rem = cards.length % cols;
  if (cols < 2 || !rem) return;
  const last = cards[cards.length - 1];
  last.style.gridColumn = `span ${cols - rem + 1}`;
  last.classList.add('card--fill');
}
let rz;
addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(fillLast, 120); });

function render() {
  chips.querySelectorAll('.chip').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cat === state.cat)));
  let list = visibleProducts().filter((p) => (!state.cat || p.category === state.cat) && (!state.skin || p.skin.some((s) => s.toLowerCase().includes(state.skin.toLowerCase()) || s === 'All skin types')));
  if (state.sort === 'price-asc') list.sort((a, b) => a.price - b.price);
  if (state.sort === 'price-desc') list.sort((a, b) => b.price - a.price);
  if (state.sort === 'rating') list.sort((a, b) => b.rating - a.rating);
  $('#grid').innerHTML = list.length ? list.map((p) => card(p)).join('') : '<p class="glass empty">Nothing matches both filters. Try all skin types.</p>';
  $('#count').textContent = `${list.length} ${list.length === 1 ? 'product' : 'products'}`;
  fillLast();
  observeReveals();
  const url = new URL(location.href);
  state.cat ? url.searchParams.set('cat', state.cat) : url.searchParams.delete('cat');
  history.replaceState(null, '', url);
}
chips.addEventListener('click', (e) => { const b = e.target.closest('.chip'); if (!b) return; state.cat = b.dataset.cat; render(); });
$('#skin').addEventListener('change', (e) => { state.skin = e.target.value; render(); });
$('#sort').addEventListener('change', (e) => { state.sort = e.target.value; render(); });
render();
livePrices();
boot({ current: state.cat === 'routine' ? 'routine' : 'shop', fog: 0.86 });
