// The quote bench: one state object drives the flat, the price readouts, the tier bar and the
// schedule, so every instrument always agrees. All figures are placeholder costing.
import { gsap } from 'gsap';
import { mountChrome, esc, fmt, num, $, $$, openDrawer, reduced, reveals, measureIn } from './ui.js';
import { garmentSvg, measureFor, ZONES } from './drawing.js';
import { store, COLOURS, CHART_BASE } from './store.js';

mountChrome('quote');

const BLOCKS = {
  tee: { label: 'T-shirt', base: 34000, gsm: 180, range: [140, 220], cap: 1800, family: 'knit' },
  heavy: { label: 'Heavy tee', base: 52000, gsm: 240, range: [220, 300], cap: 1200, family: 'knit' },
  polo: { label: 'Polo', base: 62000, gsm: 220, range: [180, 260], cap: 900, family: 'knit' },
  hoodie: { label: 'Hoodie', base: 118000, gsm: 280, range: [240, 360], cap: 600, family: 'fleece' },
  shirt: { label: 'Work shirt', base: 84000, gsm: 230, range: [180, 280], cap: 500, family: 'woven' },
  uniform: { label: 'Uniform shirt', base: 76000, gsm: 135, range: [110, 160], cap: 600, family: 'woven' },
  coverall: { label: 'Coverall', base: 185000, gsm: 245, range: [200, 300], cap: 250, family: 'woven' },
  tote: { label: 'Tote', base: 21000, gsm: 400, range: [280, 540], cap: 2000, family: 'canvas' },
};
const FABRICS = {
  knit: [['Combed cotton', 1], ['CVC 60/40', 0.93], ['Organic cotton', 1.32], ['Recycled poly blend', 0.97], ['Polyester dry fit', 0.88]],
  fleece: [['CVC fleece, brushed', 1], ['Cotton fleece, brushed', 1.06], ['French terry', 0.97], ['Organic cotton fleece', 1.35]],
  woven: [['American drill', 1], ['Japan drill', 1.12], ['Ripstop TC', 1.04], ['Oxford TC', 0.92]],
  canvas: [['Cotton canvas', 1], ['Recycled cotton canvas', 1.08], ['Waxed duck canvas', 1.4]],
};
const METHODS = { none: 'None', screen: 'Screen print', dtf: 'DTF transfer', emb: 'Embroidery' };
const PLACES = { chest: 'Left chest', front: 'Centre front', back: 'Full back', sleeve: 'Sleeve' };
const PER_PIECE = {
  dtf: { chest: 6000, front: 14000, back: 18000, sleeve: 5000 },
  emb: { chest: 7500, front: 22000, back: 30000, sleeve: 6500 },
};
const TRIMS = { label: ['Woven neck label', 1200], hangtag: ['Hangtag and string', 900], polybag: ['Polybag per piece', 350], sticker: ['Size sticker', 150] };
const TIERS = [{ min: 100, k: 1 }, { min: 300, k: 0.93 }, { min: 1000, k: 0.87 }, { min: 3000, k: 0.82 }, { min: 10000, k: 0.78 }];
const SIZES = ['S', 'M', 'L', 'XL', 'XXL'];
const PALETTE = ['Optic white', 'Jet black', 'Navy', 'Heather grey', 'Olive drab', 'Maroon', 'Sand', 'Royal blue', 'Safety orange', 'Khaki'];

const S = {
  block: 'tee', fabric: 0, gsm: 180, colours: ['Jet black'], active: 'Jet black', method: 'screen', inks: 1,
  places: ['chest', 'back'], ratio: [1, 2, 3, 2, 1], split: [], qty: 600, trims: ['label', 'polybag'], view: 'front',
};

// log scale qty slider 100..10000
const qFromSlider = (v) => Math.round(100 * 10 ** (v / 500) / 10) * 10;
const sliderFromQ = (q) => Math.round(500 * Math.log10(Math.max(100, q) / 100));
const pos = (q) => gsap.utils.clamp(0, 1, Math.log10(Math.max(100, q) / 100) / Math.log10(150)); // 100..15000 for the bar

function splitFrom(qty, ratio) {
  const sum = ratio.reduce((a, b) => a + b, 0);
  const out = ratio.map((r) => Math.floor((qty * r) / sum));
  let rest = qty - out.reduce((a, b) => a + b, 0);
  for (let i = 2; rest > 0; i = (i + 1) % out.length) { out[i]++; rest--; }
  return out;
}

function price() {
  const b = BLOCKS[S.block];
  const fab = FABRICS[b.family][S.fabric] || FABRICS[b.family][0];
  const garment = b.base * (0.45 + 0.55 * (S.gsm / b.gsm)) * fab[1];
  const places = S.method === 'none' ? [] : S.places;
  let deco = 0; let setup = 0;
  if (S.method === 'screen') { deco = places.length * (2500 + 1500 * S.inks); setup += places.length * S.inks * 125000; }
  if (S.method === 'dtf') deco = places.reduce((s, p) => s + PER_PIECE.dtf[p], 0);
  if (S.method === 'emb') { deco = places.reduce((s, p) => s + PER_PIECE.emb[p], 0); setup += places.length * 250000; }
  setup += Math.max(0, S.colours.length - 1) * 450000;
  const tier = [...TIERS].reverse().find((t) => S.qty >= t.min) || TIERS[0];
  const trims = S.trims.reduce((s, t) => s + TRIMS[t][1], 0);
  const unitNoSetup = Math.round((garment + deco) * tier.k + trims);
  const unit = Math.round(unitNoSetup + setup / Math.max(1, S.qty));
  // what the unit would be at each break (same spec), for the bar labels and nudge
  const at = (t) => Math.round((garment + deco) * t.k + trims + setup / t.min);
  return { unit, total: unit * S.qty, setup, tier, at, fabric: fab[0] };
}

function schedule() {
  const b = BLOCKS[S.block];
  const places = S.method === 'none' ? 0 : S.places.length;
  const sampling = S.method === 'emb' ? 10 : 7;
  const fabric = 5 + (/Organic|Recycled|Japan|Waxed/.test(FABRICS[b.family][S.fabric][0]) ? 5 : 0) + (S.colours.length > 2 ? 2 : 0);
  const prod = 2 + Math.ceil(S.qty / b.cap);
  const decoDays = !places ? 0 : S.method === 'screen' ? 2 + Math.ceil((S.qty * places) / 3000) : S.method === 'dtf' ? 1 + Math.ceil((S.qty * places) / 1500) : 2 + Math.ceil((S.qty * places) / 800);
  const qc = 2 + Math.ceil(S.qty / 5000);
  const p0 = sampling + fabric;
  const d0 = p0 + Math.round(prod * 0.35);
  const q0 = Math.max(p0 + prod, d0 + decoDays);
  const rows = [
    ['Sampling', 0, sampling], ['Fabric', sampling, fabric], ['Cut and sew', p0, prod],
    ...(decoDays ? [[METHODS[S.method], d0, decoDays]] : []), ['QC and pack', q0, qc],
  ];
  return { rows, total: q0 + qc };
}

function addWorkdays(n) {
  const d = new Date(); let left = n;
  while (left > 0) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0 && d.getDay() !== 6) left--; }
  return d;
}

// ---------- controls ----------
function buildControls() {
  $('#c-block').innerHTML = Object.entries(BLOCKS).map(([k, b]) => `<label><input type="radio" name="block" value="${k}" ${S.block === k ? 'checked' : ''}><span>${b.label}</span></label>`).join('');
  $('#c-method').innerHTML = Object.entries(METHODS).map(([k, l]) => `<label><input type="radio" name="method" value="${k}" ${S.method === k ? 'checked' : ''}><span>${l}</span></label>`).join('');
  $('#c-colours').innerHTML = PALETTE.map((c) => `<label class="swatch" title="${c}"><input type="checkbox" name="colour" value="${c}" ${S.colours.includes(c) ? 'checked' : ''} aria-label="${c}"><span style="--c:${COLOURS[c]}"></span></label>`).join('');
  $('#c-trims').innerHTML = Object.entries(TRIMS).map(([k, [l, p]]) => `<label><input type="checkbox" name="trim" value="${k}" ${S.trims.includes(k) ? 'checked' : ''}><span>${l} <small class="mono">+${num(p)}</small></span></label>`).join('');
  $('#c-sizes').innerHTML = SIZES.map((s, i) => `<label>${s}<input class="input" type="number" min="0" step="1" inputmode="numeric" data-size="${i}" aria-label="Size ${s} pieces"></label>`).join('');
  syncBlock();
}

function syncBlock() {
  const b = BLOCKS[S.block];
  const list = FABRICS[b.family];
  if (S.fabric >= list.length) S.fabric = 0;
  $('#c-fabric').innerHTML = list.map(([n, k], i) => `<option value="${i}" ${i === S.fabric ? 'selected' : ''}>${n}${k !== 1 ? ` (${k > 1 ? '+' : '−'}${Math.round(Math.abs(k - 1) * 100)}%)` : ''}</option>`).join('');
  const g = $('#c-gsm'); g.min = b.range[0]; g.max = b.range[1];
  if (g.dataset.block && g.dataset.block !== S.block) S.gsm = b.gsm;
  else S.gsm = gsap.utils.clamp(b.range[0], b.range[1], S.gsm);
  g.dataset.block = S.block; g.value = S.gsm;
  const mid = Math.round((b.range[0] + b.range[1]) / 20) * 10;
  $('#t-gsm').innerHTML = `<span>${b.range[0]}</span><span>${mid}</span><span>${b.range[1]}</span>`;
  // placements available per block
  const allowed = S.block === 'tote' ? ['front', 'back'] : S.block === 'coverall' ? ['chest', 'back', 'sleeve'] : Object.keys(PLACES);
  S.places = S.places.filter((p) => allowed.includes(p)); if (!S.places.length) S.places = [allowed[0]];
  $('#c-place').innerHTML = allowed.map((k) => `<label><input type="checkbox" name="place" value="${k}" ${S.places.includes(k) ? 'checked' : ''}><span>${PLACES[k]}${S.block === 'tote' && k === 'front' ? ', face A' : S.block === 'tote' && k === 'back' ? ', face B' : ''}</span></label>`).join('');
  $('#c-sizes').closest('fieldset').hidden = S.block === 'tote';
  $$('#c-trims input[value="label"], #c-trims input[value="sticker"]').forEach((i) => { i.closest('label').hidden = S.block === 'tote'; });
}

// ---------- instruments ----------
let last = {};
const tw = { unit: 0, total: 0, lead: 0 };
function readout(key, value, el, fmtFn) {
  if (reduced() || last.first === undefined) { tw[key] = value; el.textContent = fmtFn(value); return; }
  gsap.to(tw, { [key]: value, duration: 0.6, ease: 'expo.out', overwrite: 'auto', onUpdate: () => { el.textContent = fmtFn(tw[key]); } });
}

function drawSvg(force) {
  const key = [S.block, S.method, S.places.join(), S.view, S.inks].join('|');
  const fill = COLOURS[S.active] || '#F3F3EF';
  const host = $('#svg');
  if (!force && key === last.svgKey && S.block !== 'tote' && host.querySelector('svg')) {
    // only the colour changed: let the fill transition run
    $$('.garment__body', host).forEach((p) => p.setAttribute('fill', fill));
    host.querySelector('path[d^="M150 56"]')?.setAttribute('fill', fill);
    if (last.dark !== isDarkHex(fill)) return drawSvg(true);
    return;
  }
  const chart = CHART_BASE[S.block] || CHART_BASE.tee;
  host.innerHTML = garmentSvg(S.block, { colour: fill, method: S.method, placements: S.method === 'none' ? [] : S.places, view: S.view, dims: measureFor(chart, 'M'), id: 'qb', title: `${BLOCKS[S.block].label} ${S.view} flat in ${S.active}` });
  const newBlock = last.block !== S.block; last.svgKey = key; last.block = S.block; last.dark = isDarkHex(fill);
  if (newBlock) measureIn(host, 0.05);
  else if (!reduced()) gsap.from('#svg .garment__print > *', { opacity: 0, scale: 0.6, transformOrigin: 'center', transformBox: 'fill-box', duration: 0.45, ease: 'back.out(2)', stagger: 0.05 });
}
const isDarkHex = (hex) => { const n = parseInt(hex.slice(1), 16); return (0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) < 70; };

function legend(p) {
  const rows = [
    ['Block', BLOCKS[S.block].label], ['Fabric', p.fabric], ['Weight', `${S.gsm} GSM`],
    ['Colour', `${S.active}${S.colours.length > 1 ? ` +${S.colours.length - 1}` : ''}`],
    ['Deco', S.method === 'none' ? 'Blank' : `${METHODS[S.method]}${S.method === 'screen' ? `, ${S.inks}c` : ''}`],
    ['Place', S.method === 'none' ? 'n/a' : S.places.map((x) => PLACES[x]).join(', ')],
    ['Setup', p.setup ? fmt(p.setup) : 'None'],
  ];
  $('#legend').innerHTML = rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('');
}

function tierbar(p) {
  const bounds = [...TIERS.map((t) => t.min), 15000];
  $('#tierbar').innerHTML = TIERS.map((t, i) => {
    const w = (pos(bounds[i + 1]) - pos(bounds[i])) * 100;
    return `<div class="tierbar__seg ${p.tier === t ? 'is-active' : ''}" style="width:${w}%">${t.k < 1 ? `−${Math.round((1 - t.k) * 100)}%` : 'base'}</div>`;
  }).join('') + `<span class="tierbar__needle" style="left:${pos(S.qty) * 100}%"></span>`;
  $('#tierticks').innerHTML = TIERS.map((t) => `<span style="left:${pos(t.min) * 100}%">${t.min >= 1000 ? `${t.min / 1000}k` : t.min}</span>`).join('') + '<span style="left:100%">15k</span>';
  const next = TIERS.find((t) => t.min > S.qty);
  $('#r-tier').textContent = `${num(S.qty)} pcs, ${p.tier.k < 1 ? `${Math.round((1 - p.tier.k) * 100)}% off base` : 'base price'}`;
  $('#r-nudge').textContent = next ? `Add ${num(next.min - S.qty)} pcs to reach the ${num(next.min)} break: about ${fmt(p.at(next))} per piece.` : 'Top break reached. Above 20,000 pcs we quote by container.';
}

function leadChart(sch) {
  const total = sch.total;
  $('#lead').innerHTML = sch.rows.map(([n, s, d]) => `<div class="lead__row"><span>${esc(n)}</span><span class="lead__track"><span class="lead__bar" style="left:${(s / total) * 100}%;width:${(d / total) * 100}%"></span></span></div>`).join('');
  const date = addWorkdays(total).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  $('#r-days').textContent = `${total} days, about ${date}`;
}

function sizesUI() {
  $$('#c-sizes input').forEach((inp, i) => { if (document.activeElement !== inp) inp.value = S.split[i]; });
  const sum = S.split.reduce((a, b) => a + b, 0) || 1;
  $('#sizebar').innerHTML = S.split.map((n) => `<i style="width:${(n / sum) * 100}%"></i>`).join('');
  $('#v-split').textContent = S.block === 'tote' ? '' : S.split.join(' / ');
}

function update() {
  const p = price(); const sch = schedule();
  $('#v-block').textContent = BLOCKS[S.block].label;
  $('#v-gsm').textContent = S.gsm;
  $('#v-colours').textContent = `${S.colours.length} selected`;
  $('#v-method').textContent = METHODS[S.method];
  $('#v-inks').textContent = S.inks;
  $('#v-qty').textContent = num(S.qty);
  $('#c-inks').hidden = S.method !== 'screen';
  $('#c-place-wrap').hidden = S.method === 'none';
  const qs = $('#c-qty'); if (document.activeElement !== qs) qs.value = sliderFromQ(S.qty); qs.setAttribute('aria-valuetext', `${num(S.qty)} pieces`);
  $('#c-gsm').setAttribute('aria-valuetext', `${S.gsm} GSM`);
  const qn = $('#c-qtyn'); if (document.activeElement !== qn) qn.value = S.qty;
  sizesUI(); drawSvg(); legend(p); tierbar(p); leadChart(sch);
  readout('unit', p.unit, $('#r-unit'), (v) => fmt(v));
  readout('total', p.total, $('#r-total'), (v) => fmt(v));
  readout('lead', sch.total, $('#r-lead'), (v) => `${Math.round(v)} days`);
  $('#d-unit').textContent = fmt(p.unit); $('#d-total').textContent = fmt(p.total);
  $('#r-sample').textContent = fmt(store.getProduct('pp-sample').price);
  const per = Math.floor(S.qty / S.colours.length);
  $('#r-warn').textContent = per < 100 ? `Each colourway needs 100 pcs. ${S.colours.length} colourways need at least ${num(S.colours.length * 100)} pcs.` : `Deposit at order, 30%: about ${fmt(Math.round(p.total * 1.11 * 0.3))} incl. PPN.`;
  last.first = false;
  try { sessionStorage.setItem('sw:quote', JSON.stringify(S)); } catch { /* private mode */ }
}

// ---------- events ----------
const form = $('#qb');
form.addEventListener('change', (e) => {
  const t = e.target;
  if (t.name === 'block') { S.block = t.value; syncBlock(); if (S.block === 'tote' && !['Natural', 'Jet black', 'Navy'].includes(S.active)) { /* keep chosen */ } }
  if (t.id === 'c-fabric') S.fabric = Number(t.value);
  if (t.name === 'method') S.method = t.value;
  if (t.name === 'colour') {
    const on = $$('#c-colours input:checked').map((i) => i.value);
    if (!on.length) { t.checked = true; return; }
    S.colours = on; S.active = t.checked ? t.value : on.at(-1);
  }
  if (t.name === 'place') { const on = $$('#c-place input:checked').map((i) => i.value); if (!on.length) { t.checked = true; return; } S.places = on; }
  if (t.name === 'trim') S.trims = $$('#c-trims input:checked').map((i) => i.value);
  if (t.id === 'c-qtyn') { S.qty = gsap.utils.clamp(100, 20000, Math.round(Number(t.value) || 100)); S.split = splitFrom(S.qty, S.ratio); }
  update();
});
form.addEventListener('input', (e) => {
  const t = e.target;
  if (t.id === 'c-gsm') S.gsm = Number(t.value);
  if (t.id === 'inks') S.inks = Number(t.value);
  if (t.id === 'c-qty') { S.qty = qFromSlider(Number(t.value)); S.split = splitFrom(S.qty, S.ratio); }
  if (t.dataset.size !== undefined) {
    S.split[Number(t.dataset.size)] = Math.max(0, Math.floor(Number(t.value) || 0));
    S.qty = Math.max(100, S.split.reduce((a, b) => a + b, 0));
    S.ratio = S.split.map((n) => n || 0);
  }
  if (['c-gsm', 'inks', 'c-qty'].includes(t.id) || t.dataset.size !== undefined) update();
});
form.addEventListener('click', (e) => {
  const r = e.target.closest('[data-ratio]'); if (!r) return;
  S.ratio = r.dataset.ratio.split(',').map(Number); S.split = splitFrom(S.qty, S.ratio); update();
});
// hovering a swatch previews it on the flat (pointer only), the checked state still decides the order
$('#c-colours').addEventListener('pointerover', (e) => {
  const i = e.target.closest('.swatch')?.querySelector('input'); if (!i || matchMedia('(hover: none)').matches) return;
  const keep = S.active; S.active = i.value; drawSvg(); S.active = keep;
});
$('#c-colours').addEventListener('pointerleave', () => drawSvg());
$('.qb__view').addEventListener('click', (e) => {
  const b = e.target.closest('[data-view]'); if (!b) return;
  S.view = b.dataset.view; $$('.qb__view button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); drawSvg(true);
});
$('#sample').addEventListener('click', () => {
  const b = BLOCKS[S.block];
  const map = { tee: 'T-shirt', heavy: 'T-shirt', hoodie: 'Hoodie', polo: 'Polo', shirt: 'Work shirt', uniform: 'Uniform shirt', coverall: 'Coverall', tote: 'Tote' };
  store.cart.add('pp-sample', { qty: 1, options: {
    garment: map[S.block], round: 'Proto, 2 pcs in size M', fabric: `${FABRICS[b.family][S.fabric][0]}, ${S.gsm} GSM`, colour: S.active,
    decoration: S.method === 'none' ? 'Blank' : `${METHODS[S.method]}, ${S.places.map((x) => PLACES[x]).join(' + ')}`,
  } });
  openDrawer();
});

// ---------- RFQ + tech pack ----------
const files = [];
const drop = $('#drop'); const fileIn = $('#techpack');
const sizeTxt = (b) => (b > 1e6 ? `${(b / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1e3))} KB`);
function listFiles() {
  $('#files').innerHTML = files.map((f, i) => `<li><span>${esc(f.name)}</span><span>${sizeTxt(f.size)} <button type="button" class="textbtn" data-rm="${i}" aria-label="Remove ${esc(f.name)}">Remove</button></span></li>`).join('');
}
function addFiles(list) {
  for (const f of list) {
    if (f.size > 25e6) { $('#files').insertAdjacentHTML('beforeend', `<li class="msg--bad">${esc(f.name)} is over 25 MB</li>`); continue; }
    if (!files.some((x) => x.name === f.name && x.size === f.size)) files.push({ name: f.name, size: f.size });
  }
  listFiles();
}
fileIn.addEventListener('change', () => { addFiles(fileIn.files); fileIn.value = ''; });
['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('is-over'); }));
['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove('is-over'); }));
drop.addEventListener('drop', (e) => addFiles(e.dataTransfer.files));
$('#files').addEventListener('click', (e) => { const b = e.target.closest('[data-rm]'); if (b) { files.splice(Number(b.dataset.rm), 1); listFiles(); fileIn.focus(); } });

const rfq = $('#rfqform');
const RULES = { company: (v) => v.length > 1 || 'Enter your company name.', name: (v) => v.length > 1 || 'Enter your name.', email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || 'Enter a valid work email.' };
rfq.addEventListener('submit', (e) => {
  e.preventDefault();
  let first = null;
  for (const [k, rule] of Object.entries(RULES)) {
    const el = rfq.elements[k]; const ok = rule(el.value.trim());
    $(`#e-r-${k}`).textContent = ok === true ? '' : ok;
    el.setAttribute('aria-invalid', String(ok !== true));
    if (ok !== true) { el.setAttribute('aria-describedby', `e-r-${k}`); first ??= el; }
  }
  if (first) { first.focus(); return; }
  const p = price(); const ref = 'RFQ-' + Date.now().toString(36).toUpperCase().slice(-6);
  const entry = { ref, at: new Date().toISOString(), spec: { ...S }, unit: p.unit, total: p.total, files: files.map((f) => f.name), company: rfq.elements.company.value.trim(), email: rfq.elements.email.value.trim() };
  try { const k = 'ps:garment-oem:rfq'; localStorage.setItem(k, JSON.stringify([entry, ...JSON.parse(localStorage.getItem(k) || '[]')])); } catch { /* ignore */ }
  const ok = $('#rfq-ok');
  ok.innerHTML = `<p class="label">Request received</p><h3>${esc(ref)}</h3><p>${num(S.qty)} pcs of ${esc(BLOCKS[S.block].label.toLowerCase())}, ${esc(p.fabric.toLowerCase())} ${S.gsm} GSM, estimated ${fmt(p.unit)} per piece. ${files.length ? `${files.length} tech pack ${files.length === 1 ? 'file' : 'files'} attached.` : 'No tech pack attached; we will work from our block.'}</p><p class="note">A merchandiser writes to ${esc(entry.email)} within one working day. Demo: nothing is sent.</p>`;
  ok.hidden = false; ok.focus();
  rfq.reset(); files.length = 0; listFiles();
});

// restore a spec from this session
try { const saved = JSON.parse(sessionStorage.getItem('sw:quote') || 'null'); if (saved && BLOCKS[saved.block]) Object.assign(S, saved); } catch { /* ignore */ }
if (!S.split.length) S.split = splitFrom(S.qty, S.ratio);
buildControls();
update();
reveals();
