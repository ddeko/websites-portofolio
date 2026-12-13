// Embun catalogue. Fictional brand; every product, review and registration number is a placeholder.
// Pure data (no DOM) so the packshot build script can import it too.

export const SHOT = {
  'rice-milk-cleanser': { form: 'pump', liquid: '#efe9dc', deep: '#b9ad92', cap: '#dcd3c0', short: 'Rice milk cleanser' },
  'pandan-gel-cleanser': { form: 'pump', liquid: '#9fd09a', deep: '#2f6b3e', cap: '#cfe3c6', short: 'Pandan gel cleanser' },
  'dew-toner': { form: 'toner', liquid: '#cfe7e0', deep: '#5d9488', cap: '#e8f1ee', short: 'Dew toner' },
  'kunyit-essence': { form: 'toner', liquid: '#f3cf72', deep: '#b7791f', cap: '#f6e3b0', short: 'Kunyit essence' },
  'pegagan-serum': { form: 'dropper', liquid: '#b6d8a8', deep: '#3e7a4a', cap: '#24402f', short: 'Pegagan serum' },
  'asam-night-serum': { form: 'dropper', liquid: '#d9a77a', deep: '#7a4321', cap: '#3a2418', short: 'Asam night serum' },
  'kasturi-c-serum': { form: 'dropper', liquid: '#ffc56a', deep: '#c96a12', cap: '#f0e0c2', short: 'Kasturi C serum' },
  'hujan-sunscreen': { form: 'tube', liquid: '#e9f1ec', deep: '#8fb3a3', cap: '#cfe0d6', short: 'Hujan SPF 50' },
  'buah-lip-tint': { form: 'wand', liquid: '#d9566e', deep: '#7d1d35', cap: '#2a1c22', short: 'Lip tint' },
  'kemiri-body-oil': { form: 'flask', liquid: '#f2d58b', deep: '#a8782a', cap: '#2b3a2f', short: 'Kemiri body oil' },
  'lulur-body-polish': { form: 'jar', liquid: '#f0c15b', deep: '#a8691b', cap: '#e8dcc4', short: 'Lulur polish' },
};

const r = (stars, name, skin, text) => ({ stars, name, skin, text });

/** Products shown in the shop. Prices in IDR. */
export const CATALOGUE = [
  {
    id: 'pegagan-serum', name: 'Pegagan Repair Serum', category: 'serum', price: 249000, size: '30 ml',
    tagline: 'Calms red, tight skin after a day of heat and haze.',
    about: 'A water-light serum built on pegagan, the round-leaved herb Javanese grandmothers crush into compresses for scrapes. We pair four of its actives with panthenol and ceramide so the barrier settles overnight instead of stinging.',
    actives: [
      { name: 'Pegagan (Centella asiatica) extract', pct: '4%', role: 'Madecassoside and asiaticoside quiet redness' },
      { name: 'Panthenol', pct: '5%', role: 'Pulls water into the outer layers' },
      { name: 'Ceramide NP', pct: '0.2%', role: 'Patches the lipid barrier' },
    ],
    skin: ['Sensitive', 'Dry', 'Combination'], texture: 'Watery gel, dries in 20 seconds',
    howTo: ['After toner, press 3 drops into damp skin.', 'Use morning and night.', 'Follow with moisturiser or sunscreen.'],
    rating: 4.8, reviews: 412, dist: [86, 9, 3, 1, 1], sub: true, badge: 'Bestseller',
    quotes: [r(5, 'Ayu', 'Sensitive', 'My cheeks stopped burning after cleansing within a week.'), r(4, 'Rizky', 'Combination', 'Light enough for Jakarta afternoons. Wish the bottle was bigger.')],
  },
  {
    id: 'dew-toner', name: 'Embun Dew Toner', category: 'toner', price: 159000, size: '200 ml',
    tagline: 'A splash of morning dew: three weights of hyaluronic acid and pegagan water.',
    about: 'Our first formula and still the one we reach for. Pegagan leaf water replaces plain water, then three sizes of hyaluronic acid hold moisture at different depths. No alcohol, no fragrance.',
    actives: [
      { name: 'Pegagan leaf water', pct: '40%', role: 'Soothing base in place of plain water' },
      { name: 'Hyaluronic acid, 3 weights', pct: '1.5%', role: 'Holds water at the surface and below' },
      { name: 'Betaine', pct: '2%', role: 'Keeps skin plump in air conditioning' },
    ],
    skin: ['All skin types', 'Dehydrated'], texture: 'Thin as water, no film',
    howTo: ['Shake. Pour into palms or onto a cotton pad.', 'Pat over face and neck after cleansing.', 'Layer twice on dry days.'],
    rating: 4.7, reviews: 689, dist: [80, 13, 4, 2, 1], sub: true, badge: 'First formula',
    quotes: [r(5, 'Dewi', 'Dry', 'I use three layers in the office. Skin looks rested by 4 pm.'), r(4, 'Hana', 'Oily', 'Not sticky at all, which surprised me.')],
  },
  {
    id: 'hujan-sunscreen', name: 'Hujan Sheer Sunscreen SPF 50 PA++++', category: 'sunscreen', price: 179000, size: '50 ml',
    tagline: 'Feels like rain on skin, no white cast on deeper skin tones.',
    about: 'A hybrid filter fluid tuned for 33 degree afternoons. Rice starch soaks up shine and pegagan keeps it gentle enough to reapply over makeup with a cushion.',
    actives: [
      { name: 'Zinc oxide (non nano)', pct: '8%', role: 'Broad UVA and UVB protection' },
      { name: 'Bis-ethylhexyloxyphenol methoxyphenyl triazine', pct: '3%', role: 'Photostable UVA filter' },
      { name: 'Rice starch', pct: '2%', role: 'Soft matte finish' },
    ],
    skin: ['All skin types', 'Oily', 'Acne-prone'], texture: 'Fluid, sets semi-matte',
    howTo: ['Last step of your morning routine.', 'Use two finger lengths for face and neck.', 'Reapply every 2 hours outdoors.'],
    rating: 4.6, reviews: 1204, dist: [74, 17, 5, 2, 2], sub: true, badge: 'SPF 50',
    quotes: [r(5, 'Putri', 'Oily', 'No cast on my tan skin and it does not pill under foundation.'), r(4, 'Bima', 'Normal', 'Light. Stings a little if it gets in the eyes.')],
  },
  {
    id: 'rice-milk-cleanser', name: 'Air Beras Rice Milk Cleanser', category: 'cleanser', price: 139000, size: '150 ml',
    tagline: 'Milky, low-foam wash made with fermented rice water.',
    about: 'Rice rinse water has been a skin tonic across Java for generations. We ferment it for 48 hours, then cut it with coconut-derived cleansers mild enough for a second cleanse at night.',
    actives: [
      { name: 'Fermented rice water', pct: '12%', role: 'Softens and evens tone' },
      { name: 'Coco glucoside', pct: '', role: 'Gentle plant cleanser' },
      { name: 'Panthenol', pct: '1%', role: 'Leaves skin comfortable, not tight' },
    ],
    skin: ['Dry', 'Sensitive', 'Normal'], texture: 'Milk to light lather',
    howTo: ['Pump twice onto wet hands.', 'Massage for 30 seconds, rinse with lukewarm water.', 'Morning and night.'],
    rating: 4.7, reviews: 538, dist: [79, 14, 4, 2, 1], sub: true,
    quotes: [r(5, 'Sari', 'Dry', 'Finally a cleanser that does not squeak.'), r(5, 'Nadia', 'Sensitive', 'Smells faintly of steamed rice. I love it.')],
  },
  {
    id: 'pandan-gel-cleanser', name: 'Pandan Cooling Gel Cleanser', category: 'cleanser', price: 129000, size: '150 ml',
    tagline: 'A green gel wash that clears oil without stripping.',
    about: 'Pandan leaf extract brings its sweet, grassy scent and a cooling feel. A low dose of salicylic acid keeps pores clear for oily and acne-prone skin living in humidity.',
    actives: [
      { name: 'Pandan leaf extract', pct: '3%', role: 'Cooling, lightly astringent' },
      { name: 'Salicylic acid', pct: '0.5%', role: 'Clears inside pores' },
      { name: 'Green tea extract', pct: '1%', role: 'Antioxidant support' },
    ],
    skin: ['Oily', 'Acne-prone', 'Combination'], texture: 'Clear gel, airy foam',
    howTo: ['Lather a pea-sized amount with water.', 'Focus on the T-zone, rinse well.', 'Use once or twice a day.'],
    rating: 4.5, reviews: 377, dist: [70, 18, 7, 3, 2], sub: true,
    quotes: [r(5, 'Fajar', 'Oily', 'Shine stays down until lunch now.'), r(4, 'Laras', 'Acne-prone', 'Took two weeks, then fewer bumps on my chin.')],
  },
  {
    id: 'kasturi-c-serum', name: 'Kasturi C Brightening Serum', category: 'serum', price: 289000, size: '30 ml',
    tagline: 'Stable vitamin C with the peel of jeruk kasturi.',
    about: 'Jeruk kasturi, the small calamansi lime from village yards, gives a peel extract rich in flavonoids. We pair it with a stable form of vitamin C that does not oxidise orange in a humid bathroom.',
    actives: [
      { name: '3-O-ethyl ascorbic acid', pct: '12%', role: 'Stable vitamin C for dull, uneven tone' },
      { name: 'Jeruk kasturi peel extract', pct: '1%', role: 'Citrus flavonoids' },
      { name: 'Ferulic acid', pct: '0.5%', role: 'Extends vitamin C protection' },
    ],
    skin: ['Normal', 'Combination', 'Dull skin'], texture: 'Silky serum, slight tingle',
    howTo: ['Mornings, after toner.', 'Press 3 to 4 drops over face.', 'Always follow with sunscreen.'],
    rating: 4.6, reviews: 455, dist: [75, 15, 6, 2, 2], sub: true, badge: 'New',
    quotes: [r(5, 'Maya', 'Combination', 'Dark marks from old breakouts faded over two months.'), r(4, 'Indah', 'Normal', 'Tingles for a minute, then nothing.')],
  },
  {
    id: 'kunyit-essence', name: 'Kunyit Glow Essence', category: 'toner', price: 189000, size: '120 ml',
    tagline: 'Turmeric and niacinamide for skin that looks lit from inside.',
    about: 'Kunyit is the root behind jamu, the turmeric tonic sold from bicycle baskets every morning. We use a colourless turmeric extract so it never stains, with niacinamide for oil and tone.',
    actives: [
      { name: 'Turmeric root extract (decolourised)', pct: '2%', role: 'Calms and brightens' },
      { name: 'Niacinamide', pct: '5%', role: 'Refines pores, evens tone' },
      { name: 'Rice ferment filtrate', pct: '20%', role: 'Smooth, bouncy finish' },
    ],
    skin: ['Oily', 'Combination', 'Dull skin'], texture: 'Slightly viscous essence',
    howTo: ['After toner, pour a coin-sized amount into palms.', 'Press into skin until absorbed.', 'Morning and night.'],
    rating: 4.6, reviews: 291, dist: [76, 15, 5, 2, 2], sub: true,
    quotes: [r(5, 'Wulan', 'Oily', 'Pores look smaller in photos. No yellow stains on my towel.'), r(4, 'Tari', 'Dull', 'Nice glow, no stickiness.')],
  },
  {
    id: 'asam-night-serum', name: 'Asam Jawa AHA Night Serum', category: 'serum', price: 269000, size: '30 ml',
    tagline: 'Tamarind and lactic acid resurface while you sleep.',
    about: 'Asam jawa pulp has been rubbed on skin as a scrub for centuries. We take its gentle fruit acids, add lactic acid for smoothness and tamarind seed polysaccharide to keep the formula kind.',
    actives: [
      { name: 'Lactic acid', pct: '8%', role: 'Smooths texture, gently exfoliates' },
      { name: 'Tamarind seed polysaccharide', pct: '1%', role: 'Hydrating film that softens the acid' },
      { name: 'Glycolic acid', pct: '2%', role: 'Brightens rough patches' },
    ],
    skin: ['Normal', 'Oily', 'Uneven texture'], texture: 'Light serum, mild tingle',
    howTo: ['Night only, 2 to 3 times a week to start.', 'Apply 3 drops to dry skin after cleansing.', 'Use sunscreen the next morning.'],
    rating: 4.5, reviews: 233, dist: [71, 17, 7, 3, 2], sub: true,
    quotes: [r(5, 'Citra', 'Normal', 'Smooth skin by the third night.'), r(4, 'Yoga', 'Oily', 'Strong at first, fine once I went every other night.')],
  },
  {
    id: 'buah-lip-tint', name: 'Buah Lip and Cheek Tint', category: 'lip', price: 99000, size: '4 g',
    tagline: 'Sheer fruit-stained colour that survives nasi padang.',
    about: 'A water tint that stains, then softens with a drop of kemiri oil so lips never feel dry. Each shade is named after the fruit it was matched to at a Bogor market stall.',
    actives: [
      { name: 'Kemiri (candlenut) oil', pct: '3%', role: 'Keeps the stain comfortable' },
      { name: 'Glycerin', pct: '5%', role: 'Moisture' },
      { name: 'Fruit-derived pigment blend', pct: '', role: 'Buildable stain' },
    ],
    skin: ['Lips', 'Cheeks'], texture: 'Water tint, stains in 60 seconds',
    howTo: ['Dot on the centre of the lips and blot together.', 'Tap a dot onto cheeks, blend with fingers.', 'Layer for deeper colour.'],
    rating: 4.7, reviews: 966, dist: [82, 12, 3, 2, 1], sub: false, badge: '4 shades',
    options: { shade: ['Jambu', 'Rambutan', 'Salak', 'Manggis'] },
    swatches: { Jambu: '#e0707a', Rambutan: '#c7243a', Salak: '#a2584b', Manggis: '#6b2340' },
    quotes: [r(5, 'Anisa', 'Lips', 'Rambutan lasts through lunch and coffee.'), r(5, 'Rani', 'Cheeks', 'Jambu on cheeks looks like I just walked up a hill.')],
  },
  {
    id: 'kemiri-body-oil', name: 'Kemiri Body Oil', category: 'body', price: 199000, size: '100 ml',
    tagline: 'Candlenut and kamboja flower, absorbed in a minute.',
    about: 'Kemiri oil is pressed from candlenuts, the same nuts in sambal. Light and fast-absorbing, scented with a natural extract of kamboja, the frangipani that drops on Balinese temple steps.',
    actives: [
      { name: 'Kemiri (candlenut) oil', pct: '60%', role: 'Light, fast-absorbing nourishment' },
      { name: 'Kamboja (frangipani) flower extract', pct: '0.5%', role: 'Natural scent' },
      { name: 'Vitamin E', pct: '1%', role: 'Antioxidant' },
    ],
    skin: ['Body', 'Dry skin'], texture: 'Dry oil',
    howTo: ['Massage onto damp skin after showering.', 'A few drops on the ends of dry hair.'],
    rating: 4.8, reviews: 318, dist: [85, 10, 3, 1, 1], sub: true,
    quotes: [r(5, 'Kadek', 'Dry', 'Smells like the temple in Ubud my mother takes me to.'), r(5, 'Sinta', 'Normal', 'Not greasy, I can dress right away.')],
  },
  {
    id: 'lulur-body-polish', name: 'Lulur Kunyit Body Polish', category: 'body', price: 149000, size: '200 g',
    tagline: 'The Javanese bridal scrub, made for weekly use.',
    about: 'Lulur is the rice and turmeric paste brides are scrubbed with before a wedding. Ours keeps the rice powder and turmeric, adds coconut oil, and rinses clean without staining the tub.',
    actives: [
      { name: 'Rice powder', pct: '18%', role: 'Gentle physical polish' },
      { name: 'Turmeric root powder', pct: '1%', role: 'Traditional warmth and glow' },
      { name: 'Virgin coconut oil', pct: '12%', role: 'Leaves skin soft' },
    ],
    skin: ['Body', 'All skin types'], texture: 'Creamy paste with fine grain',
    howTo: ['On damp skin, massage in circles.', 'Leave 3 minutes, then rinse.', 'Once or twice a week.'],
    rating: 4.6, reviews: 207, dist: [77, 14, 5, 2, 2], sub: true,
    quotes: [r(5, 'Dian', 'Dry', 'My knees and elbows look new.'), r(4, 'Mega', 'Normal', 'Wish it came in a bigger jar.')],
  },
  {
    id: 'morning-dew-routine', name: 'The Morning Dew Routine', category: 'routine', price: 649000, size: '4 full sizes',
    tagline: 'Cleanse, tone, brighten, protect. Saves Rp117.000 against buying singly.',
    about: 'Our most-given routine: everything a humid morning asks for, in order. Packed in a reusable rattan-fibre pouch.',
    includes: ['rice-milk-cleanser', 'dew-toner', 'kasturi-c-serum', 'hujan-sunscreen'],
    actives: [
      { name: 'Fermented rice water', pct: '', role: 'Cleanser' },
      { name: 'Hyaluronic acid', pct: '', role: 'Toner' },
      { name: 'Vitamin C (ethyl ascorbic acid)', pct: '', role: 'Serum' },
      { name: 'Zinc oxide SPF 50', pct: '', role: 'Sunscreen' },
    ],
    skin: ['Normal', 'Dry', 'Combination'], texture: 'Four steps, under 3 minutes',
    howTo: ['Cleanser, then toner, then serum.', 'Finish with sunscreen.', 'Every morning.'],
    rating: 4.8, reviews: 154, dist: [84, 11, 3, 1, 1], sub: false, badge: 'Save Rp117.000',
    quotes: [r(5, 'Aulia', 'Normal', 'A good first routine. Everything layers without pilling.')],
  },
  {
    id: 'night-rain-routine', name: 'The Night Rain Routine', category: 'routine', price: 699000, size: '4 full sizes',
    tagline: 'Clear the day, resurface, repair. Saves Rp137.000.',
    about: 'An evening ritual for oily and combination skin: a pandan wash, turmeric essence, tamarind acids and pegagan repair, timed for the hours your skin does its own work.',
    includes: ['pandan-gel-cleanser', 'kunyit-essence', 'asam-night-serum', 'pegagan-serum'],
    actives: [
      { name: 'Salicylic acid', pct: '', role: 'Cleanser' },
      { name: 'Niacinamide', pct: '', role: 'Essence' },
      { name: 'Lactic acid', pct: '', role: 'Night serum' },
      { name: 'Centella actives', pct: '', role: 'Repair serum' },
    ],
    skin: ['Oily', 'Combination', 'Acne-prone'], texture: 'Four steps, alternate the AHA nights',
    howTo: ['Cleanse, then essence.', 'AHA serum on 3 nights a week, repair serum on the others.', 'Sunscreen the next morning.'],
    rating: 4.7, reviews: 98, dist: [80, 13, 4, 2, 1], sub: false, badge: 'Save Rp137.000',
    quotes: [r(5, 'Teguh', 'Oily', 'Skin is calmer and less shiny by day ten.')],
  },
];

export const CATEGORIES = [
  { id: 'cleanser', label: 'Cleansers' }, { id: 'toner', label: 'Toners and essences' },
  { id: 'serum', label: 'Serums' }, { id: 'sunscreen', label: 'Sunscreen' },
  { id: 'lip', label: 'Lip tint' }, { id: 'body', label: 'Body care' }, { id: 'routine', label: 'Routines' },
];

export const SAMPLES = [
  { id: 'sample-dew-toner', of: 'dew-toner', name: 'Sample: Embun Dew Toner, 10 ml' },
  { id: 'sample-pegagan-serum', of: 'pegagan-serum', name: 'Sample: Pegagan Repair Serum, 3 ml' },
  { id: 'sample-hujan-sunscreen', of: 'hujan-sunscreen', name: 'Sample: Hujan Sunscreen, 5 ml' },
  { id: 'sample-kemiri-body-oil', of: 'kemiri-body-oil', name: 'Sample: Kemiri Body Oil, 5 ml' },
];

export const SUB_DISCOUNT = 0.1;
export const SUB_FREQ = ['Every 4 weeks', 'Every 6 weeks', 'Every 8 weeks'];
