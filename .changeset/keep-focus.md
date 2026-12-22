---
'@lily-ui/react': minor
'@lily-ui/vue': minor
'@lily-ui/web-components': minor
---

Keep keyboard focus in place.

- Web Components keep focus when they re-render. Pressing a calendar's month button or leaving a date field with Tab no longer sends focus back to the top of the page.
- ScrollArea can be scrolled with the keyboard in every browser, and becomes a region once it has an `aria-label`.
