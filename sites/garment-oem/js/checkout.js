import { mountChrome, esc, fmt, num, $, $$, thumb, emptyState } from './ui.js';
import { store } from './store.js';

mountChrome('cart');

const form = $('#form');
const draft = store.draft();
let promoCode = draft.promoCode || '';

function feeText(m) {
  if (m.kind === 'paylater') return `${m.tenors.join(', ')} ${m.id === 'klarna' ? 'payments' : 'month tenor'}`;
  if (!m.fee) return 'No fee';
  return m.feeType === 'pct' ? `Fee ${(m.fee * 100).toFixed(1).replace(/\.0$/, '')}%` : `Fee ${fmt(m.fee)}`;
}

function init() {
  // shipping
  $('#ship').innerHTML = store.shipping.map((s, i) => `
    <label class="radio" data-testid="shipping-option"><input type="radio" name="shipping" value="${s.id}" ${(draft.shippingId ? draft.shippingId === s.id : i === 0) ? 'checked' : ''}>
      <span><span>${esc(s.label)}</span><small>${esc(s.eta)}</small></span><b>${s.price ? fmt(s.price) : 'Free'}</b></label>`).join('');
  // payments
  const group = (g, title) => `<div class="paygroup"><h3>${title}</h3><div class="pays" role="radiogroup" aria-label="${title}">${store.paymentMethods({ group: g }).map((m) => `
    <label class="pay" data-testid="pay-method-${m.id}"><input type="radio" name="payment" value="${m.id}" ${draft.paymentId === m.id ? 'checked' : ''}>
      <span>${esc(m.label)}<small>${esc(feeText(m))}</small></span></label>`).join('')}</div></div>`;
  $('#pays').innerHTML = group('local', 'Local (Indonesia)') + group('global', 'Global');

  // restore draft
  for (const [k, v] of Object.entries(draft.customer || {})) { const el = form.elements[k]; if (el && v && el.type !== 'radio') el.value = v; }

  form.addEventListener('input', () => { saveDraft(); });
  form.addEventListener('change', (e) => { if (e.target.name === 'shipping' || e.target.name === 'payment') { clearErr(e.target.name === 'shipping' ? 'ship' : 'pay'); summary(); } saveDraft(); });
  form.addEventListener('submit', (e) => { e.preventDefault(); place(); });
  $('#aside').addEventListener('click', (e) => {
    if (e.target.closest('#promo-apply')) { promoCode = $('#promo').value.trim(); saveDraft(); summary(); $('#promo').focus(); }
    if (e.target.closest('[data-testid="place-order"]')) { e.preventDefault(); place(); }
  });
  $('#aside').addEventListener('keydown', (e) => { if (e.target.id === 'promo' && e.key === 'Enter') { e.preventDefault(); promoCode = e.target.value.trim(); saveDraft(); summary(); $('#promo').focus(); } });
  store.on(summary);
  summary();
}

const val = (n) => form.elements[n]?.value?.trim() || '';
const checked = (n) => form.querySelector(`input[name="${n}"]:checked`)?.value || '';
function customer() { return { name: val('name'), company: val('company'), email: val('email'), phone: val('phone'), npwp: val('npwp'), address: val('address'), city: val('city'), postal: val('postal'), country: val('country') }; }
function saveDraft() { store.saveDraft({ customer: customer(), shippingId: checked('shipping'), paymentId: checked('payment'), promoCode }); }

function summary() {
  const items = store.cart.items();
  const t = store.totals({ shippingId: checked('shipping'), promoCode, paymentId: checked('payment') });
  const pr = t.promo;
  $('#aside').innerHTML = `
    <h2 id="sum-title">Pro forma</h2>
    <ul class="co__items">${items.map((i) => `<li><div class="cline__thumb">${thumb(i.product, i.options)}</div><div><b>${esc(i.product.name)}</b><span class="mono small muted">${num(i.qty)} pcs × ${fmt(i.unitPrice)}</span></div><span class="mono small">${fmt(i.lineTotal)}</span></li>`).join('')}</ul>
    <div class="field"><label for="promo">Trade code</label><div class="promo"><input class="input" id="promo" value="${esc(promoCode)}" autocomplete="off" aria-describedby="promo-msg"><button type="button" class="btn btn--ghost" id="promo-apply" data-fill><span class="btn__fill" aria-hidden="true"></span><span>Apply</span></button></div>
      <p class="msg ${pr.ok ? 'msg--ok' : 'msg--bad'}" id="promo-msg" aria-live="polite">${pr.ok ? `${pr.code} applied.` : pr.error ? esc(pr.error) : '<span class="muted">Demo codes: FIRSTRUN, 5% over Rp5.000.000; FREIGHT, free freight over Rp15.000.000.</span>'}</p></div>
    <dl class="sums">
      <div><dt>Subtotal</dt><dd>${fmt(t.subtotal)}</dd></div>
      ${t.discount ? `<div><dt>Trade discount</dt><dd>−${fmt(t.discount)}</dd></div>` : ''}
      <div><dt>Freight${t.shippingOption ? `, ${esc(t.shippingOption.label)}` : ''}</dt><dd>${t.shippingOption ? (t.shipping ? fmt(t.shipping) : 'Free') : 'Choose'}</dd></div>
      <div><dt>PPN 11%</dt><dd>${fmt(t.tax)}</dd></div>
      ${t.fee ? `<div><dt>Payment fee</dt><dd>${fmt(t.fee)}</dd></div>` : ''}
      <div class="is-total"><dt>Order total</dt><dd>${fmt(t.total)}</dd></div>
      <div class="is-due"><dt>Deposit due now, 30%</dt><dd>${fmt(t.dueNow)}</dd></div>
      <div class="is-bal"><dt>Balance before shipment</dt><dd>${fmt(t.total - t.dueNow)}</dd></div>
    </dl>
    <button type="submit" form="form" class="btn btn--ink btn--block" data-testid="place-order" data-fill><span class="btn__fill" aria-hidden="true"></span><span>Place order and pay deposit</span></button>
    <p class="note">You are not charged until you confirm on the next screen.</p>`;
}

const RULES = {
  name: (v) => v.length > 1 || 'Enter a contact name.',
  company: (v) => v.length > 1 || 'Enter the company name for the invoice.',
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || 'Enter a valid work email.',
  phone: (v) => v.replace(/\D/g, '').length >= 8 || 'Enter a phone number with at least 8 digits.',
  address: (v) => v.length > 3 || 'Enter the delivery address.',
  city: (v) => v.length > 1 || 'Enter the city.',
  postal: (v) => /^[A-Za-z0-9 -]{3,10}$/.test(v) || 'Enter a postal code.',
  country: (v) => !!v || 'Choose a country.',
};
function clearErr(k) { const e = $(`#e-${k}`); if (e) e.textContent = ''; const f = form.elements[k]; if (f?.setAttribute) f.removeAttribute?.('aria-invalid'); }

function place() {
  let first = null;
  for (const [k, rule] of Object.entries(RULES)) {
    const el = form.elements[k]; const ok = rule(val(k));
    $(`#e-${k}`).textContent = ok === true ? '' : ok;
    el.setAttribute('aria-invalid', ok === true ? 'false' : 'true');
    if (ok !== true) { el.setAttribute('aria-describedby', `e-${k}`); first ??= el; }
  }
  if (!checked('shipping')) { $('#e-ship').textContent = 'Choose how the cartons travel.'; first ??= form.querySelector('input[name="shipping"]'); }
  if (!checked('payment')) { $('#e-pay').textContent = 'Choose how to pay the deposit.'; first ??= form.querySelector('input[name="payment"]'); }
  if (!form.elements.terms.checked) { $('#e-terms').textContent = 'Accept the deposit terms to continue.'; first ??= form.elements.terms; } else $('#e-terms').textContent = '';
  if (first) { $('#formerr').textContent = 'Some details need attention before we can place the order.'; first.focus(); return; }
  $('#formerr').textContent = '';
  try {
    saveDraft();
    const o = store.placeOrder({ customer: customer(), shippingId: checked('shipping'), paymentId: checked('payment'), promoCode, notes: val('notes') });
    location.href = o.paymentKind === 'cod' ? `order.html?id=${o.id}` : `payment.html?order=${o.id}`;
  } catch (err) {
    $('#formerr').textContent = err.message; $('#formerr').focus();
  }
}

if (!store.cart.count()) {
  $('#co').innerHTML = emptyState('Nothing to check out yet.', 'Your order sheet is empty. Add blanks or a pre-production sample first.');
} else {
  init();
}

// live re-validation: once a field is flagged, clear the message as soon as it is fixed
form.addEventListener('input', (e) => {
  const k = e.target.name; if (!RULES[k] || e.target.getAttribute('aria-invalid') !== 'true') return;
  if (RULES[k](val(k)) === true) { e.target.setAttribute('aria-invalid', 'false'); $(`#e-${k}`).textContent = ''; }
});
form.addEventListener('change', (e) => {
  const k = e.target.name;
  if (k === 'terms' && e.target.checked) $('#e-terms').textContent = '';
  if (k === 'country' && RULES.country(val('country')) === true) { e.target.setAttribute('aria-invalid', 'false'); $('#e-country').textContent = ''; }
});
form.addEventListener('input', () => { if (!form.querySelector('[aria-invalid="true"]')) $('#formerr').textContent = ''; });
