<!-- English | [日本語](README.ja.md) -->

# Lily UI

UI components for React, Vue and Web Components: lilies that bloom when you touch them, cards you can throw and shuffle, petals to scatter, and the everyday parts such as date pickers and tables.

[Try it on the site](https://sueish-llc.github.io/lily-ui/en/) · [Getting started](docs/en/getting-started.md) · [Storybook](https://sueish-llc.github.io/lily-ui/storybook/)

- React, Vue and Web Components have almost the same components, with the same class names. Nearly every component is shown in a browser and compared to check that the look has not drifted.
- The accessibility target is WCAG 2.1 AAA. The tests only run in Chromium; Safari, Firefox and screen readers have not been checked yet. See [Accessibility](docs/en/accessibility.md).
- Light and dark themes are included, and colors and spacing are CSS custom properties you can change.
- Prop names are the same in every component: `size` for size, `status` for the status color.

## Packages

| Package                                | What it is                                                                             | Published  |
| -------------------------------------- | -------------------------------------------------------------------------------------- | ---------- |
| [`@lily-ui/css`](packages/css)         | Design tokens, themes, utility classes, component styles. Framework-agnostic CSS/SCSS. | ✅         |
| [`@lily-ui/react`](packages/react)     | React components: markup, behavior, ARIA, types. Styling via `@lily-ui/css`.           | ✅         |
| [`@lily-ui/vue`](packages/vue)         | Vue 3 components — the React set mirrored one-for-one. Styling via `@lily-ui/css`.      | ✅         |
| [`@lily-ui/web-components`](packages/web-components) | Framework-agnostic custom elements (`<lily-*>`, light-DOM). Styling via `@lily-ui/css`. | ✅         |
| [`@lily-ui/storybook`](apps/storybook) | Storybook docs / preview site.                                                         | 🚫 private |
| [`@lily-ui/docs`](apps/docs)           | Brand / documentation site (Astro), deployed to GitHub Pages.                          | 🚫 private |
| [`@lily-ui/e2e`](apps/e2e)             | Real-browser tests and the accessibility audit.                                        | 🚫 private |

## Getting started

For version 0.2.0 or later. Until 0.2.0 is on npm, these commands install 0.1.0, so please wait for the release. This is the React example; [Getting started](docs/en/getting-started.md) also covers Vue, Web Components and Next.js.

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

To leave it to an AI agent, use [this request](docs/en/getting-started.md#leave-it-to-an-agent).

## Develop (monorepo)

```bash
pnpm install
pnpm dev              # Storybook (apps/storybook) on :6006
pnpm test             # unit + a11y across packages
pnpm build            # build every publishable package (css, react, vue, web-components)
pnpm lint             # eslint + stylelint
```

Requires **pnpm** (`corepack enable`) and **Node 26+** — the project targets
Node 26, whose runtime ships the [Temporal API](https://tc39.es/proposal-temporal/docs/)
natively. The date helpers are built on it. To use the
date components in an app, see
[Date and time components](docs/en/getting-started.md#date-and-time-components).

## Documentation

Docs are bilingual. Japanese is the source of truth (in `docs/`); English
translations live in [`docs/en/`](docs/en/). Each page links to the other
language at the top.

- [Getting started](docs/en/getting-started.md)
- [Design language — 彩 (Sai)](docs/design-language.md) — the worldview behind every token
- [AI usage guide](docs/en/ai-usage.md)
- [Architecture](docs/architecture.md)
- [Theming & dark mode](docs/theming.md)
- [Typography & LINE Seed setup](docs/typography.md)
- [Accessibility](docs/accessibility.md)
- [Design tokens](docs/tokens.md)
- [Motion](docs/motion.md)
- [Framework ports (Vue & Web Components)](docs/framework-ports.md)
- [Component catalog & plans](docs/roadmap.md)
- [Contributing](CONTRIBUTING.md)

## License

MIT for this project's own code and styles.

The recommended typeface, LINE Seed, is distributed separately under the SIL
Open Font License 1.1 and is owned by its respective rights holders. This project
references the family by name only and does not bundle or redistribute the font
files; you host them yourself under the font's own license.
