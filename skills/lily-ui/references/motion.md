# Motion

Lily's motion is a lily opening: it starts where the person touches, goes slightly too far once, and
settles. Ordinary feedback (dialogs, menus, toasts) already moves. Add the parts below on purpose.

## Where it fits

| Moment                                  | Use                                                          |
| --------------------------------------- | ------------------------------------------------------------ |
| An order, booking or goal is completed  | `scatterPetals(button)`, together with a `Result` or a toast |
| Like or favorite                        | `BloomToggle`                                                |
| Light and dark switch                   | `ThemeToggle`                                                |
| Header of a landing page                | `FlowerField`, once per page                                 |
| A few things to compare or browse       | `CardFan`; the front card can be the choice                  |
| A picture or card with more to read     | `ExpandCard`                                                 |
| A question and answer, or a word card   | `FlipCard`, also inside `CardFan` and `CardTable`            |
| Two states of one picture               | `BeforeAfter`; also tell the difference in text or `alt`     |
| Photos and cards further down a page    | `BloomReveal`, never the first heading                       |
| Features or steps told while scrolling  | `ScrollStack`                                                |
| Customer logos or short reviews         | `Marquee`, once per page                                     |
| Drawing one of several cards, for fun   | `CardTable`                                                  |
| A coupon or a surprise                  | `PetalCover`                                                 |
| A total that changes with the input     | `RollingNumber`                                              |
| Steps toward a goal                     | `BloomProgress`                                              |
| A rating or amount where feel matters   | `BloomSlider`                                                |
| 2–6 creation actions on a touch screen  | `PetalMenu`                                                  |
| A rare big change, such as a result     | `petalTransition(update)`                                    |

## How much, by kind of screen

- **Landing page, shop, portfolio, event.** Motion is part of the impression, so several parts may
  work together when each answers one thing the person does. The
  [bouquet shop](../examples/bouquet-shop.tsx) goes: touch the flowers, turn the cards, change the
  number, send the order.
- **Sign-up, booking, member page.** One moment, at the end: petals when it is done.
- **Admin and daily tools.** None, apart from `ThemeToggle`.

Before adding a part, finish the sentence "when the person …, the … opens". If you can't, leave it
out.

## Use them

Petals start from the thing that changed. If the button disappears with the form, start them from
the result, and move focus there too:

```tsx
useEffect(() => {
  if (!done || !resultRef.current) return;
  resultRef.current.focus();
  scatterPetals(resultRef.current);
}, [done]);
```

`petalTransition` and `bloomTransition` change the page while it is covered, so React has to update
at once:

```tsx
import { flushSync } from 'react-dom';

petalTransition(() => flushSync(() => setOpened(true)));
// A flower that opens from the pressed button:
bloomTransition(() => flushSync(() => setView('detail')), event.currentTarget);
```

- `FlowerField` takes the page heading as its children and is the full width of the page. Its two
  buttons have English names by default: set all four `…Label` props.
- `CardFan` needs `label`, `previousLabel` and `nextLabel`.
- `RollingNumber` is not announced when it changes. Wrap it in an `aria-live="polite"` element if
  people need to hear the new number.

## Where it doesn't

- Errors, deletion, payment problems, and medical or other serious news.
- Admin tables and tools used all day. `ThemeToggle` is enough there.
- Every link or button. If everything blooms, nothing stands out.

## Rules

- The motion says nothing by itself. `scatterPetals` is silent for screen readers and does nothing
  with reduced motion, so always write the result in text.
- Prefer the parts above to your own keyframes. If you need your own, use the
  `--lily-duration-*` and `--lily-ease-*` tokens, and turn it off under `prefers-reduced-motion`.
- For a plain entrance use the `lily-animate lily-animate--fade-in-up` classes, or `Presence` when
  something also leaves.
- `lily-fx` classes decorate a heading or a card, such as `lily-fx lily-fx--lift`. Keep looping ones
  to one per page.
- Only `FlowerField` and `Marquee` keep moving on their own, and both bring a button that stops them.
  Anything else that moves for more than five seconds needs such a button too.
