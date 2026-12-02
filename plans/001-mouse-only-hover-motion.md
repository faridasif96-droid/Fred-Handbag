# 001 — Limit hover movement to mouse and trackpad

- **Status**: DONE
- **Commit**: b7a7540 (plus uncommitted working-tree changes from rounds 59–60; line numbers below are from the working tree on 2026-12-02)
- **Severity**: MEDIUM
- **Category**: Accessibility (touch false-hover)
- **Estimated scope**: 12 CSS files, ~30 small rule moves, no markup changes

## Problem

About 30 `:hover` rules move elements (lift, zoom, nudge, rotate, underline draw) with no input check. On a phone or tablet, a tap fires `:hover` and the state **sticks** until the user taps somewhere else: a button stays lifted 2px, a card photo stays zoomed 103%, a swatch stays at 108%.

The repo already knows the fix and uses it in exactly one place:

```css
/* src/pages/Product.css:997 — current, the exemplar */
@media (hover: hover) {
  .product__buy:hover:not(:disabled) { … }
}
```

and the custom cursor uses the stricter form:

```css
/* src/styles/global.css:576 — current */
@media (hover: hover) and (pointer: fine) {
  :root { --cursor: url(…); … }
}
```

The ungated rules, verbatim (selector — file:line — moving declaration):

| File:line | Rule |
|---|---|
| `src/styles/global.css:192` | `.btn:hover:not(:disabled) { filter: brightness(1.08); transform: translateY(-2px); }` |
| `src/styles/global.css:196` | `.btn:hover:not(:disabled)::after { opacity: 1; }` (its hover shadow layer) |
| `src/styles/global.css:255` | `.pill:hover { filter: brightness(1.06); transform: translateY(-2px); }` |
| `src/styles/global.css:270` | `.pill--outline:hover::after { opacity: 1; }` |
| `src/styles/global.css:486` | `.back-pill:hover { transform: translateX(-3px); }` |
| `src/components/Header.css:68` | `.site-nav__link:hover::after, .site-nav__link.active::after { transform: scaleX(1); }` (split: keep `.active` ungated) |
| `src/components/Header.css:79` | `.site-nav__cart:hover { transform: translateY(-2px); }` |
| `src/components/Footer.css:75` | `.copyright-footer__links a:hover::after, .brand-footer__links a:hover::after, .footer-keys-link:hover::after { transform: scaleX(1); }` |
| `src/components/MobileView.css:65` | `.mview__desktop:hover::after { opacity: 1; }` |
| `src/pages/Collection.css:69` | `.c-card:hover::after { opacity: 1; }` |
| `src/pages/Collection.css:86` | `.c-card:hover .c-card__img { transform: scale(1.03); }` |
| `src/pages/Collection.css:148` | `.c-card__cta:hover { filter: brightness(1.08); transform: translateY(-2px); }` |
| `src/pages/Collection.css:165` | `.c-card__add:hover { background: …; transform: translateY(-2px); }` |
| `src/pages/Home.css:87` | `.hero__story:hover span { transform: translateX(4px); }` |
| `src/pages/Home.css:104–106` | `.hero__link:hover span, .featured__all:hover span, .pick-card:hover .pick-card__cta span { transform: translateX(4px); }` |
| `src/pages/Home.css:201` | `.pick-card:hover .pick-card__wide { transform: scale(1.03); }` |
| `src/pages/Home.css:204` | `.pick-card:hover .pick-card__img { filter: drop-shadow(0 20px 20px #2d140926); }` |
| `src/pages/Home.css:207` | `.pick-card:hover .pick-card__img img { transform: scale(1.03); }` |
| `src/pages/About.css:279` | `.about-icon:hover .about-icon__img { filter: drop-shadow(…); }` |
| `src/pages/About.css:282` | `.about-icon:hover .about-icon__img::before { transform: scale(1.03); }` |
| `src/pages/About.css:310` | `.about-icon:hover .about-icon__cta span { transform: translateX(4px); }` |
| `src/pages/About.css:356` | `.about-cta__btn:hover { transform: translateY(-2px); }` |
| `src/pages/Account.css:105` | `.account__nav button:hover:not(.is-active) > * { transform: translateX(6px); }` |
| `src/pages/Account.css:466` | `.appearance__option:hover { transform: translateY(-2px); }` |
| `src/pages/Account.css:697` | `.saved-card__img:hover img { transform: scale(1.03); }` |
| `src/pages/Cart.css:107` | `.cart-line__img:hover { filter: drop-shadow(…); }` |
| `src/pages/Cart.css:110` | `.cart-line__img:hover::before { transform: scale(1.03); }` |
| `src/pages/Cart.css:189` | `.cart-line__remove:hover svg { transform: rotate(-12deg); }` |
| `src/pages/Cart.css:445` | `.cart-rec__img:hover::before { transform: scale(1.03); }` |
| `src/pages/Checkout.css:238` | `.pay-card__btn:hover:not(:disabled) { filter: brightness(1.08); transform: translateY(-1px); }` |
| `src/pages/Confirmation.css:285` | `.confirm__btn:hover { transform: translateY(-1px); background: var(--ink); color: var(--white); }` |
| `src/pages/NotFound.css:85` | `.notfound__card:hover .notfound__img::before { transform: scale(1.03); }` |
| `src/pages/Product.css:138` | `.swatch:hover { transform: scale(1.08); }` |
| `src/pages/Product.css:226` | `.f-card:hover { transform: translateY(-4px); filter: drop-shadow(…); }` |
| `src/pages/Product.css:234` | `.f-card:hover .f-card__img { transform: scale(1.03); }` |
| `src/pages/Product.css:546` | `.rec-card:hover .rec-card__img img { transform: scale(1.03); }` |
| `src/pages/Product.css:574` | `.rec-card:hover .rec-card__cta { transform: translateX(4px); }` |

## Target

Every rule above sits inside the same media query, so it only applies to a real hover device:

```css
@media (hover: hover) and (pointer: fine) {
  .btn:hover:not(:disabled) {
    filter: brightness(1.08);
    transform: translateY(-2px);
  }
  .btn:hover:not(:disabled)::after {
    opacity: 1;
  }
}
```

The `:active` (press) rules, `:focus-visible` rules and colour-only hover rules stay where they are, ungated, so touch users still get press feedback.

## Repo conventions to follow

- Use exactly `@media (hover: hover) and (pointer: fine)`, the form at `src/styles/global.css:576`.
- Keep each gated rule in its own file, directly where it was. One `@media` block per group of adjacent hover rules is fine; don't gather them into one central file.
- Comment style: one line above the block, e.g. `/* Mouse only: a tap on a phone would leave it stuck lifted */` (mirrors the comment at `src/pages/Product.css:995`).

## Steps

1. For each row of the table, cut the rule and paste it inside `@media (hover: hover) and (pointer: fine) { … }` at the same position in the same file. Where two or more listed rules are adjacent, wrap them in one block.
2. `src/components/Header.css:68`: split the combined selector. Keep `.site-nav__link.active::after { transform: scaleX(1); }` outside any media query, and move only `.site-nav__link:hover::after { transform: scaleX(1); }` into the gated block.
3. `src/pages/Confirmation.css:285`: the rule mixes movement and colour. Split it: keep `.confirm__btn:hover { background: var(--ink); color: var(--white); }` ungated, and move only `transform: translateY(-1px);` into a gated `.confirm__btn:hover` rule.
4. `src/pages/Collection.css:165`: same split. The `background` stays ungated, and `transform` moves into the gated block.
5. Leave `src/pages/Collection.css:211–214` (`.c-card:hover, .c-card:hover .c-card__img { transform: none; }` inside a width query) untouched. It becomes redundant but is harmless.

## Boundaries

- Do NOT change any value: the durations, transforms and shadows stay exactly as they are.
- Do NOT touch `:active`, `:focus`, `:focus-visible` or `.is-active` rules.
- Do NOT touch `src/pages/Product.css:997–1006` (already gated).
- Do NOT change markup or JS.
- If a listed rule isn't at the cited line or reads differently, STOP and report.

## Verification

- **Mechanical**: `npm run build` succeeds with no CSS warnings.
- **Feel check**:
  - Desktop with a mouse: every hover behaves exactly as before. Check the Shop card zoom, the Add to cart lift, the header underline draw, a swatch and the Account menu nudge.
  - DevTools device mode (touch, 375px): tap a Shop card's "View bag" and come back, tap a swatch, tap "Add to cart". Nothing stays lifted or zoomed after the tap. Press feedback (`:active`) still shows while the finger is down.
  - The header link for the current page still shows its underline (`.active`) on touch.
- **Done when**: `grep -n ":hover" src -r --include=*.css` shows no rule containing `transform:` (other than `transform: none`) or a hover-shadow `opacity: 1` outside a `(hover: hover)` block.
