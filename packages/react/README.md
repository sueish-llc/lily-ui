<!-- English | [日本語](README.ja.md) -->

# @lily-ui/react

Accessible (built for WCAG 2.1 AAA), SSR/SSG-ready **React component library** for Lily UI.
It provides markup, behavior, ARIA wiring, and types; the visual styling comes
from [`@lily-ui/css`](../css).

## Install

For version 0.2.0 or later. [Getting started](https://github.com/sueish-llc/lily-ui/blob/main/docs/en/getting-started.md) also covers Next.js, the typeface and what the date components need.

```bash
npm install @lily-ui/react @lily-ui/css
```

```tsx
import '@lily-ui/css/styles';
import { Button } from '@lily-ui/react';

export default function App() {
  return <Button>Save</Button>;
}
```

Colors follow the light or dark setting of the system. Use `ThemeProvider` to switch them in your app. For dark mode without a flash, render `<ThemeScript />` in your document
`<head>`. See [theming docs](../../docs/theming.md).

## Type-safe tokens

```ts
import { cssVar } from '@lily-ui/react/tokens';

const style = { color: cssVar('color-primary') }; // "var(--lily-color-primary)"
```

## Develop

```bash
pnpm --filter @lily-ui/react test        # unit + a11y
pnpm --filter @lily-ui/react build       # ESM + CJS + d.ts
```
