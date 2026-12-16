import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import useBagLift from '../hooks/useBagLift.js';
import QuantityControl from '../components/QuantityControl.jsx';
import BackPill from '../components/BackPill.jsx';
import Spin360 from '../components/Spin360.jsx';
import SaveButton from '../components/SaveButton.jsx';
import { BackArrow, TruckIcon } from '../components/Icons.jsx';
import { useCart } from '../context/CartContext.jsx';
import { formatPrice, fullName, getProduct, POLICY, products } from '../data/products.js';
import NotFound from './NotFound.jsx';
import { delay } from '../hooks/useReveal.js';
import { goBack } from '../utils/navigation.js';
import { flyToCart } from '../utils/flyToCart.js';
import './Product.css';

const arrow = (d) => () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {d.map((path) => <path key={path} d={path} />)}
  </svg>
);
// Shipping is already stated under the buy buttons, so it isn't repeated here
const DELIVERY = [
  { text: POLICY.returns, d: ['M3 12a9 9 0 1 0 3-6.7', 'M3 4v5h5'] },
  { text: POLICY.warranty, d: ['M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6z', 'm9 12 2 2 4-4'] },
];
const SIZE_LABELS = [
  { label: 'Width', Icon: arrow(['M3 12h18', 'm7 8-4 4 4 4', 'm17 8 4 4-4 4']) },
  { label: 'Height', Icon: arrow(['M12 3v18', 'm8 7 4-4 4 4', 'm8 17 4 4 4-4']) },
  { label: 'Depth', Icon: arrow(['M5 19 19 5', 'M5 13v6h6', 'M13 5h6v6']) },
];

export default function Product() {
  const lift = useBagLift();
  const { slug } = useParams();
  const product = getProduct(slug);
  const navigate = useNavigate();
  const { add, count: cartCount, lines } = useCart();

  const [color, setColor] = useState(product?.colors[0].name);
  const [qty, setQty] = useState(1);
  const addRef = useRef(null);
  const [showBar, setShowBar] = useState(false); // phone: Add to Cart stays in reach after scrolling past it
  const [added, setAdded] = useState(false); // false, or the colour that was added
  const [capped, setCapped] = useState(false); // hit the 10-per-bag limit
  const [addedQty, setAddedQty] = useState(0); // the quantity that was added with `added`
  const [cappedAdded, setCappedAdded] = useState(0); // at the limit: how many of this tap actually went in
  // The phone bar only says "Added" for the exact colour and quantity on screen; change either and it adds again
  const barAdded = added === color && addedQty === qty;
  // Room left under the 10-per-bag limit for this colour, so the stepper never offers more than fits
  const inCartNow = product ? lines.find((l) => l.slug === product.slug && l.color === color)?.qty ?? 0 : 0;
  const room = Math.max(0, 10 - inCartNow);
  const full = room === 0;
  useEffect(() => {
    if (room > 0 && qty > room) setQty(room);
  }, [room, qty]);

  useEffect(() => {
    if (!product) return;
    setColor(product.colors[0].name);
    setQty(1);
    setAdded(false);
    setCapped(false);
  }, [slug]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (product) document.title = `${fullName(product)} — FRED HANDBAG`;
    // The bag's own description for search results while its page is open; the site's line comes back after
    const meta = document.querySelector('meta[name="description"]');
    const siteLine = meta.content;
    if (product) meta.content = product.description;
    return () => {
      document.title = 'FRED HANDBAG';
      meta.content = siteLine;
    };
  }, [product]);

  // Phone: show a slim Add to Cart bar once the main button has scrolled above the screen
  useEffect(() => {
    const check = () => {
      const r = addRef.current?.getBoundingClientRect();
      // Hide it again once the footer comes up, so it never covers the footer and leaves no gap below it
      const footer = document.querySelector('footer.copyright-footer, footer.brand-footer')?.getBoundingClientRect();
      const footerInView = !!footer && footer.top < window.innerHeight - 140;
      // Show it whenever the main button is out of sight: scrolled past it, or not reached yet (below the
      // bottom nav and bar on a first look at the photos)
      const offScreen = !!r && (r.bottom < 0 || r.top > window.innerHeight - 140);
      setShowBar(window.innerWidth <= 768 && offScreen && !footerInView);
    };
    // Measures at most once per frame, however many scroll events arrive
    let frame = 0;
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(() => {
        frame = 0;
        check();
      });
    };
    check();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [slug]);

  // Warm the cache for the other colour photos so switching swatches is instant.
  useEffect(() => {
    product?.colors.forEach((c) => {
      if (c.image) new Image().src = c.image;
    });
  }, [product]);

  // Previous photo, painted under the new one so a colour change cross-fades instead of dipping.
  // Computed here (not from mainImage, which is defined after the early return) so hook order never changes.
  const shownImage = product ? product.colors.find((c) => c.name === color)?.image || product.image : null;
  const prevImage = useRef(shownImage);
  const spread = useRef(null); // { image, vars }: where the photo picked by a swatch spreads from (pickColor)
  const underImage = prevImage.current;
  useEffect(() => {
    prevImage.current = shownImage;
  }, [shownImage]);

  if (!product) return <NotFound />;

  // Each colour can have its own photo; without one, the product's own images are used.
  const variantImage = product.colors.find((c) => c.name === color)?.image;
  const mainImage = variantImage || product.image;

  // The next three bags in the collection (wrapping round), so every page recommends different pieces.
  const start = products.findIndex((p) => p.slug === product.slug);
  const recommended = [1, 2, 3].map((n) => products[(start + n) % products.length]);

  // Adds, and remembers how many really went in when the 10-per-bag limit cut it short
  const addCounted = () => {
    const before = lines.find((l) => l.slug === product.slug && l.color === color)?.qty ?? 0;
    const result = add(product.slug, color, qty);
    setCappedAdded(result.qty - before);
    return result;
  };

  const addToCart = (e) => {
    const before = lines.find((l) => l.slug === product.slug && l.color === color)?.qty ?? 0;
    const { capped, qty: after } = addCounted();
    if (after > before) flyToCart(e.currentTarget);
    setAdded(false);
    setCapped(capped);
    setAddedQty(qty);
    // Re-show the confirmation on every click so the animation replays.
    requestAnimationFrame(() => setAdded(color));
  };

  // A new colour spreads over the photo from the edge nearest the swatch that was tapped, like dye
  // soaking into leather (Product.css); the photo's own fade covers reduced motion
  const pickColor = (name, swatch) => {
    if (name === color) return;
    const image = product.colors.find((c) => c.name === name)?.image || product.image;
    const photo = document.querySelector('.product__image--swap')?.getBoundingClientRect();
    const s = swatch.getBoundingClientRect();
    // Only when the photo really changes (two colours can share one)
    if (photo && image !== shownImage) {
      const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);
      const x = clamp(s.left + s.width / 2, photo.left, photo.right) - photo.left;
      const y = clamp(s.top + s.height / 2, photo.top, photo.bottom) - photo.top;
      // Far enough to clear the farthest corner, soft edge included
      const r = Math.hypot(Math.max(x, photo.width - x), Math.max(y, photo.height - y)) + 180;
      spread.current = { image, vars: { '--sx': `${x}px`, '--sy': `${y}px`, '--r-end': `${r}px` } };
    }
    setColor(name);
  };

  // Stays set after the spread ends (the animation holds its end), so a later re-render can't cut it short
  const spreading = spread.current?.image === mainImage;

  // Per-bag colour mood, fed to the CSS as variables
  const pers = product.personality;
  const themeVars = pers
    ? {
        '--pt-tint': pers.tint,
        '--pt-accent': pers.accent,
        '--pt-label': pers.label,
        '--pt-tagline': pers.taglineColor,
        '--pt-deep': pers.deep,
        '--pt-price': pers.price || pers.deep,
        '--pt-band': pers.band,
        '--pt-band-text': pers.bandText,
        '--pt-band-muted': pers.bandMuted,
        '--pt-band-rule': pers.bandRule || pers.bandMuted,
      }
    : undefined;

  const buyNow = () => {
    // This bag in this colour is already in the cart: check out with it, never add a second one by surprise
    // (Add to cart is still there for anyone who wants two)
    if (inCartNow > 0) {
      navigate('/checkout');
      return;
    }
    const { capped } = addCounted();
    // At the 10-per-bag limit, say so here instead of silently checking out
    if (capped) {
      setAdded(false);
      setCapped(true);
      setAddedQty(qty);
      requestAnimationFrame(() => setAdded(color));
      return;
    }
    navigate('/checkout');
  };

  return (
    <div className={`product${pers ? ' product--themed' : ''}`} style={themeVars}>
      <div className="product__backrow desktop-only">
        <BackPill fallback="/collection" />
      </div>
      <section className="product__hero">
        <div className="product__media" style={{ '--under-img': `url(${underImage})` }}>
          <div
            key={mainImage}
            // Fades in only on a colour change: on arrival it must be visible at once (the bag-lift morph lands on it)
            data-fade={underImage !== mainImage ? '' : undefined}
            data-spread={spreading ? '' : undefined}
            data-path={`/product/${product.slug}`} // read by the Back half of the bag lift (utils/bagLiftBack.js)
            className="product__image product__image--swap bg-cover"
            style={{ backgroundImage: `url(${mainImage})`, ...(spreading && spread.current.vars) }}
            role="img"
            aria-label={`${product.name} in ${color}`}
          />
          <button className="product__back mobile-only" onClick={() => goBack(navigate, '/collection')} aria-label="Go back">
            <BackArrow />
          </button>
        </div>

        <div className="product__info">
          <div className="product__titleblock">
            <h1>{fullName(product)}</h1>
            {pers && <p className="product__tagline">{pers.tagline}</p>}
            <div className="product__pricerow">
              <span className="product__price">{formatPrice(product.price)}</span>
              {product.badge && <span className="product__badge">{product.badge}</span>}
              <SaveButton product={product} className="product__save" />
            </div>
          </div>

          <p className="product__desc">
            {product.description}
          </p>

          <div className="product__options">
            <fieldset className="product__colors">
              <legend>
                Color: <span className="product__colorname">{color}</span>
              </legend>
              <div className="product__swatches">
                {product.colors.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    className={`swatch ${c.name === color ? 'is-active' : ''}`}
                    style={{ '--swatch': c.hex }}
                    onClick={(e) => pickColor(c.name, e.currentTarget)}
                    aria-label={c.name}
                    aria-pressed={c.name === color}
                    title={c.name}
                  />
                ))}
              </div>
            </fieldset>

            <div className="product__qtyblock">
              <span className="product__label mobile-only">Quantity</span>
              <div className="product__buyrow">
                <QuantityControl value={full ? 0 : qty} onChange={setQty} max={Math.max(1, room)} min={full ? 0 : 1} className="product__qty" />
                <button className="btn btn--lg btn--rust product__add" onClick={addToCart} ref={addRef} disabled={full}>
                  {full ? '10 in your cart' : 'Add to cart'}
                </button>
              </div>
              {/* Say the limit before the tap, not after (one message at a time: hidden while the add status shows) */}
              {inCartNow > 0 && !added && (
                <p className="product__room">
                  {full
                    ? `You have the maximum of 10 in ${color} in your cart.`
                    : `${inCartNow} already in your cart. You can add up to ${room} more in ${color}.`}
                </p>
              )}
            </div>

            <button className="btn btn--lg btn--outline btn--block product__buy" onClick={buyNow}>
              {/* Buy now checks out the whole cart, so say so when the cart already has bags; with this bag already in it, it only checks out */}
              {inCartNow > 0 ? 'Check out' : cartCount > 0 ? 'Add and check out' : 'Buy now'}
            </button>

            {added && (
              <p className={`product__added${capped ? ' product__added--capped' : ''}`} role="status">
                {!capped && (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="m5 12 5 5 9-10" />
                  </svg>
                )}
                <span>{capped
                    ? cappedAdded > 0
                      ? `Added ${cappedAdded} ${fullName(product)} in ${color}. You now have the maximum of 10 in your cart.`
                      : `You already have the maximum of 10 ${fullName(product)} in ${color} in your cart.`
                    : `${fullName(product)} in ${added} is in your cart.`}</span>
                <Link to={capped ? '/checkout' : '/cart'}>{capped ? 'Check out' : 'View cart'}</Link>
              </p>
            )}

            <p className="product__shipping">
              <TruckIcon style={{ color: 'var(--rust)' }} />
              {POLICY.shipping}
            </p>
          </div>

        </div>
      </section>

      {pers && (
        <section className="story-band" aria-label={pers.persona} data-reveal>
          <span className="story-band__persona">{pers.persona}</span>
          <blockquote className="story-band__quote">“{pers.story}”</blockquote>
          <span className="story-band__rule" aria-hidden="true" />
        </section>
      )}

      {/* The bag's own detail and in-use photographs: the promises in the copy, pictured */}
      {product.gallery?.length > 0 && (
        <section className="pclose" aria-labelledby="pclose-title">
          <h2 id="pclose-title" data-reveal>
            Up close
          </h2>
          <div className={`pclose__grid pclose__grid--${Math.min(product.gallery.length, 3)}`} data-reveal style={delay(80)}>
            {product.gallery.slice(0, 3).map((g) => (
              <div key={g.src} className="pclose__photo">
                <img src={g.src} alt={g.alt} loading="lazy" />
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="pdetails" aria-labelledby="pdetails-title">
        <header className="pdetails__head" data-reveal>
          <h2 id="pdetails-title">Product details</h2>
        </header>
        <div className="pdetails__grid">
          <div className="pd-card pd-size" data-reveal style={delay(80)}>
            <h3>Bag size</h3>
            {product.spin ? (
              <Spin360
                key={product.slug}
                frames={product.spin}
                alt={fullName(product)}
                zoom={Math.min(product.cutoutZoom ?? 1.22, 1.06)}
                note={color !== product.colors[0].name ? `The 360° view shows ${product.colors[0].name}.` : null}
              />
            ) : (
              <div className="pd-size__img" style={{ '--zoom': product.cutoutZoom ?? 1.22 }}>
                <img src={product.cutout} alt={`${product.name}, front view`} loading="lazy" />
              </div>
            )}
            <dl className="pd-size__stats">
              {SIZE_LABELS.map(({ label, Icon }, i) => (
                <div key={label}>
                  <Icon />
                  <dt>{label}</dt>
                  <dd>{product.size.cm[i]} cm</dd>
                </div>
              ))}
            </dl>
            <p className="pd-size__note">{product.size.note}</p>
          </div>
          <div className="pd-card pd-specs" data-reveal style={delay(180)}>
            <h3>Materials &amp; care</h3>
            <dl>
              {product.specs.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            <p>{product.details.care}</p>
            <div className="pd-delivery">
              <span className="pd-delivery__title">Returns &amp; warranty</span>
              <ul>
                {DELIVERY.map(({ text, d }) => (
                  <li key={text}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      {d.map((path) => <path key={path} d={path} />)}
                    </svg>
                    {text}
                  </li>
                ))}
              </ul>
              <Link to="/promise" className="pd-delivery__more">
                Our promise: returns and repairs
              </Link>
              <Link to="/help#sizing" className="pd-delivery__more">
                Sizing and delivery questions
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="recs" aria-labelledby="recs-title">
        <header className="recs__head" data-reveal>
          <h2 id="recs-title">Recommended for you</h2>
          <Link to="/collection" className="recs__all">
            View all <span aria-hidden="true">→</span>
          </Link>
        </header>
        <div className="recs__list">
          {recommended.map((p, i) => (
            <Link
              key={p.slug}
              to={`/product/${p.slug}`}
              onClick={lift}
              className="rec-card"
              data-reveal
              style={delay(i * 110)}
              aria-label={`${fullName(p)}, ${formatPrice(p.price)}`}
            >
              <div className="rec-card__img" data-bag-photo>
                <img src={p.cardImage} alt="" loading="lazy" />
              </div>
              <div className="rec-card__body">
                <h3>{fullName(p)}</h3>
                <span>{formatPrice(p.price)}</span>
              </div>
              <span className="rec-card__cta">
                Shop now <span aria-hidden="true">→</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <div className={`add-bar mobile-only${showBar ? ' is-shown' : ''}`} aria-hidden={!showBar}>
        <span>
          <strong>{formatPrice(product.price)}</strong>
          <small>{color}</small>
        </span>
        {/* One button throughout, so focus stays put: it adds, then takes you to the cart */}
        <button
          type="button"
          className="btn btn--rust add-bar__btn"
          onClick={barAdded || full ? () => navigate('/cart') : addToCart}
          tabIndex={showBar ? 0 : -1}
        >
          {full && !barAdded ? '10 in cart · View cart' : barAdded ? (capped ? 'Max 10 in cart · View cart' : 'Added · View cart') : 'Add to cart'}
        </button>
      </div>
    </div>
  );
}
