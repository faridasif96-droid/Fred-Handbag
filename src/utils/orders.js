// Orders and the signed-in member's profile, kept in this browser (front-end demo: no server).
import { formatPrice } from '../data/products.js';

const LAST_KEY = 'fred-last-order'; // this tab: lets a refreshed confirmation page still show the order
const ORDERS_KEY = 'fred-orders'; // every order placed in this browser, newest first
const PROFILE_KEY = 'fred-profile';

const read = (store, key, fallback) => {
  try {
    return JSON.parse(store.getItem(key) || 'null') ?? fallback;
  } catch {
    return fallback;
  }
};
const write = (store, key, value) => {
  try {
    store.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable: the order still reaches the confirmation through router state */
  }
};

/** Saves a placed order as the tab's last order and adds it to the member's order history. */
export function saveOrder(order) {
  const saved = { placedAt: Date.now(), ...order };
  write(sessionStorage, LAST_KEY, saved);
  write(localStorage, ORDERS_KEY, [saved, ...read(localStorage, ORDERS_KEY, [])].slice(0, 20));
  return saved;
}

export const loadLastOrder = () => read(sessionStorage, LAST_KEY, null);

/** Orders placed in this browser, shaped like the rows of the Account orders table. */
export function loadOrderRows() {
  return read(localStorage, ORDERS_KEY, []).map((o) => {
    const first = o.lines?.[0];
    const more = (o.lines?.length || 1) - 1;
    return {
      id: `#${o.number}`,
      name: first ? `${first.name} - ${first.color}${more > 0 ? ` + ${more} more` : ''}` : 'Order',
      thumb: first?.thumb,
      slug: first?.id?.split('__')[0],
      total: formatPrice(o.total),
      status: 'Processing',
    };
  });
}

export const DEFAULT_PROFILE = {
  firstName: 'Alexandra',
  lastName: 'Mendes',
  email: 'alexandra.mendes@example.com',
  phone: '+1 (555) 012-3456',
  dob: 'May 14, 1992',
  // Saved on the account, so checkout needs no typing (demo data)
  address: { address: '18 Wooster Street', address2: 'Apt 4B', city: 'New York', region: 'NY', postcode: '10013', country: 'United States' },
  card: { brand: 'Visa', last4: '4242', expiry: '12/30' },
};

export const loadProfile = () => ({ ...DEFAULT_PROFILE, ...read(localStorage, PROFILE_KEY, {}) });
export const saveProfile = (profile) => write(localStorage, PROFILE_KEY, profile);
