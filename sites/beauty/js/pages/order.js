import { boot, $, $$, esc, toast } from '../ui.js';
import { store, fmt, imgFor } from '../store.js';
import { param } from '/shared/commerce.js';

const root = $('#ord-root');
const id = param('id') || store.lastOrderId();
let showReturn = false;
let draftStars = 0;

const when = (iso) => new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const stepAt = (o, s) => [...o.history].reverse().find((h) => h.status === s);

function timeline(o) {
  const steps = store.fulfillment;
  const i = steps.indexOf(o.status);
  const awaiting = o.status === 'awaiting_payment';
  return `<ol class="timeline" data-testid="tracking-timeline" aria-label="Delivery progress">
    ${awaiting ? `<li class="now"><span class="dot" aria-hidden="true"></span><span class="t">Awaiting payment</span><span class="when">${when(o.createdAt)}</span></li>` : ''}
    ${steps.map((s, k) => {
      const h = stepAt(o, s);
      const cls = i < 0 ? (h ? 'done' : 'todo') : k < i ? 'done' : k === i ? 'now done' : 'todo';
      return `<li class="${cls}"><span class="dot" aria-hidden="true"></span><span class="t">${esc(store.statusLabel(s))}${k === i ? '<span class="sr-only"> (current)</span>' : ''}</span><span class="when">${h ? when(h.at) : ''}</span></li>`;
    }).join('')}
  </ol>`;
}

function invoice(o) {
  const t = o.totals;
  return `<section class="panel glass inv print-keep" aria-labelledby="inv-title">
    <h2 id="inv-title">Invoice ${esc(o.id.replace('EMB', 'INV'))}</h2>
    <div class="inv__meta"><div><b>Billed to</b>${esc(o.customer.name)}<br>${esc(o.customer.address)}<br>${esc(o.customer.city)} ${esc(o.customer.postal)}, ${esc(o.customer.country)}</div>
      <div><b>From</b>PT Embun Botani Nusantara (fictional)<br>Jl. Dago 00, Bandung<br>NPWP 00.000.000.0-000.000</div>
      <div><b>Date</b>${when(o.createdAt)}</div><div><b>Payment</b>${esc(o.paymentLabel)}${o.payment.card ? `, ${esc(o.payment.card.brand)} ending ${esc(o.payment.card.last4)}` : ''}${o.payment.tenor ? `, ${o.payment.tenor} instalments` : ''}</div></div>
    <table><thead><tr><th scope="col">Item</th><th scope="col">Qty</th><th scope="col">Amount</th></tr></thead><tbody>
      ${o.items.map((i) => `<tr><td>${esc(i.name)}${i.options?.shade ? `, ${esc(i.options.shade)}` : ''}${i.options?.plan ? `, ${esc(i.options.plan.toLowerCase())}` : ''}</td><td>${i.qty}</td><td>${i.lineTotal ? fmt(i.lineTotal) : 'Free'}</td></tr>`).join('')}
    </tbody></table>
    <dl class="totals about"><div><dt>Subtotal</dt><dd>${fmt(t.subtotal)}</dd></div>${t.discount ? `<div><dt>Discount${t.promo?.code ? ` (${esc(t.promo.code)})` : ''}</dt><dd>−${fmt(t.discount)}</dd></div>` : ''}
      <div><dt>Shipping, ${esc(t.shippingOption?.label || '')}</dt><dd>${fmt(t.shipping)}</dd></div><div><dt>PPN 11%</dt><dd>${fmt(t.tax)}</dd></div>${t.fee ? `<div><dt>Payment fee</dt><dd>${fmt(t.fee)}</dd></div>` : ''}
      <div class="grand"><dt>Total</dt><dd>${fmt(t.total)}</dd></div></dl>
    <div class="actions no-print"><button type="button" class="btn btn--glass btn--small" id="print"><span>Print or save as PDF</span></button></div>
  </section>`;
}

function render() {
  const o = store.getOrder(id);
  if (!o) {
    $('#ord-title').textContent = 'We could not find that order';
    $('#ord-lede').textContent = 'Orders live on the device they were placed on.';
    root.innerHTML = `<div class="empty glass"><a class="btn" href="orders.html"><span>See my orders</span></a></div>`;
    return;
  }
  const first = (o.customer.name || '').split(' ')[0];
  document.title = `Order ${o.id} | Embun`;
  $('#ord-title').textContent = o.status === 'awaiting_payment' ? 'Waiting for your payment' : o.status === 'delivered' ? 'Delivered. Enjoy the dew.' : o.status === 'cancelled' ? 'Order cancelled' : `Thank you, ${first || 'friend'}.`;
  $('#ord-lede').textContent = `Order ${o.id}, placed ${when(o.createdAt)}. Confirmation sent to ${o.customer.email}.`;
  const inPipe = store.fulfillment.indexOf(o.status);
  const canAdvance = inPipe > -1 && inPipe < store.fulfillment.length - 1;
  const canCancel = ['awaiting_payment', 'paid', store.fulfillment[1]].includes(o.status);
  const delivered = o.status === 'delivered';
  const ship = store.shipping.find((s) => s.id === o.shippingId);

  root.innerHTML = `<div class="ord">
    <div>
      <section class="panel glass" aria-labelledby="track-title">
        <h2 id="track-title" class="sr-only">Status and tracking</h2>
        <p class="status" data-testid="order-status" data-status="${o.status}" aria-live="polite" tabindex="-1">${esc(store.statusLabel(o.status))}</p>
        ${o.tracking ? `<p class="track about">${esc(o.tracking.carrier)} tracking number <b>${esc(o.tracking.number)}</b></p>` : `<p class="track about muted">${esc(ship?.label || 'Courier')}, ${esc(ship?.eta || '')}. A tracking number appears once the parcel leaves Bandung.</p>`}
        ${o.status === 'cancelled' && o.payment.refund ? `<p class="notice">${esc(o.payment.refund)}.</p>` : ''}
        ${o.returnRequest ? `<p class="notice">Return requested: ${esc(o.returnRequest.reason)}. A prepaid JNE label will arrive by email within one working day.</p>` : ''}
        ${timeline(o)}
        <div class="actions">
          ${o.status === 'awaiting_payment' ? `<a class="btn" href="payment.html?order=${o.id}"><span>Pay now</span><span class="arrow" aria-hidden="true">→</span></a>` : ''}
          ${canAdvance ? `<button type="button" class="btn btn--glass" data-testid="advance-status" id="advance"><span>Advance status (demo)</span></button>` : ''}
          ${delivered ? `<button type="button" class="btn" data-testid="reorder-btn" id="reorder"><span>Reorder everything</span></button>
            <button type="button" class="btn btn--glass" data-testid="return-btn" id="return" aria-expanded="${showReturn}" aria-controls="return-form"><span>Start a return</span></button>` : ''}
          ${!delivered && o.status !== 'awaiting_payment' && !canAdvance && ['return_requested', 'cancelled', 'refunded'].includes(o.status) ? `<button type="button" class="btn" id="reorder2"><span>Order these again</span></button>` : ''}
          ${canCancel ? `<button type="button" class="textbtn" id="cancel">Cancel order</button>` : ''}
        </div>
        ${delivered && showReturn ? `<form class="stack about" id="return-form">
          <div class="field"><label for="reason">Why are you sending it back?</label><select class="select input" id="reason" name="reason" required>
            <option value="">Choose a reason</option><option>Reaction or irritation</option><option>Wrong shade</option><option>Arrived damaged or leaking</option><option>Not what I expected</option></select><p class="err" id="e-reason"></p></div>
          <fieldset class="stack"><legend class="label">Items to return</legend>${o.items.filter((i) => i.lineTotal).map((i) => `<label class="opt"><input type="checkbox" name="items" value="${esc(i.key)}" checked><span class="opt__t">${esc(i.name)}</span><span class="opt__p">Qty ${i.qty}</span></label>`).join('')}</fieldset>
          <p class="small muted">Opened skincare can be returned within 30 days if it caused a reaction. We refund to your original payment method.</p>
          <div><button type="submit" class="btn"><span>Request return</span></button></div>
        </form>` : ''}
      </section>
      ${delivered || o.review ? `<section class="panel glass" aria-labelledby="rate-title"><h2 id="rate-title">Rate this order</h2>
        ${o.review ? `<p>${'★'.repeat(o.review.stars)}${'☆'.repeat(5 - o.review.stars)} <span class="sr-only">${o.review.stars} out of 5</span></p>${o.review.comment ? `<p class="muted">“${esc(o.review.comment)}”</p>` : ''}<p class="small muted">Thank you. Your rating helps us choose what to make next.</p>` : `
        <form id="rate-form" class="stack"><div class="rate" role="group" aria-label="Stars">${[1, 2, 3, 4, 5].map((n) => `<button type="button" data-star="${n}" aria-pressed="${n <= draftStars}" aria-label="${n} star${n > 1 ? 's' : ''}">★</button>`).join('')}</div>
        <div class="field"><label for="comment">Anything to add (optional)</label><textarea class="input" id="comment" rows="3" maxlength="400"></textarea></div>
        <p class="err" id="e-rate"></p><div><button type="submit" class="btn btn--glass"><span>Send rating</span></button></div></form>`}
      </section>` : ''}
      <section class="panel glass" aria-labelledby="help-title"><h2 id="help-title">Need a hand?</h2>
        <p class="muted">Our skin team answers from 08.00 to 20.00 WIB, every day.</p>
        <div class="actions"><a class="btn btn--glass btn--small" href="mailto:halo@embun.example?subject=Order%20${o.id}"><span>Email halo@embun.example</span></a><a class="btn btn--glass btn--small" href="orders.html"><span>All orders</span></a></div>
      </section>
    </div>
    <div>${invoice(o)}</div>
  </div>`;
  wire(o);
}

function wire(o) {
  $('#advance')?.addEventListener('click', () => { store.advance(o.id); $('#advance') ? $('#advance').focus() : $('[data-testid=order-status]').focus?.(); });
  const reorder = () => { store.reorder(o.id); location.href = 'cart.html'; };
  $('#reorder')?.addEventListener('click', reorder);
  $('#reorder2')?.addEventListener('click', reorder);
  $('#return')?.addEventListener('click', () => { showReturn = !showReturn; render(); (showReturn ? $('#reason') : $('#return'))?.focus(); });
  $('#return-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const reason = $('#reason').value;
    if (!reason) { $('#e-reason').textContent = 'Choose a reason.'; $('#reason').focus(); return; }
    const items = $$('[name=items]:checked').map((i) => i.value);
    showReturn = false;
    store.requestReturn(o.id, { reason, items });
    toast('Return requested');
  });
  $('#cancel')?.addEventListener('click', () => {
    if (!confirm('Cancel this order? Paid orders are refunded to the original method.')) return;
    store.cancel(o.id, 'Cancelled by customer');
    toast('Order cancelled');
  });
  $$('[data-star]').forEach((b) => b.addEventListener('click', () => {
    draftStars = +b.dataset.star;
    $$('[data-star]').forEach((x) => x.setAttribute('aria-pressed', String(+x.dataset.star <= draftStars)));
  }));
  $('#rate-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!draftStars) { $('#e-rate').textContent = 'Tap a star first.'; return; }
    store.rate(o.id, draftStars, $('#comment').value.trim());
    toast('Thanks for rating');
  });
  $('#print')?.addEventListener('click', () => print());
}

render();
store.on(render);
boot({ current: 'orders', fog: 0.9 });
