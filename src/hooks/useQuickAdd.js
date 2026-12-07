import { useEffect, useRef, useState } from 'react';
import { useCart } from '../context/CartContext.jsx';
import { flyToCart } from '../utils/flyToCart.js';

/**
 * One quick-add behaviour and one wording for every "add in the signature colour" button
 * (Shop, Saved bags, empty-cart picks): each tap adds one bag and says what happened,
 * and the idle label says when the bag is already in the cart.
 */
export default function useQuickAdd(product) {
  const { add, lines } = useCart();
  const [state, setState] = useState(false); // false | 'added' | 'max'
  const timer = useRef();
  const color = product.colors[0].name;
  useEffect(() => () => clearTimeout(timer.current), []);

  const inCart = lines.some((l) => l.slug === product.slug && l.color === color);

  // Pass the click event: the bag's photo flies from the button's card into the cart
  const quickAdd = (e) => {
    const { capped } = add(product.slug, color);
    if (!capped) flyToCart(e?.currentTarget);
    setState(capped ? 'max' : 'added');
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState(false), 1800);
  };

  const label =
    state === 'max' ? 'Max 10 in cart' : state ? `Added in ${color}` : inCart ? `In cart · Add another` : `Add in ${color}`;

  return { color, state, inCart, label, quickAdd };
}
