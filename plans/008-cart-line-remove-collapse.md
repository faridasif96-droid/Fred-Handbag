# 008 — Collapse a cart line when it's removed

- **Status**: DONE
- **Commit**: b7a7540 (plus uncommitted working-tree changes; line numbers from the working tree on 2026-12-02)
- **Severity**: LOW (missed opportunity)
- **Category**: Missed opportunities
- **Estimated scope**: 1 JSX file, one function

## Problem

Removing a bag on `/cart` deletes its line at once, so every line below jumps up by a full card height (about 250px plus the 20px gap) in one frame. The eye loses its place, and the Undo bar that appears gives no sense of where the bag went.

```jsx
/* src/pages/Cart.jsx:128–139 — current */
const removeLine = (l, index) => {
  setRemoved({
    item: { id: l.id, slug: l.product.slug, color: l.color, qty: l.qty },
    index,
    name: fullName(l.product),
    color: l.color,
  });
  setNotice(null);
  remove(l.id);
  // Keyboard users land on Undo (focus keeps the bar open)
  // Focus Undo: in the floating bar, or inside the empty-cart card when that was the last bag
  setTimeout(() => document.querySelector('.cart-undo button, .cart-empty__undo')?.focus(), 60);
};
```

Each line renders as `<li key={l.id} data-line={l.id} className="cart-line …">` (`src/pages/Cart.jsx:223`) inside `.cart__items`, a flex column with `gap: 20px` (`src/pages/Cart.css:60–67`).

Undo already has an entrance: the restored `<li>` carries `data-reveal`, so `src/hooks/useReveal.js` plays `reveal-up` on it. No change is needed there.

## Target

Before the line is removed from state, it collapses with a Web Animations API animation:

- Opacity goes to 0, and its height, vertical padding and the gap below it shrink to 0.
- Duration is **220ms** with the site curve `cubic-bezier(0.22, 0.75, 0.2, 1)`.
  - Use the literal value of the `--ease-out` token: WAAPI can't read CSS variables. If plan 007 has run, use `cubic-bezier(0.23, 1, 0.32, 1)` instead.
- Then the existing removal runs unchanged.
- With reduced motion on, or if the element can't be found, it removes instantly, as today.

```jsx
/* target */
const removeLine = (l, index) => {
  const el = document.querySelector(`.cart-line[data-line="${l.id}"]`);
  if (el?.dataset.leaving) return; // already collapsing: ignore a double click
  const finish = () => {
    setRemoved({
      item: { id: l.id, slug: l.product.slug, color: l.color, qty: l.qty },
      index,
      name: fullName(l.product),
      color: l.color,
    });
    setNotice(null);
    remove(l.id);
    // Keyboard users land on Undo (focus keeps the bar open)
    // Focus Undo: in the floating bar, or inside the empty-cart card when that was the last bag
    setTimeout(() => document.querySelector('.cart-undo button, .cart-empty__undo')?.focus(), 60);
  };
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!el || reduce || !el.animate) return finish();
  // Collapse the line (fade, then shrink its height and the 20px gap below) so the lines under it
  // slide up instead of jumping. Height is the documented exception to transform-only motion.
  el.dataset.leaving = '1';
  const h = el.getBoundingClientRect().height;
  el.style.overflow = 'hidden';
  el.animate(
    [
      { opacity: 1, height: `${h}px`, paddingTop: '24px', paddingBottom: '24px', marginBottom: '0px' },
      { opacity: 0, height: '0px', paddingTop: '0px', paddingBottom: '0px', marginBottom: '-20px' },
    ],
    { duration: 220, easing: 'cubic-bezier(0.22, 0.75, 0.2, 1)', fill: 'forwards' },
  ).finished.then(finish, finish);
};
```

## Repo conventions to follow

- This repo animates with CSS and occasional direct DOM work (for example `useReveal.js` adding classes). There's no animation library; don't add one.
- `.cart-line` padding is `24px` (`src/pages/Cart.css:72`), and `.cart__items` gap is `20px` (`src/pages/Cart.css:66`). Use those numbers. If phone styles change the padding (check `Cart.css` for `.cart-line { padding: … }` inside `@media (max-width: …)`), read the line's real padding with `getComputedStyle(el).paddingTop` for the first keyframe instead of hard-coding `24px`.

## Steps

1. Replace `removeLine` in `src/pages/Cart.jsx:128–139` with the target version.
2. If `Cart.css` sets a different `.cart-line` padding at phone widths, change the first keyframe to read `const cs = getComputedStyle(el);` and use `cs.paddingTop` and `cs.paddingBottom`.
3. Leave the Undo path (`undoRemove`, `src/pages/Cart.jsx:146`) unchanged.

## Boundaries

- Do NOT change `CartContext.jsx`, the Undo bar, or `useReveal.js`.
- Do NOT animate with React state per frame.
- Do NOT change markup.
- If `removeLine` differs from the excerpt, STOP and report.

## Verification

- **Mechanical**: `npm run build` succeeds, and there are no console errors on `/cart`.
- **Feel check**:
  - With three bags in the cart, remove the middle one. It fades and folds away, the bag below slides up smoothly with no jump, and the Undo bar appears.
  - Remove the last remaining bag: it folds away and the empty-cart card appears with Undo focused.
  - Double-click a remove button: only one removal happens.
  - Click Undo: the bag reappears in its old spot with its existing slide-in.
  - At 10% playback: no frame shows the content below overlapping or jumping.
  - With reduced motion emulated: removal is instant, as before.
  - Keyboard: Tab to a remove button and press Enter. Focus lands on Undo after the fold.
- **Done when**: removing a line no longer makes the list jump, and the Undo focus still works.
