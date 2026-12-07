import { formatPrice } from '../data/products.js';

/**
 * A price whose digits roll to a new figure like a mechanical counter when it changes (styles in
 * global.css, under .roll). Columns are matched from the right, so the units stay the units when the
 * figure gains or loses a digit. Screen readers get the plain figure; the moving columns are hidden.
 */
export default function RollingPrice({ value }) {
  const text = formatPrice(value);
  const chars = [...text];
  return (
    <>
      <span className="visually-hidden">{text}</span>
      <span className="roll" aria-hidden="true">
        {chars.map((ch, i) => {
          const key = chars.length - i; // position from the right
          const d = Number(ch);
          return Number.isNaN(d) ? (
            <span key={`c${key}`} className="roll__cell">
              {ch}
            </span>
          ) : (
            <span key={`d${key}`} className="roll__cell roll__cell--digit">
              <span className="roll__strip" style={{ transform: `translateY(${-d * 10}%)` }}>
                {'0123456789'.split('').map((n) => (
                  <span key={n}>{n}</span>
                ))}
              </span>
            </span>
          );
        })}
      </span>
    </>
  );
}
