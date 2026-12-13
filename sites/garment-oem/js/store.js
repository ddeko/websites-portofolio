// Sandang Works: catalogue + store config. Prices are IDR per piece, ex. PPN.
import { createStore } from '/shared/commerce.js';

export const COLOURS = {
  'Optic white': '#F3F3EF', 'Jet black': '#1A1B1D', 'Navy': '#1F2A44', 'Heather grey': '#A3A6A8',
  'Olive drab': '#5C5F3F', 'Maroon': '#5F2027', 'Sand': '#CFC1A3', 'Khaki': '#A99B70',
  'Safety orange': '#E2621F', 'Royal blue': '#2747A8', 'Natural': '#E4DCC8',
};

const RUN = 'Assorted run S to XXL (1:2:3:2:1)';
const SIZES = [RUN, 'S only', 'M only', 'L only', 'XL only', 'XXL only'];

// size chart, cm, flat measurements for size M; each size grades +/- 2 cm chest, 2 cm length
export const CHART_BASE = {
  tee: { chest: 52, length: 72, sleeve: 20 }, heavy: { chest: 56, length: 71, sleeve: 23 },
  hoodie: { chest: 58, length: 70, sleeve: 62 }, polo: { chest: 53, length: 71, sleeve: 21 },
  shirt: { chest: 56, length: 76, sleeve: 61 }, uniform: { chest: 54, length: 75, sleeve: 60 },
  coverall: { chest: 60, length: 158, sleeve: 60 }, tote: { chest: 38, length: 42, sleeve: 0 },
};

const tiers = (mins, prices) => mins.map((min, i) => ({ min, price: prices[i] }));

export const PRODUCTS = [
  {
    id: 'kt-150', ref: 'KT-150', name: 'Combed 30s tee, 150 GSM', category: 'T-shirts', type: 'tee', gsm: 150,
    fabric: '100% combed cotton, 30s single jersey', price: 38500, moq: 48,
    tiers: tiers([48, 144, 480, 1200], [38500, 35500, 32900, 30500]),
    options: { colour: ['Optic white', 'Jet black', 'Navy', 'Heather grey', 'Maroon', 'Sand'], size: SIZES },
    lead: '3 to 5 working days from stock colours',
    blurb: 'The everyday merch tee. Light enough for print runs and event packs, finished with a 1×1 rib collar and a twin needle hem.',
    construction: ['1×1 rib collar, 2.2 cm', 'Shoulder tape, neck to shoulder', 'Side seams, 4 thread overlock (514)', 'Twin needle coverstitch hem, 2.5 cm (406)'],
    image: '/assets/garment-oem/755.jpg',
  },
  {
    id: 'kt-180', ref: 'KT-180', name: 'Combed 24s tee, 180 GSM', category: 'T-shirts', type: 'tee', gsm: 180,
    fabric: '100% combed cotton, 24s single jersey', price: 44500, moq: 48,
    tiers: tiers([48, 144, 480, 1200], [44500, 41000, 38200, 35800]),
    options: { colour: ['Jet black', 'Optic white', 'Navy', 'Olive drab', 'Heather grey', 'Royal blue'], size: SIZES },
    lead: '3 to 5 working days from stock colours',
    blurb: 'Our most ordered body. A denser 24s jersey that takes plastisol and DTF without show-through and keeps its shape after wash.',
    construction: ['1×1 rib collar, 2.5 cm', 'Shoulder tape, neck to shoulder', 'Side seams, 4 thread overlock (514)', 'Twin needle coverstitch hem, 2.5 cm (406)'],
    image: '/assets/garment-oem/755.jpg',
  },
  {
    id: 'kt-240', ref: 'KT-240', name: 'Heavyweight 16s tee, 240 GSM', category: 'T-shirts', type: 'heavy', gsm: 240,
    fabric: '100% combed cotton, 16s single jersey, compacted', price: 62000, moq: 48,
    tiers: tiers([48, 144, 480, 1200], [62000, 57500, 53900, 50500]),
    options: { colour: ['Jet black', 'Optic white', 'Sand', 'Olive drab', 'Heather grey'], size: SIZES },
    lead: '5 to 7 working days from stock colours',
    blurb: 'Boxy, dropped shoulder streetwear block on a compacted 16s jersey. Pre-shrunk to under 5% so your size chart holds.',
    construction: ['1×1 rib collar, 3 cm, double stitched', 'Dropped shoulder, taped', 'Side seams, 4 thread overlock (514)', 'Twin needle coverstitch hem, 3 cm (406)'],
    image: '/assets/garment-oem/755.jpg',
  },
  {
    id: 'fl-280', ref: 'FL-280', name: 'Cotton fleece hoodie, 280 GSM', category: 'Hoodies', type: 'hoodie', gsm: 280,
    fabric: 'CVC 60/40 brushed back fleece', price: 139000, moq: 24,
    tiers: tiers([24, 72, 240, 600], [139000, 129000, 121000, 114000]),
    options: { colour: ['Jet black', 'Heather grey', 'Navy', 'Olive drab', 'Sand'], size: SIZES },
    lead: '7 to 10 working days from stock colours',
    blurb: 'Two panel hood, kangaroo pocket and 2×2 rib cuffs. Brushed inside, flat outside, so chest prints and embroidery both sit clean.',
    construction: ['Two panel lined hood, flat drawcord', 'Kangaroo pocket, bartacked corners', '2×2 rib cuffs and waistband', 'Flatlock armholes (607)'],
    image: '/assets/garment-oem/755.jpg',
  },
  {
    id: 'pq-220', ref: 'PQ-220', name: 'CVC pique polo, 220 GSM', category: 'Polos', type: 'polo', gsm: 220,
    fabric: 'CVC 60/40 lacoste pique', price: 72000, moq: 36,
    tiers: tiers([36, 108, 360, 900], [72000, 66500, 62000, 58500]),
    options: { colour: ['Navy', 'Optic white', 'Jet black', 'Royal blue', 'Maroon'], size: SIZES },
    lead: '5 to 7 working days from stock colours',
    blurb: 'Company and event polo with a flat knit collar, three button placket and side vents. The pique hides embroidery backing well.',
    construction: ['Flat knit collar and cuffs', 'Three button placket, 2.5 cm', 'Side vents, 4 cm', 'Single needle topstitch (301)'],
    image: '/assets/garment-oem/758.jpg',
  },
  {
    id: 'dr-230', ref: 'DR-230', name: 'Cotton drill work shirt', category: 'Workwear', type: 'shirt', gsm: 230,
    fabric: 'American drill 20s, 100% cotton twill', price: 98000, moq: 24,
    tiers: tiers([24, 96, 300, 800], [98000, 91000, 85500, 80500]),
    options: { colour: ['Navy', 'Khaki', 'Jet black', 'Olive drab'], size: SIZES },
    lead: '10 to 14 working days',
    blurb: 'Long sleeve field shirt for site crews and workshops. Two flap pockets with pen slot, triple stitched main seams.',
    construction: ['Two flap chest pockets, pen slot left', 'Triple needle main seams (401)', 'Button cuffs, 6 cm', 'Back yoke with box pleat'],
    image: '/assets/garment-oem/758.jpg',
  },
  {
    id: 'cv-245', ref: 'CV-245', name: 'Drill coverall, reflective tape', category: 'Workwear', type: 'coverall', gsm: 245,
    fabric: 'American drill 16s, 100% cotton twill', price: 215000, moq: 12,
    tiers: tiers([12, 48, 150, 400], [215000, 199000, 187000, 176000]),
    options: { colour: ['Navy', 'Safety orange', 'Khaki', 'Jet black'], size: SIZES },
    lead: '14 to 18 working days',
    blurb: 'One piece coverall for plants and oil and gas contractors. Two way zip, 5 cm reflective tape at chest, arms and legs.',
    construction: ['Two way front zip, storm flap', '5 cm reflective tape, 4 bands', 'Elastic back waist', 'Bartacked stress points'],
    image: '/assets/garment-oem/758.jpg',
  },
  {
    id: 'ox-135', ref: 'OX-135', name: 'Oxford uniform shirt', category: 'Uniforms', type: 'uniform', gsm: 135,
    fabric: 'Oxford 40s, TC 65/35', price: 88000, moq: 24,
    tiers: tiers([24, 96, 300, 800], [88000, 82000, 77000, 72500]),
    options: { colour: ['Optic white', 'Royal blue', 'Navy', 'Heather grey'], size: SIZES },
    lead: '10 to 14 working days',
    blurb: 'Front office and school uniform shirt. Fused collar stays crisp through industrial laundering; one pocket for a name badge.',
    construction: ['Fused two piece collar', 'Single chest pocket', 'Single needle seams, 12 SPI (301)', 'Curved shirttail hem'],
    image: '/assets/garment-oem/758.jpg',
  },
  {
    id: 'cn-12', ref: 'CN-12', name: 'Canvas tote, 12 oz', category: 'Bags', type: 'tote', gsm: 400,
    fabric: '12 oz cotton canvas, natural', price: 26000, moq: 50,
    tiers: tiers([50, 200, 500, 1500], [26000, 23500, 21500, 19900]),
    options: { colour: ['Natural', 'Jet black', 'Navy'], size: ['One size, 38 × 42 cm'] },
    lead: '5 to 7 working days',
    blurb: 'Flat tote with 60 cm self handles, boxed bottom optional on OEM. Takes a 30 × 30 cm screen print on both faces.',
    construction: ['Self fabric handles, 60 cm', 'Bound inner seams', 'Box stitched handle joins', 'Bottom gusset optional (OEM)'],
    image: '/assets/garment-oem/758.jpg',
  },
  {
    id: 'pp-sample', ref: 'PP-01', name: 'Pre-production sample', category: 'Sampling', type: 'tee', gsm: 0,
    fabric: 'Your fabric choice', price: 650000, moq: 1,
    options: { garment: ['T-shirt', 'Hoodie', 'Polo', 'Work shirt', 'Coverall', 'Uniform shirt', 'Tote'], round: ['Proto, 2 pcs in size M'] },
    lead: '7 to 10 working days',
    blurb: 'One style, made from your tech pack or our block, in the fabric and decoration you specify. Credited against your bulk order.',
    construction: ['Pattern drafted or adjusted from your tech pack', 'Fit comments returned within 2 days', 'Credited in full on bulk order over 300 pcs', 'Ships by courier with a sealed reference'],
    image: '/assets/garment-oem/758.jpg', sample: true,
  },
];

export const PAYMENTS = ['qris', 'gopay', 'ovo', 'dana', 'shopeepay', 'va_bca', 'va_mandiri', 'va_bni', 'va_bri',
  'retail_alfamart', 'retail_indomaret', 'kredivo', 'akulaku', 'card', 'paypal', 'apple_pay', 'google_pay', 'alipay', 'klarna', 'wire'];

export const store = createStore({
  id: 'garment-oem',
  orderPrefix: 'SW',
  products: PRODUCTS,
  payments: PAYMENTS,
  shipping: [
    { id: 'jne_trucking', label: 'JNE Trucking (JTR)', carrier: 'JNE Trucking', price: 385000, eta: '4 to 8 working days, Java and Bali' },
    { id: 'cargo', label: 'Inter-island air cargo', carrier: 'Air cargo', price: 1250000, eta: '2 to 4 working days, all provinces' },
    { id: 'sea', label: 'Sea freight LCL, international', carrier: 'Sea freight LCL', price: 6400000, eta: '18 to 35 days port to port, FOB Tanjung Priok', intl: true },
    { id: 'pickup', label: 'Pickup at factory, Majalaya', carrier: 'Factory pickup', price: 0, eta: 'Ready the day QC passes' },
  ],
  promos: {
    FIRSTRUN: { type: 'pct', value: 0.05, min: 5000000 },
    FREIGHT: { type: 'ship', value: 0, min: 15000000 },
  },
  taxRate: 0.11,
  deposit: 0.3,
  fulfillment: ['paid', 'sampling', 'production', 'quality_check', 'shipped', 'delivered'],
  fulfillmentLabels: {
    paid: 'Deposit received', sampling: 'Sampling and approval', production: 'In production',
    quality_check: 'Quality check, AQL 2.5', shipped: 'Dispatched', delivered: 'Delivered',
  },
});

export const STAGE_NOTES = {
  awaiting_payment: 'We hold your line slot for 15 minutes while the deposit clears.',
  paid: 'Your 30% deposit is in. Fabric is reserved and a merchandiser is assigned.',
  sampling: 'A counter sample is cut and sewn for your approval before bulk.',
  production: 'Cutting, sewing and decoration on the line.',
  quality_check: 'Final inspection at AQL 2.5. The balance invoice is issued now.',
  shipped: 'Balance received and cartons handed to the carrier.',
  delivered: 'Cartons signed for at your address.',
};
