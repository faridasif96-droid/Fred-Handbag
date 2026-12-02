# Animation plans

Written 2026-12-02 by the `improve-animations` audit, against commit b7a7540 plus the uncommitted working-tree changes from rounds 59–60. Each plan is self-contained: hand one plan file to any agent (or person) to carry out. If the code no longer matches a plan's excerpts, the executor stops and reports instead of improvising.

| # | Plan | Severity | Category | Status |
|---|---|---|---|---|
| 001 | [Limit hover movement to mouse and trackpad](001-mouse-only-hover-motion.md) | MEDIUM | Accessibility | DONE |
| 002 | [Stop re-animating the product page's top block](002-product-top-no-reveal.md) | MEDIUM | Purpose & frequency | DONE |
| 003 | [Reduced motion: keep the fades, drop the movement](003-gentler-reduced-motion.md) | MEDIUM | Accessibility | DONE |
| 004 | [Cross-fade product photos on colour change](004-colour-swap-crossfade.md) | LOW | Interruptibility | DONE |
| 005 | [Shorten the Account tab title entrance to 200ms](005-account-tab-title-200ms.md) | LOW | Easing & duration | DONE |
| 006 | [Match the feature-card lift to the rest of the site](006-feature-card-lift-match.md) | LOW | Cohesion & tokens | DONE |
| 007 | [Use a stronger ease-out curve site-wide](007-stronger-ease-out.md) | LOW | Easing & duration | DONE |
| 008 | [Collapse a cart line when it's removed](008-cart-line-remove-collapse.md) | LOW | Missed opportunity | DONE |
| 009 | [Give each keyframe a unique name](009-unique-keyframe-names.md) | LOW | Cohesion & tokens | DONE |

**Executed 2026-12-02**, all nine in the order below; diff reviewed. One follow-up: the cart collapse (008) was switched to the new curve from 007, `cubic-bezier(0.23, 1, 0.32, 1)`. Browser checks: the cross-fade runs 200ms over the previous photo; the cart collapse runs 220ms, ignores a double click and focuses Undo; there are no ungated moving hover rules, and on a touch device the mouse-only block doesn't apply; the console is clean.

## Recommended order

1. **009**: unique keyframe names. It's tiny and unblocks 003.
2. **001**: hover movement for mouse only.
3. **002**: no reveal on the product page's top block.
4. **003**: gentler reduced motion (needs 009).
5. **004**: colour-swap cross-fade (best after 002, which edits the same JSX lines nearby).
6. **005**: Account tab title.
7. **006**: feature-card lift. If 001 has run, edit the rule inside its new hover block.
8. **008**: cart line collapse. If 007 has already run, use its curve value in the WAAPI call.
9. **007**: stronger ease-out curve, **last**. It changes how everything feels, so judge it after the rest are in.

## Dependencies and overlaps

- 003 depends on 009 (the `confirm-pop` name).
- 002 and 004 both touch `src/pages/Product.jsx` around lines 175–182. Run them one after the other, not in parallel.
- 001 and 006 both touch `.f-card:hover` in `src/pages/Product.css`. Run 001 first.
- 007 and 008: 008 hard-codes the curve value (WAAPI can't read CSS variables), so if 007 runs first, 008 uses `cubic-bezier(0.23, 1, 0.32, 1)`.

## Deliberately not planned

- The 0.8–0.9s, 103% photo zoom on clickable cards. This is the owner's choice, and the code comments call it "a gentle lean-in, not a lunge".
- The mobile accordion's `grid-template-rows` height animation. It's the standard technique for animating to an unknown height, and the content is short.
