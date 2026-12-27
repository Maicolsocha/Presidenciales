// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';

// https://docs.astro.build/es/reference/configuration-reference/
export default defineConfig({
  // Sitio 100 % estático: `pnpm run build` genera HTML en dist/,
  // que publicaremos en Cloudflare Workers como archivos estáticos.
  output: 'static',

  // Tailwind v4 se conecta como plugin de Vite (el motor que usa Astro
  // por dentro). Ya no existe tailwind.config.js: los tokens viven en
  // src/styles/global.css, dentro de @theme.
  vite: {
    plugins: [tailwindcss()],
  },
});