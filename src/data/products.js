import { img } from './images.js';

// 360° view: photos every 45°, turning the bag so its right side comes forward first
const spinFrames = (slug) => ['000', '045', '090', '135', '180', '225', '270', '315'].map((deg) => img(`spin-${slug}-${deg}.png`));

export const products = [
  {
    slug: 'artisan-mini',
    // Page personality: colour mood, tagline and story band on the product page
    personality: {
      persona: 'The Heritage Classic',
      tagline: 'Small in hand. Made to last.',
      story: 'Cut from a single full-grain hide and stitched by hand in Florence, it’s sized for the essentials — and only grows richer the more it’s carried.',
      tint: '#F4EADF',
      accent: '#AE612D',
      label: '#A25429',
      taglineColor: '#8A4520',
      deep: '#4A2614',
      band: '#4A2614',
      bandText: '#FBF6F0',
      bandMuted: '#E9C9A8',
    },
    name: 'The Artisan Mini',
    shortName: 'Artisan Mini',
    price: 1250,
    image: img('variant-artisan-carryall-tan-studio.png'),
    cardImage: img('variant-artisan-carryall-tan-studio.png'),
    description:
      'Cut from full-grain Tuscan calfskin and stitched by hand in our Florence studio, the Artisan Mini is a compact top-handle bag: a structured flap, a reinforced base and brushed-silver hardware. It holds a phone, cards and keys. The leather ages into a rich, personal patina.',
    colors: [
      // Tan swatches (Artisan, Soho, Monaco) are the cognac sampled from their tan photos; Paris has its own camel
      { name: 'Tan', hex: '#A95C2D', image: img('variant-artisan-carryall-tan-studio.png') },
      { name: 'Espresso', hex: '#2D1409', image: img('variant-artisan-carryall-espresso-studio.png') },
      { name: 'Black', hex: '#141414', image: img('variant-artisan-carryall-black-studio.png') },
    ],
    cutout: img('cutout-artisan-carryall.png'),
    spin: spinFrames('artisan-carryall'),
    // Up close: this bag's own detail and in-use photos (checked: no other maker's marks)
    gallery: [
      { src: img('feature-artisan-carryall-2.png'), alt: 'A tan Artisan Mini held up by its top handle' },
    ],
    cutoutZoom: 1,
    size: { cm: [21, 17, 9], note: 'Handle drop 7 cm · holds a phone, cards and keys' },
    specs: [['Exterior', 'Full-grain Tuscan calfskin'], ['Hardware', 'Brushed silver'], ['Interior', 'Cotton-twill lining'], ['Made in', 'Florence, Italy']],
    details: {
      materials: 'Full-grain Tuscan calfskin, brushed-silver hardware, cotton-twill lining. Hand-stitched edges.',
      dimensions: '21 × 17 × 9 cm. Handle drop 7 cm. Holds a phone, cards and keys.',
      care: 'Wipe with a soft dry cloth. Condition every 6 months. Store in the dust bag away from direct sunlight.',
    },
  },
  {
    slug: 'soho-tote',
    // Page personality: colour mood, tagline and story band on the product page
    personality: {
      persona: 'The City Professional',
      tagline: 'Built for the city’s longest days.',
      story: 'From the first coffee to the last meeting, a structured silhouette in pebble-grain leather that keeps its shape — and yours.',
      tint: '#ECEBE8',
      accent: '#906E3C',
      label: '#826333',
      taglineColor: '#7A5C2E',
      deep: '#1E1E1F',
      band: '#1E1E1F',
      bandText: '#FBF6F0',
      bandMuted: '#D9C49C',
    },
    name: 'Soho Tote',
    fullName: 'The Soho Tote',
    shortName: 'Soho Tote',
    price: 1450,
    image: img('4BR8WX11TYEQE86PGH50FZCV8M.png'),
    cardImage: img('variant-soho-tote-black.png'),
    description:
      'Cut from pebble-grain Italian leather and stitched by hand in our Florence studio, the Soho Tote holds its structured shape through long days. Reinforced handles take the weight of a full day; the hardware is brushed gold.',
    colors: [
      { name: 'Black', hex: '#141414', image: img('variant-soho-tote-black.png') },
      { name: 'Espresso', hex: '#4A2C1D', image: img('variant-soho-tote-espresso.png') },
      { name: 'Tan', hex: '#A95C2D', image: img('variant-soho-tote-tan.png') },
    ],
    cutout: img('cutout-soho-tote.png'),
    spin: spinFrames('soho-tote'),
    // Up close: this bag's own detail and in-use photos (checked: no other maker's marks)
    gallery: [
      { src: img('feature-soho-tote-1.png'), alt: 'Close-up of black pebble-grain leather' },
    ],
    // Short rolled top handles in every photo: carried by hand or on the arm, not the shoulder
    size: { cm: [40, 30, 15], note: 'Handle drop 14 cm · hand or arm carry' },
    specs: [['Exterior', 'Pebble-grain Italian leather'], ['Hardware', 'Brushed gold'], ['Interior', 'Suede lining, zip pocket'], ['Made in', 'Florence, Italy']],
    details: {
      materials: 'Pebble-grain Italian leather, brushed-gold hardware, suede-lined interior with zip pocket.',
      dimensions: '40 × 30 × 15 cm. Handle drop 14 cm. Carried by hand or on the arm.',
      care: 'Wipe with a soft dry cloth. Avoid prolonged exposure to water. Stuff with paper when stored.',
    },
  },
  {
    slug: 'riviera-clutch',
    // Page personality: colour mood, tagline and story band on the product page
    personality: {
      persona: 'Golden Hour',
      tagline: 'Made for the moment the lights go down.',
      story: 'Luminous cream silk-satin that catches the evening light, closed with a polished clasp and a quiet, satisfying click.',
      tint: '#F8EFE6',
      accent: '#906E44',
      label: '#86663F',
      taglineColor: '#86663F',
      deep: '#5B4033',
      band: '#EAD5B8',
      bandText: '#3E2C22',
      bandMuted: '#6E5232',
      bandRule: '#A07A4C',
    },
    name: 'Riviera Clutch',
    fullName: 'The Riviera Clutch',
    shortName: 'Riviera Clutch',
    price: 890,
    image: img('variant-riviera-clutch-cream.png'),
    cardImage: img('variant-riviera-clutch-cream.png'),
    // Wider studio shot for the homepage's tall cards
    pickImage: img('riviera-clutch-wide-studio.png'),
    description:
      'Silk-satin stretched over a leather frame by hand in our Florence studio, the Riviera Clutch catches evening light and closes with a polished clasp. Small enough to hold, with a detachable chain for when you need your hands.',
    colors: [
      { name: 'Cream', hex: '#F5E6DA', image: img('variant-riviera-clutch-cream.png') },
      { name: 'Blush', hex: '#E9B7B7', image: img('variant-riviera-clutch-blush.png') },
      { name: 'Gold', hex: '#D4AF37', image: img('variant-riviera-clutch-gold.png') },
    ],
    cutout: img('cutout-riviera-clutch.png'),
    spin: spinFrames('riviera-clutch'),
    // Up close: this bag's own detail and in-use photos (checked: no other maker's marks; the "AZURE" stamp on the
    // Riviera's product photos was retouched out of every frame)
    gallery: [
      { src: img('feature-riviera-clutch-1.png'), alt: 'Folds of cream silk-satin' },
      { src: img('feature-riviera-clutch-2.png'), alt: 'Cream satin being stitched by hand at a lamp-lit bench' },
    ],
    cutoutZoom: 1,
    // The chain tucks away behind the clutch in the photos (its end shows at the lower left)
    size: { cm: [26, 14, 5], note: 'Detachable 110 cm chain' },
    specs: [['Exterior', 'Silk-satin over a leather frame'], ['Clasp', 'Polished signature clasp'], ['Interior', 'Leather lining'], ['Made in', 'Florence, Italy']],
    details: {
      materials: 'Silk-satin over a structured leather frame, polished gold clasp, leather lining.',
      dimensions: '26 × 14 × 5 cm. Detachable 110 cm chain.',
      care: 'Spot clean only. Keep away from perfume and moisture. Store flat in the dust bag.',
    },
  },
  {
    slug: 'milano-satchel',
    // Page personality: colour mood, tagline and story band on the product page
    personality: {
      persona: 'The Modern Architect',
      tagline: 'Precision, in pebbled calfskin.',
      story: 'Clean lines, a signature turn-lock and a compact structured frame — inspired by Milan, made in Florence for those who notice the details.',
      tint: '#ECEEF1',
      accent: '#1E2F4F',
      label: '#1E2F4F',
      taglineColor: '#6E1F2B',
      deep: '#6E1F2B',
      band: '#141B2B',
      bandText: '#FBF6F0',
      bandMuted: '#B9C3D6',
      price: '#1E2F4F',
    },
    name: 'Milano Satchel',
    fullName: 'The Milano Satchel',
    shortName: 'Milano Satchel',
    price: 1100,
    image: img('43YV0MRXVAPP88PZH9AGFS4ZDR.png'),
    cardImage: img('43YV0MRXVAPP88PZH9AGFS4ZDR.png'),
    description:
      'Milanese lines, made by hand in our Florence studio. The Milano Satchel is a compact structured form with a pebbled leather exterior, polished silver hardware, and a signature turn-lock closure.',
    colors: [
      { name: 'Black', hex: '#141414' },
      { name: 'Navy', hex: '#001F3F', image: img('variant-milano-satchel-navy.png') },
      { name: 'Burgundy', hex: '#4B0011', image: img('variant-milano-satchel-burgundy.png') },
    ],
    cutout: img('cutout-milano-satchel.png'),
    spin: spinFrames('milano-satchel'),
    // Up close: this bag's own detail and in-use photos (checked: no other maker's marks)
    gallery: [
      { src: img('feature-milano-satchel-1.png'), alt: 'Close-up of black pebbled calfskin' },
      { src: img('feature-milano-satchel-2.png'), alt: 'Hands stitching black pebbled leather with waxed thread' },
    ],
    size: { cm: [28, 21, 11], note: 'Handle drop 9 cm · adjustable shoulder strap' },
    specs: [['Exterior', 'Pebbled calfskin'], ['Hardware', 'Polished silver turn-lock'], ['Interior', 'Microsuede lining, card slots'], ['Made in', 'Florence, Italy']],
    details: {
      materials: 'Pebbled calfskin, polished silver turn-lock, microsuede lining with card slots.',
      dimensions: '28 × 21 × 11 cm. Handle drop 9 cm. Adjustable shoulder strap.',
      care: 'Wipe with a soft dry cloth. Condition twice a year. Keep the turn-lock dry.',
    },
  },
  {
    slug: 'paris-crossbody',
    // Page personality: colour mood, tagline and story band on the product page
    personality: {
      persona: 'Parisian Chic',
      tagline: 'Effortless, from café to soirée.',
      story: 'A gold curb chain and smooth tan leather — the little bag that goes everywhere you do, and always looks like it belongs.',
      tint: '#F7EEE8',
      accent: '#986D2D',
      label: '#8E6328',
      taglineColor: '#8E6239',
      deep: '#6E3F45',
      band: '#6E3F45',
      bandText: '#FBF6F0',
      bandMuted: '#EBCFC2',
    },
    name: 'The Paris Crossbody',
    shortName: 'Paris Crossbody',
    price: 750,
    image: img('1F7B6VGESPX7JDFGKNR31ZW4FC.png'),
    cardImage: img('1F7B6VGESPX7JDFGKNR31ZW4FC.png'),
    description:
      'Smooth full-grain tan leather, cut and stitched by hand in our Florence studio, on a gold curb chain. The Paris Crossbody holds a phone, keys and cards, and sits close to the body from morning to evening.',
    colors: [
      // Sampled from the tan photo: lighter camel than the other bags' cognac tan
      { name: 'Tan', hex: '#AF7242' },
      { name: 'Black', hex: '#141414', image: img('variant-paris-crossbody-black.png') },
      { name: 'Blush', hex: '#E5C8BF', image: img('variant-paris-crossbody-blush.png') },
    ],
    cutout: img('cutout-paris-crossbody.png'),
    spin: spinFrames('paris-crossbody'),
    // No Up close photos yet: the only candidate showed a laced edge this bag doesn't have (add the bag's own when shot)
    size: { cm: [22, 16, 7], note: 'Gold-tone chain strap · 55 cm drop' },
    specs: [['Exterior', 'Smooth full-grain leather'], ['Hardware', 'Gold-tone chain and push-lock'], ['Closure', 'Magnetic flap'], ['Made in', 'Florence, Italy']],
    details: {
      materials: 'Smooth full-grain leather, gold-tone chain strap, magnetic flap with a gold push-lock.',
      dimensions: '22 × 16 × 7 cm. Strap drop 55 cm.',
      care: 'Wipe with a soft dry cloth. Polish the chain with a jewelry cloth.',
    },
  },
  {
    slug: 'monaco-hobo',
    // Page personality: colour mood, tagline and story band on the product page
    personality: {
      persona: 'Relaxed Luxury',
      tagline: 'Soft by nature. Polished by design.',
      story: 'Chocolate pebbled leather that slouches beautifully and wears in with you, finished with a single strap and brushed-gold hardware.',
      tint: '#EFE5DA',
      accent: '#7A4528',
      label: '#7A4528',
      taglineColor: '#7A4528',
      deep: '#3B2215',
      band: '#3B2215',
      bandText: '#FBF6F0',
      bandMuted: '#D8B99C',
    },
    name: 'The Monaco Hobo',
    shortName: 'Monaco Hobo',
    price: 980,
    image: img('variant-monaco-hobo-brown.png'),
    cardImage: img('variant-monaco-hobo-brown.png'),
    description:
      'A soft, slouchy silhouette with a polished finish. The Monaco Hobo is crafted from chocolate pebbled full-grain leather that relaxes beautifully with wear, finished with a single shoulder strap and brushed-gold hardware.',
    colors: [
      { name: 'Brown', hex: '#5A3420' },
      { name: 'Black', hex: '#141414', image: img('variant-monaco-hobo-black.png') },
      { name: 'Tan', hex: '#A95C2D', image: img('variant-monaco-hobo-tan.png') },
    ],
    cutout: img('cutout-monaco-hobo.png'),
    spin: spinFrames('monaco-hobo'),
    // Up close: this bag's own detail and in-use photos (checked: no other maker's marks)
    gallery: [
      { src: img('feature-monaco-hobo-1.png'), alt: 'Close-up of chocolate full-grain leather' },
    ],
    size: { cm: [36, 30, 12], note: 'Strap drop 24 cm · shoulder carry' },
    specs: [['Exterior', 'Pebbled full-grain leather'], ['Hardware', 'Brushed gold'], ['Interior', 'Cotton lining, zip pocket'], ['Made in', 'Florence, Italy']],
    details: {
      materials: 'Pebbled full-grain leather, brushed-gold hardware, cotton lining with zip pocket.',
      dimensions: '36 × 30 × 12 cm. Strap drop 24 cm. Shoulder carry.',
      care: 'Wipe with a soft dry cloth. Condition every 6 months. Stuff lightly when stored to keep its shape.',
    },
  },
];

// Old slugs that still resolve: bags renamed since a visitor saved, carted or bookmarked them.
// The URL itself redirects (vercel.json, and a route in App.jsx); stored carts and saved bags are mapped on load.
export const SLUG_ALIASES = { 'artisan-carryall': 'artisan-mini' };
export const canonicalSlug = (slug) => SLUG_ALIASES[slug] ?? slug;
export const getProduct = (slug) => products.find((p) => p.slug === canonicalSlug(slug));

/** The photo for one colour of a product (falls back to the main product photo). */
export const colorImage = (product, color) =>
  product.colors.find((c) => c.name === color)?.image || product.image;

/**
 * Small square thumbnail for one colour. The cut-outs are photographed in each bag's first colour, so they are
 * only used for that colour; any other colour gets its own photo, else the main photo (filled, not letterboxed).
 */
export const colorThumb = (product, color) => {
  if (product.cutout && product.colors[0]?.name === color) return { src: product.cutout, photo: false };
  const own = product.colors.find((c) => c.name === color)?.image;
  return { src: own || product.image, photo: true };
};

/** The name as shown in full ("The Soho Tote"). Set `fullName` on a product when it differs from `name`. */
export const fullName = (product) => product.fullName || product.name;

export const formatPrice = (n) =>
  `$${n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;

/**
 * House policies: the one place every page reads its promises from, so they never disagree.
 * Shipping is complimentary on every order (every bag is $750 or more).
 */
export const SHIPPING = 0;
// One place for the store's promises; short forms are for tight spots (hero facts, cart badges)
const RETURN_DAYS = 30;
export const POLICY = {
  returnDays: RETURN_DAYS,
  shipping: 'Complimentary express shipping worldwide',
  shippingShort: 'Complimentary express shipping',
  returns: `Free returns within ${RETURN_DAYS} days`,
  returnsShort: `${RETURN_DAYS}-day returns`,
  warranty: '2-year warranty on hardware and edges', // clasps, zips, fittings and edge paint; the leather's wear and patina are not covered (see Our Promise)
  repairs: 'Free stitch repairs for life',
  leather: 'Full-grain leather from Tuscan tanneries',
  studio: 'Handmade in our Florence studio',
  // Duties: said once here, used by Help and by the cart and checkout totals.
  // We ship duties paid, so a gift never costs the person it's for anything at the door.
  duties: 'The price you see is the price you pay. We pay any import duties and taxes when your bag crosses the border, so nothing is ever due on delivery, including when it’s a gift.',
  dutiesShort: 'Included',
};

/** Shipping as shown in totals: "Complimentary" when free. */
export const shippingLabel = (n) => (n ? formatPrice(n) : 'Complimentary');
