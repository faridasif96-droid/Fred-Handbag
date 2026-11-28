// DEV ONLY. Worst-case cart data for stress-testing the cart and checkout pages.
// Loaded by CartContext only when import.meta.env.DEV is true and ?data=<state> is set.
// Kept on purpose as the regression test for the next change to these pages.
import { img } from '../data/images.js';
import { products } from '../data/products.js';

const bySlug = (slug) => products.find((p) => p.slug === slug);

const FIXTURE_IDS = ['worst', 'empty', 'one', 'full'];
export const isFixture = (id) => FIXTURE_IDS.includes(id);

/** Built on demand (not at import), so none of this ends up in the production bundle. */
export function cartFixture(id) {
  // Plausible future catalogue entries: the catalogue has no name or colour-name limit anywhere.
  const WEEKENDER = {
    ...bySlug('artisan-carryall'),
    slug: 'florentine-weekender-duffle',
    name: 'The Florentine Weekender Duffle',
    shortName: 'Florentine Weekender Duffle',
    price: 2850,
    cutout: undefined, // new product: no cut-out photographed yet
    colors: [{ name: 'Cognac with Antique Brass Hardware', hex: '#9A4A1C' }], // no colour photo either
  };
  const BEA = {
    ...bySlug('riviera-clutch'),
    slug: 'bea',
    name: 'Bea',
    fullName: undefined,
    shortName: 'Bea',
    price: 395,
    colors: [{ name: 'Ivory', hex: '#F4EFE6', image: img('variant-riviera-clutch-cream.png') }],
  };

  const line = (product, color, qty) => ({ id: `${product.slug}__${color}`, slug: product.slug, color, qty, product });

  const WORST = [
    line(WEEKENDER, 'Cognac with Antique Brass Hardware', 10), // longest name + colour, 5-digit line total
    line(BEA, 'Ivory', 1), // one-word name
    line(bySlug('milano-satchel'), 'Black', 7), // colour with no photo: falls back
    line(bySlug('paris-crossbody'), 'Saddle', 2), // colour since discontinued
    line(bySlug('artisan-carryall'), 'Espresso', 10),
    line(bySlug('soho-tote'), 'Tan', 10),
    line(bySlug('riviera-clutch'), 'Gold', 10),
    line(bySlug('monaco-hobo'), 'Brown', 10),
  ];

  // Every product in every colour at the max quantity: the realistic upper bound (18 lines, 180 items).
  const FULL = products.flatMap((p) => p.colors.map((c) => line(p, c.name, 10)));

  const ONE = [line(bySlug('soho-tote'), 'Black', 1)];

  return { worst: WORST, empty: [], one: ONE, full: FULL }[id] ?? [];
}

export const FIXTURE_STATES = [
  { id: 'demo', label: 'Demo data' },
  { id: 'worst', label: 'Worst case' },
  { id: 'empty', label: 'Empty' },
  { id: 'one', label: 'One' },
  { id: 'full', label: '18 lines' },
];
