import { initPage, art, label, $, $$, esc } from './ui.js';
import { ARTISTS, WORKS } from './data.js';

initPage('artists');
$('#aindex').innerHTML = ARTISTS.map((a) => `<li><a href="#${a.id}">${esc(a.name)}</a></li>`).join('');
$('#alist').innerHTML = ARTISTS.map((a) => {
  const works = WORKS.filter((w) => w.artist === a.id);
  return `<section class="artist" id="${a.id}" aria-labelledby="h-${a.id}">
    <div class="artist__head">
      <div><h2 id="h-${a.id}">${esc(a.name)}</h2><p class="artist__meta">Born ${a.born} in ${esc(a.place)}. ${esc(a.practice)}.</p></div>
      <div><blockquote><p>“${esc(a.quote)}”</p></blockquote><p class="muted">${esc(a.bio)}</p></div>
    </div>
    <div class="more">${works.map((w) => `<a class="card" href="product.html?id=${w.id}"><span class="card__stage">${art(w, { vt: true })}</span>${label(w, { tag: 'h3' })}</a>`).join('')}</div>
  </section>`;
}).join('');
const links = $$('#aindex a');
const io = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) links.forEach((l) => l.classList.toggle('is-active', l.hash === `#${e.target.id}`));
}), { rootMargin: '-40% 0px -55% 0px' });
$$('.artist').forEach((s) => io.observe(s));
if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
