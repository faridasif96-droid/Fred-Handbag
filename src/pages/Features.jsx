import { Link } from 'react-router-dom';
import { img, images } from '../data/images.js';
import './Features.css';

/*
 * Our Promise is the practical page: what happens after you buy (returns, warranty, repairs),
 * how each one works and what it covers. The story of the studio and how a bag is made lives on About.
 */

const FACTS = [
  { value: '30 days', label: 'to return any bag' },
  { value: '2 years', label: 'warranty on materials and hardware' },
  { value: 'For life', label: 'free repairs to our stitching' },
];

const PROMISES = [
  {
    id: 'returns',
    value: '30 days',
    title: 'Free returns',
    text: 'Changed your mind? Send any unused bag back within 30 days of delivery and we refund it to the card you paid with.',
    steps: ['Open the order in My orders and choose Start a return', 'We email a prepaid label within one business day', 'Your refund goes back to your card once the bag reaches the studio'],
    action: { to: '/account', label: 'Start a return' },
  },
  {
    id: 'warranty',
    value: '2 years',
    title: 'Warranty on materials and hardware',
    text: 'If a clasp won’t close, a zip splits or a strap fitting gives way within two years of delivery, we repair or replace it at no cost.',
    steps: ['Open Care & repairs in your account', 'Choose the bag and tell us what happened', 'We send a prepaid label, then repair or replace it, free'],
    action: { to: '/account?tab=care', label: 'Request a repair' },
  },
  {
    id: 'repairs',
    value: 'For life',
    title: 'Free stitch repairs',
    text: 'Our stitching is done by hand, and we stand behind it for as long as you own the bag. If a stitch ever loosens, we re-stitch it.',
    steps: ['Request a repair from Care & repairs', 'Send the bag with the prepaid label we email you', 'We re-stitch it by hand in Florence and send it back'],
    action: { to: '/account?tab=care', label: 'Request a repair' },
  },
];

const COVERED = [
  ['Loose or broken stitching', 'For life'],
  ['A clasp, turn-lock or zip that fails', '2 years'],
  ['Strap fittings or rings coming away', '2 years'],
  ['Edge paint cracking or peeling', '2 years'],
];

const NOT_COVERED = ['Scratches, scuffs and the patina leather gains with use', 'Water, heat or stain damage', 'Loss or theft', 'Repairs made by another workshop'];

const MATERIALS = [
  { title: 'Full-grain leather only', text: 'The strongest layer of the hide. Never split or bonded leather.' },
  { title: 'Eco-certified Tuscan tanneries', text: 'Every hide is traceable to the tannery it came from.' },
  { title: 'Made in our own studio', text: 'Cut and stitched on Via de’ Tornabuoni, never outsourced.' },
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
          <p>What we promise once a Fred bag is yours: returns, warranty and repairs, in plain words, with how to use each one.</p>
          <ul className="promise-facts">
            {FACTS.map((f) => (
              <li key={f.value}>
                <strong>{f.value}</strong>
                <span>{f.label}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="promise-hero__photo" data-reveal="zoom">
          <img src={images.homeLifestyleMobile} alt="A woman carrying the tan Artisan Carryall down a Florence street" />
        </div>
      </section>

      {/* ---------- The three promises, and how to use each ---------- */}
      <section className="promise-cards" aria-labelledby="promise-cards-title">
        <h2 id="promise-cards-title" data-reveal>
          Three promises, and how to use them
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
          <img src={img('feature-soho-tote-3.png')} alt="Brushed brass turn-lock on a black Soho Tote" loading="lazy" />
        </div>
        <div className="promise-cover__text" data-reveal style={{ '--reveal-delay': '120ms' }}>
          <h2 id="cover-title">What’s covered, and what isn’t</h2>
          <h3>Covered</h3>
          <ul className="promise-cover__list">
            {COVERED.map(([what, how]) => (
              <li key={what}>
                <span>{what}</span>
                <strong>{how}</strong>
              </li>
            ))}
          </ul>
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

      {/* ---------- Close: use a promise ---------- */}
      <section className="promise-close" aria-labelledby="promise-close-title">
        <h2 id="promise-close-title" data-reveal>
          Need to use one of these?
        </h2>
        <p data-reveal>Returns and repairs start from your orders. The studio answers every request within one business day.</p>
        <div className="promise-close__actions" data-reveal style={{ '--reveal-delay': '120ms' }}>
          <Link to="/account" className="pill pill--orange">
            Go to My orders
          </Link>
          <Link to="/help" className="pill promise-close__story">
            Help &amp; FAQ
          </Link>
        </div>
      </section>
    </div>
  );
}
