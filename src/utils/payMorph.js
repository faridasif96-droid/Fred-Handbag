// Paying, finished: the Pay button that was pressed narrows into the round tick badge at the top of the
// confirmation page (a shared-element view transition, like the bag lift in hooks/useBagLift.js), and the
// tick then draws itself in (Confirmation.css). Browsers without view transitions, and reduced motion,
// simply change page.

const NAME = 'pay-receipt';
// Rendering is paused while a view transition waits for its update, so wait with timers, not frames
const tick = () => new Promise((resolve) => setTimeout(resolve, 16));

const onScreen = (el) => {
  const r = el?.getBoundingClientRect();
  return r && r.width > 0 && r.bottom > 0 && r.top < window.innerHeight;
};

/**
 * Runs `go` (the navigation to /confirmation) inside the morph. `pressed` is the button that started the
 * payment; when it's gone or off screen, the visible Pay button stands in.
 */
export function morphToReceipt(pressed, go) {
  if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    go();
    return;
  }
  const button = [pressed, ...document.querySelectorAll('.pay-card__btn')].find(
    (el) => el?.isConnected && onScreen(el)
  );
  if (!button) {
    go();
    return;
  }

  const root = document.documentElement;
  button.style.viewTransitionName = NAME;
  // bag-lift brings the shared page timing (quick fade out, delayed fade in), the steady header and
  // instant reveals; pay-morph styles the button's own journey (global.css)
  root.classList.add('bag-lift', 'pay-morph');
  let badge = null;
  let number = null;

  const vt = document.startViewTransition(async () => {
    button.style.viewTransitionName = '';
    go();
    const start = performance.now();
    while (performance.now() - start < 600) {
      badge = window.location.pathname === '/confirmation' ? document.querySelector('.confirm__badge') : null;
      if (badge) break;
      await tick();
    }
    window.scrollTo(0, 0);
    // The reveal check can't run while the transition holds rendering: show what's on screen at once
    document.querySelectorAll('.reveal-on [data-reveal]:not(.is-revealed)').forEach((el) => {
      if (onScreen(el)) el.classList.add('is-revealed', 'reveal-instant');
    });
    if (badge) {
      badge.style.viewTransitionName = NAME;
      badge.dataset.morphed = ''; // skips the badge's own pop; the tick draws in instead
      // The order number just below waits until the badge has landed (the button arrives from below, over it)
      number = document.querySelector('.confirm__number');
      if (number) number.style.viewTransitionName = 'pay-number';
    }
  });
  vt.ready.catch(() => {}); // an interrupted transition still lands on the confirmation
  vt.finished.finally(() => {
    if (badge) badge.style.viewTransitionName = '';
    if (number) number.style.viewTransitionName = '';
    root.classList.remove('bag-lift', 'pay-morph');
  });
}
