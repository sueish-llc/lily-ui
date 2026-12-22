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
| A few things to compare or browse       | `CardFan`                                                    |
| Drawing one of several cards, for fun   | `CardTable`                                                  |
| A coupon or a surprise                  | `PetalCover`                                                 |
| A total that changes with the input     | `RollingNumber`                                              |
| Steps toward a goal                     | `BloomProgress`                                              |
| A rating or amount where feel matters   | `BloomSlider`                                                |
| 2–6 creation actions on a touch screen  | `PetalMenu`                                                  |
| A rare big change, such as a result     | `petalTransition(update)`                                    |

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
- Nothing but `FlowerField` may keep moving on its own for more than five seconds without a button to
  stop it. `FlowerField` brings that button.
