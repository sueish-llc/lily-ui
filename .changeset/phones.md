---
'@lily-ui/css': patch
'@lily-ui/react': patch
'@lily-ui/vue': patch
'@lily-ui/web-components': patch
---

Fix problems on phones.

- Safari on iOS no longer zooms in when a small Input, Select, Combobox, TagInput or date field gets focus.
- Modal and AlertDialog fit between the toolbars of the browser.
- FloatButton, BackTop, Toast, Drawer and Offcanvas stay clear of the cutout and the home indicator on pages with `viewport-fit=cover`.
- More Toasts than fit on the screen scroll, with the newest in view.
- Offcanvas at the top or bottom is at least 12rem high, so its content shows on a phone held sideways.
