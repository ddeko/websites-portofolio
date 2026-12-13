import { boot, money, esc, fmtDate, $ } from './ui.js';
import { store } from './store.js';

boot('orders');

function render() {
  const list = store.orders();
  const root = $('#olist');
  if (!list.length) {
    root.innerHTML = `<div class="empty" style="padding:24px 0"><p class="empty__big">No orders on this device yet.</p><p>Orders you place here show up with live status and tracking.</p><a class="btn" href="shop.html"><span>Go to the shop</span></a></div>`;
    return;
  }
  root.innerHTML = `<p class="mono muted" style="margin-bottom:12px">${list.length} ${list.length === 1 ? 'order' : 'orders'}</p>
  <ul aria-label="Your orders" style="border-top:1px solid var(--ink)">${list.map((o) => `
    <li><a class="orow" href="order.html?id=${o.id}">
      <span class="orow__id">${o.id}</span>
      <span class="mono muted">${fmtDate(o.createdAt)}</span>
      <span>${o.items.length} ${o.items.length === 1 ? 'line' : 'lines'}: ${esc(o.items.map((i) => i.name).join(', '))}</span>
      <span class="pill">${esc(store.statusLabel(o.status))}</span>
      <span style="font-weight:600;font-variant-numeric:tabular-nums">${money(o.totals.total)}</span>
    </a></li>`).join('')}</ul>`;
}
store.on(render);
render();
