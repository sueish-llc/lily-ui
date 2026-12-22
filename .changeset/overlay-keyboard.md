---
'@lily-ui/react': patch
'@lily-ui/vue': patch
'@lily-ui/web-components': patch
---

Fix keyboard behavior of dialogs, pickers and Dropdown.

- React: Modal, Drawer, Offcanvas and AlertDialog move focus inside when opened.
- Escape and outside clicks only close the topmost overlay, and the Escape that cancels an IME composition closes nothing.
- Dropdown follows the menu keyboard model: arrow keys, Home and End move between items, and Escape, Tab or choosing an item closes the menu and returns focus to the trigger. Plain text triggers now look like an outline button.
