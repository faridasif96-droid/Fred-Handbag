// DEV ONLY. "Demo data / Worst case" switch for the cart and checkout pages. Never rendered in production.
import { useLocation } from 'react-router-dom';
import { FIXTURE_STATES } from './cartFixtures.js';
import { devDataState } from '../context/CartContext.jsx';

const wrap = {
  position: 'fixed',
  left: '50%',
  bottom: window.innerWidth <= 768 ? 80 : 16, // clear the phone tab bar
  transform: 'translateX(-50%)',
  zIndex: 9999,
  display: 'flex',
  gap: 2,
  padding: 3,
  borderRadius: 999,
  background: '#e5e7eb',
  boxShadow: '0 4px 14px #0000002e',
  font: '600 12px/1 system-ui, sans-serif',
  maxWidth: 'calc(100vw - 16px)',
  overflowX: 'auto',
};
const seg = (active) => ({
  padding: '7px 11px',
  borderRadius: 999,
  border: 0,
  whiteSpace: 'nowrap',
  cursor: 'pointer',
  background: active ? '#fff' : 'transparent',
  color: '#111',
  boxShadow: active ? '0 1px 3px #00000026' : 'none',
});

export default function DevDataToggle() {
  const { pathname } = useLocation();
  if (pathname !== '/cart' && pathname !== '/checkout') return null;
  const current = devDataState();

  const pick = (id) => {
    try {
      if (id === 'demo') sessionStorage.removeItem('fred-dev-data');
      else sessionStorage.setItem('fred-dev-data', id);
    } catch {
      /* ignore */
    }
    const url = new URL(window.location.href);
    if (id === 'demo') url.searchParams.delete('data');
    else url.searchParams.set('data', id);
    window.location.replace(url); // reload so the cart re-initialises from the chosen fixture
  };

  return (
    <div style={wrap} role="group" aria-label="Dev data fixture">
      {FIXTURE_STATES.map((s) => (
        <button key={s.id} type="button" style={seg(s.id === current)} aria-pressed={s.id === current} onClick={() => pick(s.id)}>
          {s.label}
        </button>
      ))}
    </div>
  );
}
