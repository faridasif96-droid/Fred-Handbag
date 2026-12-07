import { useNavigate } from 'react-router-dom';

const NAME = 'bag-photo';
// Rendering is paused while a view transition waits for its update, so wait with timers, not frames
const tick = () => new Promise((resolve) => setTimeout(resolve, 16));

/**
 * Click handler for a link to a bag's page: the bag's photo lifts out of the card and settles as the big
 * photo on the bag's page (View Transitions API). Mark the card `data-bag-card` and its photo
 * `data-bag-photo` (or the link itself when the link is the photo). Browsers without view transitions,
 * reduced motion and new-tab or modified clicks navigate as usual.
 */
export default function useBagLift() {
  const navigate = useNavigate();
  return (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const link = e.currentTarget;
    const card = link.closest('[data-bag-card]') || link;
    const photo = card.matches('[data-bag-photo]') ? card : card.querySelector('[data-bag-photo]');
    if (!photo) return;
    const to = link.getAttribute('href');
    e.preventDefault();

    const root = document.documentElement;
    // One element per name: the page being left may show a bag's big photo too (a recommendation click)
    document.querySelectorAll('.product__image--swap').forEach((el) => (el.style.viewTransitionName = ''));
    photo.style.viewTransitionName = NAME;
    root.classList.add('bag-lift');
    let hero = null;

    const vt = document.startViewTransition(async () => {
      photo.style.viewTransitionName = '';
      navigate(to);
      // The router renders the new page in a React transition: wait until the bag's big photo is there
      const start = performance.now();
      while (performance.now() - start < 600) {
        hero = window.location.pathname === to ? document.querySelector('.product__image--swap') : null;
        if (hero) break;
        await tick();
      }
      window.scrollTo(0, 0);
      if (hero) hero.style.viewTransitionName = NAME;
    });
    vt.ready.catch(() => {}); // an interrupted transition still lands on the new page
    vt.finished.finally(() => {
      if (hero) hero.style.viewTransitionName = '';
      root.classList.remove('bag-lift');
    });
  };
}
