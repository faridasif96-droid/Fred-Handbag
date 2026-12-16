import { Link } from 'react-router-dom';
import { inMobileFrame, openDesktopSite, openMobileSite } from '../utils/mobileView.js';
import { openShortcuts } from './KeyboardShortcuts.jsx';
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

/**
 * The portfolio case study is a static page beside the shop, not a route, so it's a plain link.
 * _top leaves the phone preview column (an iframe) instead of opening the case study inside it.
 */
const CASE_STUDY = '/case-study/';
const CaseStudyLink = ({ className }) => (
  <a href={CASE_STUDY} target="_top" className={className}>
    Read the case study
  </a>
);

/** Switch this window to the mobile site (no separate page). */
const openMobile = (e) => {
  e.preventDefault();
  openMobileSite();
};

/**
 * Slim dark footer from the Collection / Features designs, used site-wide on desktop.
 * `mobile` controls whether the full mobile footer shows on phones (on by default, on every page).
 */
export function CopyrightFooter({ mobile = true }) {
  return (
    <footer className={`copyright-footer ${mobile ? '' : 'copyright-footer--desktop-only'}`}>
      <div className="copyright-footer__inner desktop-only">
        <nav className="copyright-footer__links" aria-label="Footer">
          {/* The site's pages on one line; the two tools on a quieter line of their own, so nothing wraps by accident */}
          <div className="footer-links__main">
            <Link to="/collection">Shop</Link>
            <Link to="/promise">Our Promise</Link>
            <Link to="/about">About</Link>
            <Link to="/help">Help &amp; FAQ</Link>
            <Link to="/account">Account</Link>
          </div>
          <div className="footer-links__tools">
            <Link to="/mobile" className="footer-mobile-link" onClick={openMobile}>
              <PhoneIcon />
              View mobile
            </Link>
            {/* Desktop footers only: the shortcuts are for keyboards */}
            <button type="button" className="footer-keys-link" onClick={openShortcuts} aria-haspopup="dialog">
              Keyboard shortcuts
            </button>
            <CaseStudyLink />
          </div>
        </nav>
        {/* Same wording and order as the About and phone footers; stacked, so no divider is ever left dangling */}
        <p className="copyright-footer__legal">
          <span>© 2026 Farid Asif. All rights reserved.</span>
          <span>Demo site: nothing is sold or charged.</span>
          <span>Est. 2024 · Via de&apos; Tornabuoni, Firenze</span>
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
        {/* Same links as every other page's footer (the logo in the header goes home) */}
        <nav className="brand-footer__links" aria-label="Footer">
          <div className="footer-links__main">
            <Link to="/collection">Shop</Link>
            <Link to="/promise">Our Promise</Link>
            <Link to="/about">About</Link>
            <Link to="/help">Help &amp; FAQ</Link>
            <Link to="/account">Account</Link>
          </div>
          <div className="footer-links__tools">
            <Link to="/mobile" className="footer-mobile-link" onClick={openMobile}>
              <PhoneIcon />
              View mobile
            </Link>
            {/* Desktop footers only: the shortcuts are for keyboards */}
            <button type="button" className="footer-keys-link" onClick={openShortcuts} aria-haspopup="dialog">
              Keyboard shortcuts
            </button>
            <CaseStudyLink />
          </div>
        </nav>
      </div>
      <div className="brand-footer__row desktop-only">
        {/* The same three stacked lines as every other page's footer */}
        <p className="copyright-footer__legal brand-footer__legal">
          <span>© 2026 Farid Asif. All rights reserved.</span>
          <span>Demo site: nothing is sold or charged.</span>
          <span>Est. 2024 · Via de&apos; Tornabuoni, Firenze</span>
        </p>
      </div>
      <MobileFooter />
    </footer>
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
        <Link to="/help">Help &amp; FAQ</Link>
        <Link to="/account">Account</Link>
      </nav>
      <div className="mobile-footer__meta">
        {/* Same three lines, in the same order, as the desktop footers */}
        <small>© 2026 Farid Asif. All rights reserved.</small>
        <small>Demo site: nothing is sold or charged.</small>
        <small>Est. 2024 · Via de&apos; Tornabuoni, Firenze</small>
        <CaseStudyLink className="mobile-footer__case" />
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

