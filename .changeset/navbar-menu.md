---
'@lily-ui/css': patch
'@lily-ui/react': patch
'@lily-ui/vue': patch
'@lily-ui/web-components': patch
---

Navbar: improve the menu on small screens.

- It closes on Escape, which moves focus to the toggle, on a press outside, and when Tab moves focus out of the navbar.
- In a sticky or fixed header, a menu taller than the screen scrolls, so every link can be reached.
- Its open state can be controlled: `open`, `defaultOpen` and `onOpenChange` in React, `v-model:open` in Vue, and the `open` attribute with the `open-change` event in Web Components.
