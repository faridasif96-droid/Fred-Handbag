import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import Logo from './Logo.jsx';
import { CartIcon } from './Icons.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useSaved } from '../utils/orders.js';
import { plural } from '../utils/plural.js';
import './Header.css';

const DESKTOP_LINKS = [
  { to: '/collection', label: 'Shop' },
  { to: '/promise', label: 'Our Promise' },
  { to: '/about', label: 'About' },
  { to: '/help', label: 'Help' },
  { to: '/account', label: 'Account' },
];

// Phones use the bottom tab bar (BottomNav) instead of a menu here.

export default function Header() {
  const { count } = useCart();
  const [saved] = useSaved();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false); // phones: tucked away while scrolling down to read
  const { pathname, search } = useLocation();
  // The heart links to Account › Saved bags, so it's "current" only on that tab
  const onSaved = pathname === '/account' && new URLSearchParams(search).get('tab') === 'saved';
  // Same cap as the phone tab bar, so a big number never stretches the badge
  const cap = (n) => (n > 99 ? '99+' : n);

  useEffect(() => {
    let lastY = window.scrollY;
    // Runs on every scroll event: cheap, and React skips re-rendering when nothing changed
    const update = () => {
      const y = window.scrollY;
      setScrolled(y > 8);
      // Hide after scrolling down past the bar; show again on any real scroll up, or near the top.
      if (y < 120) setHidden(false);
      else if (y - lastY > 6) setHidden(true);
      else if (lastY - y > 6) setHidden(false);
      if (Math.abs(y - lastY) > 6 || y < 120) lastY = y;
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  // A new page always starts with the bar showing
  useEffect(() => setHidden(false), [pathname]);

  // Re-keying the badge restarts its "pop" animation whenever the count changes.
  const badge = count > 0 && (
    <span key={count} className="site-nav__badge">
      {cap(count)}
    </span>
  );

  return (
    <header className={`site-header${scrolled ? ' is-scrolled' : ''}${hidden ? ' is-hidden' : ''}`}>
      <Link to="/" className="site-header__logo" aria-label="FRED HANDBAG home">
        <Logo size="lg" className="desktop-only" />
        <Logo size="sm" className="mobile-only" />
      </Link>

      {/* Checkout keeps the page focused: just help (the way back sits above the page heading) */}
      {pathname === '/checkout' ? (
        <nav className="site-nav desktop-only" aria-label="Checkout">
          <NavLink to="/help" className="site-nav__link">
            Help
          </NavLink>
        </nav>
      ) : (
      <nav className="site-nav desktop-only" aria-label="Main">
        {DESKTOP_LINKS.map((l) => {
          // On Saved bags the heart is the current item, so Account steps back (one "you are here" at a time)
          const yieldToHeart = l.to === '/account' && onSaved;
          // A bag's page belongs to Shop, as on the phone tab bar
          if (l.to === '/collection' && pathname.startsWith('/product/')) {
            return (
              <Link key={l.to} to={l.to} className="site-nav__link active" aria-current="page">
                {l.label}
              </Link>
            );
          }
          return (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) => `site-nav__link${isActive && !yieldToHeart ? ' active' : ''}`}
              aria-current={yieldToHeart ? 'false' : 'page'}
            >
              {l.label}
            </NavLink>
          );
        })}
        <Link
          to="/account?tab=saved"
          className={`site-nav__cart site-nav__saved${onSaved ? ' active' : ''}`}
          aria-current={onSaved ? 'page' : undefined}
          aria-label={`Saved bags, ${saved.length}`}
          title="Saved bags"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 20.5s-7.5-4.6-9.2-9.4C1.6 7.6 3.9 4.5 7.2 4.5c2 0 3.6 1.1 4.8 2.8 1.2-1.7 2.8-2.8 4.8-2.8 3.3 0 5.6 3.1 4.4 6.6-1.7 4.8-9.2 9.4-9.2 9.4z" />
          </svg>
          {saved.length > 0 && <span key={saved.length} className="site-nav__badge">{cap(saved.length)}</span>}
        </Link>
        <NavLink to="/cart" className="site-nav__cart" aria-label={`Cart, ${count} ${plural(count, { one: 'item', other: 'items' })}`}>
          <CartIcon />
          {badge}
        </NavLink>
      </nav>
      )}

      {/* Phone: Help is one tap from the top bar (the tab bar has Home, Shop, Cart, Account) */}
      <NavLink to="/help" className="site-header__help mobile-only">
        Help
      </NavLink>
    </header>
  );
}
