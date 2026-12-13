import { mountChrome, esc, num, $, emptyState, statusBadge, dateTime } from './ui.js';
import { store } from './store.js';

mountChrome('orders');

function render() {
  const list = store.orders();
  $('#list').innerHTML = list.length
    ? `<ul class="olist">${list.map((o) => `<li><a class="orow" href="order.html?id=${o.id}">
        <span class="mono"><b>${esc(o.id)}</b><br><span class="small muted">${dateTime(o.createdAt)}</span></span>
        <span>${esc(o.items.map((i) => i.name).join(', '))}<br><span class="small muted">${num(o.items.reduce((n, i) => n + i.qty, 0))} pcs, ${esc(o.paymentLabel)}</span></span>
        <span>${statusBadge(o.status)}</span>
        <span class="mono" style="text-align:right">${store.format(o.totals.total)}<br><span class="small muted">deposit ${store.format(o.totals.dueNow)}</span></span>
        <span class="arrow" aria-hidden="true">→</span></a></li>`).join('')}</ul>`
    : emptyState('No orders from this browser yet.', 'Orders you place here are saved locally so you can track production and reorder.');
}
store.on(render);
render();
