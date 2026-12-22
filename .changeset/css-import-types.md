---
'@lily-ui/css': patch
---

Fix the type error on `import '@lily-ui/css/styles'` in new TypeScript projects.

TypeScript 6 and later report imports of CSS files that have no types. `@lily-ui/css/styles` and `@lily-ui/css/styles/fonts` now have them.
