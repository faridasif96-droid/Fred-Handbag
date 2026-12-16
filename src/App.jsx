import { useEffect, useRef } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigationType } from 'react-router-dom';
import Header from './components/Header.jsx';
import DemoNotice from './components/DemoNotice.jsx';
import BottomNav from './components/BottomNav.jsx';
import NewsletterModal from './components/NewsletterModal.jsx';
import KeyboardShortcuts from './components/KeyboardShortcuts.jsx';
import { BrandFooter, CopyrightFooter } from './components/Footer.jsx';
import useReveal from './hooks/useReveal.js';
import Home from './pages/Home.jsx';
import Collection from './pages/Collection.jsx';
import Product from './pages/Product.jsx';
import Cart from './pages/Cart.jsx';
import Checkout from './pages/Checkout.jsx';
import Confirmation from './pages/Confirmation.jsx';
import Order from './pages/Order.jsx';
import Help from './pages/Help.jsx';
import Account from './pages/Account.jsx';
import Features from './pages/Features.jsx';
import About from './pages/About.jsx';
import MobileView from './components/MobileView.jsx';
import { enterMobileView, inMobileFrame, useMobileView } from './utils/mobileView.js';
import NotFound from './pages/NotFound.jsx';
import DevDataToggle from './dev/DevDataToggle.jsx';

const TITLES = {
  '/': 'FRED HANDBAG — Handcrafted Italian Leather',
  '/collection': 'The Collection — FRED HANDBAG',
  '/cart': 'My cart — FRED HANDBAG',
  '/checkout': 'Checkout — FRED HANDBAG',
  '/confirmation': 'Order Confirmed — FRED HANDBAG',
  '/account': 'My account — FRED HANDBAG',
  '/promise': 'Our Promise — FRED HANDBAG',
  '/about': 'The Art of the Handbag — FRED HANDBAG',
  '/help': 'Help & FAQ — FRED HANDBAG',
};

/**
 * Puts the window back where the visitor left it when they go back or forward (to the collection,
 * the long phone home page...). Retries briefly while the page fills in, then stops.
 */
function restoreScroll(y) {
  let tries = 0;
  const step = () => {
    const room = document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo(0, Math.min(y, Math.max(room, 0)));
    if (room >= y || ++tries > 25) return;
    setTimeout(step, 40);
  };
  step();
}

function RouteEffects() {
  const { pathname, state, key } = useLocation();
  const navType = useNavigationType(); // 'POP' = back/forward
  const first = useRef(true);
  // Scroll position of each page in this visit's history, by its history entry
  const positions = useRef({});
  const lastKey = useRef(key);
  // A new location is rendering: note where the page being left was scrolled to (the window
  // hasn't changed yet at this point), so back/forward can return there
  if (lastKey.current !== key) {
    positions.current[lastKey.current] = window.scrollY;
    lastKey.current = key;
  }

  useEffect(() => {
    // The site restores scroll itself (the browser's own restoration fights the page changes)
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
  }, []);

  useEffect(() => {
    // Back/forward returns to where the visitor was; a new page starts at the top
    const saved = navType === 'POP' ? positions.current[key] : undefined;
    if (saved) restoreScroll(saved);
    else window.scrollTo(0, 0);
    // Product pages set their own title.
    if (!pathname.startsWith('/product/')) document.title = TITLES[pathname] || 'FRED HANDBAG';
    // On every page change after the first load, move focus to the new page's heading,
    // so screen readers announce where you are (and keyboard users start at the top).
    if (first.current) {
      first.current = false;
      return undefined;
    }
    const t = setTimeout(() => {
      // A navigation can ask for a field instead (the "/" shortcut lands in the help search)
      const target = state?.focusId && document.getElementById(state.focusId);
      if (target) {
        target.focus();
        return;
      }
      const h1 = document.querySelector('#main h1');
      if (!h1) return;
      if (!h1.hasAttribute('tabindex')) h1.setAttribute('tabindex', '-1');
      h1.focus({ preventScroll: true });
    }, 80);
    return () => clearTimeout(t);
  }, [pathname]);
  return null;
}

/** Old /mobile links: switch the window to the mobile site, starting on the home page. */
function OpenMobileView() {
  useEffect(() => {
    if (!inMobileFrame && window.innerWidth > 768) enterMobileView();
  }, []);
  return <Navigate to="/" replace />;
}

/** Picks the footer that matches each page in the design. */
function SiteFooter() {
  const { pathname } = useLocation();
  if (pathname === '/about') return <BrandFooter />;
  // Every page, on desktop and phone, ends with the full footer
  return <CopyrightFooter />;
}

export default function App() {
  const location = useLocation();
  const mobileView = useMobileView();
  // The page fade is for moving between pages. The first page a visitor lands on shows at once:
  // fading it in would only hold back what they came to see.
  const landing = useRef(location.pathname);
  const moved = useRef(false);
  if (location.pathname !== landing.current) moved.current = true;
  useReveal();

  if (mobileView) return <MobileView />;

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <RouteEffects />
      <DemoNotice />
      <Header />
      <main id="main">
        <div key={location.pathname} className={moved.current ? 'page-fade' : 'page-fade page-fade--landing'}>
          <Routes location={location}>
            <Route path="/" element={<Home />} />
            <Route path="/collection" element={<Collection />} />
            {/* Renamed bag: the old address (bookmarks, links inside this app) lands on the new one.
                vercel.json redirects it on the server too. */}
            <Route path="/product/artisan-carryall" element={<Navigate to="/product/artisan-mini" replace />} />
            <Route path="/product/:slug" element={<Product />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/confirmation" element={<Confirmation />} />
            <Route path="/account" element={<Account />} />
            <Route path="/account/orders/:number" element={<Order />} />
            {/* A guest order's own page (the receipt's tracking link): the same order view, outside the account */}
            <Route path="/order/:number" element={<Order />} />
            <Route path="/promise" element={<Features />} />
            <Route path="/features" element={<Navigate to="/promise" replace />} />
            <Route path="/about" element={<About />} />
            <Route path="/help" element={<Help />} />
            <Route path="/mobile" element={<OpenMobileView />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </div>
      </main>
      <SiteFooter />
      <BottomNav />
      <NewsletterModal />
      <KeyboardShortcuts />
      {import.meta.env.DEV && <DevDataToggle />}
    </>
  );
}
