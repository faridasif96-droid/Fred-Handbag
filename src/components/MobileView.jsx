import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { exitMobileView } from '../utils/mobileView.js';
import './MobileView.css';

/**
 * Desktop "mobile site": the phone layout of the current page in one phone-width column,
 * filling the window on a plain ground. Browsing happens inside the column; "Desktop site"
 * comes back to the same page at full width.
 */
export default function MobileView() {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const frame = useRef(null);
  const start = useRef(pathname + search); // the column keeps its own history after this

  useEffect(() => {
    document.documentElement.classList.add('is-mobile-view');
    document.title = 'Mobile site — FRED HANDBAG';
    return () => document.documentElement.classList.remove('is-mobile-view');
  }, []);

  const backToDesktop = () => {
    let to = '/';
    try {
      const loc = frame.current.contentWindow.location;
      to = loc.pathname + loc.search;
    } catch {
      /* keep home */
    }
    exitMobileView();
    navigate(to === '/mobile' ? '/' : to, { replace: true });
  };

  useEffect(() => {
    const onMessage = (e) => {
      if (e.origin === window.location.origin && e.data?.type === 'fred-desktop-site') backToDesktop();
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  });

  return (
    <div className="mview">
      <button type="button" className="mview__desktop" onClick={backToDesktop}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="2" y="4" width="20" height="13" rx="2" />
          <path d="M8 21h8M12 17v4" />
        </svg>
        Desktop site
      </button>
      <iframe ref={frame} src={start.current} title="FRED HANDBAG mobile site" className="mview__screen" />
    </div>
  );
}
