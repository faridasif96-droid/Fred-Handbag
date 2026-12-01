import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import BackPill from '../components/BackPill.jsx';
import OrderTracker, { addBusinessDays } from '../components/OrderTracker.jsx';
import { formatPrice, shippingLabel } from '../data/products.js';
import { addressLines, cardLabel, findOrder, orderDate, useReturns } from '../utils/orders.js';
import { shortDate } from '../components/OrderTracker.jsx';
import './Confirmation.css';

/** One order: where it is, what's in it, where it's going and how it was paid. */
export default function Order() {
  const { number } = useParams();
  const order = findOrder(number);
  const { add } = useCart();
  const navigate = useNavigate();
  const [returns, startReturn, cancelReturn] = useReturns();
  const [confirmReturn, setConfirmReturn] = useState(false);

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
  // Returns are free within 30 days of delivery (delivery taken as 4 working days after the order)
  const returnBy = new Date(addBusinessDays(new Date(order.placedAt), 4).getTime() + 30 * 86400000);
  const canReturn = delivered && Date.now() < returnBy.getTime();
  const returnStarted = returns.find((r) => r.number === order.number);
  const longDate = (d) => d.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
  const bagCount = order.lines.reduce((n, l) => n + l.qty, 0);

  return (
    <div className="confirm order-page">
      <div className="order-page__back desktop-only">
        <BackPill fallback="/account" />
      </div>
      <div className="confirm__message order-page__head" data-reveal>
        <span className="confirm__number">Placed {orderDate(order)}</span>
        <h1>Order {order.number}</h1>
        {returnStarted && <span className="status status--return-started order-page__status">Return started</span>}
        <p>
          {returnStarted
            ? `Return started ${shortDate(new Date(returnStarted.at))}. Your prepaid label is on its way by email; the refund follows once the bag reaches the studio.`
            : delivered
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
        {!returnStarted && (
        <button
          type="button"
          className="confirm__btn"
          onClick={() => {
            order.lines.forEach((l) => add(l.id.split('__')[0], l.color, l.qty));
            navigate('/cart', {
              state: { notice: `Added ${bagCount === 1 ? 'the bag' : `${bagCount} bags`} from order ${order.number} to your cart.` },
            });
          }}
        >
          Buy again
        </button>
        )}
        <Link to="/account" className="confirm__btn">
          All orders
        </Link>
      </div>

      {delivered && (
        <section className="order-return" aria-labelledby="return-title" data-reveal>
          <h2 id="return-title">Returns</h2>
          {returnStarted ? (
            <>
              <p role="status">
                Return started. We’ll email a prepaid label to {order.email} within one business day; your refund goes to the {order.card ? cardLabel(order.card) : 'card you paid with'} once the bag reaches the studio.
              </p>
              {canReturn && (
                <p>
                  Changed your mind?{' '}
                  <button type="button" className="order-return__link" onClick={() => cancelReturn(order.number)}>
                    Cancel the return
                  </button>
                </p>
              )}
            </>
          ) : canReturn ? (
            confirmReturn ? (
              <div className="order-return__confirm">
                <p>Return {bagCount === 1 ? 'this bag' : `these ${bagCount} bags`} for a full refund? It needs to be unused and in its dust bag.</p>
                <button type="button" className="confirm__btn confirm__btn--primary" onClick={() => startReturn(order.number)}>
                  Yes, start the return
                </button>
                <button type="button" className="confirm__btn" onClick={() => setConfirmReturn(false)}>
                  Keep it
                </button>
              </div>
            ) : (
              <p>
                Free returns until {longDate(returnBy)}.{' '}
                <button type="button" className="order-return__link" onClick={() => setConfirmReturn(true)}>
                  Start a return
                </button>
              </p>
            )
          ) : (
            <p>The 30-day return window closed on {longDate(returnBy)}. Stitching and hardware are still covered: request a repair any time.</p>
          )}
        </section>
      )}

      <p className="order-help">
        Still need help? Reply to your order email and the studio will get back to you, or see <Link to="/help">Help &amp; FAQ</Link>.
      </p>
    </div>
  );
}
