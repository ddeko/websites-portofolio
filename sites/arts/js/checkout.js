import { initPage, art, money, $, $$, esc, store } from './ui.js';
import { artistOf, workById } from './data.js';

initPage('cart');

const MARKS = { qris: 'QRIS', gopay: 'GoPay', ovo: 'OVO', dana: 'DANA', shopeepay: 'SPay', va_bca: 'BCA', va_mandiri: 'MDR', va_bni: 'BNI', va_bri: 'BRI', retail_alfamart: 'ALFA', retail_indomaret: 'INDO', kredivo: 'KRDV', akulaku: 'AKLK', card: 'CARD', paypal: 'PP', apple_pay: 'Pay', google_pay: 'GPay', alipay: 'Ali+', klarna: 'KLRN', wire: 'SWIFT' };
const box = $('#checkout');

const fee = (m) => {
  if (m.kind === 'paylater') return m.interest ? `${(m.interest * 100).toFixed(1)}% a month, ${m.tenors.join(', ')} months` : `${m.tenors[0]} interest-free payments`;
  if (m.kind === 'wire') return 'No fee from us. Bank charges are yours';
  if (!m.fee) return 'No fee';
  return m.feeType === 'pct' ? `Fee ${+(m.fee * 100).toFixed(1)}%` : `Fee ${store.format(m.fee)}`;
};

function render() {
  const items = store.cart.items();
  if (!items.length) {
    box.innerHTML = `<div class="empty"><p class="serif" style="font-size:var(--t-l)">There is nothing to check out.</p><p><a class="btn" href="shop.html"><span>Browse the catalogue</span></a></p></div>`;
    return;
  }
  const d = store.draft();
  const form = $('#co');
  for (const k of ['name', 'email', 'phone', 'address', 'city', 'postal', 'notes']) if (d[k] && form[k] && !form[k].value) form[k].value = d[k];
  if (d.country) form.country.value = d.country;
  if (d.terms) form.terms.checked = true;
  const group = (g, title) => `<div class="paygroup"><h3>${title}</h3><div class="paygrid">${store.paymentMethods({ group: g }).map((m) => `
    <label class="radio" data-testid="pay-method-${m.id}"><input type="radio" name="payment" value="${m.id}"${d.payment === m.id ? ' checked' : ''} required>
    <span><strong><span class="mark" aria-hidden="true">${MARKS[m.id] || ''}</span>${esc(m.label)}</strong><small>${esc(fee(m))}</small></span></label>`).join('')}</div></div>`;
  $('#ship-opts').innerHTML = store.shipping.map((s) => `<label class="radio" data-testid="shipping-option"><input type="radio" name="shipping" value="${s.id}"${(d.shipping || 'courier') === s.id ? ' checked' : ''}>
        <span><strong>${esc(s.label)}</strong><small>${esc(s.eta)}</small></span><span class="r-right">${s.price ? money(s.price) : 'Free'}</span></label>`).join('');
  $('#pay-opts').innerHTML = group('local', 'Local (Indonesia)') + group('global', 'Global');

  form.addEventListener('input', (e) => {
    const t = e.target; if (!t.name) return;
    store.saveDraft({ [t.name]: t.type === 'checkbox' ? t.checked : t.value });
    if (t.closest('.field')?.classList.contains('has-err')) validate(t);
    if (['shipping', 'payment', 'promo'].includes(t.name)) summary();
  });
  form.addEventListener('change', (e) => { if (['shipping', 'payment'].includes(e.target.name)) { store.saveDraft({ [e.target.name]: e.target.value }); summary(); } });
  form.addEventListener('submit', submit);
  summary();
}

function summary() {
  const d = store.draft(); const items = store.cart.items();
  const t = store.totals({ shippingId: d.shipping || 'courier', promoCode: d.promo, paymentId: d.payment });
  $('#sum').innerHTML = `<h2 id="sum-h">Your works</h2>
    <ul class="lines" style="border-top:0">${items.map((it) => { const w = workById(it.productId); return `<li class="line" style="grid-template-columns:4.5rem 1fr;padding:.85rem 0">
      <span class="line__img" aria-hidden="true">${art(w, { sizeId: it.product.sizeId, frameId: it.product.frameId, alt: false })}</span>
      <span><span class="label__artist" style="display:block">${esc(artistOf(w).name)}</span><span class="serif" style="font-style:italic">${esc(w.title)}</span>${it.qty > 1 ? ` × ${it.qty}` : ''}<br><span class="small">${money(it.lineTotal)}</span></span></li>`; }).join('')}</ul>
    <div class="sumrow"><span>Subtotal</span>${money(t.subtotal)}</div>
    ${t.discount ? `<div class="sumrow"><span>${esc(t.promo.code)}</span><span>−${money(t.discount)}</span></div>` : ''}
    <div class="sumrow"><span>${esc(t.shippingOption?.label || 'Shipping')}, insured</span>${t.shipping ? money(t.shipping) : '<span>Free</span>'}</div>
    <div class="sumrow"><span>PPN 11%</span>${money(t.tax)}</div>
    ${t.fee ? `<div class="sumrow"><span>Payment fee</span>${money(t.fee)}</div>` : ''}
    <div class="sumrow sumrow--total"><span>Total</span>${money(t.total)}</div>
    <form class="promo" id="promo2" novalidate><label class="visually-hidden" for="promo2-code">Collector code</label>
      <input type="text" id="promo2-code" placeholder="Collector code" value="${esc(d.promo || '')}" autocomplete="off"><button class="btn btn--ghost" type="submit"><span>Apply</span></button></form>
    <p class="promo-msg ${t.promo.ok ? 'ok' : t.promo.error ? 'err' : ''}" aria-live="polite">${t.promo.ok ? `${esc(t.promo.code)} applied.` : esc(t.promo.error || 'COLLECTOR5 takes 5% off; OPENING ships free above Rp5.000.000.')}</p>
    <ul class="assure"><li>Certificate of authenticity, signed by the artist</li><li>Insured for the full price, door to door</li></ul>`;
  $('#promo2').addEventListener('submit', (e) => { e.preventDefault(); store.saveDraft({ promo: $('#promo2-code').value.trim().toUpperCase() }); summary(); });
}

function validate(el) {
  const v = el.value.trim(); let msg = '';
  if (el.required && !v) msg = 'Please fill this in.';
  else if (el.name === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) msg = 'That email does not look right.';
  else if (el.name === 'phone' && v.replace(/\D/g, '').length < 8) msg = 'Add a number we can call or message.';
  else if (el.name === 'postal' && !/^[A-Za-z0-9 -]{3,10}$/.test(v)) msg = 'Check the postal code.';
  const f = el.closest('.field'); f?.classList.toggle('has-err', !!msg);
  el.setAttribute('aria-invalid', String(!!msg));
  const e = $(`#e-${el.name}`); if (e) e.textContent = msg;
  return !msg;
}

function submit(e) {
  e.preventDefault();
  const form = e.currentTarget; let first = null;
  for (const el of $$('input:not([type=radio]):not([type=checkbox]), select', form)) {
    if (!el.name || el.id === 'promo2-code') continue;
    if (!validate(el) && !first) first = el;
  }
  const ship = form.shipping.value; const pay = form.payment.value; const fd = Object.fromEntries(new FormData(form));
  $('#e-shipping').textContent = ''; $('#e-payment').textContent = ''; $('#e-terms').textContent = '';
  if (ship === 'courier' && fd.country && fd.country !== 'Indonesia') { $('#e-shipping').textContent = 'The art courier covers Java and Bali. Choose DHL Express for addresses abroad.'; first ||= form.shipping[0]; }
  if (!pay) { $('#e-payment').textContent = 'Choose how you want to pay.'; first ||= form.payment[0]; }
  if (!form.terms.checked) { $('#e-terms').textContent = 'Please confirm you have read the terms.'; first ||= form.terms; }
  if (first) { first.focus(); $('#form-err').textContent = 'A few details need attention before we can reserve your works.'; return; }
  try {
    const o = store.placeOrder({
      customer: { name: fd.name.trim(), email: fd.email.trim(), phone: fd.phone.trim(), address: fd.address.trim(), city: fd.city.trim(), postal: fd.postal.trim(), country: fd.country },
      shippingId: ship, paymentId: pay, promoCode: store.draft().promo, notes: fd.notes,
    });
    store.saveDraft({ payment: '', terms: false });
    location.href = o.paymentKind === 'cod' ? `order.html?id=${o.id}` : `payment.html?order=${o.id}`;
  } catch (err) { $('#form-err').textContent = err.message; }
}

render();
store.on(() => { if ($('#sum')) summary(); });
