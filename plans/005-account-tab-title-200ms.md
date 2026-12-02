# 005 — Shorten the Account tab title entrance to 200ms

- **Status**: DONE
- **Commit**: b7a7540 (plus uncommitted working-tree changes; line numbers from the working tree on 2026-12-02)
- **Severity**: LOW
- **Category**: Easing & duration
- **Estimated scope**: 1 CSS file, 2 values

## Problem

Every Account tab switch re-mounts the page title (`<header className="account__head" key={active}>` in `src/pages/Account.jsx:1151`) and replays a 400ms slide-up. Tab switching is repeated, everyday navigation, so 400ms is over the 300ms budget for UI and makes each switch feel slow to land.

```css
/* src/pages/Account.css:59–67 — current */
.account__head h1 {
  animation: tab-in 0.4s var(--ease-out);
}
@keyframes tab-in {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
}
```

## Target

```css
/* target */
.account__head h1 {
  animation: tab-in 200ms var(--ease-out);
}
@keyframes tab-in {
  from {
    opacity: 0;
    transform: translateY(4px);
  }
}
```

## Repo conventions to follow

- Use the shared `var(--ease-out)` curve (`src/styles/global.css:352`). Don't add a new curve.
- Durations in this file are written in seconds (`0.4s`). Either `200ms` or `0.2s` is fine; prefer `0.2s` to match the file.

## Steps

1. `src/pages/Account.css:60`: change `animation: tab-in 0.4s var(--ease-out);` to `animation: tab-in 0.2s var(--ease-out);`.
2. `src/pages/Account.css:65`: change `transform: translateY(8px);` to `transform: translateY(4px);`.

## Boundaries

- Do NOT touch `bar-grow` (`Account.css:54`) or any other Account animation.
- Do NOT change `Account.jsx`.
- If plan 003 already added a reduced-motion twin for `tab-in` after the keyframe, leave the twin as it is.

## Verification

- **Mechanical**: `npm run build` succeeds.
- **Feel check**: on `/account`, click through My orders → Care & repairs → Saved bags → Addresses quickly. Each title settles almost at once, with a small lift and no visible wait. At 10% playback the title rises 4px over 200ms.
- **Done when**: `grep -n "tab-in" src/pages/Account.css` shows `0.2s` and the keyframe shows `translateY(4px)`.
