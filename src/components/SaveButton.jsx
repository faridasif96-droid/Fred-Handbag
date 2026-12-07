import { fullName } from '../data/products.js';
import { useSaved } from '../utils/orders.js';
import { flyToSaved } from '../utils/flyToSaved.js';
import './SaveButton.css';

/** Heart that keeps a bag in Account › Saved bags. */
export default function SaveButton({ product, className = '' }) {
  const [saved, toggle] = useSaved();
  const on = saved.includes(product.slug);
  return (
    <button
      type="button"
      className={`save-btn${on ? ' is-on' : ''} ${className}`}
      aria-pressed={on}
      aria-label={`Save ${fullName(product)}`} // aria-pressed says whether it's saved
      title={on ? 'Saved' : 'Save for later'}
      onClick={(e) => {
        e.preventDefault(); // sits inside card links
        e.stopPropagation();
        toggle(product.slug);
        if (!on) flyToSaved(e.currentTarget); // a heart flies to Saved bags; unsaving just empties it
      }}
    >
      <svg width="22" height="22" viewBox="0 0 24 24" fill={on ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 20.5s-7.5-4.6-9.2-9.4C1.6 7.6 3.9 4.5 7.2 4.5c2 0 3.6 1.1 4.8 2.8 1.2-1.7 2.8-2.8 4.8-2.8 3.3 0 5.6 3.1 4.4 6.6-1.7 4.8-9.2 9.4-9.2 9.4z" />
      </svg>
    </button>
  );
}
