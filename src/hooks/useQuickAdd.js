import { useEffect, useRef, useState } from 'react';
import { useCart } from '../context/CartContext.jsx';

/**
 * One quick-add behaviour for every "add in the signature colour" button (Shop, Saved bags):
 * each tap adds one bag and shows "added" or "max" for a moment, so a repeat tap is never silent.
 */
export default function useQuickAdd(product) {
  const { add } = useCart();
  const [state, setState] = useState(false); // false | 'added' | 'max'
  const timer = useRef();
  const color = product.colors[0].name;
  useEffect(() => () => clearTimeout(timer.current), []);

  const quickAdd = () => {
    const { capped } = add(product.slug, color);
    setState(capped ? 'max' : 'added');
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState(false), 1800);
  };

  return { color, state, quickAdd };
}
