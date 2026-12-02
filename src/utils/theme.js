import { useEffect, useState } from 'react';

// Colour theme: 'system' (default: follow the device setting), 'light' or 'dark'.
// The choice is saved in this browser. index.html applies it before the page paints, so there is no flash.
const KEY = 'fred-theme';
export const THEMES = ['light', 'dark', 'system'];

const media = () => window.matchMedia?.('(prefers-color-scheme: dark)');

export function getThemeChoice() {
  try {
    const v = localStorage.getItem(KEY);
    return THEMES.includes(v) ? v : 'system';
  } catch {
    return 'system';
  }
}

function resolve(choice) {
  return choice === 'system' ? (media()?.matches ? 'dark' : 'light') : choice;
}

// Phone browser bar colour, matched to the top bar in each theme
const BAR = { light: '#752F00', dark: '#2C1205' };

export function applyTheme(choice, { fade = false } = {}) {
  const theme = resolve(choice);
  const root = document.documentElement;
  // The latest requested theme. Compared against (not data-theme, which may still be waiting for a
  // cross-fade), and applied by every swap: an interrupted cross-fade can run its swap late, after a
  // newer one, so each swap applies the newest choice rather than the one it was created with.
  if ((applyTheme.target ?? root.dataset.theme) === theme) return;
  applyTheme.target = theme;
  const swap = () => {
    const t = applyTheme.target;
    root.dataset.theme = t;
    document.querySelector('meta[name="color-scheme"]')?.setAttribute('content', t);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', BAR[t]);
  };
  // Cross-fade between a snapshot of the old page and the new one (see dark.css): the browser fades two
  // flat images on the compositor instead of repainting every element's colours each frame.
  // Browsers without view transitions, and reduced motion, switch instantly.
  if (fade && document.startViewTransition && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    // Elements' own colour transitions are switched off for the swap, so the new snapshot is final at once
    // Counted, so overlapping switches keep transitions paused until the last cross-fade ends
    applyTheme.running = (applyTheme.running || 0) + 1;
    root.classList.add('theme-switching');
    const vt = document.startViewTransition(swap);
    // An interrupted cross-fade (tab hidden, a second switch) rejects `ready`; the theme still applies
    vt.ready.catch(() => {});
    vt.finished.finally(() => {
      applyTheme.running -= 1;
      if (!applyTheme.running) root.classList.remove('theme-switching');
    });
  } else {
    swap();
  }
}

/** The saved choice plus a setter that saves and applies it; keeps 'system' in step with the device. */
export function useTheme() {
  const [choice, setChoice] = useState(getThemeChoice);

  useEffect(() => {
    applyTheme(choice, { fade: true });
    if (choice !== 'system') return undefined;
    const mq = media();
    const onChange = () => applyTheme('system', { fade: true });
    mq?.addEventListener?.('change', onChange);
    return () => mq?.removeEventListener?.('change', onChange);
  }, [choice]);

  const set = (next) => {
    try {
      localStorage.setItem(KEY, next);
    } catch {
      /* storage blocked: still applies for this visit */
    }
    setChoice(next);
  };

  return [choice, set];
}

/** Keeps a saved 'system' choice following the device while the visitor is on any page. */
export function watchSystemTheme() {
  const mq = media();
  const onChange = () => getThemeChoice() === 'system' && applyTheme('system', { fade: true });
  mq?.addEventListener?.('change', onChange);
}
