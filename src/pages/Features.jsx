import { Link } from 'react-router-dom';
import { img, images } from '../data/images.js';
import { POLICY } from '../data/products.js';
import './Features.css';

/*
 * Our Promise is the practical page: what happens after you buy (returns, warranty, repairs),
 * how each one works and what it covers. The story of the studio and how a bag is made lives on About.
 */

const PROMISES = [
  {
    id: 'returns',
    value: `${POLICY.returnDays} days`,
    title: 'Free returns',
    text: 'Counted from the day it arrives. Send any unused bag back and we refund it to the card you paid with.',
    steps: ['Open the order, from My orders or the link in your receipt email, and choose Start a return', 'We email a prepaid label within one business day', 'Your refund goes back to your card once the bag reaches the studio'],
    action: { to: '/account', label: 'Choose an order to return' },
  },
  {
    // Warranty and stitch repairs work the same way, so they are one promise with two terms
    id: 'repairs',
    value: 'Stitching for life',
    title: 'Free repairs',
    text: 'Our stitching for as long as you own the bag; clasps, zips, strap fittings and edge paint for two years. Tell us, and we put it right at no cost.',
    steps: ['Open Care & repairs in your account and choose the bag', 'Send it with the prepaid label we email you', 'We repair it by hand in Florence and send it back, free'],
    action: { to: '/account?tab=care', label: 'Request a repair' },
  },
];

// Grouped by how long each is covered, so the period is said once per group
const COVERED = [
  { period: 'Covered for life', items: ['Loose or broken stitching'] },
  { period: 'Covered for 2 years', items: ['A clasp, turn-lock or zip that fails', 'Strap fittings or rings coming away', 'Edge paint cracking or peeling'] },
];

const NOT_COVERED = ['Scratches, scuffs and the patina leather gains with use', 'Water, heat or stain damage', 'Loss or theft', 'Repairs made by another workshop'];

const MATERIALS = [
  { title: 'Full-grain leather only', text: 'The strongest layer of the hide. Never split or bonded leather.' },
  { title: 'Eco-certified Tuscan tanneries', text: 'Every hide is traceable to the tannery it came from.' },
  { title: 'Waxed linen thread', text: 'A natural thread that ages with the leather instead of fraying.' },
];

export default function Features() {
  return (
    <div className="promise">
      {/* ---------- Hero ---------- */}
      <section className="promise-hero" aria-labelledby="promise-title">
        <div className="promise-hero__text" data-reveal="left">
          <h1 id="promise-title">
            Leather handbags made to last, <i>and backed if they don’t</i>
          </h1>
          <p>What we promise once a Fred bag is yours: returns and repairs, in plain words, with how to use each one.</p>
          <a href="#returns" className="pill pill--orange">
            See the promises
          </a>
        </div>
        <div className="promise-hero__photo" data-reveal="zoom">
          <img src={images.homeLifestyleMobile} alt="A woman in a long cream coat carrying a cognac croc-embossed handbag down a cobbled city street" />
        </div>
      </section>

      {/* ---------- The two promises, and how to use each ---------- */}
      <section className="promise-cards" aria-labelledby="promise-cards-title">
        <h2 id="promise-cards-title" data-reveal>
          Returns and repairs
        </h2>
        <div className="promise-cards__grid">
          {PROMISES.map((p, i) => (
            <article key={p.id} id={p.id} className="promise-card" aria-labelledby={`${p.id}-title`} data-reveal style={{ '--reveal-delay': `${i * 110}ms` }}>
              <span className="promise-card__value">{p.value}</span>
              <h3 id={`${p.id}-title`}>{p.title}</h3>
              <p>{p.text}</p>
              <ol className="promise-card__steps">
                {p.steps.map((st) => (
                  <li key={st}>{st}</li>
                ))}
              </ol>
              <Link to={p.action.to} className="promise-card__action">
                {p.action.label} <span aria-hidden="true">→</span>
              </Link>
            </article>
          ))}
        </div>
      </section>

      {/* ---------- What's covered ---------- */}
      <section className="promise-cover" aria-labelledby="cover-title">
        <div className="promise-cover__photo" data-reveal="left">
          <img src={img('feature-milano-satchel-2.png')} alt="Hands stitching black pebbled leather with waxed thread" loading="lazy" />
        </div>
        <div className="promise-cover__text" data-reveal style={{ '--reveal-delay': '120ms' }}>
          <h2 id="cover-title">What’s covered, and what isn’t</h2>
          {COVERED.map((g) => (
            <div key={g.period}>
              <h3>{g.period}</h3>
              <ul className="promise-cover__list">
                {g.items.map((what) => (
                  <li key={what}>
                    <span>{what}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <h3>Not covered</h3>
          <ul className="promise-cover__list promise-cover__list--not">
            {NOT_COVERED.map((what) => (
              <li key={what}>
                <span>{what}</span>
              </li>
            ))}
          </ul>
          <p className="promise-cover__note">
            Not sure? <Link to="/help#repairs">Repairs in Help &amp; FAQ</Link> has more, or reply to your order email and the studio will tell you.
          </p>
        </div>
      </section>

      {/* ---------- Materials, as promises (the making itself is on About) ---------- */}
      <section className="promise-materials" aria-labelledby="materials-title">
        <h2 id="materials-title" data-reveal>
          What every bag is made of
        </h2>
        <ul className="promise-materials__list">
          {MATERIALS.map((m, i) => (
            <li key={m.title} data-reveal style={{ '--reveal-delay': `${i * 100}ms` }}>
              <h3>{m.title}</h3>
              <p>{m.text}</p>
            </li>
          ))}
        </ul>
        <Link to="/about" className="promise-materials__more" data-reveal="fade">
          See how each bag is made <span aria-hidden="true">→</span>
        </Link>
      </section>

    </div>
  );
}
