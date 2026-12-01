# Good Herb website

React + TypeScript + Vite + Tailwind CSS + Framer Motion. The homepage follows the approved
redesign, and the signature **WellnessBodyExplorer** is an interactive 3D body
built with Three.js, React Three Fiber and drei.

**This is a frontend design prototype for management review.** There is no
backend: no database, real sign-in, payment gateway or order processing. The
bag, wishlist, demo account and orders live in the browser (`localStorage`,
keys prefixed `goodherb:`).

## Run it

You need **Node.js 20 or newer** (`node -v` to check).

```bash
npm install
npm run dev          # http://localhost:5173
```

Other commands:

| Command | What it does |
| --- | --- |
| `npm run build` | Type-checks and builds the production site into `dist/` |
| `npm run preview` | Serves the built `dist/` locally to check it |
| `npm test` | Component and logic tests (Vitest, 58 tests) |
| `npm run test:e2e` | Browser tests in Chrome (Playwright, 56 tests, desktop + mobile, including axe accessibility scans) |

Browser tests use your installed Google Chrome. If Chrome lives somewhere
unusual, point to it: `CHROME_PATH="/path/to/chrome" npm run test:e2e`.

Add `?explorer=3d` or `?explorer=2d` to the URL to force either version of the explorer.

When deploying, send every unknown path to `index.html` (a "SPA rewrite") so
product links like `/products/gut-reset` load directly.

## Pages

| Route | Page |
| --- | --- |
| `/` | Homepage with the body explorer (approved, unchanged) |
| `/shop` | Shop All: goal and price filters, search, sort, quick view (filters are in the URL, e.g. `/shop?goal=sleep`) |
| `/products/:slug` | Nine product pages: gallery, tabs, sample reviews, related products |
| `/quiz` | Five-question wellness discovery quiz with recommendations |
| `/ingredients`, `/ingredients/:slug` | Ingredient library (15 entries) |
| `/journal`, `/journal/:slug` | Wellness Journal with category tabs |
| `/about`, `/our-story` | About Us (values, team, FAQs, contact) and Our Story |
| `/wishlist`, `/cart` | Wishlist and shopping bag (plus the slide-out bag drawer) |
| `/checkout` | Four-step checkout demonstration ending in a confirmation page |
| `/account` | Demo sign-in, overview, orders with tracking, addresses, profile |

Demo details for presentations:

- Promo code **GOODHERB10** takes 10% off. Shipping is free from ₹999, otherwise a sample ₹79.
- Checkout's "Fill with demo details" button completes the form. The card option
  deliberately shows no card fields; nothing is charged anywhere.
- Any email signs in to the demo account, which includes two labelled sample orders.

### Accessibility and responsiveness

`tests/e2e/audit.spec.ts` runs an axe-core WCAG 2.1 AA scan on every page (desktop and
phone), checks heading order, keyboard use of tabs and dialogs, the header fit from 1024px,
and that nothing is clipped on phones. Animations respect the visitor's "reduce motion" setting.

### Placeholder policy

Every price, rating, review count, review and order shown is sample data and
is labelled on screen ("Sample price", "Sample", "Draft copy", "Demo"). The
real product fields in `src/data/products.ts` stay `null` until Good Herb
supplies them. Ingredient and journal copy is general cultural context with no
health claims, and products are not linked to ingredients until the labels are
confirmed.

### Product photography

The packshots in `public/images/products/` are rendered placeholder images of a
generic pack, not real product photos. To regenerate them after changing the
renderer in `scripts/packshots/`, run `npm run packshots` (needs Chrome and
Python with Pillow). Replace them with real photography by keeping the file
names `<slug>-1.webp` and `<slug>-2.webp`.

## The body explorer

```
src/components/explorer/
  WellnessBodyExplorer.tsx   the reusable component (drop it on any page)
  useExplorerState.ts        selection, model, view, zoom and camera commands
  selection.ts               multi-select helpers: toggle, combine products, highlights
  bodyProportions.ts         athletic male/female proportions + hotspot anchors
  RegionPanel.tsx            selections panel (desktop/tablet) and bottom sheet (mobile)
  useRenderMode.ts           picks 3D or SVG, lazy-loading helpers
  three/BodyScene.tsx        the 3D scene (lazy-loaded chunk)
  three/ProceduralBody.tsx   the code-built athletic models
  three/GltfBody.tsx         loader for licensed GLB/GLTF models
  three/HotspotProjector.tsx pins the hotspot buttons onto the 3D body
  svg/BodySvg.tsx            2D fallback built from the same proportions
src/data/bodyRegions.ts      region → category → product associations
src/data/products.ts         product catalogue (unconfirmed fields left empty)
src/config/bodyModels.ts     where each model comes from (procedural or GLB)
```

Usage:

```tsx
<WellnessBodyExplorer />                                   // all defaults
<WellnessBodyExplorer defaultModel="male" mode="3d" />     // options
<WellnessBodyExplorer onViewProduct={(slug) => openQuickView(slug)} />
<WellnessBodyExplorer onViewAll={(slugs) => ...} onAddToCart={(slugs) => ...} />
<WellnessBodyExplorer showAddToCart={false} />           // hide the bag action
```

### What it does

- Female and male athletic models, Front / Back views, 360° drag rotation,
  wheel and pinch zoom, zoom buttons and Reset view.
- **Multi-select.** Hotspots, the region list and the body itself toggle
  regions on and off; earlier picks are never replaced. Every selected area
  glows sage (whole-body glows softly so specific areas still stand out) and
  its hotspot stays marked. The first pick eases the camera towards it; later
  picks turn the body to that region's side so all highlights stay in view.
- Selections are a `Set` of region ids. They survive rotation, Front/Back and
  Reset view (which resets the camera only). Switching models keeps every
  selection; women's wellness is held while the male model is shown and
  returns when you switch back.
- The panel shows the count, each selected area (removable), one combined,
  de-duplicated list of Good Herb rituals with **View** links, **Clear all**,
  **View all selected products** (`/collection?items=...`) and **Add selected
  to bag**. On phones the same content lives in a bottom sheet that peeks
  while you select and expands on tap or drag.
- Phones get the light SVG version by default (with a 3D switch), as do
  devices without WebGL, low-memory devices and data-saver mode.
- Three.js loads only when the explorer is about to scroll into view, and the
  scene renders only while something is moving.
- Keyboard and screen-reader friendly; honours "reduce motion".

### Change a product association

Edit `src/data/bodyRegions.ts`; change `productSlug` (and the category or
description) for that region. No component code changes.

### Switch to licensed 3D models

The athletic models are generated in code today, so no third-party licence is
needed. To use a purchased or commissioned GLB:

1. Compress it (Draco or meshopt), aim for under about 3 MB, and put it in `public/models/`.
2. In `src/config/bodyModels.ts`, replace that model's entry with a `gltf`
   source: the file URL, which mesh names belong to each body part, and the
   hotspot positions on that model.
3. Keep the licence and invoice in `licences/`.

This path is covered by an automated test (`tests/e2e/glb-harness.*`) that
loads a sample GLB, highlights a region and opens a product.

### Content still needed

Product prices, pack sizes, ingredients, usage, certifications and approved
descriptions are deliberately empty in `src/data/products.ts`; the site shows
"coming soon" / "pending approved content" until they're filled in. The
region descriptions are general wellness context, not product claims; have
them reviewed before launch.
