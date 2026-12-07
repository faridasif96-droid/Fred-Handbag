// The return half of the bag lift (src/hooks/useBagLift.js): going Back from a bag's page, its big photo
// settles back into the card it came from. Covers the page's Back arrow (history.back()) and the browser's
// own Back, which both arrive as a popstate.
//
// How: this listener is added before React Router's, so it sees the popstate first while the bag's page is
// still on screen. It holds the event back, starts a view transition, and hands the router the same popstate
// inside it, then waits for the restored page to settle at its old scroll position before the photo lands.

const NAME = 'bag-photo';
// Rendering is paused while a view transition waits for its update, so wait with timers, not frames
const tick = () => new Promise((resolve) => setTimeout(resolve, 16));

export function installBagLiftBack() {
  window.addEventListener('popstate', (e) => {
    if (e.bagLiftCopy) return; // the copy handed to the router below
    // Where the phone already animates its own swipe-back, don't play a second motion on top of it
    if (e.hasUAVisualTransition) return;
    if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const hero = document.querySelector('.product__image--swap');
    if (!hero) return; // only when leaving a bag's page
    const bagPath = hero.dataset.path; // the location has already moved on, so the photo carries its page

    e.stopImmediatePropagation();
    const root = document.documentElement;
    hero.style.viewTransitionName = NAME;
    root.classList.add('bag-lift');
    let photo = null;

    const vt = document.startViewTransition(async () => {
      hero.style.viewTransitionName = '';
      const copy = new PopStateEvent('popstate', { state: e.state });
      copy.bagLiftCopy = true;
      window.dispatchEvent(copy);
      // Wait for the page being returned to: rendered, and back at its old scroll position (App.jsx
      // restores it over a few short steps)
      const start = performance.now();
      let lastY = -1;
      let still = 0;
      while (performance.now() - start < 700) {
        await tick();
        still = window.scrollY === lastY ? still + 1 : 0;
        lastY = window.scrollY;
        if (!document.contains(hero) && still >= 3) break;
      }
      // Cards on screen show at once: the reveal check can't run while the transition holds rendering, and a
      // card sliding in would carry the landing photo with it
      document.querySelectorAll('.reveal-on [data-reveal]:not(.is-revealed)').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.bottom > 0 && r.top < window.innerHeight) el.classList.add('is-revealed', 'reveal-instant');
      });
      // The card for the bag just left, if this page shows one on screen
      for (const link of document.querySelectorAll(`a[href="${bagPath}"]`)) {
        const card = link.closest('[data-bag-card]') || link;
        const p = card.matches('[data-bag-photo]') ? card : card.querySelector('[data-bag-photo]');
        const r = p?.getBoundingClientRect();
        if (r && r.width > 0 && r.bottom > 0 && r.top < window.innerHeight) {
          photo = p;
          break;
        }
      }
      if (photo) photo.style.viewTransitionName = NAME;
    });
    vt.ready.catch(() => {}); // an interrupted transition still lands on the right page
    vt.finished.finally(() => {
      if (photo) photo.style.viewTransitionName = '';
      root.classList.remove('bag-lift');
    });
  });
}
