import { boot, cardHTML, money, esc, PHOTO_ALT, reveals, reduced, gsap, $, $$, openCart, openDialog, toast } from './ui.js';
import { store, LOOKS, CATEGORIES, COLORS, stockOf, stockState, firstAvailableSize } from './store.js';
import { param } from '/shared/commerce.js';

boot('shop');

const p = store.getProduct(param('id'));
const root = $('#pdp');

if (!p) {
  document.title = 'Piece not found | BLOK';
  root.innerHTML = `<div class="phead"><h1>Not here</h1><div class="phead__aside"><p>That piece is not in drop 04, or the link is broken.</p><a class="btn" href="shop.html"><span>Back to the shop</span></a></div></div>`;
} else {
  render();
}

function render() {
  const cat = CATEGORIES.find((c) => c.id === p.category);
  const look = LOOKS.find((l) => l.pieces.includes(p.id));
  const views = [
    { src: `/assets/fashion/${p.photo}.jpg`, label: 'Full look', alt: PHOTO_ALT[p.photo], style: '' },
    { src: `/assets/fashion/${p.photo}.jpg`, label: 'Close crop', alt: `Close crop: ${PHOTO_ALT[p.photo]}`, style: 'scale:1.9;object-position:50% 42%' },
    look
      ? { src: `/assets/fashion/${look.photo}.jpg`, label: `Look ${look.n}`, alt: PHOTO_ALT[look.photo], style: '' }
      : { src: '/assets/fashion/858.jpg', label: 'Campaign', alt: PHOTO_ALT[858], style: '' },
  ];
  const size0 = firstAvailableSize(p);
  const oneSize = Object.keys(p.stockBySize).length === 1;
  const lookItems = p.look.map((id) => store.getProduct(id)).filter(Boolean);

  document.title = `${p.name}, ${p.en.toLowerCase()} | BLOK`;
  document.querySelector('meta[name=description]').setAttribute('content', `${p.name} (${p.en}) by BLOK. ${p.fabric} Made in ${p.madeIn}. ${money(p.price)}.`);
  const ld = document.createElement('script'); ld.type = 'application/ld+json';
  const url = `https://blok.example/product.html?id=${p.id}`;
  document.querySelector('link[rel=canonical]')?.setAttribute('href', url);
  document.querySelector('meta[property="og:title"]')?.setAttribute('content', `${p.name} | BLOK`);
  document.querySelector('meta[property="og:image"]')?.setAttribute('content', `/assets/fashion/${p.photo}.jpg`);
  const inStock = Object.values(p.stockBySize).some((n) => n > 0);
  ld.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Product', name: `${p.name} (${p.en})`, sku: p.sku, category: cat.label, description: p.blurb, material: p.fabric, color: p.colors.join(', '), size: Object.keys(p.stockBySize).join(', '), image: new URL(`/assets/fashion/${p.photo}.jpg`, location.href).href, url, brand: { '@type': 'Brand', name: 'BLOK' }, countryOfOrigin: 'ID', offers: { '@type': 'Offer', url, priceCurrency: 'IDR', price: p.price, availability: inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock', itemCondition: 'https://schema.org/NewCondition', seller: { '@type': 'Organization', name: 'BLOK' } } });
  document.head.appendChild(ld);

  root.innerHTML = `
  <p class="mono crumbs wrap" style="padding-top:16px"><a href="./">BLOK</a><span aria-hidden="true">/</span><a href="shop.html?c=${cat.id}">${cat.label}</a><span aria-hidden="true">/</span><span aria-current="page">${esc(p.name)}</span></p>
  <div class="pdp">
    <div class="gallery">
      <div class="gallery__thumbs" role="group" aria-label="Photo views">
        ${views.map((v, i) => `<button type="button" aria-pressed="${i === 0}" data-view="${i}" aria-label="View ${i + 1}: ${esc(v.label)}"><img src="${v.src.replace('.jpg', '-s.jpg')}" alt="" width="560" height="700" style="${v.style}" loading="lazy"></button>`).join('')}
      </div>
      <div class="gallery__main" id="gmain">
        <img src="${views[0].src}" alt="${esc(views[0].alt)}" width="1200" height="1500" fetchpriority="high" decoding="async">
        <span class="gallery__label mono" id="glabel">1/3, ${esc(views[0].label)}</span>
      </div>
    </div>

    <div class="info">
      <div class="info__top mono"><span>${p.sku}</span><span>Drop 04, ${cat.label}</span></div>
      <h1>${esc(p.name)}</h1>
      <p class="info__en">${esc(p.en)}</p>
      <div class="info__price"><span data-price="${p.price}">${money(p.price)}</span><span class="stock" id="stock" aria-live="polite"></span></div>
      <p class="info__blurb">${esc(p.blurb)}</p>

      <form id="buy" style="display:grid;gap:18px" novalidate>
        <fieldset class="f-group"><legend>Colour: <span id="color-name">${p.colors[0]}</span></legend><div class="chips">
          ${p.colors.map((c, i) => `<label class="chip"><input type="radio" name="color" value="${c}"${i === 0 ? ' checked' : ''}><span><i style="--c:${COLORS[c]}" aria-hidden="true"></i>${c}</span></label>`).join('')}
        </div></fieldset>
        <fieldset class="f-group"><legend>Size${oneSize ? '' : ': <span id="size-name"></span>'}</legend>
          <div class="sizes${oneSize ? ' sizes--one' : ''}">
            ${Object.entries(p.stockBySize).map(([s, n]) => `<label class="chip"><input type="radio" name="size" value="${s}"${s === size0 ? ' checked' : ''}${n ? '' : ' disabled'}><span>${s}${n ? '' : '<span class="sr-only">, sold out</span>'}</span></label>`).join('')}
          </div>
          ${oneSize ? '' : '<button type="button" class="link-btn" id="sg-open" style="justify-self:start" aria-haspopup="dialog">Size guide and measurements</button>'}
        </fieldset>
        <button type="submit" class="btn btn--full" style="justify-content:space-between" data-testid="add-to-cart"${size0 ? '' : ' disabled'}><span id="add-label">${size0 ? 'Add to bag' : 'Sold out'}</span><span data-price="${p.price}">${money(p.price)}</span></button>
      </form>

      <div class="info__note"><strong>Order before 14.00 WIB</strong><span>GoSend Instant reaches most of Jakarta the same day. JNE and SiCepat everywhere in Indonesia, DHL worldwide. Free returns within 14 days.</span></div>

      <dl class="rawlabel" aria-label="Garment label">
        <dt>SKU</dt><dd>${p.sku}</dd>
        <dt>Fabric</dt><dd>${esc(p.fabric)}</dd>
        <dt>Made in</dt><dd>${esc(p.madeIn)}</dd>
        <dt>Fit</dt><dd>${esc(p.fit)}</dd>
        <dt>Care</dt><dd>${esc(p.care)}</dd>
      </dl>

      <div class="acc">
        <details><summary>Fit and sizing</summary><div class="acc__body"><p>${esc(p.fit)} The model is 176 cm and wears size M.</p>${oneSize ? '' : '<p>Between sizes? Take the smaller one in shirts and knitwear, the larger in outerwear.</p>'}</div></details>
        <details><summary>Shipping and returns</summary><div class="acc__body"><p>JNE Reguler ${money(22000)}, SiCepat BEST ${money(28000)}, GoSend Instant ${money(45000)} inside Jakarta, DHL Express worldwide ${money(650000)}.</p><p>Return unworn pieces within 14 days. We send a courier to collect anywhere in Jabodetabek.</p></div></details>
      </div>
    </div>
  </div>

  <section class="sec" aria-labelledby="ctl-title" style="padding-top:clamp(40px,6vw,80px)">
    <div class="sec__head">
      <h2 class="sec__title" id="ctl-title">Complete the look</h2>
      <div class="sec__aside"><p>Worn with ${esc(p.name)} in the SS27 shoot. Adds each piece in your selected size where it is in stock, otherwise the nearest size.</p><button type="button" class="btn btn--ghost" id="add-look"><span>Add all ${lookItems.length + 1} pieces</span></button></div>
    </div>
    <div class="grid-products">${lookItems.map((x) => cardHTML(x, { h: 'h3' })).join('')}</div>
  </section>

  <dialog class="dlg" id="size-guide" aria-labelledby="sg-title">
    <div class="dlg__panel dlg__box">
      <div class="dlg__head"><h2 class="dlg__title" id="sg-title">Size guide</h2><button type="button" class="link-btn" data-close>Close</button></div>
      <div id="sg-body"></div>
    </div>
  </dialog>`;

  wire(views, lookItems);
}

function wire(views, lookItems) {
  const form = $('#buy');
  const getSize = () => form.querySelector('input[name=size]:checked')?.value;
  const upd = () => {
    const size = getSize(), color = form.color.value;
    $('#color-name').textContent = color;
    if ($('#size-name')) $('#size-name').textContent = size || 'choose one';
    const n = size ? stockOf(p, size) : 0;
    const st = stockState(n);
    const el = $('#stock'); el.dataset.s = st.key; el.textContent = size ? `${st.label}${Object.keys(p.stockBySize).length > 1 ? `, size ${size}` : ''}` : 'Sold out';
  };
  form.addEventListener('change', upd); upd();

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const size = getSize(); if (!size) return toast('Choose a size first.');
    store.cart.add(p.id, { options: { size, color: form.color.value } });
    const lab = $('#add-label'); lab.textContent = 'Added'; setTimeout(() => { lab.textContent = 'Add to bag'; }, 1600);
    openCart();
  });

  $('#add-look').addEventListener('click', () => {
    const want = getSize();
    [p, ...lookItems].forEach((x) => {
      const size = (want && stockOf(x, want) > 0) ? want : firstAvailableSize(x);
      if (size) store.cart.add(x.id, { options: { size, color: x === p ? form.color.value : x.colors[0] } });
    });
    openCart();
  });

  // gallery: the new view is pasted over the old one, rising from the bottom edge
  const main = $('#gmain');
  $$('[data-view]').forEach((b) => b.addEventListener('click', () => {
    const v = views[+b.dataset.view];
    $$('[data-view]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    const old = $$('img', main);
    const img = new Image(); img.src = v.src; img.alt = v.alt; img.width = 1200; img.height = 1500; img.decoding = 'async';
    if (v.style) img.setAttribute('style', v.style);
    main.insertBefore(img, $('#glabel'));
    $('#glabel').textContent = `${+b.dataset.view + 1}/3, ${v.label}`;
    if (reduced()) { old.forEach((o) => o.remove()); return; }
    gsap.fromTo(img, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 0.7, ease: 'expo.out', onComplete: () => old.forEach((o) => o.remove()) });
  }));

  // size guide
  const dlg = $('#size-guide');
  dlg.addEventListener('cancel', (e) => { e.preventDefault(); dlg.close(); });
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', () => document.documentElement.classList.remove('has-dialog'));
  $('[data-close]', dlg).addEventListener('click', () => dlg.close());
  let unit = 'cm';
  const renderGuide = () => {
    const tops = p.category !== 'trousers';
    const rows = tops
      ? [['XS', 96, 66, 58], ['S', 102, 68, 60], ['M', 108, 70, 62], ['L', 114, 72, 64], ['XL', 120, 74, 65]]
      : [['XS', 64, 92, 76], ['S', 68, 96, 78], ['M', 72, 100, 80], ['L', 78, 106, 81], ['XL', 84, 112, 82]];
    const heads = tops ? ['Chest', 'Body length', 'Sleeve'] : ['Waist', 'Hip', 'Inseam'];
    const fmt = (cm) => (unit === 'cm' ? cm : (cm / 2.54).toFixed(1));
    $('#sg-body').innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:12px;flex-wrap:wrap">
        <p class="mono">${p.sku}, garment measurements</p>
        <div class="unit-toggle" role="group" aria-label="Units"><button type="button" data-unit="cm" aria-pressed="${unit === 'cm'}">cm</button><button type="button" data-unit="in" aria-pressed="${unit === 'in'}">inches</button></div>
      </div>
      <div class="table-scroll"><table class="size-table"><caption class="sr-only">Garment measurements in ${unit}</caption>
        <thead><tr><th scope="col">Size</th>${heads.map((h) => `<th scope="col">${h}</th>`).join('')}<th scope="col">Stock</th></tr></thead>
        <tbody>${rows.map(([s, ...m]) => `<tr><th scope="row">${s}</th>${m.map((v) => `<td>${fmt(v)}</td>`).join('')}<td class="mono">${stockState(stockOf(p, s)).label}</td></tr>`).join('')}</tbody>
      </table></div>
      <div style="display:grid;gap:8px;margin-top:18px;max-width:60ch">
        <p><strong>How we measure.</strong> Garment laid flat, chest measured 2 cm below the armhole and doubled. ${tops ? 'Body length from the high point of the shoulder.' : 'Waist measured relaxed across the top edge.'}</p>
        <p class="muted">${esc(p.fit)} The model is 176 cm and wears M.</p>
      </div>`;
    $$('[data-unit]', dlg).forEach((b) => b.addEventListener('click', () => { unit = b.dataset.unit; renderGuide(); $(`[data-unit=${unit}]`, dlg).focus(); }));
  };
  $('#sg-open')?.addEventListener('click', () => { renderGuide(); openDialog(dlg, 'fade'); });

  reveals();
}
