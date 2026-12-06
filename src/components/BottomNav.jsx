import { Link, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { plural } from '../utils/plural.js';
import './BottomNav.css';

const icon = { width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };

const HomeIcon = () => (
  <svg {...icon}>
    <path d="M3.5 10.5 12 3.5l8.5 7" />
    <path d="M5.5 9v10.5a1 1 0 0 0 1 1H10v-6h4v6h3.5a1 1 0 0 0 1-1V9" />
  </svg>
);
// A handbag, for the shop
const ShopIcon = () => (
  <svg {...icon}>
    <path d="M5 8.5h14l-1.1 10.6a1.6 1.6 0 0 1-1.6 1.4H7.7a1.6 1.6 0 0 1-1.6-1.4z" />
    <path d="M9 8.5V7a3 3 0 0 1 6 0v1.5" />
  </svg>
);
const CartIcon = () => (
  <svg {...icon}>
    <path d="M2.5 3.5h2.6l2.2 11.1a1.5 1.5 0 0 0 1.5 1.2h8.4a1.5 1.5 0 0 0 1.5-1.1l1.6-6.7H6.1" />
    <circle cx="9.5" cy="19.5" r="1.3" />
    <circle cx="17" cy="19.5" r="1.3" />
  </svg>
);
const AccountIcon = () => (
  <svg {...icon}>
    <circle cx="12" cy="8.5" r="4" />
    <path d="M4.5 20.5c1.2-3.6 4-5.5 7.5-5.5s6.3 1.9 7.5 5.5" />
  </svg>
);

/** Phone-only tab bar fixed to the bottom of the screen: Home, Shop, Cart, Account. */
export default function BottomNav() {
  const { count } = useCart();
  const { pathname } = useLocation();
  const items = [
    { to: '/', label: 'Home', Icon: HomeIcon, end: true },
    { to: '/collection', label: 'Shop', Icon: ShopIcon, match: ['/collection', '/product'] },
    { to: '/cart', label: 'Cart', Icon: CartIcon, match: ['/cart', '/checkout'] },
    { to: '/account', label: 'Account', Icon: AccountIcon },
  ];

  // Checkout stays focused: no tab bar, so Pay has the bottom of the screen to itself
  if (pathname === '/checkout') return null;

  // Named "Main" like the desktop nav (and so it isn't confused with the keyboard Shortcuts list)
  return (
    <nav className="bottom-nav mobile-only" aria-label="Main">
      {items.map(({ to, label, Icon, end, match }) => {
        // Product pages count as Shop, checkout as Cart; screen readers hear which tab is current
        const on = (end ? pathname === to : pathname.startsWith(to)) || (match && match.some((m) => pathname.startsWith(m)));
        return (
        <Link
          key={to}
          to={to}
          className={`bottom-nav__item${on ? ' is-active' : ''}`}
          aria-current={on ? 'page' : undefined}
          aria-label={to === '/cart' && count ? `Cart, ${count} ${plural(count, { one: 'item', other: 'items' })}` : undefined}
        >
          <span className="bottom-nav__icon">
            <Icon />
            {to === '/cart' && count > 0 && (
              <span key={count} className="bottom-nav__badge" aria-hidden="true">
                {count > 99 ? '99+' : count}
              </span>
            )}
          </span>
          <span className="bottom-nav__label">{label}</span>
        </Link>
        );
      })}
    </nav>
  );
}
