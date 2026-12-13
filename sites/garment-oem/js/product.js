import { mountChrome, esc, fmt, num, $, $$, openDrawer, measureIn, reveals } from './ui.js';
import { garmentSvg, measureFor, fabricSwatch } from './drawing.js';
import { store, COLOURS, CHART_BASE } from './store.js';
import { param } from '/shared/commerce.js';

mountChrome('shop');

const p = store.getProduct(param('id'));
const step = (pr) => (pr.moq <= 1 ? 1 : pr.type === 'tote' ? 10 : 12);

if (!p) {
  document.title = 'Garment not found | Sandang Works';
  $('#pdp').innerHTML = `<div class="pdp__buy" style="grid-column:1/-1"><h1>That reference is not in the catalogue.</h1><p>It may have been discontinued. <a class="link" href="shop.html">See every blank in stock</a>.</p></div>`;
  $('#crumb').textContent = 'Not found';
} else {
  document.title = `${p.name} | Sandang Works`;
  document.querySelector('link[rel="canonical"]').href = `https://sandangworks.example/product.html?id=${p.id}`;
  document.querySelector('meta[name="description"]').content = `${p.name}: ${p.fabric}. MOQ ${p.moq} pcs, tier pricing from ${store.format(p.tiers?.at(-1).price || p.price)} per piece.`;
  const state = { qty: p.moq, view: 'front', options: Object.fromEntries(Object.entries(p.options).map(([k, v]) => [k, v[0]])) };
  const chart = CHART_BASE[p.type] || CHART_BASE.tee;

  $('#crumb').textContent = p.name;
  $('#ref').textContent = `${p.ref}, ${p.category}`;
  $('#title').textContent = p.name;
  $('#blurb').textContent = p.blurb;
  $('#moq-hint').textContent = p.moq > 1 ? `Minimum ${p.moq} pcs per colour. Steps of ${step(p)}.` : 'One style per sample order.';
  const swatch = () => { $('#photo').innerHTML = `<div>${fabricSwatch(p.type, COLOURS[state.options.colour] || '#E4DCC8', 'pdp')}</div><figcaption><span class="label">Fabric, rendered</span><span>${esc(p.fabric)}</span><span class="mono small">${p.sample ? 'Weight to spec' : `${p.gsm} GSM, ±5%`}</span><span class="mono small">Colour ${esc(state.options.colour || 'to spec')}</span></figcaption>`; };

  // options
  const optHtml = Object.entries(p.options).map(([k, vals]) => {
    if (k === 'colour') {
      return `<fieldset class="fieldset"><legend class="field__label label">Colour: <span class="legend-val" id="colour-name">${esc(vals[0])}</span></legend>
        <div class="swatches">${vals.map((v, i) => `<label class="swatch" title="${esc(v)}"><input type="radio" name="colour" value="${esc(v)}" ${i === 0 ? 'checked' : ''} aria-label="${esc(v)}"><span style="--c:${COLOURS[v]}"></span></label>`).join('')}</div></fieldset>`;
    }
    const label = { size: 'Size', garment: 'Garment', round: 'Sample round' }[k] || k;
    return `<fieldset class="fieldset"><legend class="field__label label">${label}</legend>
      <div class="radios ${vals.length > 3 ? 'radios--2' : ''}">${vals.map((v, i) => `<label class="radio"><input type="radio" name="${k}" value="${esc(v)}" ${i === 0 ? 'checked' : ''}><span>${esc(v)}</span></label>`).join('')}</div></fieldset>`;
  }).join('');
  $('#opts').innerHTML = optHtml;

  // tier table
  const tiers = p.tiers || [{ min: p.moq, price: p.price }];
  const tierRows = () => {
    const unit = store.unitPrice(p, state.qty);
    $('#tiers').innerHTML = `<caption>Price breaks, per piece ex. PPN</caption><thead><tr><th scope="col">Quantity</th><th scope="col">Per piece</th></tr></thead><tbody>${tiers.map((t, i) => {
      const next = tiers[i + 1];
      const active = state.qty >= t.min && (!next || state.qty < next.min);
      return `<tr class="${active ? 'is-active' : ''}"><td>${num(t.min)}${next ? ` to ${num(next.min - 1)}` : '+'} pcs</td><td>${fmt(t.price)}</td></tr>`;
    }).join('')}</tbody>`;
    return unit;
  };

  const drawSheet = (animate) => {
    const size = state.options.size || 'M';
    const dims = measureFor(chart, /only/.test(size) ? size : 'M');
    $('#sheet').innerHTML = garmentSvg(p.type, { colour: COLOURS[state.options.colour] || '#F5F6F2', dims, view: state.view, id: 'pdp', title: `${p.name}, ${state.view} flat in ${state.options.colour || 'natural'}, size ${/only/.test(size) ? size.replace(' only', '') : 'M'}` })
      + (p.type === 'tote' ? '' : `<div class="pdp__views" role="group" aria-label="View"><button type="button" class="chip" data-view="front" aria-pressed="${state.view === 'front'}">Front</button><button type="button" class="chip" data-view="back" aria-pressed="${state.view === 'back'}">Back</button></div>`);
    if (animate) measureIn($('#sheet'));
  };

  const update = () => {
    const unit = tierRows();
    $('#qty').value = state.qty;
    $('#qty').min = p.moq;
    $('#unit').textContent = fmt(unit);
    $('#unit-note').textContent = p.moq > 1 ? 'per piece at this quantity' : 'per style';
    $('#line').textContent = fmt(unit * state.qty);
    const next = tiers.find((t) => t.min > state.qty);
    $('#nudge').textContent = next ? `Add ${num(next.min - state.qty)} pcs to reach ${fmt(next.price)} per piece.` : p.tiers ? 'Best price break reached.' : '';
  };

  $('#opts').addEventListener('change', (e) => {
    const { name, value } = e.target; state.options[name] = value;
    if (name === 'colour') { $('#colour-name').textContent = value; swatch(); }
    drawSheet(false);
  });
  $('#sheet').addEventListener('click', (e) => { const b = e.target.closest('[data-view]'); if (b) { state.view = b.dataset.view; drawSheet(true); } });
  $('#buy').addEventListener('click', (e) => {
    const b = e.target.closest('[data-step]'); if (!b) return;
    state.qty = Math.max(p.moq, state.qty + Number(b.dataset.step) * step(p)); update();
  });
  $('#qty').addEventListener('change', (e) => { state.qty = Math.max(p.moq, Math.floor(Number(e.target.value) || p.moq)); update(); });
  $('#buy').addEventListener('submit', (e) => {
    e.preventDefault();
    store.cart.add(p.id, { qty: state.qty, options: { ...state.options } });
    openDrawer();
  });
  store.on(update);

  // spec + chart
  $('#spec').innerHTML = `<tbody>${[
    ['Reference', p.ref], ['Fabric', p.fabric], ['Weight', p.sample ? 'To your spec' : `${p.gsm} GSM, ±5%`],
    ['Construction', p.construction.join('\n')],
    ['Lead time', p.lead], ['MOQ', `${p.moq} pcs per colour`], ['Packing', p.sample ? 'Courier pouch, sealed reference' : 'Folded, polybag per piece, 48 or 24 per carton'],
  ].map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v).replace(/\n/g, '<br>')}</td></tr>`).join('')}</tbody>`;
  const sizes = ['S', 'M', 'L', 'XL', 'XXL'];
  $('#chart').innerHTML = p.type === 'tote'
    ? `<thead><tr><th scope="col">Point</th><th scope="col">cm</th></tr></thead><tbody><tr><th scope="row">Width</th><td class="mono">38</td></tr><tr><th scope="row">Height</th><td class="mono">42</td></tr><tr><th scope="row">Handle drop</th><td class="mono">30</td></tr></tbody>`
    : `<thead><tr><th scope="col">Point</th>${sizes.map((s) => `<th scope="col">${s}</th>`).join('')}</tr></thead><tbody>
      <tr><th scope="row">½ chest</th>${sizes.map((s) => `<td class="mono">${measureFor(chart, s).chest}</td>`).join('')}</tr>
      <tr><th scope="row">Length, HPS</th>${sizes.map((s) => `<td class="mono">${measureFor(chart, s).length}</td>`).join('')}</tr>
      <tr><th scope="row">Sleeve</th>${sizes.map((s, i) => `<td class="mono">${chart.sleeve + (i - 1)}</td>`).join('')}</tr></tbody>`;

  drawSheet(true); swatch(); update(); reveals();
}
