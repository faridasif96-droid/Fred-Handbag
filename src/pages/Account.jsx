import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { delay } from '../hooks/useReveal.js';
import { useCart } from '../context/CartContext.jsx';
import { useTheme } from '../utils/theme.js';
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
  useRepairs,
  useSaved,
  useWallet,
} from '../utils/orders.js';
import { COUNTRIES } from '../utils/countries.js';
import './Account.css';

// The account is the member's atelier: orders first, then the bags they own and their care.
const TABS = [
  { id: 'orders', label: 'My Orders' },
  { id: 'care', label: 'Care & Repairs' },
  { id: 'saved', label: 'Saved Items' },
  { id: 'addresses', label: 'Addresses' },
  { id: 'cards', label: 'Payment Methods' },
  { id: 'profile', label: 'Profile' },
  { id: 'settings', label: 'Settings' },
];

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

function ProfileCard({ profile, setProfile }) {
  const [msg, setMsg] = useState(null);
  const field = (key) => ({
    value: profile[key],
    onChange: (e) => {
      setProfile((p) => ({ ...p, [key]: e.target.value }));
      setMsg(null);
    },
  });
  const save = (e) => {
    e.preventDefault();
    saveProfile(profile);
    setMsg({ type: 'ok', text: 'Your details have been saved.' });
  };
  return (
    <form className="profile-card" onSubmit={save} data-reveal style={delay(100)}>
      <div className="profile-grid">
        <Field label="First name" id="firstName" autoComplete="given-name" {...field('firstName')} />
        <Field label="Last name" id="lastName" autoComplete="family-name" {...field('lastName')} />
        <Field label="Email address" id="email" type="email" wide autoComplete="email" {...field('email')} />
        <Field label="Phone number" id="phone" type="tel" autoComplete="tel" {...field('phone')} />
        <Field label="Date of birth" id="dob" {...field('dob')} />
      </div>
      {msg && (
        <p className={`profile-msg profile-msg--${msg.type}`} role="status">
          {msg.text}
        </p>
      )}
      <button type="submit" className="profile-save">
        Save changes
      </button>
    </form>
  );
}

function Orders({ orders }) {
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
            Track
          </span>
        </div>
        {orders.map((o) => {
          const first = o.lines[0];
          const more = o.lines.length - 1;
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
                <span className={`status status--${o.status.toLowerCase()}`}>{o.status}</span>
              </span>
              <span role="cell">
                <Link
                  to={`/account/orders/${o.number}`}
                  className="orders__link"
                  aria-label={`${o.status === 'Delivered' ? 'View' : 'Track'} order ${o.number}`}
                >
                  {o.status === 'Delivered' ? 'View order' : 'Track order'}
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

function Saved() {
  const [saved, toggle] = useSaved();
  const { add } = useCart();
  const [added, setAdded] = useState([]);
  const bags = saved.map(getProduct).filter(Boolean);
  if (!bags.length) {
    return (
      <div className="profile-card profile-card--empty" data-reveal>
        <p>
          Tap the heart on any bag to keep it here. <Link to="/collection">Browse the collection</Link>
        </p>
      </div>
    );
  }
  return (
    <ul className="saved-grid" data-reveal style={delay(100)}>
      {bags.map((p) => (
        <li key={p.slug} className="saved-card">
          <Link to={`/product/${p.slug}`} className="saved-card__img">
            <img src={colorThumb(p, p.colors[0].name).src} alt="" />
          </Link>
          <div className="saved-card__body">
            <Link to={`/product/${p.slug}`} className="saved-card__name">
              {fullName(p)}
            </Link>
            <span>{formatPrice(p.price)}</span>
          </div>
          <div className="saved-card__actions">
            <button
              type="button"
              className="saved-card__add"
              onClick={() => {
                add(p.slug, p.colors[0].name);
                setAdded((a) => [...a, p.slug]);
              }}
              aria-label={`Add ${fullName(p)} in ${p.colors[0].name} to cart`}
            >
              {added.includes(p.slug) ? `Added in ${p.colors[0].name}` : `Add to cart · ${p.colors[0].name}`}
            </button>
            <button type="button" className="saved-card__remove" onClick={() => toggle(p.slug)} aria-label={`Remove ${fullName(p)} from saved items`}>
              Remove
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}

const ADDRESS_FIELDS = [
  ['address', 'Street address', 'address-line1'],
  ['address2', 'Apt / suite (optional)', 'address-line2'],
  ['city', 'City', 'address-level2'],
  ['region', 'State / province', 'address-level1'],
  ['postcode', 'ZIP / postcode', 'postal-code'],
  ['country', 'Country', 'country-name'],
];

const REQUIRED = { address: 'street address', city: 'city', postcode: 'ZIP / postcode', country: 'country' };

function AddressEditor({ address, onSave, onCancel }) {
  const [draft, setDraft] = useState(address);
  const missing = Object.keys(REQUIRED).filter((k) => !String(draft[k] || '').trim());
  const [tried, setTried] = useState(false);
  const save = (e) => {
    e.preventDefault();
    if (missing.length) {
      setTried(true);
      document.getElementById(`${address.id}-${missing[0]}`)?.focus();
      return;
    }
    onSave(draft);
  };
  const named = missing.map((k) => REQUIRED[k]);
  return (
    <form className="list-card__form" onSubmit={save} noValidate>
      <div className="profile-grid">
        {ADDRESS_FIELDS.map(([key, label, ac], i) =>
          key === 'country' ? (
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
              autoFocus={i === 0}
              value={draft[key] || ''}
              aria-invalid={tried && missing.includes(key) ? true : undefined}
              aria-describedby={tried && missing.includes(key) ? `${address.id}-error` : undefined}
              onChange={(e) => setDraft((d) => ({ ...d, [key]: e.target.value }))}
            />
          ),
        )}
      </div>
      {tried && missing.length > 0 && (
        <p className="profile-msg profile-msg--error" role="alert" id={`${address.id}-error`}>
          Add the {named.length > 1 ? `${named.slice(0, -1).join(', ')} and ${named[named.length - 1]}` : named[0]} to save this address.
        </p>
      )}
      <div className="list-card__actions">
        <button type="submit" className="profile-save">
          Save address
        </button>
        <button type="button" className="list-card__link" onClick={onCancel}>
          Cancel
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
    setTimeout(() => document.querySelector(`[data-item="${id}"] .list-card__link`)?.focus(), 30);
  };
  return [note, show];
}

function Addresses({ profile }) {
  const [wallet, act] = useWallet();
  const [editing, setEditing] = useState(null);
  const [note, showNote] = useSavedNote();
  return (
    <ul className="list-cards" data-reveal style={delay(100)}>
      {wallet.addresses.map((a, i) => (
        <li key={a.id} className="list-card" data-item={a.id}>
          <h2>
            {a.label} {i === 0 && <span className="list-card__tag">Default</span>}
          </h2>
          {editing === a.id ? (
            <AddressEditor
              address={a}
              onCancel={() => setEditing(null)}
              onSave={(fields) => {
                act.updateAddress(a.id, fields);
                setEditing(null);
                showNote(a.id, 'Address saved.');
              }}
            />
          ) : (
            <>
              <p>
                {profile.firstName} {profile.lastName}
                {addressLines(a).map((ln) => (
                  <span key={ln}>{ln}</span>
                ))}
              </p>
              <div className="list-card__actions">
                <button type="button" className="list-card__link" onClick={() => setEditing(a.id)} aria-label={`Edit ${a.label} address`}>
                  Edit
                </button>
                {i > 0 && (
                  <button type="button" className="list-card__link" onClick={() => act.makeDefaultAddress(a.id)} aria-label={`Make ${a.label} your default address`}>
                    Make default
                  </button>
                )}
                {wallet.addresses.length > 1 && (
                  <button type="button" className="list-card__link list-card__link--quiet" onClick={() => act.removeAddress(a.id)} aria-label={`Remove ${a.label} address`}>
                    Remove
                  </button>
                )}
              </div>
              {note?.id === a.id && (
                <p className="list-card__saved" role="status">
                  {note.text}
                </p>
              )}
            </>
          )}
        </li>
      ))}
    </ul>
  );
}

const expiryDigits = (s) => s.replace(/\D/g, '').slice(0, 4);
const formatExpiryInput = (s) => {
  const d = expiryDigits(s);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
};

function ExpiryEditor({ card, onSave, onCancel }) {
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const save = (e) => {
    e.preventDefault();
    const d = expiryDigits(value);
    const mm = Number(d.slice(0, 2));
    if (d.length < 4 || mm < 1 || mm > 12) return setError('Enter the new expiry date as MM/YY.');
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

function Cards() {
  const [wallet, act] = useWallet();
  const [editing, setEditing] = useState(null);
  const [note, showNote] = useSavedNote();
  const working = wallet.cards.filter((c) => !isExpired(c.expiry));
  return (
    <ul className="list-cards" data-reveal style={delay(100)}>
      {wallet.cards.map((c, i) => {
        const expired = isExpired(c.expiry);
        // Keep at least one working card, so checkout always has one to use
        const canRemove = expired || working.length > 1;
        return (
          <li key={c.id} className={`list-card${expired ? ' is-expired' : ''}`} data-item={c.id}>
            <h2>
              {cardLabel(c)} {i === 0 && !expired && <span className="list-card__tag">Default</span>}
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
                    i > 0 && (
                      <button type="button" className="list-card__link" onClick={() => act.makeDefaultCard(c.id)} aria-label={`Make ${cardLabel(c)} your default card`}>
                        Make default
                      </button>
                    )
                  )}
                  {canRemove && (
                    <button type="button" className="list-card__link list-card__link--quiet" onClick={() => act.removeCard(c.id)} aria-label={`Remove ${cardLabel(c)}`}>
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
    </ul>
  );
}

export default function Account() {
  const [params, setParams] = useSearchParams();
  const active = TABS.find((t) => t.id === params.get('tab'))?.id || 'orders';
  const [profile, setProfile] = useState(loadProfile);
  const [orders] = useState(loadOrders);
  const [saved] = useSaved();

  const open = (id) => setParams(id === 'orders' ? {} : { tab: id }, { replace: true });
  const initials = `${profile.firstName[0] || ''}${profile.lastName[0] || ''}`.toUpperCase() || '—';
  const tab = TABS.find((t) => t.id === active);

  return (
    <div className="account">
      <aside className="account__side" data-reveal="left">
        <div className="account__user">
          <span className="account__avatar">{initials}</span>
          <h2>
            {profile.firstName} {profile.lastName ? `${profile.lastName[0]}.` : ''}
          </h2>
          <span className="account__tier">Member since 2024</span>
        </div>

        <nav className="account__nav" aria-label="Account">
          {TABS.map((t) => (
            <button key={t.id} className={t.id === active ? 'is-active' : ''} onClick={() => open(t.id)} aria-current={t.id === active ? 'page' : undefined}>
              {t.label}
              {t.id === 'saved' && saved.length > 0 && <span className="account__count">{saved.length}</span>}
            </button>
          ))}
        </nav>
      </aside>

      <div className="account__main">
        <header className="account__head" key={active}>
          <h1>{tab.label}</h1>
          <span />
        </header>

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

function Field({ label, id, wide, ...input }) {
  return (
    <div className={`pfield ${wide ? 'pfield--wide' : ''}`}>
      <label htmlFor={id}>{label}</label>
      <input id={id} {...input} />
    </div>
  );
}
