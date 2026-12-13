import { boot, money, esc, $, $$, openDialog, closeDialog } from './ui.js';
import { store } from './store.js';
import { qrSvg, TEST_CARDS, formatCardNumber, formatExpiry, cardBrand, param, paymentMethod } from '/shared/commerce.js';

boot('cart');

const id = param('order');
const root = $('#pay');
let timer;
let switcherOpen = false;

const group4 = (s) => String(s).replace(/(\d{4})(?=\d)/g, '$1 ');
const BANK_STEPS = {
  atm: (bank) => [`Insert your ${bank} card and enter your PIN.`, 'Choose Other transactions, then Transfer, then Virtual Account.', 'Enter the 16-digit number above and check the name reads BLOK JAKARTA.', 'Confirm the amount and keep the receipt.'],
  mobile: (bank) => [`Open the ${bank} mobile app and log in.`, 'Choose Transfer, then Virtual Account.', 'Paste the number above. The amount fills in by itself.', 'Confirm with your PIN. We see it within a minute.'],
  internet: (bank) => [`Log in to ${bank} internet banking on a computer.`, 'Go to Transfer funds, then Virtual Account.', 'Enter the number above, check the amount, confirm with your token.'],
};

function render() {
  clearInterval(timer);
  const o = store.getOrder(id);
  if (!o) {
    root.innerHTML = `<div class="sec" style="padding-top:40px"><div class="empty" style="padding:0"><p class="empty__big">We cannot find that order.</p><p>It may have been placed on another device.</p><a class="btn" href="orders.html"><span>See your orders</span></a></div></div>`;
    return;
  }
  $('#pay-id').textContent = `Order ${o.id}`;
  document.title = `Pay for ${o.id} | BLOK`;
  if (o.status !== 'awaiting_payment') {
    root.innerHTML = `<div class="sec" style="padding-top:40px"><div class="empty" style="padding:0"><p class="empty__big">This order is already ${esc(store.statusLabel(o.status).toLowerCase())}.</p><a class="btn" href="order.html?id=${o.id}"><span>Track the order</span></a></div></div>`;
    return;
  }
  const m = paymentMethod(o.paymentId);
  const t = o.totals;

  root.innerHTML = `<div class="pay">
    <div class="pay__main">
      <div style="display:flex;justify-content:space-between;align-items:end;gap:16px;flex-wrap:wrap;border-bottom:1px solid var(--ink);padding-bottom:16px">
        <div><p class="mono muted">Amount due with ${esc(m.label)}</p><p class="pay__amount">${money(t.dueNow)}</p>${store.currency() === 'USD' ? `<p class="hint">Charged in rupiah: ${store.format(t.dueNow, 'IDR')}</p>` : ''}</div>
        ${m.kind === 'wire' ? '<span class="countdown">Reference held for 3 days</span>' : '<span class="countdown" id="cd" role="timer" aria-live="off">Pay within <b id="cd-t">15:00</b></span>'}
      </div>
      <section class="panel" aria-labelledby="m-title">${panel(o, m)}</section>
      <p class="pay-error" data-testid="pay-error" aria-live="assertive" id="pay-error"></p>
    </div>
    <aside class="summary" aria-labelledby="sum-title">
      <h2 id="sum-title">Order ${o.id}</h2>
      <ul class="sum-items">${o.items.map((i) => `<li class="sum-item"><img src="${i.image}" alt="" width="48" height="60"><span>${esc(i.name)} <span class="mono muted">${esc(i.options.size)}, x${i.qty}</span></span><span>${money(i.lineTotal)}</span></li>`).join('')}</ul>
      <p class="row"><span>Subtotal</span><span>${money(t.subtotal)}</span></p>
      ${t.discount ? `<p class="row disc"><span>${esc(t.promo.code)}</span><span>-${money(t.discount)}</span></p>` : ''}
      <p class="row"><span>Shipping</span><span>${money(t.shipping)}</span></p>
      <p class="row"><span>PPN 11%</span><span>${money(t.tax)}</span></p>
      ${t.fee ? `<p class="row"><span>Payment fee</span><span>${money(t.fee)}</span></p>` : ''}
      <p class="row total"><span>Total</span><span>${money(t.total)}</span></p>
      <details class="acc" style="border-top:1px solid var(--ink)"${switcherOpen ? ' open' : ''}>
        <summary>Change payment method</summary>
        <form id="switch" class="switcher" aria-label="Change payment method">
          <label class="sr-only" for="sw">Payment method</label>
          <select class="select" id="sw" name="method">
            <optgroup label="Local (Indonesia)">${store.paymentMethods({ group: 'local' }).filter((x) => x.kind !== 'cod').map((x) => `<option value="${x.id}"${x.id === m.id ? ' selected' : ''}>${esc(x.label)}</option>`).join('')}</optgroup>
            <optgroup label="Global">${store.paymentMethods({ group: 'global' }).map((x) => `<option value="${x.id}"${x.id === m.id ? ' selected' : ''}>${esc(x.label)}</option>`).join('')}</optgroup>
          </select>
          <button type="submit" class="btn btn--ghost"><span>Use this method</span></button>
          <p class="hint">Switching resets the 15-minute window. Fees are worked out again.</p>
        </form>
      </details>
    </aside>
  </div>
  <dialog class="dlg otp-box" id="otp-dlg" aria-labelledby="otp-title">
    <form class="dlg__panel dlg__box" id="otp-form">
      <div class="dlg__head"><h2 class="dlg__title" id="otp-title">Bank check</h2><button type="button" class="link-btn" data-close-otp>Cancel</button></div>
      <p>Your bank sent a 6-digit code to the phone number on the card. Demo code: <strong class="mono">${TEST_CARDS.otp}</strong>.</p>
      <div class="field"><label for="otp">One-time code</label><input class="input" id="otp" name="otp" inputmode="numeric" autocomplete="one-time-code" maxlength="6" required></div>
      <p class="pay-error" id="otp-err" aria-live="assertive"></p>
      <button type="submit" class="btn btn--full" data-testid="otp-submit"><span>Confirm payment</span></button>
    </form>
  </dialog>`;

  wire(o, m);
}

const simulate = (label = 'Simulate payment') => `<div class="demo-row" style="display:grid;gap:8px;justify-items:start;border-top:1px dashed var(--ink);padding-top:16px">
  <span class="demo"><span class="demo-tag">Demo</span><span class="hint">No bank is connected. This button plays the bank's part.</span></span>
  <button type="button" class="btn" data-testid="simulate-paid"><span>${label} (demo)</span></button></div>`;

function panel(o, m) {
  const p = o.payment;
  switch (m.kind) {
    case 'qr': return `<h2 id="m-title">Scan to pay with QRIS</h2>
      <div class="qr"><div class="qr__code" data-testid="qr-code">${qrSvg(o.id, { size: 220 })}</div>
      <ol class="steps-list"><li>Open any banking or e-wallet app: BCA mobile, GoPay, OVO, DANA, ShopeePay and more.</li><li>Tap Scan or Pay with QRIS and point it at the code.</li><li>Check the merchant reads BLOK JAKARTA and the amount matches.</li><li>Confirm. This page updates once the payment lands.</li></ol></div>${simulate()}`;
    case 'va': return `<h2 id="m-title">${esc(m.bank)} virtual account</h2>
      <div class="copy-row"><p class="va" data-testid="va-number">${group4(p.vaNumber)}</p><button type="button" class="btn btn--ghost" data-copy="${p.vaNumber}"><span>Copy number</span></button></div>
      <p class="hint">Account name BLOK JAKARTA. The exact amount is locked to this number.</p>
      <div><div class="tabs" role="tablist" aria-label="How to pay">${['atm', 'mobile', 'internet'].map((k, i) => `<button type="button" role="tab" id="tab-${k}" aria-controls="tp-${k}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${{ atm: 'ATM', mobile: 'm-banking', internet: 'Internet banking' }[k]}</button>`).join('')}</div>
      ${['atm', 'mobile', 'internet'].map((k, i) => `<div role="tabpanel" id="tp-${k}" aria-labelledby="tab-${k}" ${i ? 'hidden' : ''} style="padding-top:14px"><ol class="steps-list">${BANK_STEPS[k](m.bank).map((s) => `<li>${s}</li>`).join('')}</ol></div>`).join('')}</div>${simulate()}`;
    case 'ewallet': return `<h2 id="m-title">Approve in ${esc(m.label)}</h2>
      <div class="wallet"><div class="phone" aria-hidden="true"><span class="mono">${esc(m.label)}</span><span><b>${money(o.totals.dueNow)}</b>to BLOK JAKARTA</span><span class="demo-tag" style="justify-self:start">Approve</span></div>
      <ol class="steps-list"><li>We sent a payment request to the number ending ${esc(String(o.customer.phone).slice(-4))}.</li><li>${esc(m.note || 'Open the app')} within 15 minutes.</li><li>Check the amount and confirm with your PIN.</li></ol></div>${simulate()}`;
    case 'retail': return `<h2 id="m-title">Pay cash at ${esc(m.label)}</h2>
      <div class="copy-row"><p class="va">${esc(p.payCode)}</p><button type="button" class="btn btn--ghost" data-copy="${p.payCode}"><span>Copy code</span></button></div>
      <ol class="steps-list"><li>Go to any ${esc(m.label)} counter within 15 minutes.</li><li>Tell the cashier you are paying for BLOK and show the code above.</li><li>Pay ${money(o.totals.dueNow)} in cash, including the ${money(m.fee)} counter fee, and keep the slip.</li></ol>${simulate()}`;
    case 'card': return `<h2 id="m-title">Card details</h2>
      <form class="cardform" id="card-form" novalidate aria-label="Card details">
        <div class="field field--full cardnum"><label for="cardNumber">Card number</label><input class="input" id="cardNumber" name="cardNumber" inputmode="numeric" autocomplete="cc-number" placeholder="1234 1234 1234 1234" required><span class="brand" id="brand" data-b="card">Card</span></div>
        <div class="field"><label for="cardExpiry">Expiry (MM/YY)</label><input class="input" id="cardExpiry" name="cardExpiry" inputmode="numeric" autocomplete="cc-exp" placeholder="MM/YY" required></div>
        <div class="field"><label for="cardCvc">Security code</label><input class="input" id="cardCvc" name="cardCvc" inputmode="numeric" autocomplete="cc-csc" maxlength="4" placeholder="3 or 4 digits" required></div>
        <div class="field field--full"><label for="cardName">Name on card</label><input class="input" id="cardName" name="cardName" autocomplete="cc-name" required></div>
        <div class="field field--full"><button type="submit" class="btn btn--full" style="justify-content:space-between" data-testid="pay-now"><span>Pay now</span><span>${money(o.totals.dueNow)}</span></button></div>
      </form>
      <div class="testcards"><span class="demo"><span class="demo-tag">Demo</span><strong>Test cards</strong> (any future expiry, any CVC)</span>
        <button type="button" data-fill="${TEST_CARDS.success}">${TEST_CARDS.success}, pays</button>
        <button type="button" data-fill="${TEST_CARDS.threeDS}">${TEST_CARDS.threeDS}, asks for a bank code</button>
        <button type="button" data-fill="${TEST_CARDS.declined}">${TEST_CARDS.declined}, declined</button></div>`;
    case 'redirect': return `<h2 id="m-title">Continue with ${esc(m.label)}</h2>
      <p>${esc(m.label)} opens in a sheet where you log in and approve ${money(o.totals.dueNow)} to BLOK. You come back here when it is done.</p>
      <p class="hint">${m.id === 'apple_pay' || m.id === 'google_pay' ? 'Uses the card saved on your device. Works in a supported browser.' : 'Your card or balance on file with the provider is charged.'}</p>${simulate(`Approve in ${m.label}`)}`;
    case 'paylater': {
      const months = m.tenors;
      const per = (n) => Math.round((o.totals.dueNow * (1 + (m.interest || 0) * n)) / n);
      return `<h2 id="m-title">${esc(m.label)}</h2>
      <fieldset class="f-group"><legend>Choose your plan</legend><div class="opts" id="tenor">${months.map((n, i) => `<label class="opt"><input type="radio" name="tenor" value="${n}"${i === 0 ? ' checked' : ''}><span class="opt__t"><strong>${m.id === 'klarna' ? `${n} payments` : `${n} ${n === 1 ? 'month' : 'months'}`}</strong><span class="hint">${m.interest ? `${(m.interest * 100).toFixed(1)}% a month` : 'Interest-free'}</span></span><span class="opt__p">${money(per(n))}${m.id === 'klarna' ? ' every 2 weeks' : ' a month'}</span></label>`).join('')}</div></fieldset>
      <p class="hint">${esc(m.label)} checks your limit in their app. BLOK is paid in full today.</p>${simulate(`Approve in ${m.label}`)}`;
    }
    case 'wire': return `<h2 id="m-title">International wire</h2>
      <dl class="rawlabel"><dt>Bank</dt><dd>Bank Contoh Indonesia (fictional)</dd><dt>SWIFT</dt><dd>CONTIDJA</dd><dt>Account</dt><dd>0123 4567 8901</dd><dt>Name</dt><dd>PT BLOK Busana Jakarta</dd><dt>Reference</dt><dd>${esc(p.reference)}</dd><dt>Amount</dt><dd>${store.format(o.totals.dueNow, 'IDR')}</dd></dl>
      <div class="field"><label for="proof">Upload the transfer slip <span class="muted">(optional, PDF or image)</span></label><input class="input" id="proof" type="file" accept="image/*,application/pdf"></div>
      <p class="hint">Use the order number as the reference so we can match it. Wires take 1 to 3 working days.</p>${simulate('Mark wire received')}`;
    default: return `<h2 id="m-title">${esc(m.label)}</h2>${simulate()}`;
  }
}

function wire(o, m) {
  const err = $('#pay-error');
  const done = (res) => { if (res.ok) location.href = `order.html?id=${o.id}`; };

  // countdown
  const cd = $('#cd');
  if (cd) {
    const tick = () => {
      const left = Math.max(0, new Date(o.expiresAt) - Date.now());
      const mm = String(Math.floor(left / 60000)).padStart(2, '0'), ss = String(Math.floor((left % 60000) / 1000)).padStart(2, '0');
      $('#cd-t').textContent = `${mm}:${ss}`;
      cd.dataset.urgent = String(left < 120000);
      if (!left) {
        clearInterval(timer);
        cd.innerHTML = 'Window closed';
        err.textContent = 'This payment window closed. Choose a method in the summary to get a new one.';
        $$('[data-testid=simulate-paid], [data-testid=pay-now]').forEach((b) => { b.disabled = true; });
      }
    };
    tick(); timer = setInterval(tick, 1000);
  }

  $$('[data-copy]').forEach((b) => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); } catch {}
    b.querySelector('span').textContent = 'Copied';
    setTimeout(() => { b.querySelector('span').textContent = b.dataset.copy.startsWith('PS') ? 'Copy code' : 'Copy number'; }, 1500);
  }));

  // tabs (VA)
  const tabs = $$('[role=tab]');
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(i));
    t.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const n = (i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length; select(n); tabs[n].focus(); } });
  });
  function select(i) { tabs.forEach((t, j) => { t.setAttribute('aria-selected', String(i === j)); t.tabIndex = i === j ? 0 : -1; $(`#${t.getAttribute('aria-controls')}`).hidden = i !== j; }); }

  // simulate (every non-card kind)
  $('[data-testid=simulate-paid]')?.addEventListener('click', async (e) => {
    const b = e.currentTarget; b.disabled = true; b.querySelector('span').textContent = 'Waiting for the bank...';
    err.textContent = '';
    const tenor = +($('input[name=tenor]:checked')?.value || 0) || undefined;
    const res = await store.pay(o.id, { tenor });
    if (!res.ok) { err.textContent = res.error; b.disabled = false; b.querySelector('span').textContent = 'Try again (demo)'; }
    done(res);
  });

  // card
  const cf = $('#card-form');
  if (cf) {
    const num = cf.cardNumber, exp = cf.cardExpiry, brand = $('#brand');
    num.addEventListener('input', () => { num.value = formatCardNumber(num.value); const b = cardBrand(num.value); brand.dataset.b = b; brand.textContent = b === 'card' ? 'Card' : b; });
    exp.addEventListener('input', (e) => { if (e.inputType !== 'deleteContentBackward') exp.value = formatExpiry(exp.value); });
    cf.cardCvc.addEventListener('input', () => { cf.cardCvc.value = cf.cardCvc.value.replace(/\D/g, '').slice(0, 4); });
    $$('[data-fill]').forEach((b) => b.addEventListener('click', () => {
      num.value = b.dataset.fill; num.dispatchEvent(new Event('input'));
      if (!exp.value) exp.value = '12/30'; if (!cf.cardCvc.value) cf.cardCvc.value = '123'; if (!cf.cardName.value) cf.cardName.value = o.customer.name;
      num.focus();
    }));
    const details = () => ({ number: num.value, expiry: exp.value, cvc: cf.cardCvc.value, name: cf.cardName.value });
    const btn = $('[data-testid=pay-now]');
    cf.addEventListener('submit', async (e) => {
      e.preventDefault(); err.textContent = '';
      btn.disabled = true; btn.firstElementChild.textContent = 'Checking with your bank...';
      const res = await store.pay(o.id, details());
      btn.disabled = false; btn.firstElementChild.textContent = 'Pay now';
      if (res.needs3DS) { openDialog($('#otp-dlg'), 'fade'); $('#otp').focus(); return; }
      if (!res.ok) { err.textContent = res.error; return; }
      done(res);
    });
    const dlg = $('#otp-dlg');
    dlg.addEventListener('cancel', (e) => { e.preventDefault(); closeDialog(dlg); });
    $('[data-close-otp]').addEventListener('click', () => { closeDialog(dlg); err.textContent = 'Payment not finished: the bank check was cancelled.'; });
    $('#otp-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const sb = $('[data-testid=otp-submit]'); sb.disabled = true;
      const res = await store.pay(o.id, { ...details(), otp: $('#otp').value.trim() });
      sb.disabled = false;
      if (res.ok) { dlg.close(); return done(res); }
      $('#otp-err').textContent = res.error || 'That code is not right.';
    });
  }

  $('#switch').addEventListener('submit', (e) => {
    e.preventDefault();
    const nid = $('#sw').value; if (nid === o.paymentId) return;
    store.changeMethod(o.id, nid);
    switcherOpen = true;
    render();
    $('#sw')?.focus();
  });
}

render();
// re-render only for a currency switch (payment state changes are handled where they happen)
let cur = store.currency();
store.on(() => { if (store.currency() !== cur) { cur = store.currency(); render(); } });
