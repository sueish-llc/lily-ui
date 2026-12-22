import { defineConfig } from 'vite';

/** One page per package, each showing the same UI built from that package's `dist`. */
export default defineConfig({
  root: 'fixtures',
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    rolldownOptions: {
      input: ['react', 'vue', 'web-components'].flatMap((name) => [
        `fixtures/${name}.html`,
        `fixtures/parity-${name}.html`,
      ]),
    },
  },
  preview: { host: 'localhost' },
  define: { __VUE_PROD_DEVTOOLS__: false },
});
