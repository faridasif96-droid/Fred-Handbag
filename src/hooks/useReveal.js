import { useEffect } from 'react';

/**
 * Scroll-reveal for any element marked `data-reveal` (values: "up" (default), "left", "right", "zoom", "fade").
 * Optional stagger: style={{ '--reveal-delay': '120ms' }}  (or the `delay()` helper below).
 *
 * How it works: when elements mount (watched with a MutationObserver), anything already on
 * screen is revealed straight away, before the first paint; the rest are revealed as scrolling
 * brings them into view. Plain position checks are used instead of IntersectionObserver, which
 * can stall in background or throttled tabs and would leave content invisible.
 * Skipped entirely for visitors who prefer reduced motion.
 */
export default function useReveal() {
  useEffect(() => {
    const root = document.documentElement;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    root.classList.add('reveal-on');
    const pending = new Set();
    let frame = 0;

    const check = () => {
      frame = 0;
      const trigger = window.innerHeight * 0.94;
      pending.forEach((el) => {
        if (!el.isConnected) {
          pending.delete(el);
          return;
        }
        const r = el.getBoundingClientRect();
        if (r.width === 0 && r.height === 0) return; // hidden at this screen size (desktop-only / mobile-only)
        if (r.top < trigger && r.bottom > 0) {
          el.classList.add('is-revealed');
          // During a bag lift the page is arriving as a whole: no slide-in on top of the transition
          if (root.classList.contains('bag-lift')) el.classList.add('reveal-instant');
          pending.delete(el);
        }
      });
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };

    const scan = () => {
      document.querySelectorAll('[data-reveal]:not(.is-revealed)').forEach((el) => pending.add(el));
      check(); // synchronous: on-screen content never paints hidden
    };

    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);

    return () => {
      mo.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      root.classList.remove('reveal-on');
    };
  }, []);
}

/** Inline style helper for staggered reveals. */
export const delay = (ms) => ({ '--reveal-delay': `${ms}ms` });
