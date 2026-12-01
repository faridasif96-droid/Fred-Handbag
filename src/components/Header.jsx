import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import Logo from './Logo.jsx';
import { CartIcon } from './Icons.jsx';
import { useCart } from '../context/CartContext.jsx';
import './Header.css';

const DESKTOP_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/collection', label: 'Shop' },
  { to: '/promise', label: 'Our Promise' },
  { to: '/about', label: 'About' },
  { to: '/account', label: 'Account' },
];

// Phones use the bottom tab bar (BottomNav) instead of a menu here.

export default function Header() {
  const { count } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false); // phones: tucked away while scrolling down to read
  const { pathname } = useLocation();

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
      {count}
    </span>
  );

  return (
    <header className={`site-header${scrolled ? ' is-scrolled' : ''}${hidden ? ' is-hidden' : ''}`}>
      <Link to="/" className="site-header__logo" aria-label="FRED HANDBAG home">
        <Logo size="lg" className="desktop-only" />
        <Logo size="sm" className="mobile-only" />
      </Link>

      <nav className="site-nav desktop-only" aria-label="Main">
        {DESKTOP_LINKS.map((l) => (
          <NavLink key={l.to} to={l.to} end={l.end} className="site-nav__link">
            {l.label}
          </NavLink>
        ))}
        <NavLink to="/cart" className="site-nav__cart" aria-label={`Cart, ${count} item${count === 1 ? '' : 's'}`}>
          <CartIcon />
          {badge}
        </NavLink>
      </nav>

    </header>
  );
}
