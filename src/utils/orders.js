// The signed-in member's orders, profile, saved bags and repair requests, kept in this browser
// (front-end demo: no server).
import { useSyncExternalStore } from 'react';
import { canonicalSlug, colorThumb, formatPrice, fullName, getProduct } from '../data/products.js';

const LAST_KEY = 'fred-last-order'; // this tab: lets a refreshed confirmation page still show the order
const ORDERS_KEY = 'fred-orders'; // every order placed in this browser, newest first
const PROFILE_KEY = 'fred-profile';
const SAVED_KEY = 'fred-saved';
const REPAIRS_KEY = 'fred-repairs';
const WALLET_KEY = 'fred-wallet'; // saved addresses and cards (editable in Account)
const RETURNS_KEY = 'fred-returns';
const CANCELLED_KEY = 'fred-cancelled';
const GUEST_ORDERS_KEY = 'fred-guest-orders'; // orders placed as a guest: reachable by their tracking link, never in the member's history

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
    /* storage unavailable: the page still works for this visit */
  }
};

/* ---------- Profile ---------- */

export const DEFAULT_PROFILE = {
  firstName: 'Alexandra',
  lastName: 'Mendes',
  email: 'alexandra.mendes@example.com',
  phone: '+1 (555) 012-3456',
  dob: 'May 14, 1992',
  // Saved on the account, so checkout needs no typing (demo data). The first of each is the default.
  addresses: [
    { id: 'home', label: 'Home', address: '18 Wooster Street', address2: 'Apt 4B', city: 'New York', region: 'NY', postcode: '10013', country: 'United States' },
    { id: 'work', label: 'Work', address: '120 Fifth Avenue', address2: 'Floor 9', city: 'New York', region: 'NY', postcode: '10011', country: 'United States' },
  ],
  cards: [
    { id: 'visa-4242', brand: 'Visa', last4: '4242', expiry: '12/30' },
    { id: 'amex-0005', brand: 'American Express', last4: '0005', expiry: '03/29' },
    // Demo: this card is declined at Pay, to show what happens when a bank says no
    { id: 'visa-0002', brand: 'Visa', last4: '0002', expiry: '11/28', declines: true },
    { id: 'mc-4444', brand: 'Mastercard', last4: '4444', expiry: '09/25' },
  ],
};

export const loadProfile = () => ({ ...DEFAULT_PROFILE, ...read(localStorage, PROFILE_KEY, {}), ...walletStore.get() });
export const saveProfile = ({ addresses, cards, ...editable }) => write(localStorage, PROFILE_KEY, editable);

/** "09/25" → true once that month has ended. */
export function isExpired(expiry) {
  const [mm, yy] = expiry.split('/').map(Number);
  const now = new Date();
  const cy = now.getFullYear() % 100;
  return yy < cy || (yy === cy && mm < now.getMonth() + 1);
}

export const cardLabel = (c) => `${c.brand} ending in ${c.last4}`;
export const addressLines = (a) => [
  [a.address, a.address2].filter(Boolean).join(', '),
  `${a.city}${a.region ? `, ${a.region}` : ''} ${a.postcode}`.trim(),
  a.country,
];

/* ---------- Orders ---------- */

/** Unique, readable order number: year + a base-36 time stamp (no collisions from random digits). */
export const newOrderNumber = () => `FD-${new Date().getFullYear()}-${Date.now().toString(36).toUpperCase().slice(-6)}`;

const line = (slug, color, qty = 1) => {
  const p = getProduct(slug);
  return { id: `${slug}__${color}`, name: fullName(p), color, qty, price: p.price * qty, thumb: colorThumb(p, color).src };
};

const DAY = 86400000;
/** Sample history so the account isn't empty on a first visit. */
const SAMPLE_ORDERS = [
  {
    number: 'FD-2026-8841',
    placedAt: Date.now() - 3 * DAY,
    status: 'Shipped',
    lines: [line('monaco-hobo', 'Tan')],
  },
  {
    number: 'FD-2026-9182',
    placedAt: Date.now() - 12 * DAY,
    status: 'Delivered',
    lines: [line('artisan-mini', 'Espresso')],
  },
].map((o) => {
  const subtotal = o.lines.reduce((n, l) => n + l.price, 0);
  return {
    ...o,
    subtotal,
    shipping: 0,
    total: subtotal,
    shipTo: { fullName: 'Alexandra Mendes', ...DEFAULT_PROFILE.addresses[0] },
    card: DEFAULT_PROFILE.cards[0],
    email: DEFAULT_PROFILE.email,
    sample: true,
  };
});

/** Saves a placed order as the tab's last order, and adds it to the member's order history
 *  (a guest's order is kept apart, so it opens from its tracking link but isn't on the member's account). */
export function saveOrder(order) {
  const saved = { placedAt: Date.now(), status: 'Preparing', ...order };
  const key = order.guest ? GUEST_ORDERS_KEY : ORDERS_KEY;
  write(sessionStorage, LAST_KEY, saved);
  write(localStorage, key, [saved, ...read(localStorage, key, [])].slice(0, 20));
  return saved;
}

export const loadLastOrder = () => read(sessionStorage, LAST_KEY, null);

/** Orders placed in this browser (newest first), then the sample history. */
export const loadOrders = () => [...read(localStorage, ORDERS_KEY, []).map((o) => ({ status: 'Preparing', ...o })), ...SAMPLE_ORDERS];

export const findOrder = (number) =>
  loadOrders().find((o) => o.number === number) ||
  read(localStorage, GUEST_ORDERS_KEY, []).map((o) => ({ status: 'Preparing', ...o })).find((o) => o.number === number);

/** A guest order, found by its number and the email its receipt went to (both forgiving of case and spaces). */
export const findGuestOrder = (number, email) => {
  const n = number.trim().toUpperCase();
  const e = email.trim().toLowerCase();
  return read(localStorage, GUEST_ORDERS_KEY, []).find((o) => o.number.toUpperCase() === n && (o.email || '').toLowerCase() === e);
};

export const orderTotal = (o) => formatPrice(o.total);
export const orderDate = (o) => new Date(o.placedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

/* ---------- Small shared stores (saved bags, repair requests) ---------- */

function makeStore(key, fallback = []) {
  const listeners = new Set();
  let cache = read(localStorage, key, fallback);
  const set = (next) => {
    cache = next;
    write(localStorage, key, next);
    listeners.forEach((l) => l());
  };
  const subscribe = (l) => {
    listeners.add(l);
    return () => listeners.delete(l);
  };
  return { get: () => cache, set, subscribe };
}

/* Signed in to the demo account, or not. A first visit is signed out; checkout's "Sign in with the demo account"
   and the Account page's sign-in both set it. (Older visits remembered only checkout's choice, so that carries over.) */
const signedInStore = makeStore(
  'fred-signed-in',
  (() => {
    try {
      return localStorage.getItem('fred-checkout-as') === 'member';
    } catch {
      return false;
    }
  })(),
);
/** [signedIn, setSignedIn] */
export function useSignedIn() {
  const signedIn = useSyncExternalStore(signedInStore.subscribe, signedInStore.get);
  return [signedIn === true, (on) => signedInStore.set(!!on)];
}

const savedStore = makeStore(SAVED_KEY);
// Saved bags stored under an old slug move to the current one
{
  const current = savedStore.get();
  if (Array.isArray(current)) {
    const migrated = [...new Set(current.map(canonicalSlug))];
    if (migrated.join() !== current.join()) savedStore.set(migrated);
  }
}
/** Bags the member has saved (by slug), plus a toggle, and a restore that puts an undone removal back in its place. */
export function useSaved() {
  const saved = useSyncExternalStore(savedStore.subscribe, savedStore.get);
  const toggle = (slug) => savedStore.set(saved.includes(slug) ? saved.filter((s) => s !== slug) : [slug, ...saved]);
  const restore = (slug, index) => {
    if (saved.includes(slug)) return;
    const next = [...saved];
    next.splice(Math.min(index, next.length), 0, slug);
    savedStore.set(next);
  };
  return [saved, toggle, restore];
}

const returnStore = makeStore(RETURNS_KEY);
/** Return requests by order number: [{ number, at }]. */
export function useReturns() {
  const returns = useSyncExternalStore(returnStore.subscribe, returnStore.get);
  const start = (number) => {
    if (!returns.some((r) => r.number === number)) returnStore.set([{ number, at: Date.now() }, ...returns]);
  };
  const cancel = (number) => returnStore.set(returns.filter((r) => r.number !== number));
  return [returns, start, cancel];
}

const cancelStore = makeStore(CANCELLED_KEY);
/** Orders the member cancelled while they were still being prepared: [{ number, at }]. */
export function useCancellations() {
  const cancelled = useSyncExternalStore(cancelStore.subscribe, cancelStore.get);
  const cancel = (number) => {
    if (!cancelled.some((c) => c.number === number)) cancelStore.set([{ number, at: Date.now() }, ...cancelled]);
  };
  return [cancelled, cancel];
}

/** The status a member sees: a cancellation or a started return takes over from the shipping status. */
export const displayStatus = (order, returns, cancelled = []) =>
  cancelled.some((c) => c.number === order.number)
    ? 'Cancelled'
    : returns.some((r) => r.number === order.number)
      ? 'Return started'
      : order.status;

const repairStore = makeStore(REPAIRS_KEY);
/** Repair requests: [{ id (order line id), at }]. */
export function useRepairs() {
  const repairs = useSyncExternalStore(repairStore.subscribe, repairStore.get);
  const request = (id) => {
    if (!repairs.some((r) => r.id === id)) repairStore.set([{ id, at: Date.now() }, ...repairs]);
  };
  return [repairs, request];
}

/* ---------- Saved addresses and cards (the first of each is the default) ---------- */

const walletStore = makeStore(WALLET_KEY, { addresses: DEFAULT_PROFILE.addresses, cards: DEFAULT_PROFILE.cards });

const toFront = (list, id) => [...list.filter((x) => x.id === id), ...list.filter((x) => x.id !== id)];

export function useWallet() {
  const wallet = useSyncExternalStore(walletStore.subscribe, walletStore.get);
  const set = (patch) => walletStore.set({ ...wallet, ...patch });
  return [
    wallet,
    {
      makeDefaultCard: (id) => set({ cards: toFront(wallet.cards, id) }),
      removeCard: (id) => set({ cards: wallet.cards.filter((c) => c.id !== id) }),
      updateExpiry: (id, expiry) => set({ cards: wallet.cards.map((c) => (c.id === id ? { ...c, expiry } : c)) }),
      makeDefaultAddress: (id) => set({ addresses: toFront(wallet.addresses, id) }),
      removeAddress: (id) => set({ addresses: wallet.addresses.filter((a) => a.id !== id) }),
      updateAddress: (id, fields) => set({ addresses: wallet.addresses.map((a) => (a.id === id ? { ...a, ...fields } : a)) }),
      addAddress: (address) => set({ addresses: [...wallet.addresses, address] }),
      addCard: (card) => set({ cards: [...wallet.cards, card] }),
      /** Undo a removal: put the item back where it was */
      restoreCard: (card, index) => set({ cards: [...wallet.cards.slice(0, index), card, ...wallet.cards.slice(index)] }),
      restoreAddress: (address, index) =>
        set({ addresses: [...wallet.addresses.slice(0, index), address, ...wallet.addresses.slice(index)] }),
    },
  ];
}
