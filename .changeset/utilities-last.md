---
'@lily-ui/css': patch
---

Fix utility classes that had no effect on components. `gap` on Stack always gave 12px, and a class such as `lily-mt-4` or `lily-rounded-sm` lost to the style of the component it was on. Utilities now come last in the stylesheet.
