<!-- [日本語（正）](../motion.md) | English (translation) -->

# Motion (animation)

Lily's motion layer aims to be **correct just by using it**. Every value is
generated from tokens, the AAA accessibility bar is met, and behavior is the
same across React / Vue / Web Components.

It has three parts:

- Animation utility classes: the `.lily-animate` base plus about 80 `--<name>` classes.
- Motion strength switching: `data-motion` toggles between smooth and minimal.
- Presence: enter / exit animations tied to showing and hiding an element.

---

## 1. Animation utilities

The same two-class model as animate.css: the `.lily-animate` base plus an
animation-name modifier `.lily-animate--<name>`.

```html
<div class="lily-animate lily-animate--fade-in-up">Hello</div>
```

### Catalog (categories)

| Category | Examples |
| --- | --- |
| Entrances | `fade-in`, `fade-in-up`(`-big`), `zoom-in`, `slide-in-left`, `bounce-in`, `flip-in-x`, `back-in-up`, `roll-in`, `light-speed-in-right`, `jack-in-the-box` |
| Exits | `fade-out`, `zoom-out`, `slide-out-down`, `bounce-out`, `flip-out-y`, `back-out-left`, `roll-out`, `light-speed-out-left`, `hinge` |
| Attention | `bounce`, `flash`, `pulse`, `rubber-band`, `shake-x`/`shake-y`, `head-shake`, `swing`, `tada`, `wobble`, `jello`, `heart-beat` |

Play the complete list in Storybook under **Foundations/Animations**.

### Control modifiers (all token-derived)

| Purpose | Classes |
| --- | --- |
| Duration | `--fast`(500ms) / `--base`(800ms) / `--slow`(1200ms) / `--slower`(2000ms) |
| Delay | `--delay-sm` / `--delay-md` / `--delay-lg` / `--delay-xl` |
| Repeat | `--infinite` / `--repeat-2` / `--repeat-3` |
| Easing | `--ease-emphasized` / `--ease-accelerate` |
| UI duration (for overlays) | `--snappy` (`--lily-duration-base` = 200ms) |

```html
<div class="lily-animate lily-animate--pulse lily-animate--infinite">●</div>
```

> Every value is generated from `$animate-duration` / `$animate-delay` in
> `packages/css/src/styles/tokens/_primitives.scss`. There are no magic numbers.

### Typed helpers (React / Vue / Web Components)

To play an animation in response to an event, use `useAnimate` (`animate()` in
WC). Applying the same name again retriggers it, and `will-change` is set only
while the animation runs and removed when it ends. The `AnimationName` type
gives you completion.

```tsx
const { ref, play } = useAnimate<HTMLInputElement>();
// on invalid input: play('shake-x');
<input ref={ref} />
```

---

## 2. Motion tiers (smooth ⇄ minimal)

Separate from `prefers-reduced-motion` (the accessibility axis), `<html
data-motion>` carries a tier on a **performance axis**. Swapping the attribute
switches the CSS instantly (no reload).

| Tier | Behavior |
| --- | --- |
| `full` (default) | Plays animations at full length. |
| `minimal` | Simplifies entrances to `fade-in` and exits to `fade-out`, disables attention and infinite animations, and shortens durations. For phones and low-powered PCs. |
| `none` | Disables animations (instant). |

The effective level follows the weaker of the two axes: if the OS asks for
reduced motion, motion is minimized regardless of the attribute.

### Runtime

`MotionProvider` (a same-named component in Vue; `applyMotionLevel()` /
`autoMotion()` in WC) resolves `auto` from device signals (`deviceMemory` /
`hardwareConcurrency` / `saveData` / coarse pointer) and the OS setting, then
sets `data-motion`. Manual overrides and localStorage persistence are also
supported.

```tsx
<MotionProvider defaultPreference="auto">
  <App />
</MotionProvider>;
// anywhere: const { level, setPreference } = useMotionLevel();
```

To prevent FOUC, put `MotionScript` (`motionScript()` in Vue/WC) in `<head>`.

---

## 3. Presence (enter / exit)

A mechanism that keeps an element in the DOM until its exit animation finishes,
then removes it. Wrap with `<Presence>` or use `usePresence` directly. It is
tier-aware: under `minimal`/`none`/reduced motion it unmounts immediately
without waiting.

```tsx
<Presence present={open} enter="zoom-in" exit="zoom-out">
  <div className="card">…</div>
</Presence>
```

The major overlays such as `Modal` have it built in, so passing `open` is all it
takes to get enter/exit animations.

---

## 4. Effects (decorative animation)

`.lily-animate` is for one-shot entrances and exits. `.lily-fx` is for
decorations that keep moving on their own, or react when the cursor hovers over
them. Add an effect-name modifier to the `.lily-fx` base. Effects can be
stacked.

```html
<h1 class="lily-fx lily-fx--gradient-text">彩</h1>
<article class="lily-fx lily-fx--lift lily-fx--glow">…</article>
```

### Catalog

| Kind | Classes |
| --- | --- |
| Text | `gradient-text`, `shine-text`, `glitch` |
| Hover | `lift`, `grow`, `glare` |
| Ambient | `float`, `glow`, `shimmer`, `star-border` |
| Background | `aurora`, `gradient-bg` |

See the full list in Storybook under **Foundations/Effects**.

### Changing speed and color

Loop speed is governed by a single variable, `--lily-fx-duration`. Use
`--lively` (faster) and `--calm` (slower) to change everything at once. Colors
are changed via per-effect custom properties.

| Variable | Target |
| --- | --- |
| `--lily-fx-duration` | Speed of every loop |
| `--lily-fx-glow-color` | Color of `glow` |
| `--lily-fx-border-color` / `--lily-fx-border-width` | Color / width of `star-border` |
| `--lily-fx-shine-base` / `--lily-fx-shine-highlight` | Colors of `shine-text` |

### Typed helpers

React / Vue / Web Components export `EFFECT_NAMES`, `effectClass()`, and the
`EffectName` type. `effectClass('lift', 'glow')` returns
`lily-fx lily-fx--lift lily-fx--glow`.

### Motion strength & accessibility

- Under `data-motion="minimal"`, always-moving effects (`float` / `glow` /
  `aurora`, etc.) stop; only hover effects remain. Under `none`, everything
  stops.
- With reduced motion, the global reset stops the loops. Text effects stop while
  keeping their colors, so the text stays readable.
- Contrast of the text effects (measured):
  - `shine-text` only shines within the range of the body-text color, so it is
    safe even in body copy (minimum 10:1).
  - `glitch` never changes the text color itself; it only tints the offset
    shadows. The colors are chosen by the author, so it is safe in body copy.
  - `gradient-text` changes color substantially. It meets AAA on the normal
    backgrounds (`bg-canvas` / `bg-surface`), but drops to 6.7:1 on the dark
    theme's subtle background (`bg-subtle`). To reliably keep 7:1 in body copy,
    add `lily-fx--safe`: it switches to a shine between the body-text color and
    the brand color, staying at 7:1 or better on every background (measured
    7.06:1).

```html
<!-- For large headings (vivid) -->
<h1 class="lily-fx lily-fx--gradient-text">彩</h1>
<!-- Safe in body copy (7:1 or better) -->
<p class="lily-fx lily-fx--gradient-text lily-fx--safe">Stays readable, with a gentle flow.</p>
```

---

## 5. Blooming motion

Sixteen components share one kind of motion, taken from a lily opening and from the feel of things moved by hand.

| Component | Motion |
| --- | --- |
| `BeforeAfter` | The edge between two pictures bends like cloth as you move it. |
| `BloomToggle` | A press opens the bud, one petal after another. |
| `BloomProgress` | Petals open one by one as the work moves on. |
| `BloomReveal` | Photos and cards appear through an opening flower when they scroll into view. |
| `BloomSlider` | The stem bends as the thumb moves, and a higher value opens the flower further. |
| `CardFan` | Cards stacked like a folding fan turn with a sideways swipe. |
| `CardTable` | Cards on a table can be picked up, thrown and mixed by hand. |
| `ExpandCard` | The card you press grows from its place and shows the details. |
| `FlipCard` | A click or a sideways swipe turns the card over, in the direction of the swipe. |
| `FlowerField` | Flowers bend and open where you touch them. Use it behind a page heading. |
| `Marquee` | A band drifts past. Throw it, and the items swing until it is back at its own pace. |
| `PetalCover` | Sweep the petals away with a finger to see what is under them. |
| `PetalMenu` | The button opens into a flower, and each petal is a menu entry. |
| `RollingNumber` | Each digit rolls to its new value. |
| `ScrollStack` | Cards pile up as the page scrolls. |
| `ThemeToggle` | The new theme opens as a flower from the button. |

### Rules

- An answer to an action starts at the thing the user touched or pressed.
- It goes slightly past the end once, then settles. It never bounces repeatedly. A card thrown in `CardTable` slides to a stop and bounces off the edge. The stems in `FlowerField` and `BloomSlider` and the flower shape of `ThemeToggle` are exceptions.
- Neighbours, such as petals and digits, follow each other, `--lily-stagger` apart.
- Only the breeze in `FlowerField` and the band in `Marquee` keep moving without input, and a button stops each of them. `Marquee` also waits while the mouse or the keyboard focus is on it. Some of its flowers also open by themselves when the field appears, and `CardTable` deals its cards once when it comes into view. `BeforeAfter` sways once then, to show that it can be moved.

| Token | Value | Use |
| --- | --- | --- |
| `--lily-duration-bloom` | 900ms | The time one flower takes to open |
| `--lily-ease-spring` | `cubic-bezier(0.3, 1.4, 0.4, 1)` | Overshoots once, then settles |
| `--lily-stagger` | 45ms | Delay between neighbours |

### With less motion

Under reduced motion and `data-motion="none"` only the result is shown. `FlowerField` becomes a still picture, `Marquee` shows all its items in rows, and `ScrollStack` is an ordinary list. Under `minimal` the petals of `BloomToggle` and `PetalMenu` open together, the stem of `BloomSlider` stays straight, `CardTable` starts in rows and rearranges at once, `PetalCover` skips the last burst of petals, `BloomReveal` hides nothing, `Marquee` and `ScrollStack` stand still, the breeze stops (flowers still answer a touch), `CardFan` fades briefly, and `RollingNumber`, `BloomProgress`, `ExpandCard`, `FlipCard`, `BeforeAfter` and the theme change are instant.

### Use it for other changes

`bloomTransition` runs the flower from `ThemeToggle` on any change.

```ts
import { bloomTransition } from '@lily-ui/react';

// The second argument is the element or point the flower opens from.
bloomTransition(() => showNextPage(), event.currentTarget);
```

Browsers without View Transitions switch without animation. Wrap React state updates in `flushSync`.

### Throw petals

`scatterPetals` throws petals once from the button that was pressed, for a moment such as a finished order. They are gone within three seconds and never catch a click.

```ts
import { scatterPetals } from '@lily-ui/react';

scatterPetals(event.currentTarget); // change the number with { count: 40 }
```

Screen readers don't announce the petals, and they don't appear under `minimal`, `none` or reduced motion. Always say the result in text too.

### Change the page behind a storm of petals

`petalTransition` covers the window with petals and changes the page while it is hidden. Keep it for a big moment, such as opening the result of a draw.

```ts
import { petalTransition } from '@lily-ui/react';

petalTransition(() => showResult());
```

Under `minimal`, `none` or reduced motion the page changes at once. As with `bloomTransition`, wrap React state updates in `flushSync`.

---

## Accessibility (AAA)

- With reduced motion, the global reset (`_reset.scss`) caps durations at about
  0ms under `prefers-reduced-motion`. `.lily-animate` uses
  `animation-fill-mode: both`, so entrances settle in the visible state and an
  element never stays stuck hidden.
- Flashing such as `flash` stays below the threshold (2.3.1), and
  attention-seeking animations only run when you opt in.
- Infinite loops (`--infinite`) stop under `minimal` and reduced motion (2.2.2).
  Avoid overusing them.
- See [accessibility.md](accessibility.md) for details.
