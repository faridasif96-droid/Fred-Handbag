import { Link } from 'react-router-dom';
import useBagLift from '../hooks/useBagLift.js';
import { CartIcon } from '../components/Icons.jsx';
import useQuickAdd from '../hooks/useQuickAdd.js';
import { formatPrice, fullName, products } from '../data/products.js';
import SaveButton from '../components/SaveButton.jsx';
import { delay } from '../hooks/useReveal.js';
import './Collection.css';

/** Adds the bag in its first colour and shows "Added" for a moment. */
function AddToCart({ product }) {
  // quick add uses the bag's signature colour, and says so
  const { state: added, label, quickAdd } = useQuickAdd(product);

  // The visible words are the accessible name; the bag name is added for screen readers only
  return (
    <button type="button" className={`c-card__add${added ? ' is-added' : ''}`} onClick={quickAdd}>
      <CartIcon aria-hidden="true" />
      <span aria-live="polite">
        {label}
        <span className="visually-hidden">: {fullName(product)}</span>
      </span>
    </button>
  );
}

export default function Collection() {
  const lift = useBagLift();
  return (
    <div className="collection">
      <header className="collection__head" data-reveal>
        <h1>The Collection</h1>
        <span className="collection__rule" />
        <p>
          Six bags, each cut from full-grain Tuscan leather and stitched by hand in our Florence studio.
        </p>
      </header>

      <div className="collection__grid">
        {products.map((p, i) => {
          const name = fullName(p); // one name per bag, everywhere
          return (
            <article key={p.slug} className="c-card" data-bag-card data-reveal style={delay((i % 3) * 120)}>
              <SaveButton product={p} className="c-card__save" />
              <Link to={`/product/${p.slug}`} onClick={lift} className="c-card__link" aria-label={`${name}, ${formatPrice(p.price)}`}>
                <div className="c-card__frame" data-bag-photo>
                  {p.pickImage ? (
                    <div className="c-card__img c-card__img--wide" style={{ '--pick-img': `url(${p.pickImage})` }} />
                  ) : (
                    <div className="c-card__img bg-cover" style={{ backgroundImage: `url(${p.cardImage})` }} />
                  )}
                </div>
                <div className="c-card__body">
                  <h2>{name}</h2>
                  <div className="c-card__meta">
                    <span className="c-card__price">{formatPrice(p.price)}</span>
                    {p.badge && <span className="c-card__badge">{p.badge}</span>}
                  </div>
                </div>
              </Link>
              <div className="c-card__actions">
                <Link to={`/product/${p.slug}`} onClick={lift} className="c-card__cta" tabIndex={-1} aria-hidden="true">
                  View bag
                </Link>
                <AddToCart product={p} />
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
