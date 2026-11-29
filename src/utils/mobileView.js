// "View mobile" on desktop: the whole window switches to the phone site (like a mobile-site link), no separate page.
import { useSyncExternalStore } from 'react';

const KEY = 'fred-mobile-view';
const listeners = new Set();

/** True when this copy of the site is the one running inside the mobile view's frame. */
export const inMobileFrame = typeof window !== 'undefined' && window.self !== window.top;
if (inMobileFrame) document.documentElement.classList.add('in-mobile-frame'); // phones show no scrollbar

function read() {
  if (inMobileFrame) return false;
  try {
    return sessionStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

let on = read();

function set(value) {
  on = value;
  try {
    if (value) sessionStorage.setItem(KEY, '1');
    else sessionStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l());
}

export const enterMobileView = () => set(true);
export const exitMobileView = () => set(false);

/** Called from inside the frame: asks the outer window to go back to the desktop site. */
export function requestDesktopSite() {
  window.parent.postMessage({ type: 'fred-desktop-site' }, window.location.origin);
}

export function useMobileView() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => on,
  );
}
