import { useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import BackPill from '../components/BackPill.jsx';
import OrderTracker from '../components/OrderTracker.jsx';
import { formatPrice, shippingLabel } from '../data/products.js';
import { addressLines, cardLabel, findOrder, orderDate } from '../utils/orders.js';
import './Confirmation.css';

/** One order: where it is, what's in it, where it's going and how it was paid. */
export default function Order() {
  const { number } = useParams();
  const order = findOrder(number);
  const { add } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    document.title = `Order ${number} — FRED HANDBAG`;
  }, [number]);

  if (!order) {
    return (
      <div className="confirm">
        <div className="confirm__message">
          <h1>We couldn’t find that order</h1>
          <p>Order {number} isn’t on this account. Your orders are listed in your account.</p>
        </div>
        <div className="confirm__actions">
          <Link to="/account" className="confirm__btn confirm__btn--primary">
            See my orders
          </Link>
        </div>
      </div>
    );
  }

  const ship = order.shipTo;
  const delivered = order.status === 'Delivered';

  return (
    <div className="confirm order-page">
      <div className="order-page__back desktop-only">
        <BackPill fallback="/account" />
      </div>
      <div className="confirm__message order-page__head" data-reveal>
        <span className="confirm__number">Placed {orderDate(order)}</span>
        <h1>Order {order.number}</h1>
        <p>
          {delivered
            ? 'Delivered. If anything ever needs attention, our studio repairs stitching free for as long as you own the bag.'
            : order.status === 'Shipped'
              ? 'On its way with our express courier. Tracking details are in your order email.'
              : 'Being prepared in our Florence studio. We’ll email you as soon as it ships.'}
        </p>
      </div>

      <section className="confirm__panel" aria-label="Order details" data-reveal style={{ '--reveal-delay': '120ms' }}>
        <OrderTracker order={order} title={delivered ? 'Delivery' : 'Where your order is'} />

        <div className="confirm__body">
          <ul className="confirm__lines">
            {order.lines.map((l) => (
              <li key={l.id}>
                <span className="confirm__thumb">
                  <img src={l.thumb || l.image} alt="" />
                </span>
                <span className="confirm__item">
                  <strong>
                    <Link to={`/product/${l.id.split('__')[0]}`}>{l.name}</Link>
                  </strong>
                  <small>
                    Color: {l.color} · Qty {l.qty}
                  </small>
                </span>
                <span className="confirm__price">{formatPrice(l.price)}</span>
              </li>
            ))}
          </ul>

          <div className="confirm__meta">
            {ship?.address && (
              <div>
                <small>Shipping to</small>
                <span>
                  {ship.fullName}
                  {addressLines(ship).map((ln) => (
                    <span key={ln} className="order-page__line">
                      {ln}
                    </span>
                  ))}
                </span>
              </div>
            )}
            {order.card && (
              <div>
                <small>Paid with</small>
                <span>{cardLabel(order.card)}</span>
              </div>
            )}
            <div>
              <small>Shipping</small>
              <span>{shippingLabel(order.shipping || 0)}</span>
            </div>
            <div className="confirm__total">
              <small>Total paid</small>
              <strong>{formatPrice(order.total)}</strong>
            </div>
          </div>
        </div>
      </section>

      <div className="confirm__actions" data-reveal style={{ '--reveal-delay': '200ms' }}>
        {delivered ? (
          <Link to="/account?tab=care" className="confirm__btn confirm__btn--primary">
            Request a repair
          </Link>
        ) : (
          <Link to="/collection" className="confirm__btn confirm__btn--primary">
            Continue shopping
          </Link>
        )}
        <button
          type="button"
          className="confirm__btn"
          onClick={() => {
            order.lines.forEach((l) => add(l.id.split('__')[0], l.color, l.qty));
            navigate('/cart');
          }}
        >
          Buy again
        </button>
        <Link to="/account" className="confirm__btn">
          All orders
        </Link>
      </div>
    </div>
  );
}
