import { boot, cardHTML, money, esc, $, reveals } from './ui.js';
import { store, PRODUCTS } from './store.js';

boot('cart');

function render() {
  const items = store.cart.items();
  const n = store.cart.count();
  $('#cart-n').textContent = n ? `${n} ${n === 1 ? 'piece' : 'pieces'}` : '';
  const root = $('#cart');
  if (!items.length) {
    const picks = [...PRODUCTS].sort((a, b) => a.featured - b.featured).slice(0, 4);
    root.innerHTML = `<div class="sec" style="padding-top:40px">
      <div class="empty" style="padding:0 0 48px"><p class="empty__big">Nothing in here yet.</p><p>Drop 04 is twelve pieces. Start with the ones people order first.</p><a class="btn" href="shop.html"><span>Go to the shop</span></a></div>
      <h2 class="mono" style="margin-bottom:16px">Most ordered this week</h2>
      <div class="grid-products">${picks.map((p) => cardHTML(p, { h: 'h3' })).join('')}</div></div>`;
    return;
  }
  const sub = store.cart.subtotal();
  const t = store.totals({});
  root.innerHTML = `<div class="cart">
    <ul class="cart__list" aria-label="Pieces in your bag">
      ${items.map((i) => `
      <li class="cart-item" data-testid="cart-item">
        <a href="product.html?id=${i.productId}" tabindex="-1" aria-hidden="true"><img src="${i.product.image}" alt="" width="120" height="150" loading="lazy"></a>
        <div>
          <h2 class="cart-item__name"><a href="product.html?id=${i.productId}">${esc(i.product.name)}</a></h2>
          <p class="mono cart-item__opts">${i.product.sku}, size ${esc(i.options.size)}, ${esc(i.options.color)}, <span data-price="${i.unitPrice}">${money(i.unitPrice)}</span> each</p>
          <div class="qty" role="group" aria-label="Quantity for ${esc(i.product.name)}">
            <button type="button" data-q="-1" data-key="${esc(i.key)}" aria-label="One fewer ${esc(i.product.name)}">-</button><span aria-live="polite">${i.qty}</span><button type="button" data-q="1" data-key="${esc(i.key)}" aria-label="One more ${esc(i.product.name)}">+</button>
          </div>
        </div>
        <div class="cart-item__end"><span>${money(i.lineTotal)}</span><button type="button" class="link-btn" data-rm="${esc(i.key)}">Remove<span class="sr-only"> ${esc(i.product.name)}</span></button></div>
      </li>`).join('')}
    </ul>
    <aside class="summary" aria-labelledby="sum-title">
      <h2 id="sum-title">Summary</h2>
      <p class="row"><span>Subtotal</span><span>${money(sub)}</span></p>
      <p class="row"><span>Shipping</span><span class="muted">from ${money(22000)}</span></p>
      <p class="row"><span>PPN 11%</span><span>${money(t.tax)}</span></p>
      <p class="row total"><span>Estimated total</span><span>${money(sub + t.tax)}</span></p>
      <p class="hint">Codes go in at checkout. New here? WELCOME10 takes 10% off. ONGKIR covers shipping over ${money(1000000)}.</p>
      <a class="btn btn--full" href="checkout.html" data-testid="checkout-btn"><span>Checkout</span><span class="arr" aria-hidden="true">&rarr;</span></a>
      <a class="arrow-link" href="shop.html" style="justify-self:start">Keep shopping <span class="arr" aria-hidden="true">&rarr;</span></a>
    </aside>
  </div>`;
}

$('#cart').addEventListener('click', (e) => {
  const q = e.target.closest('[data-q]'); const rm = e.target.closest('[data-rm]');
  if (q) {
    const it = store.cart.items().find((i) => i.key === q.dataset.key);
    if (it) store.cart.update(it.key, it.qty + +q.dataset.q);
    const again = [...document.querySelectorAll('#cart [data-q]')].find((b) => b.dataset.key === q.dataset.key && b.dataset.q === q.dataset.q);
    (again || $('#cart h2, #cart a'))?.focus();
  }
  if (rm) { store.cart.remove(rm.dataset.rm); $('#cart a, #cart button')?.focus(); }
});
store.on(render);
render();
reveals();
