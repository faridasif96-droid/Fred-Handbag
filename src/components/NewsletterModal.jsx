import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { CloseIcon } from './Icons.jsx';
import './NewsletterModal.css';

const SEEN_KEY = 'fred-newsletter-seen';
const MIN_DELAY_MS = 8000; // never in the first seconds of a visit
const SCROLL_SHARE = 0.85; // ...then once the visitor has scrolled past the bags, near the end of the homepage

function alreadySeen() {
  try {
    return localStorage.getItem(SEEN_KEY) === '1';
  } catch {
    return false;
  }
}

function markSeen() {
  try {
    localStorage.setItem(SEEN_KEY, '1');
  } catch {
    /* ignore */
  }
}

/**
 * Newsletter card. Slides in at the bottom corner once per visitor, after they have scrolled
 * near the end of the homepage (or move to leave the page on desktop). It doesn't block the page or take keyboard focus.
 */
export default function NewsletterModal() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef(null);
  const cardRef = useRef(null);

  useEffect(() => {
    // The card belongs to the homepage: leaving it closes the card (not marked seen), so it never covers cart or checkout
    if (pathname !== '/') {
      setOpen(false);
      return undefined;
    }
    // Not inside the mobile preview's phone frame
    if (alreadySeen() || window.self !== window.top) return undefined;
    const start = Date.now();
    const show = () => {
      if (Date.now() - start < MIN_DELAY_MS) return;
      setOpen(true);
      cleanup();
    };
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max > 0 && window.scrollY / max >= SCROLL_SHARE) show();
    };
    const onLeave = (e) => {
      if (!e.relatedTarget && e.clientY <= 0) show();
    };
    function cleanup() {
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('mouseout', onLeave);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('mouseout', onLeave);
    return cleanup;
  }, [pathname]);

  // While the card is open, the footer grows by the card's height, so scrolling to the end of the page
  // brings every footer link out from under it (the card is fixed to the bottom corner)
  useEffect(() => {
    const card = cardRef.current;
    if (!open || !card) return undefined;
    const root = document.documentElement;
    const measure = () => {
      const bodyPad = parseFloat(getComputedStyle(document.body).paddingBottom) || 0;
      const room = Math.max(0, Math.ceil(window.innerHeight - bodyPad - card.getBoundingClientRect().top + 16));
      root.style.setProperty('--nl-room', `${room}px`);
    };
    measure();
    root.classList.add('nl-open');
    const ro = new ResizeObserver(measure);
    ro.observe(card);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
      root.classList.remove('nl-open');
      root.style.removeProperty('--nl-room');
    };
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    // An open dialog (the shortcuts list) owns Escape; it shouldn't also dismiss the card for good
    const onKey = (e) => e.key === 'Escape' && !document.querySelector('dialog[open]') && close();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  function close() {
    markSeen();
    setOpen(false);
  }

  function submit(e) {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Enter an email like name@example.com.');
      return;
    }
    setError('');
    setDone(true);
    markSeen();
    setTimeout(() => setOpen(false), 2200);
  }

  if (!open) return null;

  return (
    <aside className="nl-card" aria-labelledby="nl-title" ref={cardRef}>
        <button className="nl-close" onClick={close} aria-label="Close newsletter popup">
          <CloseIcon width="18" height="18" />
        </button>
        <h2 id="nl-title">New bags, first.</h2>
        <p>One email a month: new leather handbags from the Florence studio, before they reach the shop.</p>
        {done ? (
          <p className="nl-thanks" role="status">
            Thank you — you&apos;re on the list.
          </p>
        ) : (
          <form className="nl-form" onSubmit={submit} noValidate>
            <label htmlFor="nl-email" className="nl-label">
              Email address
            </label>
            <input
              ref={inputRef}
              id="nl-email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={!!error}
              aria-describedby={error ? 'nl-error' : undefined}
            />
            {error && (
              <span id="nl-error" className="nl-error" role="alert">
                {error}
              </span>
            )}
            <button type="submit" className="pill pill--orange nl-submit">
              Subscribe
            </button>
          </form>
        )}
    </aside>
  );
}
