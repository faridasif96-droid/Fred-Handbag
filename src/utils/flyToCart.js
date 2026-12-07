// Add to cart, shown: a copy of the bag's photo lifts off (the same curve and shadow as the bag lift in
// hooks/useBagLift.js), arcs into the cart icon and the count pops as it lands. The cart has already been
// updated when this runs; this only stages what the eye sees. Skipped under reduced motion.

const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)';
const DURATION = 720;
let inFlight = 0;

const visible = (el) => {
  const r = el?.getBoundingClientRect();
  return r && r.width > 0 && r.bottom > 0 && r.top < window.innerHeight ? r : null;
};

// The photo's picture, whether it's an <img> or a background image (on the element or a child)
function pictureOf(photo) {
  for (const el of [photo, ...photo.querySelectorAll('*')]) {
    if (el.tagName === 'IMG' && el.currentSrc) return { url: `url("${el.currentSrc}")`, size: 'cover', position: '50% 50%' };
    const s = getComputedStyle(el);
    if (s.backgroundImage !== 'none') return { url: s.backgroundImage, size: s.backgroundSize, position: s.backgroundPosition };
  }
  return null;
}

/** Call from the add button's click, after the bag went into the cart. */
export function flyToCart(button) {
  if (!Element.prototype.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // The cart icon on screen: the header's on wider screens, the tab bar's on phones
  const target = [document.querySelector('.site-nav__cart[href="/cart"]'), document.querySelector('.bottom-nav a[href="/cart"] .bottom-nav__icon')].find(
    (el) => visible(el)
  );
  // The bag's photo: its card's, or on a bag's page the big photo
  const photo = button?.closest('[data-bag-card]')?.querySelector('[data-bag-photo]') ?? document.querySelector('.product__image--swap');
  const picture = photo && pictureOf(photo);
  if (!target || !picture) return;

  const to = target.getBoundingClientRect();
  // From the photo when it's on screen; else (the page scrolled past it) a small one rises from the button
  let from = visible(photo);
  const fromPhoto = Boolean(from && from.top >= 0 && from.bottom <= window.innerHeight + from.height / 2);
  if (!fromPhoto) {
    const b = button.getBoundingClientRect();
    from = { left: b.left + b.width / 2 - 36, top: b.top - 80, width: 72, height: 72 };
  }

  const dx = to.left + to.width / 2 - (from.left + from.width / 2);
  const dy = to.top + to.height / 2 - (from.top + from.height / 2);
  const end = 22 / Math.max(from.width, from.height);

  // Three layers: across and down move on different easings so the path curves; the photo itself lifts,
  // then shrinks to a small print before it travels, so a big photo never slides over the page
  const across = document.createElement('div');
  const drop = document.createElement('div');
  const photoCopy = document.createElement('div');
  across.setAttribute('aria-hidden', 'true');
  Object.assign(across.style, {
    position: 'fixed',
    left: `${from.left}px`,
    top: `${from.top}px`,
    width: `${from.width}px`,
    height: `${from.height}px`,
    zIndex: 1000,
    pointerEvents: 'none',
  });
  drop.style.cssText = 'width:100%;height:100%';
  Object.assign(photoCopy.style, {
    width: '100%',
    height: '100%',
    backgroundImage: picture.url,
    backgroundSize: picture.size,
    backgroundPosition: picture.position,
    backgroundColor: '#e9e4dc',
  });
  drop.append(photoCopy);
  across.append(drop);
  document.body.append(across);

  const root = document.documentElement;
  inFlight += 1;
  root.classList.add('cart-incoming'); // holds the count's pop until the bag lands (global.css)

  const timing = { duration: DURATION, fill: 'forwards' };
  const LIFT = 0.14; // share of the flight spent lifting off before it travels
  const travel = 'cubic-bezier(0.45, 0, 0.55, 1)';
  across.animate(
    [
      { transform: 'translateX(0)', offset: 0 },
      { transform: 'translateX(0)', offset: LIFT, easing: travel },
      { transform: `translateX(${dx}px)`, offset: 1 },
    ],
    timing
  );
  // Up and down on a different easing to across: the arc. Down to a phone's tab bar it falls (slow, then
  // fast); up to the header it rises and slows into the icon, so it arrives before it fades
  const vertical = dy > 0 ? 'cubic-bezier(0.6, 0, 0.85, 0.5)' : 'cubic-bezier(0.2, 0.6, 0.35, 1)';
  drop.animate(
    [
      { transform: 'translateY(0)', offset: 0 },
      { transform: 'translateY(0)', offset: LIFT, easing: vertical },
      { transform: `translateY(${dy}px)`, offset: 1 },
    ],
    timing
  );
  const shade = root.dataset.theme === 'dark' ? '0 0 0' : '61 31 13';
  const print = Math.min(fromPhoto ? 1 : 1.1, 120 / Math.max(from.width, from.height)); // a small print, ~120 px
  // Corners and shadow are drawn before the scale, so size them up as the print shrinks to keep them visible
  const shadow = (y, blur, spread, alpha, k) => `0 ${y / k}px ${blur / k}px ${spread / k}px rgb(${shade} / ${alpha})`;
  const lifted = fromPhoto ? 1.03 : 1.1;
  const flight = photoCopy.animate(
    [
      { transform: 'scale(1)', borderRadius: '10px', boxShadow: shadow(0, 0, 0, 0, 1), opacity: fromPhoto ? 1 : 0, offset: 0, easing: EASE_OUT },
      {
        transform: `scale(${lifted})`,
        borderRadius: `${10 / lifted}px`,
        boxShadow: shadow(30, 48, -16, 0.38, lifted),
        opacity: 1,
        offset: LIFT,
        easing: EASE_OUT,
      },
      {
        transform: `scale(${print})`,
        borderRadius: `${8 / print}px`,
        boxShadow: shadow(14, 24, -8, 0.34, print),
        opacity: 1,
        offset: 0.45,
        easing: 'ease-out', // small again well before it reaches the header, so it never covers the links
      },
      { transform: `scale(${end})`, borderRadius: `${5 / end}px`, boxShadow: shadow(3, 6, -2, 0.2, end), opacity: 1, offset: 0.85 },
      { transform: `scale(${end * 0.6})`, borderRadius: `${4 / (end * 0.6)}px`, boxShadow: shadow(0, 0, 0, 0, 1), opacity: 0, offset: 1 },
    ],
    timing
  );

  let landed = false;
  const land = () => {
    if (landed) return;
    landed = true;
    across.remove();
    inFlight -= 1;
    if (inFlight === 0) root.classList.remove('cart-incoming');
    // The icon takes the catch
    target.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.2)', offset: 0.35 }, { transform: 'scale(1)' }], {
      duration: 360,
      easing: EASE_OUT,
    });
  };
  flight.finished.then(land, land);
  setTimeout(land, DURATION + 400); // a hidden tab can stall the animation: the count still shows
}
