import { boot, $, esc, optText, toast } from '../ui.js';
import { store, fmt, imgFor, MAX_SAMPLES } from '../store.js';
import { SAMPLES } from '../data.js';

const root = $('#cart-root');

function render() {
  const items = store.cart.items();
  const paid = items.filter((i) => !i.product.sample);
  if (!paid.length) {
    // samples alone are not an order
    items.forEach((i) => store.cart.remove(i.key));
    root.innerHTML = `<div class="empty glass"><h2 class="h-l">Nothing in here yet.</h2>
      <p>Start with the toner most people reorder, or take the four question quiz and add a whole routine at once.</p>
      <div class="hero__ctas"><a class="btn" href="shop.html"><span>Shop the range</span><span class="arrow" aria-hidden="true">→</span></a><a class="btn btn--glass" href="quiz.html"><span>Take the skin quiz</span></a></div></div>`;
    return;
  }
  const chosen = items.filter((i) => i.product.sample).map((i) => i.productId);
  const t = store.totals({});
  root.innerHTML = `<div class="cart">
    <div>
      <ul class="lines glass" aria-label="Items in your bag">
        ${items.map((i) => `<li class="line" data-testid="cart-item">
          <img src="${imgFor(i.product, i.options)}" alt="" width="76" height="95">
          <div>
            ${i.product.sample ? `<p class="line__name">${esc(i.product.name)}</p>` : `<a class="line__name" href="product.html?id=${i.product.parent || i.product.id}">${esc(i.product.parent ? store.getProduct(i.product.parent).name : i.product.name)}</a>`}
            <p class="line__meta">${esc(optText(i))}${i.product.subscription ? ', 10% off every delivery' : ''}</p>
            <div class="line__ctrl">
              ${i.product.sample ? '' : `<div class="stepper" role="group" aria-label="Quantity for ${esc(i.product.name)}"><button type="button" data-dec="${esc(i.key)}" aria-label="Decrease quantity">−</button><span aria-live="polite">${i.qty}</span><button type="button" data-inc="${esc(i.key)}" aria-label="Increase quantity">+</button></div>`}
              <button type="button" class="textbtn" data-remove="${esc(i.key)}">Remove<span class="sr-only"> ${esc(i.product.name)}</span></button>
            </div>
          </div>
          <p class="line__price">${i.lineTotal ? fmt(i.lineTotal) : 'Free'}</p>
        </li>`).join('')}
      </ul>
      <section class="samples glass" aria-labelledby="samples-title">
        <h2 id="samples-title" class="h-m">Pick ${MAX_SAMPLES} free samples</h2>
        <p class="small muted">${chosen.length} of ${MAX_SAMPLES} chosen. They ride along in the same box at no cost.</p>
        <div class="samples__grid">
          ${SAMPLES.map((s) => { const on = chosen.includes(s.id); const full = !on && chosen.length >= MAX_SAMPLES; return `<button type="button" class="sample" data-sample="${s.id}" aria-pressed="${on}"${full ? ' disabled' : ''}><img src="${store.getProduct(s.of).image}" alt="" width="80" height="90"><span>${esc(s.name.replace('Sample: ', ''))}</span></button>`; }).join('')}
        </div>
      </section>
    </div>
    <aside class="summary glass" aria-labelledby="sum-title">
      <h2 id="sum-title">Summary</h2>
      <dl class="totals">
        <div><dt>Subtotal</dt><dd>${fmt(t.subtotal)}</dd></div>
        <div><dt>Shipping</dt><dd>From ${fmt(18000)}</dd></div>
        <div><dt>PPN 11%</dt><dd>${fmt(t.tax)}</dd></div>
        <div class="grand"><dt>Estimated total</dt><dd>${fmt(t.subtotal + t.tax)}</dd></div>
      </dl>
      <p class="small muted about">Promo codes and delivery options at checkout. Try GLOW15.</p>
      <a class="btn btn--wide" href="checkout.html" data-testid="checkout-btn"><span>Checkout</span><span class="arrow" aria-hidden="true">→</span></a>
      <p class="small about"><a class="link" href="shop.html">Keep shopping</a></p>
    </aside>
  </div>`;
}

root.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  const item = (k) => store.cart.items().find((i) => i.key === k);
  if (b.dataset.inc) { const i = item(b.dataset.inc); store.cart.update(i.key, i.qty + 1); refocus(`[data-inc="${CSS.escape(i.key)}"]`); }
  if (b.dataset.dec) { const i = item(b.dataset.dec); store.cart.update(i.key, i.qty - 1); refocus(`[data-dec="${CSS.escape(i.key)}"]`); }
  if (b.dataset.remove) { const i = item(b.dataset.remove); store.cart.remove(b.dataset.remove); toast(`Removed ${i?.product.name || 'item'}`); $('h1').focus?.(); }
  if (b.dataset.sample) {
    const id = b.dataset.sample;
    const on = store.cart.items().find((i) => i.productId === id);
    if (on) store.cart.remove(on.key); else store.cart.add(id, { qty: 1, options: { sample: 'free' } });
    refocus(`[data-sample="${id}"]`);
  }
});
function refocus(sel) { requestAnimationFrame(() => root.querySelector(sel)?.focus()); }

render();
store.on(render);
boot({ current: '', fog: 0.88 });
