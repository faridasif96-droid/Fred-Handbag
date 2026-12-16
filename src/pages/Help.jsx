import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { fullName, POLICY, products } from '../data/products.js';
import './Help.css';
import { plural } from '../utils/plural.js';

// Answers people need before and after buying, built from the same data and policies the rest of the site uses.
const SECTIONS = [
  {
    id: 'sizing',
    title: 'Sizing: what fits in each bag',
    body: (
      <>
        <p>Measurements are width × height × depth. Each bag’s page also shows the 360° view and a size guide.</p>
        <table className="help__sizes">
          <thead>
            <tr>
              <th scope="col">Bag</th>
              <th scope="col">Size and carry</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.slug}>
                <th scope="row">
                  <Link to={`/product/${p.slug}`}>{fullName(p)}</Link>
                </th>
                <td>{p.details?.dimensions}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </>
    ),
  },
  {
    id: 'shipping',
    title: 'Shipping and delivery',
    body: (
      <>
        <p>
          {POLICY.shipping}. Every order is gift-wrapped in our signature box and dust bag and sent by express courier from our Florence
          studio, usually arriving in 2–4 business days.
        </p>
        <p>{POLICY.duties}</p>
        <p>
          To see where it is, open the order from the link in your receipt email, or from <Link to="/account">My orders</Link> if you
          signed in. Checked out as a guest and lost the email? <Link to="/account">Find a guest order</Link> with your email and order
          number.
        </p>
      </>
    ),
  },
  {
    id: 'gifts',
    title: 'Sending a bag as a gift',
    body: (
      <>
        <p>
          At checkout, tick <strong>This is a gift</strong> before the delivery address. You can add a message, printed on a card inside
          the box, and leave prices off the packing slip (they’re left off unless you choose otherwise). Every order is gift-wrapped in our
          signature box and dust bag.
        </p>
        <p>
          Duties and taxes are included in the price, so nothing is due when it arrives. Your card’s billing address is asked for
          separately, since the bag goes to someone else. Returns and repairs go through the order, from your receipt email, so the
          person you gave it to can ask you to start one.
        </p>
      </>
    ),
  },
  {
    id: 'returns',
    title: 'Returns and exchanges',
    body: (
      <p>
        {POLICY.returns} of delivery, as long as the bag is unused and in its dust bag. Open the order from your receipt email (or{' '}
        <Link to="/account">My orders</Link>, if you signed in) and choose Start a return; we email a prepaid label within one business
        day. Refunds go back to the card you paid with once the bag reaches the studio. For another colour, return the bag and order the
        one you’d like.
      </p>
    ),
  },
  {
    id: 'repairs',
    title: 'Warranty and repairs',
    body: (
      <>
        <p>
          Every bag has a {POLICY.warranty.charAt(0).toLowerCase() + POLICY.warranty.slice(1)}, and {POLICY.repairs.charAt(0).toLowerCase() + POLICY.repairs.slice(1)}.
        </p>
        <p>
          To start a repair, reply to any order email and tell us what needs mending, or, if you signed in, choose the bag in{' '}
          <Link to="/account?tab=care">Care &amp; repairs</Link>. We email a prepaid label within one business day.{' '}
          <Link to="/promise">Read our promise</Link> for what’s covered.
        </p>
      </>
    ),
  },
  {
    id: 'care',
    title: 'Caring for full-grain leather',
    body: (
      <>
        <p>
          Wipe with a soft, dry cloth. Condition every six months. Keep the bag in its dust bag, out of direct sun, stuffed with paper so it
          holds its shape. Full-grain leather darkens and softens with use; that patina is yours.
        </p>
        <p>Each bag’s page lists the care for its own leather and lining.</p>
      </>
    ),
  },
  {
    id: 'payment',
    title: 'Payment and declined cards',
    body: (
      <>
        <p>
          We accept Visa, Mastercard and American Express, plus Apple Pay and Google Pay. You don’t need an account: enter your card at
          checkout, or sign in to use the cards and addresses saved on your account.
        </p>
        <p>
          <strong>If a card is declined:</strong> nothing is charged and your order stays in checkout. You can:
        </p>
        <ul className="help__steps">
          <li>Choose Enter another card in the message and type a different one, or pay with a wallet.</li>
          <li>Check the card number, expiry date and security code; everything else you typed is kept.</li>
          <li>If you signed in, pay with another saved card in one tap, right in the message.</li>
          <li>Ask your bank: they sometimes hold a large first purchase, and their app or a quick call usually clears it.</li>
        </ul>
      </>
    ),
  },
];

// Words people might type for each answer, so the filter finds it
const KEYWORDS = {
  sizing: 'size sizing dimensions measurements fit phone strap drop handle cm inches width height depth',
  shipping: 'shipping delivery courier express track tracking country countries duties customs tax gift wrap box',
  gifts: 'gift gifts present message card note recipient packing slip prices hide wrap wrapping birthday',
  returns: 'return returns refund exchange money back 30 days label',
  repairs: 'warranty repair repairs stitch broken clasp zip strap hardware fix guarantee edge edges paint peeling cracking',
  care: 'care clean cleaning leather condition patina water sun storage dust bag',
  payment: 'payment pay card visa mastercard amex american express declined charged billing address',
};

/** Marks every searched word that appears in a title. */
function highlight(text, allWords) {
  const words = allWords.filter((w) => w.length > 1); // single letters would mark half the title
  if (!words.length) return text;
  const escaped = words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const parts = text.split(new RegExp(`(${escaped.join('|')})`, 'gi'));
  if (parts.length === 1) return text;
  return parts.map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part));
}

export default function Help() {
  const { hash } = useLocation();
  const navigate = useNavigate();
  const chipJump = useRef(null); // a topic chip already opened and scrolled to this answer
  const [q, setQ] = useState('');
  const [opened, setOpened] = useState(() => new Set([SECTIONS[0].id])); // answers open while not searching
  const query = q.trim().toLowerCase();
  // Every word has to match somewhere, so "edge paint" or "return label" work, not just exact phrases
  const words = query.split(/\s+/).filter(Boolean);
  const shown = SECTIONS.filter((s) => {
    const hay = `${s.title} ${KEYWORDS[s.id] || ''}`.toLowerCase();
    return words.every((w) => hay.includes(w));
  });
  // Links like /help#repairs open that answer and bring it into view
  useEffect(() => {
    const el = hash && document.getElementById(hash.slice(1));
    if (!el) return;
    // The chip's own click handler did the scrolling; don't scroll a second time
    if (chipJump.current === el.id) {
      chipJump.current = null;
      return;
    }
    el.open = true;
    setOpened((prev) => new Set(prev).add(el.id));
    setTimeout(() => el.scrollIntoView({ block: 'start' }), 50);
  }, [hash]);

  return (
    <div className="help">
      <header className="help__head" data-reveal>
        <h1>Help &amp; FAQ</h1>
        <p>Sizing, delivery, returns and repairs, in one place.</p>
        <nav className="help__toc" aria-label="On this page">
          {/* All topics when not searching, or when a search finds nothing (tapping one clears it).
              While a search has results, the answers below are the list, so the chips step aside. */}
          {(!query || !shown.length) &&
            SECTIONS.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                onClick={(e) => {
                  // Every topic link opens its answer and scrolls to it ourselves (clearing any search):
                  // if the address already ends in #this-topic, the browser wouldn't reopen or scroll on its own
                  e.preventDefault();
                  setQ('');
                  setOpened((prev) => new Set(prev).add(s.id));
                  // Through the router, so its idea of the address matches the address bar
                  chipJump.current = s.id;
                  navigate({ hash: `#${s.id}` }, { replace: true });
                  setTimeout(() => {
                    chipJump.current = null; // done; later hash links scroll as normal
                    const answer = document.getElementById(s.id);
                    if (answer) answer.open = true;
                    answer?.scrollIntoView({ block: 'start' });
                    // Keyboard and screen-reader users land on the answer too, not just the page
                    answer?.querySelector('summary')?.focus({ preventScroll: true });
                  }, 60);
                }}
              >
                {s.title.split(':')[0]}
              </a>
            ))}
        </nav>
      </header>
      <div className="help__search">
        <label htmlFor="help-q">Search help</label>
        <input id="help-q" type="search" placeholder="Try “returns”, “strap” or “declined”" value={q} onChange={(e) => setQ(e.target.value)} />
        {/* Always on the page, so screen readers announce the count as soon as it appears */}
        <div className="help__statusrow">
          <p role="status" className="help__status">
            {query &&
              (shown.length
                ? `${shown.length} ${plural(shown.length, { one: 'answer', other: 'answers' })} for “${q.trim()}”.`
                : `Nothing for “${q.trim()}”. Try another word, or pick a topic above.`)}
          </p>
          {/* Outside the live region, so screen readers hear only the count */}
          {query && (
            <button
              type="button"
              className="help__clear"
              onClick={() => {
                setQ('');
                document.getElementById('help-q')?.focus();
              }}
            >
              Clear search
            </button>
          )}
        </div>
      </div>
      {/* While searching every match opens at once: no animation then (see Help.css) */}
      <div className={`help__list${query ? ' is-searching' : ''}`}>
        {shown.map((s, i) => (
          <details
            key={s.id}
            id={s.id}
            className="help__item"
            open={query ? true : opened.has(s.id)}
            // Remember what the shopper opened, so clearing a search puts things back as they were
            onToggle={(e) => {
              if (query) return;
              const isOpen = e.currentTarget.open;
              setOpened((prev) => {
                if (prev.has(s.id) === isOpen) return prev;
                const next = new Set(prev);
                if (isOpen) next.add(s.id);
                else next.delete(s.id);
                return next;
              });
            }}
            data-reveal
          >
            <summary>
              {/* One wrapper so a highlighted word stays inside the question, not spread across the row */}
              <span className="help__q">{highlight(s.title, words)}</span>
              {/* Matched on a word that isn't in the title: say which, so it's clear why it's here */}
              {(() => {
                const extra = words.filter((w) => w.length > 1 && !s.title.toLowerCase().includes(w));
                return extra.length ? <span className="help__match">Matches “{extra.join(' ')}”</span> : null;
              })()}
            </summary>
            <div className="help__body">{s.body}</div>
          </details>
        ))}
      </div>
      <p className="help__more">
        Still need help? Reply to any order email and the studio will get back to you. Orders, returns and repairs are also in{' '}
        <Link to="/account">your account</Link>.
      </p>
    </div>
  );
}
