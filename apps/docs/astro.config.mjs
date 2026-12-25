// @ts-check
import { glob, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import vue from '@astrojs/vue';

// GitHub Pages serves the project site under /<repo>/. Both values can be
// overridden from the deploy workflow via env so the same build works on a
// custom domain or a local preview at the root.
const site = process.env.SITE_URL ?? 'https://sueish-llc.github.io';
const base = process.env.BASE_PATH ?? '/lily-ui';
// Lets the deploy workflow emit into a shared output directory. Defaults to the
// app-local dist/ otherwise.
const outDir = process.env.DOCS_OUT_DIR ?? './dist';

/**
 * React 18 puts NUL characters in the HTML when a Japanese character falls on
 * the edge of its 2 KB buffer. Browsers skip them, but the HTML is not valid.
 *
 * @returns {import('astro').AstroIntegration}
 */
const removeNulls = () => ({
  name: 'remove-nulls',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      for await (const file of glob(`${fileURLToPath(dir)}**/*.html`)) {
        const html = await readFile(file, 'utf8');
        if (html.includes('\0')) await writeFile(file, html.replaceAll('\0', ''));
      }
    },
  },
});

// https://astro.build/config
export default defineConfig({
  site,
  base,
  outDir,
  trailingSlash: 'always',
  build: { format: 'directory' },
  // Keep the whitespace between inline elements. The default ('jsx') drops it,
  // which closes up the gaps around inline code and links in running text.
  compressHTML: true,
  // React owns .tsx by default; scope Vue to .vue files so the two renderers
  // never fight over the same extension.
  integrations: [react(), vue({ jsx: false }), sitemap(), removeNulls()],
  i18n: {
    defaultLocale: 'ja',
    locales: ['ja', 'en'],
    routing: { prefixDefaultLocale: false, redirectToDefaultLocale: false },
  },
  vite: {
    // The lily packages ship Temporal-typed components; provide the polyfill so
    // anything pulled in at build/SSR time on Node < 26 still resolves.
    optimizeDeps: { include: ['temporal-polyfill'] },
  },
});
