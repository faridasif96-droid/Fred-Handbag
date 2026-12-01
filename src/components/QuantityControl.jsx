import { MinusIcon, PlusIcon } from './Icons.jsx';

export default function QuantityControl({ value, onChange, min = 1, max = 10, className = '', label = 'Quantity' }) {
  return (
    <div className={`qty ${className}`} role="group" aria-label={label}>
      <button type="button" onClick={() => onChange(value - 1)} disabled={value <= min} aria-label={`Decrease ${label.charAt(0).toLowerCase()}${label.slice(1)}`}>
        <MinusIcon />
      </button>
      <span aria-live="polite">{value}</span>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label={value >= max ? `Maximum of ${max} reached` : `Increase ${label.charAt(0).toLowerCase()}${label.slice(1)}`}
        title={value >= max ? `Maximum ${max} per bag` : undefined}
      >
        <PlusIcon />
      </button>
    </div>
  );
}
