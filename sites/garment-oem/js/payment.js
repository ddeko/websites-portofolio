import { mountChrome, esc, fmt, num, $, $$ } from './ui.js';
import { store } from './store.js';
import { qrSvg, TEST_CARDS, formatCardNumber, formatExpiry, cardBrand, param, paymentMethod } from '/shared/commerce.js';

mountChrome('orders');

const id = param('order');
const root = $('#pay');
let timer = null;
let tenor = null;

const groups4 = (s) => String(s).replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim();
const go = (oid) => { location.href = `order.html?id=${oid}`; };

function sideHtml(o) {
  const t = o.totals;
  return `<div class="panel panel--ink">
      <div class="due"><span>Deposit due now, 30%</span><b>${store.format(t.dueNow)}</b><span>of ${store.format(t.total)} order total</span></div>
      ${o.paymentKind === 'wire' ? '<p class="timer">Wire: reference held for 7 days</p>' : '<p class="timer" id="timer" aria-live="off">--:--</p>'}
    </div>
    <div class="panel">
      <dl class="sums">
        <div><dt>Order</dt><dd>${esc(o.id)}</dd></div>
        <div><dt>${num(o.items.reduce((n, i) => n + i.qty, 0))} pieces, ${o.items.length} ${o.items.length === 1 ? 'line' : 'lines'}</dt><dd>${store.format(t.subtotal)}</dd></div>
        <div><dt>Freight</dt><dd>${t.shipping ? store.format(t.shipping) : 'Free'}</dd></div>
        <div><dt>PPN 11%</dt><dd>${store.format(t.tax)}</dd></div>
        ${t.fee ? `<div><dt>Payment fee</dt><dd>${store.format(t.fee)}</dd></div>` : ''}
        <div class="is-bal"><dt>Balance before shipment</dt><dd>${store.format(t.total - t.dueNow)}</dd></div>
      </dl>
      <p class="note">The balance is invoiced after final QC and must clear before cartons leave the dock.</p>
    </div>`;
}

function switcher(o) {
  const opt = (g) => store.paymentMethods({ group: g }).map((m) => `<option value="${m.id}" ${m.id === o.paymentId ? 'selected' : ''}>${esc(m.label)}</option>`).join('');
  return `<div class="panel methodsel">
    <div class="field"><label for="method">Pay with another method</label>
      <div class="promo"><select class="select" id="method"><optgroup label="Local (Indonesia)">${opt('local')}</optgroup><optgroup label="Global">${opt('global')}</optgroup></select>
      <button type="button" class="btn btn--ghost" id="method-apply" data-fill><span class="btn__fill" aria-hidden="true"></span><span>Switch</span></button></div></div>
    <p class="note">Switching resets the timer. Fees differ by method, so the amount due may change.</p>
  </div>`;
}

const simulate = (label = 'Simulate payment (demo)') => `<div class="actions"><button type="button" class="btn btn--ghost btn--demo" data-testid="simulate-paid" data-fill><span class="btn__fill" aria-hidden="true"></span><span>${label}</span></button><span class="demo">Demo, no money moves</span></div>`;

function methodHtml(o) {
  const m = paymentMethod(o.paymentId);
  const c = o.customer || {};
  switch (o.paymentKind) {
    case 'qr': return `<h2 class="h3">Scan to pay with QRIS</h2>
      <div class="qr" data-testid="qr-code">${qrSvg(o.id, { size: 220, fg: '#121416' })}</div>
      <ol class="steps"><li>Open any bank or e-wallet app that supports QRIS.</li><li>Scan the code. The merchant shows as Sandang Works.</li><li>Check the amount, ${store.format(o.totals.dueNow)}, and confirm.</li></ol>${simulate()}`;
    case 'va': return `<h2 class="h3">${esc(m.bank)} virtual account</h2>
      <div class="va"><span class="va__num" data-testid="va-number">${groups4(o.payment.vaNumber)}</span><button type="button" class="btn btn--ghost" id="copy" data-copy="${o.payment.vaNumber}" data-fill><span class="btn__fill" aria-hidden="true"></span><span>Copy number</span></button><span class="msg msg--ok" id="copied" aria-live="polite"></span></div>
      <div class="tabs" role="tablist" aria-label="Where you pay"><button type="button" role="tab" aria-selected="true" aria-controls="tab-m" id="t-m">m-banking</button><button type="button" role="tab" aria-selected="false" aria-controls="tab-atm" id="t-atm" tabindex="-1">ATM</button></div>
      <ol class="steps" id="tab-m" role="tabpanel" aria-labelledby="t-m"><li>Open ${esc(m.bank)} mobile and choose Transfer, then Virtual Account.</li><li>Enter the 16 digit number above.</li><li>Check the name, Sandang Works, and the amount, then confirm with your PIN.</li></ol>
      <ol class="steps" id="tab-atm" role="tabpanel" aria-labelledby="t-atm" hidden><li>Insert your ${esc(m.bank)} card and enter your PIN.</li><li>Choose Other transactions, Transfer, Virtual Account.</li><li>Enter the number above and confirm the amount.</li></ol>${simulate()}`;
    case 'ewallet': return `<h2 class="h3">Approve in ${esc(m.label)}</h2>
      <p>We sent a payment request to <b class="mono">${esc(c.phone || 'your number')}</b>. ${esc(m.note || '')}.</p>
      <ol class="steps"><li>Open the ${esc(m.label)} app on that phone.</li><li>Tap the Sandang Works request in notifications.</li><li>Confirm with your PIN before the timer ends.</li></ol>${simulate()}`;
    case 'retail': return `<h2 class="h3">Pay at ${esc(m.label)}</h2>
      <div class="va"><span class="va__num">${groups4(o.payment.payCode).replace(/ /g, ' ')}</span></div>
      <ol class="steps"><li>Tell the cashier you are paying for Sandang Works via ${esc(m.label)}.</li><li>Show this payment code and pay ${store.format(o.totals.dueNow)} in cash.</li><li>Keep the receipt until your order shows Deposit received.</li></ol>${simulate()}`;
    case 'paylater': {
      const base = o.totals.dueNow;
      return `<h2 class="h3">${esc(m.label)}</h2><fieldset class="fieldset"><legend class="label">Choose a tenor</legend><div class="radios radios--2">${m.tenors.map((t, i) => {
        const per = Math.round((base * (1 + m.interest * (t > 1 ? t : 0))) / t);
        return `<label class="radio"><input type="radio" name="tenor" value="${t}" ${i === 0 ? 'checked' : ''}><span>${t} × ${store.format(per)}${m.id === 'klarna' ? '' : ` <span class="muted small">${t === 1 ? 'no interest, 30 days' : `${(m.interest * 100).toFixed(1)}% per month`}</span>`}</span></label>`;
      }).join('')}</div></fieldset><p class="note">Approval happens in the ${esc(m.label)} app. Business accounts may need a director's KTP.</p>${simulate('Simulate approval (demo)')}`;
    }
    case 'redirect': return `<h2 class="h3">Continue with ${esc(m.label)}</h2>
      <p>You would now sign in to ${esc(m.label)} in a secure window and approve ${store.format(o.totals.dueNow)} to Sandang Works. In this concept store the approval is simulated.</p>${simulate()}`;
    case 'wire': return `<h2 class="h3">International wire, SWIFT</h2>
      <div class="wire"><dl>
        <div><dt>Beneficiary</dt><dd>PT Sandang Works Indonesia (fictional)</dd></div>
        <div><dt>Bank</dt><dd>Demo Bank Indonesia, Bandung branch</dd></div>
        <div><dt>SWIFT / BIC</dt><dd>DEMOIDJA</dd></div>
        <div><dt>Account, USD</dt><dd>0000 0000 0000</dd></div>
        <div><dt>Amount</dt><dd>${store.format(o.totals.dueNow, 'USD')} (${store.format(o.totals.dueNow, 'IDR')})</dd></div>
        <div><dt>Reference</dt><dd>${esc(o.payment.reference)}</dd></div>
      </dl></div>
      <p class="note">Charges OUR, so the full deposit arrives. Use the order reference exactly or the payment cannot be matched.</p>
      <div class="field"><label for="proof">Upload transfer proof (PDF or image)</label><input class="input" type="file" id="proof" accept=".pdf,image/*"><p class="field__hint" id="proof-name">Stays in this browser.</p></div>${simulate('Simulate funds received (demo)')}`;
    case 'card': return `<h2 class="h3">Credit or debit card</h2>
      <form id="cardform" class="cardform" novalidate autocomplete="on">
        <div class="field full cardnum"><label for="cardNumber">Card number</label><input class="input mono" id="cardNumber" name="cardNumber" inputmode="numeric" autocomplete="cc-number" placeholder="1234 5678 9012 3456"><span class="brandtag" id="brand" aria-live="polite">card</span></div>
        <div class="field"><label for="cardExpiry">Expiry, MM/YY</label><input class="input mono" id="cardExpiry" name="cardExpiry" inputmode="numeric" autocomplete="cc-exp" placeholder="MM/YY"></div>
        <div class="field"><label for="cardCvc">Security code</label><input class="input mono" id="cardCvc" name="cardCvc" inputmode="numeric" autocomplete="cc-csc" maxlength="4" placeholder="123"></div>
        <div class="field full"><label for="cardName">Name on card</label><input class="input" id="cardName" name="cardName" autocomplete="cc-name"></div>
        <div class="full testcards"><p>Test cards, any future expiry and CVC:</p>
          <p><button type="button" data-fillcard="${TEST_CARDS.success}">${TEST_CARDS.success}</button> pays</p>
          <p><button type="button" data-fillcard="${TEST_CARDS.threeDS}">${TEST_CARDS.threeDS}</button> asks for 3DS code ${TEST_CARDS.otp}</p>
          <p><button type="button" data-fillcard="${TEST_CARDS.declined}">${TEST_CARDS.declined}</button> is declined</p></div>
        <button type="submit" class="btn btn--ink full" data-testid="pay-now" data-fill><span class="btn__fill" aria-hidden="true"></span><span>Pay ${store.format(o.totals.dueNow)}</span></button>
      </form>`;
    default: return `<p>Cash on delivery confirmed.</p>`;
  }
}

function render() {
  clearInterval(timer);
  const o = store.getOrder(id);
  if (!o) {
    root.innerHTML = `<div class="pay-main"><div class="panel"><h2 class="h3">We could not find that order.</h2><p>It may have been placed in another browser. <a class="link" href="orders.html">See your orders</a>.</p></div></div>`;
    return;
  }
  if (o.status !== 'awaiting_payment') {
    root.innerHTML = `<div class="pay-main"><div class="panel"><h2 class="h3">This order is already ${esc(store.statusLabel(o.status).toLowerCase())}.</h2><p><a class="btn btn--ink" href="order.html?id=${o.id}" data-fill><span class="btn__fill" aria-hidden="true"></span><span>Track order ${esc(o.id)}</span></a></p></div></div>`;
    return;
  }
  root.innerHTML = `<div class="pay-main"><div class="panel" id="method-panel">${methodHtml(o)}<p class="payerr" data-testid="pay-error" id="pay-error" role="status" aria-live="polite"></p></div>${switcher(o)}</div><aside class="pay-side" aria-label="Amount due">${sideHtml(o)}</aside>`;
  $('#pay-aside').textContent = `${o.paymentLabel}. Order ${o.id}, placed ${new Date(o.createdAt).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}.`;
  if (o.paymentKind !== 'wire') tick(o);
  wire(o);
}

function tick(o) {
  const el = $('#timer'); if (!el) return;
  const upd = () => {
    const ms = new Date(o.expiresAt) - Date.now();
    if (ms <= 0) { el.textContent = 'Expired. Switch method to get a new code.'; clearInterval(timer); return; }
    const m = Math.floor(ms / 60000); const s = Math.floor((ms % 60000) / 1000);
    el.textContent = `Expires in ${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };
  clearInterval(timer); upd(); timer = setInterval(upd, 1000);
}

function busy(btn, on, text) {
  if (!btn) return; btn.disabled = on; btn.setAttribute('aria-busy', String(on));
  const label = btn.querySelector('span:not(.btn__fill)'); if (!label) return;
  if (on) { btn.dataset.label = label.textContent; label.textContent = text; } else if (btn.dataset.label) label.textContent = btn.dataset.label;
}

function bindOnce() {
  root.addEventListener('click', async (e) => {
    const o = store.getOrder(id); if (!o) return;
    const err = $('#pay-error');
    const sim = e.target.closest('[data-testid="simulate-paid"]');
    if (sim) {
      busy(sim, true, 'Confirming payment');
      const t = root.querySelector('input[name="tenor"]:checked');
      const r = await store.pay(o.id, t ? { tenor: Number(t.value) } : {});
      if (r.ok) go(o.id); else { busy(sim, false); err.textContent = r.error; }
    }
    if (e.target.closest('#method-apply')) {
      store.changeMethod(o.id, $('#method').value); render();
      $('#method-panel h2')?.setAttribute('tabindex', '-1'); $('#method-panel h2')?.focus();
    }
    const copy = e.target.closest('#copy');
    if (copy) { try { await navigator.clipboard.writeText(copy.dataset.copy); $('#copied').textContent = 'Copied'; } catch { $('#copied').textContent = 'Select and copy the number'; } }
    const tab = e.target.closest('[role="tab"]');
    if (tab) {
      $$('[role="tab"]', root).forEach((b) => { const on = b === tab; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; $('#' + b.getAttribute('aria-controls')).hidden = !on; });
    }
    const fc = e.target.closest('[data-fillcard]');
    if (fc) { $('#cardNumber').value = fc.dataset.fillcard; $('#brand').textContent = cardBrand(fc.dataset.fillcard); $('#cardExpiry').value ||= '12/30'; $('#cardCvc').value ||= '123'; $('#cardNumber').focus(); }
  });
  root.addEventListener('keydown', (e) => {
    const tab = e.target.closest('[role="tab"]'); if (!tab || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    const tabs = $$('[role="tab"]', root); const i = tabs.indexOf(tab); const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length]; n.click(); n.focus();
  });
}

function wire(o) {
  const err = $('#pay-error');
  const proof = $('#proof');
  proof?.addEventListener('change', () => { $('#proof-name').textContent = proof.files[0] ? `${proof.files[0].name}, attached in this browser` : 'Stays in this browser.'; });

  const cf = $('#cardform'); if (!cf) return;
  cf.cardNumber.addEventListener('input', (e) => { e.target.value = formatCardNumber(e.target.value); $('#brand').textContent = cardBrand(e.target.value); });
  cf.cardExpiry.addEventListener('input', (e) => { e.target.value = formatExpiry(e.target.value); });
  cf.cardCvc.addEventListener('input', (e) => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4); });
  const details = () => ({ number: cf.cardNumber.value, expiry: cf.cardExpiry.value, cvc: cf.cardCvc.value, name: cf.cardName.value });
  cf.addEventListener('submit', async (e) => {
    e.preventDefault(); err.textContent = '';
    const btn = cf.querySelector('[data-testid="pay-now"]'); busy(btn, true, 'Authorising');
    const r = await store.pay(o.id, details());
    busy(btn, false);
    if (r.ok) return go(o.id);
    if (r.needs3DS) return openOtp(details);
    err.textContent = r.error;
  });
}

function openOtp(details) {
  const modal = $('#otp-modal'); const last = document.activeElement;
  modal.hidden = false; $('#otp').value = ''; $('#otp-err').textContent = ''; $('#otp').focus();
  const close = () => { modal.hidden = true; last?.focus(); cleanup(); };
  const submit = async (e) => {
    e.preventDefault();
    const btn = $('[data-testid="otp-submit"]'); busy(btn, true, 'Verifying');
    const r = await store.pay(id, { ...details(), otp: $('#otp').value.trim() });
    busy(btn, false);
    if (r.ok) return go(id);
    $('#otp-err').textContent = r.error || 'That code is not right.';
  };
  const key = (e) => { if (e.key === 'Escape') close(); };
  const cleanup = () => { $('#otp-form').removeEventListener('submit', submit); modal.removeEventListener('keydown', key); $('#otp-cancel').removeEventListener('click', close); };
  $('#otp-form').addEventListener('submit', submit);
  modal.addEventListener('keydown', key);
  $('#otp-cancel').addEventListener('click', close);
}

store.on(() => { /* currency toggle: re-render amounts */ const o = store.getOrder(id); if (o && o.status === 'awaiting_payment') { const side = $('.pay-side'); if (side) side.innerHTML = sideHtml(o); tick(o); } });
bindOnce();
render();
