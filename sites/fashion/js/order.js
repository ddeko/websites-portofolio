import { boot, money, esc, fmtDate, $, $$, openDialog, closeDialog, toast } from './ui.js';
import { store } from './store.js';
import { param } from '/shared/commerce.js';

boot('orders');

const id = param('id');
const root = $('#ord');
const FUL = store.fulfillment;
const NOTE = {
  awaiting_payment: 'We are holding these pieces for you until the payment window closes.',
  paid: 'Payment received. We check, press and pack within one working day.',
  processing: 'Being checked and pressed at the Blok M studio.',
  packed: 'Packed in a recycled mailer with the care card. Waiting for the courier.',
  shipped: 'On its way. The tracking number below works on the courier’s site.',
  out_for_delivery: 'With the courier today. Keep your phone nearby.',
  delivered: 'Delivered. Wear it in. Returns are open for 14 days.',
  cancelled: 'This order was cancelled.',
  return_requested: 'Return requested. A courier collects within 2 working days; the refund follows once we check the pieces.',
  refunded: 'Refunded to the original payment method.',
};

function render() {
  const o = store.getOrder(id);
  if (!o) {
    $('#ord-title').textContent = 'Order not found';
    root.innerHTML = `<div class="sec" style="padding-top:40px"><div class="empty" style="padding:0"><p>That order is not saved on this device.</p><a class="btn" href="orders.html"><span>See your orders</span></a></div></div>`;
    return;
  }
  document.title = `Order ${o.id} | BLOK`;
  $('#ord-title').textContent = `Order ${o.id}`;
  $('#ord-date').textContent = `Placed ${fmtDate(o.createdAt)}`;
  const t = o.totals;
  const when = (s) => [...o.history].reverse().find((h) => h.status === s)?.at;
  const curIdx = FUL.indexOf(o.status);
  const steps = [{ status: 'awaiting_payment', label: 'Order placed', at: o.createdAt }, ...FUL.map((s) => ({ status: s, label: store.statusLabel(s), at: when(s) }))];
  const extra = o.history.filter((h) => ['cancelled', 'return_requested', 'refunded'].includes(h.status));
  const canAdvance = curIdx > -1 && curIdx < FUL.length - 1;
  const canCancel = ['awaiting_payment', 'paid', FUL[1]].includes(o.status);
  const delivered = o.status === 'delivered';
  const ship = store.shipping.find((s) => s.id === o.shippingId);
  const pay = o.payment;

  root.innerHTML = `<div class="ord">
  <div class="ord__main">
    <div class="status seng" data-testid="order-status" data-status="${o.status}">
      <div><p class="mono">Status</p><p class="status__label">${esc(store.statusLabel(o.status))}</p></div>
      <p class="mono">${esc(o.paymentLabel)}${pay.card ? `, ${esc(pay.card.brand)} ending ${pay.card.last4}` : ''}${pay.tenor ? `, ${pay.tenor} instalments` : ''}</p>
    </div>
    <p style="font-size:var(--t-m);max-width:40ch;line-height:1.3">${NOTE[o.status] || ''}</p>

    <section class="timeline-wrap" aria-labelledby="trk-title" style="display:grid;gap:16px">
      <h2 id="trk-title" class="mono">Tracking</h2>
      ${o.tracking ? `<div class="track"><span><span class="mono muted">Carrier</span><br><strong>${esc(o.tracking.carrier)}</strong></span><span><span class="mono muted">Tracking number</span><br><strong class="mono" style="font-size:16px">${esc(o.tracking.number)}</strong></span><button type="button" class="link-btn" data-copy="${esc(o.tracking.number)}">Copy number</button></div>` : '<p class="hint">The tracking number appears here as soon as the parcel ships.</p>'}
      <ol class="timeline" data-testid="tracking-timeline" aria-label="Order progress">
        ${steps.map((s, i) => {
          const done = !!s.at && (o.status === s.status ? false : true);
          const now = o.status === s.status || (i === 0 && o.status === 'awaiting_payment');
          return `<li class="${now ? 'is-now' : s.at ? 'is-done' : 'is-todo'}"${now ? ' aria-current="step"' : ''}><strong>${esc(s.label)}</strong><span class="mono muted">${s.at ? fmtDate(s.at) : 'Pending'}</span>${s.status === 'shipped' && o.tracking && s.at ? `<span class="hint">${esc(o.tracking.carrier)} ${esc(o.tracking.number)}</span>` : ''}</li>`;
        }).join('')}
        ${extra.map((h) => `<li class="is-now"><strong>${esc(h.label)}</strong><span class="mono muted">${fmtDate(h.at)}</span>${h.note ? `<span class="hint">${esc(h.note)}</span>` : ''}</li>`).join('')}
      </ol>
      ${canAdvance ? `<div class="demo" style="flex-wrap:wrap"><button type="button" class="btn btn--ghost" data-testid="advance-status"><span>Advance status (demo)</span></button><span class="hint">Moves the order one step, as the warehouse would.</span></div>` : ''}
    </section>

    <section class="post" aria-labelledby="post-title" style="display:grid;gap:14px">
      <h2 id="post-title" class="mono">What next</h2>
      <div class="actions">
        ${o.status === 'awaiting_payment' ? `<a class="btn" href="payment.html?order=${o.id}"><span>Finish payment</span></a>` : ''}
        ${delivered ? `<button type="button" class="btn" data-testid="return-btn" aria-haspopup="dialog"><span>Return pieces</span></button><button type="button" class="btn btn--ghost" data-testid="reorder-btn"><span>Order again</span></button>` : ''}
        ${o.status === 'return_requested' || o.status === 'refunded' ? `<button type="button" class="btn btn--ghost" data-testid="reorder-btn"><span>Order again</span></button>` : ''}
        <button type="button" class="btn btn--ghost" data-print><span>Print invoice</span></button>
        ${canCancel ? `<button type="button" class="btn btn--ghost" data-cancel aria-haspopup="dialog"><span>Cancel order</span></button>` : ''}
      </div>
      ${o.returnRequest ? `<p class="hint">Return reason: ${esc(o.returnRequest.reason)}. ${o.returnRequest.items?.length || o.items.length} piece(s), requested ${fmtDate(o.returnRequest.at)}.</p>` : ''}
      ${pay.refund ? `<p class="hint">${esc(pay.refund)}.</p>` : ''}
      ${delivered || o.status === 'return_requested' ? rateHTML(o) : ''}
      <p>Questions about this order? <a class="inline-link" href="mailto:halo@blok.example?subject=Order%20${o.id}">Email halo@blok.example</a> or <a class="inline-link" href="https://wa.me/6281200000000?text=Order%20${o.id}" rel="noopener">WhatsApp the studio</a> with ${o.id}. We answer Monday to Saturday, 11.00 to 20.00 WIB.</p>
    </section>

    <section class="invoice" aria-labelledby="inv-title">
      <div class="invoice__head">
        <div><p class="invoice__logo" aria-hidden="true">BLOK</p><p class="mono">PT BLOK Busana Jakarta (fictional)<br>Jl. Melawai Raya 14, Jakarta Selatan 12160</p></div>
        <div style="text-align:right"><h2 id="inv-title" class="mono">Invoice INV-${o.id}</h2><p class="mono">${fmtDate(o.createdAt, false)}</p><p class="mono">${pay.status === 'paid' ? `Paid ${fmtDate(pay.paidAt, false)}` : pay.status === 'cod' ? 'Cash on delivery' : 'Unpaid'}</p></div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;font-size:14px">
        <div><p class="mono muted">Billed and shipped to</p><p>${esc(o.customer.name)}<br>${esc(o.customer.address)}<br>${esc(o.customer.city)} ${esc(o.customer.postal)}, ${esc(o.customer.country)}<br>${esc(o.customer.email)}</p></div>
        <div><p class="mono muted">Shipping and payment</p><p>${esc(ship?.label || '')}<br>${esc(o.paymentLabel)}</p></div>
      </div>
      <table>
        <thead><tr><th scope="col">Piece</th><th scope="col">Options</th><th scope="col">Qty</th><th scope="col">Amount</th></tr></thead>
        <tbody>${o.items.map((i) => `<tr><td>${esc(i.name)}</td><td>${esc(i.options.size)}, ${esc(i.options.color)}</td><td>${i.qty}</td><td>${money(i.lineTotal)}</td></tr>`).join('')}</tbody>
        <tfoot>
          <tr><td colspan="3">Subtotal</td><td>${money(t.subtotal)}</td></tr>
          ${t.discount ? `<tr><td colspan="3">Promo ${esc(t.promo.code)}</td><td>-${money(t.discount)}</td></tr>` : ''}
          <tr><td colspan="3">Shipping</td><td>${money(t.shipping)}</td></tr>
          <tr><td colspan="3">PPN 11%</td><td>${money(t.tax)}</td></tr>
          ${t.fee ? `<tr><td colspan="3">Payment fee</td><td>${money(t.fee)}</td></tr>` : ''}
          <tr><th scope="row" colspan="3">Total</th><th>${money(t.total)}</th></tr>
        </tfoot>
      </table>
      <p class="hint">Demo invoice from a concept store. No goods or money changed hands.</p>
    </section>
  </div>

  <aside class="ord__side">
    <div class="summary" style="position:static">
      <h2>Pieces</h2>
      <ul class="sum-items">${o.items.map((i) => `<li class="sum-item"><img src="${i.image}" alt="" width="48" height="60"><span><a class="inline-link" href="product.html?id=${i.productId}">${esc(i.name)}</a> <span class="mono muted">${esc(i.options.size)}, x${i.qty}</span></span><span>${money(i.lineTotal)}</span></li>`).join('')}</ul>
      <p class="row total"><span>Total</span><span>${money(t.total)}</span></p>
      <p class="hint">${esc(ship?.label || '')}, ${esc(ship?.eta || '')}</p>
    </div>
    <a class="arrow-link" href="orders.html">All orders on this device <span class="arr" aria-hidden="true">&rarr;</span></a>
  </aside>
  </div>

  <dialog class="dlg" id="ret-dlg" aria-labelledby="ret-title">
    <form class="dlg__panel dlg__box" id="ret-form" style="display:grid;gap:14px">
      <div class="dlg__head"><h2 class="dlg__title" id="ret-title">Return pieces</h2><button type="button" class="link-btn" data-x>Close</button></div>
      <fieldset class="f-group"><legend>Which pieces?</legend>${o.items.map((i) => `<label style="display:flex;gap:10px;align-items:center;min-height:32px"><input type="checkbox" name="items" value="${esc(i.key)}" checked> ${esc(i.name)}, ${esc(i.options.size)}</label>`).join('')}</fieldset>
      <div class="field"><label for="ret-reason">Reason</label><select id="ret-reason" name="reason" class="select" required><option value="">Choose a reason</option><option>Too big</option><option>Too small</option><option>Not as pictured</option><option>Fabric not for me</option><option>Arrived damaged</option><option>Changed my mind</option></select><span class="err" id="ret-err"></span></div>
      <p class="hint">A courier collects from your address within 2 working days. Refund in 3 to 7 working days after we check the pieces.</p>
      <button type="submit" class="btn btn--full"><span>Request the return</span></button>
    </form>
  </dialog>
  <dialog class="dlg" id="can-dlg" aria-labelledby="can-title">
    <form class="dlg__panel dlg__box" id="can-form" style="display:grid;gap:14px">
      <div class="dlg__head"><h2 class="dlg__title" id="can-title">Cancel order?</h2><button type="button" class="link-btn" data-x>Keep it</button></div>
      <div class="field"><label for="can-reason">Reason</label><select id="can-reason" name="reason" class="select"><option>Ordered the wrong size</option><option>Found it cheaper</option><option>Delivery is too slow</option><option>Other</option></select></div>
      <p class="hint">${pay.status === 'paid' ? 'Your payment goes back to the original method in 3 to 7 working days.' : 'Nothing has been charged.'}</p>
      <button type="submit" class="btn btn--full"><span>Cancel the order</span></button>
    </form>
  </dialog>`;
  wire(o);
}

function rateHTML(o) {
  if (o.review) return `<p><strong>Your rating:</strong> <span aria-label="${o.review.stars} out of 5">${'■'.repeat(o.review.stars)}${'□'.repeat(5 - o.review.stars)}</span>${o.review.comment ? `, “${esc(o.review.comment)}”` : ''}</p>`;
  return `<form id="rate" style="display:grid;gap:10px;border:1px solid var(--ink);padding:16px;max-width:560px">
    <fieldset class="f-group"><legend>Rate this order</legend><div class="stars">
      ${[1, 2, 3, 4, 5].map((n) => `<label><input type="radio" name="stars" value="${n}"${n === 5 ? ' checked' : ''}><span aria-hidden="true">■</span><span class="sr-only">${n} out of 5</span></label>`).join('')}
    </div></fieldset>
    <div class="field"><label for="rate-c">What fit, what did not <span class="muted">(optional)</span></label><textarea id="rate-c" name="comment" rows="2" class="input"></textarea></div>
    <button type="submit" class="btn btn--ghost" style="justify-self:start"><span>Send rating</span></button>
  </form>`;
}

function wire(o) {
  $('[data-testid=advance-status]')?.addEventListener('click', () => { store.advance(o.id); $('[data-testid=advance-status]')?.focus(); });
  $$('[data-testid=reorder-btn]').forEach((b) => b.addEventListener('click', () => { store.reorder(o.id); location.href = 'cart.html'; }));
  $('[data-print]').addEventListener('click', () => print());
  $$('[data-copy]').forEach((b) => b.addEventListener('click', async () => { try { await navigator.clipboard.writeText(b.dataset.copy); } catch {} toast('Tracking number copied.'); }));

  const ret = $('#ret-dlg'), can = $('#can-dlg');
  [ret, can].forEach((d) => { d.addEventListener('cancel', (e) => { e.preventDefault(); closeDialog(d); }); $('[data-x]', d).addEventListener('click', () => closeDialog(d)); });
  $('[data-testid=return-btn]')?.addEventListener('click', () => openDialog(ret, 'fade'));
  $('[data-cancel]')?.addEventListener('click', () => openDialog(can, 'fade'));
  $('#ret-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.currentTarget; const items = $$('input[name=items]:checked', f).map((i) => i.value);
    if (!f.reason.value) { $('#ret-err').textContent = 'Choose a reason so we can route the return.'; f.reason.focus(); return; }
    if (!items.length) { $('#ret-err').textContent = 'Tick at least one piece.'; return; }
    ret.close(); store.requestReturn(o.id, { reason: f.reason.value, items }); toast('Return requested. Courier pickup within 2 working days.');
  });
  $('#can-form').addEventListener('submit', (e) => { e.preventDefault(); can.close(); store.cancel(o.id, e.currentTarget.reason.value); toast('Order cancelled.'); });

  const rate = $('#rate');
  if (rate) {
    const paint = () => { const v = +rate.stars.value; $$('.stars label', rate).forEach((l, i) => l.querySelector('span').classList.toggle('on', i < v)); };
    rate.addEventListener('change', paint); paint();
    rate.addEventListener('submit', (e) => { e.preventDefault(); store.rate(o.id, +rate.stars.value, rate.comment.value.trim()); toast('Thank you. Ratings go straight to the studio.'); });
  }
}

store.on(render);
render();
