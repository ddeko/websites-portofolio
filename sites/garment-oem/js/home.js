import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mountChrome, reveals, measureIn, reduced, esc, fmt, $, $$, num } from './ui.js';
import { garmentSvg } from './drawing.js';
import { store, PRODUCTS, CHART_BASE } from './store.js';

mountChrome('home');

// hero flat
const fig = $('#hero-drawing');
fig.innerHTML = garmentSvg('tee', { colour: '#F5F6F2', dims: { chest: CHART_BASE.tee.chest, length: CHART_BASE.tee.length }, id: 'hero', title: 'Technical flat of a crew neck tee with chest and length dimensions' });

// blanks index
function renderIndex() {
  $('#index-rows').innerHTML = PRODUCTS.filter((p) => !p.sample).map((p) => {
    const low = p.tiers ? p.tiers.at(-1) : { price: p.price, min: p.moq };
    return `<a class="index__row" role="row" href="product.html?id=${p.id}">
      <span role="cell" class="mono">${esc(p.ref)}</span>
      <span role="cell" class="index__name">${esc(p.name)}</span>
      <span role="cell" class="index__fabric">${esc(p.fabric)}</span>
      <span role="cell" class="mono">${p.gsm}</span>
      <span role="cell" class="mono">${p.moq}</span>
      <span role="cell" class="mono index__price">${fmt(low.price)}<small> at ${num(low.min)}+</small></span>
    </a>`;
  }).join('');
}
renderIndex();
store.on(renderIndex);

if (!reduced()) {
  // intro: title lines rise from behind a rule, then the flat gets measured
  gsap.from('.hero__title .line', { yPercent: 18, duration: 1.1, ease: 'expo.out', stagger: 0.08 });
  gsap.from('.titleblock > div', { opacity: 0, y: 6, duration: 0.6, ease: 'power3.out', stagger: 0.05, delay: 0.2 });
  gsap.from('.hero__lede, .hero .ctas', { y: 10, duration: 0.8, ease: 'expo.out', delay: 0.35, stagger: 0.08 });
  gsap.from('#hero-drawing .garment__body', { opacity: 0, duration: 0.8, ease: 'power2.out', delay: 0.15 });
  measureIn(fig, 0.6);
  gsap.from('.hero__callouts .callout', { scale: 0, transformOrigin: 'center', svgOrigin: undefined, opacity: 0, duration: 0.5, ease: 'back.out(2)', stagger: 0.1, delay: 1.3 });

  // idle: the hem stitch keeps running, like the coverstitch machine feeding cloth
  const stitch = $('#hero-drawing .garment__stitch');
  // a needle walks the hem left to right and the stitch it leaves runs behind it
  const svg = $('#hero-drawing svg');
  const needle = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  needle.setAttribute('class', 'needle');
  needle.innerHTML = '<rect class="needle__foot" x="-16" y="-6" width="32" height="8"/><path d="M0 -46 L0 -2" fill="none"/><circle r="3.5"/>';
  const trail = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  trail.setAttribute('class', 'needle__trail');
  svg.append(trail);
  svg.append(needle);
  const x0 = 94; const span = 212; const y = 415;
  let off = 0; let visible = true;
  ScrollTrigger.create({ trigger: '.hero', start: 'top bottom', end: 'bottom top', onToggle: (s) => { visible = s.isActive; } });
  gsap.ticker.add((t, dt) => {
    if (!visible || !stitch) return;
    off -= dt * 0.012; stitch.style.strokeDashoffset = off.toFixed(2);
    const k = ((t * 0.09) % 1);
    const nx = x0 + span * k;
    needle.setAttribute('transform', `translate(${nx.toFixed(1)} ${(y + Math.sin(t * 18) * 3).toFixed(1)})`);
    trail.setAttribute('d', `M${x0} ${y} L${nx.toFixed(1)} ${y}`);
  });

  // gantt: a day cursor scrubs across the schedule as the section passes
  const day = $('#gantt-day');
  const rows = $$('.gantt__rows li');
  $('#gantt').classList.add('is-scrub');
  ScrollTrigger.create({
    trigger: '#gantt', start: 'top 75%', end: 'bottom 35%', scrub: 0.6,
    onUpdate: (s) => {
      const d = s.progress * 21;
      $('#gantt').style.setProperty('--p', s.progress.toFixed(4));
      day.textContent = Math.max(1, Math.ceil(d));
      rows.forEach((li) => {
        const st = +li.style.getPropertyValue('--s'); const en = +li.style.getPropertyValue('--e');
        const k = gsap.utils.clamp(0, 1, (d - st) / (en - st));
        li.style.setProperty('--k', k.toFixed(3));
        li.classList.toggle('is-live', d > st && d < en);
      });
    },
  });

  // tier needle on the CTA drifts through the price breaks
  gsap.to('#tier-needle', { left: '78%', duration: 6, ease: 'sine.inOut', yoyo: true, repeat: -1 });
}
reveals();
