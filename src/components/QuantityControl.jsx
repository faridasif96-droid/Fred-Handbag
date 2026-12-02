import { MinusIcon, PlusIcon } from './Icons.jsx';

/**
 * − value +. At a limit the button is marked unavailable (aria-disabled) rather than truly disabled, so it
 * keeps keyboard focus: pressing "−" down to 1 doesn't throw focus out to the page.
 */
export default function QuantityControl({ value, onChange, min = 1, max = 10, className = '', label = 'Quantity' }) {
  const atMin = value <= min;
  const atMax = value >= max;
  const name = `${label.charAt(0).toLowerCase()}${label.slice(1)}`;
  return (
    <div className={`qty ${className}`} role="group" aria-label={label}>
      <button type="button" onClick={() => !atMin && onChange(value - 1)} aria-disabled={atMin} aria-label={`Decrease ${name}`}>
        <MinusIcon />
      </button>
      <span aria-live="polite">{value}</span>
      <button
        type="button"
        onClick={() => !atMax && onChange(value + 1)}
        aria-disabled={atMax}
        aria-label={value >= max ? `Maximum of ${max} reached` : `Increase ${label.charAt(0).toLowerCase()}${label.slice(1)}`}
        title={value >= max ? `Maximum ${max} per bag` : undefined}
      >
        <PlusIcon />
      </button>
    </div>
  );
}
