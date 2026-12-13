import { boot, $, $$, esc, card, livePrices, observeReveals, openDrawer, stars, reduced } from '../ui.js';
import { store, fmt, imgFor } from '../store.js';
import { CATEGORIES, SUB_FREQ, SUB_DISCOUNT } from '../data.js';
import { param } from '/shared/commerce.js';
import { gsap } from 'gsap';

const p = store.getProduct(param('id'));
const root = $('#pdp');

function notFound() {
  document.title = 'Product not found | Embun';
  $('#crumb-cat').textContent = 'Not found'; $('#lens-slot').remove(); $('.buy').classList.add('span-all');
  $('#p-name').textContent = 'We could not find that bottle.'; $('#p-kicker').textContent = 'Not found'; $('#p-tag').textContent = 'It may have been renamed. The whole range is one tap away.'; $('#buy-rest').innerHTML = `<div class="buy__row"><a class="btn" href="shop.html"><span>Back to the shop</span></a></div>`;
}

function regNo(p) {
  let h = 0; for (const c of p.id) h = (h * 31 + c.charCodeAt(0)) % 1e9;
  return `NA18${String(h).padStart(9, '0')}`;
}

function jsonLd(p) {
  document.querySelector('link[rel=canonical]')?.setAttribute('href', `https://embun.example/product.html?id=${p.id}`);
  const s = document.createElement('script');
  s.type = 'application/ld+json';
  s.textContent = JSON.stringify({
    '@context': 'https://schema.org', '@type': 'Product', name: p.name, description: p.tagline, image: new URL(p.image, location.href).href,
    brand: { '@type': 'Brand', name: 'Embun' }, sku: p.id,
    aggregateRating: { '@type': 'AggregateRating', ratingValue: p.rating, reviewCount: p.reviews },
    offers: { '@type': 'Offer', price: p.price, priceCurrency: 'IDR', availability: 'https://schema.org/InStock', url: location.href },
  });
  document.head.appendChild(s);
}

function render() {
  const cat = CATEGORIES.find((c) => c.id === p.category);
  const sub = p.sub ? store.getProduct(`${p.id}--sub`) : null;
  const shades = p.options?.shade || null;
  document.title = `${p.name}, ${p.size} | Embun`;
  $('meta[name=description]').setAttribute('content', `${p.tagline} Key actives: ${p.actives.map((a) => a.name).join(', ')}.`);
  $('meta[property="og:title"]').setAttribute('content', `${p.name} | Embun`);
  $('#crumb-cat').innerHTML = `<a class="link" href="shop.html?cat=${p.category}">${esc(cat?.label || '')}</a>`;

  $("#p-kicker").textContent = `${cat?.label || ""}, ${p.size}`;
  $("#p-name").textContent = p.name;
  $("#p-tag").textContent = p.tagline;
  $("#lens-slot").outerHTML = `<div class="lens glass glass--clear" id="lens">
    <img class="lens__img" id="lens-img" src="${imgFor(p, shades ? { shade: shades[0] } : {})}" alt="${esc(p.name)}, generated bottle illustration" width="400" height="500" fetchpriority="high">
    <div class="lens__beads" aria-hidden="true"></div>
  </div>`;
  $("#buy-rest").innerHTML = `
    <p class="buy__rate">${stars(p.rating)} <span><b>${p.rating.toFixed(1)}</b> from <a class="link" href="#rev-title">${p.reviews.toLocaleString('en')} reviews</a></span></p>
    <p class="buy__price" id="price" aria-live="polite"></p>
    <form id="buy-form" novalidate>
      ${shades ? `<fieldset class="buy__group"><legend>Shade: <span id="shade-name">${shades[0]}</span></legend><div class="swatches">
        ${shades.map((s, i) => `<label class="swatch"><input type="radio" name="shade" value="${s}"${i === 0 ? ' checked' : ''}><i style="background:${p.swatches[s]}"></i>${s}</label>`).join('')}</div></fieldset>` : ''}
      ${sub ? `<fieldset class="buy__group"><legend>How often</legend><div class="stack plan">
        <label class="opt"><input type="radio" name="plan" value="once" checked><span class="opt__t">One-time purchase</span><span class="opt__p" data-price="${p.price}"></span></label>
        <label class="opt"><input type="radio" name="plan" value="sub"><span class="opt__t">Subscribe and save ${Math.round(SUB_DISCOUNT * 100)}%<span class="opt__s">Delivered on your schedule. Skip or cancel any time.</span></span><span class="opt__p" data-price="${sub.price}"></span></label>
        <div class="field" id="freq-wrap" hidden><label for="freq">Deliver</label><select class="select input" id="freq">${SUB_FREQ.map((f, i) => `<option${i === 1 ? ' selected' : ''}>${f}</option>`).join('')}</select></div>
      </div></fieldset>` : ''}
      <div class="buy__row">
        <div class="stepper" role="group" aria-label="Quantity"><button type="button" data-q="-1" aria-label="Decrease quantity">−</button><output id="qty" aria-live="polite">1</output><button type="button" data-q="1" aria-label="Increase quantity">+</button></div>
        <button type="submit" class="btn" data-testid="add-to-cart"><span>Add to bag</span><span class="arrow" aria-hidden="true">→</span></button>
      </div>
    </form>
    <p class="buy__note">Two free samples of your choice with every order. Ships from Bandung within one working day.</p>
    <div class="details">
      ${p.includes ? `<details open><summary>What is inside</summary><div class="in"><div class="includes">${p.includes.map((id) => { const q = store.getProduct(id); return `<a href="product.html?id=${q.id}"><img src="${q.image}" alt="" width="48" height="60"><span>${esc(q.name)}</span><span class="small" data-price="${q.price}"></span></a>`; }).join('')}</div></div></details>` : ''}
      <details${p.includes ? '' : ' open'}><summary>Key actives</summary><div class="in"><table class="actives"><thead><tr><th scope="col">Ingredient</th><th scope="col">Dose</th><th scope="col">What it does</th></tr></thead><tbody>
        ${p.actives.map((a) => `<tr><td>${esc(a.name)}</td><td class="pct">${a.pct || 'Under 1%'}</td><td>${esc(a.role)}</td></tr>`).join('')}</tbody></table>
        <p class="about">${esc(p.about)}</p></div></details>
      <details><summary>Skin types and texture</summary><div class="in"><div class="tags">${p.skin.map((s) => `<span class="tag">${esc(s)}</span>`).join('')}</div><p class="about">Texture: ${esc(p.texture)}.</p></div></details>
      <details><summary>How to use</summary><div class="in"><ol class="steps">${p.howTo.map((s) => `<li>${esc(s)}</li>`).join('')}</ol></div></details>
      <details><summary>Registration and safety</summary><div class="in"><p>BPOM notification number <span class="reg">${regNo(p)}</span>, a placeholder: this brand is fictional.</p><p class="about">Patch test on the inner arm for 24 hours before first use.</p></div></details>
    </div>
  </div>`;

  const rev = $('#reviews-sec');
  rev.hidden = false;
  rev.innerHTML = `<div class="reviews glass" data-reveal>
    <div><h2 id="rev-title" class="h-m">What reviewers say</h2>
      <p class="reviews__avg">${p.rating.toFixed(1)}<span class="sr-only"> out of 5</span></p>
      <p>${stars(p.rating)} <span class="small muted">${p.reviews.toLocaleString('en')} reviews</span></p>
      <ul class="bars" aria-label="Rating distribution">${p.dist.map((d, i) => `<li><span>${5 - i} star</span><span class="b"><i style="width:${d}%"></i></span><span class="muted">${d}%</span></li>`).join('')}</ul>
      <p class="small muted about">Illustrative reviews for a concept store.</p></div>
    <div class="quotes">${p.quotes.map((q) => `<figure class="quote"><blockquote><p>“${esc(q.text)}”</p></blockquote><figcaption>${stars(q.stars)} <span>${esc(q.name)}, ${esc(q.skin.toLowerCase())} skin</span></figcaption></figure>`).join('')}</div>
  </div>`;

  const pairs = store.products.filter((x) => !x.hidden && x.id !== p.id && x.category !== p.category && x.category !== 'routine').slice(0, 3);
  $('#pairs-sec').hidden = false;
  $('#pairs').innerHTML = pairs.map((x) => card(x)).join('');

  // price and options
  const form = $('#buy-form');
  let qty = 1;
  const plan = () => (sub && form.querySelector('[name=plan]:checked')?.value === 'sub' ? 'sub' : 'once');
  const renderPrice = () => {
    const unit = plan() === 'sub' ? sub.price : p.price;
    $('#price').innerHTML = `${fmt(unit * qty)}${plan() === 'sub' ? ` <s><span class="sr-only">was </span>${fmt(p.price * qty)}</s>` : ''}`;
    $('#qty').textContent = qty;
    if ($('#freq-wrap')) $('#freq-wrap').hidden = plan() !== 'sub';
  };
  form.addEventListener('change', (e) => {
    if (e.target.name === 'shade') { $('#shade-name').textContent = e.target.value; swapImage(imgFor(p, { shade: e.target.value })); }
    renderPrice();
  });
  $$('[data-q]', form).forEach((b) => b.addEventListener('click', () => { qty = Math.max(1, Math.min(9, qty + +b.dataset.q)); renderPrice(); }));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const options = {};
    const shade = form.querySelector('[name=shade]:checked');
    if (shade) options.shade = shade.value;
    let id = p.id;
    if (plan() === 'sub') { id = sub.id; options.plan = $('#freq').value; }
    store.cart.add(id, { qty, options });
    const bag = $('.bag'); bag.classList.add('is-bump'); setTimeout(() => bag.classList.remove('is-bump'), 400);
    openDrawer();
  });
  renderPrice();
  store.on(renderPrice);

  function swapImage(src) {
    const img = $('#lens-img');
    if (reduced()) { img.src = src; return; }
    gsap.to(img, { opacity: 0, filter: 'blur(8px)', duration: 0.22, onComplete: () => { img.src = src; gsap.to(img, { opacity: 1, filter: 'blur(0px)', duration: 0.5 }); } });
  }

  jsonLd(p);
}

if (!p || p.hidden) notFound(); else render();
livePrices();
boot({ current: 'shop', fog: 0.88 });
observeReveals();
