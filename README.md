# websites-portofolio

Front-end design portfolio: **4 commerce stores** with an end-to-end flow (browse → cart →
checkout → payment → order tracking → returns/reorder) and **4 company profile sites**, each with
its own concept and visual style. Every brand is fictional. There is no backend: carts, orders
and payments are simulated in `localStorage`.

| # | Site | Market | Concept | Path |
|---|---|---|---|---|
| 01 | **BLOK** | Fashion, ready-to-wear | Lookbook fly-posted on Jakarta's blue zinc construction hoardings | `sites/fashion` |
| 02 | **Sandang Works** | Garment & OEM (B2B) | The store is a garment spec sheet; live OEM quote builder, MOQ tiers, 30% deposit | `sites/garment-oem` |
| 03 | **Embun** | Beauty / skincare | A fogged window you wipe clear (WebGL) | `sites/beauty` |
| 04 | **Galeri Sela** | Art | Walk a 32 m gallery wall where every work hangs at true scale | `sites/arts` |
| 05 | **Kisi Studio** | Architecture | Louvres set to the real sun over Ubud | `sites/architecture` |
| 06 | **Terang** | Renewable energy | One equatorial clock drives the palette, data and map; drag the sun | `sites/energy` |
| 07 | **Selat Lines** | Logistics | A weekly island crossing drawn as a waybill and a scroll-sailed route map | `sites/logistics` |
| 08 | **Trayek** | Creative agency | An angkot route: each chapter repaints the page in a transit livery | `sites/agency` |

## Run

```
npm install
npx playwright install chromium   # once, for tests
npm run dev                       # http://localhost:5173 (hub page links every site)
npm run build && npm run preview  # production build on http://127.0.0.1:4400
npm test                          # builds, serves, runs every e2e + a11y test (desktop + mobile)
```

## Deploy (Vercel)

`vercel.json` builds with Vite and serves `dist/`. Set the `SITE_URL` environment variable to the
production origin so `sitemap.xml` and `robots.txt` carry the right absolute URLs.

## Payments (simulated)

Shared engine: `shared/commerce.js`. Local (Indonesia): QRIS, GoPay, OVO, DANA, ShopeePay,
BCA/Mandiri/BNI/BRI virtual accounts, Alfamart/Indomaret, Kredivo/Akulaku PayLater, COD.
Global: cards (Visa/Mastercard/Amex/JCB with 3DS), PayPal, Apple Pay, Google Pay, Alipay+,
Klarna, SWIFT wire. IDR/USD toggle, PPN 11%, promo codes, B2B deposit.

Test cards: `4242 4242 4242 4242` success, `4000 0027 6000 3184` asks for 3DS (OTP `123456`),
`4000 0000 0000 0002` declined. Non-card methods have a "Simulate payment (demo)" button.

## Quality checks

- `tests/commerce.spec.js`: for each store, clean page loads, no overflow, axe (serious/critical),
  QRIS flow to delivered with return/reorder, card success/decline/3DS, virtual account, PayPal, 404.
- `tests/profiles.spec.js`: for each company site, every internal page returns 200, has one h1,
  no overflow and passes axe; the contact form validates; nav and skip link are present.
- Two rounds of independent Awwwards-style reviews (Design 40 / Usability 30 / Creativity 20 /
  Content 10), each scored from screenshots only; their fix lists were applied after each round.

Build rules for each site live in `CONVENTIONS.md`; each site's own design notes are in its
`DESIGN.md` where present. Photos are Unsplash-licensed placeholders served via Picsum (credits in
`public/assets/<slug>/credits.json` and each site's footer); replace them before real use.
Payment brand names belong to their owners and appear only to demonstrate the checkout UX.
