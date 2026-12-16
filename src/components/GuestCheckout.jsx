import { useEffect, useRef, useState } from 'react';
import { COUNTRIES } from '../utils/countries.js';
import { NEEDS_REGION, US_STATES } from '../utils/address.js';
import { cardBrand, cardNumberError, expiryError, formatCardNumber, formatExpiryInput } from '../utils/cards.js';
import { formatPrice } from '../data/products.js';
import { arrivalRange } from './OrderTracker.jsx';

// Guest checkout: everything a first-time buyer needs to pay, on one page, with no account.
// Contact, delivery address and card, each checked as it's left and all together at Pay.
// Front-end demo: only the card's brand and last four digits are ever kept, and nothing is sent anywhere.

const DRAFT_KEY = 'fred-guest-checkout'; // this tab: typed details survive a trip back to the cart (never the card)

export const EMPTY_ADDRESS = { name: '', country: 'United States', address: '', address2: '', city: '', region: '', postcode: '' };
const EMPTY = { email: '', phone: '', ...EMPTY_ADDRESS, cardNumber: '', expiry: '', cvc: '', billingSame: true, billing: EMPTY_ADDRESS };
const CARD_FIELDS = ['cardNumber', 'expiry', 'cvc'];

/** Countries whose addresses have no postcode */
const NO_POSTCODE = ['Hong Kong SAR China', 'Hong Kong', 'United Arab Emirates', 'Qatar'];

/** Demo test cards, as payment providers publish them: one that pays and one the bank declines */
export const TEST_CARD = '4242 4242 4242 4242';
export const DECLINE_CARD = '4000 0000 0000 0002';
export const declinesInDemo = (digits) => digits === DECLINE_CARD.replace(/\s/g, '');

const readDraft = () => {
  try {
    return { ...EMPTY, ...JSON.parse(sessionStorage.getItem(DRAFT_KEY) || '{}') };
  } catch {
    return EMPTY;
  }
};
export const clearGuestDraft = () => {
  try {
    sessionStorage.removeItem(DRAFT_KEY);
  } catch {}
};

export function addressErrors(a, prefix) {
  const e = {};
  const need = (k, msg) => {
    if (!String(a[k] || '').trim()) e[prefix + k] = msg;
  };
  const nameError = {
    'billing-': 'Enter the cardholder’s name, as it appears on the card.',
    'gift-': 'Enter the recipient’s full name.',
  };
  need('name', nameError[prefix] || 'Enter the full name for delivery.');
  need('address', 'Enter the street address.');
  need('city', 'Enter the city.');
  if (NEEDS_REGION[a.country]) need('region', a.country === 'United States' ? 'Choose the state.' : `Enter the ${NEEDS_REGION[a.country]}.`);
  const pc = String(a.postcode || '').trim();
  if (!NO_POSTCODE.includes(a.country)) {
    if (!pc) e[prefix + 'postcode'] = a.country === 'United States' ? 'Enter the ZIP code.' : 'Enter the postcode.';
    else if (a.country === 'United States' && !/^\d{5}(-\d{4})?$/.test(pc)) e[prefix + 'postcode'] = 'A US ZIP code has 5 digits, like 10013.';
    else if (a.country === 'Canada' && !/^[A-Za-z]\d[A-Za-z] ?\d[A-Za-z]\d$/.test(pc)) e[prefix + 'postcode'] = 'A Canadian postal code looks like K1A 0B1.';
  }
  return e;
}

/** The delivery address as typed, in the shape an order keeps it. */
export const recipientOf = (v) => ({
  fullName: v.name.trim(),
  country: v.country,
  address: v.address.trim(),
  address2: v.address2.trim(),
  city: v.city.trim(),
  region: v.region,
  postcode: v.postcode.trim(),
  phone: v.phone.trim(),
});

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
/** Where a wallet order's receipt goes: the email typed in Contact when it's a real one, otherwise the wallet's own. */
export const walletEmail = (v) => (EMAIL_RE.test(v.email.trim()) ? v.email.trim() : WALLET_DETAILS.email);

/** Every problem in the form, by field id, in the order the fields appear. */
export function guestErrors(v) {
  const e = {};
  const email = v.email.trim();
  if (!email) e.email = 'Enter your email address.';
  else if (!EMAIL_RE.test(email)) e.email = 'Enter an email address like name@example.com.';
  const phoneDigits = v.phone.replace(/\D/g, '');
  if (v.phone.trim() && phoneDigits.length < 7) e.phone = 'This number looks too short. Include the area code, or leave it empty.';
  Object.assign(e, addressErrors(v, ''));
  const num = cardNumberError(v.cardNumber);
  if (num) e.cardNumber = num;
  const exp = expiryError(v.expiry);
  if (exp) e.expiry = exp;
  const amex = cardBrand(v.cardNumber.replace(/\D/g, '')) === 'American Express';
  const cvcLen = amex ? 4 : 3;
  if (!v.cvc) e.cvc = 'Enter the security code.';
  else if (v.cvc.length !== cvcLen) e.cvc = amex ? 'An American Express security code has 4 digits, on the front.' : 'The security code is the 3 digits on the back of the card.';
  if (!v.billingSame) Object.assign(e, addressErrors(v.billing, 'billing-'));
  return e;
}

/**
 * The guest form's state: values, which errors are showing, and a check for Pay.
 * An error shows once its field has been filled in and left, or after Pay was pressed;
 * from then on it updates as the shopper types, so a fix clears it at once.
 */
export function useGuestForm() {
  const [values, setValues] = useState(readDraft);
  const [shown, setShown] = useState({});
  useEffect(() => {
    try {
      const { cardNumber, expiry, cvc, ...keep } = values; // the card is never stored
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(keep));
    } catch {}
  }, [values]);
  const errors = guestErrors(values);
  const visible = Object.fromEntries(Object.entries(errors).filter(([k]) => shown[k]));
  return {
    values,
    errors: visible,
    set: (patch) => setValues((v) => ({ ...v, ...patch })),
    setBilling: (patch) => setValues((v) => ({ ...v, billing: { ...v.billing, ...patch } })),
    /** Leaving a field: show its problem, if it has been filled in */
    leave: (id, filled) => filled && setShown((s) => (s[id] ? s : { ...s, [id]: true })),
    /** Pay: show every problem; returns the ids with problems, in page order */
    check: () => {
      setShown(Object.fromEntries(Object.keys(errors).map((k) => [k, true])));
      return Object.keys(errors);
    },
    clearCard: () => {
      setValues((v) => ({ ...v, cardNumber: '', expiry: '', cvc: '' }));
      setShown((s) => Object.fromEntries(Object.entries(s).filter(([k]) => !CARD_FIELDS.includes(k))));
    },
  };
}

function Field({ id, label, hint, error, wide, children, ...input }) {
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;
  return (
    <div className={`pfield gfield${wide ? ' pfield--wide' : ''}`}>
      <label htmlFor={id}>{label}</label>
      {children || <input id={id} {...input} aria-invalid={error ? true : undefined} aria-describedby={describedBy} />}
      {hint && (
        <p className="gfield__hint" id={`${id}-hint`}>
          {hint}
        </p>
      )}
      {error && (
        <p className="pfield__error" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}

/** Delivery or billing address. `prefix` keeps ids unique ('' for delivery, 'billing-' for billing). */
export function AddressFields({ prefix, section, value, onChange, form, nameLabel = 'Full name' }) {
  const id = (k) => prefix + k;
  const text = (k, label, ac, extra = {}) => (
    <Field
      key={k}
      id={id(k)}
      label={label}
      autoComplete={`${section} ${ac}`}
      value={value[k]}
      error={form.errors[id(k)]}
      onChange={(e) => onChange({ [k]: e.target.value })}
      onBlur={(e) => form.leave(id(k), e.target.value.trim())}
      {...extra}
    />
  );
  const usa = value.country === 'United States';
  const regionWord = NEEDS_REGION[value.country];
  return (
    <div className="profile-grid">
      {text('name', nameLabel, 'name', { wide: true })}
      <Field id={id('country')} label="Country" wide>
        <select id={id('country')} autoComplete={`${section} country-name`} value={value.country} onChange={(e) => onChange({ country: e.target.value, region: '' })}>
          {COUNTRIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </Field>
      {text('address', 'Street address', 'address-line1', { wide: true })}
      {text('address2', 'Apt / suite (optional)', 'address-line2', { wide: true })}
      {text('city', 'City', 'address-level2')}
      {usa ? (
        <Field id={id('region')} label="State" error={form.errors[id('region')]}>
          <select
            id={id('region')}
            autoComplete={`${section} address-level1`}
            value={value.region}
            aria-invalid={form.errors[id('region')] ? true : undefined}
            aria-describedby={form.errors[id('region')] ? `${id('region')}-error` : undefined}
            onChange={(e) => {
              onChange({ region: e.target.value });
              form.leave(id('region'), true);
            }}
          >
            <option value="">Choose…</option>
            {US_STATES.map(([code, name]) => (
              <option key={code} value={code}>
                {name}
              </option>
            ))}
          </select>
        </Field>
      ) : (
        text('region', regionWord ? regionWord[0].toUpperCase() + regionWord.slice(1) : 'State / region (optional)', 'address-level1')
      )}
      {text('postcode', usa ? 'ZIP code' : NO_POSTCODE.includes(value.country) ? 'Postcode (optional)' : 'Postcode', 'postal-code', {
        inputMode: usa ? 'numeric' : undefined,
      })}
    </div>
  );
}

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
const BoltIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M13 2 4 14h7l-1 8 9-12h-7z" />
  </svg>
);

const BRANDS = ['Visa', 'Mastercard', 'American Express'];

/** Express checkout: in the live shop the device's own wallet sheet opens; here a demo sheet stands in for it. */
export const WALLETS = {
  'Apple Pay': { card: { brand: 'Apple Pay · Visa', last4: '1881' } },
  'Google Pay': { card: { brand: 'Google Pay · Mastercard', last4: '5100' } },
};
export const WALLET_DETAILS = {
  email: 'wallet.buyer@example.com',
  shipTo: { fullName: 'Sam Rivera', address: '500 Market Street', address2: '', city: 'San Francisco', region: 'CA', postcode: '94105', country: 'United States' },
};

/* With a gift, the wallet pays but the bag goes to the recipient typed in Delivery: `giftTo` is that address and what's still missing from it */
function WalletSheet({ wallet, total, onPay, onClose, submitting, giftTo, receiptTo }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    if (wallet && !d.open) d.showModal();
    if (!wallet && d.open) d.close();
  }, [wallet]);
  const ship = giftTo ? giftTo.shipTo : WALLET_DETAILS.shipTo;
  const missing = giftTo ? Object.keys(giftTo.errors) : [];
  // Back to the form, on the first part of the recipient's address that's still empty
  const fixAddress = () => {
    onClose();
    setTimeout(() => {
      const field = document.getElementById(missing[0]);
      field?.focus({ preventScroll: true });
      field?.scrollIntoView({ block: 'center' });
    }, 60);
  };
  return (
    <dialog
      ref={ref}
      className="wallet-sheet"
      aria-labelledby="wallet-title"
      // The close event arrives a moment later: ignore it if the sheet has already been opened again
      onClose={() => !ref.current.open && onClose()}
      // Escape cancels, but not while the payment is going through
      onCancel={(e) => {
        if (submitting) e.preventDefault();
      }}
    >
      {wallet && (
        <>
          {/* The sheet opens on its title, not on Pay: a stray Enter or Space can't spend $1,100 */}
          <h2 id="wallet-title" tabIndex={-1} autoFocus>
            {wallet}
          </h2>
          <p className="wallet-sheet__demo">Demo: in the live shop your device’s {wallet} sheet opens here, with your own card and address. These sample details stand in for them.</p>
          <dl>
            <div>
              <dt>Ship to</dt>
              <dd>
                {missing.length ? (
                  <>The gift’s recipient: add their address in Delivery first.</>
                ) : (
                  <>
                    {ship.fullName}, {ship.address}, {ship.city}
                    {ship.region ? `, ${ship.region}` : ''} {ship.postcode}
                    {giftTo && <span className="wallet-sheet__note">The gift’s recipient, from Delivery. {wallet} pays; the bag goes to them.</span>}
                  </>
                )}
              </dd>
            </div>
            <div>
              <dt>Receipt to</dt>
              <dd>{receiptTo}</dd>
            </div>
            <div>
              <dt>Pay with</dt>
              <dd>
                {WALLETS[wallet].card.brand.split(' · ')[1]} ending in {WALLETS[wallet].card.last4}
              </dd>
            </div>
            <div className="wallet-sheet__total">
              <dt>Total</dt>
              <dd>{formatPrice(total)}</dd>
            </div>
          </dl>
          <div className="wallet-sheet__actions">
            {missing.length ? (
              <button type="button" className="pay-card__btn" onClick={fixAddress}>
                Add the recipient’s address
              </button>
            ) : (
              <button type="button" className="pay-card__btn" onClick={onPay} disabled={submitting}>
                {submitting ? 'Processing…' : `Pay ${formatPrice(total)}`}
              </button>
            )}
            <button type="button" className="wallet-sheet__cancel" onClick={onClose} disabled={submitting}>
              Cancel
            </button>
          </div>
        </>
      )}
    </dialog>
  );
}

/** The form itself. `onSubmit` is Pay: the summary's Pay buttons submit it (form="guest-form"), so Enter in any field pays too. */
export default function GuestDetails({ form, onSubmit, onWallet, wallet, onWalletPay, onWalletClose, total, submitting, giftOptions, isGift }) {
  const v = form.values;
  const digits = v.cardNumber.replace(/\D/g, '');
  const brand = cardBrand(digits);
  const amex = brand === 'American Express';
  return (
    <form id="guest-form" className="pay-card pay-card--details guest" onSubmit={onSubmit} noValidate aria-label="Your details">
      <section className="saved" aria-labelledby="express-title">
        <span className="saved__icon">
          <BoltIcon />
        </span>
        <div className="saved__body">
          <h2 id="express-title">Express checkout</h2>
          <p className="saved__note guest__lead">Your wallet fills in your address and card, so there’s nothing to type.</p>
          <div className="express">
            {Object.keys(WALLETS).map((w) => (
              <button key={w} type="button" className={`express__btn express__btn--${w === 'Apple Pay' ? 'dark' : 'light'}`} onClick={(e) => onWallet(w, e.currentTarget)}>
                {w}
              </button>
            ))}
          </div>
          <p className="guest__or" aria-hidden="true">
            <span>or pay by card</span>
          </p>
        </div>
      </section>

      <section className="saved" aria-labelledby="contact-title">
        <span className="saved__icon">
          <MailIcon />
        </span>
        <div className="saved__body">
          <h2 id="contact-title">Contact</h2>
          <div className="profile-grid">
            <Field
              id="email"
              label="Email"
              type="email"
              wide
              autoComplete="email"
              spellCheck="false"
              hint="For your receipt and tracking link."
              value={v.email}
              error={form.errors.email}
              onChange={(e) => form.set({ email: e.target.value })}
              onBlur={(e) => form.leave('email', e.target.value.trim())}
            />
            <Field
              id="phone"
              label="Phone (optional)"
              type="tel"
              wide
              autoComplete="tel"
              hint="Only for the courier, if they can’t find the address."
              value={v.phone}
              error={form.errors.phone}
              onChange={(e) => form.set({ phone: e.target.value })}
              onBlur={(e) => form.leave('phone', e.target.value.trim())}
            />
          </div>
        </div>
      </section>

      <section className="saved" aria-labelledby="ship-title">
        <span className="saved__icon">
          <PinIcon />
        </span>
        <div className="saved__body">
          <h2 id="ship-title">Delivery</h2>
          {/* Asked first, so a gift buyer knows the address they're about to type is the recipient's */}
          {giftOptions}
          <AddressFields prefix="" section="shipping" value={v} onChange={form.set} form={form} nameLabel={isGift ? 'Recipient’s full name' : 'Full name'} />
          <p className="saved__note">Arrives {arrivalRange()} by complimentary express courier. Gift-wrapped in our signature box and dust bag.</p>
        </div>
      </section>

      <section className="saved" aria-labelledby="card-title">
        <span className="saved__icon">
          <CardIcon />
        </span>
        <div className="saved__body">
          <h2 id="card-title">Card</h2>
          <div className="profile-grid">
            <Field
              id="cardNumber"
              label="Card number"
              wide
              inputMode="numeric"
              autoComplete="cc-number"
              hint={
                <>
                  {BRANDS.map((b, i) => (
                    <span key={b}>
                      {i > 0 && ' · '}
                      {b === brand ? <strong>{b}</strong> : b}
                    </span>
                  ))}
                </>
              }
              value={v.cardNumber}
              error={form.errors.cardNumber}
              onChange={(e) => form.set({ cardNumber: formatCardNumber(e.target.value) })}
              onBlur={(e) => form.leave('cardNumber', e.target.value.trim())}
            />
            <Field
              id="expiry"
              label="Expiry date"
              inputMode="numeric"
              autoComplete="cc-exp"
              placeholder="MM/YY"
              value={v.expiry}
              error={form.errors.expiry}
              onChange={(e) => form.set({ expiry: formatExpiryInput(e.target.value) })}
              onBlur={(e) => form.leave('expiry', e.target.value.trim())}
            />
            <Field
              id="cvc"
              label="Security code"
              inputMode="numeric"
              autoComplete="cc-csc"
              hint={amex ? '4 digits on the front' : '3 digits on the back'}
              value={v.cvc}
              error={form.errors.cvc}
              onChange={(e) => form.set({ cvc: e.target.value.replace(/\D/g, '').slice(0, amex ? 4 : 3) })}
              onBlur={(e) => form.leave('cvc', e.target.value.trim())}
            />
          </div>
          <label className="guest__check">
            <input type="checkbox" checked={v.billingSame} onChange={(e) => form.set({ billingSame: e.target.checked })} />
            {isGift ? 'Billing address is the same as delivery (the recipient’s)' : 'Billing address is the same as delivery'}
          </label>
          {!v.billingSame && (
            <fieldset className="guest__billing">
              <legend>{isGift ? 'Your billing address (the card’s)' : 'Billing address'}</legend>
              <AddressFields prefix="billing-" section="billing" value={v.billing} onChange={form.setBilling} form={form} />
            </fieldset>
          )}
        </div>
      </section>
      <WalletSheet
        wallet={wallet}
        total={total}
        onPay={onWalletPay}
        onClose={onWalletClose}
        submitting={submitting}
        giftTo={isGift ? { shipTo: recipientOf(v), errors: addressErrors(v, '') } : null}
        receiptTo={walletEmail(v)}
      />
    </form>
  );
}
