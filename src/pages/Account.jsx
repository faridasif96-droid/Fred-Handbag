import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import useBagLift from '../hooks/useBagLift.js';
import { delay } from '../hooks/useReveal.js';
import useQuickAdd from '../hooks/useQuickAdd.js';
import { useCart } from '../context/CartContext.jsx';
import { useTheme } from '../utils/theme.js';
import { plural } from '../utils/plural.js';
import { colorThumb, formatPrice, fullName, getProduct, POLICY } from '../data/products.js';
import {
  addressLines,
  cardLabel,
  isExpired,
  loadOrders,
  loadProfile,
  orderDate,
  orderTotal,
  saveProfile,
  displayStatus,
  findGuestOrder,
  useCancellations,
  useRepairs,
  useReturns,
  useSaved,
  useSignedIn,
  useWallet,
} from '../utils/orders.js';
import { COUNTRIES } from '../utils/countries.js';
import { ADDRESS_FIELDS, NEEDS_REGION, REQUIRED, US_STATES } from '../utils/address.js';
import { cardBrand, cardNumberError, expiryDigits, expiryError, formatCardNumber, formatExpiryInput } from '../utils/cards.js';
import './Account.css';

// The account is the member's atelier: orders first, then the bags they own and their care.
const TABS = [
  { id: 'orders', label: 'My orders' },
  { id: 'care', label: 'Care & repairs' },
  { id: 'saved', label: 'Saved bags' },
  { id: 'addresses', label: 'Addresses' },
  { id: 'cards', label: 'Payment methods' },
  { id: 'profile', label: 'Profile' },
  { id: 'settings', label: 'Settings' },
];
// Signed out: sign in or find a guest order, plus what belongs to this browser rather than an account
const OUT_TABS = [
  { id: 'signin', label: 'Sign in' },
  { id: 'saved', label: 'Saved bags' },
  { id: 'settings', label: 'Settings' },
];

const PersonIcon = () => (
  <svg width="44%" height="44%" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
  </svg>
);

/** Signed out: the demo account is one button (a demo has no password), and a guest finds an order by email and number. */
function SignIn({ onSignIn }) {
  return (
    <>
      <section className="profile-card signin" aria-labelledby="signin-title" data-reveal style={delay(60)}>
        <div className="signin__text">
          <h2 id="signin-title">Sign in to the demo account</h2>
          <p>
            This shop is a design demo, so there’s no password. Signing in opens a sample member’s account: Alexandra’s orders, saved
            addresses and cards, and her care requests.
          </p>
        </div>
        <button type="button" className="profile-save" onClick={onSignIn}>
          Sign in with the demo account
        </button>
      </section>
      <GuestLookup />
    </>
  );
}

function GuestLookup() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [number, setNumber] = useState('');
  const [error, setError] = useState('');
  const submit = (e) => {
    e.preventDefault();
    if (!email.trim() || !number.trim()) {
      setError('Enter the email your receipt went to and the order number.');
      return;
    }
    const order = findGuestOrder(number, email);
    if (order) navigate(`/order/${order.number}`);
    else
      setError(
        'We couldn’t find an order with that number and email. The number starts with FD- and is at the top of your receipt. In this demo, orders are kept in the browser they were placed in.',
      );
  };
  const edit = (set) => (e) => {
    set(e.target.value);
    setError('');
  };
  return (
    <section className="profile-card" aria-labelledby="lookup-title" data-reveal style={delay(120)}>
      <div className="signin__text">
        <h2 id="lookup-title">Find a guest order</h2>
        <p>Checked out without an account? Track your order or start a return with the number from your receipt.</p>
      </div>
      <form className="profile-grid" onSubmit={submit} noValidate>
        <Field label="Email" id="lookup-email" type="email" autoComplete="email" value={email} onChange={edit(setEmail)} />
        <Field
          label="Order number"
          id="lookup-number"
          placeholder="FD-2026-…"
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          value={number}
          onChange={edit(setNumber)}
        />
        {error && (
          <p className="profile-msg profile-msg--error pfield--wide" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="profile-save pfield--wide">
          Find my order
        </button>
      </form>
    </section>
  );
}

const APPEARANCE = [
  { id: 'light', label: 'Light', note: 'Warm cream pages' },
  { id: 'dark', label: 'Dark', note: 'Easier on the eyes at night' },
  { id: 'system', label: 'Match device', note: 'Default: follows your phone or computer' },
];

/** Light / Dark / Match device. Applies to every page straight away and is remembered in this browser. */
function Appearance() {
  const [choice, setChoice] = useTheme();
  return (
    <section className="profile-card appearance" aria-labelledby="appearance-title" data-reveal style={delay(100)}>
      <div>
        <h2 id="appearance-title">Appearance</h2>
        <p className="appearance__lead">Choose how FRED HANDBAG looks on this device. It changes every page.</p>
      </div>
      <div className="appearance__options" role="radiogroup" aria-labelledby="appearance-title">
        {APPEARANCE.map((o) => (
          <label key={o.id} className={`appearance__option appearance__option--${o.id}${choice === o.id ? ' is-active' : ''}`}>
            <input type="radio" name="appearance" value={o.id} checked={choice === o.id} onChange={() => setChoice(o.id)} />
            <span className="appearance__swatch" aria-hidden="true">
              <span />
              <span />
            </span>
            <span className="appearance__text">
              <strong>{o.label}</strong>
              <span>{o.note}</span>
            </span>
          </label>
        ))}
      </div>
    </section>
  );
}

const DRAFT_KEY = 'fred-profile-draft'; // sessionStorage: unsaved profile edits

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const THIS_YEAR = new Date().getFullYear();
const LATEST_YEAR = THIS_YEAR - 13; // account holders are 13 or older
const daysIn = (m, y) => new Date(y || 2000, m + 1, 0).getDate(); // leap years allowed when no year yet

/** Reads the stored date of birth ("May 14, 1992", or "partial:m-d-y" while unfinished) into parts. */
function splitDob(value) {
  if (!value) return { m: '', d: '', y: '', partial: false };
  if (value.startsWith('partial:')) {
    const [m, d, y] = value.slice(8).split('-');
    return { m, d, y, partial: true };
  }
  const when = new Date(value);
  if (Number.isNaN(when.getTime())) return { m: '', d: '', y: '', partial: false };
  return { m: String(when.getMonth()), d: String(when.getDate()), y: String(when.getFullYear()), partial: false };
}

/** Month / Day / Year dropdowns, so only a real past date can be picked. */
function DobField({ value, error, onChange }) {
  const { m, d, y } = splitDob(value);
  const [note, setNote] = useState('');
  const set = (part, v) => {
    const next = { m, d, y, [part]: v };
    setNote('');
    // Keep the day valid for the month: move it to the month's last day, and say so
    if (next.m !== '' && next.d !== '') {
      const last = daysIn(Number(next.m), Number(next.y));
      if (Number(next.d) > last) {
        next.d = String(last);
        setNote(`Day changed to ${last}: ${MONTHS[next.m]}${next.y ? ` ${next.y}` : ''} has ${last} days.`);
      }
    }
    const filled = [next.m, next.d, next.y].filter((x) => x !== '').length;
    if (filled === 0) onChange('');
    else if (filled === 3) onChange(`${MONTHS[next.m]} ${next.d}, ${next.y}`);
    else onChange(`partial:${next.m}-${next.d}-${next.y}`);
  };
  const days = daysIn(m === '' ? 0 : Number(m), Number(y));
  const invalid = error ? { 'aria-invalid': true, 'aria-describedby': 'dob-error' } : {};
  return (
    <fieldset className="pfield pfield--dob">
      <legend>Date of birth (optional)</legend>
      <div className="dob-row">
        <select id="dob" aria-label="Month" autoComplete="bday-month" value={m} onChange={(e) => set('m', e.target.value)} {...invalid}>
          <option value="">Month</option>
          {MONTHS.map((name, i) => (
            <option key={name} value={String(i)}>
              {name}
            </option>
          ))}
        </select>
        <select aria-label="Day" autoComplete="bday-day" value={d} onChange={(e) => set('d', e.target.value)} {...invalid}>
          <option value="">Day</option>
          {Array.from({ length: days }, (_, i) => (
            <option key={i + 1} value={String(i + 1)}>
              {i + 1}
            </option>
          ))}
        </select>
        <select aria-label="Year" autoComplete="bday-year" value={y} onChange={(e) => set('y', e.target.value)} {...invalid}>
          <option value="">Year</option>
          {Array.from({ length: LATEST_YEAR - 1900 + 1 }, (_, i) => LATEST_YEAR - i).map((yr) => (
            <option key={yr} value={String(yr)}>
              {yr}
            </option>
          ))}
        </select>
      </div>
      <p className="pfield__note" role="status">
        {note}
      </p>
      {error && (
        <p className="pfield__error" id="dob-error">
          {error}
        </p>
      )}
    </fieldset>
  );
}

function ProfileCard({ profile, setProfile }) {
  // Edits go into a draft; the sidebar name and checkout only change once Save succeeds.
  // The draft is kept for this tab session, so switching tabs or pages doesn't lose it.
  const [draft, setDraftState] = useState(() => {
    try {
      const kept = JSON.parse(sessionStorage.getItem(DRAFT_KEY));
      if (kept) return { ...profile, ...kept };
    } catch {}
    return profile;
  });
  const setDraft = (fn) =>
    setDraftState((d) => {
      const next = fn(d);
      // Typed back to what's saved: nothing to keep
      const changed = Object.keys(next).some((k) => (next[k] ?? '') !== (profile[k] ?? ''));
      try {
        if (changed) sessionStorage.setItem(DRAFT_KEY, JSON.stringify(next));
        else sessionStorage.removeItem(DRAFT_KEY);
      } catch {}
      return next;
    });
  const clearDraft = () => {
    try {
      sessionStorage.removeItem(DRAFT_KEY);
    } catch {}
  };
  const dirty = Object.keys(draft).some((k) => (draft[k] ?? '') !== (profile[k] ?? ''));
  const discard = () => {
    clearDraft();
    setDraftState(profile);
    setErrors({});
    setMsg({ type: 'ok', text: 'Changes discarded.' });
    // The Discard button goes away, so put focus back at the top of the form
    setTimeout(() => document.getElementById('firstName')?.focus(), 0);
  };
  const [msg, setMsg] = useState(null);
  const [errors, setErrors] = useState({});
  const field = (key) => ({
    value: draft[key] ?? '',
    error: errors[key],
    onChange: (e) => {
      setDraft((p) => ({ ...p, [key]: e.target.value }));
      setMsg(null);
      if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined }));
    },
  });
  const save = (e) => {
    e.preventDefault();
    // Name and email go on the receipt, so they can't be saved empty
    const next = {};
    if (!draft.firstName?.trim()) next.firstName = 'Enter your first name.';
    if (!draft.email?.trim()) next.email = 'Enter your email address. Receipts are sent here.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim())) next.email = 'Enter an email like name@example.com.';
    // Date of birth is optional; the dropdowns only allow real dates, so just check all three were chosen
    if (splitDob(draft.dob).partial) next.dob = 'Choose the month, day and year, or leave all three empty.';
    setErrors(next);
    if (Object.keys(next).length) {
      setMsg(null);
      setTimeout(() => document.getElementById(Object.keys(next)[0])?.focus(), 0);
      return;
    }
    saveProfile(draft);
    setProfile(draft);
    clearDraft();
    setMsg({ type: 'ok', text: 'Your details have been saved.' });
  };
  return (
    <form className="profile-card" onSubmit={save} noValidate data-reveal style={delay(100)}>
      <div className="profile-grid">
        <Field label="First name" id="firstName" autoComplete="given-name" {...field('firstName')} />
        <Field label="Last name" id="lastName" autoComplete="family-name" {...field('lastName')} />
        <Field label="Email address" id="email" type="email" wide autoComplete="email" {...field('email')} />
        <Field label="Phone number" id="phone" type="tel" autoComplete="tel" {...field('phone')} />
        <DobField value={draft.dob} error={errors.dob} onChange={(v) => field('dob').onChange({ target: { value: v } })} />
      </div>
      {msg && (
        <p className={`profile-msg profile-msg--${msg.type}`} role="status">
          {msg.text}
        </p>
      )}
      {dirty && !msg && <p className="profile-msg profile-msg--pending">You have unsaved changes. They're kept until you save or discard them.</p>}
      <div className="profile-actions">
        <button type="submit" className="profile-save">
          Save changes
        </button>
        {dirty && (
          <button type="button" className="profile-discard" onClick={discard}>
            Discard changes
          </button>
        )}
      </div>
    </form>
  );
}

function Orders({ orders }) {
  const [returns] = useReturns();
  const [cancelled] = useCancellations();
  return (
    <section className="orders" data-reveal style={delay(100)} aria-label="Your orders">
      <div className="orders__table" role="table" aria-label="Your orders">
        <div className="orders__row orders__row--head" role="row">
          <span role="columnheader">Order</span>
          <span role="columnheader">Product</span>
          <span role="columnheader">Total</span>
          <span role="columnheader" className="orders__status-col">
            Status
          </span>
          <span role="columnheader" className="visually-hidden">
            Order details
          </span>
        </div>
        {orders.map((o) => {
          const first = o.lines[0];
          const more = o.lines.length - 1;
          const status = displayStatus(o, returns, cancelled);
          const done = status !== 'Preparing' && status !== 'Shipped';
          return (
            <div className="orders__row" role="row" key={o.number}>
              <span role="cell" className="orders__id">
                {o.number}
                <small>{orderDate(o)}</small>
              </span>
              <span role="cell" className="orders__product">
                <span className="orders__thumb bg-cover" style={{ backgroundImage: `url(${first.thumb})` }} />
                <span>
                  {first.name} · {first.color}
                  {more > 0 && <small> + {more} more</small>}
                </span>
              </span>
              <span role="cell" className="orders__total">
                {orderTotal(o)}
              </span>
              <span role="cell" className="orders__status-col">
                <span className={`status status--${status.toLowerCase().replace(' ', '-')}`}>{status}</span>
              </span>
              <span role="cell">
                <Link
                  to={`/account/orders/${o.number}`}
                  className="orders__link"
                  aria-label={`${done ? 'View' : 'Track'} order ${o.number}`}
                >
                  {done ? 'View order' : 'Track order'}
                </Link>
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/** The bags the member owns (delivered orders), each with its care routine and a repair request. */
function Care({ orders, email }) {
  const [repairs, request] = useRepairs();
  const owned = orders.filter((o) => o.status === 'Delivered').flatMap((o) => o.lines.map((l) => ({ ...l, order: o })));
  return (
    <div className="atelier" data-reveal style={delay(100)}>
      <p className="atelier__intro">
        {POLICY.repairs}, and a {POLICY.warranty.charAt(0).toLowerCase() + POLICY.warranty.slice(1)}. Request a repair here and we’ll send
        a prepaid label; the bag comes back to our Florence studio and home again. <Link to="/promise">How repairs work</Link>
      </p>
      {owned.length === 0 ? (
        <div className="profile-card profile-card--empty">
          <p>Your bags will appear here once they’re delivered, with care notes for each.</p>
        </div>
      ) : (
        <ul className="bag-cards">
          {owned.map((l) => {
            const product = getProduct(l.id.split('__')[0]);
            const req = repairs.find((r) => r.id === `${l.order.number}:${l.id}`);
            return (
              <li key={`${l.order.number}:${l.id}`} className="bag-card">
                <img className="bag-card__img" src={l.thumb} alt="" />
                <div className="bag-card__body">
                  <h2>
                    {l.name} <span>· {l.color}</span>
                  </h2>
                  <p className="bag-card__meta">Delivered with order {l.order.number}</p>
                  {product?.details?.care && (
                    <p className="bag-card__care">
                      <strong>Care:</strong> {product.details.care}
                    </p>
                  )}
                  {req ? (
                    <p className="bag-card__requested" role="status">
                      Repair requested. We’ll email a prepaid label to {email} within one business day.
                    </p>
                  ) : (
                    <button type="button" className="bag-card__btn" onClick={() => request(`${l.order.number}:${l.id}`)}>
                      Request a repair
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/** One saved bag. Its button uses the same quick add as the Shop page, so every tap says what happened. */
function SavedCard({ p, remove }) {
  const lift = useBagLift();
  const { color, label, quickAdd } = useQuickAdd(p);
  return (
    <li className="saved-card" data-item={p.slug} data-bag-card>
      <Link to={`/product/${p.slug}`} onClick={lift} data-bag-photo className="saved-card__img">
        <img src={colorThumb(p, color).src} alt="" />
      </Link>
      <div className="saved-card__body">
        <Link to={`/product/${p.slug}`} onClick={lift} className="saved-card__name">
          {fullName(p)}
        </Link>
        <span>
          {formatPrice(p.price)} · {color}
        </span>
      </div>
      <div className="saved-card__actions">
        <button type="button" className="saved-card__add" onClick={quickAdd}>
          <span aria-live="polite">
            {label}
            <span className="visually-hidden">: {fullName(p)}</span>
          </span>
        </button>
        <button type="button" className="saved-card__remove" onClick={remove} aria-label={`Remove ${fullName(p)} from saved items`}>
          Remove
        </button>
      </div>
    </li>
  );
}

const SAVED_REMOVED_KEY = 'fred-saved-removed';

function Saved() {
  const [saved, toggle, restore] = useSaved();
  const { add, lines } = useCart();
  const bags = saved.map(getProduct).filter(Boolean);
  // Same "Removed X. Undo" bar as addresses, cards and the cart. Like the cart, if removing emptied the list
  // it's kept for this visit (sessionStorage), so switching tabs and coming back still offers Undo.
  const [removed, setRemoved] = useState(() => {
    try {
      if (bags.length) return null; // only meaningful while the list is still empty
      const kept = JSON.parse(sessionStorage.getItem(SAVED_REMOVED_KEY));
      return kept && getProduct(kept.slug) ? kept : null;
    } catch {
      return null;
    }
  }); // { slug, index, label }
  useEffect(() => {
    try {
      if (removed && !bags.length) sessionStorage.setItem(SAVED_REMOVED_KEY, JSON.stringify(removed));
      else sessionStorage.removeItem(SAVED_REMOVED_KEY);
    } catch {
      /* storage blocked: Undo still works until the tab changes */
    }
  }, [removed, bags.length]);
  const removeBag = (p) => {
    const el = document.querySelector(`.saved-card[data-item="${p.slug}"]`);
    if (el?.dataset.leaving) return; // already fading: ignore a double click
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      setRemoved({ slug: p.slug, index: saved.indexOf(p.slug), label: fullName(p) });
      toggle(p.slug);
      setTimeout(() => document.querySelector('.undo-toast button')?.focus(), 60);
    };
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return finish();
    // Fades and shrinks a touch before leaving, like a cart line, so the card doesn't just vanish
    el.dataset.leaving = '1';
    el.animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(0.97)' }], {
      duration: 150,
      easing: 'cubic-bezier(0.23, 1, 0.32, 1)', // the site's --ease-out (WAAPI can't read CSS variables)
      fill: 'forwards',
    }).finished.then(finish, finish);
    setTimeout(finish, 400); // backstop: remove anyway if the animation never runs (a background tab)
  };
  // Rendered first in both branches below, so removing the last bag keeps the same bar (its message is announced, not remounted)
  const undo = (
    <UndoToast
      removed={removed}
      keep={!bags.length}
      onDone={() => setRemoved(null)}
      onUndo={() => {
        restore(removed.slug, removed.index);
        setRemoved(null);
        setTimeout(() => document.querySelector(`[data-item="${removed.slug}"] .saved-card__name`)?.focus(), 60);
      }}
    />
  );
  if (!bags.length) {
    return (
      <>
        {undo}
        {/* Same empty-state pattern as the cart: icon, heading, one line, one action */}
        <section className="saved-empty" data-reveal aria-labelledby="saved-empty-title">
          <span className="saved-empty__icon">
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 20.5s-7.5-4.6-9.2-9.4C1.6 7.6 3.9 4.5 7.2 4.5c2 0 3.6 1.1 4.8 2.8 1.2-1.7 2.8-2.8 4.8-2.8 3.3 0 5.6 3.1 4.4 6.6-1.7 4.8-9.2 9.4-9.2 9.4z" />
            </svg>
          </span>
          <h2 id="saved-empty-title">No saved bags yet</h2>
          <p>Tap the heart on any bag to keep it here.</p>
          <Link to="/collection" className="pill pill--orange saved-empty__cta">
            Browse the collection
          </Link>
        </section>
      </>
    );
  }
  // Read from the cart itself, so this stays right after bags are removed from the cart
  const inCart = (p) => lines.some((l) => l.slug === p.slug && l.color === p.colors[0].name);
  const missing = bags.filter((p) => !inCart(p));
  return (
    <>
    {undo}
    {bags.length > 1 && (
      <div className="saved-all">
        <p>
          {bags.length} saved bags · {formatPrice(bags.reduce((n, p) => n + p.price, 0))}
        </p>
        {missing.length ? (
          <button
            type="button"
            className="saved-card__add"
            onClick={() => {
              missing.forEach((p) => add(p.slug, p.colors[0].name));
              // The button is replaced by "View cart", so focus moves there instead of being lost
              setTimeout(() => document.querySelector('.saved-all__cart')?.focus(), 60);
            }}
          >
            {missing.length === bags.length ? 'Add all to cart' : plural(missing.length, { one: 'Add the other bag to cart', other: `Add the other ${missing.length} to cart` })}
          </button>
        ) : (
          <>
            <span className="saved-all__done">All in your cart</span>
            <Link to="/cart" className="saved-all__cart">
              View cart
            </Link>
          </>
        )}
        <span className="visually-hidden" role="status">
          {missing.length ? '' : 'All your saved bags are in your cart.'}
        </span>
      </div>
    )}
    <ul className="saved-grid" data-reveal style={delay(100)}>
      {bags.map((p) => (
        <SavedCard key={p.slug} p={p} remove={() => removeBag(p)} />
      ))}
    </ul>
    </>
  );
}


// sessionStorage: unsaved address edits, one per address ({ [id]: { isNew, draft } }),
// so switching tabs, pages or to another address never overwrites them
const ADDR_DRAFT_KEY = 'fred-address-drafts';
const readAddrDrafts = () => {
  try {
    return JSON.parse(sessionStorage.getItem(ADDR_DRAFT_KEY)) || {};
  } catch {
    return {};
  }
};
const writeAddrDraft = (id, value) => {
  try {
    const all = readAddrDrafts();
    if (value) all[id] = value;
    else delete all[id];
    if (Object.keys(all).length) sessionStorage.setItem(ADDR_DRAFT_KEY, JSON.stringify(all));
    else sessionStorage.removeItem(ADDR_DRAFT_KEY);
  } catch {}
};

function AddressEditor({ address, onSave, onCancel, isNew, defaultName = '' }) {
  // Recipient defaults to the member; change it to send to someone else
  const [original] = useState(() => ({ ...address, name: address.name || defaultName }));
  const [draft, setDraftState] = useState(() => {
    const kept = readAddrDrafts()[address.id];
    return kept ? { ...original, ...kept.draft } : original;
  });
  const setDraft = (fn) =>
    setDraftState((d) => {
      const next = fn(d);
      const changed = Object.keys(next).some((k) => (next[k] ?? '') !== (original[k] ?? ''));
      writeAddrDraft(address.id, changed ? { isNew: !!isNew, draft: next } : null);
      return next;
    });
  const dirty = Object.keys(draft).some((k) => (draft[k] ?? '') !== (original[k] ?? ''));
  const missing = Object.keys(REQUIRED).filter((k) => (k !== 'region' || NEEDS_REGION[draft.country]) && !String(draft[k] || '').trim());
  const [tried, setTried] = useState(false);
  const save = (e) => {
    e.preventDefault();
    if (missing.length) {
      setTried(true);
      document.getElementById(`${address.id}-${missing[0]}`)?.focus();
      return;
    }
    writeAddrDraft(address.id, null);
    onSave(draft);
  };
  const named = missing.map((k) => (k === 'region' ? NEEDS_REGION[draft.country] : REQUIRED[k]));
  return (
    <form className="list-card__form" onSubmit={save} noValidate>
      <div className="profile-grid">
        {isNew && (
          <Field
            label="Name this address"
            id={`${address.id}-label`}
            placeholder="Home, Work, Studio…"
            autoFocus
            value={draft.label || ''}
            onChange={(e) => setDraft((d) => ({ ...d, label: e.target.value }))}
          />
        )}
        {ADDRESS_FIELDS.map(([key, label, ac], i) =>
          key === 'region' && draft.country === 'United States' ? (
            <div key={key} className="pfield">
              <label htmlFor={`${address.id}-region`}>State</label>
              <select
                id={`${address.id}-region`}
                autoComplete={ac}
                value={draft.region || ''}
                aria-invalid={tried && missing.includes('region') ? true : undefined}
                aria-describedby={tried && missing.includes('region') ? `${address.id}-region-error` : undefined}
                onChange={(e) => setDraft((d) => ({ ...d, region: e.target.value }))}
              >
                <option value="">Choose a state</option>
                {US_STATES.map(([code, nameOf]) => (
                  <option key={code} value={code}>
                    {nameOf}
                  </option>
                ))}
              </select>
              {tried && missing.includes('region') && (
                <p className="pfield__error" id={`${address.id}-region-error`}>
                  Choose the state.
                </p>
              )}
            </div>
          ) : key === 'country' ? (
            <div key={key} className="pfield">
              <label htmlFor={`${address.id}-country`}>{label}</label>
              <select
                id={`${address.id}-country`}
                autoComplete={ac}
                value={draft.country || ''}
                onChange={(e) => setDraft((d) => ({ ...d, country: e.target.value }))}
              >
                {COUNTRIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
          ) : (
            <Field
              key={key}
              label={label}
              id={`${address.id}-${key}`}
              wide={key === 'address'}
              autoComplete={ac}
              autoFocus={!isNew && i === 0}
              value={draft[key] || ''}
              error={tried && missing.includes(key) ? `Add the ${key === 'region' ? NEEDS_REGION[draft.country] : REQUIRED[key]}.` : null}
              onChange={(e) => setDraft((d) => ({ ...d, [key]: e.target.value }))}
            />
          ),
        )}
      </div>
      {/* One missing field: its own message is enough. Several: a short summary too */}
      {tried && missing.length > 1 && (
        <p className="profile-msg profile-msg--error" role="alert">
          Add the {named.length > 1 ? `${named.slice(0, -1).join(', ')} and ${named[named.length - 1]}` : named[0]} to save this address.
        </p>
      )}
      {dirty && <p className="profile-msg profile-msg--pending">Unsaved changes are kept until you save or discard them.</p>}
      <div className="list-card__actions">
        <button type="submit" className="profile-save">
          Save address
        </button>
        <button
          type="button"
          className="list-card__link"
          onClick={() => {
            writeAddrDraft(address.id, null);
            onCancel(dirty);
          }}
        >
          {dirty ? 'Discard changes' : 'Cancel'}
        </button>
      </div>
    </form>
  );
}

/** After a save: say so, and put focus back on the item's first action. */
function useSavedNote() {
  const [note, setNote] = useState(null); // { id, text }
  const show = (id, text) => {
    setNote({ id, text });
    // Focus the card's heading (always present), so the status note is read next
    setTimeout(() => document.querySelector(`[data-item="${id}"] h2`)?.focus(), 60);
  };
  return [note, show, () => setNote(null)];
}

/**
 * "Removed X. Undo" bar, like the cart's: stays while hovered or focused, else fades after 8s.
 * `keep` stops it fading while it's the only way back (an emptied list); Saved also keeps it in sessionStorage then.
 */
function UndoToast({ removed, onUndo, onDone, keep = false }) {
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (!removed || paused || keep) return undefined;
    const t = setTimeout(onDone, 8000);
    return () => clearTimeout(t);
  }, [removed, paused, keep]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div
      className="undo-toast"
      role="status"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {removed && (
        <>
          <span>Removed {removed.label}.</span>
          {/* Named, so focus landing here says what Undo brings back */}
          <button type="button" onClick={onUndo} aria-label={`Undo: put back ${removed.label}`}>
            Undo
          </button>
        </>
      )}
    </div>
  );
}

function Addresses({ profile }) {
  const [wallet, act] = useWallet();
  // Same kind of rule as cards: one named default, which checkout uses first (addresses never expire, so it's the first)
  const defaultId = wallet.addresses[0]?.id;
  // Reopen an edit that was left unsaved (kept in sessionStorage)
  const [kept] = useState(() => {
    const all = readAddrDrafts();
    const edit = Object.keys(all).find((id) => !all[id].isNew && wallet.addresses.some((a) => a.id === id));
    const added = Object.keys(all).find((id) => all[id].isNew);
    return { edit, added: added ? all[added].draft : null };
  });
  const [editing, setEditing] = useState(kept.edit || null);
  const [note, showNote, clearNote] = useSavedNote();
  const [removed, setRemoved] = useState(null); // { item, index, label } for Undo
  const [adding, setAdding] = useState(!!kept.added);
  const [addNote, setAddNote] = useState(''); // e.g. "New address discarded." next to the Add button
  const fresh = () => ({ id: `addr-${Date.now().toString(36)}`, label: '', address: '', address2: '', city: '', region: '', postcode: '', country: 'United States' });
  const [blank, setBlank] = useState(() => (kept.added ? { ...kept.added } : fresh()));
  return (
    <>
    <ul className="list-cards" data-reveal style={delay(100)}>
      {wallet.addresses.map((a, i) => (
        <li key={a.id} className="list-card" data-item={a.id}>
          <h2 tabIndex={-1}>
            {a.label} {a.id === defaultId && <span className="list-card__tag">Default</span>}
          </h2>
          {editing === a.id ? (
            <AddressEditor
              defaultName={`${profile.firstName} ${profile.lastName}`.trim()}
              address={a}
              onCancel={(discarded) => {
                setEditing(null);
                // Say what happened and put focus back on this address (the form is gone)
                showNote(a.id, discarded ? 'Changes discarded.' : 'No changes made.');
              }}
              onSave={(fields) => {
                act.updateAddress(a.id, fields);
                setEditing(null);
                showNote(a.id, 'Address saved.');
              }}
            />
          ) : (
            <>
              <p>
                {a.name || `${profile.firstName} ${profile.lastName}`}
                {addressLines(a).map((ln) => (
                  <span key={ln}>{ln}</span>
                ))}
              </p>
              <div className="list-card__actions">
                <button type="button" className="list-card__link" onClick={() => setEditing(a.id)} aria-label={`Edit ${a.label} address`}>
                  Edit
                </button>
                {a.id !== defaultId && (
                  <button type="button" className="list-card__link" onClick={() => {
                    // Like every other action here: say what changed and keep focus on the item as it moves to the top
                    act.makeDefaultAddress(a.id);
                    showNote(a.id, `${a.label} is now your default address. Checkout will use it first.`);
                  }} aria-label={`Make ${a.label} your default address`}>
                    Make default
                  </button>
                )}
                {wallet.addresses.length > 1 && (
                  <button
                    type="button"
                    className="list-card__link list-card__link--quiet"
                    onClick={() => {
                      clearNote();
                      writeAddrDraft(a.id, null); // its kept edits go with it
                      setRemoved({ item: a, index: i, label: `the ${a.label} address` });
                      act.removeAddress(a.id);
                      setTimeout(() => document.querySelector('.undo-toast button')?.focus(), 60);
                    }}
                    aria-label={`Remove ${a.label} address`}
                  >
                    Remove
                  </button>
                )}
              </div>
              {note?.id === a.id && (
                <p className="list-card__saved" role="status">
                  {note.text}
                </p>
              )}
              {/* Edits left unsaved on this address (kept while editing another one) */}
              {readAddrDrafts()[a.id] && (
                <p className="list-card__pending">
                  Unsaved changes kept.{' '}
                  <button type="button" className="list-card__link" onClick={() => setEditing(a.id)} aria-label={`Continue editing the ${a.label} address`}>
                    Continue editing
                  </button>
                </p>
              )}
            </>
          )}
        </li>
      ))}
      <li className="list-card list-card--add">
        {adding ? (
          <>
            <h2>New address</h2>
            <AddressEditor
              defaultName={`${profile.firstName} ${profile.lastName}`.trim()}
              isNew
              address={blank}
              onCancel={(discarded) => {
                setAdding(false);
                setBlank(fresh());
                // Set after the status line is back on the page, so screen readers announce it
                if (discarded) setTimeout(() => setAddNote('New address discarded.'), 120);
                setTimeout(() => document.querySelector('.list-card__add')?.focus(), 60);
              }}
              onSave={(fields) => {
                const added = { ...fields, label: fields.label.trim() || 'Other' };
                act.addAddress(added);
                setAdding(false);
                setBlank(fresh()); // the next new address gets its own id
                showNote(added.id, 'Address added. You can choose it at checkout.');
              }}
            />
          </>
        ) : (
          <>
            <button
              type="button"
              className="list-card__add"
              onClick={() => {
                setAddNote('');
                setAdding(true);
              }}
            >
              + Add an address
            </button>
            <p className="list-card__saved list-card__saved--quiet" role="status">
              {addNote}
            </p>
          </>
        )}
      </li>
    </ul>
    <UndoToast
      removed={removed}
      onDone={() => setRemoved(null)}
      onUndo={() => {
        act.restoreAddress(removed.item, removed.index);
        setRemoved(null);
        setTimeout(() => document.querySelector(`[data-item="${removed.item.id}"] h2`)?.focus(), 60);
      }}
    />
    </>
  );
}


function ExpiryEditor({ card, onSave, onCancel }) {
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const save = (e) => {
    e.preventDefault();
    const d = expiryDigits(value);
    const mm = Number(d.slice(0, 2));
    if (d.length < 4) return setError('Enter the new expiry date as MM/YY, for example 09/29.');
    if (mm < 1 || mm > 12) return setError(`There’s no month ${d.slice(0, 2)}. Use 01 to 12 for the month.`);
    if (isExpired(formatExpiryInput(d))) return setError('That date has already passed. Check the date on your new card.');
    onSave(formatExpiryInput(d));
  };
  return (
    <form className="list-card__form list-card__form--inline" onSubmit={save} noValidate>
      <div className="pfield">
        <label htmlFor={`${card.id}-exp`}>New expiry date</label>
        <input
          id={`${card.id}-exp`}
          autoFocus
          inputMode="numeric"
          autoComplete="cc-exp"
          placeholder="MM/YY"
          value={value}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${card.id}-exp-error` : undefined}
          onChange={(e) => {
            setValue(formatExpiryInput(e.target.value));
            setError('');
          }}
        />
      </div>
      {error && (
        <p className="profile-msg profile-msg--error" id={`${card.id}-exp-error`} role="alert">
          {error}
        </p>
      )}
      <div className="list-card__actions">
        <button type="submit" className="profile-save">
          Save
        </button>
        <button type="button" className="list-card__link" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}


/** Add a card to the account. Only the brand, last four digits and expiry are kept (demo: nothing is sent). */
function CardAdder({ onAdd, onCancel }) {
  const [num, setNum] = useState('');
  const [exp, setExp] = useState('');
  const [errors, setErrors] = useState({});
  const digitsOnly = num.replace(/\D/g, '');
  const save = (e) => {
    e.preventDefault();
    const next = {};
    const numError = cardNumberError(num);
    const expError = expiryError(exp);
    if (numError) next.num = numError;
    if (expError) next.exp = expError;
    setErrors(next);
    if (Object.keys(next).length) {
      document.getElementById(next.num ? 'new-card-num' : 'new-card-exp')?.focus();
      return;
    }
    onAdd({ id: `card-${Date.now().toString(36)}`, brand: cardBrand(digitsOnly), last4: digitsOnly.slice(-4), expiry: formatExpiryInput(exp) });
  };
  return (
    <form className="list-card__form" onSubmit={save} noValidate>
      <div className="profile-grid">
        <Field
          label="Card number"
          id="new-card-num"
          wide
          autoFocus
          inputMode="numeric"
          autoComplete="cc-number"
          value={num}
          error={errors.num}
          placeholder="1234 5678 9012 3456"
          onChange={(e) =>
            // Group as typed: 4-6-5 for Amex, otherwise fours
            setNum(formatCardNumber(e.target.value))
          }
        />
        <Field
          label="Expiry date"
          id="new-card-exp"
          inputMode="numeric"
          autoComplete="cc-exp"
          placeholder="MM/YY"
          value={exp}
          error={errors.exp}
          onChange={(e) => setExp(formatExpiryInput(e.target.value))}
        />
      </div>
      <div className="list-card__actions">
        <button type="submit" className="profile-save">
          Add card
        </button>
        <button type="button" className="list-card__link" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}

function Cards() {
  const [wallet, act] = useWallet();
  const [editing, setEditing] = useState(null);
  const [note, showNote, clearNote] = useSavedNote();
  const [removed, setRemoved] = useState(null); // { item, index, label } for Undo
  const [adding, setAdding] = useState(false);
  // A card that always declines (the demo Visa 0002) doesn't count as working
  const working = wallet.cards.filter((c) => !isExpired(c.expiry) && !c.declines);
  // The default is the first card that hasn't expired: the same one checkout picks
  const defaultId = wallet.cards.find((c) => !isExpired(c.expiry))?.id;
  return (
    <>
    <ul className="list-cards" data-reveal style={delay(100)}>
      {wallet.cards.map((c, i) => {
        const expired = isExpired(c.expiry);
        // Keep at least one working card, so checkout always has one to use
        const canRemove = expired || c.declines || working.length > 1;
        return (
          <li key={c.id} className={`list-card${expired ? ' is-expired' : ''}`} data-item={c.id}>
            <h2 tabIndex={-1}>
              {cardLabel(c)} {c.id === defaultId && <span className="list-card__tag">Default</span>}
            </h2>
            {editing === c.id ? (
              <ExpiryEditor
                card={c}
                onCancel={() => setEditing(null)}
                onSave={(expiry) => {
                  act.updateExpiry(c.id, expiry);
                  setEditing(null);
                  showNote(c.id, `Card updated. It now expires ${expiry} and can be used at checkout.`);
                }}
              />
            ) : (
              <>
                <p>{expired ? `Expired ${c.expiry}. Update the date to use it at checkout.` : `Expires ${c.expiry}`}</p>
                <div className="list-card__actions">
                  {expired ? (
                    <button type="button" className="list-card__link" onClick={() => setEditing(c.id)} aria-label={`Update expiry date for ${cardLabel(c)}`}>
                      Update expiry date
                    </button>
                  ) : (
                    c.id !== defaultId && (
                      <button type="button" className="list-card__link" onClick={() => {
                        act.makeDefaultCard(c.id);
                        showNote(c.id, `${cardLabel(c)} is now your default card. Checkout will use it first.`);
                      }} aria-label={`Make ${cardLabel(c)} your default card`}>
                        Make default
                      </button>
                    )
                  )}
                  {canRemove && (
                    <button
                      type="button"
                      className="list-card__link list-card__link--quiet"
                      onClick={() => {
                        clearNote();
                        setRemoved({ item: c, index: i, label: cardLabel(c) });
                        act.removeCard(c.id);
                        setTimeout(() => document.querySelector('.undo-toast button')?.focus(), 60);
                      }}
                      aria-label={`Remove ${cardLabel(c)}`}
                    >
                      Remove
                    </button>
                  )}
                </div>
                {note?.id === c.id && (
                  <p className="list-card__saved" role="status">
                    {note.text}
                  </p>
                )}
              </>
            )}
          </li>
        );
      })}
      <li className="list-card list-card--add">
        {adding ? (
          <>
            <h2>New card</h2>
            <CardAdder
              onCancel={() => setAdding(false)}
              onAdd={(card) => {
                act.addCard(card);
                setAdding(false);
                showNote(card.id, 'Card added. You can choose it at checkout.');
              }}
            />
          </>
        ) : (
          <button type="button" className="list-card__add" onClick={() => setAdding(true)}>
            + Add a card
          </button>
        )}
      </li>
    </ul>
    <UndoToast
      removed={removed}
      onDone={() => setRemoved(null)}
      onUndo={() => {
        act.restoreCard(removed.item, removed.index);
        setRemoved(null);
        setTimeout(() => document.querySelector(`[data-item="${removed.item.id}"] h2`)?.focus(), 60);
      }}
    />
    </>
  );
}

export default function Account() {
  const [params, setParams] = useSearchParams();
  const [signedIn, setSignedIn] = useSignedIn();
  const tabs = signedIn ? TABS : OUT_TABS;
  const home = signedIn ? 'orders' : 'signin';
  // A link to a member-only section (say, Payment methods) while signed out opens the sign-in, and the section once signed in
  const active = tabs.find((t) => t.id === params.get('tab'))?.id || home;
  const [profile, setProfile] = useState(loadProfile);
  const [orders] = useState(loadOrders);
  const [saved] = useSaved();

  const open = (id) => {
    setParams(id === home ? {} : { tab: id }, { replace: true });
    // If the new section's heading is above the screen (or under the header), bring it into view
    setTimeout(() => {
      const h1 = document.querySelector('.account__head h1');
      const header = document.querySelector('.site-header')?.getBoundingClientRect().bottom || 0;
      if (h1 && h1.getBoundingClientRect().top < header) h1.scrollIntoView({ block: 'start' });
    }, 30);
  };

  // Phone: keep the current tab in view inside the swipeable row
  useEffect(() => {
    const nav = document.querySelector('.account__nav');
    const pill = nav?.querySelector('.is-active');
    if (!nav || !pill || nav.scrollWidth <= nav.clientWidth) return;
    // Scroll the row (not the page) so the current pill sits just inside the 24px gutter
    nav.scrollTo({ left: Math.max(0, pill.offsetLeft - nav.offsetLeft - 24) });
  }, [active]);
  const initials = `${profile.firstName[0] || ''}${profile.lastName[0] || ''}`.toUpperCase() || '—';
  const tab = tabs.find((t) => t.id === active);
  // Signing in or out changes the whole page, so the heading takes focus and says where you are
  const switchTo = (on) => {
    setSignedIn(on);
    if (!on) setParams({}, { replace: true });
    setTimeout(() => document.querySelector('.account__head h1')?.focus(), 60);
  };

  return (
    <div className="account">
      <aside className="account__side" data-reveal="left">
        <div className="account__user">
          {signedIn ? (
            <>
              <span className="account__avatar">{initials}</span>
              <h2>
                {profile.firstName} {profile.lastName ? `${profile.lastName[0]}.` : ''}
              </h2>
              <span className="account__tier">Member since 2024</span>
              <button type="button" className="account__signout" onClick={() => switchTo(false)}>
                Sign out
              </button>
            </>
          ) : (
            <>
              <span className="account__avatar account__avatar--out">
                <PersonIcon />
              </span>
              <h2>Welcome</h2>
              <span className="account__tier account__tier--out">Not signed in</span>
            </>
          )}
        </div>

        <nav className="account__nav" aria-label="Account">
          {tabs.map((t) => (
            <button key={t.id} className={t.id === active ? 'is-active' : ''} onClick={() => open(t.id)} aria-current={t.id === active ? 'page' : undefined}>
              <span>{t.label}</span>
              {t.id === 'saved' && saved.length > 0 && <span className="account__count">{saved.length}</span>}
            </button>
          ))}
        </nav>
      </aside>

      <div className="account__main">
        <header className="account__head" key={active}>
          <h1 tabIndex={-1}>{tab.label}</h1>
          <span />
        </header>

        {active === 'signin' && <SignIn onSignIn={() => switchTo(true)} />}
        {active === 'orders' && <Orders orders={orders} />}
        {active === 'care' && <Care orders={orders} email={profile.email} />}
        {active === 'saved' && <Saved />}
        {active === 'addresses' && <Addresses profile={profile} />}
        {active === 'cards' && <Cards />}
        {active === 'profile' && <ProfileCard profile={profile} setProfile={setProfile} />}
        {active === 'settings' && (
          <>
            <Appearance />
          </>
        )}
      </div>
    </div>
  );
}

function Field({ label, id, wide, error, ...input }) {
  return (
    <div className={`pfield ${wide ? 'pfield--wide' : ''}`}>
      <label htmlFor={id}>{label}</label>
      <input id={id} {...input} {...(error ? { 'aria-invalid': true, 'aria-describedby': `${id}-error` } : {})} />
      {error && (
        <p className="pfield__error" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}
