import { useEffect, useRef } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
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

function RouteEffects() {
  const { pathname, state } = useLocation();
  const first = useRef(true);
  useEffect(() => {
    window.scrollTo(0, 0);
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
        <div key={location.pathname} className="page-fade">
          <Routes location={location}>
            <Route path="/" element={<Home />} />
            <Route path="/collection" element={<Collection />} />
            <Route path="/product/:slug" element={<Product />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/confirmation" element={<Confirmation />} />
            <Route path="/account" element={<Account />} />
            <Route path="/account/orders/:number" element={<Order />} />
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
