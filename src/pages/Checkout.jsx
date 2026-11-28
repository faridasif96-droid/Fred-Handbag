import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import BackPill from '../components/BackPill.jsx';
import { BackArrow } from '../components/Icons.jsx';
import { useCart } from '../context/CartContext.jsx';
import { colorImage, colorThumb, formatPrice, fullName } from '../data/products.js';
import { goBack } from '../utils/navigation.js';
import { saveOrder } from './Confirmation.jsx';
import './Checkout.css';

// Front-end demo only: the card fields are optional and nothing is sent anywhere.
// Paying always completes the order. Connect a payment provider (for example
// Stripe Checkout) before taking real orders.

const digits = (s) => s.replace(/\D/g, '');
const formatCard = (s) =>
  digits(s)
    .slice(0, 19)
    .replace(/(.{4})/g, '$1 ')
    .trim();
const formatExpiry = (s) => {
  const d = digits(s).slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)} / ${d.slice(2)}` : d;
};

const COUNTRIES = ['United States', 'Canada', 'United Kingdom', 'Ireland', 'Italy', 'France', 'Germany', 'Australia'];

const EMPTY_ADDRESS = {
  fullName: '',
  address: '',
  address2: '',
  city: '',
  postcode: '',
  country: 'United States',
};

/** The shipping address block. `section` feeds the browser's autofill hints. */
function AddressFields({ id, section, value, onChange, withName }) {
  const set = (key) => (e) => onChange({ ...value, [key]: e.target.value });
  return (
    <>
      {withName && (
        <div className="field">
          <label htmlFor={`${id}-name`}>Full name</label>
          <input id={`${id}-name`} autoComplete={`${section} name`} value={value.fullName} onChange={set('fullName')} />
        </div>
      )}
      <div className="pay-card__row">
        <div className="field">
          <label htmlFor={`${id}-address`}>Street address</label>
          <input
            id={`${id}-address`}
            autoComplete={`${section} address-line1`}
            value={value.address}
            onChange={set('address')}
          />
        </div>
        <div className="field">
          <label htmlFor={`${id}-address2`}>
            Apt / suite <span className="field__optional">(optional)</span>
          </label>
          <input
            id={`${id}-address2`}
            autoComplete={`${section} address-line2`}
            value={value.address2}
            onChange={set('address2')}
          />
        </div>
      </div>
      <div className="pay-card__row">
        <div className="field">
          <label htmlFor={`${id}-city`}>City</label>
          <input
            id={`${id}-city`}
            autoComplete={`${section} address-level2`}
            value={value.city}
            onChange={set('city')}
          />
        </div>
        <div className="field">
          <label htmlFor={`${id}-postcode`}>ZIP / Postcode</label>
          <input
            id={`${id}-postcode`}
            autoComplete={`${section} postal-code`}
            value={value.postcode}
            onChange={set('postcode')}
          />
        </div>
      </div>
      <div className="field">
        <label htmlFor={`${id}-country`}>Country</label>
        <select
          id={`${id}-country`}
          autoComplete={`${section} country-name`}
          value={value.country}
          onChange={set('country')}
        >
          {COUNTRIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </div>
    </>
  );
}

const LockIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="5" y="11" width="14" height="10" rx="2" />
    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
  </svg>
);

export default function Checkout() {
  const navigate = useNavigate();
  const { lines, subtotal, shipping, total, clear, unavailable } = useCart();
  const [form, setForm] = useState({ name: '', card: '', expiry: '', cvv: '' });
  const [ship, setShip] = useState(EMPTY_ADDRESS);

  const set = (key, fmt) => (e) => {
    setForm((f) => ({
      ...f,
      [key]: fmt ? fmt(e.target.value) : e.target.value,
    }));
  };

  const submit = (e) => {
    e.preventDefault();
    if (!lines.length || unavailable) return;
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
      shipTo: ship,
    };
    saveOrder(order);
    clear();
    navigate('/confirmation', { state: { order } });
  };

  const hero = lines[0];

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
        <span className="checkout__eyebrow">Secure checkout</span>
        <h1>Payment details</h1>
      </header>

      <div className="checkout__body">
        <div
          className="checkout__photo bg-cover"
          style={{
            backgroundImage: `url(${colorImage(hero.product, hero.color)})`,
          }}
          role="img"
          aria-label={`${hero.product.name} in ${hero.color}`}
          data-reveal="fade"
        />

        <form className="pay-card" onSubmit={submit} noValidate data-reveal style={{ '--reveal-delay': '120ms' }}>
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

          <div className="pay-card__cols">
            <div className="pay-card__section" role="group" aria-labelledby="shipping-title">
              <h2 id="shipping-title">Shipping address</h2>
              <AddressFields id="ship" section="shipping" value={ship} onChange={setShip} withName />
            </div>

            <div className="pay-card__col-pay">
              <div className="pay-card__section" role="group" aria-labelledby="payment-title">
                <h2 id="payment-title">Payment</h2>
                <div className="field">
                  <label htmlFor="name">Name on card</label>
                  <input id="name" autoComplete="cc-name" value={form.name} onChange={set('name')} />
                </div>
                <div className="field">
                  <label htmlFor="card">Card number</label>
                  <input
                    id="card"
                    inputMode="numeric"
                    autoComplete="cc-number"
                    placeholder="1234 1234 1234 1234"
                    value={form.card}
                    onChange={set('card', formatCard)}
                  />
                </div>
                <div className="pay-card__row">
                  <div className="field">
                    <label htmlFor="expiry">Expiry date</label>
                    <input
                      id="expiry"
                      inputMode="numeric"
                      autoComplete="cc-exp"
                      placeholder="MM / YY"
                      value={form.expiry}
                      onChange={set('expiry', formatExpiry)}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="cvv">CVV</label>
                    <input
                      id="cvv"
                      inputMode="numeric"
                      autoComplete="cc-csc"
                      placeholder="3 or 4 digits"
                      maxLength={4}
                      value={form.cvv}
                      onChange={set('cvv', (v) => digits(v).slice(0, 4))}
                    />
                  </div>
                </div>
              </div>

              <dl className="pay-card__totals">
                <div>
                  <dt>Subtotal</dt>
                  <dd>{formatPrice(subtotal)}</dd>
                </div>
                <div>
                  <dt>Shipping</dt>
                  <dd>{formatPrice(shipping)}</dd>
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
              <button type="submit" className="pay-card__btn" disabled={unavailable > 0}>
                <LockIcon />
                Pay {formatPrice(total)}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
