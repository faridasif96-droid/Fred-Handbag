# 009 — Give each keyframe a unique name

- **Status**: DONE
- **Commit**: b7a7540 (plus uncommitted working-tree changes; line numbers from the working tree on 2026-12-02)
- **Severity**: LOW (but a latent bug)
- **Category**: Cohesion & tokens
- **Estimated scope**: 2 CSS files, 1 rename, 1 deletion
- **Run before**: plan 003

## Problem

`@keyframes` names are global across the whole bundled stylesheet: when two share a name, the one later in the stylesheet silently replaces the other everywhere. Two names collide.

1. **`badge-pop`**: two different animations share it.

   ```css
   /* src/components/Header.css:119 — header cart count (also used by src/components/BottomNav.css:92) */
   @keyframes badge-pop {
     from {
       opacity: 0;
       transform: scale(0.6);
     }
   }
   ```

   ```css
   /* src/pages/Confirmation.css:30–37 — order-confirmed badge */
     animation: badge-pop 0.6s var(--ease-out) both;
   }
   @keyframes badge-pop {
     from {
       transform: scale(0.4);
       opacity: 0;
     }
   }
   ```

   Whichever file loads last wins for all three users. Today the cart count may pop from 40% or the confirmation badge from 60%, depending on bundle order.

2. **`added-in`**: an identical copy.

   ```css
   /* src/pages/Product.css:185–190 — duplicate of src/styles/global.css:418–423 */
   @keyframes added-in {
     from {
       opacity: 0;
       transform: translateY(-6px);
     }
   }
   ```

   These are harmless today but will drift apart the first time one is edited.

## Target

- The confirmation badge uses its own name, `confirm-pop`, with the same values (`scale(0.4)`, `opacity: 0`).
- `badge-pop` is defined only in `Header.css`.
- `added-in` is defined only in `global.css`.

```css
/* target — src/pages/Confirmation.css */
  animation: confirm-pop 0.6s var(--ease-out) both;
}
@keyframes confirm-pop {
  from {
    transform: scale(0.4);
    opacity: 0;
  }
}
```

## Repo conventions to follow

- Keyframe names are kebab-case and specific to their element (`nl-rise`, `keys-in`, `undo-in`). `confirm-pop` follows that.
- Shared keyframes live in `src/styles/global.css` (`added-in`, `page-in`, `reveal-*`).

## Steps

1. `src/pages/Confirmation.css:30`: change `animation: badge-pop 0.6s var(--ease-out) both;` to `animation: confirm-pop 0.6s var(--ease-out) both;`.
2. `src/pages/Confirmation.css:32`: rename `@keyframes badge-pop {` to `@keyframes confirm-pop {`. Keep the body exactly.
3. `src/pages/Product.css:185–190`: delete the `@keyframes added-in { … }` block. `src/pages/Product.css:176` (`animation: added-in 0.4s var(--ease-out);`) keeps working through the copy in `global.css`.
4. Run `grep -rn "@keyframes" src --include=*.css | awk '{print $2}' | sort | uniq -d`. It must print nothing.

## Boundaries

- Do NOT change any keyframe values or durations.
- Do NOT touch `Header.css` or `BottomNav.css`.

## Verification

- **Mechanical**: `npm run build` succeeds, and the duplicate-name check in step 4 prints nothing.
- **Feel check**:
  - Add a bag to the cart: the header count pops from 60% (`scale(0.6)`).
  - Finish a demo checkout: the confirmation badge pops from 40% (`scale(0.4)`) over 0.6s.
  - On a product page, Add to cart: the "Added" note still slides down 6px as it fades in.
- **Done when**: every `@keyframes` name in `src` is unique.
