import { Link } from 'react-router-dom';
import { CopyrightIcon, FacebookIcon, InstagramIcon, XIcon } from './Icons.jsx';
import { inMobileFrame, openDesktopSite, openMobileSite } from '../utils/mobileView.js';
import './Footer.css';

const PhoneIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="6" y="2" width="12" height="20" rx="2.5" />
    <path d="M11 18h2" />
  </svg>
);

const DesktopIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="2" y="4" width="20" height="13" rx="2" />
    <path d="M8 21h8M12 17v4" />
  </svg>
);

// "Desktop site" works on touch phones (wider viewport) and in the desktop mobile column; a narrow desktop window can't widen.
const canShowDesktop = inMobileFrame || (typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches);

/** Switch this window to the mobile site (no separate page). */
const openMobile = (e) => {
  e.preventDefault();
  openMobileSite();
};

/**
 * Slim dark footer from the Collection / Features designs, used site-wide on desktop.
 * `mobile` controls whether the full mobile footer shows on phones
 * (product and cart pages use a small sign-off instead).
 */
export function CopyrightFooter({ mobile = true }) {
  return (
    <footer className={`copyright-footer ${mobile ? '' : 'copyright-footer--desktop-only'}`}>
      <div className="copyright-footer__inner desktop-only">
        <nav className="copyright-footer__links" aria-label="Footer">
          <Link to="/collection">Shop</Link>
          <Link to="/promise">Our Promise</Link>
          <Link to="/about">About</Link>
          <Link to="/help">Help &amp; FAQ</Link>
          <Link to="/account">Account</Link>
          <Link to="/mobile" className="footer-mobile-link" onClick={openMobile}>
            <PhoneIcon />
            View mobile
          </Link>
        </nav>
        <Social className="copyright-footer__social" />
        <p className="copyright-footer__legal">
          <span>Demo site: nothing is sold</span>
          <span className="copyright-footer__rule" aria-hidden="true" />
          <span>Est. 2024 · Via de&apos; Tornabuoni, Firenze</span>
          <span className="copyright-footer__rule" aria-hidden="true" />
          <span>Copyright</span>
          <CopyrightIcon />
          <span>2026 Farid Asif</span>
          <span className="copyright-footer__rule" aria-hidden="true" />
          <span>All rights reserved</span>
        </p>
      </div>
      {mobile && <MobileFooter />}
    </footer>
  );
}

/** Full footer from the "Learn more" design. */
export function BrandFooter() {
  return (
    <footer className="brand-footer">
      <div className="brand-footer__row desktop-only">
        <span className="brand-footer__name">FRED HANDBAG</span>
        <nav className="brand-footer__links" aria-label="Footer">
          <Link to="/">Home</Link>
          <Link to="/collection">Shop</Link>
          <Link to="/promise">Our Promise</Link>
          <Link to="/about">About</Link>
          <Link to="/help">Help &amp; FAQ</Link>
          <Link to="/account">Account</Link>
          <Link to="/mobile" className="footer-mobile-link" onClick={openMobile}>
            <PhoneIcon />
            View mobile
          </Link>
        </nav>
      </div>
      <div className="brand-footer__row desktop-only">
        <span className="brand-footer__legal">© 2026 Farid Asif. All rights reserved. Demo site: nothing is sold.</span>
        <Social className="brand-footer__social" />
        <span className="brand-footer__est">Est. 2024 · Via de&apos; Tornabuoni, Firenze</span>
      </div>
      <MobileFooter />
    </footer>
  );
}

/** Instagram, Facebook and X: the same three links in every footer. */
function Social({ className }) {
  return (
    <div className={className}>
      <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram">
        <InstagramIcon />
      </a>
      <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook">
        <FacebookIcon />
      </a>
      <a href="https://x.com" target="_blank" rel="noreferrer" aria-label="X">
        <XIcon />
      </a>
    </div>
  );
}

/** Dark mobile footer from the mobile homepage design. */
export function MobileFooter() {
  return (
    <div className="mobile-footer mobile-only">
      <nav className="mobile-footer__links" aria-label="Footer">
        <Link to="/collection">Shop</Link>
        <Link to="/promise">Our Promise</Link>
        <Link to="/about">About</Link>
        <Link to="/help">Help</Link>
        <Link to="/account">Account</Link>
      </nav>
      <Social className="mobile-footer__social" />
      <div className="mobile-footer__meta">
        <span>EST. 2024 · VIA DE&apos; TORNABUONI, FIRENZE</span>
        <small>© 2026 Farid Asif. All rights reserved.</small>
        <small>Demo site: nothing is sold or charged.</small>
      </div>
      {canShowDesktop && (
        <div className="mobile-footer__view">
          <button type="button" className="mobile-footer__desktop" onClick={openDesktopSite}>
            <DesktopIcon />
            Desktop site
          </button>
        </div>
      )}
    </div>
  );
}

/** Small "EST. 2024" sign-off at the bottom of mobile product and cart pages. */
export function MobileSignoff() {
  return <p className="mobile-signoff mobile-only">EST. 2024 • FRED HANDBAG</p>;
}
