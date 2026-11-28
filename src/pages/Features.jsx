import { Link } from 'react-router-dom';
import { img, images } from '../data/images.js';
import './Features.css';

const FACTS = [
  { value: '30 days', label: 'to return any bag' },
  { value: '2 years', label: 'warranty on materials and hardware' },
  { value: 'For life', label: 'free repairs to our stitching' },
];

const CHAPTERS = [
  {
    id: 'leather',
    eyebrow: 'No. 01 · The leather',
    title: 'Full-grain leather from Tuscan tanneries',
    image: images.featureLeather,
    imageAlt: 'Close-up of tan full-grain leather on an Artisan Carryall',
    text: 'Our hides come from eco-certified tanneries in Tuscany, and we keep the full grain, the strongest layer of the leather. It starts soft and supple, wears in rather than out, and develops its own patina.',
    points: ['Eco-certified Tuscan tanneries', 'Full grain kept for strength', 'A patina that is yours alone'],
  },
  {
    id: 'quality',
    eyebrow: 'No. 02 · The making',
    title: 'Stitched by hand, guaranteed for life',
    image: img('feature-soho-tote-2.png'),
    imageAlt: 'An artisan hand-stitching black leather in the Florence studio',
    text: 'Every bag is stitched by hand in our Florence studio. If a stitch ever comes loose, we repair it free, for as long as you own the bag. And if it isn’t right for you, send it back within 30 days.',
    points: ['Hand-finished in Florence', 'Free stitch repairs for life', 'Hassle-free returns within 30 days'],
  },
  {
    id: 'warranty',
    eyebrow: 'No. 03 · The warranty',
    title: 'Two years of cover on every clasp and buckle',
    image: img('feature-soho-tote-3.png'),
    imageAlt: 'Brushed brass turn-lock on a black Soho Tote',
    text: 'Our warranty covers any defect in materials or hardware for two years from delivery. If a clasp, zip or strap fitting fails, we repair or replace it at no cost.',
    steps: ['Keep your order number', 'Email our care team with a photo', 'We repair or replace it, free'],
  },
];

export default function Features() {
  return (
    <div className="promise">
      <section className="promise-hero" aria-labelledby="promise-title">
        <div className="promise-hero__text" data-reveal="left">
          <span className="promise__eyebrow">Our Promise</span>
          <h1 id="promise-title">
            Leather handbags made to last, <i>and backed if they don’t</i>
          </h1>
          <p>Every Fred bag is cut from full-grain Tuscan leather and stitched by hand in Florence. Here is what we promise once it’s yours.</p>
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

      {CHAPTERS.map((c, i) => (
        <section key={c.id} id={c.id} className={`promise-ch${i % 2 ? ' promise-ch--reverse' : ''}`} aria-labelledby={`${c.id}-title`}>
          <div className="promise-ch__photo" data-reveal={i % 2 ? 'right' : 'left'}>
            <img src={c.image} alt={c.imageAlt} loading="lazy" />
          </div>
          <div className="promise-ch__text" data-reveal style={{ '--reveal-delay': '120ms' }}>
            <span className="promise__eyebrow">{c.eyebrow}</span>
            <h2 id={`${c.id}-title`}>{c.title}</h2>
            <p>{c.text}</p>
            {c.points && (
              <ul className="promise-ch__points">
                {c.points.map((pt) => (
                  <li key={pt}>{pt}</li>
                ))}
              </ul>
            )}
            {c.steps && (
              <ol className="promise-ch__steps">
                {c.steps.map((st) => (
                  <li key={st}>{st}</li>
                ))}
              </ol>
            )}
          </div>
        </section>
      ))}

      <section className="promise-close" aria-labelledby="promise-close-title">
        <h2 id="promise-close-title" data-reveal>
          Find the bag you’ll keep for <i>years</i>
        </h2>
        <div className="promise-close__actions" data-reveal style={{ '--reveal-delay': '120ms' }}>
          <Link to="/collection" className="pill pill--orange">
            Shop the collection
          </Link>
          <Link to="/about" className="pill promise-close__story">
            Read our story
          </Link>
        </div>
      </section>
    </div>
  );
}
