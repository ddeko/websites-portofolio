// Galeri Sela (fictional): artists, works, the current show and the store configuration.
// Everything here is a placeholder for a design portfolio. Prices are IDR.
import { createStore } from '/shared/commerce.js';

export const GALLERY = {
  name: 'Galeri Sela',
  city: 'Yogyakarta',
  address: 'Jl. Sela Merdu 12, Mantrijeron, Yogyakarta 55143',
  hours: 'Tuesday to Sunday, 10.00 to 18.00 WIB',
  email: 'collect@galerisela.example',
  whatsapp: '+62 812 0000 0012',
};

export const ARTISTS = [
  { id: 'rara', name: 'Rara Widyaningsih', born: 1988, place: 'Bantul', practice: 'Painting',
    bio: 'Rara paints the rice fields south of Yogyakarta in the weeks after planting, when the water still shows. She mixes rice paste into acrylic so the surface cracks a little as it dries, the way a paddy bund does.',
    quote: 'I paint the field the morning after rain, when it is half sky.' },
  { id: 'bayu', name: 'Bayu Prasetyo Aji', born: 1979, place: 'Magelang', practice: 'Painting and ink',
    bio: 'Bayu grew up with Merapi in the kitchen window. His oils are built in thin glazes over months; his ink studies on daluang bark paper are made in one sitting, one breath per line.',
    quote: 'The mountain is the only thing in the room that does not move, until it does.' },
  { id: 'sekar', name: 'Sekar Ayuningtyas', born: 1991, place: 'Imogiri', practice: 'Batik and textile',
    bio: 'Sekar trained in a batik tulis workshop in Imogiri before art school. She draws classical motifs, parang and kawung, at the scale of a wall, and dyes only with indigo and soga bark from her own garden.',
    quote: 'The canting is a pen that only draws with wax. You cannot erase, only dye over.' },
  { id: 'dimas', name: 'Dimas Harjanto', born: 1984, place: 'Malang', practice: 'Photography',
    bio: 'Dimas photographs volcanic landscapes in East Java before first light, on long exposures from the same tripod marks he has used for a decade. He prints every edition himself.',
    quote: 'I wait for the hour when the ash is still blue.' },
  { id: 'laksmi', name: 'Laksmi Pertiwi', born: 1995, place: 'Parangtritis', practice: 'Photography',
    bio: 'Laksmi lives two streets from the south coast. Her fog series is shot from the dunes in the dry season, when sea spray hangs over the beach until noon and the horizon disappears.',
    quote: 'Fog is the only time the sea is quiet enough to look at.' },
  { id: 'wulan', name: 'Wulan Sari', born: 1972, place: 'Kasongan', practice: 'Ceramics',
    bio: 'Wulan is a third generation potter from Kasongan. She burnishes local terracotta with river stones and, since 2010, glazes stoneware with ash collected from Merapi eruptions.',
    quote: 'Clay remembers every hand. Ash remembers the mountain.' },
];

// frame price per centimetre of perimeter
const FRAMES = [
  { id: 'none', label: 'Unframed', note: 'Ready to hang', rate: 0, color: null },
  { id: 'oak', label: 'Oak frame', note: '3 cm solid oak, museum glass for works on paper', rate: 7500, color: '#b98d5c' },
  { id: 'black', label: 'Black frame', note: '3 cm black stained ash', rate: 6000, color: '#161616' },
];
export { FRAMES };

/**
 * kind: painting | paper | textile | photo | ceramic
 * sizes: editions with their own dimensions, price and remaining count.
 * stock: for unique works, 1 available or 0 sold.
 */
export const WORKS = [
  { id: 'a01', artist: 'rara', title: 'Sawah sesudah hujan', en: 'Rice field after rain', year: 2025, kind: 'painting', medium: 'Acrylic and rice paste on canvas',
    image: '/assets/arts/a01.svg', w: 120, h: 150, unique: true, stock: 1, price: 48000000, framing: true,
    text: 'Fourteen bands of green, each a different week of the planting season. The pale strips are standing water catching the sky; Rara scrapes them back to the primer with a palette knife.' },
  { id: 'a02', artist: 'rara', title: 'Kemarau', en: 'Dry season', year: 2024, kind: 'painting', medium: 'Acrylic on canvas',
    image: '/assets/arts/a02.svg', w: 100, h: 100, unique: true, stock: 0, price: 36000000, framing: true,
    text: 'The same field in September, painted from memory in the studio. A single sun sits off centre where the irrigation channel used to shine.' },
  { id: 'a03', artist: 'bayu', title: 'Merapi, jam biru', en: 'Merapi, blue hour', year: 2025, kind: 'painting', medium: 'Oil on Belgian linen',
    image: '/assets/arts/a03.svg', w: 160, h: 110, unique: true, stock: 1, price: 85000000, framing: true,
    text: 'Painted over eleven months in thin glazes of Prussian blue and ultramarine. The village lights along the lower slope are single touches of Naples yellow.' },
  { id: 'a04', artist: 'bayu', title: 'Garis pantai, studi 7', en: 'Shoreline, study 7', year: 2026, kind: 'paper', medium: 'Sumi ink on daluang bark paper',
    image: '/assets/arts/a04.svg', w: 42, h: 56, unique: true, stock: 1, price: 14500000, framing: true,
    text: 'Nine lines drawn in one sitting at Baron beach, one breath each. Daluang is beaten from mulberry bark in Garut; its fibres pull the ink sideways.' },
  { id: 'a05', artist: 'sekar', title: 'Parang hujan', en: 'Rain parang', year: 2025, kind: 'textile', medium: 'Batik tulis, natural indigo and soga on primissima cotton',
    image: '/assets/arts/a05.svg', w: 105, h: 210, unique: true, stock: 1, price: 32000000, framing: true,
    text: 'The parang motif drawn entirely by hand with a canting over four months, then dyed eleven times. The fine crackle is wax breaking in the indigo bath, left in on purpose.' },
  { id: 'a06', artist: 'sekar', title: 'Kawung, malam', en: 'Kawung, night', year: 2026, kind: 'textile', medium: 'Batik cap and tulis, indigo on silk',
    image: '/assets/arts/a06.svg', w: 90, h: 90, unique: false, price: 12500000, framing: true,
    sizes: [{ id: 's', w: 90, h: 90, edition: 8, left: 5, price: 12500000 }],
    text: 'Stamped with a copper cap Sekar commissioned from a Solo workshop, then finished by hand. Each of the eight is dyed separately, so the night blue differs from one to the next.' },
  { id: 'a07', artist: 'dimas', title: 'Bromo, sebelum terang', en: 'Bromo, before light', year: 2024, kind: 'photo', medium: 'Archival pigment print on Hahnemühle Photo Rag',
    image: '/assets/arts/523.jpg', w: 45, h: 30, unique: false, price: 4200000, framing: true,
    sizes: [
      { id: 's', w: 45, h: 30, edition: 25, left: 11, price: 4200000 },
      { id: 'm', w: 75, h: 50, edition: 10, left: 4, price: 7800000 },
      { id: 'l', w: 120, h: 80, edition: 3, left: 1, price: 16500000 },
    ],
    text: 'The Tengger caldera at 05.12, with Semeru venting behind. Shot from Penanjakan on a four minute exposure, printed by the artist in Malang.' },
  { id: 'a08', artist: 'dimas', title: 'Selatan, 18.40', en: 'South, 18.40', year: 2025, kind: 'photo', medium: 'Archival pigment print on Hahnemühle Photo Rag',
    image: '/assets/arts/135.jpg', w: 45, h: 30, unique: false, price: 3900000, framing: true,
    sizes: [
      { id: 's', w: 45, h: 30, edition: 25, left: 9, price: 3900000 },
      { id: 'm', w: 90, h: 60, edition: 7, left: 0, price: 9800000 },
    ],
    text: 'The Indian Ocean twenty minutes after sunset, when the colour drains out of the water before the sky. The large edition sold out at the 2025 opening.' },
  { id: 'a09', artist: 'laksmi', title: 'Kabut Parangtritis I', en: 'Parangtritis fog I', year: 2026, kind: 'photo', medium: 'Archival pigment print on Canson Baryta',
    image: '/assets/arts/467.jpg', w: 60, h: 40, unique: false, price: 5200000, framing: true, show: true,
    sizes: [
      { id: 's', w: 60, h: 40, edition: 15, left: 12, price: 5200000 },
      { id: 'm', w: 105, h: 70, edition: 5, left: 3, price: 11000000 },
    ],
    text: 'Sea spray over the dunes at 10.30 in August. The horizon is there, a quarter of the way down, if you stand close.' },
  { id: 'a10', artist: 'laksmi', title: 'Kabut Parangtritis II', en: 'Parangtritis fog II', year: 2026, kind: 'photo', medium: 'Archival pigment print on Canson Baryta',
    image: '/assets/arts/279.jpg', w: 60, h: 40, unique: false, price: 5200000, framing: true, show: true,
    sizes: [
      { id: 's', w: 60, h: 40, edition: 15, left: 14, price: 5200000 },
      { id: 'm', w: 105, h: 70, edition: 5, left: 2, price: 11000000 },
    ],
    text: 'The second frame of the morning, eleven minutes later, after the spray thinned enough to show a line of fishing boats.' },
  { id: 'a11', artist: 'wulan', title: 'Wadah air hujan', en: 'Vessel for rainwater', year: 2025, kind: 'ceramic', medium: 'Burnished Kasongan terracotta, pit fired',
    image: '/assets/arts/a11.svg', w: 24, h: 32, d: 24, unique: true, stock: 1, price: 9500000, framing: false, show: true,
    text: 'Coil built and burnished with a river stone from the Bedog. Pit firing with rice husk leaves the darker clouds on the shoulder. Holds water; Wulan keeps one by her door.' },
  { id: 'a12', artist: 'wulan', title: 'Moon jar, abu Merapi', en: 'Moon jar, Merapi ash', year: 2026, kind: 'ceramic', medium: 'Stoneware, glaze of Merapi ash',
    image: '/assets/arts/a12.svg', w: 36, h: 38, d: 36, unique: true, stock: 0, price: 18000000, framing: false, show: true,
    text: 'Two thrown halves joined at the waist, the seam left visible. The glaze is ash from the 2010 eruption, sieved and washed by hand.' },
];

export const KINDS = { painting: 'Painting', paper: 'Work on paper', textile: 'Textile', photo: 'Photography', ceramic: 'Ceramics' };
export const SHOW = {
  title: 'Air dan abu',
  en: 'Water and ash',
  artists: ['laksmi', 'wulan'],
  from: '14 November 2026', to: '31 January 2027',
  text: 'Laksmi Pertiwi photographs fog that comes off the Indian Ocean; Wulan Sari glazes her jars with ash that came down from Merapi. Both work with something that falls on Yogyakarta from the outside. The show pairs eleven prints and nine vessels in the long room, hung low and far apart.',
};

export const artistOf = (w) => ARTISTS.find((a) => a.id === w.artist);
export const workById = (id) => WORKS.find((w) => w.id === String(id).split('~')[0]);
export const sizesOf = (w) => w.sizes || [{ id: 'u', w: w.w, h: w.h, edition: 1, left: w.stock, price: w.price }];
export const available = (w) => sizesOf(w).some((s) => s.left > 0);
export const frameOf = (id) => FRAMES.find((f) => f.id === id) || FRAMES[0];
export const framePrice = (size, frameId) => {
  const f = frameOf(frameId); if (!f.rate) return 0;
  return Math.round(((size.w + size.h) * 2 * f.rate) / 50000) * 50000;
};
// prints get a 6 cm mat when framed, everything framed gets a 3 cm moulding
export const outerSize = (work, size, frameId) => {
  if (!frameId || frameId === 'none') return { w: size.w, h: size.h };
  const mat = work.kind === 'photo' || work.kind === 'paper' ? 6 : 0;
  return { w: size.w + 2 * (mat + 3), h: size.h + 2 * (mat + 3) };
};

// The shared core prices a cart line from product.price only, so every size and frame
// combination is registered as its own variant product (id = work~size~frame).
const variants = [];
for (const w of WORKS) {
  for (const s of sizesOf(w)) {
    for (const f of w.framing ? FRAMES : [FRAMES[0]]) {
      variants.push({
        id: `${w.id}~${s.id}~${f.id}`, baseId: w.id, sizeId: s.id, frameId: f.id,
        name: w.title, image: w.image, price: s.price + framePrice(s, f.id), category: w.kind,
        stock: s.left,
      });
    }
  }
}
export const variantId = (w, sizeId, frameId) => `${w.id}~${sizeId || sizesOf(w)[0].id}~${w.framing ? frameId || 'none' : 'none'}`;
export const optionLabels = (w, sizeId, frameId) => {
  const s = sizesOf(w).find((x) => x.id === sizeId) || sizesOf(w)[0];
  const o = { Size: `${s.w} × ${s.h}${w.d ? ` × ${w.d}` : ''} cm` };
  if (!w.unique) o.Edition = `Numbered, of ${s.edition}`;
  if (w.framing) o.Frame = frameOf(frameId).label;
  return o;
};

export const store = createStore({
  id: 'arts',
  orderPrefix: 'SELA',
  products: [...WORKS.map((w) => ({ ...w, name: w.title, category: w.kind })), ...variants],
  shipping: [
    { id: 'courier', label: 'Crated art courier', price: 1500000, eta: 'Java and Bali, 3 to 6 days, installed on request', carrier: 'Sela art courier' },
    { id: 'dhl', label: 'DHL Express, international', price: 4200000, eta: 'Worldwide, 5 to 9 days door to door, duties paid by the buyer', intl: true, carrier: 'DHL Express' },
    { id: 'pickup', label: 'Pickup at the gallery', price: 0, eta: 'Ready in 2 days, Tuesday to Sunday', carrier: 'Gallery pickup' },
  ],
  promos: {
    COLLECTOR5: { type: 'pct', value: 0.05, min: 10000000 },
    OPENING: { type: 'ship', value: 0, min: 5000000 },
  },
  taxRate: 0.11,
  payments: ['qris', 'gopay', 'ovo', 'dana', 'shopeepay', 'va_bca', 'va_mandiri', 'va_bni', 'va_bri', 'retail_alfamart', 'retail_indomaret',
    'kredivo', 'akulaku', 'card', 'paypal', 'apple_pay', 'google_pay', 'alipay', 'klarna', 'wire'],
  fulfillment: ['paid', 'processing', 'packed', 'shipped', 'out_for_delivery', 'delivered'],
  fulfillmentLabels: {
    paid: 'Payment received',
    processing: 'Condition report and certificate',
    packed: 'Crated and insured',
    shipped: 'With the courier',
    out_for_delivery: 'Out for delivery',
    delivered: 'Delivered',
  },
});
