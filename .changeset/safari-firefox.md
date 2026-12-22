---
'@lily-ui/css': minor
'@lily-ui/react': minor
'@lily-ui/vue': minor
'@lily-ui/web-components': minor
---

Fix problems found by testing in Firefox and WebKit, the engine of Safari.

- With reduced motion, Safari no longer shows the old colors for a moment after the theme changes.
- Dragging cards and other parts that move no longer selects their text in Safari.
- ContextMenu gives focus back to where it was when it closes with Escape, Tab or a choice.
- Web Components: Tab continues from the button of PasswordInput after a click in Safari.
- The trigger of FloatButtonGroup stays in place when the group opens. It used to jump, so a second press hit one of the actions.
- FlowerField gets its colors when the styles load after the script. The flowers used to stay black.
