# FRED HANDBAG

Storefront website built from the "Fred Hang Bag" Paper design (desktop + mobile pages).
React 18 + Vite + React Router, plain CSS.

**Live site:** https://fred-handbag.vercel.app (Vercel project `fred-handbag`)

## Run it

```powershell
npm install
npm run dev
```

Open http://localhost:5173. `npm run build` creates a production build in `dist/`.

## Pages

| Route | Page |
| --- | --- |
| `/` | Homepage: hero, three featured bags (a random pick from the six on every visit), then pillars / brand story |
| `/collection` | All six products |
| `/product/:slug` | Product detail — `artisan-carryall`, `soho-tote`, `riviera-clutch`, `milano-satchel`, `paris-crossbody`, `monaco-hobo` |
| `/cart` | Cart with order summary (saved in the browser) |
| `/checkout` | Payment details form with CVV tooltip |
| `/confirmation` | Order confirmed |
| `/account` | Profile, password change, recent orders (sample data) |
| `/features` | Our Promise: leather, hand-stitching (lifetime stitch repairs, 30-day returns), 2-year warranty |
| `/about` | "The Art of the Handbag" (the homepage "Learn more" page) |

The newsletter card slides in once, at the bottom corner, after a visitor scrolls about halfway down the homepage (or moves to leave on desktop).

## Where things live

- `src/data/products.js` — product names, prices, descriptions, colours, images
- `design-originals/` — full-size PNG/JPG exports from the Paper file (not shipped with the site)
- `public/images/` — compressed WebP versions the site uses (3.5 MB total). Regenerate with `npm run images`
  after adding or replacing an original.
- `src/data/images.js` — maps those files to where they're used
- `src/context/CartContext.jsx` — cart state, flat $70 shipping
- `src/styles/global.css` — colour palette, fonts, buttons, page-transition and scroll-reveal animations
- `src/hooks/useReveal.js` — fades sections in as they scroll into view. Add `data-reveal` to any element
  (`"left"`, `"right"`, `"zoom"`, `"fade"` change the direction). Turned off for visitors who prefer reduced motion.
- `src/pages/*` — one `.jsx` + `.css` per page

## Screen sizes

Every page is laid out for phones (≤ 768px, follows the mobile designs), tablets / small laptops (769–1100px)
and desktops (1100px+, follows the 1440px designs).

## Hosting

It's a single-page app, so the host must send every URL to `index.html`:

- **Netlify:** add a `public/_redirects` file containing `/*  /index.html  200`
- **Vercel:** works out of the box with the Vite preset
- **Other static hosts:** set the 404 / fallback page to `index.html`

## Before going live

- **Payments:** checkout is front-end only. It validates the form and clears the cart, but no payment is taken
  and card details go nowhere. Connect a provider (e.g. Stripe Checkout) before selling.
- **Account:** shows sample data; there is no login or backend.
