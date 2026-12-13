import { boot, $, $$, esc, optText } from '../ui.js';
import { store, fmt, imgFor } from '../store.js';

const root = $('#co-root');
const COUNTRIES = ['Indonesia', 'Singapore', 'Malaysia', 'Australia', 'Japan', 'Netherlands', 'United Kingdom', 'United States'];
const LOGO = { qris: 'QRIS', gopay: 'GoPay', ovo: 'OVO', dana: 'DANA', shopeepay: 'Shopee', va_bca: 'BCA', va_mandiri: 'Mandiri', va_bni: 'BNI', va_bri: 'BRI', retail_alfamart: 'Alfa', retail_indomaret: 'Indo', kredivo: 'Kredivo', akulaku: 'Akulaku', cod: 'COD', card: 'Card', paypal: 'PayPal', apple_pay: 'Pay', google_pay: 'G Pay', alipay: 'Alipay+', klarna: 'Klarna', wire: 'SWIFT' };

const feeText = (m) => {
  if (m.kind === 'paylater') return m.interest ? `From ${(m.interest * 100).toFixed(1)}% a month` : '4 interest-free parts';
  if (!m.fee) return 'No fee';
  return m.feeType === 'pct' ? `+${(m.fee * 100).toFixed(1).replace('.0', '')}% fee` : `+${fmt(m.fee)} fee`;
};

const draft = store.draft();
const state = { shippingId: draft.shippingId || 'jne', paymentId: draft.paymentId || '', promo: draft.promo || '' };

function payOptions(group, title) {
  const list = store.paymentMethods({ group });
  return `<h3>${title}</h3><div class="paygrid">${list.map((m) => `
    <label class="opt" data-testid="pay-method-${m.id}">
      <input type="radio" name="payment" value="${m.id}"${state.paymentId === m.id ? ' checked' : ''} required>
      <span class="opt__t">${esc(m.label)}<span class="opt__s">${esc(feeText(m))}</span></span>
      <span class="opt__logo" aria-hidden="true">${LOGO[m.id] || ''}</span>
    </label>`).join('')}</div>`;
}

function field(name, label, attrs = '', type = 'text') {
  return `<div class="field"><label for="f-${name}">${label}</label><input class="input" id="f-${name}" name="${name}" type="${type}" ${attrs} value="${esc(draft.customer?.[name] || '')}" aria-describedby="e-${name}"><p class="err" id="e-${name}"></p></div>`;
}

function shell() {
  if (!store.cart.items().some((i) => !i.product.sample)) {
    root.innerHTML = `<div class="empty glass"><h2 class="h-l">Your bag is empty.</h2><p>Add something first, then come back here to choose delivery and payment.</p><a class="btn" href="shop.html"><span>Shop the range</span><span class="arrow" aria-hidden="true">→</span></a></div>`;
    return false;
  }
  const c = draft.customer || {};
  root.innerHTML = `<form class="co" id="co-form" novalidate>
    <div>
      <section class="co__block glass" aria-labelledby="s1"><h2 id="s1"><span>1</span>Contact and address</h2>
        <div class="stack">
          ${field('name', 'Full name', 'required autocomplete="name"')}
          <div class="row2">${field('email', 'Email', 'required autocomplete="email" inputmode="email"', 'email')}${field('phone', 'Phone (WhatsApp)', 'required autocomplete="tel" inputmode="tel" pattern="[0-9+ ]{8,16}"', 'tel')}</div>
          ${field('address', 'Street address', 'required autocomplete="street-address"')}
          <div class="row2">${field('city', 'City', 'required autocomplete="address-level2"')}${field('postal', 'Postal code', 'required autocomplete="postal-code" inputmode="numeric" pattern="[0-9A-Za-z ]{4,10}"')}</div>
          <div class="field"><label for="f-country">Country</label><select class="select input" id="f-country" name="country" required autocomplete="country-name">${COUNTRIES.map((n) => `<option${(c.country || 'Indonesia') === n ? ' selected' : ''}>${n}</option>`).join('')}</select></div>
        </div>
      </section>
      <section class="co__block glass" aria-labelledby="s2"><h2 id="s2"><span>2</span>Delivery</h2>
        <fieldset class="stack" id="ship-set"><legend class="sr-only">Shipping method</legend></fieldset>
      </section>
      <section class="co__block glass" aria-labelledby="s3"><h2 id="s3"><span>3</span>Payment</h2>
        <fieldset id="pay-set"><legend class="sr-only">Payment method</legend>
          ${payOptions('local', 'Local (Indonesia)')}
          ${payOptions('global', 'Global')}
        </fieldset>
        <p class="err" id="e-payment"></p>
        <div class="field about"><label for="f-notes">Note for the packer (optional)</label><input class="input" id="f-notes" name="notes" type="text" maxlength="140" value="${esc(draft.notes || '')}"></div>
      </section>
    </div>
    <aside class="summary glass" aria-labelledby="sum-title">
      <h2 id="sum-title">Order summary</h2>
      <ul class="summary__items" id="sum-items"></ul>
      <div class="field"><label for="f-promo">Promo code</label>
        <div class="promo"><input class="input" id="f-promo" name="promoCode" type="text" autocomplete="off" placeholder="GLOW15" value="${esc(state.promo)}" aria-describedby="promo-msg"><button type="button" class="btn btn--glass btn--small" id="apply">Apply</button></div>
        <p class="promo-msg" id="promo-msg" aria-live="polite"></p></div>
      <dl class="totals" id="totals" aria-live="polite"></dl>
      <p class="form-err" id="form-err" role="alert"></p>
      <button type="submit" class="btn btn--wide" data-testid="place-order"><span>Place order</span><span class="arrow" aria-hidden="true">→</span></button>
      <p class="small muted about">Demo store: no real payment is taken.</p>
    </aside>
  </form>`;
  return true;
}

function renderShipping() {
  const intl = $('#f-country').value !== 'Indonesia';
  if (intl) state.shippingId = 'dhl';
  else if (state.shippingId === 'dhl') state.shippingId = 'jne';
  $('#ship-set').innerHTML = `<legend class="sr-only">Shipping method</legend>` + store.shipping.map((s) => {
    const off = intl ? !s.intl : !!s.intl;
    return `<label class="opt" data-testid="shipping-option"><input type="radio" name="shipping" value="${s.id}"${state.shippingId === s.id ? ' checked' : ''}${off ? ' disabled' : ''} required>
      <span class="opt__t">${esc(s.label)}<span class="opt__s">${esc(s.eta)}. ${esc(s.note)}</span></span><span class="opt__p">${fmt(s.price)}</span></label>`;
  }).join('');
  // COD and local-only wallets need an Indonesian address
  $$('#pay-set input').forEach((i) => {
    const m = store.paymentMethods().find((x) => x.id === i.value);
    i.disabled = intl && m.id === 'cod';
    if (i.disabled && i.checked) { i.checked = false; state.paymentId = ''; }
  });
}

function renderSummary() {
  const items = store.cart.items();
  $('#sum-items').innerHTML = items.map((i) => `<li><img src="${imgFor(i.product, i.options)}" alt="" width="44" height="55"><span>${esc(i.product.name)}<br><span class="muted">${esc(optText(i))}, qty ${i.qty}</span></span><span>${i.lineTotal ? fmt(i.lineTotal) : 'Free'}</span></li>`).join('');
  const t = store.totals({ shippingId: state.shippingId, promoCode: state.promo, paymentId: state.paymentId });
  const msg = $('#promo-msg');
  if (state.promo) { msg.textContent = t.promo.ok ? `${t.promo.code} applied: ${store.config.promos[t.promo.code].label}.` : t.promo.error || ''; msg.className = `promo-msg ${t.promo.ok ? 'ok' : 'bad'}`; }
  else { msg.textContent = ''; }
  $('#totals').innerHTML = `
    <div><dt>Subtotal</dt><dd>${fmt(t.subtotal)}</dd></div>
    ${t.discount ? `<div><dt>Discount</dt><dd>−${fmt(t.discount)}</dd></div>` : ''}
    <div><dt>Shipping${t.shippingOption ? `, ${esc(t.shippingOption.carrier)}` : ''}</dt><dd>${fmt(t.shipping)}</dd></div>
    <div><dt>PPN 11%</dt><dd>${fmt(t.tax)}</dd></div>
    ${t.fee ? `<div><dt>Payment fee</dt><dd>${fmt(t.fee)}</dd></div>` : ''}
    <div class="grand"><dt>Total</dt><dd>${fmt(t.total)}</dd></div>`;
}

function saveDraft() {
  const f = $('#co-form'); if (!f) return;
  const customer = Object.fromEntries(['name', 'email', 'phone', 'address', 'city', 'postal', 'country'].map((k) => [k, f.elements[k].value.trim()]));
  store.saveDraft({ customer, shippingId: state.shippingId, paymentId: state.paymentId, promo: state.promo, notes: f.elements.notes.value });
  return customer;
}

const MSG = { valueMissing: 'Please fill this in.', typeMismatch: 'That email does not look right.', patternMismatch: 'Check the format.' };
function validate(f) {
  let first = null;
  ['name', 'email', 'phone', 'address', 'city', 'postal'].forEach((k) => {
    const el = f.elements[k];
    const bad = !el.checkValidity();
    const key = bad ? Object.keys(MSG).find((m) => el.validity[m]) : null;
    el.setAttribute('aria-invalid', String(bad));
    $(`#e-${k}`).textContent = bad ? MSG[key] || 'Check this field.' : '';
    if (bad && !first) first = el;
  });
  $('#e-payment').textContent = state.paymentId ? '' : 'Choose how you want to pay.';
  if (!state.paymentId && !first) first = $('#pay-set input:not(:disabled)');
  return first;
}

if (shell()) {
  const f = $('#co-form');
  renderShipping(); renderSummary();
  f.addEventListener('change', (e) => {
    if (e.target.name === 'shipping') state.shippingId = e.target.value;
    if (e.target.name === 'payment') { state.paymentId = e.target.value; $('#e-payment').textContent = ''; }
    if (e.target.name === 'country') renderShipping();
    if (e.target.getAttribute('aria-invalid') === 'true' && e.target.checkValidity()) { e.target.setAttribute('aria-invalid', 'false'); $(`#e-${e.target.name}`).textContent = ''; }
    renderSummary(); saveDraft();
  });
  f.addEventListener('input', () => saveDraft());
  const apply = () => { state.promo = $('#f-promo').value.trim().toUpperCase(); $('#f-promo').value = state.promo; renderSummary(); saveDraft(); };
  $('#apply').addEventListener('click', apply);
  $('#f-promo').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); apply(); } });
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    $('#form-err').textContent = '';
    const bad = validate(f);
    if (bad) { bad.focus(); $('#form-err').textContent = 'A few details need another look.'; return; }
    const customer = saveDraft();
    const promo = store.totals({ promoCode: state.promo }).promo.ok ? state.promo : undefined;
    try {
      const o = store.placeOrder({ customer, shippingId: state.shippingId, paymentId: state.paymentId, promoCode: promo, notes: f.elements.notes.value });
      location.href = o.paymentKind === 'cod' ? `order.html?id=${o.id}` : `payment.html?order=${o.id}`;
    } catch (err) {
      $('#form-err').textContent = err.message;
    }
  });
  store.on(() => { if ($('#sum-items')) renderSummary(); });
}

boot({ current: '', fog: 0.9 });
