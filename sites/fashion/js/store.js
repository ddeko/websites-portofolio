import { createStore } from '/shared/commerce.js';

const A = (id) => `/assets/fashion/${id}.jpg`;
const S = (id) => `/assets/fashion/${id}-s.jpg`;

export const COLORS = {
  Aspal: '#141414', Semen: '#9a9a94', Kapur: '#ecebe4', Seng: '#2233ff', Tanah: '#6b5846', Hujan: '#5b6670', Indigo: '#27324d',
};

export const CATEGORIES = [
  { id: 'outerwear', label: 'Outerwear' },
  { id: 'shirts', label: 'Shirts' },
  { id: 'trousers', label: 'Trousers' },
  { id: 'knitwear', label: 'Knitwear' },
  { id: 'modest', label: 'Modest' },
  { id: 'accessories', label: 'Accessories' },
];

export const SIZES = ['XS', 'S', 'M', 'L', 'XL'];

// stock per size: 0 = sold out, 1-3 = low
const P = (o) => ({ ...o, image: S(o.photo), images: [A(o.photo)], options: { size: Object.keys(o.stockBySize), color: o.colors } });

export const PRODUCTS = [
  P({ id: 'parka-hujan', sku: 'BLK-OW-01', name: 'Parka Hujan', en: 'Rain parka', category: 'outerwear', price: 2450000, photo: 669,
    colors: ['Aspal', 'Semen', 'Seng'], stockBySize: { XS: 2, S: 6, M: 9, L: 4, XL: 0 },
    fabric: 'Waxed cotton canvas, 320 gsm. Recycled polyester mesh lining.', madeIn: 'Bandung, West Java', fit: 'Boxy, drops 6 cm below the hip.',
    blurb: 'Built for the four o’clock downpour. Storm hood that folds into the collar, taped seams, two hand-warmer pockets deep enough for a phone and a KRL card.',
    care: 'Wipe clean. Re-wax once a season. Do not machine wash.', look: ['celana-lebar', 'kupluk-rib', 'hoodie-rajut'], featured: 1 }),
  P({ id: 'puffer-kota', sku: 'BLK-OW-02', name: 'Puffer Kota', en: 'City puffer', category: 'outerwear', price: 2900000, photo: 883,
    colors: ['Aspal', 'Hujan'], stockBySize: { XS: 0, S: 3, M: 5, L: 2, XL: 1 },
    fabric: 'Ripstop nylon shell. Recycled synthetic fill, 120 g.', madeIn: 'Cakung, East Jakarta', fit: 'Regular, cropped at the waist.',
    blurb: 'For air-conditioned offices, overnight buses and the trip to Bandung in July. Packs into its own chest pocket.',
    care: 'Machine wash cold, gentle. Tumble dry low with two clean tennis balls.', look: ['jeans-lurus', 'kemeja-poplin'], featured: 4 }),
  P({ id: 'mantel-blok', sku: 'BLK-OW-03', name: 'Mantel Blok', en: 'Long coat', category: 'outerwear', price: 2750000, photo: 1005,
    colors: ['Tanah', 'Aspal'], stockBySize: { XS: 1, S: 2, M: 0, L: 3, XL: 2 },
    fabric: 'Wool and recycled polyester blend, 60/40, 480 gsm.', madeIn: 'Bandung, West Java', fit: 'Relaxed, below the knee.',
    blurb: 'A long single-breasted coat with dropped shoulders and a hidden placket. Made for travel north of the equator.',
    care: 'Dry clean only. Brush after wear.', look: ['kardigan-rajut', 'celana-lebar', 'selendang-tenun'], featured: 7 }),
  P({ id: 'kemeja-poplin', sku: 'BLK-SH-01', name: 'Kemeja Poplin', en: 'Poplin shirt', category: 'shirts', price: 690000, photo: 856,
    colors: ['Kapur', 'Aspal', 'Seng'], stockBySize: { XS: 8, S: 12, M: 14, L: 9, XL: 6 },
    fabric: 'Cotton poplin, 120 gsm, from a mill in Pekalongan.', madeIn: 'Jakarta Selatan', fit: 'Straight, long back hem.',
    blurb: 'The shirt that works under a coat or on its own at 34 degrees. Concealed button-down collar, one chest pocket, mother-of-pearl buttons.',
    care: 'Machine wash 30. Line dry. Iron damp.', look: ['celana-lebar', 'mantel-blok'], featured: 2 }),
  P({ id: 'blus-kerah', sku: 'BLK-SH-02', name: 'Blus Kerah Bundar', en: 'Round-collar blouse', category: 'shirts', price: 620000, photo: 832,
    colors: ['Kapur', 'Semen'], stockBySize: { XS: 3, S: 5, M: 7, L: 4, XL: 2 },
    fabric: 'Viscose crepe, 110 gsm.', madeIn: 'Jakarta Selatan', fit: 'Relaxed, hip length.',
    blurb: 'A soft blouse with a round collar and a covered placket. Long cuffs close with two buttons so the sleeve stays put.',
    care: 'Hand wash cold. Dry flat in the shade.', look: ['tunik-panjang', 'selendang-tenun'], featured: 8 }),
  P({ id: 'celana-lebar', sku: 'BLK-TR-01', name: 'Celana Lebar', en: 'Wide trousers', category: 'trousers', price: 890000, photo: 662,
    colors: ['Aspal', 'Semen', 'Tanah'], stockBySize: { XS: 4, S: 7, M: 2, L: 6, XL: 3 },
    fabric: 'Tencel twill, 260 gsm.', madeIn: 'Solo, Central Java', fit: 'High rise, wide leg, full length.',
    blurb: 'Pleated wide-leg trousers with a half-elastic back waist. Cool enough for the commute, sharp enough for the meeting after it.',
    care: 'Machine wash 30, inside out. Hang to dry.', look: ['kemeja-poplin', 'parka-hujan'], featured: 3 }),
  P({ id: 'jeans-lurus', sku: 'BLK-TR-02', name: 'Jeans Lurus', en: 'Straight jeans', category: 'trousers', price: 950000, photo: 455,
    colors: ['Indigo', 'Aspal'], stockBySize: { XS: 2, S: 4, M: 6, L: 5, XL: 0 },
    fabric: '13.5 oz selvedge denim, woven in Central Java.', madeIn: 'Tegal, Central Java', fit: 'Mid rise, straight leg.',
    blurb: 'Raw selvedge that softens in about a month of daily wear. Chain-stitched hem, copper rivets, a hidden coin pocket.',
    care: 'Wash rarely, cold, inside out.', look: ['puffer-kota', 'kupluk-rib'], featured: 6 }),
  P({ id: 'kardigan-rajut', sku: 'BLK-KN-01', name: 'Kardigan Rajut', en: 'Knit cardigan', category: 'knitwear', price: 1150000, photo: 91,
    colors: ['Aspal', 'Semen'], stockBySize: { XS: 2, S: 3, M: 3, L: 1, XL: 1 },
    fabric: 'Cotton and linen, 70/30, 7 gauge.', madeIn: 'Solo, Central Java', fit: 'Oversized, ribbed cuffs.',
    blurb: 'A heavy-gauge cardigan in cotton and linen so it breathes in the tropics. Horn buttons, two patch pockets.',
    care: 'Hand wash cold. Dry flat. Never hang.', look: ['blus-kerah', 'celana-lebar'], featured: 5 }),
  P({ id: 'hoodie-rajut', sku: 'BLK-KN-02', name: 'Hoodie Rajut', en: 'Knit hoodie', category: 'knitwear', price: 980000, photo: 338,
    colors: ['Semen', 'Aspal', 'Seng'], stockBySize: { XS: 5, S: 8, M: 10, L: 7, XL: 4 },
    fabric: 'Organic cotton waffle knit, 12 gauge.', madeIn: 'Bandung, West Java', fit: 'Regular, slightly cropped.',
    blurb: 'A waffle-knit hoodie for early ojek rides and late trains. Double-layer hood, no drawcords to snag.',
    care: 'Machine wash 30, wool cycle. Dry flat.', look: ['jeans-lurus', 'parka-hujan'], featured: 9 }),
  P({ id: 'tunik-panjang', sku: 'BLK-MD-01', name: 'Tunik Panjang', en: 'Long tunic', category: 'modest', price: 1350000, photo: 786,
    colors: ['Aspal', 'Hujan', 'Kapur'], stockBySize: { XS: 3, S: 6, M: 8, L: 6, XL: 5 },
    fabric: 'Cotton voile double layer, 140 gsm. Opaque.', madeIn: 'Jakarta Selatan', fit: 'Loose, ankle length, full sleeve.',
    blurb: 'An ankle-length tunic with side slits to the knee, deep pockets and a stand collar that sits well under a hijab.',
    care: 'Machine wash 30. Line dry in the shade.', look: ['selendang-tenun', 'celana-lebar'], featured: 10 }),
  P({ id: 'selendang-tenun', sku: 'BLK-MD-02', name: 'Selendang Tenun', en: 'Woven stole', category: 'modest', price: 450000, photo: 758,
    colors: ['Semen', 'Tanah'], stockBySize: { 'One size': 14 },
    fabric: 'Handwoven cotton, 70 x 200 cm.', madeIn: 'Woven in Troso, Jepara', fit: 'Works as a hijab, a scarf or a shoulder wrap.',
    blurb: 'Handwoven on a non-machine loom in Troso. Each stole has slight irregularities in the weave; they are the point.',
    care: 'Hand wash cold. Press on low.', look: ['tunik-panjang', 'mantel-blok'], featured: 11 }),
  P({ id: 'kupluk-rib', sku: 'BLK-AC-01', name: 'Kupluk Rib', en: 'Rib beanie', category: 'accessories', price: 450000, photo: 823,
    colors: ['Aspal', 'Seng', 'Semen'], stockBySize: { 'One size': 2 },
    fabric: 'Merino and cotton, 50/50, 2x2 rib.', madeIn: 'Bandung, West Java', fit: 'Turn-up cuff, fits most heads.',
    blurb: 'The one thing you need in Lembang at night. Low stock until the next run of 60 lands in January.',
    care: 'Hand wash cold. Dry flat.', look: ['parka-hujan', 'hoodie-rajut'], featured: 12 }),
];

export const stockOf = (p, size) => p.stockBySize[size] ?? 0;
export const totalStock = (p) => Object.values(p.stockBySize).reduce((a, b) => a + b, 0);
export const stockState = (n) => (n <= 0 ? { key: 'out', label: 'Sold out' } : n <= 3 ? { key: 'low', label: `Low: ${n} left` } : { key: 'in', label: 'In stock' });
export const firstAvailableSize = (p) => Object.keys(p.stockBySize).find((s) => p.stockBySize[s] > 0);

export const SHIPPING = [
  { id: 'jne', label: 'JNE Reguler', carrier: 'JNE', price: 22000, eta: '2 to 3 working days' },
  { id: 'sicepat', label: 'SiCepat BEST', carrier: 'SiCepat', price: 28000, eta: '1 to 2 working days' },
  { id: 'gosend', label: 'GoSend Instant', carrier: 'GoSend', price: 45000, eta: 'Within 3 hours, Jakarta only' },
  { id: 'dhl', label: 'DHL Express Worldwide', carrier: 'DHL', price: 650000, eta: '3 to 5 working days', intl: true },
];

export const PROMOS = {
  WELCOME10: { type: 'pct', value: 0.1, label: '10% off your first order' },
  ONGKIR: { type: 'ship', value: 0, min: 1000000, label: 'Free shipping over Rp1.000.000' },
  BLOK50: { type: 'flat', value: 50000, min: 750000, label: 'Rp50.000 off over Rp750.000' },
};

export const LOOKS = [
  { n: '01', photo: 22, title: 'Crossing Jl. Sudirman at 07.40', pieces: ['parka-hujan', 'celana-lebar', 'kupluk-rib'] },
  { n: '02', photo: 1027, title: 'Blok M, after the rain', pieces: ['blus-kerah', 'selendang-tenun'] },
  { n: '03', photo: 473, title: 'Ferry to Pulau Seribu', pieces: ['mantel-blok', 'jeans-lurus'] },
  { n: '04', photo: 604, title: 'Kemang, Sunday', pieces: ['kardigan-rajut', 'jeans-lurus'] },
];

export const store = createStore({
  id: 'fashion',
  orderPrefix: 'BLK',
  products: PRODUCTS,
  shipping: SHIPPING,
  promos: PROMOS,
  taxRate: 0.11,
  payments: ['qris', 'gopay', 'ovo', 'dana', 'shopeepay', 'va_bca', 'va_mandiri', 'va_bni', 'va_bri', 'retail_alfamart', 'retail_indomaret',
    'kredivo', 'akulaku', 'cod', 'card', 'paypal', 'apple_pay', 'google_pay', 'alipay', 'klarna', 'wire'],
  fulfillmentLabels: { processing: 'Being checked and pressed', packed: 'Packed at Blok M', out_for_delivery: 'Out for delivery' },
});
