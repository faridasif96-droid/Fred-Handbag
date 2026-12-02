# 002 — Stop re-animating the product page's top block

- **Status**: DONE
- **Commit**: b7a7540 (plus uncommitted working-tree changes; line numbers from the working tree on 2026-12-02)
- **Severity**: MEDIUM
- **Category**: Purpose & frequency
- **Estimated scope**: 1 JSX file, 4 attribute removals

## Problem

The first screen of every product page plays a scroll-reveal entrance as soon as it loads:

- The photo fades in.
- The title, description and options each slide up 28px.
- Each takes 0.8s, with the later blocks delayed 80, 160 and 240ms, so the buy controls settle about 1.04s after arrival.

This happens on every bag visit, including when shoppers flip between bags with the `[` and `]` keyboard shortcuts (`src/components/KeyboardShortcuts.jsx:96`). Keyboard-driven navigation should not animate, and the product info is working UI, not a marketing moment. The page already fades in as a whole: `.page-fade` runs a 0.2s opacity fade in `src/styles/global.css`, wrapping every route via `src/App.jsx:134`.

```jsx
/* src/pages/Product.jsx:175 — current */
<div className="product__media" data-reveal="fade">
…
/* src/pages/Product.jsx:189 */
<div className="product__titleblock" data-reveal style={delay(80)}>
…
/* src/pages/Product.jsx:199 */
<p className="product__desc" data-reveal style={delay(160)}>
…
/* src/pages/Product.jsx:203 */
<div className="product__options" data-reveal style={delay(240)}>
```

```css
/* src/styles/global.css — current */
.reveal-on [data-reveal].is-revealed {
  animation: reveal-up 0.8s var(--ease-out) var(--reveal-delay, 0ms) backwards;
}
@keyframes reveal-up { from { opacity: 0; transform: translateY(28px); } }
```

## Target

The four top-block elements have no `data-reveal` and no `style={delay(…)}`. The page's 0.2s `.page-fade` is their only entrance. The sections further down (story band, Up close, details) keep their reveals; they scroll into view later, which is what the reveal is for.

```jsx
/* target */
<div className="product__media">
…
<div className="product__titleblock">
…
<p className="product__desc">
…
<div className="product__options">
```

## Repo conventions to follow

- Reveals are opt-in through the `data-reveal` attribute, handled by `src/hooks/useReveal.js`. Removing the attribute is the whole opt-out. No hook changes are needed.
- `delay(ms)` is a local helper in `src/pages/Product.jsx` that sets `--reveal-delay`. Remove the `style` prop only where it held nothing but `delay(…)`.

## Steps

1. `src/pages/Product.jsx:175`: change `<div className="product__media" data-reveal="fade">` to `<div className="product__media">`.
2. `src/pages/Product.jsx:189`: change `<div className="product__titleblock" data-reveal style={delay(80)}>` to `<div className="product__titleblock">`.
3. `src/pages/Product.jsx:199`: change `<p className="product__desc" data-reveal style={delay(160)}>` to `<p className="product__desc">`.
4. `src/pages/Product.jsx:203`: change `<div className="product__options" data-reveal style={delay(240)}>` to `<div className="product__options">`.
5. If `delay` is no longer used anywhere in the file after this, leave it. It is still used at lines 286, 301 and 327.

## Boundaries

- Do NOT touch any other `data-reveal` in `Product.jsx` (lines 273, 283, 286, 297, 301, 327).
- Do NOT change `src/hooks/useReveal.js` or the reveal CSS.
- Do NOT remove the `key={mainImage}` colour-swap fade on `.product__image--swap`. That's plan 004's subject.
- If the cited lines differ, STOP and report.

## Verification

- **Mechanical**: `npm run build` succeeds.
- **Feel check**:
  - Open `/product/paris-crossbody`. The photo, title, price, description and colour swatches appear together with one quick fade (0.2s), with no upward slide or staggered arrival.
  - Press `]` and `[` to flip between bags. Each bag appears with only the quick page fade.
  - Scroll down: the story band, "Up close" and the details cards still slide in as they enter the screen.
  - In DevTools, Animations panel at 10%: on load, only `page-in` runs on the top block (no `reveal-up` or `reveal-fade` on these four elements).
- **Done when**: `grep -n "product__media\|product__titleblock\|product__desc\|product__options" src/pages/Product.jsx` shows none of them with `data-reveal`.
