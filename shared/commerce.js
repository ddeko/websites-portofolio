// Shared commerce core: cart, totals, currency, payment catalog, simulated payment gateway,
// orders and post-order tracking. Front-end only: everything lives in localStorage.
// Each store builds its own UI on top of this; no styling here.

export const USD_RATE = 16000; // demo rate: 1 USD = Rp16.000

// ---------- payment catalog ----------
// kind decides the payment-page UI:
//  qr: show QR + countdown | va: virtual account number | ewallet: app approval sheet
//  retail: pay code at counter | card: card form (+3DS) | redirect: provider sheet
//  paylater: pick tenor | cod: no payment step | wire: SWIFT details + proof upload
export const PAYMENT_METHODS = [
  // Local (Indonesia)
  { id: 'qris', label: 'QRIS', group: 'local', kind: 'qr', note: 'Scan with any bank or e-wallet app', fee: 0.007, feeType: 'pct' },
  { id: 'gopay', label: 'GoPay', group: 'local', kind: 'ewallet', note: 'Approve in the Gojek app', fee: 0.02, feeType: 'pct' },
  { id: 'ovo', label: 'OVO', group: 'local', kind: 'ewallet', note: 'Push notification to your OVO number', fee: 0.02, feeType: 'pct' },
  { id: 'dana', label: 'DANA', group: 'local', kind: 'ewallet', note: 'Approve in the DANA app', fee: 0.015, feeType: 'pct' },
  { id: 'shopeepay', label: 'ShopeePay', group: 'local', kind: 'ewallet', note: 'Approve in the Shopee app', fee: 0.02, feeType: 'pct' },
  { id: 'va_bca', label: 'BCA Virtual Account', group: 'local', kind: 'va', bank: 'BCA', prefix: '39358', fee: 4000, feeType: 'flat' },
  { id: 'va_mandiri', label: 'Mandiri Virtual Account', group: 'local', kind: 'va', bank: 'Mandiri', prefix: '88608', fee: 4000, feeType: 'flat' },
  { id: 'va_bni', label: 'BNI Virtual Account', group: 'local', kind: 'va', bank: 'BNI', prefix: '8241', fee: 4000, feeType: 'flat' },
  { id: 'va_bri', label: 'BRI Virtual Account', group: 'local', kind: 'va', bank: 'BRI', prefix: '26215', fee: 4000, feeType: 'flat' },
  { id: 'retail_alfamart', label: 'Alfamart', group: 'local', kind: 'retail', note: 'Pay cash at any Alfamart counter', fee: 5000, feeType: 'flat' },
  { id: 'retail_indomaret', label: 'Indomaret', group: 'local', kind: 'retail', note: 'Pay cash at any Indomaret counter', fee: 5000, feeType: 'flat' },
  { id: 'kredivo', label: 'Kredivo PayLater', group: 'local', kind: 'paylater', tenors: [1, 3, 6, 12], interest: 0.026 },
  { id: 'akulaku', label: 'Akulaku PayLater', group: 'local', kind: 'paylater', tenors: [1, 3, 6, 9, 12], interest: 0.03 },
  { id: 'cod', label: 'Cash on delivery', group: 'local', kind: 'cod', note: 'Pay the courier in cash', fee: 0, feeType: 'flat', maxTotal: 5000000 },
  // Global
  { id: 'card', label: 'Credit / debit card', group: 'global', kind: 'card', note: 'Visa, Mastercard, Amex, JCB', fee: 0.029, feeType: 'pct' },
  { id: 'paypal', label: 'PayPal', group: 'global', kind: 'redirect', fee: 0.044, feeType: 'pct' },
  { id: 'apple_pay', label: 'Apple Pay', group: 'global', kind: 'redirect', fee: 0.029, feeType: 'pct' },
  { id: 'google_pay', label: 'Google Pay', group: 'global', kind: 'redirect', fee: 0.029, feeType: 'pct' },
  { id: 'alipay', label: 'Alipay+', group: 'global', kind: 'redirect', fee: 0.03, feeType: 'pct' },
  { id: 'klarna', label: 'Klarna (4 payments)', group: 'global', kind: 'paylater', tenors: [4], interest: 0 },
  { id: 'wire', label: 'International wire (SWIFT)', group: 'global', kind: 'wire', note: 'For B2B and large orders', fee: 0, feeType: 'flat' },
];

export const paymentMethod = (id) => PAYMENT_METHODS.find((m) => m.id === id);

// ---------- helpers ----------
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));

export function luhn(num) {
  const s = String(num).replace(/\D/g, '');
  if (s.length < 12) return false;
  let sum = 0;
  for (let i = 0; i < s.length; i++) {
    let d = +s[s.length - 1 - i];
    if (i % 2) { d *= 2; if (d > 9) d -= 9; }
    sum += d;
  }
  return sum % 10 === 0;
}
export function cardBrand(num) {
  const s = String(num).replace(/\D/g, '');
  if (/^4/.test(s)) return 'visa';
  if (/^(5[1-5]|2[2-7])/.test(s)) return 'mastercard';
  if (/^3[47]/.test(s)) return 'amex';
  if (/^35/.test(s)) return 'jcb';
  return 'card';
}
export const formatCardNumber = (v) => v.replace(/\D/g, '').slice(0, 19).replace(/(.{4})/g, '$1 ').trim();
export const formatExpiry = (v) => { const s = v.replace(/\D/g, '').slice(0, 4); return s.length > 2 ? `${s.slice(0, 2)}/${s.slice(2)}` : s; };
export function expiryValid(v) {
  const m = /^(\d{2})\/(\d{2})$/.exec(v || ''); if (!m) return false;
  const mm = +m[1], yy = 2000 + +m[2]; if (mm < 1 || mm > 12) return false;
  const now = new Date(); return yy > now.getFullYear() || (yy === now.getFullYear() && mm >= now.getMonth() + 1);
}

// Test cards (Stripe-style). Shown on the payment page so reviewers can try every path.
export const TEST_CARDS = {
  success: '4242 4242 4242 4242',
  threeDS: '4000 0027 6000 3184',
  declined: '4000 0000 0000 0002',
  otp: '123456',
};

// Seeded pseudo-QR (decorative, clearly labelled as demo). Returns an SVG string.
export function qrSvg(seed = 'demo', { size = 220, fg = '#000', bg = '#fff' } = {}) {
  const n = 29; let h = 2166136261;
  for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const rnd = () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296;
  const finder = (x, y) => [[0, 0], [n - 7, 0], [0, n - 7]].some(([fx, fy]) => x >= fx && x < fx + 7 && y >= fy && y < fy + 7);
  const finderOn = (x, y) => {
    for (const [fx, fy] of [[0, 0], [n - 7, 0], [0, n - 7]]) {
      const dx = x - fx, dy = y - fy;
      if (dx >= 0 && dx < 7 && dy >= 0 && dy < 7) return dx === 0 || dy === 0 || dx === 6 || dy === 6 || (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4);
    }
    return false;
  };
  let rects = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const on = finder(x, y) ? finderOn(x, y) : rnd() > 0.52;
    if (on) rects += `<rect x="${x}" y="${y}" width="1.02" height="1.02"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 ${n + 4} ${n + 4}" width="${size}" height="${size}" role="img" aria-label="Demo QRIS code"><rect x="-2" y="-2" width="${n + 4}" height="${n + 4}" fill="${bg}"/><g fill="${fg}">${rects}</g></svg>`;
}

const uid = (p) => `${p}-${Date.now().toString(36).toUpperCase().slice(-5)}${Math.random().toString(36).slice(2, 5).toUpperCase()}`;

// ---------- store factory ----------
/**
 * createStore({
 *   id: 'fashion',                    // localStorage namespace
 *   products: [{ id, name, price (IDR), image, images?, category?, options?: { size: ['S','M'], color: [...] }, moq?, tiers?: [{min, price}], stock? }],
 *   shipping: [{ id, label, price, eta, intl? }],
 *   promos: { CODE: { type: 'pct'|'flat'|'ship', value, min? } },
 *   taxRate: 0.11,                    // PPN 11%, set 0 to hide
 *   fulfillment: ['paid','processing','packed','shipped','out_for_delivery','delivered'], // custom pipeline labels via fulfillmentLabels
 *   fulfillmentLabels: { paid: 'Payment received', ... },
 *   deposit: 0.3                      // optional: B2B pays a share up front
 * })
 */
export function createStore(cfg) {
  const ns = `ps:${cfg.id}`;
  const listeners = new Set();
  const emit = () => listeners.forEach((fn) => fn(api));
  const fulfillment = cfg.fulfillment || ['paid', 'processing', 'packed', 'shipped', 'out_for_delivery', 'delivered'];
  const labels = {
    awaiting_payment: 'Awaiting payment', paid: 'Payment received', processing: 'Being prepared', packed: 'Packed',
    shipped: 'Shipped', out_for_delivery: 'Out for delivery', delivered: 'Delivered', cancelled: 'Cancelled',
    return_requested: 'Return requested', refunded: 'Refunded', ...(cfg.fulfillmentLabels || {}),
  };

  const getProduct = (id) => cfg.products.find((p) => String(p.id) === String(id));
  const unitPrice = (p, qty) => {
    if (!p.tiers?.length) return p.price;
    const t = [...p.tiers].sort((a, b) => b.min - a.min).find((t) => qty >= t.min);
    return t ? t.price : p.price;
  };

  // currency
  const currency = () => read(`${ns}:currency`, cfg.currency || 'IDR');
  const setCurrency = (c) => { write(`${ns}:currency`, c); emit(); };
  const format = (idr, cur = currency()) =>
    cur === 'USD'
      ? new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(idr / USD_RATE)
      : 'Rp' + new Intl.NumberFormat('id-ID').format(Math.round(idr));

  // cart
  const items = () => read(`${ns}:cart`, []);
  const save = (list) => { write(`${ns}:cart`, list); emit(); };
  const keyOf = (productId, options = {}) => `${productId}|${Object.entries(options).sort().map(([k, v]) => `${k}=${v}`).join(',')}`;
  const cart = {
    items: () => items().map((it) => {
      const p = getProduct(it.productId);
      return p ? { ...it, product: p, unitPrice: unitPrice(p, it.qty), lineTotal: unitPrice(p, it.qty) * it.qty } : null;
    }).filter(Boolean),
    add(productId, { qty, options = {}, note } = {}) {
      const p = getProduct(productId); if (!p) throw new Error(`Unknown product ${productId}`);
      const q = Math.max(qty ?? p.moq ?? 1, p.moq ?? 1);
      const list = items(); const key = keyOf(productId, options);
      const found = list.find((i) => i.key === key);
      if (found) found.qty += q; else list.push({ key, productId, qty: q, options, note });
      save(list); return key;
    },
    update(key, qty) {
      const list = items(); const it = list.find((i) => i.key === key); if (!it) return;
      const p = getProduct(it.productId); const min = p?.moq ?? 1;
      if (qty <= 0) return cart.remove(key);
      it.qty = Math.max(min, Math.floor(qty)); save(list);
    },
    remove(key) { save(items().filter((i) => i.key !== key)); },
    clear() { save([]); },
    count: () => items().reduce((n, i) => n + i.qty, 0),
    subtotal: () => cart.items().reduce((s, i) => s + i.lineTotal, 0),
  };

  // checkout draft (keeps form across reloads)
  const draft = () => read(`${ns}:draft`, {});
  const saveDraft = (d) => write(`${ns}:draft`, { ...draft(), ...d });

  function promo(code, subtotal) {
    const c = String(code || '').trim().toUpperCase(); const p = cfg.promos?.[c];
    if (!c) return { ok: false };
    if (!p) return { ok: false, error: 'This code is not valid.' };
    if (p.min && subtotal < p.min) return { ok: false, error: `Spend ${format(p.min)} to use this code.` };
    return { ok: true, code: c, ...p };
  }

  function totals({ shippingId, promoCode, paymentId, itemsList } = {}) {
    const list = itemsList || cart.items();
    const subtotal = list.reduce((s, i) => s + i.lineTotal, 0);
    const ship = cfg.shipping?.find((s) => s.id === shippingId) || null;
    let shipping = ship ? ship.price : 0;
    const pr = promo(promoCode, subtotal);
    let discount = 0;
    if (pr.ok) {
      if (pr.type === 'pct') discount = Math.round(subtotal * pr.value);
      else if (pr.type === 'flat') discount = Math.min(subtotal, pr.value);
      else if (pr.type === 'ship') { discount = shipping; }
    }
    const taxRate = cfg.taxRate ?? 0.11;
    const tax = Math.round((subtotal - (pr.ok && pr.type !== 'ship' ? discount : 0)) * taxRate);
    const pre = subtotal - discount + shipping + tax;
    const m = paymentMethod(paymentId);
    const fee = !m ? 0 : m.feeType === 'pct' ? Math.round(pre * m.fee) : (m.fee || 0);
    const total = pre + fee;
    const deposit = cfg.deposit ? Math.round(total * cfg.deposit) : null;
    return { subtotal, discount, shipping, tax, taxRate, fee, total, dueNow: deposit ?? total, deposit, promo: pr, shippingOption: ship };
  }

  // orders
  const orders = () => read(`${ns}:orders`, []);
  const saveOrders = (list) => { write(`${ns}:orders`, list); emit(); };
  const getOrder = (id) => orders().find((o) => o.id === id) || null;
  const patch = (id, fn) => { const list = orders(); const o = list.find((x) => x.id === id); if (!o) return null; fn(o); saveOrders(list); return o; };
  const log = (o, status, note) => { o.status = status; o.history.push({ status, label: labels[status] || status, at: new Date().toISOString(), note }); };

  /** customer: { name, email, phone, address, city, postal, country } */
  function placeOrder({ customer, shippingId, paymentId, promoCode, notes }) {
    const list = cart.items();
    if (!list.length) throw new Error('Your cart is empty.');
    const m = paymentMethod(paymentId); if (!m) throw new Error('Choose a payment method.');
    if (!customer?.name || !customer?.email) throw new Error('Name and email are required.');
    const t = totals({ shippingId, promoCode, paymentId });
    if (m.maxTotal && t.total > m.maxTotal) throw new Error(`${m.label} is available for orders up to ${format(m.maxTotal)}.`);
    const o = {
      id: uid((cfg.orderPrefix || cfg.id.slice(0, 3)).toUpperCase()),
      createdAt: new Date().toISOString(),
      currency: currency(),
      customer, notes, shippingId, paymentId, paymentLabel: m.label, paymentKind: m.kind,
      items: list.map(({ key, productId, qty, options, note, unitPrice, lineTotal, product }) => ({ key, productId, qty, options, note, unitPrice, lineTotal, name: product.name, image: product.image })),
      totals: t,
      expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
      payment: { method: m.id },
      history: [],
      tracking: null,
    };
    if (m.kind === 'va') o.payment.vaNumber = m.prefix + String(Date.now()).slice(-(16 - m.prefix.length)).padStart(16 - m.prefix.length, '0');
    if (m.kind === 'retail') o.payment.payCode = 'PS' + String(Date.now()).slice(-10);
    if (m.kind === 'wire') o.payment.reference = o.id;
    log(o, 'awaiting_payment');
    if (m.kind === 'cod') { o.payment.status = 'cod'; log(o, fulfillment[1] || 'processing', 'Cash on delivery confirmed'); }
    saveOrders([o, ...orders()]);
    cart.clear();
    write(`${ns}:last`, o.id);
    return o;
  }

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  /**
   * Simulated gateway. details for card: { number, expiry, cvc, name, otp? }
   * Resolves { ok, order } or { ok:false, error, needs3DS? }.
   */
  async function pay(orderId, details = {}) {
    const o = getOrder(orderId); if (!o) return { ok: false, error: 'Order not found.' };
    if (o.status !== 'awaiting_payment') return { ok: true, order: o };
    if (new Date(o.expiresAt) < new Date() && o.paymentKind !== 'wire') return { ok: false, error: 'This payment has expired. Choose a method again.' };
    await sleep(details.instant ? 0 : 900);
    if (o.paymentKind === 'card') {
      const num = String(details.number || '').replace(/\D/g, '');
      if (!luhn(num)) return { ok: false, error: 'Check the card number.' };
      if (!expiryValid(details.expiry)) return { ok: false, error: 'Check the expiry date.' };
      if (!/^\d{3,4}$/.test(details.cvc || '')) return { ok: false, error: 'Check the security code.' };
      if (num === TEST_CARDS.declined.replace(/\s/g, '')) return { ok: false, error: 'Your bank declined this card. Try another card or method.' };
      if (num === TEST_CARDS.threeDS.replace(/\s/g, '') && details.otp !== TEST_CARDS.otp) return { ok: false, needs3DS: true, error: details.otp ? 'That code is not right.' : '' };
      o.payment.card = { brand: cardBrand(num), last4: num.slice(-4) };
    }
    if (o.paymentKind === 'paylater') o.payment.tenor = details.tenor;
    const updated = patch(orderId, (x) => {
      x.payment = { ...x.payment, ...o.payment, status: 'paid', paidAt: new Date().toISOString() };
      log(x, 'paid', cfg.deposit ? `Deposit of ${format(x.totals.dueNow)} received` : undefined);
    });
    return { ok: true, order: updated };
  }

  function advance(orderId) {
    return patch(orderId, (o) => {
      const i = fulfillment.indexOf(o.status);
      if (i < 0 || i >= fulfillment.length - 1) return;
      const next = fulfillment[i + 1];
      if (next === 'shipped' || (!o.tracking && i + 1 >= fulfillment.indexOf('shipped'))) {
        const ship = cfg.shipping?.find((s) => s.id === o.shippingId);
        o.tracking = o.tracking || { carrier: ship?.carrier || ship?.label || 'Courier', number: 'JP' + String(Date.now()).slice(-10) };
      }
      log(o, next);
    });
  }
  const cancel = (orderId, reason) => patch(orderId, (o) => {
    if (!['awaiting_payment', 'paid', fulfillment[1]].includes(o.status)) return;
    if (o.payment.status === 'paid') o.payment.refund = 'Refund to original method in 3 to 7 working days';
    log(o, 'cancelled', reason);
  });
  const requestReturn = (orderId, { reason, items: keys } = {}) => patch(orderId, (o) => {
    if (o.status !== 'delivered') return; o.returnRequest = { reason, items: keys, at: new Date().toISOString() }; log(o, 'return_requested', reason);
  });
  const rate = (orderId, stars, comment) => patch(orderId, (o) => { o.review = { stars, comment, at: new Date().toISOString() }; });
  const reorder = (orderId) => { const o = getOrder(orderId); o?.items.forEach((i) => getProduct(i.productId) && cart.add(i.productId, { qty: i.qty, options: i.options })); };
  const changeMethod = (orderId, paymentId) => patch(orderId, (o) => {
    const m = paymentMethod(paymentId); if (!m || o.status !== 'awaiting_payment') return;
    Object.assign(o, { paymentId, paymentLabel: m.label, paymentKind: m.kind, expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString() });
    o.payment = { method: m.id };
    if (m.kind === 'va') o.payment.vaNumber = m.prefix + String(Date.now()).slice(-(16 - m.prefix.length)).padStart(16 - m.prefix.length, '0');
    if (m.kind === 'retail') o.payment.payCode = 'PS' + String(Date.now()).slice(-10);
    if (m.kind === 'wire') o.payment.reference = o.id;
    // recompute totals so the new method's fee replaces the old one
    o.totals = totals({ shippingId: o.shippingId, promoCode: o.totals.promo?.code, paymentId, itemsList: o.items });
  });

  const api = {
    id: cfg.id, config: cfg, products: cfg.products, shipping: cfg.shipping || [], getProduct, unitPrice,
    currency, setCurrency, format, cart, draft, saveDraft, promo, totals,
    paymentMethods: (filter = {}) => PAYMENT_METHODS.filter((m) => (!filter.group || m.group === filter.group) && (!cfg.payments || cfg.payments.includes(m.id))),
    orders, getOrder, lastOrderId: () => read(`${ns}:last`, null), placeOrder, pay, advance, cancel, requestReturn, rate, reorder, changeMethod,
    statusLabel: (s) => labels[s] || s, fulfillment, labels,
    on(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  };
  // keep tabs in sync
  window.addEventListener('storage', (e) => { if (e.key?.startsWith(ns)) emit(); });
  return api;
}

// URL helper
export const param = (k) => new URLSearchParams(location.search).get(k);
