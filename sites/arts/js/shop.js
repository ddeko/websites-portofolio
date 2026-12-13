import { initPage, art, label, $, $$, esc, param } from './ui.js';
import { WORKS, ARTISTS, available, sizesOf } from './data.js';

initPage('shop');

const state = {
  kind: param('kind') || 'all', artist: param('artist') || '', avail: false, show: param('show') === '1',
  sort: 'hang', scale: 'fit',
};
const sel = $('#f-artist');
sel.insertAdjacentHTML('beforeend', ARTISTS.map((a) => `<option value="${a.id}">${esc(a.name)}</option>`).join(''));
sel.value = state.artist; $('#f-show').checked = state.show;

const area = (w) => { const s = sizesOf(w).at(-1); return s.w * s.h; };
function list() {
  let l = WORKS.filter((w) => (state.kind === 'all' || w.kind === state.kind)
    && (!state.artist || w.artist === state.artist)
    && (!state.avail || available(w))
    && (!state.show || w.show));
  const by = {
    'price-asc': (a, b) => a.price - b.price, 'price-desc': (a, b) => b.price - a.price,
    new: (a, b) => b.year - a.year, size: (a, b) => area(b) - area(a),
  }[state.sort];
  if (by) l = [...l].sort(by);
  return l;
}

function render() {
  const l = list();
  $$('[data-kind]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.kind === state.kind)));
  $$('[data-scale]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.scale === state.scale)));
  $('#grid').classList.toggle('is-true', state.scale === 'true');
  $('#scale-note').hidden = state.scale !== 'true';
  $('#count').textContent = l.length ? `${l.length} ${l.length === 1 ? 'work' : 'works'}` : '';
  $('#grid').innerHTML = l.length ? l.map((w) => {
    const sold = !available(w);
    return `<a class="card" data-testid="product-card" href="product.html?id=${w.id}">
      <span class="card__stage">${art(w, { alt: true, vt: true, sizeId: state.scale === 'true' ? sizesOf(w).at(-1).id : undefined })}${sold ? '<span class="badge"><span class="dot" aria-hidden="true"></span>Sold</span>' : ''}</span>
      ${label(w, { tag: 'h2' })}
    </a>`;
  }).join('') : `<div class="empty"><p class="serif" style="font-size:var(--t-m)">Nothing on this wall yet.</p><p class="muted">No works match these filters.</p><button type="button" class="btn btn--ghost" data-reset><span>Clear filters</span></button></div>`;
  $('[data-reset]')?.addEventListener('click', () => { Object.assign(state, { kind: 'all', artist: '', avail: false, show: false }); sel.value = ''; $('#f-avail').checked = false; $('#f-show').checked = false; render(); });
}

$$('[data-kind]').forEach((b) => b.addEventListener('click', () => { state.kind = b.dataset.kind; render(); }));
$$('[data-scale]').forEach((b) => b.addEventListener('click', () => { state.scale = b.dataset.scale; render(); }));
sel.addEventListener('change', () => { state.artist = sel.value; render(); });
$('#f-avail').addEventListener('change', (e) => { state.avail = e.target.checked; render(); });
$('#f-show').addEventListener('change', (e) => { state.show = e.target.checked; render(); });
$('#f-sort').addEventListener('change', (e) => { state.sort = e.target.value; render(); });

// phones: the filters live in a sheet behind one bar
const fWrap = $('#filters'); const fToggle = $('.filters__toggle'); const scrim = $('.filters__scrim');
function openFilters(open) {
  fWrap.classList.toggle('is-open', open); scrim.hidden = !open;
  fToggle.setAttribute('aria-expanded', String(open));
  document.documentElement.classList.toggle('sheet-open', open);
  if (open) $('#filters-panel .chip[aria-pressed="true"]')?.focus(); else fToggle.focus();
}
fToggle.addEventListener('click', () => openFilters(true));
$$('[data-fclose]').forEach((b) => b.addEventListener('click', () => openFilters(false)));
addEventListener('keydown', (e) => { if (e.key === 'Escape' && fWrap.classList.contains('is-open')) openFilters(false); });
function summary() {
  const parts = [];
  if (state.kind !== 'all') parts.push($(`[data-kind="${state.kind}"]`).textContent);
  if (state.artist) parts.push(sel.selectedOptions[0].textContent.split(' ')[0]);
  if (state.avail) parts.push('available');
  if (state.show) parts.push('in the show');
  if (state.scale === 'true') parts.push('true scale');
  $('#f-sum').textContent = parts.length ? parts.join(', ') : 'All works';
  $('.filters__done span').textContent = `Show ${$('#count').textContent || 'no works'}`;
}

const baseRender = render;
render = function () { baseRender(); summary(); };
render();
