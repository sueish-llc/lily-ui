import { defineConfig } from 'vite';

/** Serves the built Storybook. Missing files are a 404, as on GitHub Pages. */
export default defineConfig({
  appType: 'mpa',
  build: { outDir: 'storybook-static' },
  preview: { host: 'localhost' },
});
