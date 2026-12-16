import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import BackPill from '../components/BackPill.jsx';
import OrderTracker, { addBusinessDays } from '../components/OrderTracker.jsx';
import { formatPrice, shippingLabel } from '../data/products.js';
import { addressLines, cardLabel, findOrder, orderDate, useCancellations, useReturns, useSignedIn } from '../utils/orders.js';
import { shortDate } from '../components/OrderTracker.jsx';
import { GiftSummary } from '../components/GiftOptions.jsx';
import './Confirmation.css';
import { plural } from '../utils/plural.js';

/** After a change, move focus to what changed so keyboard and screen-reader users keep their place. */
const focusSoon = (selector) => setTimeout(() => document.querySelector(selector)?.focus(), 60);

/** One order: where it is, what's in it, where it's going and how it was paid. */
export default function Order() {
  const { number } = useParams();
  const order = findOrder(number);
  const found = !!order;
  const { add } = useCart();
  const navigate = useNavigate();
  const [returns, startReturn, cancelReturn] = useReturns();
  const [confirmReturn, setConfirmReturn] = useState(false);
  const [cancelled, cancelOrder] = useCancellations();
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [returnNote, setReturnNote] = useState(''); // e.g. "Return cancelled" after undoing a return
  const [signedIn, setSignedIn] = useSignedIn();

  useEffect(() => {
    document.title = found ? `Order ${number} — FRED HANDBAG` : 'Order not found — FRED HANDBAG';
  }, [number, found]);
  // A member's order shows their name, address and card, so it opens only when signed in (a guest order opens from its receipt link)
  const locked = found && !order.guest && !signedIn;

  if (!order) {
    return (
      <div className="confirm order-page">
        <div className="order-page__back">
          <BackPill fallback="/account" phone />
        </div>
        <div className="confirm__message">
          <h1>We couldn’t find that order</h1>
          <p>
            {signedIn
              ? `There’s no order ${number} on this account.`
              : `There’s no order ${number} in this browser. If you checked out as a guest, you can find it with your email and the order number from your receipt.`}
          </p>
        </div>
        <div className="confirm__actions">
          <Link to="/account" className="confirm__btn confirm__btn--primary">
            {signedIn ? 'See my orders' : 'Find an order'}
          </Link>
        </div>
      </div>
    );
  }

  if (locked) {
    return (
      <div className="confirm order-page">
        <div className="order-page__back">
          <BackPill fallback="/account" phone />
        </div>
        <div className="confirm__message">
          <h1>Sign in to see this order</h1>
          <p>Order {number} belongs to an account, so its address and payment details stay private until you sign in.</p>
        </div>
        <div className="confirm__actions">
          <button
            type="button"
            className="confirm__btn confirm__btn--primary"
            onClick={() => {
              setSignedIn(true);
              focusSoon('.order-page h1');
            }}
          >
            Sign in with the demo account
          </button>
          <Link to="/account" className="confirm__btn">
            Find a guest order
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
  const isCancelled = cancelled.find((c) => c.number === order.number);
  // Only orders still in the studio can be cancelled
  const canCancel = order.status === 'Preparing' && !isCancelled;
  const promptOpen = confirmReturn || confirmCancel;
  // A guest's order has no account around it: Back goes to the shop, and there's no "All orders"
  const guestOrder = !!order.guest;

  return (
    <div className="confirm order-page">
      {/* Same BackPill, gutter and top padding as cart and checkout, so "← Back" sits in the same place on phones */}
      <div className="order-page__back">
        <BackPill fallback={guestOrder ? '/collection' : '/account'} phone />
      </div>
      <div className="confirm__message order-page__head" data-reveal>
        <span className="confirm__number">Placed {orderDate(order)}</span>
        <h1 tabIndex={-1}>Order <span className="nowrap">{order.number}</span></h1>
        {returnStarted && <span className="status status--return-started order-page__status">Return started</span>}
        {isCancelled && <span className="status status--cancelled order-page__status">Cancelled</span>}
        <p id="order-state" tabIndex={-1} aria-live="polite">
          {isCancelled
            ? `Cancelled ${shortDate(new Date(isCancelled.at))}. Nothing will ship, and the ${formatPrice(order.total)} goes back to the ${order.card ? cardLabel(order.card) : 'card you paid with'}.`
            : returnStarted
            ? `Return started ${shortDate(new Date(returnStarted.at))}. What happens next is in Returns, below.`
            : delivered
            ? 'If anything ever needs attention, our studio repairs stitching free for as long as you own the bag.'
            : order.status === 'Shipped'
              ? 'On its way with our express courier. Tracking details are in your order email.'
              : 'Being prepared in our Florence studio. We’ll email you as soon as it ships.'}
        </p>
        {guestOrder && (
          <p className="confirm__guest">
            Guest order. The receipt went to {order.email}, and its link brings you back here.
          </p>
        )}
      </div>

      <section className="confirm__panel" aria-label="Order details" data-reveal style={{ '--reveal-delay': '120ms' }}>
        {!isCancelled && <OrderTracker order={order} title={delivered ? 'Delivery' : 'Where your order is'} />}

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
              <small>{isCancelled ? 'Refunded' : 'Total paid'}</small>
              <strong>{formatPrice(order.total)}</strong>
            </div>
          </div>
          <GiftSummary gift={order.gift} />
        </div>
      </section>

      {/* The main action follows the order's state; while a confirm prompt is open, its buttons are the only filled ones */}
      {/* A delivered order with a return started has only "All orders" here, which phones hide, so the row goes too (no empty gap) */}
      <div
        className={`confirm__actions${delivered && returnStarted && !isCancelled ? ' desktop-only' : ''}`}
        data-reveal
        style={{ '--reveal-delay': '200ms' }}
      >
        {delivered && !returnStarted && (
          <Link to={guestOrder ? '/promise#repairs' : '/account?tab=care'} className={`confirm__btn${!canReturn && !promptOpen ? ' confirm__btn--primary' : ''}`}>
            Request a repair
          </Link>
        )}
        {((delivered && !returnStarted) || isCancelled) && (
          <button
            type="button"
            className={`confirm__btn${(canReturn || isCancelled) && !promptOpen ? ' confirm__btn--primary' : ''}`}
            onClick={() => {
              order.lines.forEach((l) => add(l.id.split('__')[0], l.color, l.qty));
              navigate('/cart', {
                state: { notice: `Added ${plural(bagCount, { one: 'the bag', other: `${bagCount} bags` })} from order ${order.number} to your cart.` },
              });
            }}
          >
            {isCancelled ? plural(bagCount, { one: 'Add it back to cart', other: 'Add these back to cart' }) : 'Buy again'}
          </button>
        )}
        {!delivered && !isCancelled && (
          <Link to="/collection" className="confirm__btn">
            Continue shopping
          </Link>
        )}
        {/* Phones already have "← Back" to the account at the top, so this only shows on desktop */}
        {!guestOrder && (
          <Link to="/account" className="confirm__btn desktop-only">
            All orders
          </Link>
        )}
      </div>

      {delivered && (
        <section className="order-return" aria-labelledby="return-title" data-reveal>
          <h2 id="return-title">Returns</h2>
          {returnStarted ? (
            <>
              <p role="status" id="return-status" tabIndex={-1}>
                Return started. We’ll email a prepaid label to {order.email} within one business day; your refund goes to the {order.card ? cardLabel(order.card) : 'card you paid with'} once the bag reaches the studio.
              </p>
              {canReturn && (
                <p>
                  Changed your mind?{' '}
                  <button
                    type="button"
                    className="order-return__link"
                    onClick={() => {
                      cancelReturn(order.number);
                      setConfirmReturn(false);
                      setReturnNote('Return cancelled. Nothing will be sent, and the bag stays yours.');
                      focusSoon('#return-note');
                    }}
                  >
                    Cancel the return
                  </button>
                </p>
              )}
            </>
          ) : canReturn ? (
            confirmReturn ? (
              <div className="order-return__confirm">
                <p>Return {plural(bagCount, { one: 'this bag', other: `these ${bagCount} bags` })} for a full refund? It needs to be unused and in its dust bag.</p>
                <button
                  type="button"
                  className="confirm__btn confirm__btn--primary"
                  id="return-keep"
                  onClick={() => {
                    setConfirmReturn(false);
                    focusSoon('#return-start');
                  }}
                >
                  Keep it
                </button>
                <button
                  type="button"
                  className="confirm__btn"
                  onClick={() => {
                    startReturn(order.number);
                    focusSoon('#return-status');
                  }}
                >
                  Yes, start the return
                </button>
              </div>
            ) : (
              <p>
                {returnNote && (
                  <span className="order-return__note" role="status" id="return-note" tabIndex={-1}>
                    {returnNote}{' '}
                  </span>
                )}
                Free returns until {longDate(returnBy)}.{' '}
                <button
                  type="button"
                  className="order-return__link"
                  id="return-start"
                  onClick={() => {
                    setReturnNote('');
                    setConfirmReturn(true);
                    focusSoon('#return-keep');
                  }}
                >
                  Start a return
                </button>
              </p>
            )
          ) : (
            <p>The 30-day return window closed on {longDate(returnBy)}. Stitching and hardware are still covered: request a repair any time.</p>
          )}
        </section>
      )}

      {canCancel && (
        <section className="order-return" aria-labelledby="cancel-title" data-reveal>
          <h2 id="cancel-title">Changed your mind?</h2>
          {confirmCancel ? (
            <div className="order-return__confirm">
              <p>Cancel this order? Nothing will ship, and the full {formatPrice(order.total)} goes back to your card.</p>
              <button
                type="button"
                className="confirm__btn confirm__btn--primary"
                id="cancel-keep"
                onClick={() => {
                  setConfirmCancel(false);
                  focusSoon('#cancel-start');
                }}
              >
                Keep the order
              </button>
              <button
                type="button"
                className="confirm__btn"
                onClick={() => {
                  cancelOrder(order.number);
                  focusSoon('#order-state');
                }}
              >
                Yes, cancel the order
              </button>
            </div>
          ) : (
            <p>
              You can cancel while the bag is still in the studio.{' '}
              <button
                type="button"
                className="order-return__link"
                id="cancel-start"
                onClick={() => {
                  setConfirmCancel(true);
                  focusSoon('#cancel-keep');
                }}
              >
                Cancel the order
              </button>
            </p>
          )}
        </section>
      )}

      <p className="order-help">
        Still need help? Reply to your order email and the studio will get back to you, or see <Link to="/help">Help &amp; FAQ</Link>.
      </p>
    </div>
  );
}
