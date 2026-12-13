import { createStore } from '/shared/commerce.js';
import { CATALOGUE, SAMPLES, SUB_DISCOUNT } from './data.js';

const img = (id) => `/assets/beauty/p-${id}.svg`;

// Visible catalogue + hidden variants the shared core prices directly:
//   <id>--sub   subscribe-and-save twin at 10% off (core has no per-option pricing)
//   sample-*    free samples (price 0) picked in the cart
const products = [
  ...CATALOGUE.map((p) => ({ ...p, image: img(p.id) })),
  ...CATALOGUE.filter((p) => p.sub).map((p) => ({
    ...p, id: `${p.id}--sub`, parent: p.id, hidden: true, subscription: true,
    name: `${p.name} (subscribe and save)`, price: Math.round((p.price * (1 - SUB_DISCOUNT)) / 1000) * 1000, image: img(p.id),
  })),
  ...SAMPLES.map((s) => ({ id: s.id, parent: s.of, name: s.name, price: 0, hidden: true, sample: true, category: 'sample', image: img(s.of) })),
];

export const store = createStore({
  id: 'beauty',
  orderPrefix: 'EMB',
  products,
  shipping: [
    { id: 'jne', label: 'JNE Reguler', carrier: 'JNE', price: 18000, eta: '2 to 4 working days', note: 'All of Indonesia' },
    { id: 'sicepat', label: 'SiCepat BEST', carrier: 'SiCepat', price: 24000, eta: 'Next day in Java and Bali', note: 'Major cities' },
    { id: 'gosend', label: 'GoSend Same Day', carrier: 'GoSend', price: 38000, eta: 'Today, order by 14.00', note: 'Jabodetabek and Bandung only' },
    { id: 'dhl', label: 'DHL Express', carrier: 'DHL', price: 420000, eta: '3 to 6 working days', note: 'International', intl: true },
  ],
  promos: {
    GLOW15: { type: 'pct', value: 0.15, label: '15% off your order' },
    EMBUN50: { type: 'flat', value: 50000, min: 400000, label: 'Rp50.000 off orders over Rp400.000' },
    HUJAN: { type: 'ship', value: 0, min: 250000, label: 'Free shipping over Rp250.000' },
  },
  taxRate: 0.11,
  fulfillmentLabels: { paid: 'Payment received', processing: 'Being prepared in Bandung', packed: 'Packed with your samples', shipped: 'With the courier', out_for_delivery: 'Out for delivery', delivered: 'Delivered' },
  payments: ['qris', 'gopay', 'ovo', 'dana', 'shopeepay', 'va_bca', 'va_mandiri', 'va_bni', 'va_bri', 'retail_alfamart', 'retail_indomaret', 'kredivo', 'akulaku', 'cod', 'card', 'paypal', 'apple_pay', 'google_pay', 'alipay', 'klarna', 'wire'],
});

export const visibleProducts = () => store.products.filter((p) => !p.hidden);
export const MAX_SAMPLES = 2;
export const imgFor = (p, options = {}) => (options.shade ? `/assets/beauty/p-buah-lip-tint-${options.shade.toLowerCase()}.svg` : p.image);
export const fmt = (n) => store.format(n);
