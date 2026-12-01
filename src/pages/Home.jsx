import { Link } from 'react-router-dom';
import { images, img } from '../data/images.js';
import { formatPrice, fullName, POLICY, products } from '../data/products.js';
import { delay } from '../hooks/useReveal.js';
import './Home.css';

// Short facts for the phone chips; the desktop band tells the same story at length
const STUDIO_FACTS = ['Tuscan leather', 'Stitched in Florence', 'Repairs for life'];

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
          <h1 data-reveal style={delay(80)}>
            Leather handbags, <em>made by hand in Florence.</em>
          </h1>
          <p data-reveal style={delay(160)}>
            Full-grain Tuscan leather, cut and stitched in our studio on Via de’ Tornabuoni, and made to be carried for years.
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
            <li>Made in Florence</li>
            <li>Full-grain leather</li>
            <li>2-year warranty</li>
          </ul>
        </div>
      </section>

      {/* ---------- Featured bags (same three as the Paper design) ---------- */}
      <section className="featured" aria-labelledby="featured-title">
        <header className="featured__head" data-reveal>
          <h2 id="featured-title">From the studio</h2>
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
              aria-label={`${fullName(p)}, ${formatPrice(p.price)}`}
            >
              <div className={`pick-card__img${p.pickImage ? ' pick-card__img--wide' : ''}`}>
                {p.pickImage ? (
                  <span className="pick-card__wide" style={{ '--pick-img': `url(${p.pickImage})` }} aria-hidden="true" />
                ) : (
                  <img src={p.cardImage} alt="" loading="lazy" />
                )}
                {p.badge && <span className="pick-card__badge">{p.badge}</span>}
              </div>
              <div className="pick-card__body">
                <h3>{fullName(p)}</h3>
                <span className="pick-card__price">{formatPrice(p.price)}</span>
              </div>
              <span className="pick-card__cta">
                Shop now <span aria-hidden="true">→</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* ---------- The studio: one place, one pair of hands per bag ---------- */}
      <section className="studio desktop-only" aria-labelledby="studio-title">
        <div className="studio__photo" data-reveal="left">
          <img src={img('feature-soho-tote-2.png')} alt="An artisan hand-stitching black leather in the Florence studio" loading="lazy" />
        </div>
        <div className="studio__text" data-reveal style={delay(120)}>
          <h2 id="studio-title">
            One studio on Via de’ Tornabuoni. <i>Every stitch by hand.</i>
          </h2>
          <p>
            Each Fred bag is cut from a single full-grain hide, stitched and edge-finished by hand in our Florence studio, then checked
            before it is wrapped. If a stitch ever loosens, we mend it, free, for as long as you own the bag.
          </p>
          <ul className="studio__facts">
            <li>{POLICY.leather}</li>
            <li>{POLICY.repairs}</li>
            <li>{POLICY.warranty}</li>
          </ul>
          <Link to="/promise" className="studio__link">
            Read our promise <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>

      {/* ---------- Mobile extras ---------- */}
      <section className="m-chips mobile-only" aria-label="Why Fred">
        {STUDIO_FACTS.map((f, i) => (
          <Link key={f} to="/promise" className="m-chip" data-reveal="zoom" style={delay(i * 90)}>
            {f}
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
