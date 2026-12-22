<!-- [日本語（正）](../getting-started.md) | English -->

# Getting started

How to add Lily UI to a new project and show one button.

This guide is for version 0.2.0 or later. Version 0.1.0 has some different prop names and none of the flower components. `npm ls @lily-ui/css` shows which version you have.

Keep `@lily-ui/css` and the package for your framework on the same version.

| Runtime | Install | Needs |
| --- | --- | --- |
| [React](#react) | `@lily-ui/react` `@lily-ui/css` | React 18 or later |
| [Vue](#vue) | `@lily-ui/vue` `@lily-ui/css` | Vue 3.5 or later |
| [Web Components](#web-components) | `@lily-ui/web-components` `@lily-ui/css` | Nothing else |

The commands use npm. With pnpm or yarn, install the same packages.

## React

### Vite

```bash
npm install @lily-ui/react @lily-ui/css
```

Replace `src/App.tsx` with this:

```tsx
import '@lily-ui/css/styles';
import { Button } from '@lily-ui/react';

export default function App() {
  return <Button>Save</Button>;
}
```

The `src/index.css` of the Vite template sets text and layout styles that clash with Lily UI. Remove `import './index.css'` from `src/main.tsx`.

### Next.js (App Router)

Install the same packages. Load the CSS in `app/layout.tsx`:

```tsx
import '@lily-ui/css/styles';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
```

Use the components in `app/page.tsx`. Their files already contain `'use client'`, so a server component can import them.

```tsx
import { Button } from '@lily-ui/react';

export default function Page() {
  return <Button>Save</Button>;
}
```

A file that passes a function such as `onClick` needs `'use client'` at the top.

## Vue

```bash
npm install @lily-ui/vue @lily-ui/css
```

Replace `src/App.vue` with this:

```vue
<script setup lang="ts">
import '@lily-ui/css/styles';
import { Button } from '@lily-ui/vue';
</script>

<template>
  <Button>Save</Button>
</template>
```

With the Vite template, also remove `import './style.css'` from `src/main.ts`.

## Web Components

```bash
npm install @lily-ui/web-components @lily-ui/css
```

In a project with a bundler such as Vite, put these two lines at the top of the file that loads first (`src/main.ts` in the Vite template, where you also remove `import './style.css'`):

```ts
import '@lily-ui/css/styles';
import '@lily-ui/web-components/define';
```

The `<lily-*>` elements now work in your HTML:

```html
<lily-button>Save</lily-button>
```

## Projects that already have screens

The steps above are for a new project and replace its first screen. To keep yours, install the packages and add only the imports and components you need. Keep your own CSS, such as `index.css`, and load it after `@lily-ui/css/styles`. Colors and typefaces set in your own CSS win over Lily UI, so remove them where you want the two to match.

In Web Components, don't set `textContent` or `innerHTML` on `<lily-button>`. That removes the button inside, and the keyboard no longer reaches it. To change the text, put a `<span>` inside and change its text.

## Typeface

Lily UI is designed for LINE Seed JP, but the font files are not included. Install this package. Without it, the page uses a font already on the device.

```bash
npm install @fontsource/line-seed-jp
```

Add these three lines to the first file your app loads: `src/main.tsx` for React and `src/main.ts` for Vue and Web Components in the Vite templates, and `app/layout.tsx` in Next.js.

```ts
import '@fontsource/line-seed-jp/400.css';
import '@fontsource/line-seed-jp/700.css';
import '@fontsource/line-seed-jp/800.css';
```

[Typography](typography.md) explains how to host the files yourself.

## Language of the built-in texts

Texts the components bring along, such as "Close" and "Next month", are in English unless you set a language. For a Japanese page, wrap the app in `LocaleProvider`. See [Localization](localization.md) for the three packages.

## Date and time components

DatePicker, TimePicker and the other date and time components use the Temporal API of JavaScript. Some browsers do not have it yet, so add a polyfill. You don't need it if you use none of these components.

```bash
npm install temporal-polyfill
```

Put these lines at the top of the file that loads first: `src/main.tsx` for React and `src/main.ts` for Vue and Web Components in the Vite templates.

```ts
import 'temporal-polyfill/global';
import 'temporal-polyfill/types/global';
```

The second line adds the types for TypeScript. JavaScript projects don't need it.

In Next.js, put the same lines in two files: `app/layout.tsx` for the server, and `instrumentation-client.ts`, next to the `app` folder, for the browser. DatePicker reads today's date, so wrap it in `<Suspense>` if the build reports an error about `Date.now()`.

```tsx
import { Suspense } from 'react';
import { DatePicker, FormField } from '@lily-ui/react';

export default function Page() {
  return (
    <Suspense>
      <FormField label="Date">
        <DatePicker />
      </FormField>
    </Suspense>
  );
}
```

## Light and dark

By default the colors follow the light or dark setting of the visitor's system. Write `<html data-theme="light">` to stay light. [Theming & dark mode](theming.md) shows how to add a switch.

## Leave it to an agent

To have an AI agent add Lily UI, give it this text. If you don't use React, change the name of the runtime and the package (`@lily-ui/react`).

```text
Add Lily UI to this project (React).

1. Read https://raw.githubusercontent.com/sueish-llc/lily-ui/main/docs/en/getting-started.md and follow the React steps to install @lily-ui/react and @lily-ui/css, version 0.2.0 or later, and load the typeface.
2. Replace one button on an existing screen with the Lily UI Button.
3. Check that the build passes and that the button works with the keyboard, then tell me which files you changed.
```

There is also a skill that explains how to use Lily UI. This command adds it to your agent. It is written for 0.2.0 or later. See the [AI usage guide](ai-usage.md).

```bash
npx skills add sueish-llc/lily-ui
```

## What to read next

- [Components](https://sueish-llc.github.io/lily-ui/en/components/), with live examples and code for each runtime.
- [Design tokens](tokens.md), for changing colors and spacing.
- [Accessibility](accessibility.md): what the components do, and what is left to you.
