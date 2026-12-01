import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import BackPill from '../components/BackPill.jsx';
import { BackArrow } from '../components/Icons.jsx';
import { useCart } from '../context/CartContext.jsx';
import { colorImage, colorThumb, formatPrice, fullName, POLICY, shippingLabel } from '../data/products.js';
import { goBack } from '../utils/navigation.js';
import { loadProfile, saveOrder } from '../utils/orders.js';
import './Checkout.css';

// Review and pay: the member's saved address and card are used, so there is nothing to type.
// Front-end demo only: nothing is charged or sent anywhere. Connect a payment provider
// (for example Stripe Checkout) before taking real orders.

const LockIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="5" y="11" width="14" height="10" rx="2" />
    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
  </svg>
);

const PinIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" />
    <circle cx="12" cy="9.5" r="2.5" />
  </svg>
);

const CardIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="2.5" y="5" width="19" height="14" rx="2" />
    <path d="M2.5 10h19M6.5 15h4" />
  </svg>
);

const MailIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m3.5 6.5 8.5 6.5 8.5-6.5" />
  </svg>
);

export default function Checkout() {
  const navigate = useNavigate();
  const { lines, subtotal, shipping, total, clear, unavailable } = useCart();
  const [profile] = useState(loadProfile);
  const [submitting, setSubmitting] = useState(false);
  const paying = useRef(false); // set at once on Pay, so a fast second click can't place a second order

  const name = [profile.firstName, profile.lastName].filter(Boolean).join(' ');
  const addr = profile.address;
  const card = profile.card;
  const shipTo = { fullName: name, ...addr, phone: profile.phone };

  const pay = () => {
    if (!lines.length || unavailable || paying.current) return;
    paying.current = true;
    setSubmitting(true);
    const order = {
      number: `FD-${new Date().getFullYear()}-${String(Math.floor(1000 + Math.random() * 9000))}`,
      lines: lines.map((l) => ({
        id: l.id,
        name: fullName(l.product),
        color: l.color,
        qty: l.qty,
        price: l.product.price * l.qty,
        image: colorImage(l.product, l.color),
        thumb: colorThumb(l.product, l.color).src,
      })),
      subtotal,
      shipping,
      total,
      shipTo,
      email: profile.email,
    };
    // Stand-in for the payment provider's round trip
    setTimeout(() => {
      const saved = saveOrder(order);
      clear();
      navigate('/confirmation', { state: { order: saved } });
    }, 900);
  };

  if (!lines.length) {
    return (
      <div className="checkout checkout--empty">
        {/* Same card as the empty cart page */}
        <section className="cart-empty" aria-labelledby="checkout-empty-title">
          <span className="cart-empty__icon">
            <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8z" />
              <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
            </svg>
          </span>
          <h1 id="checkout-empty-title">Your cart is empty</h1>
          <p>Add a bag to your cart to check out. Every order ships from our Florence studio.</p>
          <div className="cart-empty__actions">
            <Link to="/collection" className="pill pill--orange">
              Browse the collection
            </Link>
            <Link to="/" className="cart-empty__home">
              Back to home
            </Link>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="checkout">
      <button className="checkout__back mobile-only" onClick={() => goBack(navigate, '/cart')} aria-label="Go back">
        <BackArrow />
      </button>
      <div className="checkout__backrow desktop-only">
        <BackPill fallback="/cart" />
      </div>
      <header className="checkout__head" data-reveal>
        <h1>Checkout</h1>
        <p className="checkout__sub">Review your order. We’ll use the details saved on your account.</p>
      </header>

      <div className="checkout__body" aria-busy={submitting} data-reveal>
        <div className="pay-card pay-card--details">
          <section className="saved" aria-labelledby="ship-title">
            <span className="saved__icon">
              <PinIcon />
            </span>
            <div className="saved__body">
              <h2 id="ship-title">Shipping to</h2>
              <address>
                {name}
                <br />
                {addr.address}
                {addr.address2 ? `, ${addr.address2}` : ''}
                <br />
                {addr.city}, {addr.region} {addr.postcode}
                <br />
                {addr.country}
              </address>
              <p className="saved__note">Express courier, usually 2–4 business days. Gift-wrapped in our signature box and dust bag.</p>
            </div>
          </section>

          <section className="saved" aria-labelledby="pay-title">
            <span className="saved__icon">
              <CardIcon />
            </span>
            <div className="saved__body">
              <h2 id="pay-title">Paying with</h2>
              <p>
                {card.brand} ending in {card.last4}
                <span className="saved__muted">Expires {card.expiry}</span>
              </p>
            </div>
          </section>

          <section className="saved" aria-labelledby="receipt-title">
            <span className="saved__icon">
              <MailIcon />
            </span>
            <div className="saved__body">
              <h2 id="receipt-title">Receipt to</h2>
              <p>{profile.email}</p>
            </div>
          </section>
        </div>

        <aside className="pay-card pay-card--summary" aria-labelledby="summary-title">
          <h2 id="summary-title" className="pay-card__summary-title">
            Your order
          </h2>
          <ul className="pay-card__items">
            {lines.map((l) => {
              const thumb = colorThumb(l.product, l.color);
              return (
                <li key={l.id} className={`pay-item${l.available ? '' : ' pay-item--unavailable'}`}>
                  <span className={`pay-item__thumb${thumb.photo ? ' pay-item__thumb--photo' : ''}`}>
                    <img src={thumb.src} alt="" />
                  </span>
                  <span className="pay-item__info">
                    <strong>{fullName(l.product)}</strong>
                    <span>
                      Color: {l.color} · Qty {l.qty}
                    </span>
                    {!l.available && <span className="pay-item__warn">This color is no longer available</span>}
                  </span>
                  <span className="pay-item__price">{formatPrice(l.product.price * l.qty)}</span>
                </li>
              );
            })}
          </ul>

          <dl className="pay-card__totals">
            <div>
              <dt>Subtotal</dt>
              <dd>{formatPrice(subtotal)}</dd>
            </div>
            <div>
              <dt>Shipping</dt>
              <dd>{shippingLabel(shipping)}</dd>
            </div>
            <div className="pay-card__total">
              <dt>Total</dt>
              <dd>{formatPrice(total)}</dd>
            </div>
          </dl>

          {unavailable > 0 && (
            <p className="pay-card__blocked" role="alert">
              {unavailable === 1 ? 'One bag in your order is' : `${unavailable} bags in your order are`} no longer available.{' '}
              <Link to="/cart">Update your cart</Link> to continue.
            </p>
          )}
          <button type="button" className="pay-card__btn" onClick={pay} disabled={unavailable > 0 || submitting}>
            <LockIcon />
            {submitting ? 'Processing…' : `Pay ${formatPrice(total)}`}
          </button>
          <p className="pay-card__assure">
            Secure encrypted payment · {POLICY.returns} · <Link to="/promise">Our promise</Link>
          </p>
        </aside>
      </div>
    </div>
  );
}
