import { boot, money, esc, $, $$, reduced, gsap } from './ui.js';
import { store, SHIPPING, PROMOS } from './store.js';

boot('cart');

const COUNTRIES = ['Indonesia', 'Singapore', 'Malaysia', 'Australia', 'Japan', 'Netherlands', 'United Kingdom', 'United States', 'Other'];
const root = $('#co');
const d = store.draft();
let promoCode = d.promo || '';

const feeText = (m) => {
  if (m.kind === 'paylater') return m.interest ? `${m.tenors.join(', ')} months, ${(m.interest * 100).toFixed(1)}% a month` : `${m.tenors[0]} interest-free payments`;
  if (m.kind === 'cod') return `Orders up to ${money(m.maxTotal)}`;
  if (!m.fee) return 'No fee';
  return m.feeType === 'pct' ? `Fee ${(m.fee * 100).toFixed(1).replace('.0', '')}%` : `Fee <span data-price="${m.fee}">${money(m.fee)}</span>`;
};
const methodTile = (m) => `
  <label class="opt" data-testid="pay-method-${m.id}">
    <input type="radio" name="payment" value="${m.id}" required${d.payment === m.id ? ' checked' : ''}>
    <span class="opt__t"><strong>${esc(m.label)}</strong><span class="hint opt__fee">${feeText(m)}</span></span>
  </label>`;

if (!store.cart.count()) {
  root.innerHTML = `<div class="sec" style="padding-top:40px"><div class="empty" style="padding:0"><p class="empty__big">Your bag is empty, so there is nothing to pay for.</p><a class="btn" href="shop.html"><span>Go to the shop</span></a></div></div>`;
} else {
  render();
}

function render() {
  const f = (name, label, { type = 'text', auto, span = '', hint = '', req = true, extra = '' } = {}) => `
    <div class="field ${span}">
      <label for="f-${name}">${label}${req ? '' : ' <span class="muted">(optional)</span>'}</label>
      <input id="f-${name}" name="${name}" type="${type}" ${auto ? `autocomplete="${auto}"` : ''} ${req ? 'required' : ''} value="${esc(d[name] || '')}" aria-describedby="e-${name}${hint ? ` h-${name}` : ''}" ${extra}>
      ${hint ? `<span class="hint" id="h-${name}">${hint}</span>` : ''}
      <span class="err" id="e-${name}"></span>
    </div>`;

  root.innerHTML = `<div class="co">
  <form class="co__form" id="co-form" novalidate aria-label="Checkout">
    <div class="form-err" id="form-err" role="alert"></div>
    <fieldset class="step"><legend><span class="mono">01</span>Contact</legend>
      <div class="fields">
        ${f('name', 'Full name', { auto: 'name', span: 'field--full' })}
        ${f('email', 'Email', { type: 'email', auto: 'email', hint: 'Receipt and tracking go here.' })}
        ${f('phone', 'Phone', { type: 'tel', auto: 'tel', hint: 'The courier calls or WhatsApps this number.', extra: 'inputmode="tel"' })}
      </div>
    </fieldset>
    <fieldset class="step"><legend><span class="mono">02</span>Delivery address</legend>
      <div class="fields">
        ${f('address', 'Street, building, unit', { auto: 'street-address', span: 'field--full' })}
        ${f('city', 'City', { auto: 'address-level2', span: 'field--2' })}
        ${f('postal', 'Postal code', { auto: 'postal-code', span: 'field--2', extra: 'inputmode="numeric"' })}
        <div class="field field--2"><label for="f-country">Country</label>
          <select id="f-country" name="country" autocomplete="country-name" required aria-describedby="e-country">
            ${COUNTRIES.map((c) => `<option${(d.country || 'Indonesia') === c ? ' selected' : ''}>${c}</option>`).join('')}
          </select><span class="err" id="e-country"></span></div>
      </div>
    </fieldset>
    <fieldset class="step"><legend><span class="mono">03</span>Shipping</legend>
      <div class="opts" id="ship-opts">
        ${SHIPPING.map((s) => `<label class="opt" data-testid="shipping-option">
          <input type="radio" name="shipping" value="${s.id}" required${(d.shipping || 'jne') === s.id ? ' checked' : ''}>
          <span class="opt__t"><strong>${s.label}</strong><span class="hint">${s.eta}${s.intl ? ', duties paid by the receiver' : ''}</span></span>
          <span class="opt__p" data-price="${s.price}">${money(s.price)}</span></label>`).join('')}
      </div>
      <span class="err" id="e-shipping"></span>
    </fieldset>
    <fieldset class="step"><legend><span class="mono">04</span>Payment</legend>
      <div class="paygroups">
        <div class="paygroup" role="group" aria-labelledby="pg-local"><h3 id="pg-local">Local (Indonesia)</h3><div class="paygrid">${store.paymentMethods({ group: 'local' }).map(methodTile).join('')}</div></div>
        <div class="paygroup" role="group" aria-labelledby="pg-global"><h3 id="pg-global">Global</h3><div class="paygrid">${store.paymentMethods({ group: 'global' }).map(methodTile).join('')}</div></div>
      </div>
      <span class="err" id="e-payment"></span>
    </fieldset>
    <div class="field field--full"><label for="f-notes">Note for the courier <span class="muted">(optional)</span></label><textarea id="f-notes" name="notes" rows="2">${esc(d.notes || '')}</textarea></div>
    <button type="submit" class="btn btn--full" style="justify-content:space-between" data-testid="place-order"><span>Place order</span><span id="po-total"></span></button>
    <p class="hint">By placing the order you accept the demo terms. Nothing is charged; this is a concept store.</p>
  </form>
  <aside class="summary" aria-labelledby="sum-title">
    <h2 id="sum-title">Your order</h2>
    <ul class="sum-items">${store.cart.items().map((i) => `<li class="sum-item"><img src="${i.product.image}" alt="" width="48" height="60"><span>${esc(i.product.name)} <span class="mono muted">${esc(i.options.size)}, ${esc(i.options.color)}, x${i.qty}</span></span><span data-price="${i.lineTotal}">${money(i.lineTotal)}</span></li>`).join('')}</ul>
    <form class="promo" id="promo-form" aria-label="Promo code">
      <label class="sr-only" for="promo">Promo code</label>
      <input class="input" id="promo" name="promo" placeholder="Promo code" autocomplete="off" value="${esc(promoCode)}" aria-describedby="promo-msg">
      <button class="btn btn--ghost" type="submit"><span>Apply</span></button>
    </form>
    <p class="promo-msg" id="promo-msg" aria-live="polite"></p>
    <div id="totals" style="display:grid;gap:10px"></div>
  </aside></div>`;

  wire();
}

function wire() {
  const form = $('#co-form');
  const val = (n) => form.elements[n]?.value?.trim?.() ?? '';
  const intl = () => val('country') !== 'Indonesia';

  const totals = () => store.totals({ shippingId: val('shipping'), promoCode, paymentId: val('payment') });
  const paintTotals = () => {
    const t = totals();
    const m = store.paymentMethods().find((x) => x.id === val('payment'));
    $('#totals').innerHTML = `
      <p class="row"><span>Subtotal</span><span>${money(t.subtotal)}</span></p>
      ${t.discount ? `<p class="row disc"><span>${esc(t.promo.code)}</span><span>-${money(t.discount)}</span></p>` : ''}
      <p class="row"><span>Shipping${t.shippingOption ? `, ${esc(t.shippingOption.carrier)}` : ''}</span><span>${t.shippingOption ? money(t.shipping) : 'Choose a method'}</span></p>
      <p class="row"><span>PPN 11%</span><span>${money(t.tax)}</span></p>
      ${t.fee ? `<p class="row"><span>${esc(m.label)} fee</span><span>${money(t.fee)}</span></p>` : ''}
      <p class="row total"><span>Total</span><span>${money(t.total)}</span></p>
      ${store.currency() === 'USD' ? `<p class="hint">Charged in rupiah: ${store.format(t.total, 'IDR')}. USD shown at Rp16.000 to US$1.</p>` : ''}`;
    $('#po-total').textContent = money(t.total);
  };

  const syncCountry = () => {
    const abroad = intl();
    $$('input[name=shipping]', form).forEach((r) => { r.disabled = abroad ? r.value !== 'dhl' : false; });
    if (abroad) form.querySelector('input[value=dhl]').checked = true;
    else if (val('shipping') === 'dhl' && !store.draft().shippingChosen) form.querySelector('input[value=jne]').checked = true;
    const cod = form.querySelector('input[value=cod]'); if (cod) { cod.disabled = abroad; if (abroad && cod.checked) cod.checked = false; }
  };

  const showPromo = () => {
    const msg = $('#promo-msg');
    if (!promoCode) { msg.textContent = ''; msg.removeAttribute('data-ok'); return; }
    const r = store.promo(promoCode, store.cart.subtotal());
    msg.dataset.ok = String(r.ok);
    msg.textContent = r.ok ? `${r.code} applied: ${PROMOS[r.code].label}.` : r.error;
  };

  form.addEventListener('input', (e) => {
    const n = e.target.name; if (!n) return;
    store.saveDraft({ [n]: e.target.value, ...(n === 'shipping' ? { shippingChosen: true } : {}) });
    if (e.target.getAttribute('aria-invalid') === 'true') check(e.target);
    if (n === 'country') syncCountry();
    paintTotals();
  });
  form.addEventListener('change', (e) => { if (e.target.type === 'radio') { store.saveDraft({ [e.target.name]: e.target.value }); clearErr(e.target.name); paintTotals(); } });
  form.addEventListener('focusout', (e) => { if (e.target.matches('input[required]:not([type=radio])') && e.target.value) check(e.target); });

  $('#promo-form').addEventListener('submit', (e) => {
    e.preventDefault();
    promoCode = $('#promo').value.trim().toUpperCase(); $('#promo').value = promoCode;
    const r = store.promo(promoCode, store.cart.subtotal());
    store.saveDraft({ promo: r.ok ? promoCode : '' });
    showPromo(); paintTotals();
    if (!r.ok) promoCode = '';
  });

  const MSG = {
    name: 'Enter your full name as it should read on the parcel.',
    email: 'Enter an email address like nama@contoh.com.',
    phone: 'Enter a phone number with at least 8 digits.',
    address: 'Enter the street and building so the courier can find you.',
    city: 'Enter your city.',
    postal: 'Indonesian postal codes have 5 digits.',
    country: 'Choose a country.',
  };
  function check(el) {
    const n = el.name; let ok = el.checkValidity() && !!el.value.trim();
    if (n === 'phone') ok = ok && el.value.replace(/\D/g, '').length >= 8;
    if (n === 'postal' && !intl()) ok = ok && /^\d{5}$/.test(el.value.trim());
    el.setAttribute('aria-invalid', String(!ok));
    $(`#e-${n}`).textContent = ok ? '' : MSG[n] || 'Check this field.';
    return ok;
  }
  const clearErr = (n) => { const e = $(`#e-${n}`); if (e) e.textContent = ''; };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const bad = [];
    ['name', 'email', 'phone', 'address', 'city', 'postal', 'country'].forEach((n) => { if (!check(form.elements[n])) bad.push(form.elements[n]); });
    if (!val('shipping')) { $('#e-shipping').textContent = 'Choose how we ship it.'; bad.push(form.querySelector('input[name=shipping]')); }
    if (!val('payment')) { $('#e-payment').textContent = 'Choose how you want to pay.'; bad.push(form.querySelector('input[name=payment]')); }
    if (bad.length) {
      $('#form-err').textContent = `${bad.length} ${bad.length === 1 ? 'thing needs' : 'things need'} fixing before we can place the order.`;
      bad[0].focus();
      return;
    }
    $('#form-err').textContent = '';
    const customer = Object.fromEntries(['name', 'email', 'phone', 'address', 'city', 'postal', 'country'].map((n) => [n, val(n)]));
    try {
      const o = store.placeOrder({ customer, shippingId: val('shipping'), paymentId: val('payment'), promoCode, notes: val('notes') });
      store.saveDraft({ promo: '', payment: '' });
      const go = () => { location.href = o.paymentKind === 'cod' ? `order.html?id=${o.id}` : `payment.html?order=${o.id}`; };
      if (reduced()) return go();
      const c = document.createElement('div'); c.className = 'curtain'; c.setAttribute('aria-hidden', 'true'); document.body.appendChild(c);
      try { sessionStorage.setItem('blk:enter', '1'); } catch {}
      gsap.fromTo(c, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 0.4, ease: 'expo.inOut', onComplete: go });
    } catch (err) {
      $('#form-err').textContent = err.message;
      $('#form-err').focus?.();
    }
  });

  syncCountry(); showPromo(); paintTotals();
  store.on(paintTotals);
}
