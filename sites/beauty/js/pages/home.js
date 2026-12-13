import { boot, $, card, livePrices } from '../ui.js';
import { store } from '../store.js';

const ids = ['pegagan-serum', 'hujan-sunscreen', 'dew-toner', 'buah-lip-tint', 'kasturi-c-serum'];
$('#best').innerHTML = ids.map((id, i) => card(store.getProduct(id), { big: i === 0 })).join('');
livePrices();

const touch = matchMedia('(pointer: coarse)').matches;
if (touch) $('.hint-text').textContent = 'Touch the window to clear the fog';

// first frame: a finger has just wiped a streak across the pane
const narrow = innerWidth < 760;
const intro = narrow
  ? [[0.04, 0.74], [0.3, 0.7], [0.55, 0.75], [0.8, 0.7], [0.97, 0.74]]
  : [[0.46, 0.3], [0.58, 0.2], [0.72, 0.18], [0.84, 0.26], [0.9, 0.4], [0.86, 0.52]];
boot({ current: 'home', fog: 0.78, beads: 1, intro });
