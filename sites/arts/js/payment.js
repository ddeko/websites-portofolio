import { initPage, art, money, $, $$, esc, store, param, qrSvg, TEST_CARDS, formatCardNumber, formatExpiry, cardBrand, paymentMethod, orderTotals } from './ui.js';
import { artistOf, workById, GALLERY } from './data.js';

initPage('cart');
const id = param('order');
const box = $('#pay');
let timer = null;

const group4 = (s) => String(s).replace(/(.{4})/g, '$1 ').trim();
const VA_STEPS = {
  atm: ['Insert your card and enter your PIN.', 'Choose Other transactions, then Transfer, then Virtual account.', 'Enter the virtual account number above.', 'Check that the name reads Galeri Sela and the amount matches, then confirm.'],
  mobile: ['Open your bank app and log in.', 'Choose Transfer, then Virtual account.', 'Paste the number above. The amount fills in by itself.', 'Confirm with your PIN. The gallery is notified within a minute.'],
  internet: ['Log in to internet banking.', 'Open Payments, then Virtual account.', 'Enter the number and confirm with your token.'],
};

function render() {
  clearInterval(timer);
  const o = store.getOrder(id);
  if (!o) {
    box.innerHTML = `<div class="empty"><p class="serif" style="font-size:var(--t-l)">We could not find that order.</p><p class="muted">It may have been placed on another device.</p><p><a class="btn" href="orders.html"><span>Your orders</span></a></p></div>`;
    return;
  }
  if (o.status !== 'awaiting_payment') { location.replace(`order.html?id=${o.id}`); return; }
  const m = paymentMethod(o.paymentId); const t = orderTotals(o);
  const methods = store.paymentMethods();
  const opt = (g, title) => `<optgroup label="${title}">${methods.filter((x) => x.group === g).map((x) => `<option value="${x.id}"${x.id === o.paymentId ? ' selected' : ''}>${esc(x.label)}</option>`).join('')}</optgroup>`;
  const demo = (label = 'Simulate payment (demo)') => `<div class="demo"><span class="demo__tag">Demo</span><p class="small muted">No real money moves on this site. Use this to act as the payment provider.</p>
    <button type="button" class="btn" data-testid="simulate-paid"><span>${label}</span></button></div>`;

  let panel = '';
  switch (m.kind) {
    case 'qr': panel = `<h2>Scan to pay with QRIS</h2><p class="small muted">Open any Indonesian bank or e-wallet app and scan. The amount is filled in for you.</p>
      <div class="qr" data-testid="qr-code">${qrSvg(o.id, { fg: '#141414' })}</div>
      <ol class="steps-list" style="margin-top:1rem"><li>Scan the code with your app.</li><li>Check the merchant reads Galeri Sela.</li><li>Confirm with your PIN.</li></ol>${demo()}`; break;
    case 'va': panel = `<h2>${esc(m.bank)} virtual account</h2><p class="small muted">Transfer the exact amount to this number. It only works for this order.</p>
      <p class="vanum" data-testid="va-number">${group4(o.payment.vaNumber)}</p>
      <button type="button" class="btn btn--ghost" data-copy="${o.payment.vaNumber}"><span>Copy number</span></button>
      <div class="tabs" role="group" aria-label="How to pay">${Object.keys(VA_STEPS).map((k, i) => `<button type="button" class="chip" data-steps="${k}" aria-pressed="${!i}">${{ atm: 'ATM', mobile: 'm-banking', internet: 'Internet banking' }[k]}</button>`).join('')}</div>
      <ol class="steps-list" id="va-steps">${VA_STEPS.atm.map((s) => `<li>${s}</li>`).join('')}</ol>${demo()}`; break;
    case 'ewallet': panel = `<h2>Pay with ${esc(m.label)}</h2><p class="small muted">${esc(m.note)}. We send a payment request to the number below.</p>
      <div class="field" style="max-width:20rem"><label for="ew-phone">${esc(m.label)} number</label><input id="ew-phone" type="tel" value="${esc(o.customer.phone)}"></div>
      <button type="button" class="btn btn--ghost" data-send><span>Send payment request</span></button>
      <p class="small" id="ew-status" aria-live="polite"></p>${demo('Simulate approval in the app (demo)')}`; break;
    case 'retail': panel = `<h2>Pay at ${esc(m.label)}</h2><p class="small muted">${esc(m.note)}. Show this code to the cashier.</p>
      <p class="vanum">${group4(o.payment.payCode)}</p>
      <ol class="steps-list"><li>Tell the cashier you want to pay Galeri Sela.</li><li>Show the payment code above.</li><li>Pay the exact amount in cash and keep the receipt.</li><li>Counter limits apply; for large amounts we suggest a virtual account.</li></ol>${demo()}`; break;
    case 'card': panel = `<h2>Card details</h2><p class="small muted">Visa, Mastercard, Amex and JCB. Secured with 3D Secure.</p>
      <form id="cardform" novalidate>
        <div class="field cardnum"><label for="c-num">Card number</label><input id="c-num" name="cardNumber" inputmode="numeric" autocomplete="cc-number" placeholder="1234 5678 9012 3456"><span class="brand-tag" id="brand" aria-live="polite"></span></div>
        <div class="fgrid"><div class="field"><label for="c-exp">Expiry</label><input id="c-exp" name="cardExpiry" inputmode="numeric" autocomplete="cc-exp" placeholder="MM/YY"></div>
        <div class="field"><label for="c-cvc">Security code</label><input id="c-cvc" name="cardCvc" inputmode="numeric" autocomplete="cc-csc" maxlength="4" placeholder="123"></div></div>
        <div class="field"><label for="c-name">Name on card</label><input id="c-name" name="cardName" autocomplete="cc-name" value="${esc(o.customer.name)}"></div>
        <button class="btn btn--wide" type="submit" data-testid="pay-now"><span>Pay ${store.format(t.dueNow)}</span></button>
      </form>
      <div class="testcards"><strong>Demo test cards.</strong> Any future expiry and any 3 digit code.<br>Success <code>${TEST_CARDS.success}</code><br>3D Secure <code>${TEST_CARDS.threeDS}</code>, code <code>${TEST_CARDS.otp}</code><br>Declined <code>${TEST_CARDS.declined}</code></div>`; break;
    case 'redirect': panel = `<h2>Continue with ${esc(m.label)}</h2><p class="small muted">You approve the payment on ${esc(m.label)}, then come back here.</p>
      <button type="button" class="btn btn--ghost" data-sheet><span>Open ${esc(m.label)}</span></button>
      <div class="sheet" id="sheet" hidden><p><strong>${esc(m.label)}</strong> (demo sheet)</p><p class="small">Pay Galeri Sela ${money(t.dueNow)} for order ${esc(o.id)}.</p></div>${demo()}`; break;
    case 'paylater': {
      const months = (n) => Math.round((t.dueNow * (1 + (m.interest || 0) * n)) / n);
      panel = `<h2>${esc(m.label)}</h2><p class="small muted">Choose how many months. The first instalment is due 30 days after approval.</p>
      <fieldset class="opt" style="margin-top:1rem"><legend>Tenor</legend><div class="tenors">${m.tenors.map((n, i) => `<label class="radio" style="grid-template-columns:auto 1fr"><input type="radio" name="tenor" value="${n}"${i === Math.min(1, m.tenors.length - 1) ? ' checked' : ''}><span><strong>${n} ${n === 1 ? 'month' : m.id === 'klarna' ? 'payments' : 'months'}</strong><small>${money(months(n))} each</small></span></label>`).join('')}</div></fieldset>
      <p class="small muted">${m.interest ? `Interest ${(m.interest * 100).toFixed(1)}% a month, set by ${esc(m.label.split(' ')[0])}. Approval is subject to their checks.` : 'No interest. Approval is subject to Klarna checks.'}</p>${demo('Simulate approval (demo)')}`; break;
    }
    case 'wire': panel = `<h2>International wire</h2><p class="small muted">Send the amount in IDR or USD. Use the reference so we can match your transfer. Works are held for seven days.</p>
      <dl class="invoice" style="display:grid;grid-template-columns:9rem 1fr;gap:.4rem 1rem;margin:1rem 0">
        <dt class="muted">Beneficiary</dt><dd style="margin:0">PT Galeri Sela Yogyakarta (demo)</dd>
        <dt class="muted">Bank</dt><dd style="margin:0">Demo Bank Yogyakarta</dd>
        <dt class="muted">SWIFT</dt><dd style="margin:0" class="tnum">DEMOIDJA XXX</dd>
        <dt class="muted">Account</dt><dd style="margin:0" class="tnum">0000 1234 5678 (demo)</dd>
        <dt class="muted">Reference</dt><dd style="margin:0" class="tnum">${esc(o.payment.reference || o.id)}</dd></dl>
      <div class="field" style="max-width:24rem"><label for="proof">Upload the transfer slip (PDF or image)</label><input id="proof" type="file" accept="application/pdf,image/*"></div>
      <p class="small" id="proof-msg" aria-live="polite"></p>${demo('Simulate funds received (demo)')}`; break;
    default: panel = `<h2>${esc(m.label)}</h2>${demo()}`;
  }

  box.innerHTML = `<div class="paygrid-wrap">
    <section class="paybox" aria-labelledby="due-h">
      <div class="due"><div><h2 id="due-h" class="small muted" style="font-family:var(--sans);font-size:var(--t-s)">Amount due for ${esc(o.id)}</h2><p class="due__amt" style="margin:0">${money(t.dueNow)}</p></div>
        <p class="timer" id="timer" aria-live="off"></p></div>
      ${panel}
      <p class="pay-error" data-testid="pay-error" id="pay-error" aria-live="assertive"></p>
    </section>
    <aside class="summary" aria-labelledby="ord-h">
      <h2 id="ord-h">Order ${esc(o.id)}</h2>
      ${o.items.map((it) => { const w = workById(it.productId); return `<div class="sumrow"><span><i class="serif">${esc(it.name)}</i>${w ? `<br><span class="muted">${esc(artistOf(w).name)}</span>` : ''}</span>${money(it.lineTotal)}</div>`; }).join('')}
      <div class="sumrow"><span>Shipping, insured</span>${t.shipping ? money(t.shipping) : '<span>Free</span>'}</div>
      ${t.discount ? `<div class="sumrow"><span>${esc(t.promo.code)}</span><span>−${money(t.discount)}</span></div>` : ''}
      <div class="sumrow"><span>PPN 11%</span>${money(t.tax)}</div>
      ${t.fee ? `<div class="sumrow"><span>${esc(m.label)} fee</span>${money(t.fee)}</div>` : ''}
      <div class="sumrow sumrow--total"><span>Total</span>${money(t.total)}</div>
      <div class="field" style="margin-top:1.5rem"><label for="switch">Pay another way</label><select id="switch">${opt('local', 'Local (Indonesia)')}${opt('global', 'Global')}</select></div>
      <p class="small muted">Changing the method restarts the timer.</p>
      <p class="small"><a class="ilink" href="order.html?id=${o.id}">View the order</a></p><p class="small"><a class="ilink" href="mailto:${GALLERY.email}?subject=${encodeURIComponent(`Payment for ${o.id}`)}">Ask the gallery</a></p>
    </aside></div>`;

  wire(o, m);
  tick(o);
  timer = setInterval(() => tick(o), 1000);
}

function tick(o) {
  const el = $('#timer'); if (!el) return;
  if (o.paymentKind === 'wire') { el.textContent = 'Held for 7 days'; return; }
  const ms = new Date(o.expiresAt) - Date.now();
  if (ms <= 0) {
    clearInterval(timer);
    el.textContent = 'Expired'; el.classList.add('is-low');
    $('#pay-error').textContent = 'This payment window has closed. Choose a method on the right to start a new one.';
    $$('[data-testid="simulate-paid"], [data-testid="pay-now"]').forEach((b) => { b.disabled = true; });
    return;
  }
  const s = Math.floor(ms / 1000);
  el.textContent = `Pay within ${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  el.classList.toggle('is-low', s < 120);
}

async function finish(o, details) {
  const err = $('#pay-error'); err.textContent = '';
  const r = await store.pay(o.id, details);
  if (r.ok) { location.href = `order.html?id=${o.id}`; return r; }
  if (!r.needs3DS) err.textContent = r.error;
  return r;
}

function busy(btn, on, text) {
  btn.disabled = on;
  btn.querySelector('span').innerHTML = on ? `<span class="spinner" aria-hidden="true"></span> Processing` : text;
}

function wire(o, m) {
  $('#switch').addEventListener('change', (e) => { store.changeMethod(o.id, e.target.value); render(); });
  $('[data-copy]')?.addEventListener('click', async (e) => {
    const b = e.currentTarget;
    try { await navigator.clipboard.writeText(b.dataset.copy); b.querySelector('span').textContent = 'Copied'; } catch { b.querySelector('span').textContent = 'Select and copy the number'; }
  });
  $$('[data-steps]').forEach((b) => b.addEventListener('click', () => {
    $$('[data-steps]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    $('#va-steps').innerHTML = VA_STEPS[b.dataset.steps].map((s) => `<li>${s}</li>`).join('');
  }));
  $('[data-send]')?.addEventListener('click', () => { $('#ew-status').textContent = `Request sent to ${$('#ew-phone').value}. Approve it in the ${m.label} app.`; });
  $('[data-sheet]')?.addEventListener('click', () => { $('#sheet').hidden = false; });
  $('#proof')?.addEventListener('change', (e) => { const f = e.target.files[0]; $('#proof-msg').textContent = f ? `${f.name} attached. We check transfers within one working day.` : ''; });

  const sim = $('[data-testid="simulate-paid"]');
  sim?.addEventListener('click', async () => {
    const label = sim.querySelector('span').innerHTML; busy(sim, true);
    const tenor = $('input[name="tenor"]:checked')?.value;
    const r = await finish(o, tenor ? { tenor: +tenor } : {});
    if (!r.ok) busy(sim, false, label);
  });

  const form = $('#cardform'); if (!form) return;
  const num = $('#c-num'); const exp = $('#c-exp');
  num.addEventListener('input', () => { num.value = formatCardNumber(num.value); const b = cardBrand(num.value); $('#brand').textContent = num.value.length > 1 && b !== 'card' ? b : ''; });
  exp.addEventListener('input', () => { exp.value = formatExpiry(exp.value); });
  const details = () => ({ number: num.value, expiry: exp.value, cvc: $('#c-cvc').value.trim(), name: $('#c-name').value.trim() });
  const payBtn = $('[data-testid="pay-now"]'); const payLabel = payBtn.querySelector('span').innerHTML;
  form.addEventListener('submit', async (e) => {
    e.preventDefault(); busy(payBtn, true);
    const r = await finish(o, details());
    if (r.needs3DS) {
      const dlg = $('#tds'); $('#tds-err').textContent = ''; $('#otp').value = '';
      dlg.showModal(); $('#otp').focus();
      const tf = $('#tds-form');
      tf.onsubmit = async (ev) => {
        ev.preventDefault();
        const b = $('[data-testid="otp-submit"]'); const l = b.querySelector('span').innerHTML; busy(b, true);
        const r2 = await store.pay(o.id, { ...details(), otp: $('#otp').value.trim() });
        if (r2.ok) { dlg.close(); location.href = `order.html?id=${o.id}`; return; }
        busy(b, false, l); $('#tds-err').textContent = r2.error || 'That code is not right.';
      };
      $('[data-cancel]', tf).onclick = () => { dlg.close(); $('#pay-error').textContent = 'Payment cancelled at your bank. You can try again.'; };
    }
    if (!r.ok) busy(payBtn, false, payLabel);
  });
}

render();
