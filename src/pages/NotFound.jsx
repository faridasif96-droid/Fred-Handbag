import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import useBagLift from '../hooks/useBagLift.js';
import { formatPrice, fullName, products } from '../data/products.js';
import './NotFound.css';

// A wrong turn still ends somewhere useful: three bags and the way back.
const PICKS = ['artisan-mini', 'riviera-clutch', 'monaco-hobo'].map((s) => products.find((p) => p.slug === s)).filter(Boolean);

export default function NotFound() {
  const lift = useBagLift();
  useEffect(() => {
    document.title = 'Page not found — FRED HANDBAG';
  }, []);

  return (
    <div className="notfound">
      <div className="notfound__head" data-reveal>
        <h1>
          This page has wandered off. <i>The bags haven’t.</i>
        </h1>
        <p>The link may be old or mistyped. Here are three pieces from the studio, or head back to the collection.</p>
        <div className="notfound__actions">
          <Link to="/collection" className="pill pill--orange">
            Shop the collection
          </Link>
          <Link to="/" className="notfound__home">
            Back to home
          </Link>
        </div>
      </div>
      <ul className="notfound__picks">
        {PICKS.map((p, i) => (
          <li key={p.slug} data-reveal style={{ '--reveal-delay': `${120 + i * 100}ms` }}>
            <Link to={`/product/${p.slug}`} onClick={lift} className="notfound__card">
              <span className="notfound__img bg-cover" data-bag-photo style={{ backgroundImage: `url(${p.cardImage || p.image})` }} />
              <span className="notfound__name">{fullName(p)}</span>
              <span className="notfound__price">{formatPrice(p.price)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
