---
'@lily-ui/css': patch
'@lily-ui/react': patch
'@lily-ui/vue': patch
'@lily-ui/web-components': patch
---

ExpandCard: keep the border, corners and shadow on the edge of the card while it grows and shrinks.

- The border used to stay at its first size and appear as a second frame inside the moving card. Your own `border`, `border-radius` and `box-shadow` on the card and the dialog now change smoothly from one to the other.
- The text no longer stretches or drifts sideways.
- On Android, tapping a card no longer leaves a blue highlight behind.
