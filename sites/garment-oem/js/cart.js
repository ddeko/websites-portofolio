import { mountChrome, esc, fmt, num, $, thumb, emptyState } from './ui.js';
import { store } from './store.js';

mountChrome('cart');

const step = (p) => (p.moq <= 1 ? 1 : p.type === 'tote' ? 10 : 12);
const optText = (o) => Object.entries(o || {}).map(([k, v]) => `${k[0].toUpperCase() + k.slice(1)}: ${v}`).join(' / ');

function render() {
  const items = store.cart.items();
  const root = $('#cart');
  if (!items.length) {
    root.innerHTML = emptyState('Your order sheet is empty.', 'Add blanks from the catalogue, or order a pre-production sample from the quote builder.');
    return;
  }
  const t = store.totals();
  root.innerHTML = `<div class="cartgrid">
    <ul class="lines" aria-label="Order lines">${items.map((i) => {
      const tiers = i.product.tiers || [];
      const next = tiers.find((x) => x.min > i.qty);
      return `<li class="cline" data-testid="cart-item" data-key="${esc(i.key)}">
        <div class="cline__thumb">${thumb(i.product, i.options)}</div>
        <div>
          <a class="cline__name" href="product.html?id=${i.product.id}">${esc(i.product.name)}</a>
          <p class="cline__opts">${esc(i.product.ref)} / ${esc(optText(i.options))}</p>
          <div class="cline__ctrl">
            <div class="qty qty--s" role="group" aria-label="Quantity for ${esc(i.product.name)}">
              <button type="button" data-act="dec" aria-label="Fewer pieces" ${i.qty <= (i.product.moq || 1) ? 'disabled' : ''}>−</button>
              <input type="number" inputmode="numeric" value="${i.qty}" min="${i.product.moq || 1}" aria-label="Pieces" data-act="set">
              <button type="button" data-act="inc" aria-label="More pieces">+</button>
            </div>
            <button type="button" class="textbtn" data-act="remove">Remove</button>
          </div>
          ${next ? `<p class="cline__tier">Add ${num(next.min - i.qty)} pcs for ${fmt(next.price)} per piece.</p>` : ''}
          ${i.product.moq > 1 ? `<p class="note">MOQ ${i.product.moq} pcs</p>` : ''}
        </div>
        <p class="cline__price"><b>${fmt(i.lineTotal)}</b><span>${num(i.qty)} × ${fmt(i.unitPrice)}</span></p>
      </li>`;
    }).join('')}</ul>
    <aside class="summary" aria-labelledby="sum-title">
      <h2 id="sum-title">Summary</h2>
      <dl class="sums">
        <div><dt>${num(store.cart.count())} pieces, subtotal</dt><dd>${fmt(t.subtotal)}</dd></div>
        <div><dt>PPN 11%</dt><dd>${fmt(t.tax)}</dd></div>
        <div><dt>Freight</dt><dd>At checkout</dd></div>
        <div class="is-total"><dt>Estimated total</dt><dd>${fmt(t.total)}</dd></div>
        <div class="is-due"><dt>30% deposit due now</dt><dd>${fmt(t.dueNow)}</dd></div>
        <div class="is-bal"><dt>Balance before shipment</dt><dd>${fmt(t.total - t.dueNow)}</dd></div>
      </dl>
      <a class="btn btn--ink btn--block" href="checkout.html" data-testid="checkout-btn" data-fill><span class="btn__fill" aria-hidden="true"></span><span>Continue to checkout</span><span class="arrow" aria-hidden="true">→</span></a>
      <p class="note">Need a quote on paper first? Checkout gives you a pro forma invoice the moment you place the order.</p>
    </aside>
  </div>`;
}

$('#cart').addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]'); if (!b || b.tagName === 'INPUT') return;
  const li = b.closest('[data-key]'); const key = li.dataset.key;
  const it = store.cart.items().find((x) => x.key === key); if (!it) return;
  if (b.dataset.act === 'inc') store.cart.update(key, it.qty + step(it.product));
  if (b.dataset.act === 'dec') store.cart.update(key, Math.max(it.product.moq || 1, it.qty - step(it.product)));
  if (b.dataset.act === 'remove') store.cart.remove(key);
});
$('#cart').addEventListener('change', (e) => {
  if (e.target.dataset.act !== 'set') return;
  const key = e.target.closest('[data-key]').dataset.key;
  store.cart.update(key, Number(e.target.value) || 1);
});

store.on(() => {
  const active = document.activeElement; const key = active?.closest?.('[data-key]')?.dataset.key; const act = active?.dataset?.act;
  render();
  if (key && act) document.querySelector(`[data-key="${CSS.escape(key)}"] [data-act="${act}"]`)?.focus();
});
render();
