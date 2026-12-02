# 007 — Use a stronger ease-out curve site-wide

- **Status**: DONE
- **Commit**: b7a7540 (plus uncommitted working-tree changes; line numbers from the working tree on 2026-12-02)
- **Severity**: LOW
- **Category**: Easing & duration
- **Estimated scope**: 1 value in 1 file; affects every animation that uses `var(--ease-out)`
- **Run last**: it changes the feel of everything, so judge it after the other plans are in.

## Problem

Every animation on the site shares one curve:

```css
/* src/styles/global.css:349–353 — current */
/* ---------- Motion ----------
   Easing shared by every animation on the site. */
:root {
  --ease-out: cubic-bezier(0.22, 0.75, 0.2, 1);
}
```

Its first control point (0.22, 0.75) gives a moderate start. A strong UI ease-out front-loads more of the movement, so responses (lifts, toasts, panels, underlines) feel immediate, while the tail still settles softly.

## Target

```css
/* target */
:root {
  --ease-out: cubic-bezier(0.23, 1, 0.32, 1);
}
```

Nothing else changes. Every `var(--ease-out)` picks up the new curve.

## Repo conventions to follow

- One shared token: keep the name `--ease-out` and its location. Do not add a second curve.
- Some rules use `var(--ease-out, ease)` as a fallback (`src/components/KeyboardShortcuts.css:20`, `src/components/NewsletterModal.css:34`, `src/pages/About.css`). They need no change.

## Steps

1. `src/styles/global.css:352`: change `--ease-out: cubic-bezier(0.22, 0.75, 0.2, 1);` to `--ease-out: cubic-bezier(0.23, 1, 0.32, 1);`.

## Boundaries

- Do NOT change any duration, and do NOT replace any bare `ease` (hover colour fades use `ease` on purpose).
- Do NOT touch the theme cross-fade in `src/styles/dark.css` (it uses `ease`).

## Verification

- **Mechanical**: `npm run build` succeeds.
- **Feel check**: this one is judged by eye, not by code. Compare before and after (keep a tab on the old build):
  - Hover a button: the lift should feel instant, not floaty.
  - Hover a Shop card: the 103% photo zoom should arrive quickly and then drift the last bit. It should still feel calm, not snappy.
  - Header underline draw, Undo bar entrance, Add-to-cart note, scroll reveals: all should feel more responsive, and none should look like it jumps.
  - At 10% playback, the first third of each animation should cover most of its distance.
  - If the photo zoom or the scroll reveals feel too abrupt with the new curve, report it rather than adding a second curve. The owner decides whether those keep the old one.
- **Done when**: the token is changed and the feel check has been reviewed by the site owner.
