// @ts-check
import { defineConfig } from 'astro/config';

// https://docs.astro.build/es/reference/configuration-reference/
export default defineConfig({
  // Sitio 100 % estático: `npm run build` genera HTML en dist/,
  // que se puede publicar gratis en GitHub Pages, Netlify o Vercel.
  output: 'static',
});
