import { initPage, art, label, money, $, $$, esc, param, store, openDrawer, toast, dims, availability } from './ui.js';
import { WORKS, KINDS, GALLERY, FRAMES, artistOf, workById, sizesOf, frameOf, framePrice, outerSize, variantId, optionLabels } from './data.js';

initPage('shop');

const w = workById(param('id') || '');
const PERSON = '<svg viewBox="0 0 50 170" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><circle cx="25" cy="11" r="9.5" fill="#c9c9c5"/><path d="M9 31 Q9 23 17 22 L33 22 Q41 23 41 31 L44 90 L38.5 91 L35.5 58 L34.5 168 L26.5 168 L25 101 L23.5 168 L15.5 168 L14.5 58 L11.5 91 L6 90 Z" fill="#c9c9c5"/></svg>';
const SOFA = '<svg viewBox="0 0 210 85" aria-hidden="true"><rect x="0" y="22" width="22" height="55" rx="6" fill="#5f6b66"/><rect x="188" y="22" width="22" height="55" rx="6" fill="#5f6b66"/><rect x="14" y="8" width="182" height="46" rx="8" fill="#6c7872"/><rect x="18" y="46" width="174" height="26" rx="5" fill="#7a8680"/><rect x="24" y="77" width="6" height="8" fill="#3a2a1d"/><rect x="180" y="77" width="6" height="8" fill="#3a2a1d"/></svg>';
const BENCH = '<svg viewBox="0 0 160 45" aria-hidden="true"><rect x="0" y="0" width="160" height="8" fill="#1d1d1d"/><rect x="8" y="8" width="5" height="37" fill="#1d1d1d"/><rect x="147" y="8" width="5" height="37" fill="#1d1d1d"/></svg>';
const SIDEBOARD = '<svg viewBox="0 0 160 75" aria-hidden="true"><rect x="0" y="0" width="160" height="62" fill="#b48a62"/><rect x="0" y="0" width="160" height="4" fill="#9c7350"/><line x1="80" y1="8" x2="80" y2="58" stroke="#9c7350"/><rect x="10" y="62" width="5" height="13" fill="#2b2219"/><rect x="145" y="62" width="5" height="13" fill="#2b2219"/></svg>';

if (!w) {
  document.title = 'Work not found | Galeri Sela';
  $('#pdp').innerHTML = `<div class="phead"><h1>This work is not <em>in the catalogue</em></h1><p>It may have been sold and taken down. <a class="ilink" href="shop.html">See all works</a>.</p></div>`;
} else {
  const a = artistOf(w);
  const sizes = sizesOf(w);
  const sel = { size: (sizes.find((s) => s.left > 0) || sizes[0]).id, frame: 'none', view: 'work', room: 'gallery' };
  document.title = `${w.title}, ${a.name} | Galeri Sela`;
  $('meta[name="description"]').setAttribute('content', `${w.title} (${w.year}) by ${a.name}. ${w.medium}, ${dims(sizes[0], w)}. ${w.unique ? 'Unique work' : `Edition of ${sizes[0].edition}`} at Galeri Sela, Yogyakarta.`);
  $('link[rel="canonical"]')?.setAttribute('href', `https://galerisela.example/product.html?id=${w.id}`);
  const ld = document.createElement('script'); ld.type = 'application/ld+json';
  ld.textContent = JSON.stringify({
    '@context': 'https://schema.org', '@type': ['Product', 'VisualArtwork'], name: w.title, alternateName: w.en,
    description: w.text, image: new URL(w.image, location.href).href, dateCreated: String(w.year),
    artMedium: w.medium, artform: KINDS[w.kind], width: { '@type': 'Distance', name: `${sizes[0].w} cm` }, height: { '@type': 'Distance', name: `${sizes[0].h} cm` },
    artEdition: w.unique ? '1' : String(sizes[0].edition),
    creator: { '@type': 'Person', name: a.name, birthDate: String(a.born), birthPlace: a.place },
    brand: { '@type': 'Organization', name: 'Galeri Sela' },
    offers: sizes.map((s) => ({ '@type': 'Offer', price: s.price, priceCurrency: 'IDR', availability: s.left > 0 ? 'https://schema.org/InStock' : 'https://schema.org/SoldOut', url: location.href, name: `${s.w} × ${s.h} cm` })),
  });
  document.head.append(ld);
  $('#crumb-artist').innerHTML = `<a href="artists.html#${a.id}">${esc(a.name)}</a>`;
  $('#crumb-title').textContent = w.title;
  if (w.kind === 'ceramic') { $('#tab-wall').textContent = 'Plinth'; $('#tab-home').textContent = 'Sideboard'; }

  const size = () => sizes.find((s) => s.id === sel.size);
  const price = () => size().price + (w.framing ? framePrice(size(), sel.frame) : 0);
  const soldOut = sizes.every((s) => s.left <= 0);

  function stage() {
    const box = $('#stage');
    const fig = art(w, { sizeId: sel.size, frameId: sel.frame, eager: true });
    const o = outerSize(w, size(), w.framing ? sel.frame : 'none');
    $('#stage-size').textContent = w.framing && sel.frame !== 'none' ? `Framed ${o.w} × ${o.h} cm` : dims(size(), w);
    if (sel.view === 'work') {
      box.innerHTML = `<div class="stage__work">${fig}</div>`;
      $('#stage-cap').textContent = w.kind === 'ceramic' ? 'Shown on its own, lit from the left' : 'The work, proportions exact';
      return;
    }
    const home = sel.view === 'home';
    const obj = w.kind === 'ceramic';
    const surface = obj ? (home ? 75 : 96) : 0;
    const centre = home ? Math.max(150, 85 + 22 + o.h / 2) : 150;
    const furniture = obj ? (home ? `<div class="room__bench" style="width:calc(160 * var(--cmr))">${SIDEBOARD}</div>` : '<div class="room__plinth"></div>')
      : (home ? `<div class="room__sofa">${SOFA}</div>` : `<div class="room__bench">${BENCH}</div>`);
    box.innerHTML = `<div class="room" data-room="${home ? 'home' : 'gallery'}">
      <div class="room__wall"></div><div class="room__floor"></div>
      <div class="room__scene">
        <div class="room__person">${PERSON}</div>
        ${furniture}
        <div class="room__piece" style="bottom:calc(${obj ? surface : centre} * var(--cmr));${obj ? 'translate:-50% 0' : ''}">${fig}</div>
      </div>
      <p class="room__ruler"><i></i>1 m</p>
    </div>`;
    $('#stage-cap').textContent = obj
      ? (home ? `On a 75 cm sideboard, next to a person 170 cm tall` : 'On a 96 cm gallery plinth, next to a person 170 cm tall')
      : (home ? `Hung ${Math.round(centre - o.h / 2 - 85)} cm above a 210 cm sofa, next to a person 170 cm tall` : 'Centred at 150 cm, the gallery hanging height, next to a person 170 cm tall');
    fit();
  }
  function fit() {
    const room = $('.room'); if (!room) return;
    const r = $('#stage').getBoundingClientRect();
    const cmr = Math.min(r.width * 0.94 / 460, (r.height * 0.82 * 0.96) / 290);
    room.style.setProperty('--cmr', `${cmr}px`);
  }
  addEventListener('resize', fit);

  function info() {
    const s = size(); const av = availability(w);
    const inCart = store.cart.items().some((i) => i.product.baseId === w.id);
    const btn = soldOut
      ? `<button class="btn btn--wide" data-testid="add-to-cart" disabled>Sold</button><p class="small" style="margin-top:.75rem"><a class="ilink" href="mailto:${GALLERY.email}?subject=${encodeURIComponent(`Works like ${w.title}`)}">Ask about similar works by ${esc(a.name)}</a></p>`
      : `<button type="button" class="btn btn--wide" data-testid="add-to-cart"><span>${w.unique && inCart ? 'In your cart, view it' : 'Add to cart'}</span></button>`;
    const sizeOpts = !w.unique ? `<fieldset class="opt"><legend>Size and edition</legend><div class="opt__list">${sizes.map((x) => `
      <label><input type="radio" name="size" value="${x.id}"${x.id === sel.size ? ' checked' : ''}${x.left <= 0 ? ' disabled' : ''}>
      <span>${x.w} × ${x.h} cm<small>Edition of ${x.edition}, ${x.left ? `${x.left} left` : 'sold out'}</small></span><span class="tnum">${money(x.price)}</span></label>`).join('')}</div></fieldset>` : '';
    const frameOpts = w.framing ? `<fieldset class="opt"><legend>Framing</legend><div class="opt__list">${FRAMES.map((f) => `
      <label><input type="radio" name="frame" value="${f.id}"${f.id === sel.frame ? ' checked' : ''}>
      <span><span class="sw" style="background:${f.color || '#fff'}" aria-hidden="true"></span>${f.label}<small>${f.id === 'none' ? (w.kind === 'textile' ? 'With an oak hanging batten' : w.kind === 'painting' ? 'Stretched, ready to hang' : 'Flat in an archival folder') : f.note}</small></span>
      <span class="tnum">${f.rate ? `+ ${money(framePrice(s, f.id))}` : 'Included'}</span></label>`).join('')}</div></fieldset>` : '';
    $('#info').innerHTML = `
      <p class="label__artist"><a href="artists.html#${a.id}">${esc(a.name)}</a> <span>(b. ${a.born}, ${esc(a.place)})</span></p>
      <h1><i>${esc(w.title)}</i>, ${w.year}</h1>
      <p class="info__en">${esc(w.en)}</p>
      <p class="info__price">${money(price())}</p>
      <p class="info__avail">${av.sold ? '<span class="dot" aria-hidden="true"></span>Sold' : w.unique ? 'Available, one of one' : `${s.left} of ${s.edition} left in this size`}</p>
      <dl>
        <dt>Medium</dt><dd>${esc(w.medium)}</dd>
        <dt>Size</dt><dd class="tnum">${dims(s, w)}</dd>
        <dt>Edition</dt><dd>${w.unique ? 'Unique work' : `Edition of ${s.edition}, numbered and signed`}</dd>
        <dt>Category</dt><dd>${KINDS[w.kind]}</dd>
        <dt>Certificate</dt><dd>Signed by the artist and the gallery</dd>
      </dl>
      <form id="buy" novalidate>
        ${sizeOpts}${frameOpts}
        ${btn}
      </form>
      <div class="notes">
        <details open><summary>Certificate of authenticity</summary><p>Each work ships with a certificate signed by ${esc(a.name)} and Galeri Sela, with the title, medium, dimensions, ${w.unique ? 'date' : 'edition number'} and a photograph of the work. We keep a copy in the gallery archive for resale and insurance.</p></details>
        <details><summary>Insured shipping</summary><p>Crated art courier across Java and Bali, ${money(1500000)}, with installation on request. DHL Express worldwide, ${money(4200000)}, in a wooden crate. Or collect from the gallery for free. Every shipment is insured for the full price, door to door.</p></details>
        <details><summary>Returns</summary><p>If the work is not right on your wall, return it within 14 days of delivery in its original crate for a full refund. We collect it within Java at our cost.</p></details>
        <details><summary>See it in person</summary><p>${GALLERY.address}. ${GALLERY.hours}. <a class="ilink" href="mailto:${GALLERY.email}?subject=${encodeURIComponent(`Viewing: ${w.title}`)}">Book a private viewing</a>.</p></details>
      </div>`;
    $$('input[name="size"]').forEach((r) => r.addEventListener('change', () => { sel.size = r.value; update(); }));
    $$('input[name="frame"]').forEach((r) => r.addEventListener('change', () => { sel.frame = r.value; update(); }));
    $('#buy').addEventListener('submit', (e) => e.preventDefault());
    $('[data-testid="add-to-cart"]:not([disabled])')?.addEventListener('click', add);
  }
  function update() {
    const focused = document.activeElement?.name ? `input[name="${document.activeElement.name}"][value="${document.activeElement.value}"]` : null;
    info(); stage();
    if (focused) $(focused)?.focus();
  }
  function add() {
    const already = store.cart.items().find((i) => i.product.baseId === w.id);
    if (w.unique && already) { openDrawer(already.key); toast('This is a unique work and it is already in your cart.'); return; }
    const key = store.cart.add(variantId(w, sel.size, sel.frame), { qty: 1, options: optionLabels(w, sel.size, sel.frame) });
    const c = $('.hdr__cart .count'); c?.classList.add('bump'); setTimeout(() => c?.classList.remove('bump'), 400);
    openDrawer(key);
    info();
  }

  $$('[data-view]').forEach((b) => b.addEventListener('click', () => {
    sel.view = b.dataset.view;
    $$('[data-view]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    stage();
  }));

  info(); stage();

  $('#about').innerHTML = `<div class="about">
    <h2 class="h2" id="about-h" style="font-size:var(--t-l)">About <em>the work</em></h2>
    <div class="about__text"><p style="font-size:var(--t-m);font-family:var(--serif);line-height:1.35">${esc(w.text)}</p>
      <blockquote><p>“${esc(a.quote)}”</p></blockquote>
      <p class="muted">${esc(a.bio)}</p>
      <p><a class="ilink" href="artists.html#${a.id}">More about ${esc(a.name)}</a></p></div></div>`;
  const others = WORKS.filter((x) => x.id !== w.id && (x.artist === w.artist)).concat(WORKS.filter((x) => x.artist !== w.artist && x.kind === w.kind)).slice(0, 3);
  $('#more').innerHTML = `<h2 class="h2" id="more-h" style="font-size:var(--t-l)">Also on the wall</h2>
    <div class="more">${others.map((x) => `<a class="card" href="product.html?id=${x.id}"><span class="card__stage">${art(x, { vt: true })}</span>${label(x, { tag: 'h3' })}</a>`).join('')}</div>`;
}
