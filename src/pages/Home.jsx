import { Link } from 'react-router-dom';
import useBagLift from '../hooks/useBagLift.js';
import { images, img } from '../data/images.js';
import { formatPrice, fullName, POLICY, products } from '../data/products.js';
import { delay } from '../hooks/useReveal.js';
import './Home.css';

// The three bags shown in Paper's homepage design, in that order
const FEATURED_SLUGS = ['riviera-clutch', 'paris-crossbody', 'soho-tote'];
const FEATURED = FEATURED_SLUGS.map((slug) => products.find((p) => p.slug === slug)).filter(Boolean);

// The range size in words, read from the catalogue so the hero never goes stale
const WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];
const RANGE = WORDS[products.length] || String(products.length);

export default function Home() {
  const lift = useBagLift();
  const featured = FEATURED;

  return (
    <div className="home">
      {/* ---------- Hero (all screen sizes) ---------- */}
      <section className="hero">
        <div className="hero__media">
          <img src={images.homeHero} alt="A cream pebbled-leather Fred handbag with a croc-embossed flap and handle on a stone plinth" fetchpriority="high" />
        </div>
        <div className="hero__content">
          {/* No fade on the headline: it's the first thing to read and the page's largest text, so it shows at once */}
          <h1>
            Leather handbags, <em>made by hand in Florence.</em>
          </h1>
          <p data-reveal style={delay(160)}>
            {RANGE} bags in full-grain Tuscan leather, each made to be carried for years.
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
            {/* Different from the studio band's facts below, so nothing is said twice */}
            <li>Gift-wrapped as standard</li>
            <li>{POLICY.shippingShort}</li>
            <li>{POLICY.returnsShort}</li>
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
              onClick={lift}
              className="pick-card"
              data-reveal
              style={delay(i * 110)}
              aria-label={`${fullName(p)}, ${formatPrice(p.price)}`}
            >
              <div className={`pick-card__img${p.pickImage ? ' pick-card__img--wide' : ''}`} data-bag-photo>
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

      {/* ---------- The material: full-grain leather and the patina it earns (the studio band below covers the stitching) ---------- */}
      <section className="material" aria-labelledby="material-title">
        <div className="material__frame" data-reveal>
          <img src={img('leather-texture.png')} alt="Close-up of full-grain brown leather, its natural grain and creases showing" loading="lazy" />
          <div className="material__text">
            <h2 id="material-title">A patina of its own.</h2>
            <p>Full-grain hides keep their natural surface, so every bag softens and darkens with the years you carry it.</p>
            <Link to="/help#care" className="material__link">
              How to care for it <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* ---------- The studio: one place, one pair of hands per bag ---------- */}
      {/* Same on every screen size: phones get the stacked version (Home.css) */}
      <section className="studio" aria-labelledby="studio-title">
        <div className="studio__photo" data-reveal="left">
          <img src={img('feature-soho-tote-2.png')} alt="An artisan hand-stitching black leather in the Florence studio" loading="lazy" />
        </div>
        <div className="studio__text" data-reveal style={delay(120)}>
          <h2 id="studio-title">
            One studio on Via de’ Tornabuoni. Every stitch by hand.
          </h2>
          <p>
            Each bag is cut from a single hide, then stitched, edge-finished and checked by the same small team before it is wrapped.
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

    </div>
  );
}
