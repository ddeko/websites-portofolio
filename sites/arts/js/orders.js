import { initPage, money, $, esc, store, orderTotals } from './ui.js';

initPage('orders');
function render() {
  const list = store.orders();
  $('#orders').innerHTML = list.length ? `<ul class="olist">${list.map((o) => `<li><a class="orow" href="order.html?id=${o.id}">
      <span class="orow__id">${esc(o.id)}</span>
      <span class="orow__works">${o.items.map((i) => esc(i.name)).join(', ')}</span>
      <span class="orow__date small muted">${new Date(o.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
      <span><span class="status" data-status="${o.status}">${esc(store.statusLabel(o.status))}</span><br><span class="small">${money(orderTotals(o).total)}</span></span>
      <span class="orow__arr" aria-hidden="true">→</span></a></li>`).join('')}</ul>`
    : `<div class="empty"><p class="serif" style="font-size:var(--t-l)">No orders yet.</p><p class="muted">When you reserve a work it appears here with its tracking.</p><p><a class="btn" href="shop.html"><span>Browse the catalogue</span></a></p></div>`;
}
store.on(render);
render();
