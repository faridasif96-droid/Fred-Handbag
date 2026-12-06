import { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import { canonicalSlug, getProduct, SHIPPING } from '../data/products.js';
import { cartFixture, isFixture } from '../dev/cartFixtures.js';

const STORAGE_KEY = 'fred-cart';
const CartContext = createContext(null);

export const MAX_QTY = 10;

// sessionStorage: the bag whose removal emptied the cart (the cart page's Undo).
// Any add or clear makes it stale, wherever it happens (Buy now, Buy again, checkout), so the store forgets it here.
export const LAST_REMOVED_KEY = 'fred-cart-removed';
const forgetRemoval = () => {
  try {
    sessionStorage.removeItem(LAST_REMOVED_KEY);
  } catch {}
};
const lineId = (slug, color) => `${slug}__${color}`;

function reducer(items, action) {
  switch (action.type) {
    case 'add': {
      const id = lineId(action.slug, action.color);
      const existing = items.find((i) => i.id === id);
      if (existing) {
        return items.map((i) => (i.id === id ? { ...i, qty: Math.min(i.qty + action.qty, MAX_QTY) } : i));
      }
      return [...items, { id, slug: action.slug, color: action.color, qty: action.qty }];
    }
    case 'setQty':
      return items.map((i) => (i.id === action.id ? { ...i, qty: Math.max(1, Math.min(action.qty, MAX_QTY)) } : i));
    case 'remove':
      return items.filter((i) => i.id !== action.id);
    case 'restore': {
      // Undo a removal: put the line back where it was
      if (items.some((i) => i.id === action.item.id)) return items;
      const next = [...items];
      next.splice(Math.min(action.index, next.length), 0, action.item);
      return next;
    }
    case 'clear':
      return [];
    default:
      return items;
  }
}

/** DEV ONLY: which worst-case fixture is active (?data=worst|empty|one|full), or 'demo'. Always 'demo' in production. */
export function devDataState() {
  if (!import.meta.env.DEV) return 'demo';
  try {
    const fromUrl = new URLSearchParams(window.location.search).get('data');
    if (fromUrl && isFixture(fromUrl)) sessionStorage.setItem('fred-dev-data', fromUrl);
    const id = fromUrl || sessionStorage.getItem('fred-dev-data');
    return id && isFixture(id) ? id : 'demo';
  } catch {
    return 'demo';
  }
}

function loadCart() {
  if (import.meta.env.DEV && devDataState() !== 'demo') return cartFixture(devDataState());
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    // Lines saved under a bag's old slug move to its current one (merged if both exist)
    const lines = [];
    parsed.filter((i) => getProduct(i.slug)).forEach((i) => {
      const slug = canonicalSlug(i.slug);
      const id = lineId(slug, i.color);
      const same = lines.find((l) => l.id === id);
      if (same) same.qty = Math.min(same.qty + i.qty, MAX_QTY);
      else lines.push({ ...i, id, slug });
    });
    return lines;
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, dispatch] = useReducer(reducer, undefined, loadCart);

  useEffect(() => {
    if (import.meta.env.DEV && devDataState() !== 'demo') return; // fixtures never overwrite the real cart
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* storage unavailable — cart still works for this visit */
    }
  }, [items]);

  const value = useMemo(() => {
    const lines = items.map((i) => {
      const product = i.product ?? getProduct(i.slug);
      // A colour can be dropped from the catalogue after it was saved in someone's cart.
      return { ...i, product, available: product.colors.some((c) => c.name === i.color) };
    });
    const unavailable = lines.filter((l) => !l.available).length;
    const count = lines.reduce((n, l) => n + l.qty, 0);
    const subtotal = lines.reduce((n, l) => n + l.qty * l.product.price, 0);
    const shipping = lines.length ? SHIPPING : 0;
    return {
      lines,
      count,
      subtotal,
      shipping,
      total: subtotal + shipping,
      unavailable,
      /** Adds bags; returns { capped: true } when the line was already at, or now hits, the per-bag limit. */
      add: (slug, color, qty = 1) => {
        const current = items.find((i) => i.id === lineId(slug, color))?.qty ?? 0;
        forgetRemoval();
        dispatch({ type: 'add', slug, color, qty });
        return { capped: current + qty > MAX_QTY, qty: Math.min(current + qty, MAX_QTY) };
      },
      setQty: (id, qty) => dispatch({ type: 'setQty', id, qty }),
      remove: (id) => dispatch({ type: 'remove', id }),
      /** Puts a removed line back at its old position (cart Undo). */
      restore: (item, index) => dispatch({ type: 'restore', item, index }),
      clear: () => {
        forgetRemoval();
        dispatch({ type: 'clear' });
      },
    };
  }, [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
