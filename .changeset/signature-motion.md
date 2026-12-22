---
'@lily-ui/css': minor
'@lily-ui/react': minor
'@lily-ui/vue': minor
'@lily-ui/web-components': minor
---

Add five components that share one motion: something opens where you touch it, goes slightly too far once, and settles.

- BloomToggle is a favorite button whose bud opens into a lily.
- CardFan stacks cards like a folding fan. Swipe the front card away, or use the buttons or arrow keys.
- FlowerField draws lilies behind a page header. They sway, bend and open under the pointer, and a button stops the breeze.
- RollingNumber rolls each digit to its new value.
- ThemeToggle switches between light and dark, and the new theme opens in the shape of a flower. `bloomTransition` runs the same effect on any page change.

New tokens: `--lily-duration-bloom`, `--lily-ease-spring` and `--lily-stagger`. All of it stops or simplifies with reduced motion and the `data-motion` tiers.
