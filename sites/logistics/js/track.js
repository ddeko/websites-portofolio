// Demo tracker: builds a believable, deterministic trip from the waybill digits.
// Nothing is looked up; the page says so.
import { gsap } from 'gsap';
import { PORTS, LOOP } from './chart-data.js';
import { motion } from './main.js';

const RE = /^SLT-?(\d{4})-?(\d{4})$/i;
const SAMPLES = { '44710920': 4, '20931187': 8, '88100402': 2 };
const byCode = Object.fromEntries(PORTS.map((p) => [p.code, p]));
const order = LOOP.map((l) => l.from);

function rng(seed) { let s = seed % 2147483647 || 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
const fmt = (d) => d.toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short' }) + ', ' + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

function trip(digits) {
  const r = rng(+digits);
  const a = Math.floor(r() * order.length);
  const hops = 1 + Math.floor(r() * 4);
  const b = (a + hops) % order.length;
  const from = byCode[order[a]], to = byCode[order[b]];
  const via = []; for (let i = 1; i < hops; i++) via.push(byCode[order[(a + i) % order.length]]);
  const services = r() > 0.5 ? 'SEA + DOOR' : 'SEA + ROAD';
  const pcs = 1 + Math.floor(r() * 18);
  const kg = Math.round(pcs * (80 + r() * 900));
  const steps = [
    ['Booked', 'Waybill issued, collection booked', from.name],
    ['Collected', 'Picked up by Selat truck, seal checked', `${from.island} industrial area`],
    ['Gate in', `Weighed at ${from.code} gate, ${kg.toLocaleString('en-GB')} kg`, `${from.name} port`],
    ['Loaded', 'Loaded on KM Sela 3, stowed by port order', `${from.name}, berth ${1 + Math.floor(r() * from.berths)}`],
    ['Sailed', via.length ? `Under way, calling at ${via.map((v) => v.name).join(', ')}` : 'Under way, direct leg', 'Saruma straits'],
    ['Discharged', 'Landed by ship’s crane, free time 3 days', `${to.name} port`],
    ['Customs and gate out', 'Released, handed to last mile', `${to.name} gate`],
    ['Out for delivery', 'On van, 2 hour slot confirmed by text', to.island],
    ['Delivered', 'Signed for, photo and GPS point attached', to.island],
  ];
  const now = SAMPLES[digits] ?? 2 + Math.floor(r() * 7);
  // timestamps: work back from now for done steps, forward for planned ones
  const gaps = [0, 5, 2, 30, 14 + hops * 18, 3, 20, 2, 3];
  const t0 = new Date(); t0.setMinutes(0, 0, 0);
  const times = []; let t = t0.getTime();
  for (let i = now; i >= 0; i--) { times[i] = new Date(t); t -= gaps[i] * 3600e3 * (0.8 + r() * 0.4); }
  t = t0.getTime();
  for (let i = now + 1; i < steps.length; i++) { t += gaps[i] * 3600e3; times[i] = new Date(t); }
  return { a, hops, from, to, services, pcs, kg, steps, times, now, eta: times[steps.length - 1] };
}

export function track() {
  const form = document.querySelector('[data-track-form]');
  const input = form.querySelector('input');
  const err = form.querySelector('#wb-err');
  const out = document.querySelector('[data-track-result]');
  const R = Object.fromEntries([...out.querySelectorAll('[data-r]')].map((el) => [el.dataset.r, el]));

  const svg = out.querySelector('svg.chart--track');
  function drawRoute(tr) {
    if (!svg) return;
    const ids = []; for (let i = 0; i < tr.hops; i++) ids.push(LOOP[(tr.a + i) % LOOP.length].id);
    const sailing = tr.now === 4, arrived = tr.now > 4;
    const act = sailing ? Math.floor((ids.length - 1) / 2) : -1;
    svg.querySelectorAll('.lane--loop').forEach((g) => {
      const k = ids.indexOf(g.dataset.lane);
      g.classList.toggle('is-on', k > -1);
      g.classList.toggle('is-done', k > -1 && (arrived || (sailing && k < act)));
      g.classList.toggle('is-active', k === act);
    });
    const codes = new Set(ids.flatMap((id) => id.split('-')));
    svg.querySelectorAll('.port').forEach((g) => { g.classList.toggle('is-on', codes.has(g.dataset.port)); g.classList.toggle('is-here', false); });
    let x, y, ang = 0;
    if (sailing) {
      const base = svg.querySelector(`[data-lane="${ids[act]}"] .lane__base`);
      const L = base.getTotalLength(), p = base.getPointAtLength(L / 2), q = base.getPointAtLength(L / 2 + 2);
      x = p.x; y = p.y; ang = (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI;
    } else {
      const port = arrived ? tr.to : tr.from;
      x = port.x; y = port.y - 22;
      svg.querySelector(`[data-port="${port.code}"]`)?.classList.add('is-here');
    }
    svg.querySelector('.vessel').setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${ang.toFixed(1)}) scale(${svg.clientWidth < 500 ? 1.6 : 1.2})`);
    R.legs.textContent = `${ids.length} leg${ids.length > 1 ? 's' : ''}, ${ids.map((id) => id.replace('-', ' to ')).join(', ')}`;
  }

  function show(raw, focus = true, sample = false) {
    const v = raw.trim().toUpperCase();
    const match = v.match(RE);
    if (!match) {
      err.textContent = v ? 'That does not look like a Selat waybill. It is SLT, then two groups of four digits.' : 'Enter a waybill number, or pick a sample below.';
      input.setAttribute('aria-invalid', 'true');
      out.hidden = true;
      input.focus();
      return;
    }
    err.textContent = ''; input.removeAttribute('aria-invalid');
    const no = `SLT-${match[1]}-${match[2]}`;
    input.value = no;
    const tr = trip(match[1] + match[2]);
    const done = tr.now === tr.steps.length - 1;
    R.no.textContent = no;
    R.status.textContent = tr.steps[tr.now][0];
    R.status.dataset.state = done ? 'delivered' : 'moving';
    R.from.textContent = `${tr.from.code} ${tr.from.name}`;
    R.to.textContent = `${tr.to.code} ${tr.to.name}`;
    R.svc.textContent = tr.services;
    R.pcs.textContent = `${tr.pcs} pallets`;
    R.kg.textContent = `${tr.kg.toLocaleString('en-GB')} kg`;
    R.eta.textContent = done ? 'Delivered' : fmt(tr.eta);
    R.timeline.innerHTML = tr.steps.map(([what, note, where], i) => {
      const cls = i < tr.now ? 'is-done' : i === tr.now ? 'is-now' : 'is-next';
      return `<li class="${cls}"><p class="timeline__when">${i > tr.now ? 'Planned ' : ''}${fmt(tr.times[i])}</p><p class="timeline__what">${what}${i === tr.now ? ' <span class="visually-hidden">(latest scan)</span>' : ''}</p><p class="timeline__where">${note}. ${where}.</p></li>`;
    }).join('');
    out.hidden = false;
    R.bar.style.width = '0%';
    requestAnimationFrame(() => { R.bar.style.width = `${Math.round(((tr.now + 1) / tr.steps.length) * 100)}%`; });
    if (!sample) history.replaceState(null, '', `?wb=${no}`);
    R.note.textContent = sample ? 'Sample shipment shown on arrival. Enter your own number above.' : 'Made-up trip generated from this number. No real cargo is looked up.';
    drawRoute(tr);
    if (!motion.reduce) gsap.from(R.timeline.children, { y: 30, opacity: 0, duration: 0.7, stagger: 0.05, ease: 'expo.out', clearProps: 'transform,opacity' });
    if (focus) out.focus();
  }

  form.addEventListener('submit', (e) => { e.preventDefault(); show(input.value); });
  form.querySelectorAll('[data-sample]').forEach((b) => b.addEventListener('click', () => { input.value = b.dataset.sample; show(b.dataset.sample); }));
  const q = new URLSearchParams(location.search).get('wb');
  show(q || 'SLT-4471-0920', false, !q);
}
