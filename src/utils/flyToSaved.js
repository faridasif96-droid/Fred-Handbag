// Saving a bag, shown: the heart that was tapped gives off a small ring of stitches, and a copy of it lifts
// and arcs into the Saved bags heart in the header (on phones, the tab bar's Account, where saved bags
// live). The count waits for it, like the cart's (utils/flyToCart.js). The bag is already saved when this
// runs; this only stages what the eye sees. Skipped under reduced motion.

const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)';
const DURATION = 640;
const HEART = 'M12 20.5s-7.5-4.6-9.2-9.4C1.6 7.6 3.9 4.5 7.2 4.5c2 0 3.6 1.1 4.8 2.8 1.2-1.7 2.8-2.8 4.8-2.8 3.3 0 5.6 3.1 4.4 6.6-1.7 4.8-9.2 9.4-9.2 9.4z';
let inFlight = 0;

const visible = (el) => {
  const r = el?.getBoundingClientRect();
  return r && r.width > 0 && r.bottom > 0 && r.top < window.innerHeight ? r : null;
};

const layer = (style) => {
  const el = document.createElement('div');
  el.setAttribute('aria-hidden', 'true');
  Object.assign(el.style, { position: 'fixed', pointerEvents: 'none', zIndex: 1000 }, style);
  document.body.append(el);
  return el;
};

// Six short stitches spring out just beyond the button's edge and fade: the save registers where the finger is
function stitches(cx, cy, colour) {
  const ring = layer({ left: `${cx}px`, top: `${cy}px`, width: '0', height: '0' });
  for (let i = 0; i < 6; i += 1) {
    const angle = (i / 6) * 360 - 90;
    const s = document.createElement('span');
    Object.assign(s.style, {
      position: 'absolute',
      left: '-1.25px',
      top: '-5px',
      width: '2.5px',
      height: '10px',
      borderRadius: '1.25px',
      background: colour,
    });
    ring.append(s);
    s.animate(
      [
        // Out fast to full length, then a beat held before they drift on and fade
        { transform: `rotate(${angle + 90}deg) translateY(-22px) scaleY(0.4)`, opacity: 0, easing: EASE_OUT },
        { transform: `rotate(${angle + 90}deg) translateY(-31px) scaleY(1)`, opacity: 1, offset: 0.35, easing: 'cubic-bezier(0.4, 0, 1, 1)' },
        { transform: `rotate(${angle + 90}deg) translateY(-38px) scaleY(0.3)`, opacity: 0 },
      ],
      { duration: 480, fill: 'forwards' }
    );
  }
  setTimeout(() => ring.remove(), 540);
}

/** Call from the Save button's click, when the bag has just been saved (not when it's unsaved). */
export function flyToSaved(button) {
  if (!Element.prototype.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const icon = button?.querySelector('svg');
  const from = visible(icon);
  if (!from) return;
  // The saved colour (the button only turns it once React re-renders, so don't read it off the button)
  const colour = 'var(--accent-text)';
  const cx = from.left + from.width / 2;
  const cy = from.top + from.height / 2;
  stitches(cx, cy, colour);

  // The header's heart on wider screens, the tab bar's Account on phones
  const target = [document.querySelector('.site-nav__saved'), document.querySelector('.bottom-nav a[href="/account"] .bottom-nav__icon')].find(
    (el) => visible(el)
  );
  if (!target) return;
  const to = target.getBoundingClientRect();
  const dx = to.left + to.width / 2 - cx;
  const dy = to.top + to.height / 2 - cy;
  if (Math.hypot(dx, dy) < 40) return; // already beside it

  // Across and up/down on different easings, so the path curves (as the cart flight's does)
  const size = from.width;
  const across = layer({ left: `${cx - size / 2}px`, top: `${cy - size / 2}px`, width: `${size}px`, height: `${size}px` });
  const drop = document.createElement('div');
  drop.style.cssText = 'width:100%;height:100%';
  drop.innerHTML = `<svg width="100%" height="100%" viewBox="0 0 24 24" style="overflow:visible"><path d="${HEART}" style="fill:${colour}" stroke="#fbf6f0" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
  across.append(drop);
  const heart = drop.firstChild;

  const root = document.documentElement;
  inFlight += 1;
  root.classList.add('saved-incoming'); // holds the count's pop until the heart lands (global.css)

  const timing = { duration: DURATION, fill: 'forwards' };
  const LIFT = 0.18;
  // Up to the header it moves across first and rises into the heart from below, so it never slides along
  // the row of links; down to a phone's tab bar it drifts across while it falls
  const up = dy < 0;
  across.animate(
    [
      { transform: 'translateX(0)' },
      { transform: 'translateX(0)', offset: LIFT, easing: up ? 'cubic-bezier(0.25, 0.5, 0.3, 1)' : 'cubic-bezier(0.45, 0, 0.55, 1)' },
      { transform: `translateX(${dx}px)` },
    ],
    timing
  );
  const vertical = up ? 'cubic-bezier(0.55, 0, 0.4, 1)' : 'cubic-bezier(0.6, 0, 0.85, 0.5)';
  drop.animate(
    [
      { transform: 'translateY(0)' },
      { transform: 'translateY(-6px)', offset: LIFT, easing: vertical },
      { transform: `translateY(${dy}px)` },
    ],
    timing
  );
  const end = Math.min(1, (to.width * 0.8) / size);
  const flight = heart.animate(
    [
      { transform: 'scale(1)', filter: 'drop-shadow(0 0 0 rgb(61 31 13 / 0))' },
      { transform: 'scale(1.35)', filter: 'drop-shadow(0 6px 6px rgb(61 31 13 / 0.3))', offset: LIFT, easing: EASE_OUT },
      { transform: `scale(${end})`, filter: 'drop-shadow(0 2px 2px rgb(61 31 13 / 0.2))', opacity: 1, offset: 0.88 },
      { transform: `scale(${end * 0.7})`, filter: 'drop-shadow(0 0 0 rgb(61 31 13 / 0))', opacity: 0 },
    ],
    timing
  );

  let landed = false;
  const land = () => {
    if (landed) return;
    landed = true;
    across.remove();
    inFlight -= 1;
    if (inFlight === 0) root.classList.remove('saved-incoming');
    // The header heart takes the catch
    target.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.22)', offset: 0.35 }, { transform: 'scale(1)' }], {
      duration: 360,
      easing: EASE_OUT,
    });
  };
  flight.finished.then(land, land);
  setTimeout(land, DURATION + 400); // a hidden tab can stall the animation: the count still shows
}
