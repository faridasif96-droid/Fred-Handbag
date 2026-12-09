import { isExpired } from './orders.js';

// Card number and expiry rules shared by Account (adding a card) and guest checkout.
// Only the brand, last four digits and expiry are ever kept (demo: nothing is sent anywhere).

export const expiryDigits = (s) => s.replace(/\D/g, '').slice(0, 4);
export const formatExpiryInput = (s) => {
  const d = expiryDigits(s);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
};

export const cardBrand = (num) => (/^3[47]/.test(num) ? 'American Express' : /^5[1-5]|^2[2-7]/.test(num) ? 'Mastercard' : /^4/.test(num) ? 'Visa' : null);
export const luhnOk = (num) => {
  let sum = 0;
  for (let i = 0; i < num.length; i++) {
    let d = Number(num[num.length - 1 - i]);
    if (i % 2) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
  }
  return sum % 10 === 0;
};

/** Each brand has its own length: Visa 13, 16 or 19 digits, Mastercard 16, Amex 15 */
export const CARD_LENGTHS = { Visa: [13, 16, 19], Mastercard: [16], 'American Express': [15] };

/** Group digits as typed: 4-6-5 for Amex, otherwise fours */
export const formatCardNumber = (s) => {
  const d = s.replace(/\D/g, '').slice(0, 19);
  return /^3[47]/.test(d) ? [d.slice(0, 4), d.slice(4, 10), d.slice(10, 15)].filter(Boolean).join(' ') : d.replace(/(.{4})/g, '$1 ').trim();
};

/** The problem with a card number, in words, or null when it's fine. */
export function cardNumberError(value) {
  const digits = value.replace(/\D/g, '');
  if (!digits) return 'Enter the card number.';
  const brand = cardBrand(digits);
  if (!brand) return 'We accept Visa, Mastercard and American Express. Check the first digits.';
  if (!CARD_LENGTHS[brand].includes(digits.length)) return `A ${brand} number has ${CARD_LENGTHS[brand].join(' or ')} digits; this one has ${digits.length}.`;
  if (!luhnOk(digits)) return 'This card number isn’t valid. Check the digits and try again.';
  return null;
}

/** The problem with an MM/YY expiry date, or null when it's fine. */
export function expiryError(value) {
  const d = expiryDigits(value);
  if (!d) return 'Enter the expiry date.';
  if (d.length < 4) return 'Enter the expiry date as MM/YY, for example 09/29.';
  const mm = Number(d.slice(0, 2));
  if (mm < 1 || mm > 12) return `There’s no month ${d.slice(0, 2)}. Use 01 to 12 for the month.`;
  if (isExpired(formatExpiryInput(d))) return 'That date has passed. Check the date on the card.';
  return null;
}
