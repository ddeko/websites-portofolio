# Build conventions (all sites)

One repo, one Vite multi-page build. Every site is plain HTML + CSS + ES modules (no framework).
Each site is a self-contained folder: `sites/<slug>/`. Images go in `public/assets/<slug>/` and are
referenced as `/assets/<slug>/file.jpg`.

**Never edit** `package.json`, `vite.config.js`, `shared/`, `tests/` or another site's folder.
Available packages: `gsap` (all plugins incl. ScrollTrigger, SplitText), `lenis`, `ogl`.

## Quality bar (Awwwards jury)
Design 40 / Usability 30 / Creativity 20 / Content 10. Read
`C:\Users\V\.claude\skills\awwwards\SKILL.md` (hard rules section) and skim
`references/art-direction.md`, `typography.md`, `motion.md`, `quality.md` in that folder.
- One concept, one signature interaction, everything else quiet and precise.
- Semantic HTML, one `<h1>` per page, `lang`, skip link first in tab order, visible focus,
  AA contrast, alt text, `prefers-reduced-motion` respected (no smooth scroll / scrub, content visible).
- Designed phone layout at 390 px: no horizontal overflow, tap targets >= 24 px, a real mobile nav.
- Every interactive element has hover, focus-visible and active states.
- Unique `<title>` + meta description per page, OG tags, favicon (inline SVG data URI is fine).
- Copy: specific, sentence case, no em/en dashes in visible text, no "elevate/seamless/unleash".
  All brands are fictional; say so in the footer ("Concept store for a design portfolio").
- Fonts: Google Fonts or Fontshare via `<link>` (preconnect). No pure system-font sites.
- Images: real photos from Picsum (Unsplash license) via
  `node C:\Users\V\.claude\skills\awwwards\scripts\photos.mjs get <ids> --dir public/assets/<slug> --size 1200x1500`
  (run `photos.mjs sheet --out .photos/<slug>` first and pick a coherent set), or honest
  generative/SVG/CSS art. Use `loading="lazy"`, `width`/`height`, `decoding="async"`. Credit in footer/colophon.
- No console errors. No `requestAnimationFrame` loops fighting GSAP: use gsap.ticker.

## Commerce sites: required pages and test contract

Use `import { createStore, PAYMENT_METHODS, qrSvg, TEST_CARDS, formatCardNumber, formatExpiry, cardBrand, param } from '/shared/commerce.js'`.
Read `shared/commerce.js` fully before building. Prices are IDR numbers; offer an IDR/USD toggle.
Configure `payments` to include at least: qris, gopay, ovo, dana, shopeepay, va_bca, va_mandiri,
va_bni, va_bri, a retail option, a paylater, card, paypal, apple_pay, google_pay, alipay (and wire for B2B).
Group them as "Local (Indonesia)" and "Global" in the UI.

Pages (all in `sites/<slug>/`): `index.html` (home), `shop.html` (listing with filter/sort),
`product.html?id=` (detail), `cart.html`, `checkout.html`, `payment.html?order=`,
`order.html?id=` (confirmation + tracking + post-order), `orders.html` (order history), `404.html`.
A slide-in mini cart / drawer is welcome in addition to `cart.html`.

`data-testid` contract (tests in `tests/commerce.spec.js` depend on these, run them):
| testid | where | behaviour |
|---|---|---|
| `product-card` | shop.html | clickable (link) to product.html?id= |
| `add-to-cart` | product.html | adds with valid default options (preselect first size/colour or MOQ) |
| `cart-count` | header, every page | number of items, updates live |
| `cart-item` | cart.html | one per line, qty stepper + remove |
| `checkout-btn` | cart.html | goes to checkout.html |
| form fields | checkout.html | inside a `<form>`; `name` attrs: name, email, phone, address, city, postal, country (+ company for B2B) |
| `shipping-option` | checkout.html | one per shipping method (radio label or radio) |
| `pay-method-<id>` | checkout.html | one per payment method, e.g. `pay-method-qris`, `pay-method-card`, `pay-method-va_bca`, `pay-method-paypal` |
| `place-order` | checkout.html | validates, `store.placeOrder()`, redirects to `payment.html?order=<id>` (COD goes straight to order.html) |
| `qr-code` | payment.html (qr kind) | wraps `qrSvg(order.id)`; show expiry countdown |
| `va-number` | payment.html (va kind) | VA number formatted in groups of 4, copy button, ATM / m-banking steps |
| `simulate-paid` | payment.html, every non-card kind | button "Simulate payment (demo)" -> `store.pay(id)` -> order.html?id= |
| card fields | payment.html (card kind) | `name` = cardNumber, cardExpiry, cardCvc, cardName; live brand detection; show TEST_CARDS hint |
| `pay-now` | payment.html (card) | `store.pay(id, {number, expiry, cvc, name})` |
| `pay-error` | payment.html | error text region (aria-live) |
| 3DS | payment.html | when result.needs3DS: modal with input `name=otp` and button `otp-submit`; retry pay with otp |
| `order-status` | order.html | element with `data-status="<order.status>"` and readable label |
| `tracking-timeline` | order.html | steps from `store.fulfillment`, timestamps from order.history, tracking number once shipped |
| `advance-status` | order.html | "Advance status (demo)" button -> `store.advance(id)` re-render |
| `return-btn` | order.html | visible when delivered -> return flow (reason select) -> `store.requestReturn` |
| `reorder-btn` | order.html | visible when delivered -> `store.reorder` -> cart |

Also on order.html: invoice/receipt with print stylesheet, cancel (when allowed), rate order, contact support.
Payment page: show the amount due, method switcher (`store.changeMethod`), expiry countdown.
Demo affordances must be clearly labelled "demo" but styled within the system.

## Company profile sites
Pages: `index.html`, at least `about.html`, a services/work page, a detail page (case study or
project), `contact.html`, `404.html`. Contact form: `data-testid="contact-form"`, required fields
with inline validation, success state `data-testid="form-success"` (hidden until valid submit).
All internal links must resolve. Tests: `tests/profiles.spec.js`.

## Verify your own site (do not run `npm run build`, other agents share dist/)
```
npx vite --port <your port> --strictPort        # run in background
BASE_URL=http://127.0.0.1:<port> WORKERS=2 npx playwright test -g "<site name from tests/sites.js>"
node C:\Users\V\.claude\skills\awwwards\scripts\shoot.mjs http://127.0.0.1:<port>/sites/<slug>/ --out .shots/<slug> --hovers 4
```
Look at the screenshots in `.shots/<slug>` (desktop, mobile, reduced motion) and fix what you see.
Kill your dev server when done.
