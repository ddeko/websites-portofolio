import { boot, $, esc } from '../ui.js';
import { store, fmt, imgFor } from '../store.js';

const root = $('#orders-root');
const when = (iso) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

function render() {
  const list = store.orders();
  if (!list.length) {
    root.innerHTML = `<div class="empty glass"><h2 class="h-l">No orders yet.</h2><p>When you check out, your order and its tracking show up here.</p><a class="btn" href="shop.html"><span>Shop the range</span><span class="arrow" aria-hidden="true">→</span></a></div>`;
    return;
  }
  root.innerHTML = `<ul class="olist">${list.map((o) => {
    const n = o.items.reduce((s, i) => s + i.qty, 0);
    return `<li><a class="orow glass" href="${o.status === 'awaiting_payment' ? `payment.html?order=${o.id}` : `order.html?id=${o.id}`}">
      <span class="orow__imgs" aria-hidden="true">${o.items.slice(0, 3).map((i) => `<img src="${i.options?.shade ? imgFor({}, i.options) : i.image}" alt="" width="44" height="55">`).join('')}</span>
      <span><span class="orow__id">${esc(o.id)}</span><span class="orow__sub">${when(o.createdAt)}, ${n} ${n === 1 ? 'item' : 'items'}, ${esc(o.paymentLabel)}</span></span>
      <span class="status" data-status="${o.status}">${esc(store.statusLabel(o.status))}</span>
      <span class="orow__amt">${fmt(o.totals.total)}</span></a></li>`;
  }).join('')}</ul>`;
}
render();
store.on(render);
boot({ current: 'orders', fog: 0.9 });
