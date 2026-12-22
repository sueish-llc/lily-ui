<!-- [日本語（正）](../accessibility.md) | English (translation) -->

# Accessibility (WCAG 2.1 AAA)

Lily UI is designed so that an app built with it can reach **WCAG 2.1 AAA**.
Accessibility is a shared responsibility: the library provides accessible
building blocks and guardrails; your composition and content choices complete
the picture.

## What the library guarantees

- **Visible keyboard focus** (2.4.7): a consistent `:focus-visible` ring on all
  interactive components, never removed without a replacement. A thin edge inside
  and outside the ring (white in light, near-black in dark) keeps it visible on
  photos and colored fills.
- **Visible input outlines** (1.4.11): inputs and pickers are outlined with
  `--lily-color-border-control`, at least 3:1 against page and surface
  backgrounds in both themes. Card borders and dividers use the softer
  `--lily-color-border-default`.
- **Large targets** (2.5.5): at the default density, buttons, inputs, menu items
  and other controls are at least 44px. The exceptions are links in text, the
  Splitter bar (it looks thin but responds over a wider area), and the width of
  calendar days and PinInput fields on screens narrower than 360px. The
  `compact` density goes below 44px, so use it on screens operated mainly with a
  mouse.
- **Reduced motion** (2.3.3): animations honor `prefers-reduced-motion`.
- **Color is not the only signal** (1.4.1): status is conveyed via text/icons,
  not color alone.
- **Resizable text** (1.4.4): all sizing is `rem`-based; the root size follows
  the user's browser preference.
- **Contrast** (1.4.3/1.4.6): in the default theme every text/background pair
  meets AAA (7:1 body, 4.5:1 large text, 3:1 non-text). For body-size colored
  text and links, use `--lily-color-*-text` (`primary-text` / `accent-text` /
  `danger-text` / `warning-text` / `success-text` / `info-text`). The solid
  action/status fills (`primary` / `danger` / `success` / `info`) are deepened so
  their on-fill text (white in light mode, near-black in dark mode) clears 7:1 in
  the default state — **filled controls are AAA**. `warning` keeps its yellow with
  near-black text (8.7:1; its transient hover is ~6.3:1). `accent` (藤 fuji) stays
  vivid for emphasis/decoration — no component renders body text on it.
- **Screen-reader utilities**: `.lily-visually-hidden`.
- **Bypass blocks (2.4.1)**: put `SkipLink` first on the page so keyboard users can jump past navigation.
- **Error identification (3.3.1)**: show `ErrorSummary` above a form after a failed submit. It takes focus when errors first appear and links to each field. If errors remain after another submit, call `focus()` to return to the list.
- **Accessible authentication (WCAG 2.2, 3.3.8)**: `PasswordInput` allows pasting and password managers, and can show the typed text.
- **Correct roles/states** in components (e.g. `aria-busy` on loading buttons,
  `aria-disabled` for non-native disabled controls).
- **Automated checks**: every component has a `*.a11y.test.tsx` (vitest-axe). In CI,
  [kikori](https://github.com/vivil/kikori) also opens the component stories in a
  real browser and audits them up to WCAG 2.2 AAA, and any new failure fails the
  build. The audit uses the light theme. Accepted failures are listed with their
  reasons in [`audit-known.json`](../../apps/e2e/audit-known.json).

## What you are responsible for

- **Contrast of custom themes** (1.4.3/1.4.6/1.4.11): if you override color
  tokens, re-verify contrast (≥ 7:1 body text, ≥ 4.5:1 large text, ≥ 3:1 UI
  boundaries).
- **Meaningful labels/alt text** for your content and icons.
- **Logical heading structure** and landmark regions at the page level.
- **Focus management** across navigation/route changes.

## "Complete AAA compliance" — a note

No component library can _unilaterally_ guarantee full-page AAA conformance,
because some criteria depend on content and composition (contrast of chosen
colors, heading order, page landmarks). Lily UI's goal is to make the accessible
path the **default and the easy one**, and to fail loudly (tests, CI) when a
component regresses.

## Testing

```bash
pnpm test:a11y     # vitest-axe across components
pnpm dev           # Storybook → a11y panel per story
```
