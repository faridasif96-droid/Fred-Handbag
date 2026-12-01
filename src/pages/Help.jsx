import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { fullName, POLICY, products } from '../data/products.js';
import './Help.css';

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
        <p>Outside Italy, your country’s customs may charge import duties or taxes on delivery. These are set locally, not by us.</p>
        <p>
          Once your order ships, its page in <Link to="/account">your account</Link> shows where it is.
        </p>
      </>
    ),
  },
  {
    id: 'returns',
    title: 'Returns and exchanges',
    body: (
      <p>
        {POLICY.returns} of delivery, as long as the bag is unused and in its dust bag. Open the order in{' '}
        <Link to="/account">My Orders</Link> and choose Start a return; we email a prepaid label within one business day. Refunds go back
        to the card you paid with once the bag reaches the studio.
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
          To start a repair, open <Link to="/account?tab=care">Care &amp; Repairs</Link> in your account and choose the bag. We email a
          prepaid label within one business day. <Link to="/promise">Read our promise</Link> for what’s covered.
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
    title: 'Payment',
    body: (
      <p>
        We accept Visa, Mastercard and American Express. At checkout we use the address and card saved on your account; you can choose
        another saved one, or edit them in <Link to="/account?tab=cards">Payment Methods</Link> and{' '}
        <Link to="/account?tab=addresses">Addresses</Link>. If your bank declines a card, nothing is charged.
      </p>
    ),
  },
];

export default function Help() {
  const { hash } = useLocation();
  // Links like /help#repairs open that answer and bring it into view
  useEffect(() => {
    const el = hash && document.getElementById(hash.slice(1));
    if (!el) return;
    el.open = true;
    setTimeout(() => el.scrollIntoView({ block: 'start' }), 50);
  }, [hash]);

  return (
    <div className="help">
      <header className="help__head" data-reveal>
        <h1>Help &amp; FAQ</h1>
        <p>Sizing, delivery, returns and repairs, in one place.</p>
        <nav className="help__toc" aria-label="On this page">
          {SECTIONS.map((s) => (
            <a key={s.id} href={`#${s.id}`}>
              {s.title.split(':')[0]}
            </a>
          ))}
        </nav>
      </header>
      <div className="help__list">
        {SECTIONS.map((s, i) => (
          <details key={s.id} id={s.id} className="help__item" open={i === 0} data-reveal>
            <summary>{s.title}</summary>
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
