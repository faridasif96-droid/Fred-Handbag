import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import BackPill from '../components/BackPill.jsx';
import { useCart } from '../context/CartContext.jsx';
import { colorImage, colorThumb, formatPrice, fullName, POLICY, shippingLabel } from '../data/products.js';
import { addressLines, cardLabel, isExpired, loadProfile, newOrderNumber, saveOrder, useSignedIn } from '../utils/orders.js';
import { morphToReceipt } from '../utils/payMorph.js';
import { arrivalRange } from '../components/OrderTracker.jsx';
import { plural } from '../utils/plural.js';
import { cardBrand } from '../utils/cards.js';
import GuestDetails, { clearGuestDraft, declinesInDemo, DECLINE_CARD, AddressFields, addressErrors, EMPTY_ADDRESS, recipientOf, TEST_CARD, useGuestForm, WALLET_DETAILS, walletEmail, WALLETS } from '../components/GuestCheckout.jsx';
import GiftOptions, { clearGiftDraft, useGift } from '../components/GiftOptions.jsx';
import './Checkout.css';

// Two ways to pay. Signed in: review and pay with the member's saved address and card, nothing to type.
// As a guest: a first-time buyer enters contact, delivery and card details (or uses a wallet), no account needed.
// Checkout opens as a guest, as it would for a first-time buyer; the sample member's saved details are one click away. The choice is remembered in this browser.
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

  const usable = profile.cards.filter((c) => !isExpired(c.expiry));
  const [addrId, setAddrId] = useState(profile.addresses[0].id);
  const [cardId, setCardId] = useState(usable[0]?.id);
  const [changing, setChanging] = useState(null); // 'address' | 'card' | null
  const [declined, setDeclined] = useState(null); // the card the bank turned down
  const errorRef = useRef(null);
  const payRef = useRef(null);
  // A first-time buyer has no account, so a first visit is signed out and checks out as a guest; the member path is one click away
  const [signedIn, setSignedIn] = useSignedIn();
  const mode = signedIn ? 'member' : 'guest';
  const guest = mode === 'guest';
  const form = useGuestForm();
  const gift = useGift();
  // A member's gift can go to one of their saved addresses or to someone new, typed here
  const [giftTo, setGiftTo] = useState('saved'); // 'saved' | 'new'
  const [recipient, setRecipient] = useState(EMPTY_ADDRESS);
  const [recipientTried, setRecipientTried] = useState(false); // Pay was pressed with the recipient's address incomplete
  const [tried, setTried] = useState(false); // Pay was pressed with details missing
  const [guestDeclined, setGuestDeclined] = useState(null); // the typed card the bank turned down
  const [wallet, setWallet] = useState(null); // the express wallet whose sheet is open
  const walletButton = useRef(null);
  const setMode = (m) => {
    setSignedIn(m === 'member');
    setDeclined(null);
    setGuestDeclined(null);
    setTried(false);
    // The form below changes completely, so keep keyboard focus on the switch the shopper just pressed
    setTimeout(() => document.querySelector('.checkout__switch')?.focus({ preventScroll: true }), 0);
  };
  // Phone: the sticky Pay bar steps aside while the main Pay button is on screen, so there's only one Pay in view
  const [mainPayVisible, setMainPayVisible] = useState(false);
  useEffect(() => {
    // Also counts the decline box, whose own "Pay with …" buttons would otherwise show twice
    // Counts as visible only while most of the button is clear of the screen edges, so it can actually be tapped
    const inView = (el) => {
      const r = el?.getBoundingClientRect();
      if (!r || !r.height) return false;
      // Measure against what's really covering the screen: the header (when it's slid in) and the sticky bar
      const headerBottom = Math.max(0, document.querySelector('.site-header')?.getBoundingClientRect().bottom || 0);
      const barHeight = document.querySelector('.pay-sticky')?.offsetHeight || 80;
      return r.top < window.innerHeight - barHeight && r.bottom > headerBottom + 44;
    };
    // Step aside only while a real Pay button is on screen: the main one, or the decline box's primary Pay
    // (not the whole row: "Choose another card" alone must not keep the bar hidden)
    const check = () => setMainPayVisible(inView(payRef.current) || inView(document.querySelector('.pay-card__declined-actions .is-primary')));
    check();
    const later = setTimeout(check, 400); // after the decline box appears and scrolls into place
    // Check again once scrolling settles, so the header's 0.3s slide in or out is taken into account
    let settle;
    let frame = 0; // measures at most once per frame, however many scroll events arrive
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(() => {
        frame = 0;
        check();
      });
      clearTimeout(settle);
      settle = setTimeout(check, 350);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', check);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(later);
      clearTimeout(settle);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', check);
    };
  }, [declined, cardId, mode, guestDeclined]);

  const name = [profile.firstName, profile.lastName].filter(Boolean).join(' ');
  const addr = profile.addresses.find((a) => a.id === addrId) || profile.addresses[0]; // same fallback as the card
  // If the chosen card has gone (removed in another tab, say), fall back to one that can actually pay (not expired)
  const card = profile.cards.find((c) => c.id === cardId) || usable[0] || profile.cards[0];
  const toSomeoneNew = gift.gift.on && giftTo === 'new';
  const recipientErrors = toSomeoneNew ? addressErrors(recipient, 'gift-') : {};
  const shipTo = toSomeoneNew
    ? recipientOf({ ...recipient, phone: '' })
    : { fullName: addr.name || name, ...addr, phone: profile.phone };
  const retrying = declined && declined.id === card.id; // the declined card is still the one selected
  // Saved cards that can take over after a decline (never the always-declining demo card)
  const alternatives = declined ? usable.filter((c) => !c.declines && c.id !== declined.id) : [];

  const pickCard = (id) => {
    setCardId(id);
    setDeclined(null);
    setChanging(null);
  };

  /** The order as it will be saved: the bags and totals, plus who and how (shipTo, card, email). */
  const orderWith = (details) => ({
    number: newOrderNumber(),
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
    ...(gift.forOrder ? { gift: gift.forOrder } : {}),
    ...details,
  });

  /** Guest: place the order with typed or wallet details. A demo decline leaves everything as it was. */
  const placeGuestOrder = (details, declines, pressed) => {
    if (!lines.length || unavailable || paying.current) return;
    paying.current = true;
    setSubmitting(true);
    setGuestDeclined(null);
    const order = orderWith({ ...details, guest: true });
    setTimeout(() => {
      if (declines) {
        paying.current = false;
        setSubmitting(false);
        setGuestDeclined(details.card);
        setTimeout(() => {
          errorRef.current?.focus({ preventScroll: true });
          errorRef.current?.scrollIntoView({ block: 'start' });
        }, 0);
        return;
      }
      const saved = saveOrder(order);
      clearGuestDraft();
      clearGiftDraft();
      document.querySelector('.wallet-sheet[open]')?.close(); // a wallet sheet steps away before the morph
      morphToReceipt(pressed, () => {
        clear();
        navigate('/confirmation', { state: { order: saved } });
      });
    }, 900);
  };

  /** Guest Pay: show every problem and go to the first, or place the order. */
  const payAsGuest = (pressed) => {
    if (submitting) return;
    const problems = form.check();
    if (problems.length) {
      setTried(true);
      setTimeout(() => document.getElementById(problems[0])?.focus(), 0);
      return;
    }
    setTried(false);
    const v = form.values;
    const digits = v.cardNumber.replace(/\D/g, '');
    const { name: fullNameTyped, country, address, address2, city, region, postcode } = v;
    placeGuestOrder(
      {
        shipTo: { fullName: fullNameTyped.trim(), country, address, address2, city, region, postcode, phone: v.phone.trim() },
        card: { brand: cardBrand(digits), last4: digits.slice(-4) },
        email: v.email.trim(),
      },
      declinesInDemo(digits),
      pressed,
    );
  };
  const guestProblems = Object.keys(form.errors).length;
  const typedDigits = form.values.cardNumber.replace(/\D/g, '');
  const typedCard = !form.errors.cardNumber && cardBrand(typedDigits) && typedDigits.length >= 13 ? `${cardBrand(typedDigits)} ending in ${typedDigits.slice(-4)}` : null;

  /** Pay with the selected card, or with `using` when the shopper picks another card after a decline. */
  const pay = (using = card) => {
    if (!lines.length || unavailable || paying.current) return;
    // A gift to someone new needs their whole address first: show what's missing and go to it
    const missing = Object.keys(recipientErrors);
    if (missing.length) {
      setRecipientTried(true);
      setTimeout(() => {
        const field = document.getElementById(missing[0]);
        field?.focus({ preventScroll: true });
        field?.scrollIntoView({ block: 'center' });
      }, 0);
      return;
    }
    paying.current = true;
    // The button that was pressed: it becomes the receipt's tick when the payment goes through
    const pressed = window.event?.target?.closest?.('button');
    setSubmitting(true);
    setDeclined(null);
    const order = orderWith({ shipTo, card: { brand: using.brand, last4: using.last4 }, email: profile.email });
    // Stand-in for the payment provider's round trip
    setTimeout(() => {
      if (using.declines) {
        // The bank said no: nothing is charged, the order stays as it is, and the card stays selected.
        // The shopper chooses the next card themselves (one tap pays with it).
        paying.current = false;
        setSubmitting(false);
        setDeclined(using);
        // Announce the message and bring the whole box (with its Pay button) into view, clear of the fixed header
        setTimeout(() => {
          errorRef.current?.focus({ preventScroll: true });
          errorRef.current?.scrollIntoView({ block: 'start' });
        }, 0);
        return;
      }
      const saved = saveOrder(order);
      clearGiftDraft();
      // The cart empties with the page change, so the morph starts from the checkout and its Pay button,
      // never from the empty-cart state
      morphToReceipt(pressed, () => {
        clear();
        navigate('/confirmation', { state: { order: saved } });
      });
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
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="checkout">
      {/* "← Back to cart" right above the heading, where the eye lands first (desktop and phone) */}
      <div className="checkout__back">
        <BackPill to="/cart" compact label="Back to cart" />
      </div>
      <header className="checkout__head" data-reveal>
        <h1>Checkout</h1>
        {/* One button that switches between the two ways to pay, so focus stays put when it changes */}
        <p className="checkout__sub">
          {guest ? 'No account needed. Have an account?' : `Review your order. We’ll use the details saved on your account. Not ${profile.firstName}?`}{' '}
          <button type="button" className="checkout__switch" onClick={() => setMode(guest ? 'member' : 'guest')}>
            {guest ? 'Sign in with the demo account' : 'Check out as a guest'}
          </button>
        </p>
        <p className="visually-hidden" role="status">
          {guest ? 'Checking out as a guest.' : `Using ${profile.firstName}’s saved details.`}
        </p>
      </header>

      <div className="checkout__body" aria-busy={submitting} data-reveal>
        {guest ? (
          <GuestDetails
            form={form}
            onSubmit={(e) => {
              e.preventDefault();
              // Enter in a field submits through the main Pay button, so that's the one that becomes the receipt's tick
              payAsGuest(e.nativeEvent.submitter || payRef.current);
            }}
            onWallet={(w, button) => {
              walletButton.current = button;
              setGuestDeclined(null);
              setWallet(w);
            }}
            wallet={wallet}
            onWalletPay={() =>
              placeGuestOrder(
                // A gift goes to the recipient typed in Delivery; otherwise the wallet's own address
                { shipTo: gift.gift.on ? recipientOf(form.values) : WALLET_DETAILS.shipTo, card: WALLETS[wallet].card, email: walletEmail(form.values) },
                false,
                walletButton.current,
              )
            }
            onWalletClose={() => {
              if (submitting) return;
              setWallet(null);
              walletButton.current?.focus(); // back to the wallet button that opened the sheet
            }}
            total={total}
            submitting={submitting}
            isGift={gift.gift.on}
            giftOptions={
              <GiftOptions
                gift={gift.gift}
                set={(patch) => {
                  gift.set(patch);
                  // A gift goes to someone else's address, so the card's billing address is asked for separately
                  if (patch.on === true) form.set({ billingSame: false });
                  // Unticked before any billing details were typed: back to the usual "same as delivery"
                  const billingTyped = ['name', 'address', 'city', 'postcode'].some((k) => form.values.billing[k]);
                  if (patch.on === false && !billingTyped) form.set({ billingSame: true });
                }}
              />
            }
          />
        ) : (
        <div className="pay-card pay-card--details">
          <section className="saved" aria-labelledby="ship-title">
            <span className="saved__icon">
              <PinIcon />
            </span>
            <div className="saved__body">
              <div className="saved__title">
                <h2 id="ship-title">Shipping to</h2>
                <button
                  type="button"
                  className="saved__change"
                  aria-label={changing === 'address' ? 'Done choosing address' : 'Change shipping address'}
                  aria-expanded={changing === 'address'}
                  onClick={() => setChanging(changing === 'address' ? null : 'address')}
                >
                  {changing === 'address' ? 'Done' : 'Change'}
                </button>
              </div>
              {changing === 'address' ? (
                <fieldset className="saved__options">
                  <legend className="visually-hidden">Choose a saved address</legend>
                  {profile.addresses.map((a) => (
                    <label key={a.id} className={`saved__option${a.id === addrId ? ' is-active' : ''}`}>
                      <input
                        type="radio"
                        name="address"
                        checked={a.id === addrId}
                        onChange={() => setAddrId(a.id)} // stays open to compare; Done closes it
                      />
                      <span>
                        <strong>{a.label}</strong>
                        {addressLines(a).join(', ')}
                      </span>
                    </label>
                  ))}
                  <Link to="/account?tab=addresses" className="saved__manage">
                    Add or edit addresses in your account
                  </Link>
                </fieldset>
              ) : (
                <address>
                  {addr.name || name}
                  {addressLines(addr).map((ln) => (
                    <span key={ln} className="saved__line">
                      {ln}
                    </span>
                  ))}
                </address>
              )}
              <p className="saved__note">Arrives {arrivalRange()} by express courier. Gift-wrapped in our signature box and dust bag.</p>
              <GiftOptions gift={gift.gift} set={gift.set} />
              {gift.gift.on && (
                <fieldset className="gift__to">
                  <legend>Send it to</legend>
                  <label className="guest__check">
                    <input type="radio" name="gift-to" checked={giftTo === 'saved'} onChange={() => setGiftTo('saved')} />
                    The address above
                  </label>
                  <label className="guest__check">
                    <input type="radio" name="gift-to" checked={giftTo === 'new'} onChange={() => setGiftTo('new')} />
                    Someone new
                  </label>
                  {giftTo === 'new' && (
                    <div className="gift__recipient">
                      <AddressFields
                        prefix="gift-"
                        section="shipping"
                        value={recipient}
                        onChange={(patch) => setRecipient((r) => ({ ...r, ...patch }))}
                        form={{ errors: recipientTried ? recipientErrors : {}, leave: () => {} }}
                        nameLabel="Recipient’s full name"
                      />
                    </div>
                  )}
                </fieldset>
              )}
            </div>
          </section>

          <section className="saved" aria-labelledby="pay-title">
            <span className="saved__icon">
              <CardIcon />
            </span>
            <div className="saved__body">
              <div className="saved__title">
                <h2 id="pay-title">Paying with</h2>
                <button
                  type="button"
                  className="saved__change"
                  aria-label={changing === 'card' ? 'Done choosing card' : 'Change card'}
                  aria-expanded={changing === 'card'}
                  onClick={() => setChanging(changing === 'card' ? null : 'card')}
                >
                  {changing === 'card' ? 'Done' : 'Change'}
                </button>
              </div>
              {changing === 'card' ? (
                <fieldset className="saved__options">
                  <legend className="visually-hidden">Choose a saved card</legend>
                  {profile.cards.map((c) => {
                    const expired = isExpired(c.expiry);
                    return (
                      <label key={c.id} className={`saved__option${c.id === cardId ? ' is-active' : ''}${expired ? ' is-disabled' : ''}`}>
                        <input
                          type="radio"
                          name="card"
                          checked={c.id === cardId}
                          disabled={expired}
                          onChange={() => {
                            // Stays open to compare; Done closes it. The decline notice stays, and now points at this card
                            setCardId(c.id);
                          }}
                        />
                        <span>
                          <strong>{cardLabel(c)}</strong>
                          {expired ? (
                            <>
                              Expired {c.expiry}. <Link to="/account?tab=cards">Update the date</Link> to use it.
                            </>
                          ) : declined?.id === c.id ? (
                            <span className="saved__declined">Declined just now · Expires {c.expiry}</span>
                          ) : (
                            `Expires ${c.expiry}`
                          )}
                        </span>
                      </label>
                    );
                  })}
                  <Link to="/account?tab=cards" className="saved__manage">
                    Add or edit cards in your account
                  </Link>
                </fieldset>
              ) : (
                <p>
                  {cardLabel(card)}
                  {/* After a decline, say so here too, so this line agrees with the Pay buttons */}
                  {retrying ? (
                    <span className="saved__declined">
                      Declined just now
                    </span>
                  ) : (
                    <span className="saved__muted">Expires {card.expiry}</span>
                  )}
                </p>
              )}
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
        )}

        <aside className="pay-card pay-card--summary" aria-labelledby="summary-title">
          <h2 id="summary-title" className="pay-card__summary-title">
            Your order
          </h2>

          {/* The bag first: what you're paying for sits above the total and Pay (one bag is a single short row) */}
          <ul className="pay-card__items pay-card__items--first" aria-label="Bags in this order">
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
            <div>
              <dt>Arrives</dt>
              <dd>{arrivalRange()}</dd>
            </div>
            <div>
              <dt>Duties and taxes</dt>
              <dd>{POLICY.dutiesShort}</dd>
            </div>
            <div className="pay-card__total">
              <dt>Total</dt>
              <dd>{formatPrice(total)}</dd>
            </div>
          </dl>

          {unavailable > 0 && (
            <p className="pay-card__blocked" role="alert">
              {plural(unavailable, { one: 'One bag in your order is', other: `${unavailable} bags in your order are` })} no longer available.{' '}
              <Link to="/cart">Update your cart</Link> to continue.
            </p>
          )}
          {guest ? (
            <>
              {guestDeclined && (
                <div className="pay-card__declined" role="alert" tabIndex={-1} ref={errorRef}>
                  <p>
                    <strong>Your bank declined the {cardLabel(guestDeclined)}.</strong> Nothing was charged, and your details and order are still here.
                  </p>
                  <div className="pay-card__declined-actions">
                    <button
                      type="button"
                      className="is-primary"
                      onClick={() => {
                        setGuestDeclined(null);
                        form.clearCard();
                        setTimeout(() => document.getElementById('cardNumber')?.focus(), 0);
                      }}
                    >
                      Enter another card
                    </button>
                  </div>
                  <p className="pay-card__declined-help">
                    Not sure why? <Link to="/help#payment" className="pay-card__help-link">Payment help</Link>
                  </p>
                </div>
              )}
              {tried && guestProblems > 0 && (
                <p className="pay-card__problems" role="alert">
                  {plural(guestProblems, { one: 'One detail needs', other: `${guestProblems} details need` })} checking before you pay. {guestProblems === 1 ? 'It’s' : 'They’re'} marked in the form.
                </p>
              )}
              {!guestDeclined && (
                <p className="pay-card__charge">
                  You’ll be charged <strong>{formatPrice(total)}</strong>
                  {typedCard ? ` on your ${typedCard}.` : '.'}
                  <span className="pay-card__demo">
                    Demo site: no card is really charged. Pay with <span className="nowrap">{TEST_CARD}</span> and any future date, or{' '}
                    <span className="nowrap">{DECLINE_CARD}</span> to see a decline.
                  </span>
                </p>
              )}
              {/* A submit button for the guest form, though it sits in the summary: Enter in any field pays */}
              <button type="submit" form="guest-form" className="pay-card__btn" disabled={unavailable > 0 || submitting} ref={payRef}>
                <LockIcon />
                {submitting && !wallet ? 'Processing…' : `Pay ${formatPrice(total)}`}
              </button>
            </>
          ) : (
          <>
          {declined && (
            <div className="pay-card__declined" role="alert" tabIndex={-1} ref={errorRef}>
              <p>
                <strong>Your bank declined {cardLabel(declined)}.</strong> Nothing was charged, and your order is still here.
                {!retrying ? (
                  ` Pay below with your ${cardLabel(card)}.`
                ) : alternatives.length > 0 ? (
                  ' Pay with another saved card:'
                ) : (
                  <>
                    {' '}You have no other saved card. <Link to="/account?tab=cards">Add a card in Payment methods</Link>, then come back here.
                  </>
                )}
              </p>
              {/* Only while the declined card is still chosen; once another card is picked, the main Pay button does it */}
              {retrying && alternatives.length > 0 && (
                <div className="pay-card__declined-actions">
                  {/* One clear way forward; other cards are one tap away in the card list */}
                  <button
                    type="button"
                    className="is-primary"
                    onClick={() => {
                      pickCard(alternatives[0].id);
                      pay(alternatives[0]);
                    }}
                    disabled={unavailable > 0 || submitting}
                  >
                    Pay {formatPrice(total)} with {cardLabel(alternatives[0])}
                  </button>
                  {alternatives.length > 1 && (
                    <button
                      type="button"
                      className="pay-card__declined-other"
                      onClick={() => {
                        // Open the list with the suggested card already chosen, so it agrees with the Pay buttons
                        setCardId(alternatives[0].id);
                        setChanging('card');
                        // Bring the list into view and put focus on the chosen card
                        setTimeout(() => {
                          document.getElementById('pay-title')?.scrollIntoView({ block: 'center' });
                          document.querySelector('.saved__options input[name="card"]:checked')?.focus({ preventScroll: true });
                        }, 60);
                      }}
                    >
                      Choose another card
                    </button>
                  )}
                </div>
              )}
              <p className="pay-card__declined-help">
                Not sure why? <Link to="/help#payment" className="pay-card__help-link">Payment help</Link>
              </p>
            </div>
          )}
          {/* After a decline the box above already names the card and amount, so this line steps back */}
          {!declined && (
            <p className="pay-card__charge">
              You’ll be charged <strong>{formatPrice(total)}</strong> on your {cardLabel(card)}.
              <span className="pay-card__demo">Demo site: no card is really charged.</span>
            </p>
          )}
          {/* After a decline the recovery above is the main action, so retrying the same card is only a quiet link */}
          {retrying && alternatives.length > 0 ? (
            // No payRef here: this link retries a card that just failed, so it must not count as a Pay button for the sticky bar
            <button type="button" className="pay-card__retry-link" onClick={() => pay()} disabled={unavailable > 0 || submitting}>
              {submitting ? 'Processing…' : `Try ${cardLabel(card)} again`}
            </button>
          ) : (
            <button
              type="button"
              className={`pay-card__btn${retrying ? ' pay-card__btn--retry' : ''}`}
              onClick={() => pay()}
              disabled={unavailable > 0 || submitting}
              ref={payRef}
            >
              <LockIcon />
              {submitting ? 'Processing…' : retrying ? `Try ${cardLabel(card)} again` : `Pay ${formatPrice(total)}`}
            </button>
          )}
          </>
          )}
          {/* Each phrase keeps its dot, so a wrapped line never starts with "·" */}
          <p className="pay-card__assure">
            <span className="nowrap">Secure encrypted payment ·</span>{' '}
            <span className="nowrap">
              {POLICY.returns}
              {!declined && ' ·'}
            </span>
            {/* After a decline the box above already links to Payment help, so one help link is enough */}
            {!declined && (
              <>
                {' '}
                <Link to="/help" className="nowrap pay-card__faq-link">
                  Help &amp; FAQ
                </Link>
              </>
            )}
          </p>
        </aside>
      </div>

      {/* Phone: total and Pay stay in reach at the bottom (the tab bar is hidden on checkout) */}
      <div className={`pay-sticky mobile-only${mainPayVisible ? ' is-hidden' : ''}`}>
        {/* After a decline the button itself carries the amount and full card name, so the total steps aside for room */}
        {(guest || !(retrying && alternatives[0])) && (
          <span>
            <small>Total</small>
            <strong>{formatPrice(total)}</strong>
          </span>
        )}
        {/* After a decline, the thumb-reach button pays with the next working card instead of retrying */}
        {guest ? (
          <button type="submit" form="guest-form" className="pay-card__btn" disabled={unavailable > 0 || submitting}>
            <LockIcon />
            {submitting && !wallet ? 'Processing…' : 'Pay'}
          </button>
        ) : retrying && alternatives[0] ? (
          <button
            type="button"
            className="pay-card__btn"
            onClick={() => {
              pickCard(alternatives[0].id);
              pay(alternatives[0]);
            }}
            disabled={unavailable > 0 || submitting}
          >
            <LockIcon />
            {submitting ? 'Processing…' : `Pay ${formatPrice(total)} with ${cardLabel(alternatives[0])}`}
          </button>
        ) : (
          <button
            type="button"
            className={`pay-card__btn${retrying ? ' pay-card__btn--retry' : ''}`}
            onClick={() => pay()}
            disabled={unavailable > 0 || submitting}
          >
            <LockIcon />
            {submitting ? 'Processing…' : retrying ? `Try ${cardLabel(card)} again` : 'Pay'}
          </button>
        )}
      </div>
    </div>
  );
}
