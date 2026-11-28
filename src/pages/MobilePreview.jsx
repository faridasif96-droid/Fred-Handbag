import { useState } from 'react';
import { Link } from 'react-router-dom';
import './MobilePreview.css';

const PAGES = [
  { label: 'Home', path: '/' },
  { label: 'Collection', path: '/collection' },
  { label: 'Artisan Carryall', path: '/product/artisan-carryall' },
  { label: 'Cart', path: '/cart' },
  { label: 'About', path: '/about' },
  { label: 'Account', path: '/account' },
];

/** Desktop page that shows the site inside a phone-sized frame. */
export default function MobilePreview() {
  const [path, setPath] = useState('/');
  const [round, setRound] = useState(0); // reloads the frame when the same page is picked again

  const open = (p) => {
    setPath(p);
    setRound((r) => r + 1);
  };

  return (
    <div className="mpreview">
      <div className="mpreview__intro" data-reveal>
        <span className="mpreview__eyebrow">Preview</span>
        <h1>
          View on <i>mobile</i>
        </h1>
        <p className="desktop-only">
          See how FRED HANDBAG looks on a phone. Pick a page below, or scroll, tap and shop right inside the phone.
        </p>
        <p className="mobile-only">You’re already on a phone, so this is the mobile site.</p>

        <div className="mpreview__pages desktop-only" role="group" aria-label="Pages to preview">
          {PAGES.map((p) => (
            <button key={p.path} type="button" className={`mpreview__chip${p.path === path ? ' is-active' : ''}`} onClick={() => open(p.path)} aria-pressed={p.path === path}>
              {p.label}
            </button>
          ))}
        </div>

        <Link to="/" className="mpreview__back">
          ← Back to the full site
        </Link>
      </div>

      <div className="mpreview__phone desktop-only" data-reveal="fade">
        <span className="mpreview__notch" aria-hidden="true" />
        <iframe key={`${path}-${round}`} src={path} title={`FRED HANDBAG on mobile: ${path}`} className="mpreview__screen" />
      </div>
    </div>
  );
}
