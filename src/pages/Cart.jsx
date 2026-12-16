import RollingPrice from '../components/RollingPrice.jsx';
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import useBagLift from '../hooks/useBagLift.js';
import QuantityControl from '../components/QuantityControl.jsx';
import BackPill from '../components/BackPill.jsx';
import { BadgeCheckIcon, LockIcon, PlusIcon, ReturnIcon, TrashIcon, TruckIcon } from '../components/Icons.jsx';
import { LAST_REMOVED_KEY, useCart } from '../context/CartContext.jsx';
import { colorImage, formatPrice, fullName, getProduct, POLICY, products, shippingLabel } from '../data/products.js';
import { arrivalRange } from '../components/OrderTracker.jsx';
import { delay } from '../hooks/useReveal.js';
import useQuickAdd from '../hooks/useQuickAdd.js';
import { plural } from '../utils/plural.js';
import './Cart.css';

const ASSURANCES = [
  { icon: BadgeCheckIcon, label: 'Handmade from full-grain leather', short: 'Handmade' },
  { icon: LockIcon, label: 'Secure encrypted payment', short: 'Secure payment' },
  { icon: ReturnIcon, label: POLICY.returns, short: POLICY.returnsShort },
];

const GiftIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="8" width="18" height="13" rx="1" />
    <path d="M12 8v13M3 12h18M12 8c-2-3-6-3-6 0h6c0-3 4-3 6 0" />
  </svg>
);

const PERKS = [
  { icon: TruckIcon, title: 'Complimentary express delivery', text: 'Usually 2–4 business days from our Florence studio' },
  { icon: GiftIcon, title: 'Complimentary gift wrapping', text: 'Signature box and dust bag included' },
];

// Shown when the cart is empty: the bestsellers
const EMPTY_RECS = ['artisan-mini', 'soho-tote', 'riviera-clutch'].map((slug) => products.find((p) => p.slug === slug)).filter(Boolean);

const BagIcon = () => (
  <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8z" />
    <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
  </svg>
);

/** One recommended bag; its add button shares the Shop page's quick add and wording. */
function CartRec({ p, onAdded }) {
  const lift = useBagLift();
  const { color, label, quickAdd } = useQuickAdd(p);
  return (
    <li className="cart-rec" data-bag-card>
      <Link to={`/product/${p.slug}`} onClick={lift} data-bag-photo className="cart-rec__img bg-cover" style={{ backgroundImage: `url(${p.cardImage || p.image})` }} aria-label={fullName(p)} />
      <div className="cart-rec__meta">
        <Link to={`/product/${p.slug}`} onClick={lift}>{fullName(p)}</Link>
        <span>{formatPrice(p.price)}</span>
      </div>
      <button
        className="cart-rec__add"
        onClick={(e) => {
          quickAdd(e);
          onAdded?.(p, color);
        }}
      >
        {/* No live region here: the cart's status bar announces the add */}
        <span className="cart-rec__add-text">
          {label}
          <span className="visually-hidden">: {fullName(p)}</span>
        </span>
        <PlusIcon size={11} className="cart-rec__add-icon" aria-hidden="true" />
      </button>
    </li>
  );
}

/** "Recommended for you" row on the empty cart. */
function CartRecs({ recs, title, className = '', onAdded }) {
  return (
    <section className={`cart-recs ${className}`} aria-labelledby="cart-recs-title" data-reveal style={delay(180)}>
      <div className="cart-recs__head">
        <h2 id="cart-recs-title">{title}</h2>
        <Link to="/collection" className="cart-recs__more desktop-only">
          Continue shopping →
        </Link>
        <Link to="/collection" className="cart-recs__more mobile-only">
          Shop all →
        </Link>
      </div>
      <ul className="cart-recs__row">
        {recs.map((p) => (
          <CartRec key={p.slug} p={p} onAdded={onAdded} />
        ))}
      </ul>
    </section>
  );
}

export default function Cart() {
  const { lines, count, subtotal, shipping, total, setQty, remove, restore, add, unavailable } = useCart();
  const navigate = useNavigate();
  // Last removed line, for Undo. If that emptied the cart, it's kept for this visit (sessionStorage),
  // so the shopper can leave and come back to the empty cart and still undo it.
  const [removed, setRemoved] = useState(() => {
    try {
      // Only meaningful while the cart is still empty; otherwise it's stale
      if (lines.length) return null;
      const saved = JSON.parse(sessionStorage.getItem(LAST_REMOVED_KEY));
      // Don't offer to bring back a colour that's no longer sold
      const stillSold = saved && getProduct(saved.item.slug)?.colors.some((c) => c.name === saved.item.color);
      return stillSold ? saved : null;
    } catch {
      return null;
    }
  });
  useEffect(() => {
    try {
      if (removed && lines.length === 0) sessionStorage.setItem(LAST_REMOVED_KEY, JSON.stringify(removed));
      else sessionStorage.removeItem(LAST_REMOVED_KEY);
    } catch {}
  }, [removed, lines.length]);
  const { state } = useLocation();
  const [notice, setNotice] = useState(state?.notice || null); // e.g. "Added 2 bags from order …" after Buy again
  const [paused, setPaused] = useState(false); // the bar stays while the pointer or focus is on it

  useEffect(() => {
    if ((!removed && !notice) || paused) return undefined;
    // With the cart empty, Undo lives in the empty card and stays until the shopper moves on
    if (removed && lines.length === 0) return undefined;
    const t = setTimeout(() => {
      setRemoved(null);
      setNotice(null);
    }, 8000);
    return () => clearTimeout(t);
  }, [removed, notice, paused, lines.length]);

  const removeLine = (l, index) => {
    const el = document.querySelector(`.cart-line[data-line="${l.id}"]`);
    if (el?.dataset.leaving) return; // already collapsing: ignore a double click
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      setRemoved({
        item: { id: l.id, slug: l.product.slug, color: l.color, qty: l.qty },
        index,
        name: fullName(l.product),
        color: l.color,
      });
      setNotice(null);
      remove(l.id);
      // Keyboard users land on Undo (focus keeps the bar open)
      // Focus Undo: in the floating bar, or inside the empty-cart card when that was the last bag
      setTimeout(() => document.querySelector('.cart-undo button, .cart-empty__undo')?.focus(), 60);
    };
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!el || reduce) return finish();
    // Collapse the line (fade, then shrink its height and the 20px gap below) so the lines under it
    // slide up instead of jumping. Height is the documented exception to transform-only motion.
    el.dataset.leaving = '1';
    const h = el.getBoundingClientRect().height;
    const cs = getComputedStyle(el); // phone widths use smaller padding than the desktop 24px
    el.style.overflow = 'hidden';
    el.animate(
      [
        { opacity: 1, height: `${h}px`, paddingTop: cs.paddingTop, paddingBottom: cs.paddingBottom, marginBottom: '0px' },
        { opacity: 0, height: '0px', paddingTop: '0px', paddingBottom: '0px', marginBottom: '-20px' },
      ],
      // The site's --ease-out curve (global.css), written out because WAAPI can't read CSS variables
      { duration: 220, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'forwards' },
    ).finished.then(finish, finish);
    // Backstop: remove anyway if the animation never runs (a background tab doesn't draw frames)
    setTimeout(finish, 400);
  };
  // Empty-cart picks: the bestsellers, minus a bag just removed (Undo already brings that one back)
  const recs = [...EMPTY_RECS, ...products]
    .filter((p, i, all) => all.indexOf(p) === i && p.slug !== removed?.item.slug)
    .slice(0, 3);

  const undoRemove = () => {
    const id = removed.item.id;
    restore(removed.item, removed.index);
    setRemoved(null);
    setPaused(false);
    // Put focus back on the bag that came back
    setTimeout(() => document.querySelector(`[data-line="${id}"] h2 a`)?.focus(), 50);
  };


  return (
    <div className={`cart${lines.length === 0 ? ' cart--empty' : ''}`}>
      {/* Phone "← Back": the same component and size as on the order page */}
      <div className="phone-backrow mobile-only">
        <BackPill fallback="/collection" phone />
      </div>
      <div className="cart__backrow desktop-only">
        <BackPill fallback="/collection" />
      </div>
      {/* Empty: the card's own heading is the page heading, so it isn't said twice */}
      {lines.length > 0 && (
        <h1 className="cart__title" data-reveal>
          My cart
        </h1>
      )}
      {lines.length > 0 && (
        <p className="cart__count mobile-only">
          {count} {plural(count, { one: 'item', other: 'items' })}
        </p>
      )}

      {lines.length === 0 ? (
        <div className="cart__empty">
          <section className="cart-empty" data-reveal aria-labelledby="cart-empty-title">
            <span className="cart-empty__icon">
              <BagIcon />
            </span>
            <h1 id="cart-empty-title">Your cart is empty</h1>
            <p>
              {/* With the cart empty, Undo sits right here instead of a floating bar over the recommendations */}
              {removed ? (
                <>
                  {/* Short enough to fit one line on a phone; the bag and colour never split, and Undo
                      drops to its own line if space runs out */}
                  Removed <span className="nowrap">{removed.name} ({removed.color}).</span>{' '}
                  <button type="button" className="cart-empty__undo" onClick={undoRemove} aria-label={`Undo: put ${removed.name} in ${removed.color} back in your cart`}>
                    Undo
                  </button>
                </>
              ) : (
                'Nothing here yet. Explore the collection: six bags, each cut and stitched by hand in Florence.'
              )}
            </p>
            <div className="cart-empty__actions">
              <Link to="/collection" className="pill pill--orange">
                Browse the collection
              </Link>
              {/* "← Back" above already goes back; no second link for it */}
            </div>
          </section>
          <CartRecs
            recs={recs}
            title="Recommended for you"
            className="cart-recs--empty"
            onAdded={(p, color) => {
              // The empty view (and this button) goes away: say what was added, and put focus on the new bag.
              // The earlier removal is over now, so its Undo makes way for this message.
              setRemoved(null);
              setNotice(`Added ${fullName(p)} in ${color} to your cart.`);
              setTimeout(() => document.querySelector(`[data-line="${p.slug}__${color}"] h2 a`)?.focus(), 80);
            }}
          />
        </div>
      ) : (
        <div className="cart__layout">
          <ul className="cart__items">
            {lines.map((l, i) => (
              <li key={l.id} data-line={l.id} className={`cart-line${l.available ? '' : ' cart-line--unavailable'}`} data-reveal style={delay(i * 90)}>
                <div className="cart-line__main">
                  <Link
                    to={`/product/${l.slug}`}
                    className="cart-line__img bg-cover"
                    style={{ backgroundImage: `url(${colorImage(l.product, l.color)})` }}
                    aria-label={`${fullName(l.product)} in ${l.color}`}
                  />
                  <div className="cart-line__info">
                    <h2>
                      <Link to={`/product/${l.slug}`}>
                        {fullName(l.product)}
                      </Link>
                    </h2>
                    <span className="cart-line__meta">
                      <span className="cart-line__color">Color: {l.color}</span>
                      <span className="cart-line__sep" aria-hidden="true">
                        {' · '}
                      </span>
                      {l.available ? (
                        <span className="cart-line__stock">In stock</span>
                      ) : (
                        <span className="cart-line__stock cart-line__stock--gone">No longer available</span>
                      )}
                    </span>
                  </div>
                </div>
                <div className="cart-line__actions">
                  <span className="cart-line__total">
                    <RollingPrice value={l.product.price * l.qty} />
                  </span>
                  <QuantityControl
                    value={l.qty}
                    onChange={(q) => setQty(l.id, q)}
                    className="cart-line__qty"
                    label={`Quantity for ${fullName(l.product)}`}
                  />
                  <button className="cart-line__remove" onClick={() => removeLine(l, i)} aria-label={`Remove ${fullName(l.product)} in ${l.color}`}>
                    <TrashIcon />
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <ul className="cart__perks" data-reveal style={delay(120)}>
            {PERKS.map(({ icon: Icon, title, text }) => (
              <li key={title}>
                <Icon />
                <span>
                  <strong>{title}</strong>
                  {text}
                </span>
              </li>
            ))}
          </ul>

          <aside className="cart__side" data-reveal style={delay(150)}>
            <div className="summary">
              <h2>Order summary</h2>
              <dl>
                <div>
                  <dt>Subtotal</dt>
                  <dd>
                    <RollingPrice value={subtotal} />
                  </dd>
                </div>
                <div>
                  <dt>Shipping</dt>
                  <dd className="summary__ship">{shippingLabel(shipping)}</dd>
                </div>
                <div>
                  <dt>Arrives</dt>
                  <dd>{arrivalRange()}</dd>
                </div>
                <div>
                  <dt>Duties and taxes</dt>
                  <dd>{POLICY.dutiesShort}</dd>
                </div>
                <div className="summary__total">
                  <dt>Total</dt>
                  <dd>
                    <RollingPrice value={total} />
                  </dd>
                </div>
              </dl>
              {unavailable > 0 && (
                <p className="summary__blocked" role="alert">
                  Remove {plural(unavailable, { one: 'the bag', other: `the ${unavailable} bags` })} marked “No longer available” to check out.
                </p>
              )}
              <button
                className="btn btn--md btn--orange btn--block summary__cta"
                onClick={() => navigate('/checkout')}
                disabled={unavailable > 0}
              >
                Proceed to checkout
              </button>
              <ul className="summary__trust mobile-only">
                {ASSURANCES.map(({ icon: Icon, short }) => (
                  <li key={short}>
                    <Icon />
                    {short}
                  </li>
                ))}
              </ul>
            </div>

            <ul className="assurances desktop-only">
              {ASSURANCES.map(({ icon: Icon, label }) => (
                <li key={label}>
                  <span>
                    <Icon />
                  </span>
                  {label}
                </li>
              ))}
            </ul>
          </aside>

          {/* A full cart stays focused on checking out; suggestions appear only when it's empty */}
        </div>
      )}
      <div
        className={`cart-undo${removed && lines.length === 0 ? ' cart-undo--quiet' : ''}`}
        role="status"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
      >
        {removed && lines.length > 0 ? (
          <>
            <span>
              Removed {removed.name} ({removed.color}).
            </span>
            <button type="button" onClick={undoRemove} aria-label={`Undo: put ${removed.name} in ${removed.color} back in your cart`}>
              Undo
            </button>
          </>
        ) : removed ? (
          // Cart now empty: Undo is in the card, so the bar stays invisible but still tells screen readers
          <span className="visually-hidden">
            Your cart is empty.
          </span>
        ) : (
          notice && <span>{notice}</span>
        )}
      </div>
    </div>
  );
}
