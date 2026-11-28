// Converts the full-size design exports into web-ready WebP files.
//
//   npm run images
//
// Reads PNG/JPG originals from design-originals/ (kept out of the deployed site),
// writes resized WebP versions into public/images/. Safe to re-run.
// On first run it moves any PNG/JPG found in public/images/ into design-originals/.

import { readdir, mkdir, rename, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ORIGINALS = path.join(ROOT, 'design-originals');
const OUTPUT = path.join(ROOT, 'public', 'images');

const MAX_WIDTH = 1920; // full-bleed heroes at 1440px still look sharp
const QUALITY = 80;
const isRaster = (f) => /\.(png|jpe?g)$/i.test(f);
const kb = (n) => `${Math.round(n / 1024)} KB`;

await mkdir(ORIGINALS, { recursive: true });
await mkdir(OUTPUT, { recursive: true });

// Move originals out of public/ so they aren't shipped with the site.
for (const f of (await readdir(OUTPUT)).filter(isRaster)) {
  await rename(path.join(OUTPUT, f), path.join(ORIGINALS, f));
}

const files = (await readdir(ORIGINALS)).filter(isRaster);
if (files.length === 0) {
  console.error(`No PNG/JPG images found in ${ORIGINALS}`);
  process.exit(1);
}
let before = 0;
let after = 0;

for (const f of files) {
  const src = path.join(ORIGINALS, f);
  const dest = path.join(OUTPUT, f.replace(/\.(png|jpe?g)$/i, '.webp'));
  await sharp(src)
    .rotate()
    .resize({ width: MAX_WIDTH, withoutEnlargement: true })
    .webp({ quality: QUALITY, effort: 5 })
    .toFile(dest);
  const [a, b] = [(await stat(src)).size, (await stat(dest)).size];
  before += a;
  after += b;
  console.log(`${f.padEnd(34)} ${kb(a).padStart(8)} -> ${kb(b).padStart(7)}`);
}

console.log(
  `\n${files.length} images: ${(before / 1048576).toFixed(1)} MB -> ${(after / 1048576).toFixed(1)} MB ` +
    `(${Math.round((1 - after / before) * 100)}% smaller)`
);
