import { Link, useLocation } from 'react-router-dom';
import { formatPrice } from '../data/products.js';
import './Confirmation.css';

const STORAGE_KEY = 'fred-last-order';

/** Keep the last order for this browser tab so a refresh still shows it. */
export function saveOrder(order) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ placedAt: Date.now(), ...order }));
  } catch {
    /* storage unavailable — the confirmation still gets the order via router state */
  }
}

function loadOrder() {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY) || 'null');
  } catch {
    return null;
  }
}

/** Adds working days (skips Saturday and Sunday). */
function addBusinessDays(date, days) {
  const d = new Date(date);
  while (days > 0) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() !== 0 && d.getDay() !== 6) days -= 1;
  }
  return d;
}
const shortDate = (d) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

const Check = ({ size = 14, width = 3 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={width}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

const STEPS = [
  { label: 'Order placed', note: 'Today', state: 'done' },
  { label: 'Preparing', note: 'In progress', state: 'current' },
  { label: 'Shipped', note: 'Express', state: 'next' },
  { label: 'Delivered', note: '2–4 days', state: 'next' },
];

export default function Confirmation() {
  const { state } = useLocation();
  const order = state?.order || loadOrder();
  const placed = new Date(order?.placedAt || Date.now());
  const eta = `${shortDate(addBusinessDays(placed, 2))} – ${shortDate(addBusinessDays(placed, 4))}`;
  const ship = order?.shipTo;
  const shipLine = ship?.address ? [ship.address, ship.city].filter(Boolean).join(', ') : '';

  return (
    <div className="confirm">
      <div className="confirm__message" data-reveal>
        <span className="confirm__badge" aria-hidden="true">
          <Check size={28} width={2.6} />
        </span>
        {order && <span className="confirm__number">Order #{order.number}</span>}
        <h1>
          Thank you. <i>Your order is confirmed.</i>
        </h1>
        <p>
          We’re preparing your bag in our Florence studio.{' '}
          {order?.email ? (
            <>
              We’ve sent your receipt to <strong>{order.email}</strong> and will email you as soon as it ships.
            </>
          ) : (
            'We’ll email you as soon as it ships.'
          )}
        </p>
      </div>

      {order?.lines?.length > 0 && (
        <section className="confirm__panel" aria-label="Your order" data-reveal style={{ '--reveal-delay': '120ms' }}>
          <div className="track">
            <div className="track__head">
              <h2>Track your order</h2>
              <span>
                Estimated delivery <strong>{eta}</strong>
              </span>
            </div>
            <ol className="track__steps">
              {STEPS.map((s) => (
                <li key={s.label} className={`track__step track__step--${s.state}`} aria-current={s.state === 'current' ? 'step' : undefined}>
                  <span className="track__dot">{s.state === 'done' && <Check />}</span>
                  <strong>{s.label}</strong>
                  <small>{s.note}</small>
                </li>
              ))}
            </ol>
          </div>

          <div className="confirm__body">
            <ul className="confirm__lines">
              {order.lines.map((l) => (
                <li key={l.id}>
                  <span className="confirm__thumb">
                    <img src={l.thumb || l.image} alt="" />
                  </span>
                  <span className="confirm__item">
                    <strong>{l.name}</strong>
                    <small>
                      Color: {l.color} · Qty {l.qty}
                    </small>
                  </span>
                  {order.lines.length > 1 && <span className="confirm__price">{formatPrice(l.price)}</span>}
                </li>
              ))}
            </ul>

            <div className="confirm__meta">
              {shipLine && (
                <div>
                  <small>Shipping to</small>
                  <span>{shipLine}</span>
                </div>
              )}
              <div className="confirm__total">
                <small>Total paid</small>
                <strong>{formatPrice(order.total)}</strong>
              </div>
            </div>
          </div>
        </section>
      )}

      <div className="confirm__actions" data-reveal style={{ '--reveal-delay': '200ms' }}>
        <Link to="/collection" className="confirm__btn confirm__btn--primary">
          Continue shopping
        </Link>
        <Link to="/account" className="confirm__btn">
          View my orders
        </Link>
      </div>
    </div>
  );
}
