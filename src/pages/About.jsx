import { Link } from 'react-router-dom';
import { AwardIcon, PinIcon, ShieldIcon } from '../components/Icons.jsx';
import { images } from '../data/images.js';
import { formatPrice, products } from '../data/products.js';
import { delay } from '../hooks/useReveal.js';
import './About.css';

const CRAFT = [
  {
    icon: ShieldIcon,
    title: 'Premium Leather',
    text: 'Full-grain hides from European tanneries, chosen to develop a unique patina over decades of use.',
  },
  {
    icon: PinIcon,
    title: 'Italian Craftsmanship',
    text: 'Hand-finished in our Florence studio, every stitch placed with centuries-old technique and modern precision.',
  },
  {
    icon: AwardIcon,
    title: 'Lifetime Quality',
    text: 'Every Fred piece carries a lifetime warranty on materials and artisanal workmanship.',
  },
];

/**
 * Orange heading block that runs off one edge of the page (the Features-page look),
 * with a numbered "chapter" line and a fine inner frame.
 */
function ChapterBlock({ no, label, side = 'left', as: Tag = 'h2', children, ...rest }) {
  return (
    <div className={`chapter chapter--${side}`} {...rest}>
      <span className="chapter__eyebrow">
        <em>No. {no}</em>
        <span aria-hidden="true" />
        {label}
      </span>
      <Tag className="chapter__title">{children}</Tag>
    </div>
  );
}

export default function About() {
  // Same product photos as the shop (Paper's Learn More page uses them too)
  const icons = products.slice(0, 3);

  return (
    <div className="about">
      {/* ---------- Hero ---------- */}
      <section className="about-hero">
        <div className="about-hero__text">
          <ChapterBlock no="01" label="Our Story" as="h1" data-reveal="left">
            The Art of <i>the Handbag</i>
          </ChapterBlock>
          <div className="about-hero__intro" data-reveal style={delay(150)}>
            <span className="about-rule" aria-hidden="true" />
            <p>
              Founded on the principle that everyday objects should be as enduring as they are beautiful. We blend
              heritage craftsmanship with modern functionality to create the definitive carry.
            </p>
          </div>
        </div>
        <div
          className="about-circle about-hero__photo bg-cover"
          style={{ backgroundImage: `url(${images.featureQuality})`, ...delay(200) }}
          role="img"
          aria-label="A woman carrying a tan suede Fred bucket bag"
          data-reveal="zoom"
        />
      </section>

      {/* ---------- Our Craft ---------- */}
      <section className="about-craft">
        <ChapterBlock no="02" label="The Atelier" side="right" data-reveal="right">
          Our <i>Craft</i>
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
              Constructed to last
              <br />
              <i>for generations.</i>
            </h3>
            <ul className="about-pillars">
              {CRAFT.map(({ icon: Icon, title, text }, i) => (
                <li key={title} className="about-pillar" data-reveal style={delay(100 + i * 110)}>
                  <span className="about-pillar__icon">
                    <Icon />
                  </span>
                  <div>
                    <h4>{title}</h4>
                    <p>{text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ---------- Quote ---------- */}
      <section className="about-quote">
        <span className="about-quote__rule" data-reveal="zoom" />
        <blockquote data-reveal style={delay(100)}>
          “Luxury is not about the noise of a logo, but the silence of quality. We design for those who carry their stories in
          the details.”
        </blockquote>
        <cite data-reveal style={delay(250)}>
          — The Fred Philosophy
        </cite>
      </section>

      {/* ---------- Meet the Icons ---------- */}
      <section className="about-icons">
        <div className="about-icons__head">
          <ChapterBlock no="03" label="The Collection" data-reveal="left">
            Meet <i>the Icons</i>
          </ChapterBlock>
          <Link to="/collection" className="about-icons__more" data-reveal="fade">
            View Lookbook <span aria-hidden="true">→</span>
          </Link>
        </div>
        <div className="about-icons__grid">
          {icons.map((p, i) => (
            <Link to={`/product/${p.slug}`} key={p.slug} className="about-icon" data-reveal style={delay(i * 120)}>
              {p.pickImage ? (
                <div className="about-icon__img about-icon__img--wide" style={{ '--pick-img': `url(${p.pickImage})` }} />
              ) : (
                <div className="about-icon__img bg-cover" style={{ backgroundImage: `url(${p.cardImage})` }} />
              )}
              <h3>{p.shortName}</h3>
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
          <h2>Shop the Full Collection</h2>
          <p>Discover our complete range of handbags and leather accessories.</p>
        </div>
        <Link to="/collection" className="about-cta__btn" data-reveal="zoom" style={delay(150)}>
          Explore All Pieces
        </Link>
      </section>
    </div>
  );
}
