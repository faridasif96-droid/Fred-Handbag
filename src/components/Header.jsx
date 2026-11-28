import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import Logo from './Logo.jsx';
import { CartIcon, CloseIcon, MenuIcon } from './Icons.jsx';
import { useCart } from '../context/CartContext.jsx';
import './Header.css';

const DESKTOP_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/collection', label: 'Shop' },
  { to: '/about', label: 'About' },
  { to: '/account', label: 'Account' },
];

const MOBILE_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/collection', label: 'Shop' },
  { to: '/about', label: 'About' },
  { to: '/account', label: 'Account' },
  { to: '/cart', label: 'Cart' },
];

export default function Header() {
  const { count } = useCart();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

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

      <button
        className="site-header__menu mobile-only"
        onClick={() => setOpen(true)}
        aria-label={`Open menu${count ? `, ${count} item${count === 1 ? '' : 's'} in cart` : ''}`}
        aria-expanded={open}
        aria-controls="mobile-menu"
      >
        <MenuIcon />
        {badge}
      </button>

      <div
        className={`mobile-menu-backdrop mobile-only ${open ? 'is-open' : ''}`}
        onClick={() => setOpen(false)}
        aria-hidden="true"
      />
      <aside id="mobile-menu" className={`mobile-menu mobile-only ${open ? 'is-open' : ''}`} aria-hidden={!open}>
        <div className="mobile-menu__top">
          <Logo size="sm" color="var(--orange)" className="mobile-menu__logo" />
          <button onClick={() => setOpen(false)} aria-label="Close menu" tabIndex={open ? 0 : -1}>
            <CloseIcon width="28" height="28" />
          </button>
        </div>
        <nav className="mobile-menu__links" aria-label="Mobile">
          {MOBILE_LINKS.map((l, i) => (
            <NavLink key={l.to} to={l.to} end={l.end} tabIndex={open ? 0 : -1} style={{ '--i': i }}>
              {l.label}
              {l.to === '/cart' && count > 0 ? ` (${count})` : ''}
            </NavLink>
          ))}
        </nav>
      </aside>
    </header>
  );
}
