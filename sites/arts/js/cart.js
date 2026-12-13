import { initPage, art, money, $, $$, esc, store, toast } from './ui.js';
import { artistOf, workById } from './data.js';

initPage('cart');

function render() {
  const items = store.cart.items();
  const box = $('#cart');
  if (!items.length) {
    box.innerHTML = `<div class="empty"><p class="serif" style="font-size:var(--t-l);line-height:1.1;margin-bottom:1rem">The wall is bare.</p>
      <p class="muted">Nothing set aside yet. Twelve works are waiting in the catalogue.</p>
      <p><a class="btn" href="shop.html"><span>Browse the catalogue</span> <span class="arr" aria-hidden="true">→</span></a></p></div>`;
    return;
  }
  const d = store.draft();
  const t = store.totals({ promoCode: d.promo });
  box.innerHTML = `<div class="cartgrid">
    <ul class="lines" aria-label="Works in your cart">${items.map((it) => {
      const w = workById(it.productId); const a = artistOf(w);
      const max = w.unique ? 1 : Math.max(1, it.product.stock || 1);
      return `<li class="line" data-testid="cart-item" data-key="${esc(it.key)}">
        <a class="line__img" href="product.html?id=${w.id}" tabindex="-1" aria-hidden="true">${art(w, { sizeId: it.product.sizeId, frameId: it.product.frameId, alt: false })}</a>
        <div>
          <p class="label__artist">${esc(a.name)}</p>
          <h2 class="line__title"><a href="product.html?id=${w.id}"><i>${esc(w.title)}</i>, ${w.year}</a></h2>
          <p class="line__opts">${esc(w.medium)}<br>${Object.entries(it.options).map(([k, v]) => `${esc(k)}: ${esc(v)}`).join('<br>')}</p>
          <div class="line__acts">
            <div class="qty" role="group" aria-label="Quantity">
              <button type="button" data-dec aria-label="One less"${it.qty <= 1 ? ' disabled' : ''}>−</button>
              <output aria-live="polite">${it.qty}</output>
              <button type="button" data-inc aria-label="One more"${it.qty >= max ? ' disabled' : ''}>+</button>
            </div>
            <button type="button" class="link-btn" data-remove>Remove</button>
          </div>
          ${w.unique ? '<p class="line__note">Unique work, one available.</p>' : `<p class="line__note">${max} left in this size.</p>`}
        </div>
        <p class="line__price">${money(it.lineTotal)}${it.qty > 1 ? `<br><span class="muted small">${money(it.unitPrice)} each</span>` : ''}</p>
      </li>`;
    }).join('')}</ul>
    <aside class="summary" aria-labelledby="sum-h">
      <h2 id="sum-h">Summary</h2>
      <div class="sumrow"><span>Subtotal, ${store.cart.count()} ${store.cart.count() === 1 ? 'work' : 'works'}</span>${money(t.subtotal)}</div>
      ${t.discount ? `<div class="sumrow"><span>Code ${esc(t.promo.code)}</span><span>−${money(t.discount)}</span></div>` : ''}
      <div class="sumrow"><span>PPN 11%</span>${money(t.tax)}</div>
      <div class="sumrow"><span>Insured shipping</span><span class="muted">Chosen at checkout</span></div>
      <div class="sumrow sumrow--total"><span>Estimated total</span>${money(t.total)}</div>
      <form class="promo" id="promo" novalidate>
        <label class="visually-hidden" for="promo-code">Collector code</label>
        <input type="text" id="promo-code" name="promo" placeholder="Collector code" value="${esc(d.promo || '')}" autocomplete="off">
        <button class="btn btn--ghost" type="submit"><span>Apply</span></button>
      </form>
      <p class="promo-msg ${t.promo.ok ? 'ok' : t.promo.error ? 'err' : ''}" aria-live="polite">${t.promo.ok ? `${esc(t.promo.code)} applied.` : esc(t.promo.error || 'Try COLLECTOR5 for 5% off works above Rp10.000.000.')}</p>
      <a class="btn btn--wide" data-testid="checkout-btn" href="checkout.html"><span>Checkout</span> <span class="arr" aria-hidden="true">→</span></a>
      <ul class="assure"><li>Certificate of authenticity with every work</li><li>Insured door to door, crated by the gallery</li><li>Pay later in 3 to 12 months, or by international wire</li><li>Returns within 14 days of delivery</li></ul>
    </aside>
  </div>`;
  $$('.line').forEach((li) => {
    const key = li.dataset.key; const it = items.find((i) => i.key === key);
    $('[data-inc]', li).addEventListener('click', () => store.cart.update(key, it.qty + 1));
    $('[data-dec]', li).addEventListener('click', () => store.cart.update(key, it.qty - 1));
    $('[data-remove]', li).addEventListener('click', () => { store.cart.remove(key); toast(`${it.product.name} removed from your cart.`); });
  });
  $('#promo').addEventListener('submit', (e) => {
    e.preventDefault(); store.saveDraft({ promo: $('#promo-code').value.trim().toUpperCase() }); render();
    $('#promo-code')?.focus();
  });
}
store.on(render);
render();
