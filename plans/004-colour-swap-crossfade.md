# 004 — Cross-fade product photos on colour change

- **Status**: DONE
- **Commit**: b7a7540 (plus uncommitted working-tree changes; line numbers from the working tree on 2026-12-02)
- **Severity**: LOW
- **Category**: Interruptibility
- **Estimated scope**: 1 JSX file (small state addition), 1 CSS file

## Problem

Picking a colour swaps the product photo by re-mounting it with a new React `key`, which replays a 450ms keyframe that starts the new photo at 25% opacity over the empty media box:

```jsx
/* src/pages/Product.jsx:175–182 — current (after plan 002 the data-reveal is gone; otherwise identical) */
<div className="product__media">
  <div
    key={mainImage}
    className="product__image product__image--swap bg-cover"
    style={{ backgroundImage: `url(${mainImage})` }}
    role="img"
    aria-label={`${product.name} in ${color}`}
  />
```

```css
/* src/pages/Product.css:31–44 — current */
/* Re-keyed on every colour change, so the new photo fades in. */
.product__image--swap {
  animation: colour-swap 0.45s var(--ease-out);
}
@keyframes colour-swap {
  from {
    opacity: 0.25;
  }
}
@media (prefers-reduced-motion: reduce) {
  .product__image--swap {
    animation: none;
  }
}
```

The old photo vanishes at once, so each change dips to a faint version of the new photo over the page background before fading up. On the dark theme that reads as a flash. Clicking swatches quickly restarts the dip every time, so the photo flickers.

## Target

The previous photo stays underneath as the media box's own background. The new photo layer fades in from 0 over **200ms** with `var(--ease-out)`, so it's a true cross-fade with no dip. The entry uses `@starting-style`, so it's a transition rather than a keyframe. Browsers without `@starting-style` show the new photo at once, which is acceptable.

```jsx
/* target — src/pages/Product.jsx, placed with the other hooks ABOVE `if (!product) return <NotFound />;` */
// Previous photo, painted under the new one so a colour change cross-fades instead of dipping.
// Computed here (not from mainImage, which is defined after the early return) so hook order never changes.
const shownImage = product ? product.colors.find((c) => c.name === color)?.image || product.image : null;
const prevImage = useRef(shownImage);
const underImage = prevImage.current;
useEffect(() => {
  prevImage.current = shownImage;
}, [shownImage]);
…
<div className="product__media" style={{ '--under-img': `url(${underImage})` }}>
  <div
    key={mainImage}
    className="product__image product__image--swap bg-cover"
    style={{ backgroundImage: `url(${mainImage})` }}
    role="img"
    aria-label={`${product.name} in ${color}`}
  />
```

```css
/* target — src/pages/Product.css, replaces lines 31–44 */
/* Re-keyed on every colour change: the new photo fades in over the previous one, which the media
   box paints underneath (--under-img, set in Product.jsx), so it's a cross-fade with no dip. */
.product__media {
  background: var(--under-img) center / cover no-repeat;
  border-radius: 8px;
}
.product__image--swap {
  transition: opacity 200ms var(--ease-out);
  @starting-style {
    opacity: 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .product__image--swap {
    transition: none;
  }
}
```

## Repo conventions to follow

- Motion uses the one shared curve `var(--ease-out)` from `src/styles/global.css:352`. No new tokens.
- Photos are set as `background-image` with the `bg-cover` utility class. Match `center / cover` for the underlay.
- Check the `.product__media` and `.product__image` radius and phone rules first (`src/pages/Product.css`, the `@media (max-width: 768px)` block that sets `.product__image { aspect-ratio: auto; height: 400px; border-radius: 0; }`). The underlay must match the photo's box. If `.product__media` has padding or a different radius on phones, mirror those values in the underlay (for example `border-radius: 0` inside the same 768px block).

## Steps

1. `src/pages/Product.jsx:1` already imports `useEffect, useRef, useState` from `react`. No import change is needed.
2. Find the "Warm the cache for the other colour photos" `useEffect` (around line 100). Directly after it, and still above `if (!product) return <NotFound />;`, add `shownImage`, the `prevImage` ref, `underImage` and the `useEffect` exactly as in the target. `color` is the state declared at line 37. Do not move or edit `mainImage` (it stays below the early return and is still used for the photo layer).
3. Add `style={{ '--under-img': `url(${underImage})` }}` to the `.product__media` div.
4. In `src/pages/Product.css`, replace lines 31–44 with the target CSS.
5. Under the existing `@media (max-width: 768px)` block in `Product.css` that sets `.product__image { border-radius: 0; }`, add `.product__media { border-radius: 0; }` if the media box is not already square-cornered there.

## Boundaries

- Do NOT change how `mainImage` is chosen, or the swatches.
- Do NOT touch the 360° viewer (`src/components/Spin360.jsx`).
- Do NOT add dependencies.
- If the "Warm the cache" effect isn't above the early return, or the early return isn't where step 2 says, STOP and report. Hooks must never be placed after an early return.

## Verification

- **Mechanical**: `npm run build` succeeds, and the browser console shows no React hook-order warnings on `/product/milano-satchel`.
- **Feel check**:
  - On `/product/milano-satchel`, click Black → Navy → Burgundy. Each change cross-fades with no dip and no dark flash. Check it in both light and dark themes.
  - Click the three swatches rapidly: the photo never flashes to the background.
  - DevTools Animations panel at 10%: the new photo layer's opacity runs 0 → 1 over 200ms while the old photo stays fully visible underneath.
  - On a 375px-wide viewport: no underlay corners peek out around the photo.
  - With reduced motion emulated: the colour change is instant.
- **Done when**: no `colour-swap` keyframe remains, and the cross-fade shows no dip at 10% speed.
