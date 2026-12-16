// Four-step delivery tracker, shared by the confirmation page and each order's page.
// Styles live in pages/Confirmation.css (.track).

/** Adds working days (skips Saturday and Sunday). */
export function addBusinessDays(date, days) {
  const d = new Date(date);
  while (days > 0) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() !== 0 && d.getDay() !== 6) days -= 1;
  }
  return d;
}
export const shortDate = (d) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
/** Express courier: 2 to 4 working days from the order. The same estimate the tracker shows after paying. */
export const arrivalRange = (from = new Date()) => `${shortDate(addBusinessDays(from, 2))} – ${shortDate(addBusinessDays(from, 4))}`;

export const Check = ({ size = 14, width = 3 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

const ORDER = ['Order placed', 'Preparing', 'Shipped', 'Delivered'];
const STATUS_STEP = { Preparing: 1, Shipped: 2, Delivered: 3 };

export default function OrderTracker({ order, title = 'Track your order' }) {
  const placed = new Date(order.placedAt || Date.now());
  const at = STATUS_STEP[order.status] ?? 1;
  const done = order.status === 'Delivered';
  const notes = [
    shortDate(placed),
    at > 1 ? 'Done' : 'In our Florence studio',
    at > 2 ? 'Done' : at === 2 ? 'With the express courier' : 'Express',
    done ? 'Signed for' : arrivalRange(placed),
  ];

  return (
    <div className="track">
      <div className="track__head">
        <h2>{title}</h2>
        <span>
          {done ? (
            'Delivered'
          ) : (
            <>
              Estimated delivery <strong>{notes[3]}</strong>
            </>
          )}
        </span>
      </div>
      <ol className="track__steps">
        {ORDER.map((label, i) => {
          const state = i < at || done ? 'done' : i === at ? 'current' : 'next';
          return (
            <li key={label} className={`track__step track__step--${state}`} aria-current={state === 'current' ? 'step' : undefined}>
              <span className="track__dot">{state === 'done' && <Check />}</span>
              <strong>{label}</strong>
              <small>{notes[i]}</small>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
