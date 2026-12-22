/**
 * Verify that the built package can be imported from a React Server Component.
 *
 * Imports the ESM build the way frameworks like Next.js do on the server: React
 * only offers the APIs that exist there (no `useState`, `createContext`, …), and
 * every `'use client'` module is replaced with stubs. A module that uses a
 * client-only API without the directive then fails to import.
 */
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { fileURLToPath } from 'node:url';

/** What `react` exports under the `react-server` condition (React 19). */
const SERVER_REACT = [
  'Children',
  'Fragment',
  'Profiler',
  'StrictMode',
  'Suspense',
  'cloneElement',
  'createElement',
  'createRef',
  'forwardRef',
  'isValidElement',
  'lazy',
  'memo',
  'useCallback',
  'useDebugValue',
  'useId',
  'useMemo',
];

const SERVER_MODULES = {
  react: `import React from 'react';\nexport const { ${SERVER_REACT.join(', ')} } = React;`,
  'react-dom': 'export {};',
};

let clientModules = 0;

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier in SERVER_MODULES && context.parentURL?.includes('/dist/')) {
      return { url: `${nextResolve(specifier, context).url}?server=${specifier}`, shortCircuit: true };
    }
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    const server = new URL(url).searchParams.get('server');
    if (server) return { format: 'module', shortCircuit: true, source: SERVER_MODULES[server] };

    if (!url.startsWith('file:') || !url.includes('/dist/')) return nextLoad(url, context);
    const source = readFileSync(fileURLToPath(url), 'utf8');
    if (!/^['"]use client['"]/.test(source)) return nextLoad(url, context);
    clientModules += 1;
    const names = [...source.matchAll(/export\s*\{([^}]*)\}/g)]
      .flatMap((m) => m[1].split(','))
      .map((name) => name.trim().split(/\s+as\s+/).pop())
      .filter(Boolean);
    return {
      format: 'module',
      shortCircuit: true,
      source: names.map((name) => `export const ${name} = () => null;`).join('\n'),
    };
  },
});

await import(new URL('../dist/index.js', import.meta.url).href);
if (clientModules === 0) throw new Error("The build lost its 'use client' directives.");
console.log(`React Server Components: OK (${clientModules} client modules)`);
