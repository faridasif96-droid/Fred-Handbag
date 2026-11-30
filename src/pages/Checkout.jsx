import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import BackPill from '../components/BackPill.jsx';
import { BackArrow } from '../components/Icons.jsx';
import { useCart } from '../context/CartContext.jsx';
import { colorImage, colorThumb, formatPrice, fullName, POLICY, shippingLabel } from '../data/products.js';
import { goBack } from '../utils/navigation.js';
import { loadProfile, saveOrder } from '../utils/orders.js';
import './Checkout.css';

// Front-end demo only: the form is checked in the browser and nothing is sent anywhere.
// Connect a payment provider (for example Stripe Checkout) before taking real orders.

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

// Complimentary shipping is worldwide, so every country is offered (names from the browser, in English).
const COUNTRY_CODES =
  'AD AE AF AG AL AM AO AR AT AU AZ BA BB BD BE BF BG BH BI BJ BN BO BR BS BT BW BY BZ CA CD CG CH CI CL CM CN CO CR CU CV CY CZ DE DJ DK DM DO DZ EC EE EG ER ES ET FI FJ FM FR GA GB GD GE GH GM GN GQ GR GT GW GY HK HN HR HT HU ID IE IL IN IQ IR IS IT JM JO JP KE KG KH KI KM KN KR KW KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MG MH MK ML MM MN MO MR MT MU MV MW MX MY MZ NA NE NG NI NL NO NP NR NZ OM PA PE PG PH PK PL PS PT PW PY QA RO RS RW SA SB SC SD SE SG SI SK SL SM SN SO SR SS ST SV SY SZ TD TG TH TJ TL TM TN TO TR TT TV TW TZ UA UG US UY UZ VA VC VE VN VU WS YE ZA ZM ZW'.split(' ');
const COUNTRIES = (() => {
  try {
    const names = new Intl.DisplayNames(['en'], { type: 'region' });
    return COUNTRY_CODES.map((c) => names.of(c)).sort((a, b) => a.localeCompare(b));
  } catch {
    return ['Australia', 'Canada', 'France', 'Germany', 'Ireland', 'Italy', 'United Kingdom', 'United States'];
  }
})();

/** Countries whose addresses need a state or province, and what to call it. */
const REGION_LABEL = { 'United States': 'State', Canada: 'Province', Australia: 'State / territory' };

const EMPTY_ADDRESS = {
  fullName: '',
  address: '',
  address2: '',
  city: '',
  postcode: '',
  country: 'United States',
  region: '',
  phone: '',
};

/** Luhn checksum: catches most mistyped card numbers before they reach a payment provider. */
const luhn = (num) => {
  let sum = 0;
  for (let i = 0; i < num.length; i++) {
    let d = Number(num[num.length - 1 - i]);
    if (i % 2) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
  }
  return sum % 10 === 0;
};

/** Every problem with the form, keyed by field id, in the order the fields appear. */
function validate(email, ship, form) {
  const e = {};
  if (!email.trim()) e.email = 'Enter your email so we can send your receipt and tracking.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) e.email = 'Enter an email like name@example.com.';
  if (!ship.fullName.trim()) e['ship-name'] = 'Enter the name of the person receiving the bag.';
  if (!ship.address.trim()) e['ship-address'] = 'Enter a street address.';
  if (!ship.city.trim()) e['ship-city'] = 'Enter a city.';
  if (!ship.postcode.trim()) e['ship-postcode'] = 'Enter a ZIP or postcode.';
  if (REGION_LABEL[ship.country] && !ship.region.trim()) e['ship-region'] = `Enter a ${REGION_LABEL[ship.country].toLowerCase()}.`;
  if (digits(ship.phone).length < 7) e['ship-phone'] = 'Enter a phone number so the courier can reach you.';
  if (!form.name.trim()) e.name = 'Enter the name as it appears on the card.';
  const card = digits(form.card);
  if (!card) e.card = 'Enter your card number.';
  else if (card.length < 13 || !luhn(card)) e.card = 'This card number isn’t valid. Check the digits and try again.';
  const exp = digits(form.expiry);
  if (!exp) e.expiry = 'Enter the expiry date as MM / YY.';
  else {
    const mm = Number(exp.slice(0, 2));
    const yy = Number(exp.slice(2, 4));
    const now = new Date();
    const cy = now.getFullYear() % 100;
    if (exp.length < 4 || mm < 1 || mm > 12) e.expiry = 'Enter the expiry date as MM / YY.';
    else if (yy < cy || (yy === cy && mm < now.getMonth() + 1)) e.expiry = 'This card has expired. Use a different card.';
  }
  if (!form.cvv) e.cvv = 'Enter the security code: 3 digits on the back, or 4 on the front for Amex.';
  else if (form.cvv.length < 3) e.cvv = 'The security code is 3 or 4 digits.';
  return e;
}

const FIELD_LABELS = {
  email: 'Email',
  'ship-name': 'Full name',
  'ship-address': 'Street address',
  'ship-city': 'City',
  'ship-postcode': 'ZIP / Postcode',
  'ship-region': 'State / province',
  'ship-phone': 'Phone',
  name: 'Name on card',
  card: 'Card number',
  expiry: 'Expiry date',
  cvv: 'Security code',
};

/** aria wiring for an input that may carry an error message. */
const errProps = (errors, id) => (errors[id] ? { 'aria-invalid': true, 'aria-describedby': `${id}-error` } : {});

function FieldError({ errors, id }) {
  if (!errors[id]) return null;
  return (
    <p className="field__error" id={`${id}-error`}>
      {errors[id]}
    </p>
  );
}

/** The shipping address block. `section` feeds the browser's autofill hints. */
function AddressFields({ id, section, value, onChange, withName, errors }) {
  const set = (key) => (e) => onChange({ ...value, [key]: e.target.value });
  return (
    <>
      {withName && (
        <div className="field">
          <label htmlFor={`${id}-name`}>Full name</label>
          <input
            id={`${id}-name`}
            autoComplete={`${section} name`}
            value={value.fullName}
            onChange={set('fullName')}
            {...errProps(errors, `${id}-name`)}
          />
          <FieldError errors={errors} id={`${id}-name`} />
        </div>
      )}
      <div className="pay-card__row pay-card__row--address">
        <div className="field">
          <label htmlFor={`${id}-address`}>Street address</label>
          <input
            id={`${id}-address`}
            autoComplete={`${section} address-line1`}
            value={value.address}
            onChange={set('address')}
            {...errProps(errors, `${id}-address`)}
          />
          <FieldError errors={errors} id={`${id}-address`} />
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
            {...errProps(errors, `${id}-city`)}
          />
          <FieldError errors={errors} id={`${id}-city`} />
        </div>
        <div className="field">
          <label htmlFor={`${id}-postcode`}>ZIP / Postcode</label>
          <input
            id={`${id}-postcode`}
            autoComplete={`${section} postal-code`}
            value={value.postcode}
            onChange={set('postcode')}
            {...errProps(errors, `${id}-postcode`)}
          />
          <FieldError errors={errors} id={`${id}-postcode`} />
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
      {REGION_LABEL[value.country] && (
        <div className="field">
          <label htmlFor={`${id}-region`}>{REGION_LABEL[value.country]}</label>
          <input
            id={`${id}-region`}
            autoComplete={`${section} address-level1`}
            value={value.region}
            onChange={set('region')}
            {...errProps(errors, `${id}-region`)}
          />
          <FieldError errors={errors} id={`${id}-region`} />
        </div>
      )}
      <div className="field">
        <label htmlFor={`${id}-phone`}>Phone</label>
        <input
          id={`${id}-phone`}
          type="tel"
          autoComplete={`${section} tel`}
          value={value.phone}
          onChange={set('phone')}
          {...errProps(errors, `${id}-phone`)}
        />
        <FieldError errors={errors} id={`${id}-phone`} />
        <p className="field__hint">Only for the courier, if they need to reach you.</p>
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
  // Signed-in member: start from the details already on the account
  const [profile] = useState(loadProfile);
  const [ship, setShip] = useState(() => ({
    ...EMPTY_ADDRESS,
    fullName: [profile.firstName, profile.lastName].filter(Boolean).join(' '),
    phone: profile.phone || '',
  }));
  const [email, setEmail] = useState(profile.email || '');
  const [submitting, setSubmitting] = useState(false);
  const paying = useRef(false); // set at once on Pay, so a fast second click can't place a second order
  const [tried, setTried] = useState(false); // errors show only after the first Pay attempt
  const errors = tried ? validate(email, ship, form) : {};
  const errorIds = Object.keys(errors);

  const set = (key, fmt) => (e) => {
    setForm((f) => ({
      ...f,
      [key]: fmt ? fmt(e.target.value) : e.target.value,
    }));
  };

  const submit = (e) => {
    e.preventDefault();
    if (!lines.length || unavailable || paying.current) return; // no double orders
    const problems = Object.keys(validate(email, ship, form));
    if (problems.length) {
      setTried(true);
      document.getElementById(problems[0])?.focus();
      return;
    }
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
      email: email.trim(),
    };
    paying.current = true;
    setSubmitting(true);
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
      </header>

      <form className="checkout__body" onSubmit={submit} noValidate aria-busy={submitting} data-reveal>
        <div className="pay-card pay-card--form">
          {errorIds.length > 0 && (
            <div className="pay-card__errors" role="alert">
              <p>{errorIds.length === 1 ? 'One detail needs' : `${errorIds.length} details need`} your attention before you pay:</p>
              <ul>
                {errorIds.map((id) => (
                  <li key={id}>
                    <a
                      href={`#${id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        document.getElementById(id)?.focus();
                      }}
                    >
                      {FIELD_LABELS[id]}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="pay-card__section" role="group" aria-labelledby="contact-title">
            <h2 id="contact-title">Contact</h2>
            <div className="field">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                {...errProps(errors, 'email')}
              />
              {errors.email ? <FieldError errors={errors} id="email" /> : <p className="field__hint">For your receipt and tracking updates.</p>}
            </div>
          </div>

          <div className="pay-card__section" role="group" aria-labelledby="shipping-title">
            <h2 id="shipping-title">Shipping address</h2>
            <AddressFields id="ship" section="shipping" value={ship} onChange={setShip} withName errors={errors} />
          </div>

          <div className="pay-card__section" role="group" aria-labelledby="payment-title">
            <h2 id="payment-title">Payment</h2>
            <div className="field">
              <label htmlFor="name">Name on card</label>
              <input id="name" autoComplete="cc-name" value={form.name} onChange={set('name')} {...errProps(errors, 'name')} />
              <FieldError errors={errors} id="name" />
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
                {...errProps(errors, 'card')}
              />
              <FieldError errors={errors} id="card" />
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
                  {...errProps(errors, 'expiry')}
                />
                <FieldError errors={errors} id="expiry" />
              </div>
              <div className="field">
                <label htmlFor="cvv">Security code</label>
                <input
                  id="cvv"
                  inputMode="numeric"
                  autoComplete="cc-csc"
                  placeholder="CVV"
                  maxLength={4}
                  value={form.cvv}
                  onChange={set('cvv', (v) => digits(v).slice(0, 4))}
                  {...errProps(errors, 'cvv')}
                />
                <FieldError errors={errors} id="cvv" />
              </div>
            </div>
            <p className="field__hint">We accept Visa, Mastercard and American Express.</p>
          </div>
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

          <p className="pay-card__delivery">
            Express courier, usually 2–4 business days. Gift-wrapped in our signature box and dust bag.
          </p>

          {unavailable > 0 && (
            <p className="pay-card__blocked" role="alert">
              {unavailable === 1 ? 'One bag in your order is' : `${unavailable} bags in your order are`} no longer available.{' '}
              <Link to="/cart">Update your cart</Link> to continue.
            </p>
          )}
          <button type="submit" className="pay-card__btn" disabled={unavailable > 0 || submitting}>
            <LockIcon />
            {submitting ? 'Processing…' : `Pay ${formatPrice(total)}`}
          </button>
          <p className="pay-card__assure">
            Secure encrypted payment · {POLICY.returns} · <Link to="/promise">Our promise</Link>
          </p>
        </aside>
      </form>
    </div>
  );
}
