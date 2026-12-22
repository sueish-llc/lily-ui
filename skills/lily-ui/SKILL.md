---
name: lily-ui
description: >-
  Build or change screens with Lily UI (@lily-ui/react, @lily-ui/vue, @lily-ui/web-components,
  @lily-ui/css): which component to pick, setup, accessibility (WCAG AAA) and motion. Use when a
  project depends on a @lily-ui package, when code contains lily-* classes or tags, or when the
  user asks for a UI made with Lily UI (Lily UI で画面を作る).
license: MIT
---

# Build screens with Lily UI

Lily UI gives you accessible components with AAA contrast in light and dark, 44px targets, focus
handling and a flower-like motion of its own. The same set exists for React, Vue and Web Components.
This file covers what the types don't tell you.

## Look up props in the installed package

Props change between versions, so read them from `node_modules` instead of guessing. The type files
hold every prop, its default and an example. You rarely need the `.js` or `.scss` files.

| Package          | File                                                                    |
| ---------------- | ----------------------------------------------------------------------- |
| React            | `node_modules/@lily-ui/react/dist/components/<Name>/<Name>.d.ts`        |
| Vue              | `node_modules/@lily-ui/vue/dist/components/<Name>/<Name>.vue.d.ts`      |
| Web Components   | `node_modules/@lily-ui/web-components/dist/components/<Name>.d.ts`      |

1. Pick components with the tables below, or from the full list in
   [references/components.md](references/components.md).
2. Read the type files of all of them in one command.
3. For Vue or Web Components, also read [references/vue.md](references/vue.md) or
   [references/web-components.md](references/web-components.md).

Complete React screens to start from: [a form](examples/booking-form.tsx) with an error summary, a
confirmation and a result, [a list](examples/order-list.tsx) with filters, row menus, deletion and
toasts, and [a shop page](examples/bouquet-shop.tsx) built around Lily's motion.

## Set up once

- Import `@lily-ui/css/styles` in the app entry, before your own CSS.
- Wrap the app in `ThemeProvider defaultMode="system"`. With server rendering, also put
  `ThemeScript` in `<head>`.
- Load the typeface. Lily is drawn for LINE Seed JP but doesn't ship it, so without this step the
  page falls back to a font of the system. Install `@fontsource/line-seed-jp` and import its
  `400.css`, `700.css` and `800.css` in the app entry. Skip it only if the project has its own font.
- For a Japanese page, wrap it in `<LocaleProvider locale="ja">`. Every built-in text ("Close",
  "Choose date", also those only screen readers get) and the format of dates and numbers follow.
  Japanese and English are included. For another language pass the texts in `messages`.
- Put `ToastProvider` inside `LocaleProvider` if you use `useToast`.
- Set `<html lang>` and a page title. `LocaleProvider` doesn't set `lang`.
- Date and time components need the Temporal API. Add `temporal-polyfill` and import
  `temporal-polyfill/global` first in the entry. Without it they throw in browsers that lack
  Temporal. Their values are `Temporal.PlainDate`, `Temporal.PlainTime` and so on, never strings.
  If TypeScript does not know `Temporal.PlainDate`, also import `temporal-polyfill/types/global`.
  Without its types, these values accept anything.

## Pick the right component

| You need                                   | Use                                                            |
| ------------------------------------------ | -------------------------------------------------------------- |
| App frame with a sidebar                   | `AppShell` + `SideNav`                                         |
| Website frame                              | `SkipLink`, `Navbar`, `<main>` with `Container`, `Footer`      |
| Confirm something serious or irreversible  | `AlertDialog` (a click outside doesn't close it)               |
| Edit or show content on top of the page    | `Modal`; `Drawer` when it belongs at an edge                   |
| Explain a control                          | `Tooltip` for a few words, `Popover` when it has controls      |
| Actions for one row or object              | `Dropdown`; `Menu` is only the list, without a trigger         |
| One of 2–5 options in a form               | `Radio` inside `Fieldset`                                      |
| One of many options                        | `Select`; `Combobox` when people would search                  |
| Switch a view or filter in place           | `SegmentedControl`; `Tabs` when each has its own panel         |
| Setting that applies at once               | `Switch`; `Checkbox` when a form is submitted later            |
| Bookable time slots                        | `Select` with the slots; `TimePicker` offers every time of day |
| A nearby date                              | `DatePicker`; `Input type="date"` for a birthday               |
| Wrong input                                | `FormField error` next to it and `ErrorSummary` above the form |
| Result of an action, page stays            | `useToast`                                                     |
| Result that replaces the page              | `Result`                                                       |
| Message that belongs to a place            | `Alert`                                                        |
| Nothing to show                            | `EmptyState` with a way forward                                |
| Status or count                            | `Badge`; `Chip` when it can be selected or removed             |
| Pairs of label and value                   | `Descriptions`; not inside a narrow card (see below)           |
| Rows and columns                           | `Table` with native `thead`, `tbody`, `tr`, `th` and `td`      |

If a component does the job, use it instead of your own markup with `lily-*` classes: focus, keyboard
and ARIA come from the component, not from the CSS.

## Mistakes that happen often

- **English names in a Japanese page.** This is a missing `LocaleProvider`. Don't translate every
  `…Label` prop by hand. Set one only when the page can be more exact than the built-in text, such as
  「次の花束」 for 「次のカード」.
- **Two landmarks.** `AppShell` already renders the skip link, `<header>` and `<main>`. Don't add
  your own.
- **A button in a button.** The `trigger` of `Dropdown` is the content of a button. Pass text, and
  name each row's trigger with `triggerProps={{ 'aria-label': … }}`.
- **A cut-off menu.** `Table responsive` scrolls sideways and clips a `Dropdown` inside it. With row
  menus, leave `responsive` out and make the rows fit narrow screens, for example by stacking the
  cells (see the list example).
- **Several controls in one `FormField`.** It connects its label, help and error to one control. Put
  checkboxes and radios in a `Fieldset`. That has no `error` prop, so connect the message yourself
  with `aria-describedby` (see the form example).
- **Focus only on the first failure.** `ErrorSummary` takes focus when it appears. Call `focus()` on
  its ref when a later submit fails too. Link its items to fields with `controlId`.
- **Content that vanishes while closing.** Dialogs fade out. Keep `open` separate from the data they
  show, so the text stays until they are gone.
- **The dangerous button first.** Dialogs focus their first control. In `actions`, put cancel before
  delete.
- **Gray bars in a card.** `Descriptions` gives its labels a gray background. In a narrow card, such
  as a plan to compare, use a plain `<dl>` with a line between the rows.
- **Lost focus.** When an action removes its own row or button, move focus to the next row or the
  heading.
- **Toasts with a time limit.** They stay until closed, on purpose. Don't set `duration` for
  anything people must read.

## Style with tokens

- Take every color, space, radius, shadow and text size from a `--lily-*` variable: for example
  `--lily-color-bg-surface`, `--lily-color-fg-muted`, `--lily-space-4`, `--lily-radius-lg`. They
  switch with the theme, so don't write a dark version.
- Use `Stack`, `Row`, `Col` and `Container` for layout and `Heading` and `Text` for type before
  writing CSS. `Heading` has no margin, and `Container` stays wide on large screens: add space
  around headings, and keep forms and text to about `40rem`.
- Colored text needs a `-text` token, such as `--lily-color-danger-text`, on `bg-canvas` or
  `bg-surface`. On `bg-subtle` and `bg-muted` some of them fall below 7:1.
- `--lily-color-border-default` is for cards and dividers. Outline your own controls with
  `--lily-color-border-control`, which has 3:1.
- To use a brand color, pass token overrides to `ThemeProvider` (`colors`, or `light` and
  `dark` for one theme) and check them with `findContrastIssues`.
- `data-density="compact"` makes targets smaller than 44px. Use it only for dense mouse-driven tools.

## Make it look designed

Defaults alone look plain. Decide what matters most on the screen and show it:

- one `solid` button per view; `outline` or `ghost` for the rest; `status="danger"` only for the
  final destructive step;
- keep headings in proportion: a section heading must look smaller than the page title. In app
  screens `<Heading level={3} as="h2">` gives an `h2` at the smaller size;
- group with space first, then a surface (`Card`), then a line;
- align numbers to the end with `font-variant-numeric: tabular-nums`;
- add icons where they speed up scanning (navigation, status). Lily ships none, so bring inline SVG
  with `aria-hidden="true"`;
- say what happens in words: 「予約を確定する」, not 「OK」.

Lily's own motion, such as flowers that open where you touch, is what sets a page apart from one
built without Lily UI. On a landing page or a shop, plan the page around it. In a form, keep it to
one moment at the end, and leave it out of tools people use all day. Read
[references/motion.md](references/motion.md) before you design the page.

## Check before you finish

1. Type-check and build.
2. Open the page in light and dark, at 1280px and 320px wide. Nothing scrolls sideways except a wide
   table in its own container.
3. Go through it with the keyboard only, including errors, menus, dialogs, and what has focus after
   each closes.
4. Run axe (or [kikori](https://github.com/vivil/kikori)) in every state, not only on load. Lily
   aims for AAA, so include `color-contrast-enhanced`.
5. Tell the user what you couldn't check, such as screen readers and real phones.
