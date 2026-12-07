import { Link } from 'react-router-dom';
import useBagLift from '../hooks/useBagLift.js';
import { images, img } from '../data/images.js';
import { formatPrice, fullName, products } from '../data/products.js';
import { delay } from '../hooks/useReveal.js';
import './About.css';

// How a bag is made, in the order it happens in the studio
const CRAFT = [
  { title: 'Cut', text: 'Each bag starts as a single full-grain hide from an eco-certified Tuscan tannery, cut by hand around its marks.' },
  { title: 'Stitch', text: 'Seams are saddle-stitched by hand with waxed linen thread, two needles through each hole, so one broken stitch never unravels the rest.' },
  { title: 'Edge', text: 'Every raw edge is sanded, painted and burnished in layers, so it stays smooth for years of carrying.' },
  { title: 'Check', text: 'The finished bag is checked seam by seam by a second pair of hands, then wrapped in its dust bag and box.' },
];

// About tells the story: who makes the bags, where and how. Returns and repairs live on Our Promise.

/**
 * Orange heading block that runs off one edge of the page, with a fine inner frame.
 */
function ChapterBlock({ side = 'left', as: Tag = 'h2', children, ...rest }) {
  return (
    <div className={`chapter chapter--${side}`} {...rest}>
      <Tag className="chapter__title">{children}</Tag>
    </div>
  );
}

export default function About() {
  const lift = useBagLift();
  // Three bags the home page doesn't feature, so About shows different pieces
  const icons = ['artisan-mini', 'milano-satchel', 'monaco-hobo'].map((slug) => products.find((p) => p.slug === slug)).filter(Boolean);

  return (
    <div className="about">
      {/* ---------- Hero ---------- */}
      <section className="about-hero">
        <div className="about-hero__text">
          <ChapterBlock as="h1" data-reveal="left">
            The Art of <i>the Handbag</i>
          </ChapterBlock>
          <div className="about-hero__intro" data-reveal style={delay(150)}>
            <span className="about-rule" aria-hidden="true" />
            <p>
              Fred began in 2024 as one studio on Via de’ Tornabuoni in Florence. We cut full-grain Tuscan leather and stitch
              each bag by hand, one at a time, to be carried for years.
            </p>
          </div>
        </div>
        <div
          className="about-circle about-hero__photo bg-cover"
          style={{ backgroundImage: `url(${img('feature-milano-satchel-2.png')})`, ...delay(200) }}
          role="img"
          aria-label="Hands stitching black leather with a curved needle at a studio bench"
          data-reveal="zoom"
        />
      </section>

      {/* ---------- Our Craft ---------- */}
      <section className="about-craft">
        <ChapterBlock side="right" data-reveal="right">
          Our Craft
        </ChapterBlock>
        <div className="about-craft__body">
          <div
            className="about-circle about-craft__photo bg-cover"
            style={{ backgroundImage: `url(${images.featureLeather})` }}
            role="img"
            aria-label="Close-up of stitched full-grain leather"
            data-reveal="zoom"
          />
          <div className="about-craft__text">
            <h3 className="about-craft__headline" data-reveal>
              How a Fred bag
              <br />
              is made.
            </h3>
            <ol className="about-pillars about-steps">
              {CRAFT.map(({ title, text }, i) => (
                <li key={title} className="about-pillar" data-reveal style={delay(100 + i * 110)}>
                  <span className="about-step__no" aria-hidden="true">
                    {i + 1}
                  </span>
                  <div>
                    <h4>{title}</h4>
                    <p>{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* ---------- Quote ---------- */}
      <section className="about-quote">
        <span className="about-quote__rule" data-reveal="zoom" />
        <blockquote data-reveal style={delay(100)}>
          “We make bags to be carried for decades, not seasons.”
        </blockquote>
        <cite data-reveal style={delay(250)}>
          — The studio, Via de’ Tornabuoni, Florence
        </cite>
      </section>

      {/* ---------- Meet the Icons ---------- */}
      <section className="about-icons">
        <div className="about-icons__head">
          <ChapterBlock data-reveal="left">
            Meet the bags
          </ChapterBlock>
          {/* The one way to the full collection is the closing band below */}
        </div>
        <div className="about-icons__grid">
          {icons.map((p, i) => (
            <Link to={`/product/${p.slug}`} onClick={lift} key={p.slug} className="about-icon" data-reveal style={delay(i * 120)}>
              {p.pickImage ? (
                <div className="about-icon__img about-icon__img--wide" data-bag-photo style={{ '--pick-img': `url(${p.pickImage})` }} />
              ) : (
                <div className="about-icon__img bg-cover" data-bag-photo style={{ backgroundImage: `url(${p.cardImage})` }} />
              )}
              <h3>{fullName(p)}</h3>
              <span className="about-icon__price">{formatPrice(p.price)}</span>
              <span className="about-icon__cta">
                Shop now <span aria-hidden="true">→</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* ---------- CTA ---------- */}
      <section className="about-cta">
        <div data-reveal>
          <h2>Find the bag you’ll keep</h2>
          <p>
            Six handbags, from the evening clutch to the everyday tote.{' '}
            <Link to="/promise" className="about-cta__link">
              What we promise after you buy
            </Link>
          </p>
        </div>
        <Link to="/collection" className="about-cta__btn" data-reveal="zoom" style={delay(150)}>
          Shop the collection
        </Link>
      </section>
    </div>
  );
}
