import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CloseIcon } from './Icons.jsx';
import './KeyboardShortcuts.css';

/** Opens the shortcuts list from anywhere (the footer link uses this). */
export const OPEN_SHORTCUTS = 'fred:shortcuts';
export const openShortcuts = () => window.dispatchEvent(new Event(OPEN_SHORTCUTS));

// "g" then a letter, like most web apps; single letters alone are too easy to hit by accident
const GO = {
  h: { to: '/', label: 'Home' },
  s: { to: '/collection', label: 'Shop' },
  c: { to: '/cart', label: 'Cart' },
  a: { to: '/account', label: 'Account' },
};
const SEQUENCE_MS = 1500;

/** Typing in a field, a select or editable text never triggers a shortcut. */
function isTyping(el) {
  if (!el) return false;
  const tag = el.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
}

/**
 * Keyboard shortcuts for desktop visitors: "/" search help, "g" + h/s/c/a to go somewhere, "?" for this list.
 * Phone and mouse users see nothing new; the list is a native <dialog> (focus trap and Escape built in).
 */
export default function KeyboardShortcuts() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const dialogRef = useRef(null);
  const pendingG = useRef(0); // time "g" was pressed, while waiting for the second key
  const returnFocus = useRef(null);

  const open = () => {
    const d = dialogRef.current;
    if (!d || d.open) return;
    returnFocus.current = document.activeElement;
    d.showModal();
  };

  const focusHelpSearch = () => {
    const field = document.getElementById('help-q');
    if (field) {
      field.focus();
      field.select();
      return;
    }
    // The page-change focus (which normally goes to the heading) takes the search field instead
    navigate('/help', { state: { focusId: 'help-q' } });
  };

  useEffect(() => {
    const onOpen = () => open();
    window.addEventListener(OPEN_SHORTCUTS, onOpen);
    return () => window.removeEventListener(OPEN_SHORTCUTS, onOpen);
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || isTyping(e.target)) return;
      if (dialogRef.current?.open) return; // the list handles its own keys (Escape closes it)
      const key = e.key;

      if (pendingG.current && Date.now() - pendingG.current < SEQUENCE_MS) {
        pendingG.current = 0;
        const dest = GO[key.toLowerCase()];
        if (dest) {
          e.preventDefault();
          if (dest.to !== pathname) navigate(dest.to);
        }
        return;
      }
      pendingG.current = 0;

      if (key === '?') {
        e.preventDefault();
        open();
      } else if (key === '/') {
        e.preventDefault();
        focusHelpSearch();
      } else if (key === 'g' || key === 'G') {
        pendingG.current = Date.now();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  const close = () => dialogRef.current?.close();

  return (
    <dialog
      ref={dialogRef}
      className="keys"
      aria-labelledby="keys-title"
      onClose={() => returnFocus.current?.focus?.()}
      // A click on the backdrop (outside the panel) closes it
      onClick={(e) => e.target === dialogRef.current && close()}
    >
      <div className="keys__panel">
        <div className="keys__head">
          <h2 id="keys-title">Keyboard shortcuts</h2>
          <button type="button" className="keys__close" onClick={close} aria-label="Close keyboard shortcuts">
            <CloseIcon width="18" height="18" />
          </button>
        </div>
        <dl className="keys__list">
          <div>
            <dt>
              <kbd>/</kbd>
            </dt>
            <dd>Search help</dd>
          </div>
          {Object.entries(GO).map(([k, v]) => (
            <div key={k}>
              <dt>
                <kbd>g</kbd> then <kbd>{k}</kbd>
              </dt>
              <dd>Go to {v.label}</dd>
            </div>
          ))}
          <div>
            <dt>
              <kbd>?</kbd>
            </dt>
            <dd>Show this list</dd>
          </div>
          <div>
            <dt>
              <kbd>Esc</kbd>
            </dt>
            <dd>Close this list or the newsletter card</dd>
          </div>
        </dl>
        <p className="keys__note">Shortcuts are off while you type in a field.</p>
      </div>
    </dialog>
  );
}
