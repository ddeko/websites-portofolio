import { initPage, art, money, $, $$, esc, store, param, orderTotals, toast } from './ui.js';
import { artistOf, workById, GALLERY } from './data.js';

initPage('orders');
const id = param('id');
const box = $('#order');
const fmtDate = (iso) => new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
let cancelArmed = false;

function render() {
  const o = store.getOrder(id);
  if (!o) {
    document.title = 'Order not found | Galeri Sela';
    box.innerHTML = `<div class="phead"><h1>We could not find <em>that order</em></h1><p>Orders are kept on the device they were placed on. <a class="ilink" href="orders.html">See your orders</a>.</p></div>`;
    return;
  }
  document.title = `Order ${o.id} | Galeri Sela`;
  const t = orderTotals(o);
  const steps = store.fulfillment;
  const idx = steps.indexOf(o.status);
  const at = (s) => [...o.history].reverse().find((h) => h.status === s)?.at;
  const ship = store.shipping.find((s) => s.id === o.shippingId);
  const first = o.customer.name.split(' ')[0];
  const delivered = o.status === 'delivered';
  const canCancel = ['awaiting_payment', 'paid', steps[1]].includes(o.status);
  const stepNote = {
    paid: o.payment.paidAt ? `${o.paymentLabel}${o.payment.card ? `, ${o.payment.card.brand} ending ${o.payment.card.last4}` : ''}${o.payment.tenor ? `, ${o.payment.tenor} months` : ''}` : '',
    processing: 'Photographed under raking light; the certificate goes to the artist to sign',
    packed: 'Wooden crate, insured for the full price',
    shipped: o.tracking ? `${esc(o.tracking.carrier)}, tracking ${esc(o.tracking.number)}` : '',
    out_for_delivery: o.shippingId === 'pickup' ? 'Ready at the front desk' : 'The courier will call before arriving',
    delivered: o.shippingId === 'pickup' ? 'Collected at the gallery' : 'Signed for',
  };

  box.innerHTML = `
  <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="orders.html">Your orders</a></li><li aria-current="page">${esc(o.id)}</li></ol></nav>
  <div class="phead"><div><h1>${o.status === 'awaiting_payment' ? 'Almost yours' : `Thank you, <em>${esc(first)}</em>`}</h1>
    <p style="margin-top:1rem">Order <strong class="tnum">${esc(o.id)}</strong>, placed ${fmtDate(o.createdAt)}. A copy went to ${esc(o.customer.email)}.</p></div>
    <p><span class="status" data-testid="order-status" data-status="${o.status}">${esc(store.statusLabel(o.status))}</span></p></div>
  <div class="ogrid">
    <div>
      <section class="panel" aria-labelledby="trk-h">
        <h2 id="trk-h">Where your work is</h2>
        ${o.status === 'awaiting_payment' ? `<p>We are holding the works for you until the payment window closes. <a class="ilink" href="payment.html?order=${o.id}">Complete the payment</a>.</p>` : ''}
        ${o.status === 'cancelled' ? `<p>This order was cancelled${o.payment.refund ? `. ${esc(o.payment.refund)}.` : '.'}</p>` : ''}
        ${o.status === 'return_requested' ? `<p>Return requested: ${esc(o.returnRequest?.reason || '')}. Our courier will contact you within two working days to collect the crate.</p>` : ''}
        <ol class="timeline" data-testid="tracking-timeline">${steps.map((s, i) => {
          const when = at(s); const done = !!when;
          return `<li class="${done ? 'is-done' : ''}${i === idx ? ' is-now' : ''}"><span class="tdot" aria-hidden="true"></span>
            <span>${esc(store.statusLabel(s))}${done && stepNote[s] ? `<small>${stepNote[s]}</small>` : ''}</span>
            <time${when ? ` datetime="${when}"` : ''}>${when ? fmtDate(when) : ''}</time></li>`;
        }).join('')}</ol>
        ${o.tracking ? `<p class="small">Tracking number <strong class="tnum">${esc(o.tracking.number)}</strong> with ${esc(o.tracking.carrier)}.</p>` : `<p class="small muted">A tracking number appears here once the crate leaves the gallery.</p>`}
        ${idx >= 0 && idx < steps.length - 1 ? `<div class="demo"><span class="demo__tag">Demo</span><p class="small muted">Move the order to its next step, as the gallery would.</p>
          <button type="button" class="btn btn--ghost" data-testid="advance-status"><span>Advance status (demo)</span></button></div>` : ''}
      </section>

      ${delivered || o.status === 'return_requested' || o.review ? `<section class="panel" aria-labelledby="after-h">
        <h2 id="after-h">${delivered ? 'Living with it' : 'After delivery'}</h2>
        ${delivered ? `<p class="small muted">Hang it out of direct sun, at least a metre from the kitchen. Keep the certificate with your house papers.</p>
          <div class="acts"><button type="button" class="btn btn--ghost" data-testid="return-btn"><span>Return a work</span></button>
          <button type="button" class="btn" data-testid="reorder-btn"><span>Order again</span></button></div>` : ''}
        <form id="rate" style="margin-top:1.75rem" novalidate>
          <fieldset class="opt"><legend>Rate the delivery and the crate</legend>
          <div class="stars">${[5, 4, 3, 2, 1].map((n) => `<input type="radio" name="stars" id="st${n}" value="${n}"${o.review?.stars === n ? ' checked' : ''}><label for="st${n}" title="${n} of 5">★<span class="visually-hidden">${n} of 5</span></label>`).join('')}</div></fieldset>
          <div class="field"><label for="rate-c">Anything we should know (optional)</label><textarea id="rate-c">${esc(o.review?.comment || '')}</textarea></div>
          <button class="btn btn--ghost" type="submit"><span>${o.review ? 'Update rating' : 'Send rating'}</span></button>
          <p class="small" id="rate-msg" aria-live="polite">${o.review ? `Thank you, you rated this ${o.review.stars} of 5.` : ''}</p>
        </form>
      </section>` : ''}

      <section class="panel" aria-labelledby="help-h">
        <h2 id="help-h">Questions</h2>
        <p class="small">Write to <a class="ilink" href="mailto:${GALLERY.email}?subject=${encodeURIComponent(`Order ${o.id}`)}">${GALLERY.email}</a> or message WhatsApp ${GALLERY.whatsapp}. Quote ${esc(o.id)}; a person from the gallery answers within a working day.</p>
        ${canCancel ? `<div class="acts"><button type="button" class="btn btn--ghost" data-cancel><span>${cancelArmed ? 'Press again to cancel the order' : 'Cancel order'}</span></button></div>` : ''}
      </section>
    </div>

    <div>
      <div class="cert panel" style="border-top:0"><strong>Certificate of authenticity</strong>Signed by the artist and Galeri Sela, with the title, medium, size${o.items.some((i) => !workById(i.productId)?.unique) ? ', edition number' : ''} and a photograph. It travels in a separate envelope inside the crate.${o.notes ? `<br><br>Your note: ${esc(o.notes)}` : ''}</div>
      <section class="invoice" aria-labelledby="inv-h" style="margin-top:1.5rem">
        <div class="invoice__head"><div><h2 id="inv-h" class="serif" style="font-size:1.4rem">Invoice</h2><p class="muted small" style="margin:0">${esc(o.id)}, ${new Date(o.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p></div>
          <p class="small" style="text-align:right">Galeri Sela (fictional)<br>${esc(GALLERY.address)}</p></div>
        <table><thead><tr><th scope="col">Work</th><th scope="col">Amount</th></tr></thead><tbody>
          ${o.items.map((it) => { const w = workById(it.productId); return `<tr><td><i class="serif">${esc(it.name)}</i>${w ? `, ${esc(artistOf(w).name)}` : ''}<br><span class="muted">${Object.values(it.options || {}).map(esc).join(', ')}${it.qty > 1 ? `, × ${it.qty}` : ''}</span></td><td>${money(it.lineTotal)}</td></tr>`; }).join('')}
          ${t.discount ? `<tr><td>Code ${esc(t.promo.code)}</td><td>−${money(t.discount)}</td></tr>` : ''}
          <tr><td>${esc(ship?.label || 'Shipping')}, insured</td><td>${t.shipping ? money(t.shipping) : 'Free'}</td></tr>
          <tr><td>PPN 11%</td><td>${money(t.tax)}</td></tr>
          ${t.fee ? `<tr><td>${esc(o.paymentLabel)} fee</td><td>${money(t.fee)}</td></tr>` : ''}
          <tr><th scope="row">Total</th><th>${money(t.total)}</th></tr>
        </tbody></table>
        <p class="small" style="margin-top:1rem">Paid with ${esc(o.paymentLabel)}${o.payment.status === 'paid' ? '' : ', not yet paid'}.<br>Deliver to ${esc(o.customer.name)}, ${esc(o.customer.address)}, ${esc(o.customer.city)} ${esc(o.customer.postal)}, ${esc(o.customer.country)}.</p>
        <div class="acts no-print"><button type="button" class="btn btn--ghost" data-print><span>Print invoice</span></button></div>
      </section>
    </div>
  </div>`;
  bind(o);
}

function bind(o) {
  $('[data-testid="advance-status"]')?.addEventListener('click', () => { store.advance(o.id); });
  $('[data-print]')?.addEventListener('click', () => print());
  $('[data-testid="reorder-btn"]')?.addEventListener('click', () => { store.reorder(o.id); location.href = 'cart.html'; });
  $('[data-cancel]')?.addEventListener('click', () => {
    if (!cancelArmed) { cancelArmed = true; render(); $('[data-cancel]')?.focus(); return; }
    store.cancel(o.id, 'Cancelled by the collector'); cancelArmed = false; toast('Your order is cancelled.');
  });
  $('#rate')?.addEventListener('submit', (e) => {
    e.preventDefault(); const s = +($('input[name="stars"]:checked')?.value || 0);
    if (!s) { $('#rate-msg').textContent = 'Choose from one to five stars first.'; return; }
    store.rate(o.id, s, $('#rate-c').value.trim());
  });
  const dlg = $('#ret');
  $('[data-testid="return-btn"]')?.addEventListener('click', () => {
    $('#ret-items').innerHTML = `<fieldset class="opt"><legend>Which works</legend>${o.items.map((it) => `<label class="check" style="margin-bottom:.4rem"><input type="checkbox" name="items" value="${esc(it.key)}" checked> <span><i>${esc(it.name)}</i></span></label>`).join('')}</fieldset>`;
    $('#ret-err').textContent = ''; dlg.showModal();
  });
}
const dlg = $('#ret');
$('[data-close]', dlg).addEventListener('click', () => dlg.close());
$('#ret-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const reason = $('#ret-reason').value; const items = $$('input[name="items"]:checked', dlg).map((i) => i.value);
  if (!reason) { $('#ret-err').textContent = 'Choose a reason so we can send the right courier.'; $('#ret-reason').focus(); return; }
  if (!items.length) { $('#ret-err').textContent = 'Choose at least one work.'; return; }
  store.requestReturn(id, { reason, items }); dlg.close(); toast('Return requested. We will call you to arrange collection.');
});

store.on(render);
render();
