import { Link } from 'react-router-dom';
import { CheckCircleIcon, DocIcon, ShieldIcon } from '../components/Icons.jsx';
import { images } from '../data/images.js';
import { formatPrice, products } from '../data/products.js';
import { delay } from '../hooks/useReveal.js';
import './Home.css';

const PILLARS = [
  {
    icon: ShieldIcon,
    title: 'Premium Leather',
    text: 'Full-grain leather selected for character, durability, and a soft, refined hand-feel.',
    tone: 'espresso',
  },
  {
    icon: CheckCircleIcon,
    title: 'Quality Guarantee',
    text: 'Every piece is inspected for craftsmanship and finish before it leaves our studio.',
    tone: 'navy',
  },
  {
    icon: DocIcon,
    title: 'Warranty Details',
    text: 'Comprehensive support for materials and workmanship — built for long-term ownership.',
    tone: 'chestnut',
  },
];

// The three bags shown in Paper's homepage design, in that order
const FEATURED_SLUGS = ['riviera-clutch', 'paris-crossbody', 'soho-tote'];
const FEATURED = FEATURED_SLUGS.map((slug) => products.find((p) => p.slug === slug)).filter(Boolean);

export default function Home() {
  const featured = FEATURED;

  return (
    <div className="home">
      {/* ---------- Hero (all screen sizes) ---------- */}
      <section className="hero">
        <div className="hero__media">
          <img src={images.homeHero} alt="A cream croc-embossed Fred handbag on a stone plinth" fetchpriority="high" />
        </div>
        <div className="hero__content">
          <span className="hero__eyebrow" data-reveal>
            Handcrafted in Florence
          </span>
          <h1 data-reveal style={delay(80)}>
            Elevate your everyday with <em>quiet luxury.</em>
          </h1>
          <p data-reveal style={delay(160)}>
            Premium leather, thoughtful organization and effortless style — crafted for the modern carry.
          </p>
          <div className="hero__actions" data-reveal style={delay(240)}>
            <Link to="/collection" className="pill pill--orange">
              Shop the collection
            </Link>
            <Link to="/about" className="pill hero__story">
              Our story <span aria-hidden="true">→</span>
            </Link>
          </div>
          <ul className="hero__trust" data-reveal="fade" style={delay(340)}>
            <li>Full-grain leather</li>
            <li>Hand-stitched</li>
            <li>2-year warranty</li>
          </ul>
        </div>
      </section>

      {/* ---------- Featured bags (same three as the Paper design) ---------- */}
      <section className="featured" aria-labelledby="featured-title">
        <header className="featured__head" data-reveal>
          <div>
            <span className="featured__eyebrow">Featured</span>
            <h2 id="featured-title">Handpicked for you</h2>
          </div>
          <div className="featured__actions">
            <Link to="/collection" className="featured__all">
              View all <span aria-hidden="true">→</span>
            </Link>
          </div>
        </header>
        <div className="featured__list" id="featured-list">
          {featured.map((p, i) => (
            <Link
              key={p.slug}
              to={`/product/${p.slug}`}
              className="pick-card"
              data-reveal
              style={delay(i * 110)}
              aria-label={`${p.name}, ${formatPrice(p.price)}`}
            >
              <div className={`pick-card__img${p.pickImage ? ' pick-card__img--wide' : ''}`}>
                {p.pickImage ? (
                  <span className="pick-card__wide" style={{ '--pick-img': `url(${p.pickImage})` }} aria-hidden="true" />
                ) : (
                  <img src={p.cardImage} alt="" loading="lazy" />
                )}
                <span className="pick-card__badge">{p.badge}</span>
              </div>
              <div className="pick-card__body">
                <h3>{p.shortName}</h3>
                <span className="pick-card__price">{formatPrice(p.price)}</span>
              </div>
              <span className="pick-card__cta">
                Shop now <span aria-hidden="true">→</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="home-pillars desktop-only" aria-label="Why Fred">
        {PILLARS.map(({ icon: Icon, title, text, tone }, i) => (
          <div key={title} data-reveal style={delay(i * 110)}>
          <Link to="/features" className={`home-pillar home-pillar--${tone}`}>
            <span className="home-pillar__icon">
              <Icon />
            </span>
            <h2>{title}</h2>
            <p>{text}</p>
          </Link>
          </div>
        ))}
      </section>

      {/* ---------- Mobile extras ---------- */}
      <section className="m-chips mobile-only" aria-label="Why Fred">
        {PILLARS.map((p, i) => (
          <Link key={p.title} to="/features" className="m-chip" data-reveal="zoom" style={delay(i * 90)}>
            {p.title}
          </Link>
        ))}
      </section>

      <section className="m-story mobile-only" data-reveal>
        <h2>The Art of the Handbag</h2>
        <p>
          Founded in the heart of Florence, FRED HANDBAG represents a legacy of uncompromising quality. Each piece is a
          dialogue between tradition and the contemporary woman, hand-sewn to last a lifetime.
        </p>
        <Link to="/about" className="m-story__cta">
          Our Heritage
        </Link>
      </section>

      <div
        className="m-lifestyle mobile-only bg-cover"
        style={{ backgroundImage: `url(${images.homeLifestyleMobile})` }}
        role="img"
        aria-label="Woman carrying a Fred handbag on a city street"
        data-reveal="fade"
      />
    </div>
  );
}
