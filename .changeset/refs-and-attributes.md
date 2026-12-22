---
'@lily-ui/css': minor
'@lily-ui/react': minor
'@lily-ui/vue': minor
'@lily-ui/web-components': minor
---

Every React component now takes a ref, `className` and extra attributes such as `id` and `data-*`.

- They go to the root element. For overlays that is the dialog or popup itself.
- `aria-label`, `aria-labelledby` and `aria-describedby` name the element with the role, so a Modal without a title can be named with `aria-label`.
- Your own event handlers on Toolbar, FloatButtonGroup and Image no longer replace the built-in ones.
- In Vue, Modal, Drawer, Offcanvas, AlertDialog and CommandPalette also pass `class` and other attributes to the dialog.
