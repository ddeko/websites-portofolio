// The fictional Saruma archipelago: ports, islands and lanes. Shared by the page builder
// (node) and the browser (chart driver, network page). Coordinates are in a 1000 x 620 chart.

export const PORTS = [
  { code: 'TAM', name: 'Teluk Ambar', island: 'Ambar', x: 262, y: 300, lx: 14, ly: -14, role: 'Home port and main hub', berths: 6, crane: '2 gantry, 4 mobile', depth: '11.5 m', bonded: true, gate: '05:00 to 23:00' },
  { code: 'SLB', name: 'Sela Besar', island: 'Sela', x: 430, y: 178, lx: 14, ly: 26, role: 'North hub, fuel and fish', berths: 3, crane: '2 mobile', depth: '9.0 m', bonded: true, gate: '06:00 to 22:00' },
  { code: 'RKT', name: 'Rakit', island: 'Rakit', x: 500, y: 330, lx: -52, ly: 30, role: 'Feeder pivot, ro-ro ramp', berths: 2, crane: 'ro-ro only', depth: '7.5 m', bonded: false, gate: '24 hours' },
  { code: 'KLG', name: 'Kalong', island: 'Kalong', x: 745, y: 228, lx: -66, ly: 30, role: 'Timber and copra out', berths: 2, crane: '1 mobile', depth: '8.0 m', bonded: false, gate: '06:00 to 20:00' },
  { code: 'WTD', name: 'Watu Dua', island: 'Watu', x: 835, y: 380, lx: -70, ly: -12, role: 'East gate, reefer plugs', berths: 2, crane: '1 mobile', depth: '8.5 m', bonded: true, gate: '06:00 to 22:00' },
  { code: 'NRA', name: 'Nara', island: 'Nara', x: 560, y: 475, lx: 14, ly: 34, role: 'South hub, cement and rice', berths: 3, crane: '1 gantry, 1 mobile', depth: '10.0 m', bonded: false, gate: '05:00 to 22:00' },
  { code: 'LTR', name: 'Lontar', island: 'Lontar', x: 345, y: 492, lx: -26, ly: 36, role: 'Landing craft beach', berths: 1, crane: 'none, beach ramp', depth: '4.5 m', bonded: false, gate: 'tide dependent' },
];

// The weekly loop, in sailing order. nm = nautical miles, hrs = scheduled hours at 11 knots.
export const LOOP = [
  { id: 'TAM-SLB', from: 'TAM', to: 'SLB', d: 'M262 300 Q330 200 430 178', nm: 86, hrs: 8, day: 'Mon' },
  { id: 'SLB-KLG', from: 'SLB', to: 'KLG', d: 'M430 178 Q590 150 745 228', nm: 142, hrs: 13, day: 'Tue' },
  { id: 'KLG-WTD', from: 'KLG', to: 'WTD', d: 'M745 228 Q820 290 835 380', nm: 74, hrs: 7, day: 'Wed' },
  { id: 'WTD-NRA', from: 'WTD', to: 'NRA', d: 'M835 380 Q700 450 560 475', nm: 118, hrs: 11, day: 'Thu' },
  { id: 'NRA-LTR', from: 'NRA', to: 'LTR', d: 'M560 475 Q450 450 345 492', nm: 96, hrs: 9, day: 'Fri' },
  { id: 'LTR-TAM', from: 'LTR', to: 'TAM', d: 'M345 492 Q330 400 262 300', nm: 88, hrs: 8, day: 'Sat' },
];

// Feeder lanes: small ro-ro and landing craft out of Rakit, plus the road bridge on Ambar.
export const FEEDERS = [
  { id: 'RKT-TAM', from: 'RKT', to: 'TAM', d: 'M500 330 L262 300', nm: 64 },
  { id: 'RKT-SLB', from: 'RKT', to: 'SLB', d: 'M500 330 L430 178', nm: 48 },
  { id: 'RKT-KLG', from: 'RKT', to: 'KLG', d: 'M500 330 L745 228', nm: 71 },
  { id: 'RKT-NRA', from: 'RKT', to: 'NRA', d: 'M500 330 L560 475', nm: 42 },
];

export const ISLANDS = [
  { name: 'Ambar', points: '60,240 130,196 228,212 254,282 236,360 266,420 200,462 118,442 68,382 40,300' },
  { name: 'Sela', points: '330,92 420,60 492,96 470,156 404,170 346,148' },
  { name: 'Rakit', points: '510,302 548,286 578,330 544,370 512,352' },
  { name: 'Kalong', points: '700,120 792,100 842,150 810,212 752,218 690,180' },
  { name: 'Watu', points: '848,330 892,312 930,360 902,420 852,404' },
  { name: 'Watu kecil', points: '926,452 968,440 980,490 940,502' },
  { name: 'Nara', points: '480,508 552,488 640,494 662,552 592,592 500,576' },
  { name: 'Lontar', points: '254,508 326,506 372,532 332,582 262,572' },
];

// Islets: the other villages and reefs of the 41 islands. [x, y, size]
export const ISLETS = [
  [120, 110, 10], [190, 80, 7], [612, 70, 9], [640, 110, 6], [900, 90, 8], [950, 220, 10],
  [600, 260, 7], [650, 340, 9], [700, 390, 6], [420, 400, 8], [380, 250, 6], [300, 150, 7],
  [150, 540, 9], [80, 520, 6], [720, 560, 10], [800, 520, 7], [880, 560, 8], [960, 380, 6],
  [560, 210, 5], [240, 120, 5], [660, 440, 5], [430, 560, 6], [40, 160, 8], [980, 600, 6],
];
