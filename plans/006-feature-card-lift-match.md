# 006 — Match the product page feature-card lift to the rest of the site

- **Status**: DONE
- **Commit**: b7a7540 (plus uncommitted working-tree changes; line numbers from the working tree on 2026-12-02)
- **Severity**: LOW
- **Category**: Cohesion & tokens
- **Estimated scope**: 1 CSS file, 3 values

## Problem

On hover, the product page's feature cards lift 4px over 0.4s. Every other lifting element on the site rises 2px over 0.25s: `.btn` at `src/styles/global.css:179` and `:192`, `.pill` at `:253` and `:255`, `.c-card__cta` and `.c-card__add` at `src/pages/Collection.css:142`, `:148` and `:165`. These cards feel heavier and slower than everything around them.

```css
/* src/pages/Product.css:218–229 — current */
.f-card {
  border-radius: 10px;
  overflow: hidden;
  background: var(--espresso);
  /* drop-shadow (GPU filter), not box-shadow: it clips its photo, so it can't host a shadow layer */
  filter: drop-shadow(0 8px 8px #00000040);
  transition: transform 0.4s var(--ease-out), filter 0.4s var(--ease-out);
}
.f-card:hover {
  transform: translateY(-4px);
  filter: drop-shadow(0 14px 12px #00000050);
}
```

## Target

```css
/* target */
.f-card {
  border-radius: 10px;
  overflow: hidden;
  background: var(--espresso);
  /* drop-shadow (GPU filter), not box-shadow: it clips its photo, so it can't host a shadow layer */
  filter: drop-shadow(0 8px 8px #00000040);
  transition: transform 0.25s var(--ease-out), filter 0.25s var(--ease-out);
}
.f-card:hover {
  transform: translateY(-2px);
  filter: drop-shadow(0 12px 10px #00000048);
}
```

The photo zoom inside (`.f-card__img`, 0.9s, `scale(1.03)` at `Product.css:230–236`) stays as it is. The slow zoom is a deliberate, site-wide choice.

## Repo conventions to follow

- Lift pattern exemplar: `.btn` at `src/styles/global.css:179`, `transition: transform 0.25s var(--ease-out), …`, with `transform: translateY(-2px)` on hover.

## Steps

1. `src/pages/Product.css:224`: change the transition to `transition: transform 0.25s var(--ease-out), filter 0.25s var(--ease-out);`.
2. `src/pages/Product.css:227`: change `transform: translateY(-4px);` to `transform: translateY(-2px);`.
3. `src/pages/Product.css:228`: change the hover filter to `filter: drop-shadow(0 12px 10px #00000048);`.
4. If plan 001 has already moved `.f-card:hover` into a `@media (hover: hover) and (pointer: fine)` block, make steps 2–3 inside that block.

## Boundaries

- Do NOT change `.f-card__img` or its zoom.
- Do NOT touch other cards.

## Verification

- **Mechanical**: `npm run build` succeeds.
- **Feel check**: on any product page with feature cards, hover one, then a "View bag" button. They rise the same height at the same speed. At 10% playback the card rises 2px over 250ms while its photo keeps zooming slowly.
- **Done when**: `.f-card` uses `0.25s` and `translateY(-2px)`.
