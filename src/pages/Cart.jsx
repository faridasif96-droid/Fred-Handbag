import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import QuantityControl from '../components/QuantityControl.jsx';
import BackPill from '../components/BackPill.jsx';
import { BackArrow, BadgeCheckIcon, LockIcon, PlusIcon, ReturnIcon, TrashIcon, TruckIcon } from '../components/Icons.jsx';
import { MobileSignoff } from '../components/Footer.jsx';
import { useCart } from '../context/CartContext.jsx';
import { colorImage, formatPrice, fullName, products, shippingLabel } from '../data/products.js';
import { delay } from '../hooks/useReveal.js';
import { goBack } from '../utils/navigation.js';
import './Cart.css';

const ASSURANCES = [
  { icon: BadgeCheckIcon, label: 'Handmade from full-grain leather', short: 'Handmade' },
  { icon: LockIcon, label: 'Secure encrypted payment', short: 'Secure payment' },
  { icon: ReturnIcon, label: 'Free returns within 30 days', short: '30-day returns' },
];

const GiftIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="8" width="18" height="13" rx="1" />
    <path d="M12 8v13M3 12h18M12 8c-2-3-6-3-6 0h6c0-3 4-3 6 0" />
  </svg>
);

const PERKS = [
  { icon: TruckIcon, title: 'Arrives in 2–4 business days', text: 'Express delivery from our Florence studio' },
  { icon: GiftIcon, title: 'Complimentary gift wrapping', text: 'Signature box and dust bag included' },
];

/** The next three bags in the collection after the first one in the cart, skipping anything already in it. */
function recommendationsFor(lines) {
  const inCart = new Set(lines.map((l) => l.slug));
  const start = products.findIndex((p) => p.slug === lines[0]?.slug);
  const picks = [];
  for (let n = 1; n < products.length && picks.length < 3; n++) {
    const p = products[(start + n) % products.length];
    if (!inCart.has(p.slug)) picks.push(p);
  }
  return picks;
}

// Shown when the cart is empty: the bestsellers
const EMPTY_RECS = ['artisan-carryall', 'soho-tote', 'riviera-clutch'].map((slug) => products.find((p) => p.slug === slug)).filter(Boolean);

const BagIcon = () => (
  <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8z" />
    <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
  </svg>
);

/** "You may also like" row: used under a full cart and on the empty cart. */
function CartRecs({ recs, title, add, className = '' }) {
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
          <li key={p.slug} className="cart-rec">
            <Link to={`/product/${p.slug}`} className="cart-rec__img bg-cover" style={{ backgroundImage: `url(${p.cardImage || p.image})` }} aria-label={p.name} />
            <div className="cart-rec__meta">
              <Link to={`/product/${p.slug}`}>{p.shortName || p.name}</Link>
              <span>{formatPrice(p.price)}</span>
            </div>
            <button className="cart-rec__add" onClick={() => add(p.slug, p.colors[0].name)}>
              <span className="cart-rec__add-text">Add to cart +</span>
              <PlusIcon size={11} className="cart-rec__add-icon" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function Cart() {
  const { lines, count, subtotal, shipping, total, setQty, remove, add, unavailable } = useCart();
  const navigate = useNavigate();
  const [promo, setPromo] = useState('');
  const [promoMsg, setPromoMsg] = useState('');
  const [removed, setRemoved] = useState(null); // last removed line, for Undo

  useEffect(() => {
    if (!removed) return undefined;
    const t = setTimeout(() => setRemoved(null), 8000);
    return () => clearTimeout(t);
  }, [removed]);

  const removeLine = (l) => {
    setRemoved({ slug: l.product.slug, color: l.color, qty: l.qty, name: fullName(l.product) });
    remove(l.id);
  };
  const undoRemove = () => {
    add(removed.slug, removed.color, removed.qty);
    setRemoved(null);
  };

  const applyPromo = (e) => {
    e.preventDefault();
    setPromoMsg(promo.trim() ? `"${promo.trim()}" isn't a valid code.` : 'Enter a promo code.');
  };

  const recs = lines.length ? recommendationsFor(lines) : [];

  return (
    <div className={`cart${lines.length === 0 ? ' cart--empty' : ''}`}>
      <button className="cart__back mobile-only" onClick={() => goBack(navigate, '/collection')} aria-label="Go back">
        <BackArrow />
      </button>
      <div className="cart__backrow desktop-only">
        <BackPill fallback="/collection" />
      </div>
      <h1 className="cart__title" data-reveal>
        My Cart
      </h1>
      {lines.length > 0 && (
        <p className="cart__count mobile-only">
          {count} {count === 1 ? 'item' : 'items'}
        </p>
      )}

      {lines.length === 0 ? (
        <div className="cart__empty">
          <section className="cart-empty" data-reveal aria-labelledby="cart-empty-title">
            <span className="cart-empty__icon">
              <BagIcon />
            </span>
            <h2 id="cart-empty-title">Your cart is empty</h2>
            <p>Looks like you haven’t added a bag yet. Explore the collection to find your next everyday piece.</p>
            <div className="cart-empty__actions">
              <Link to="/collection" className="pill pill--orange">
                Browse the collection
              </Link>
              <Link to="/" className="cart-empty__home">
                Back to home
              </Link>
            </div>
          </section>
          <CartRecs recs={EMPTY_RECS} title="Recommended for you" add={add} className="cart-recs--empty" />
        </div>
      ) : (
        <div className="cart__layout">
          <ul className="cart__items">
            {lines.map((l, i) => (
              <li key={l.id} className={`cart-line${l.available ? '' : ' cart-line--unavailable'}`} data-reveal style={delay(i * 90)}>
                <div className="cart-line__main">
                  <Link
                    to={`/product/${l.slug}`}
                    className="cart-line__img bg-cover"
                    style={{ backgroundImage: `url(${colorImage(l.product, l.color)})` }}
                    aria-label={l.product.name}
                  />
                  <div className="cart-line__info">
                    <h2>
                      <Link to={`/product/${l.slug}`}>
                        <span className="desktop-only">{fullName(l.product)}</span>
                        <span className="mobile-only">{l.product.shortName || l.product.name}</span>
                      </Link>
                    </h2>
                    <span className="cart-line__meta">
                      <span className="cart-line__color">Color: {l.color}</span>
                      <span className="cart-line__sep" aria-hidden="true">
                        {' · '}
                      </span>
                      {l.available ? (
                        <span className="cart-line__stock">In Stock</span>
                      ) : (
                        <span className="cart-line__stock cart-line__stock--gone">No longer available</span>
                      )}
                    </span>
                  </div>
                </div>
                <div className="cart-line__actions">
                  <span className="cart-line__total">{formatPrice(l.product.price * l.qty)}</span>
                  <QuantityControl
                    value={l.qty}
                    onChange={(q) => setQty(l.id, q)}
                    className="cart-line__qty"
                    label={`Quantity for ${l.product.name}`}
                  />
                  <button className="cart-line__remove" onClick={() => removeLine(l)}>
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
              <h2>Order Summary</h2>
              <dl>
                <div>
                  <dt>Subtotal</dt>
                  <dd>{formatPrice(subtotal)}</dd>
                </div>
                <div>
                  <dt>Shipping</dt>
                  <dd className="summary__ship">{shippingLabel(shipping)}</dd>
                </div>
                <div className="summary__total">
                  <dt>Total</dt>
                  <dd>{formatPrice(total)}</dd>
                </div>
              </dl>
              <form className="summary__promo" onSubmit={applyPromo}>
                <div className="summary__promo-field">
                  <label htmlFor="promo" className="visually-hidden">
                    Promo code
                  </label>
                  <input
                    id="promo"
                    placeholder="Promo Code"
                    value={promo}
                    onChange={(e) => {
                      setPromo(e.target.value);
                      setPromoMsg('');
                    }}
                  />
                  <button type="submit">Apply</button>
                </div>
                {promoMsg && (
                  <span className="summary__promo-msg" role="status">
                    {promoMsg}
                  </span>
                )}
              </form>
              {unavailable > 0 && (
                <p className="summary__blocked" role="alert">
                  Remove {unavailable === 1 ? 'the bag' : `the ${unavailable} bags`} marked “No longer available” to check out.
                </p>
              )}
              <button
                className="btn btn--md btn--orange btn--block summary__cta"
                onClick={() => navigate('/checkout')}
                disabled={unavailable > 0}
              >
                Proceed to Checkout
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
              <li className="assurances__more">
                <Link to="/features">Read our promise</Link>
              </li>
            </ul>
          </aside>

          {recs.length > 0 && <CartRecs recs={recs} title="You may also like" add={add} />}
        </div>
      )}
      <MobileSignoff />
      <div className="cart-undo" role="status">
        {removed && (
          <>
            <span>
              Removed {removed.name} ({removed.color}).
            </span>
            <button type="button" onClick={undoRemove}>
              Undo
            </button>
          </>
        )}
      </div>
    </div>
  );
}
