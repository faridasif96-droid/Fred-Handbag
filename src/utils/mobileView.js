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

// On a real phone, "Desktop site" widens the viewport so the desktop layout shows (like a browser's desktop-site option).
const DESKTOP_KEY = 'fred-desktop-view';
const PHONE_VIEWPORT = 'width=device-width, initial-scale=1.0, viewport-fit=cover';
const DESKTOP_VIEWPORT = 'width=1280, viewport-fit=cover';

export function isDesktopOnPhone() {
  try {
    return sessionStorage.getItem(DESKTOP_KEY) === '1';
  } catch {
    return false;
  }
}

function setViewport(content) {
  document.querySelector('meta[name="viewport"]')?.setAttribute('content', content);
  window.scrollTo(0, 0);
}

/** The phone footer's "Desktop site": back out of the desktop column, or widen a real phone's view. */
export function openDesktopSite() {
  if (inMobileFrame) return requestDesktopSite();
  try {
    sessionStorage.setItem(DESKTOP_KEY, '1');
  } catch {
    /* ignore */
  }
  setViewport(DESKTOP_VIEWPORT);
}

/** The desktop footer's "View mobile": undo a phone's desktop view, else show the mobile column. */
export function openMobileSite() {
  if (isDesktopOnPhone()) {
    try {
      sessionStorage.removeItem(DESKTOP_KEY);
    } catch {
      /* ignore */
    }
    setViewport(PHONE_VIEWPORT);
    return;
  }
  enterMobileView();
}
