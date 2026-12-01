import { useNavigate } from 'react-router-dom';
import { goBack } from '../utils/navigation.js';

const Arrow = () => (
  <svg width="35" height="35" viewBox="0 0 46.667 46.667" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M36.944 23.333H9.722" />
    <path d="M23.333 36.944l-13.611-13.611 13.611-13.611" />
  </svg>
);

/** Desktop "Back" link (arrow + word) shown top-left on the product, cart and checkout pages (phones use the bare arrow). */
export default function BackPill({ fallback = '/', phone = false }) {
  const navigate = useNavigate();
  return (
    <button type="button" className={`back-pill${phone ? ' back-pill--phone' : ' desktop-only'}`} onClick={() => goBack(navigate, fallback)}>
      <Arrow />
      Back
    </button>
  );
}
