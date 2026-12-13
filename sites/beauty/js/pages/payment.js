import { boot, $, $$, esc, optText, toast } from '../ui.js';
import { store, fmt, imgFor } from '../store.js';
import { param, qrSvg, TEST_CARDS, formatCardNumber, formatExpiry, cardBrand, paymentMethod } from '/shared/commerce.js';
import { gsap } from 'gsap';

const root = $('#pay-root');
const id = param('order');
let order = store.getOrder(id);
const SIM = 'Simulate payment (demo)';

const STEPS = {
  va: {
    atm: ['Insert your card and enter your PIN.', 'Choose Other transactions, then Transfer, then Virtual Account.', 'Enter the number above and confirm the amount.'],
    app: ['Open your m-banking app and log in.', 'Choose Transfer, then Virtual Account.', 'Paste the number, check the amount and approve with your PIN.'],
  },
  qr: ['Open any bank or e-wallet app that supports QRIS.', 'Scan the code. The amount fills in by itself.', 'Approve with your PIN. This page updates when the payment lands.'],
  retail: ['Tell the cashier you want to pay an online order from Embun.', 'Show the payment code below.', 'Pay in cash and keep the receipt.'],
};

const group = (s, n = 4) => s.replace(new RegExp(`(.{${n}})`, 'g'), '$1 ').trim();

function demoRow(label = SIM, extra = '') {
  return `<div class="demo-row"><p><span class="demo">Demo</span> No real money moves here. ${extra}</p>
    <button type="button" class="btn" data-testid="simulate-paid" id="sim"><span>${label}</span></button></div>`;
}

function body(m) {
  const amt = fmt(order.totals.dueNow);
  switch (m.kind) {
    case 'qr': return `<div class="qr"><div class="qr__code" data-testid="qr-code">${qrSvg(order.id, { size: 220, fg: '#0f2a1f' })}</div>
      <div><h2 class="h-m">Scan to pay ${amt}</h2><ol class="steps about">${STEPS.qr.map((s) => `<li>${s}</li>`).join('')}</ol><p class="small muted about">Demo QR code, it does not open a real payment.</p></div></div>${demoRow()}`;
    case 'va': return `<h2 class="h-m">${esc(m.bank)} virtual account</h2>
      <div class="va"><span class="va__num" data-testid="va-number">${group(order.payment.vaNumber)}</span><button type="button" class="btn btn--glass btn--small" id="copy"><span>Copy number</span></button></div>
      <p class="small muted">Transfer exactly ${amt}. The account closes when the timer ends.</p>
      <div class="howto"><div><h3>At an ATM</h3><ol>${STEPS.va.atm.map((s) => `<li>${s}</li>`).join('')}</ol></div><div><h3>In m-banking</h3><ol>${STEPS.va.app.map((s) => `<li>${s}</li>`).join('')}</ol></div></div>${demoRow()}`;
    case 'ewallet': return `<div class="wallet"><div class="phone" aria-hidden="true"><span>${esc(m.label)}<b>${amt}</b><span class="spinner" style="margin:10px auto 0"></span></span></div>
      <div><h2 class="h-m">Approve in ${esc(m.label)}</h2><p class="muted about">${esc(m.note)}. We sent a request for ${amt} to ${esc(order.customer.phone || 'your number')}. It stays open until the timer ends.</p></div></div>${demoRow()}`;
    case 'retail': return `<h2 class="h-m">Pay at ${esc(m.label)}</h2>
      <div class="va"><span class="va__num">${group(order.payment.payCode)}</span><button type="button" class="btn btn--glass btn--small" id="copy"><span>Copy code</span></button></div>
      <ol class="steps about">${STEPS.retail.map((s) => `<li>${s}</li>`).join('')}</ol>${demoRow()}`;
    case 'redirect': return `<h2 class="h-m">Continue with ${esc(m.label)}</h2><p class="muted about">You would normally be sent to ${esc(m.label)} to sign in and approve ${amt}. In this demo the provider window is simulated.</p>${demoRow()}`;
    case 'paylater': return `<h2 class="h-m">Split it with ${esc(m.label)}</h2><p class="muted about">Choose a plan. Instalments are estimates for this demo.</p>
      <div class="tenors" role="radiogroup" aria-label="Instalment plan">${m.tenors.map((t, i) => {
        const per = Math.round((order.totals.dueNow * (1 + (m.interest || 0) * t)) / t);
        return `<label class="opt"><input type="radio" name="tenor" value="${t}"${i === 0 ? ' checked' : ''}><span class="opt__t">${t} ${t === 1 ? 'month' : m.id === 'klarna' ? 'payments' : 'months'}<span class="opt__s">${fmt(per)} each</span></span></label>`;
      }).join('')}</div>${demoRow()}`;
    case 'wire': return `<h2 class="h-m">International wire</h2>
      <dl class="totals about"><div><dt>Beneficiary</dt><dd>PT Embun Botani Nusantara</dd></div><div><dt>Bank</dt><dd>Bank Central Asia, Bandung</dd></div><div><dt>SWIFT</dt><dd>CENAIDJA</dd></div><div><dt>Account</dt><dd>0000 1234 5678 (placeholder)</dd></div><div><dt>Reference</dt><dd>${esc(order.payment.reference || order.id)}</dd></div></dl>
      <div class="field about"><label for="proof">Upload transfer proof (optional)</label><input class="input" id="proof" type="file" accept="image/*,application/pdf"></div>${demoRow()}`;
    case 'card': return `<h2 class="h-m">Card details</h2>
      <form class="cardform about" id="card-form" novalidate>
        <div class="field"><label for="cn">Card number</label><div class="cardnum"><input class="input" id="cn" name="cardNumber" inputmode="numeric" autocomplete="cc-number" placeholder="1234 1234 1234 1234" required><span class="brandtag" id="brand" hidden></span></div></div>
        <div class="row2"><div class="field"><label for="ce">Expiry</label><input class="input" id="ce" name="cardExpiry" inputmode="numeric" autocomplete="cc-exp" placeholder="MM/YY" required></div>
        <div class="field"><label for="cc">Security code</label><input class="input" id="cc" name="cardCvc" inputmode="numeric" autocomplete="cc-csc" placeholder="123" maxlength="4" required></div></div>
        <div class="field"><label for="cna">Name on card</label><input class="input" id="cna" name="cardName" autocomplete="cc-name" required></div>
        <p class="testcards"><span class="demo">Demo</span> Test cards: success <code>${TEST_CARDS.success}</code>, needs 3-D Secure <code>${TEST_CARDS.threeDS}</code> with code <code>${TEST_CARDS.otp}</code>, declined <code>${TEST_CARDS.declined}</code>. Any future expiry and any 3 digits.</p>
        <button type="submit" class="btn" data-testid="pay-now"><span>Pay ${amt}</span></button>
      </form>`;
    default: return '';
  }
}

function render() {
  order = store.getOrder(id);
  if (!order) {
    $('#pay-title').textContent = 'We could not find that order';
    root.innerHTML = `<div class="empty glass"><p>The link may be old. Your recent orders are listed on the orders page.</p><a class="btn" href="orders.html"><span>See my orders</span></a></div>`;
    return;
  }
  if (order.paymentKind === 'cod' || order.status !== 'awaiting_payment') { location.replace(`order.html?id=${order.id}`); return; }
  const m = paymentMethod(order.paymentId);
  $('#pay-lede').textContent = `Order ${order.id}. Pay with ${m.label} before the timer runs out and we start packing in Bandung.`;
  const others = store.paymentMethods().filter((x) => x.id !== m.id && x.kind !== 'cod');
  root.innerHTML = `<div class="pay">
    <section class="pay__main glass" aria-labelledby="due-label">
      <div class="due"><div><p class="kicker" id="due-label">Amount due</p><p class="due__amt">${fmt(order.totals.dueNow)}</p></div>
        <p class="timer" id="timer" role="timer" aria-live="off"><span class="sr-only">Time left </span><span id="clock">15:00</span></p></div>
      <div id="method-ui">${body(m)}</div>
      <p class="pay-error" data-testid="pay-error" id="pay-error" aria-live="assertive"></p>
      <details class="switcher"><summary>Pay another way</summary>
        <div class="paygrid">${others.map((x) => `<button type="button" class="opt" data-switch="${x.id}"><span class="opt__t">${esc(x.label)}</span></button>`).join('')}</div></details>
    </section>
    <aside class="summary glass" aria-labelledby="sum-title"><h2 id="sum-title">Order ${esc(order.id)}</h2>
      <ul class="summary__items">${order.items.map((i) => `<li><img src="${i.options?.shade ? imgFor({}, i.options) : i.image}" alt="" width="44" height="55"><span>${esc(i.name)}<br><span class="muted">Qty ${i.qty}</span></span><span>${i.lineTotal ? fmt(i.lineTotal) : 'Free'}</span></li>`).join('')}</ul>
      <dl class="totals"><div><dt>Subtotal</dt><dd>${fmt(order.totals.subtotal)}</dd></div>${order.totals.discount ? `<div><dt>Discount</dt><dd>−${fmt(order.totals.discount)}</dd></div>` : ''}
        <div><dt>Shipping</dt><dd>${fmt(order.totals.shipping)}</dd></div><div><dt>PPN 11%</dt><dd>${fmt(order.totals.tax)}</dd></div>${order.totals.fee ? `<div><dt>Payment fee</dt><dd>${fmt(order.totals.fee)}</dd></div>` : ''}
        <div class="grand"><dt>Total</dt><dd>${fmt(order.totals.total)}</dd></div></dl>
      <p class="small muted about">Delivering to ${esc(order.customer.city)}, ${esc(order.customer.country)}.</p>
    </aside></div>
    <div class="modal" id="otp" hidden><div class="modal__box glass" role="dialog" aria-modal="true" aria-labelledby="otp-title">
      <h2 id="otp-title">Confirm with your bank</h2><p>We sent a one-time code to the phone number on your card. Demo code: ${TEST_CARDS.otp}.</p>
      <form id="otp-form" class="stack"><div class="field"><label for="otp-in">One-time code</label><input class="input" id="otp-in" name="otp" inputmode="numeric" autocomplete="one-time-code" maxlength="6"></div>
      <p class="err" id="otp-err" aria-live="assertive"></p>
      <div class="hero__ctas"><button type="submit" class="btn" data-testid="otp-submit"><span>Confirm</span></button><button type="button" class="btn btn--glass" id="otp-cancel"><span>Cancel</span></button></div></form>
    </div></div>`;
  wire(m);
}

let clockTimer;
function startClock() {
  clearInterval(clockTimer);
  const end = new Date(order.expiresAt).getTime();
  const tick = () => {
    const left = Math.max(0, end - Date.now());
    const mm = String(Math.floor(left / 60000)).padStart(2, '0'), ss = String(Math.floor((left % 60000) / 1000)).padStart(2, '0');
    const c = $('#clock'); if (!c) return;
    c.textContent = `${mm}:${ss}`;
    $('#timer').classList.toggle('is-late', left < 120000);
    if (!left) { clearInterval(clockTimer); $('#pay-error').textContent = 'This payment window has closed. Pick a method below to get a fresh one.'; $('.switcher').open = true; }
  };
  tick(); clockTimer = setInterval(tick, 1000);
}

const busy = (btn, on) => { if (!btn) return; btn.disabled = on; btn.setAttribute('aria-busy', String(on)); if (on) btn.dataset.label = btn.innerHTML, btn.innerHTML = '<span class="spinner" aria-hidden="true"></span><span>Processing</span>'; else if (btn.dataset.label) btn.innerHTML = btn.dataset.label; };

async function settle(details, btn) {
  $('#pay-error').textContent = '';
  busy(btn, true);
  const r = await store.pay(order.id, details);
  if (r.ok) { location.href = `order.html?id=${order.id}`; return r; }
  busy(btn, false);
  if (!r.needs3DS) $('#pay-error').textContent = r.error;
  return r;
}

function wire(m) {
  startClock();
  $('#copy')?.addEventListener('click', async () => {
    const v = (order.payment.vaNumber || order.payment.payCode || '').replace(/\s/g, '');
    try { await navigator.clipboard.writeText(v); toast('Copied'); } catch { toast(v); }
  });
  $('#sim')?.addEventListener('click', (e) => {
    const tenor = $('[name=tenor]:checked')?.value;
    settle(tenor ? { tenor: +tenor } : {}, e.currentTarget);
  });
  $$('[data-switch]').forEach((b) => b.addEventListener('click', () => {
    store.changeMethod(order.id, b.dataset.switch);
    render();
    toast(`Switched to ${paymentMethod(b.dataset.switch).label}`);
    $('#method-ui h2')?.setAttribute('tabindex', '-1'); $('#method-ui h2')?.focus();
  }));
  if (m.kind !== 'card') return;

  const f = $('#card-form'), num = f.cardNumber, exp = f.cardExpiry, brand = $('#brand');
  num.addEventListener('input', () => {
    num.value = formatCardNumber(num.value);
    const b = cardBrand(num.value);
    brand.hidden = b === 'card' || !num.value; brand.textContent = b;
  });
  exp.addEventListener('input', (e) => { if (e.inputType !== 'deleteContentBackward') exp.value = formatExpiry(exp.value); });
  const details = () => ({ number: num.value, expiry: formatExpiry(exp.value), cvc: f.cardCvc.value.trim(), name: f.cardName.value.trim() });
  const modal = $('#otp');
  const closeOtp = () => { modal.hidden = true; f.querySelector('[data-testid=pay-now]').focus(); };
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = f.querySelector('[data-testid=pay-now]');
    const r = await settle(details(), btn);
    if (r?.needs3DS) {
      modal.hidden = false; $('#otp-in').value = ''; $('#otp-err').textContent = '';
      $('#otp-in').focus();
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) gsap.from('.modal__box', { y: 20, opacity: 0, filter: 'blur(8px)', duration: 0.5, ease: 'power3.out' });
    }
  });
  $('#otp-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = e.currentTarget.querySelector('[data-testid=otp-submit]');
    busy(btn, true);
    const r = await store.pay(order.id, { ...details(), otp: $('#otp-in').value.trim() });
    if (r.ok) { location.href = `order.html?id=${order.id}`; return; }
    busy(btn, false);
    $('#otp-err').textContent = r.error || 'That code is not right.';
  });
  $('#otp-cancel').addEventListener('click', closeOtp);
  modal.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeOtp(); });
}

render();
store.on(() => { /* currency switch; navigation after paying is handled by settle() */ if (store.getOrder(id)?.status === 'awaiting_payment' && order?.paymentKind !== 'card') { const open = $('.switcher')?.open; render(); if (open) $('.switcher').open = true; } });
boot({ current: '', fog: 0.9 });
