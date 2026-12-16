import { Link, useLocation } from 'react-router-dom';
import { formatPrice } from '../data/products.js';
import OrderTracker, { Check } from '../components/OrderTracker.jsx';
import { cardLabel, loadLastOrder } from '../utils/orders.js';
import { GiftSummary } from '../components/GiftOptions.jsx';
import './Confirmation.css';

export default function Confirmation() {
  const { state } = useLocation();
  const order = state?.order || loadLastOrder();
  const ship = order?.shipTo;
  const shipLine = ship?.address ? [ship.address, ship.city].filter(Boolean).join(', ') : '';
  const bags = order?.lines?.reduce((n, l) => n + l.qty, 0) || 1;

  return (
    <div className="confirm">
      <div className="confirm__message" data-reveal>
        <span className="confirm__badge" aria-hidden="true">
          <Check size={28} width={2.6} />
        </span>
        {order && <span className="confirm__number">Order {order.number}</span>}
        <h1>
          Thank you. <i>Your order is confirmed.</i>
        </h1>
        <p>
          We’re preparing {bags > 1 ? `your ${bags} bags` : 'your bag'} in our Florence studio.{' '}
          {order?.email ? (
            <>
              We’ve sent your receipt to <strong>{order.email}</strong> and will email you as soon as {bags > 1 ? 'they ship' : 'it ships'}.
            </>
          ) : (
            `We’ll email you as soon as ${bags > 1 ? 'they ship' : 'it ships'}.`
          )}
        </p>
        {order?.guest && <p className="confirm__guest">You checked out as a guest, so this order isn’t on an account. Your receipt email has its own link to it, for tracking and returns.</p>}
      </div>

      {order?.lines?.length > 0 && (
        <section className="confirm__panel" aria-label="Your order" data-reveal style={{ '--reveal-delay': '120ms' }}>
          <OrderTracker order={order} />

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
              {order.card && (
                <div>
                  <small>Paid with</small>
                  <span>{cardLabel(order.card)}</span>
                </div>
              )}
              <div className="confirm__total">
                <small>Total paid</small>
                <strong>{formatPrice(order.total)}</strong>
              </div>
            </div>
            <GiftSummary gift={order.gift} />
          </div>
        </section>
      )}

      <div className="confirm__actions" data-reveal style={{ '--reveal-delay': '200ms' }}>
        <Link to="/collection" className="confirm__btn confirm__btn--primary">
          Continue shopping
        </Link>
        <Link to={order ? (order.guest ? `/order/${order.number}` : `/account/orders/${order.number}`) : '/account'} className="confirm__btn">
          {order ? 'Track this order' : 'View my orders'}
        </Link>
      </div>
    </div>
  );
}
