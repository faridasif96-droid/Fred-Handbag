import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { images } from '../data/images.js';
import { delay } from '../hooks/useReveal.js';
import { useTheme } from '../utils/theme.js';
import './Account.css';

const NAV = ['My Profile', 'My Orders', 'Saved Items', 'Payment Methods', 'Addresses', 'Settings'];

const ORDERS = [
  {
    id: '#FD-2026-9182',
    name: 'Artisan Carryall - Espresso',
    thumb: images.orderThumbs.carryall,
    slug: 'artisan-carryall',
    total: '$1,250',
    status: 'Delivered',
  },
  {
    id: '#FD-2026-8841',
    name: 'Monaco Hobo - Tan',
    thumb: images.orderThumbs.hobo,
    slug: 'monaco-hobo',
    total: '$980',
    status: 'Processing',
  },
];

const PLACEHOLDER = {
  'Saved Items': 'Pieces you save while browsing will be kept here.',
  'Payment Methods': 'Saved cards will appear here once you check out.',
  Addresses: 'Your shipping and billing addresses will appear here.',
};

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
      <p className="appearance__more">Email preferences and privacy settings will appear here.</p>
    </section>
  );
}

const INVITE_LINK = 'https://fredhandbag.com/invite/ALEXANDRA50';

const INITIAL = {
  firstName: 'Alexandra',
  lastName: 'Mendes',
  email: 'alexandra.mendes@example.com',
  phone: '+1 (555) 012-3456',
  dob: 'May 14, 1992',
};

export default function Account() {
  const [active, setActive] = useState('My Profile');
  const [profile, setProfile] = useState(INITIAL);
  const [pw, setPw] = useState({ current: '', next: '', confirm: '' });
  const [msg, setMsg] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return undefined;
    const t = setTimeout(() => setCopied(false), 2200);
    return () => clearTimeout(t);
  }, [copied]);

  const copyInvite = async () => {
    try {
      await navigator.clipboard.writeText(INVITE_LINK);
    } catch {
      /* clipboard blocked — still show the link below */
    }
    setCopied(true);
  };

  const field = (key) => ({
    value: profile[key],
    onChange: (e) => {
      setProfile((p) => ({ ...p, [key]: e.target.value }));
      setMsg(null);
    },
  });

  const save = (e) => {
    e.preventDefault();
    if (pw.next || pw.confirm) {
      if (pw.next.length < 8) return setMsg({ type: 'error', text: 'New password must be at least 8 characters.' });
      if (pw.next !== pw.confirm) return setMsg({ type: 'error', text: 'New passwords do not match.' });
      if (!pw.current) return setMsg({ type: 'error', text: 'Enter your current password to change it.' });
    }
    setPw({ current: '', next: '', confirm: '' });
    setMsg({ type: 'ok', text: 'Your changes have been saved.' });
  };

  const initials = `${profile.firstName[0] || ''}${profile.lastName[0] || ''}`.toUpperCase() || '—';
  const showOrders = active === 'My Profile' || active === 'My Orders';

  return (
    <div className="account">
      <aside className="account__side" data-reveal="left">
        <div className="account__user">
          <span className="account__avatar">{initials}</span>
          <h2>
            {profile.firstName} {profile.lastName ? `${profile.lastName[0]}.` : ''}
          </h2>
          <span className="account__tier">Gold Member</span>
        </div>
        <div className="account__points">
          <div>
            <span>1240 / 2000 PTS</span>
            <span className="account__points-next">760 TO PLATINUM</span>
          </div>
          <div className="account__bar" role="progressbar" aria-valuenow={1240} aria-valuemin={0} aria-valuemax={2000}>
            <span className="account__bar-fill" style={{ width: '62%' }} />
          </div>
        </div>

        <nav className="account__nav" aria-label="Account">
          {NAV.map((n) => (
            <button
              key={n}
              className={n === active ? 'is-active' : ''}
              onClick={() => {
                setActive(n);
                setMsg(null);
              }}
              aria-current={n === active ? 'page' : undefined}
            >
              {n}
            </button>
          ))}
        </nav>

        <div className="account__refer">
          <h3>Refer a Friend</h3>
          <p>Give $50, get $50 on your next Artisan handbag.</p>
          <button type="button" onClick={copyInvite}>
            {copied ? 'Link copied ✓' : 'Get My Invite Link →'}
          </button>
          {copied && (
            <span className="account__invite" role="status">
              {INVITE_LINK}
            </span>
          )}
        </div>
      </aside>

      <div className="account__main">
        <header className="account__head" key={active}>
          <h1>{active}</h1>
          <span />
        </header>

        {active === 'My Profile' ? (
          <form className="profile-card" onSubmit={save} data-reveal style={delay(100)}>
            <div className="profile-grid">
              <Field label="First Name" id="firstName" {...field('firstName')} />
              <Field label="Last Name" id="lastName" {...field('lastName')} />
              <Field label="Email Address" id="email" type="email" wide {...field('email')} />
              <Field label="Phone Number" id="phone" type="tel" {...field('phone')} />
              <Field label="Date of Birth" id="dob" {...field('dob')} />
            </div>
            <hr />
            <h2>Change Password</h2>
            <div className="profile-grid">
              <Field
                label="Current Password"
                id="pw-current"
                type="password"
                wide
                placeholder="••••••••••••"
                autoComplete="current-password"
                value={pw.current}
                onChange={(e) => setPw((p) => ({ ...p, current: e.target.value }))}
              />
              <Field
                label="New Password"
                id="pw-new"
                type="password"
                placeholder="At least 8 characters"
                autoComplete="new-password"
                value={pw.next}
                onChange={(e) => setPw((p) => ({ ...p, next: e.target.value }))}
              />
              <Field
                label="Confirm Password"
                id="pw-confirm"
                type="password"
                placeholder="Must match new password"
                autoComplete="new-password"
                value={pw.confirm}
                onChange={(e) => setPw((p) => ({ ...p, confirm: e.target.value }))}
              />
            </div>
            {msg && (
              <p className={`profile-msg profile-msg--${msg.type}`} role="status">
                {msg.text}
              </p>
            )}
            <button type="submit" className="profile-save">
              Save Changes
            </button>
          </form>
        ) : active === 'Settings' ? (
          <Appearance />
        ) : active === 'My Orders' ? null : (
          <div className="profile-card profile-card--empty" data-reveal>
            <p>{PLACEHOLDER[active]}</p>
          </div>
        )}

        {showOrders && (
        <section className="orders" data-reveal style={delay(150)}>
          <header>
            <h2>{active === 'My Orders' ? 'All Orders' : 'Recent Orders'}</h2>
            {active !== 'My Orders' && (
              <button type="button" onClick={() => setActive('My Orders')}>
                View All Orders →
              </button>
            )}
          </header>
          <div className="orders__table" role="table" aria-label="Recent orders">
            <div className="orders__row orders__row--head" role="row">
              <span role="columnheader">Order #</span>
              <span role="columnheader">Product</span>
              <span role="columnheader">Total</span>
              <span role="columnheader" className="orders__status-col">
                Status
              </span>
              <span role="columnheader" aria-hidden="true" />
            </div>
            {ORDERS.map((o) => (
              <div className="orders__row" role="row" key={o.id}>
                <span role="cell" className="orders__id">
                  {o.id}
                </span>
                <span role="cell" className="orders__product">
                  <span className="orders__thumb bg-cover" style={{ backgroundImage: `url(${o.thumb})` }} />
                  {o.name}
                </span>
                <span role="cell" className="orders__total">
                  {o.total}
                </span>
                <span role="cell" className="orders__status-col">
                  <span className={`status status--${o.status.toLowerCase()}`}>{o.status}</span>
                </span>
                <span role="cell">
                  <Link to={`/product/${o.slug}`} className="orders__link">
                    View Details
                  </Link>
                </span>
              </div>
            ))}
          </div>
        </section>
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
