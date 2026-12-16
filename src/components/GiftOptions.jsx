import { useEffect, useState } from 'react';

const DRAFT_KEY = 'fred-gift-draft'; // sessionStorage: kept through a reload or a trip back to the cart, cleared once the order is placed
const MAX = 200;
const EMPTY = { on: false, message: '', hidePrices: true };

const readDraft = () => {
  try {
    return { ...EMPTY, ...JSON.parse(sessionStorage.getItem(DRAFT_KEY) || '{}') };
  } catch {
    return EMPTY;
  }
};

/** The gift choices for one checkout: { on, message, hidePrices }, a setter, and what goes on the order. */
export function useGift() {
  const [gift, setGift] = useState(readDraft);
  useEffect(() => {
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(gift));
    } catch {}
  }, [gift]);
  const set = (patch) => setGift((g) => ({ ...g, ...patch }));
  // Only a ticked box makes it a gift; an empty message is fine (the card is left out)
  const forOrder = gift.on ? { message: gift.message.trim(), hidePrices: gift.hidePrices } : undefined;
  return { gift, set, forOrder };
}

export const clearGiftDraft = () => {
  try {
    sessionStorage.removeItem(DRAFT_KEY);
  } catch {}
};

/** "This is a gift": a message for the card in the box, and a packing slip without prices. Sits under the delivery address. */
export default function GiftOptions({ gift, set }) {
  const left = MAX - gift.message.length;
  return (
    <div className="gift">
      <label className="guest__check gift__toggle">
        <input type="checkbox" checked={gift.on} onChange={(e) => set({ on: e.target.checked })} aria-controls="gift-options" />
        This is a gift
      </label>
      {gift.on && (
        <div className="gift__options" id="gift-options">
          <label className="gift__label" htmlFor="gift-message">
            Message for the card <span>(optional)</span>
          </label>
          <textarea
            id="gift-message"
            rows={3}
            maxLength={MAX}
            value={gift.message}
            onChange={(e) => set({ message: e.target.value })}
            aria-describedby="gift-message-hint"
            placeholder="Happy birthday. With love, Sam"
          />
          <p className="gift__hint" id="gift-message-hint">
            Printed on a card inside the box. {left === MAX ? `Up to ${MAX} characters.` : `${left} ${left === 1 ? 'character' : 'characters'} left.`}
          </p>
          <label className="guest__check">
            <input type="checkbox" checked={gift.hidePrices} onChange={(e) => set({ hidePrices: e.target.checked })} />
            Leave prices off the packing slip
          </label>
        </div>
      )}
    </div>
  );
}

/** The gift line on the confirmation and order pages. */
export function GiftSummary({ gift }) {
  if (!gift) return null;
  return (
    <p className="gift-summary">
      <strong>Gift.</strong> {gift.message ? <>The card reads “{gift.message}”{/[.!?…]$/.test(gift.message) ? '' : '.'}</> : 'No card message.'}{' '}
      {gift.hidePrices ? 'Prices are left off the packing slip.' : 'The packing slip shows prices.'}
    </p>
  );
}
