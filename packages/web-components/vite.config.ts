import { resolve } from 'node:path';
import { defineConfig } from 'vite';

/**
 * @lily-ui/web-components library build.
 *
 * - ESM (`.js`) + CJS (`.cjs`) output with `preserveModules`: one file per
 *   source module (mirroring `src/`), so bundlers tree-shake at module
 *   granularity — importing one element does not ship every other component.
 * - `@lily-ui/css` is externalized (peer dependency): the package ships no
 *   styles, only custom-element definitions that render Lily class names.
 */
export default defineConfig({
  build: {
    lib: {
      entry: {
        index: resolve(import.meta.dirname, 'src/index.ts'),
        define: resolve(import.meta.dirname, 'src/define.ts'),
        'tokens/index': resolve(import.meta.dirname, 'src/tokens/index.ts'),
      },
      formats: ['es', 'cjs'],
      fileName: (format, name) => `${name}.${format === 'es' ? 'js' : 'cjs'}`,
    },
    sourcemap: true,
    // Fixed on purpose: Vite raises its default with each major, which would
    // quietly drop older browsers for the people using this package.
    target: ['es2020', 'edge88', 'firefox78', 'chrome87', 'safari14'],
    rolldownOptions: {
      external: [/^@lily-ui\/css/],
      output: {
        preserveModules: true,
        preserveModulesRoot: 'src',
      },
    },
  },
});
