import { useEffect, useState } from 'react';

// Colour theme: 'light' (default), 'dark', or 'system' (follow the device setting).
// The choice is saved in this browser. index.html applies it before the page paints, so there is no flash.
const KEY = 'fred-theme';
export const THEMES = ['light', 'dark', 'system'];

const media = () => window.matchMedia?.('(prefers-color-scheme: dark)');

export function getThemeChoice() {
  try {
    const v = localStorage.getItem(KEY);
    return THEMES.includes(v) ? v : 'light';
  } catch {
    return 'light';
  }
}

function resolve(choice) {
  return choice === 'system' ? (media()?.matches ? 'dark' : 'light') : choice;
}

export function applyTheme(choice) {
  const theme = resolve(choice);
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="color-scheme"]')?.setAttribute('content', theme);
}

/** The saved choice plus a setter that saves and applies it; keeps 'system' in step with the device. */
export function useTheme() {
  const [choice, setChoice] = useState(getThemeChoice);

  useEffect(() => {
    applyTheme(choice);
    if (choice !== 'system') return undefined;
    const mq = media();
    const onChange = () => applyTheme('system');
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
  const onChange = () => getThemeChoice() === 'system' && applyTheme('system');
  mq?.addEventListener?.('change', onChange);
}
