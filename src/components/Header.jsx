import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import Logo from './Logo.jsx';
import { CartIcon } from './Icons.jsx';
import { useCart } from '../context/CartContext.jsx';
import './Header.css';

const DESKTOP_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/collection', label: 'Shop' },
  { to: '/about', label: 'About' },
  { to: '/account', label: 'Account' },
];

// Phones use the bottom tab bar (BottomNav) instead of a menu here.

export default function Header() {
  const { count } = useCart();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Re-keying the badge restarts its "pop" animation whenever the count changes.
  const badge = count > 0 && (
    <span key={count} className="site-nav__badge">
      {count}
    </span>
  );

  return (
    <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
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
