import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { products, SLUG_ALIASES } from './src/data/products.js';
import { images } from './src/data/images.js';

// The biggest photo on a page is what phones wait for. The app only asks for it once its script has
// downloaded and run, so a small script in the page head asks for it straight away, by route.
function preloadMainPhoto() {
  const byPath = { '/': images.homeHero };
  for (const p of products) {
    byPath[`/product/${p.slug}`] = p.colors[0].image || p.image; // the colour the page opens on
  }
  for (const [alias, slug] of Object.entries(SLUG_ALIASES)) byPath[`/product/${alias}`] = byPath[`/product/${slug}`];
  const script = `<script>
      (function () {
        var src = ${JSON.stringify(byPath)}[location.pathname.replace(/\\/$/, '') || '/'];
        if (!src) return;
        var l = document.createElement('link');
        l.rel = 'preload'; l.as = 'image'; l.href = src; l.fetchPriority = 'high';
        document.head.appendChild(l);
      })();
    </script>`;
  return {
    name: 'preload-main-photo',
    transformIndexHtml: (html) => html.replace('<!-- LCP-PRELOAD -->', script),
  };
}

export default defineConfig({
  plugins: [react(), preloadMainPhoto()],
  server: { port: 5173 },
});
