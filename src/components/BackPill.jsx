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
 * (order and cart pages). `compact` is one small size at every width, sitting right above a page heading
 * (checkout: "← Back to cart"). The product page keeps its round arrow over the photo instead.
 * Plain "Back" steps back through history; with `to`, it names a place and always goes there
 * (e.g. Buy now skips the cart, so "Back to cart" must not just step back to the product page).
 */
export default function BackPill({ fallback = '/', phone = false, compact = false, label = 'Back', to }) {
  const navigate = useNavigate();
  const kind = compact ? ' back-pill--compact' : phone ? ' back-pill--phone' : ' desktop-only';
  return (
    <button type="button" className={`back-pill${kind}`} onClick={() => (to ? navigate(to) : goBack(navigate, fallback))}>
      <Arrow />
      {label}
    </button>
  );
}
