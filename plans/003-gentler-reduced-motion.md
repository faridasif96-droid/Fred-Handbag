# 003 — Reduced motion: keep the fades, drop the movement

- **Status**: DONE
- **Commit**: b7a7540 (plus uncommitted working-tree changes; line numbers from the working tree on 2026-12-02)
- **Severity**: MEDIUM
- **Category**: Accessibility
- **Estimated scope**: 9 CSS files, one replaced block plus a small `@media` block after each movement keyframe
- **Depends on**: plan 009 (renames the confirmation page's keyframe to `confirm-pop`). Run 009 first.

## Problem

With the reduce-motion setting on, one global rule cuts every animation and transition to almost nothing:

```css
/* src/styles/global.css:425 — current */
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-delay: 0ms !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

Reduced motion means fewer and gentler animations, not none. These visitors lose every opacity fade and colour change that tells them what happened: a toast arriving, a modal opening, a button changing colour on hover, the added-to-cart note. They need those cues; it's the sliding, scaling and rotating they asked to remove.

## Target

1. Transitions keep running, but only on non-moving properties. Transform changes snap instantly.
2. Every movement keyframe gets a reduced-motion twin **with the same name, placed directly after the original in the same file**, that fades opacity only (or does nothing when it had no opacity part).
   - Why the same file: when two `@keyframes` share a name, the one later in the stylesheet wins. `global.css` loads before the component stylesheets, so a twin placed there would lose to the originals.
3. `scroll-behavior: auto` stays.

```css
/* target — replaces src/styles/global.css:425–434 */
@media (prefers-reduced-motion: reduce) {
  /* Fewer, gentler animations, not none: fades and colour changes stay, movement goes.
     Each moving @keyframes has an opacity-only twin right after it, in its own file. */
  *,
  *::before,
  *::after {
    transition-property: opacity, color, background-color, border-color, fill, filter !important;
    scroll-behavior: auto !important;
  }
}
```

The twin pattern, placed immediately after each original keyframe:

```css
@keyframes undo-in {
  from {
    opacity: 0;
    transform: translateY(12px);
  }
}
/* Reduced motion: same entrance as a fade only */
@media (prefers-reduced-motion: reduce) {
  @keyframes undo-in {
    from {
      opacity: 0;
    }
  }
}
```

| Original keyframe (file:line) | Twin body |
|---|---|
| `reveal-up` `src/styles/global.css:388` | `from { opacity: 0; }` |
| `reveal-left` `src/styles/global.css:394` | `from { opacity: 0; }` |
| `reveal-right` `src/styles/global.css:400` | `from { opacity: 0; }` |
| `reveal-zoom` `src/styles/global.css:406` | `from { opacity: 0; }` |
| `added-in` `src/styles/global.css:418` | `from { opacity: 0; }` |
| `badge-pop` `src/components/Header.css:119` | `from { opacity: 0; }` |
| `keys-in` `src/components/KeyboardShortcuts.css:22` | `from { opacity: 0; }` |
| `nl-rise` `src/components/NewsletterModal.css:114` | `from { opacity: 0; }` |
| `save-pop` `src/components/SaveButton.css:25` | `from { opacity: 1; }` (no visible animation) |
| `bar-grow` `src/pages/Account.css:54` | `from { opacity: 0; }` |
| `tab-in` `src/pages/Account.css:62` | `from { opacity: 0; }` |
| `undo-in` `src/pages/Cart.css:332` | `from { opacity: 0; }` |
| `confirm-pop` `src/pages/Confirmation.css` (after plan 009) | `from { opacity: 0; }` |
| `track-pulse` `src/pages/Confirmation.css:153` | `from { opacity: 1; }` (the dot stops pulsing) |
| `hero-settle` `src/pages/Home.css:31` | `from { opacity: 0; }` |
| `added-in` `src/pages/Product.css:185` | Removed by plan 009. If it still exists, `from { opacity: 0; }` |

`page-in`, `reveal-fade` and `colour-swap` are already opacity-only, so they get no twin.

## Repo conventions to follow

- The per-component reduced-motion blocks (`BottomNav.css:95`, `KeyboardShortcuts.css:120`, `NewsletterModal.css:138`, `SaveButton.css:30`, `Cart.css:346`, `Help.css:167`, `Product.css:40, 1190`) stay. Where one already sets `animation: none` for an element, that keeps winning; this plan doesn't change it.
- `src/hooks/useReveal.js:16` already skips the scroll-reveal hiding under reduced motion. Keep it.
- `src/utils/theme.js:38` already skips the theme cross-fade under reduced motion. Keep it.
- Exemplar of a reduced-motion block in this repo: `src/pages/Product.css:40`.

## Steps

1. Confirm plan 009 is done: `grep -n "confirm-pop" src/pages/Confirmation.css` returns the keyframe and its use. If not, STOP.
2. Replace `src/styles/global.css:425–434` with the target block.
3. For each row of the table, add the twin `@media (prefers-reduced-motion: reduce) { @keyframes <name> { … } }` directly after the original `@keyframes` block, in the same file. If two originals sit next to each other in one file (the `reveal-*` group in `global.css`), one `@media` block holding several twins, placed after the last of them, is fine.
4. Run `grep -rn "@keyframes" src --include=*.css` and check that every moving keyframe has its twin after it, and that no twin sits before its original.

## Boundaries

- Do NOT change the original keyframes or any `animation:` declarations.
- Do NOT add `animation: none` anywhere.
- Do NOT touch `src/utils/theme.js` or `src/hooks/useReveal.js`.

## Verification

- **Mechanical**: `npm run build` succeeds.
- **Feel check** (DevTools, Rendering panel, set "Emulate CSS prefers-reduced-motion" to `reduce`, then reload):
  - Add a bag to the cart: the "Added" note fades in without sliding, and the header cart count fades in without scaling.
  - Remove a bag on `/cart`: the Undo bar fades in without rising.
  - Open the shortcuts dialog (`?`): it fades, with no rise or scale.
  - Hover a Shop card: the photo snaps to its zoomed size without animating, and the shadow still fades in.
  - Hover a button: its colour or brightness still changes smoothly.
  - Confirmation page: the badge fades in, and the tracking dot doesn't pulse.
  - Turn emulation off and reload: everything moves exactly as before.
- **Done when**: with reduce on, the Animations panel shows no keyframe or transition changing `transform` during the checks above, while opacity and colour ones still run.
