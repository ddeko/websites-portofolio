import { gsap } from 'gsap';
import { mountChrome, esc, num, $, $$, dateTime, reduced, thumb } from './ui.js';
import { store, STAGE_NOTES } from './store.js';
import { param } from '/shared/commerce.js';

mountChrome('orders');

const id = param('id');
const root = $('#ord');
const ui = { returning: false, cancelling: false, msg: '' };
const f = (n, o) => store.format(n);
const CANCELLABLE = ['awaiting_payment', 'paid', store.fulfillment[1]];

function balanceState(o) {
  const i = store.fulfillment.indexOf(o.status);
  if (o.status === 'cancelled') return 'Not due, order cancelled';
  if (i < 0) return 'Due after final QC';
  if (i >= store.fulfillment.indexOf('shipped')) return 'Received before dispatch (demo)';
  if (o.status === 'quality_check') return 'Invoice issued, due before dispatch';
  return 'Due after final QC';
}

function timeline(o) {
  const at = (s) => [...o.history].reverse().find((h) => h.status === s)?.at;
  const cur = store.fulfillment.indexOf(o.status);
  return `<ol class="timeline" data-testid="tracking-timeline" aria-label="Production and delivery steps">${store.fulfillment.map((s, i) => {
    const done = cur >= i; const current = cur === i;
    const when = at(s);
    return `<li class="${done ? 'is-done' : ''} ${current ? 'is-current' : ''}" ${current ? 'aria-current="step"' : ''}>
      <div><b>${esc(store.statusLabel(s))}</b><p>${esc(STAGE_NOTES[s] || '')}</p>
        ${s === 'shipped' && o.tracking && done ? `<p class="mono">Tracking ${esc(o.tracking.carrier)} ${esc(o.tracking.number)}</p>` : ''}</div>
      <time ${when ? `datetime="${when}"` : ''}>${when ? dateTime(when) : done ? '' : 'Pending'}</time>
    </li>`;
  }).join('')}</ol>`;
}

function invoice(o) {
  const t = o.totals; const c = o.customer || {};
  return `<section class="invoice" aria-labelledby="inv-title">
    <div class="invoice__head">
      <div><h2 id="inv-title">Pro forma invoice</h2><p class="mono small">${esc(o.id)}, ${new Date(o.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p></div>
      <div class="mono small"><b>Sandang Works (fictional)</b><br>Jl. Raya Laswi 118, Majalaya<br>Kab. Bandung 40382, Indonesia</div>
    </div>
    <div class="mono small"><span class="label">Bill to</span><br>${esc(c.company || '')}<br>${esc(c.name)}, ${esc(c.email)}<br>${esc(c.address)}, ${esc(c.city)} ${esc(c.postal)}, ${esc(c.country)}${c.npwp ? `<br>NPWP ${esc(c.npwp)}` : ''}</div>
    <div class="tablewrap"><table class="inv-table">
      <thead><tr><th scope="col">Item</th><th scope="col">Qty</th><th scope="col">Unit</th><th scope="col">Amount</th></tr></thead>
      <tbody>${o.items.map((i) => `<tr><td>${esc(i.name)}<br><span class="muted small">${esc(Object.values(i.options || {}).join(' / '))}</span></td><td>${num(i.qty)}</td><td>${f(i.unitPrice)}</td><td>${f(i.lineTotal)}</td></tr>`).join('')}</tbody>
    </table></div>
    <dl class="sums">
      <div><dt>Subtotal</dt><dd>${f(t.subtotal)}</dd></div>
      ${t.discount ? `<div><dt>Trade discount${t.promo?.code ? `, ${esc(t.promo.code)}` : ''}</dt><dd>−${f(t.discount)}</dd></div>` : ''}
      <div><dt>Freight, ${esc(t.shippingOption?.label || '')}</dt><dd>${t.shipping ? f(t.shipping) : 'Free'}</dd></div>
      <div><dt>PPN 11%</dt><dd>${f(t.tax)}</dd></div>
      ${t.fee ? `<div><dt>Payment fee, ${esc(o.paymentLabel)}</dt><dd>${f(t.fee)}</dd></div>` : ''}
      <div class="is-total"><dt>Total</dt><dd>${f(t.total)}</dd></div>
      <div><dt>Deposit 30%, ${o.payment?.status === 'paid' ? 'paid' : 'unpaid'}</dt><dd>${f(t.dueNow)}</dd></div>
      <div><dt>Balance, ${esc(balanceState(o).toLowerCase())}</dt><dd>${f(t.total - t.dueNow)}</dd></div>
    </dl>
    <p class="note">Payment terms: 30% deposit with order, 70% after final inspection, before dispatch. This invoice is a demo document.</p>
  </section>`;
}

function after(o) {
  if (o.status === 'delivered') {
    return `<section class="panel" aria-labelledby="after-title">
      <h2 id="after-title" class="h3">Cartons delivered. What next?</h2>
      <div class="actions">
        <button type="button" class="btn btn--ink" data-testid="reorder-btn" data-act="reorder" data-fill><span class="btn__fill" aria-hidden="true"></span><span>Reorder the same run</span></button>
        <button type="button" class="btn btn--ghost" data-testid="return-btn" data-act="return" aria-expanded="${ui.returning}" aria-controls="retform" data-fill><span class="btn__fill" aria-hidden="true"></span><span>Report a defect or return</span></button>
      </div>
      <form class="retform" id="retform" ${ui.returning ? '' : 'hidden'} novalidate>
        <div class="field"><label for="reason">Reason</label><select class="select" id="reason" name="reason" required>
          <option value="">Choose a reason</option><option>Defects above AQL 2.5</option><option>Wrong size split</option><option>Colour off approved lab dip</option><option>Print or embroidery placement off spec</option><option>Short shipped cartons</option></select><p class="field__err" id="reason-err"></p></div>
        <div class="field"><label for="ret-note">What did you find? <span class="muted">(optional)</span></label><textarea class="input" id="ret-note" rows="3"></textarea></div>
        <button type="submit" class="btn btn--ink" data-fill><span class="btn__fill" aria-hidden="true"></span><span>Send claim to QC</span></button>
      </form>
      ${rating(o)}
    </section>`;
  }
  if (o.status === 'return_requested') {
    return `<section class="panel"><h2 class="h3">Claim received</h2><p>Reason: ${esc(o.returnRequest?.reason)}. Our QC lead replies within 2 working days with a re-inspection plan.</p>
      <div class="actions"><button type="button" class="btn btn--ink" data-testid="reorder-btn" data-act="reorder" data-fill><span class="btn__fill" aria-hidden="true"></span><span>Reorder the same run</span></button></div>${rating(o)}</section>`;
  }
  return '';
}

function rating(o) {
  const r = o.review;
  return `<form class="field" id="rate" novalidate>
    <fieldset class="fieldset"><legend class="label">Rate this order</legend>
      <div class="stars">${[1, 2, 3, 4, 5].map((n) => `<label class="${r && n <= r.stars ? 'is-on' : ''}"><input type="radio" name="stars" value="${n}" ${r?.stars === n ? 'checked' : ''}><span>${n}</span><span class="sr">${n} of 5</span></label>`).join('')}</div>
    </fieldset>
    <label for="rate-c" class="label">Comment <span class="muted">(optional)</span></label><textarea class="input" id="rate-c" rows="2">${esc(r?.comment || '')}</textarea>
    <div class="actions"><button type="submit" class="btn btn--ghost" data-fill><span class="btn__fill" aria-hidden="true"></span><span>${r ? 'Update rating' : 'Save rating'}</span></button><span class="msg msg--ok" aria-live="polite">${r ? `Saved, ${r.stars} of 5.` : ''}</span></div>
  </form>`;
}

function render() {
  const o = store.getOrder(id);
  if (!o) {
    $('#title').textContent = 'Order not found.';
    root.innerHTML = `<div class="ord__main"><p>No order with that reference in this browser. <a class="link" href="orders.html">See all orders</a>.</p></div>`;
    return;
  }
  document.title = `Order ${o.id} | Sandang Works`;
  $('#title').textContent = `Order ${o.id}.`;
  $('#crumb').textContent = o.id;
  $('#aside').textContent = `${o.customer?.company ? o.customer.company + ', ' : ''}placed ${dateTime(o.createdAt)}. ${num(o.items.reduce((n, i) => n + i.qty, 0))} pieces across ${o.items.length} ${o.items.length === 1 ? 'line' : 'lines'}.`;
  const inPipe = store.fulfillment.includes(o.status);
  const canAdvance = inPipe && o.status !== 'delivered';
  const canCancel = CANCELLABLE.includes(o.status);
  const t = o.totals;
  root.innerHTML = `
  <div class="ord__main">
    <div class="status">
      <p class="status__pill" data-testid="order-status" data-status="${esc(o.status)}">${esc(store.statusLabel(o.status))}</p>
      <p class="muted">${esc(STAGE_NOTES[o.status] || (o.status === 'cancelled' ? `Cancelled. ${o.payment?.refund || ''}` : ''))}</p>
    </div>
    ${o.status === 'awaiting_payment' ? `<div class="actions"><a class="btn btn--ink" href="payment.html?order=${o.id}" data-fill><span class="btn__fill" aria-hidden="true"></span><span>Pay the deposit, ${f(t.dueNow)}</span></a></div>` : ''}
    ${timeline(o)}
    ${o.tracking ? `<p class="trackno"><span>${esc(o.tracking.carrier)}</span><span>${esc(o.tracking.number)}</span></p>` : ''}
    <div class="actions no-print">
      ${canAdvance ? `<button type="button" class="btn btn--ghost btn--demo" data-testid="advance-status" data-act="advance" data-fill><span class="btn__fill" aria-hidden="true"></span><span>Advance status (demo)</span></button>` : ''}
      ${canCancel ? `<button type="button" class="btn btn--ghost" data-act="cancel" aria-expanded="${ui.cancelling}" data-fill><span class="btn__fill" aria-hidden="true"></span><span>Cancel order</span></button>` : ''}
      <button type="button" class="btn btn--ghost" data-act="print" data-fill><span class="btn__fill" aria-hidden="true"></span><span>Print invoice</span></button>
    </div>
    ${ui.cancelling && canCancel ? `<div class="panel" role="group" aria-labelledby="cx-title"><h2 class="h3" id="cx-title">Cancel ${esc(o.id)}?</h2><p>${o.payment?.status === 'paid' ? 'Your deposit is refunded to the original method in 3 to 7 working days. Reserved fabric is released.' : 'Nothing has been charged yet.'}</p>
      <div class="actions"><button type="button" class="btn btn--ink" data-act="cancel-yes" data-fill><span class="btn__fill" aria-hidden="true"></span><span>Yes, cancel the order</span></button><button type="button" class="textbtn" data-act="cancel-no">Keep the order</button></div></div>` : ''}
    ${after(o)}
    ${invoice(o)}
  </div>
  <aside class="ord__side" aria-label="Order details">
    <div class="panel panel--ink">
      <div class="due"><span>Balance ${o.status === 'cancelled' ? '' : 'before shipment'}</span><b>${f(t.total - t.dueNow)}</b><span>${esc(balanceState(o))}</span></div>
    </div>
    <div class="panel">
      <dl class="sums">
        <div><dt>Deposit</dt><dd>${f(t.dueNow)}</dd></div>
        <div><dt>Paid with</dt><dd>${esc(o.paymentLabel)}${o.payment?.card ? `, ${esc(o.payment.card.brand)} ${esc(o.payment.card.last4)}` : ''}</dd></div>
        <div><dt>Freight</dt><dd>${esc(t.shippingOption?.label || 'n/a')}</dd></div>
        <div><dt>Deliver to</dt><dd>${esc(o.customer?.city || '')}, ${esc(o.customer?.country || '')}</dd></div>
      </dl>
      <ul class="co__items">${o.items.map((i) => { const p = store.getProduct(i.productId); return `<li><div class="cline__thumb">${p ? thumb(p, i.options) : ''}</div><div><b>${esc(i.name)}</b><span class="mono small muted">${num(i.qty)} pcs</span></div><span class="mono small">${f(i.lineTotal)}</span></li>`; }).join('')}</ul>
    </div>
    <div class="panel">
      <h2 class="h3">Talk to your merchandiser</h2>
      <p class="small">Quote <b class="mono">${esc(o.id)}</b> and we answer within one working day.</p>
      <div class="actions"><a class="btn btn--ghost" href="mailto:rfq@sandangworks.example?subject=${encodeURIComponent('Order ' + o.id)}" data-fill><span class="btn__fill" aria-hidden="true"></span><span>Email support</span></a><a class="link" href="https://wa.me/62225951234">WhatsApp</a></div>
    </div>
  </aside>`;
}

root.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const act = b.dataset.act;
  if (act === 'advance') {
    store.advance(id);
    if (!reduced()) gsap.from('.timeline li.is-current', { backgroundColor: 'rgba(31,63,209,.12)', duration: 0.8, ease: 'power2.out' });
    $('[data-testid="advance-status"]')?.focus();
  }
  if (act === 'cancel') { ui.cancelling = !ui.cancelling; render(); $('[data-act="cancel-yes"]')?.focus(); }
  if (act === 'cancel-no') { ui.cancelling = false; render(); $('[data-act="cancel"]')?.focus(); }
  if (act === 'cancel-yes') { ui.cancelling = false; store.cancel(id, 'Cancelled by buyer'); }
  if (act === 'print') print();
  if (act === 'return') { ui.returning = !ui.returning; render(); if (ui.returning) $('#reason')?.focus(); }
  if (act === 'reorder') { store.reorder(id); location.href = 'cart.html'; }
});
root.addEventListener('submit', (e) => {
  e.preventDefault();
  if (e.target.id === 'retform') {
    const r = $('#reason').value;
    if (!r) { $('#reason-err').textContent = 'Choose a reason so QC can route the claim.'; $('#reason').setAttribute('aria-invalid', 'true'); $('#reason').focus(); return; }
    ui.returning = false;
    store.requestReturn(id, { reason: r + ($('#ret-note').value.trim() ? `: ${$('#ret-note').value.trim()}` : ''), items: store.getOrder(id).items.map((i) => i.key) });
  }
  if (e.target.id === 'rate') {
    const s = e.target.querySelector('input[name="stars"]:checked');
    if (!s) { e.target.querySelector('.msg').textContent = 'Pick 1 to 5 first.'; return; }
    store.rate(id, Number(s.value), $('#rate-c').value.trim());
  }
});
store.on(render);
render();
