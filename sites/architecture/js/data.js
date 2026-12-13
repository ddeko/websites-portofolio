// Kisi Studio is fictional. Every project, person, address and figure below is a placeholder
// for a design portfolio (placeholder: true). Photos: Unsplash via Lorem Picsum, see credits.
export const A = '/assets/architecture/';
export const img = (id, portrait = false) => `${A}${portrait ? 'p/' : ''}${id}.jpg`;

export const studios = [
  { id: 'ubud', name: 'Ubud', area: 'Sayan, Ubud, Bali', lat: -8.506, lon: 115.244, tz: 'Asia/Makassar', zone: 'WITA', email: 'ubud@kisistudio.example' },
  { id: 'bandung', name: 'Bandung', area: 'Dago, Bandung, West Java', lat: -6.885, lon: 107.613, tz: 'Asia/Jakarta', zone: 'WIB', email: 'bandung@kisistudio.example' },
];

export const types = ['Housing', 'Hospitality', 'Workplace', 'Civic'];

export const projects = [
  {
    id: 'sumur', title: 'Sumur', meaning: 'the well', type: 'Housing', place: 'Cihampelas, Bandung', island: 'Java',
    lat: -6.893, lon: 107.604, elevation: '790 m', year: 2023, status: 'Built', area: '1,840 m²', placeholder: true,
    cover: '315', alt: 'Looking straight up a planted light well, balconies on four sides framing a bright square of sky',
    summary: 'Fourteen apartments around a planted light well that pulls cool air down through the building.',
    brief: 'A family-run developer asked for apartments that people could live in without air conditioning for most of the year. The plot is 11 m wide and 38 m deep, wedged between two five-storey neighbours with blank walls.',
    site: 'Cihampelas sits on the slope north of the city centre. Mornings are cool, afternoons are humid, and from November to April it rains most days after three. The neighbours block every side view, so the only open direction was up.',
    idea: 'We cut a 4 by 9 m well through all six floors and planted it. Every flat has two faces: the street or the garden at one end, the well at the other. Warm air leaves through the top of the well and draws fresh air across each home.',
    materials: [
      ['Board-marked concrete', 'Cast against local pine boards and left unpainted, so the grain of the formwork stays on the walls.'],
      ['Teak louvres', 'Reclaimed from a demolished warehouse in Cirebon, re-milled to 140 mm blades.'],
      ['Terrazzo', 'Poured on site with river stone, ground once and sealed with wax.'],
      ['Steel mesh balustrades', 'Planted with climbing jasmine that the residents now prune themselves.'],
    ],
    section: { levels: 6, well: true, roof: 'flat', louvres: true },
    outcome: 'Residents moved in during March 2023. Most flats run on ceiling fans alone, and the planting in the well is looked after by the residents on a shared rota.',
    gallery: [['311', 'A bedroom on the fourth floor, sheer curtain drawn against the well'], ['1008', 'Morning in a ground-floor flat facing the garden'], ['153', 'Seating in the shared room on the roof, light from the well behind']],
  },
  {
    id: 'sirip', title: 'Gedung Sirip', meaning: 'the fin building', type: 'Workplace', place: 'Dago, Bandung', island: 'Java',
    lat: -6.879, lon: 107.616, elevation: '820 m', year: 2024, status: 'Built', area: '2,300 m²', placeholder: true,
    cover: '1076', alt: 'A corner of the building from below, its two faces covered in close-set vertical timber fins',
    summary: 'A four-storey studio building wrapped in vertical timber fins, each turned to the afternoon sun on its own floor.',
    brief: 'A small software company wanted one building for sixty people that would never need blinds. The long façade faces west, onto the street, and takes the full afternoon sun.',
    site: 'A corner lot on a busy road with 9 m of fall from back to front. The slope let us tuck parking and the workshop under the street level and keep the ground floor open to the pavement.',
    idea: 'Each fin is turned a few degrees further than the one below it, set from the sun path on this exact corner. In the middle of the afternoon the west face is closed to direct sun and still open to the view of the hills.',
    materials: [
      ['Merbau fins', 'Sawn, kiln-dried and oiled. Each one is numbered and can be replaced on its own.'],
      ['Exposed steel frame', 'Painted in the grey of wet ash so it recedes behind the timber.'],
      ['Polished concrete floors', 'With the services run in the slab, so the ceilings stay clear.'],
      ['Lime plaster', 'On the core walls, to soak up humidity and give it back at night.'],
    ],
    section: { levels: 4, well: false, roof: 'flat', louvres: true },
    outcome: 'The building opened in August 2024. Nobody has asked for blinds yet. The fins are oiled every second dry season by the same carpenters who fixed them.',
    gallery: [['893', 'The stair core, timber slats curving over the landing'], ['983', 'The north corner at dusk, fins closed to the street'], ['494', 'A shaft of afternoon light in the ground-floor workshop']],
  },
  {
    id: 'bale-danau', title: 'Bale Danau', meaning: 'the lake pavilion', type: 'Hospitality', place: 'Tamblingan, Buleleng', island: 'Bali',
    lat: -8.255, lon: 115.095, elevation: '1,215 m', year: 2024, status: 'Built', area: '160 m²', placeholder: true,
    cover: '230', alt: 'A timber pavilion on posts over a misty lake, its roof edge running out over the water',
    summary: 'A dining pavilion on posts over a highland lake, under one roof pitched to throw the rain off the water side.',
    brief: 'A guesthouse on the lake edge needed somewhere to serve breakfast and to shelter guests from the afternoon storms, without hiding the water from the rooms behind it.',
    site: 'The lake lies in an old caldera, cool and wet for most of the year. The water rises and falls with the seasons, and the shore is soft enough that nothing heavy could be built on it.',
    idea: 'The floor stands on ironwood posts set above the highest water mark. The roof is a single shallow pitch of bamboo shingles that sheds the rain toward the lake, away from the tables, and is low enough on the land side to keep the view from the rooms.',
    materials: [
      ['Ironwood posts', 'Ulin, the one timber that does not rot standing in water.'],
      ['Bamboo shingles', 'Split by hand in the village and laid in three overlapping layers.'],
      ['Rattan screens', 'Woven panels that slide along the windward side when a storm comes in.'],
      ['Volcanic stone', 'For the landing step and the hearth, from the crater rim.'],
    ],
    section: { levels: 1, well: false, roof: 'mono', louvres: false, stilts: true },
    outcome: 'Breakfast is served on the deck from April 2024. The guesthouse closes the rattan screens about twice a week in the wet season and leaves them open the rest of the time.',
    gallery: [['1063', 'The approach through the forest, the path paved in crater stone'], ['775', 'The kitchen, morning light through the shingles'], ['128', 'The lake shore below the guesthouse, reeds at the water line']],
  },
  {
    id: 'rumah-teh', title: 'Rumah Teh', meaning: 'the tea house', type: 'Hospitality', place: 'Ciwidey, Bandung Regency', island: 'Java',
    lat: -7.152, lon: 107.454, elevation: '1,450 m', year: 2022, status: 'Built', area: '420 m²', placeholder: true,
    cover: '915', alt: 'Rows of tea bushes following the contours of a hillside, a path cutting across them',
    summary: 'A tea house set into the contours of a working estate, so pickers and visitors share one long roof.',
    brief: 'A family tea estate wanted a place to sell and serve its own tea to visitors, and a covered weighing station for the pickers, on the same budget.',
    site: 'A south-facing slope of tea bushes at high altitude, often in cloud by noon. Every flat surface on the estate is already a terrace, cut by hand along the contour.',
    idea: 'We made one more terrace. The building follows a single contour line for 60 m under a long, low roof. The pickers weigh the harvest at the eastern end in the morning, and visitors drink tea at the western end in the afternoon.',
    materials: [
      ['Rammed earth', 'From the cut of the terrace itself, mixed with a little lime.'],
      ['Pine roof structure', 'Plantation pine from the estate boundary, treated with borax.'],
      ['Clay roof tiles', 'From a kiln in Jatiwangi, laid on bamboo battens.'],
      ['Cast glass', 'Small panes set into the earth walls at seated eye level.'],
    ],
    section: { levels: 1, well: false, roof: 'long', louvres: true, slope: true },
    outcome: 'Opened in 2022. The weighing station is used every morning in season, and the tea room now sells most of the estate\'s first flush directly.',
    gallery: [['955', 'The estate from the air, terraces running across the slope'], ['153', 'Benches in the tea room, the window wall behind'], ['208', 'A window in the old drying shed, kept as it was found']],
  },
  {
    id: 'ayung', title: 'Ayung', meaning: 'after the river', type: 'Hospitality', place: 'Sayan, Ubud', island: 'Bali',
    lat: -8.502, lon: 115.239, elevation: '210 m', year: 2026, status: 'On site', area: '1,100 m²', placeholder: true,
    cover: '466', alt: 'A river running fast between boulders at the bottom of a forested ravine',
    summary: 'Nine guest rooms stepping down a river ravine, each one a stone wall with a timber lid.',
    brief: 'A retreat for a small hotel group, with nine rooms, a shared kitchen and a bathing pool, on a ravine site that the client wanted to look as if nothing had been built.',
    site: 'A steep, east-facing slope above the river, thick with old trees. The morning sun reaches the water by eight; by two the ravine is in shade.',
    idea: 'Every room is a single stone wall built into the slope, with a light timber roof that lifts off it on a clerestory. From the river you see walls, from the path you see roofs, and no tree had to come down.',
    materials: [
      ['River stone walls', 'Laid dry by masons from Tegallalang, with the stone from the excavation.'],
      ['Teak roofs', 'Prefabricated in the workshop in Ubud and carried down by hand.'],
      ['Alang-alang thatch', 'On the kitchen pavilion only, replaced every eight years.'],
      ['Copper gutters', 'Left to turn green, discharging into planted rain gardens.'],
    ],
    section: { levels: 3, well: false, roof: 'mono', louvres: true, slope: true },
    outcome: 'Under construction. The first four rooms are walled and roofed, and the kitchen pavilion opens for the 2027 dry season.',
    gallery: [['1063', 'The existing path into the ravine, which the new steps follow'], ['28', 'The river below the rooms, where the morning sun reaches the water by eight'], ['704', 'Bamboo for the scaffolding, cut from the site boundary']],
  },
  {
    id: 'bengkel-bambu', title: 'Bengkel Bambu', meaning: 'the bamboo workshop', type: 'Civic', place: 'Sidemen, Karangasem', island: 'Bali',
    lat: -8.477, lon: 115.443, elevation: '450 m', year: 2021, status: 'Built', area: '640 m²', placeholder: true,
    cover: '704', alt: 'Looking up through tall stems of bamboo to a bright canopy',
    summary: 'An open workshop where a village cooperative treats and builds with its own bamboo, under a roof made of it.',
    brief: 'A village cooperative grows bamboo on the valley sides and wanted to sell finished building parts instead of raw poles. They needed a place to soak, dry, cut and store them.',
    site: 'A rice terrace at the valley floor that had stopped being farmed, with a stream on one side and the bamboo groves on the slope above.',
    idea: 'The workshop is laid out in the order the bamboo moves through it: soaking tanks by the stream, a long drying rack in the breeze, then the cutting floor under the highest part of the roof. The roof is built from the cooperative\'s own poles as a test of what they make.',
    materials: [
      ['Dendrocalamus asper', 'The cooperative\'s giant bamboo, treated in borax baths on site.'],
      ['Concrete footings', 'Every pole stands clear of the ground on a cast pad.'],
      ['Woven bamboo walls', 'Only on the storage end, open weave for air.'],
      ['Corrugated bitumen sheet', 'Under the bamboo roof, the one bought material.'],
    ],
    section: { levels: 1, well: false, roof: 'vault', louvres: false },
    outcome: 'The cooperative has run the workshop since 2021 and now supplies treated poles and roof trusses to builders across East Bali.',
    gallery: [['666', 'The groves on the slope above the workshop'], ['775', 'The cutting floor, light through the woven wall'], ['893', 'A test vault built by the cooperative in the second year']],
  },
];

export const team = [
  ['Ayu Pradnyani', 'Founding architect', 'Ubud'],
  ['Raka Wiradinata', 'Founding architect', 'Bandung'],
  ['Made Suarta', 'Project architect', 'Ubud'],
  ['Sekar Lestari', 'Interiors and materials', 'Bandung'],
  ['Bima Santoso', 'Structure and bamboo', 'Ubud'],
  ['Nadia Kurnia', 'Studio manager', 'Bandung'],
];
