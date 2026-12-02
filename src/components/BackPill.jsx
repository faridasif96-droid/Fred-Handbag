import { useNavigate } from 'react-router-dom';
import { goBack } from '../utils/navigation.js';

const Arrow = () => (
  <svg width="35" height="35" viewBox="0 0 46.667 46.667" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M36.944 23.333H9.722" />
    <path d="M23.333 36.944l-13.611-13.611 13.611-13.611" />
  </svg>
);

/**
 * "← Back" (arrow + word). Desktop only by default; with `phone` it also shows on phones, at a smaller size
 * (order, cart and checkout pages). The product page keeps its round arrow over the photo instead.
 */
export default function BackPill({ fallback = '/', phone = false }) {
  const navigate = useNavigate();
  return (
    <button type="button" className={`back-pill${phone ? ' back-pill--phone' : ' desktop-only'}`} onClick={() => goBack(navigate, fallback)}>
      <Arrow />
      Back
    </button>
  );
}
