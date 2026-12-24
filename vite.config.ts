import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import type { Plugin } from 'vite';

/** Die Weiterleitung für GitHub Pages gehört nur in den Quellcode, nicht in die gebaute App. */
const ohneWeiterleitung: Plugin = {
  name: 'ohne-weiterleitung',
  apply: 'build',
  transformIndexHtml: {
    order: 'pre',
    handler: (html) => html.replace(/\s*<!-- nur-quelle[\s\S]*?\/nur-quelle -->/, ''),
  },
};

export default defineConfig({
  base: './',
  plugins: [react(), ohneWeiterleitung],
  test: { include: ['tests/**/*.test.ts'] },
});
