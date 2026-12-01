import { useState } from 'react';
import './DemoNotice.css';

const KEY = 'fred-demo-notice-closed';

/** Slim strip above the header: this is a design demo, nothing is sold. Dismissed once per browser. */
export default function DemoNotice() {
  const [open, setOpen] = useState(() => {
    try {
      return localStorage.getItem(KEY) !== '1';
    } catch {
      return true;
    }
  });
  if (!open) return null;
  const close = () => {
    try {
      localStorage.setItem(KEY, '1');
    } catch {
      /* ignore */
    }
    setOpen(false);
  };
  return (
    <aside className="demo-notice" aria-label="Demo site">
      <p>
        <strong>Demo site.</strong>
        <span className="demo-notice__long"> FRED HANDBAG is a design demo: browse and check out freely. No real orders, payments or deliveries happen.</span>
        <span className="demo-notice__short"> No real orders or payments.</span>
      </p>
      <button type="button" onClick={close} aria-label="Close demo notice">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      </button>
    </aside>
  );
}
