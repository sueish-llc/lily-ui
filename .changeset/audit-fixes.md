---
'@lily-ui/css': minor
'@lily-ui/react': minor
'@lily-ui/vue': minor
'@lily-ui/web-components': minor
---

Fix the accessibility problems found by the WCAG audit.

- The title of Result is now a heading. It is an `<h2>` by default; set `headingLevel` (`heading-level` in Web Components) to fit your page.
- The names of the TreeSelect trigger and the MonthPicker months now contain their visible text, so voice control can find them.
- Descriptions shows one pair per row on narrow screens instead of overflowing sideways.
- Tree has a thicker focus ring.
