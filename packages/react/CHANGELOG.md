# @lily-ui/react

## 0.2.3

### Patch Changes

- 5999e5a: ExpandCard: keep the border, corners and shadow on the edge of the card while it grows and shrinks.
  - The border used to stay at its first size and appear as a second frame inside the moving card. Your own `border`, `border-radius` and `box-shadow` on the card and the dialog now change smoothly from one to the other.
  - The text no longer stretches or drifts sideways.
  - On Android, tapping a card no longer leaves a blue highlight behind.

- 0c5c558: The Homepage link on npm now opens the Lily UI site instead of the GitHub README.

## 0.2.2

### Patch Changes

- 361f606: Navbar: improve the menu on small screens.
  - It closes on Escape, which moves focus to the toggle, on a press outside, and when Tab moves focus out of the navbar.
  - In a sticky or fixed header, a menu taller than the screen scrolls, so every link can be reached.
  - Its open state can be controlled: `open`, `defaultOpen` and `onOpenChange` in React, `v-model:open` in Vue, and the `open` attribute with the `open-change` event in Web Components.

## 0.2.1

### Patch Changes

- 56af533: Pass `aria-label`, `aria-labelledby` and `aria-describedby` to the element with the role.
  - Web Components: most elements ignored them, so an icon-only `<lily-button aria-label="Search">` had no name. All elements now take the three attributes.
  - Vue: DatePicker, DateTimePicker, MonthPicker, Tabs, Image and CodeBlock put them on a wrapper without a role. They now go to the input, button, tab list, image or code. The same goes for `aria-labelledby` and `aria-describedby` on Combobox, TagInput, ColorPicker, TreeSelect and BeforeAfter.
  - Vue and Web Components: TimePicker, PinInput, RangeDual, DateRangePicker, DurationInput, Transfer and FileUpload become a group when they have a name. In React this was missing in DurationInput only.
  - Web Components: MonthPicker and FormField keep the name given to the control itself.

- 56af533: Navbar: close the menu on small screens when a link in it is followed, as AppShell does, and move focus to the toggle.
- d434296: Fix problems on phones.
  - Safari on iOS no longer zooms in when a small Input, Select, Combobox, TagInput or date field gets focus.
  - Modal and AlertDialog fit between the toolbars of the browser.
  - FloatButton, BackTop, Toast, Drawer and Offcanvas stay clear of the cutout and the home indicator on pages with `viewport-fit=cover`.
  - More Toasts than fit on the screen scroll, with the newest in view.
  - Offcanvas at the top or bottom is at least 12rem high, so its content shows on a phone held sideways.

## 0.2.0

### Minor Changes

- 0063c67: Add AppShell and SideNav to React, Vue and Web Components.
  - AppShell lays out a sidebar, a header and the main content. Below 992px the sidebar opens from a header button as a dialog.
  - SideNav lists page links, with optional groups and a marked current page. Links can go through a router with `renderLink` (React) or the `#link` slot (Vue).

- c2d2149: Fix the accessibility problems found by the WCAG audit.
  - The title of Result is now a heading. It is an `<h2>` by default; set `headingLevel` (`heading-level` in Web Components) to fit your page.
  - The names of the TreeSelect trigger and the MonthPicker months now contain their visible text, so voice control can find them.
  - Descriptions shows one pair per row on narrow screens instead of overflowing sideways.
  - Tree has a thicker focus ring.

- 36be93e: An open DatePicker or DateTimePicker no longer makes a narrow screen scroll sideways in Safari, which ignores a `max-width` on tables.
- 25a8375: Add five components for landing pages, shops and portfolios.
  - FlipCard has a front and a back. Click it or swipe it to turn it, also as a card in CardTable and CardFan.
  - Marquee is an endless band of logos or reviews that can be thrown by hand and stopped with a button.
  - BeforeAfter compares two pictures with an edge to move between them.
  - BloomReveal shows photos and cards through an opening flower when they scroll into view.
  - ScrollStack piles up cards while the page scrolls.

  With reduced motion nothing drifts, hides or piles up.

- 0063c67: Add three components to React, Vue and Web Components.
  - SkipLink jumps past navigation to the main content. The `.lily-skip-link` class moved from the utilities to the component styles and keeps its name.
  - ErrorSummary lists form errors above the form, takes focus when they appear, and links to each field.
  - PasswordInput can show the typed text and hides it again on submit.

- f15dfd3: Connect FormField to every form control, and fix Combobox values.
  - FormField passes its label, help, error and required state to the date and time pickers, Checkbox, Switch, Radio, FileUpload, Rating, PinInput and the other form controls that ignored it. In a required field these controls now take part in native form validation.
  - FormField accepts `controlId` (`control-id`), and its label follows an `id` set on the control.
  - Combobox submits the selected value instead of its label, lists every option until the text is edited, and no longer keeps text that matches no option.

- 64c9922: Keep keyboard focus and hover cards in place.
  - Web Components keep focus when they re-render. Pressing a calendar's month button or leaving a date field with Tab no longer sends focus back to the top of the page.
  - ScrollArea can be scrolled with the keyboard in every browser, and becomes a region once it has an `aria-label`.
  - HoverCard stays open while the pointer moves slowly from the trigger onto the card.

- 421ec73: Add `LocaleProvider` (`<lily-locale-provider>` in Web Components). It sets the language of the texts that components bring along, such as "Close" or "Previous month", including those only screen readers get, and the format of dates and numbers. Texts are included in English and Japanese, and can be replaced with `messages`. A text passed to a component, like `closeLabel`, still comes first.

  **Breaking:** without a provider the texts are in English. A few were in Japanese before: the texts of FileUpload, the month buttons of Calendar and the placeholder of CommandPalette. Wrap the app in `<LocaleProvider locale="ja">` to get Japanese in every component.

  A component's own `locale` now also sets the language of its texts, not only of its dates.

  Fixes: the text field of `TagInput` gets the name passed as `aria-label`, and `<lily-back-top>` keeps its arrow after an attribute changes.

- a4ab360: Make React, Vue and Web Components look and behave the same.

  All packages:
  - Tooltip and Popover open below their trigger. They used to cover it.
  - ContextMenu opened from the keyboard appears at the focused element, not at the corner of the page.
  - TimeZoneSelect is blank until a zone is chosen. It used to look as if the first zone was chosen.
  - Watermark works with text that contains `&` or `<`.

  Vue:
  - `disabled`, `name` and other native attributes now reach the control in Checkbox, Switch, Radio, NumberInput, PasswordInput and TimeZoneSelect.
  - Col gets its base class, Textarea no longer shows `<slot />` as its text, and Toolbar has one Tab stop and a name.
  - Popover stays open when you click inside it, and CommandPalette takes focus when it starts open.

  Web Components:
  - ButtonGroup, InputGroup, ListGroup, Grid, Ratio and other components that style their children look as they do in the other packages.
  - Button with `as="a"` keeps `href`, `target` and `rel`.
  - CodeBlock shows the `code` attribute, TreeSelect follows `value`, and FileUpload keeps the chosen files in its form field.
  - NumberInput passes on `name`, `placeholder`, `required` and `readonly`.
  - Modal has `slot="footer"`, AlertDialog has `slot="actions"` and ContextMenu has `slot="trigger"`.
  - Tooltip, Popover and HoverCard keep focus on their trigger and put ARIA on it.

- 8b7bc2e: Add four components and a function to the blooming motion.
  - PetalMenu is a round button that opens into a flower with one action on each petal. Near an edge it moves inward so that every petal stays on screen.
  - BloomSlider is a native range with a lily on its thumb. The stem bends as the thumb moves, and the flower opens as the value rises.
  - BloomProgress shows progress as a lily that opens petal by petal.
  - ExpandCard grows from its place into a dialog with the details, and shrinks back when closed.
  - `scatterPetals` throws petals from an element once, for a finished order or a saved form.

  All of it stops or simplifies with reduced motion and the `data-motion` tiers.

- 82cdb56: Add two components to play with by hand, and a page change behind petals.
  - CardTable spreads cards on a table. Pick one up and throw it, or push the others with it. Buttons shuffle the cards, which picks one, and line them up.
  - PetalCover hides content under lily petals. Sweep them away with a finger or the pointer, or press the button.
  - `petalTransition` blows petals across the window and changes the page while they hide it.

  With reduced motion the result appears at once.

- f15dfd3: Support the Next.js App Router. Modules that need the client declare `'use client'`, so components can be imported from Server Components. `DropdownItem`, `DropdownDivider`, `ContextMenuItem` and `ContextMenuDivider` are exported by name, because Server Components can't use `Dropdown.Item`.
- cb24abf: Every React component now takes a ref, `className` and extra attributes such as `id` and `data-*`.
  - They go to the root element. For overlays that is the dialog or popup itself.
  - `aria-label`, `aria-labelledby` and `aria-describedby` name the element with the role, so a Modal without a title can be named with `aria-label`.
  - Your own event handlers on Toolbar, FloatButtonGroup and Image no longer replace the built-in ones.
  - In Vue, Modal, Drawer, Offcanvas, AlertDialog and CommandPalette also pass `class` and other attributes to the dialog.

- 9f11551: Fix problems found by testing in Firefox and WebKit, the engine of Safari.
  - With reduced motion, Safari no longer shows the old colors for a moment after the theme changes.
  - Dragging cards and other parts that move no longer selects their text in Safari.
  - ContextMenu gives focus back to where it was when it closes with Escape, Tab or a choice.
  - Web Components: Tab continues from the button of PasswordInput after a click in Safari.
  - The trigger of FloatButtonGroup stays in place when the group opens. It used to jump, so a second press hit one of the actions.
  - FlowerField gets its colors when the styles load after the script. The flowers used to stay black.

- 7ed58b9: Add five components that share one motion: something opens where you touch it, goes slightly too far once, and settles.
  - BloomToggle is a favorite button whose bud opens into a lily.
  - CardFan stacks cards like a folding fan. Swipe the front card away, or use the buttons or arrow keys.
  - FlowerField draws lilies behind a page header. They sway, bend and open under the pointer, and a button stops the breeze.
  - RollingNumber rolls each digit to its new value.
  - ThemeToggle switches between light and dark, and the new theme opens in the shape of a flower. `bloomTransition` runs the same effect on any page change.

  New tokens: `--lily-duration-bloom`, `--lily-ease-spring` and `--lily-stagger`. All of it stops or simplifies with reduced motion and the `data-motion` tiers.

- 6381d0f: **Breaking:** use the same prop names for the same thing in every component. The old names no longer work:

  | Component                                                                                         | Before                                          | After                                          | Packages            |
  | ------------------------------------------------------------------------------------------------- | ----------------------------------------------- | ---------------------------------------------- | ------------------- |
  | Drawer                                                                                            | `anchor="left"`, `anchor="right"`               | `placement="start"`, `placement="end"`         | all                 |
  | Drawer                                                                                            | `anchor="top"`, `anchor="bottom"`               | `placement="top"`, `placement="bottom"`        | all                 |
  | Drawer                                                                                            | type `DrawerAnchor`                             | type `DrawerPlacement`                         | all                 |
  | Drawer                                                                                            | class `lily-drawer--left`, `lily-drawer--right` | class `lily-drawer--start`, `lily-drawer--end` | CSS                 |
  | Drawer                                                                                            | `ariaLabel`                                     | `aria-label`                                   | React               |
  | Chip                                                                                              | `small`                                         | `size="sm"`                                    | all                 |
  | Splitter                                                                                          | `size`, `defaultSize`                           | `value`, `defaultValue`                        | React               |
  | Splitter                                                                                          | `size`                                          | `value`                                        | Web Components      |
  | DateTimePicker, DurationInput                                                                     | `status="danger"`                               | `invalid`                                      | all                 |
  | Calendar, Cascader, ColorPicker, Combobox, CommandPalette, Menu, SegmentedControl, TagInput, Tree | `label`                                         | `aria-label`                                   | Vue, Web Components |
  | NumberInput, TreeSelect                                                                           | `label`                                         | `aria-label`                                   | Web Components      |
  | Select, TimeZoneSelect                                                                            | native `size` (number of rows)                  | `size` is now the control size                 | React, Vue          |
  | Tooltip, Popover, HoverCard                                                                       | `class` and other attributes on the wrapper     | on the popup                                   | Vue                 |

  Also new:
  - Select, DatePicker, DateRangePicker, TimePicker, TimeZoneSelect and TagInput take `size` (`sm`, `md` or `lg`), and Chip also comes in `lg`.
  - The text of DateTimePicker follows its `size`, like in the other inputs.
  - Modal, Offcanvas and the in-flow Drawer without a title can be named with `aria-label` in Web Components.
  - DurationInput marks its fields as invalid for screen readers.

- b501f77: Make controls easier to see and use.
  - New `--lily-color-border-control` token (3:1 or more in both themes) outlines inputs, pickers, FileUpload, the off state of Switch, the selected SegmentedControl option and empty Rating stars. Cards, dividers and other decorative borders are unchanged.
  - The focus ring is darker in the light theme and has a surface-colored edge, so it stays visible on photos and colored fills.
  - DatePicker, DateTimePicker, DateRangePicker, DurationInput, NumberInput, PinInput, Fieldset, Transfer, Cascader and Stepper no longer overflow at 320px.
  - Targets are at least 44px at the default density: `--lily-control-h-sm` and `-md` are now 44px and `-lg` is 52px (were 32, 40 and 48). `sm` keeps its smaller text and padding. Menu items, tree rows, calendar days, color swatches, rating stars, checkbox labels, breadcrumb links and Carousel indicators follow. `data-density="compact"` keeps its smaller sizes.
  - Avatar and Stepper markers keep their size; they no longer follow `--lily-control-h-*`.
  - The FloatButtonGroup trigger is a proper circle, and its closed items can no longer be reached with Tab.
  - Stepper descriptions sit under their label instead of running into it.
  - Selected Tree and Cascader rows, FileUpload hints and Image fallback text now reach 7:1 in the dark theme.

### Patch Changes

- 2028f77: An open DatePicker, DateTimePicker or MonthPicker stays on the screen when its field starts far in, for example inside a Card on a phone.
- 2028f77: The button of FileUpload is named by all of its visible text, including the `hint`, so voice control can find it in a FormField. The hint is no longer read twice.
- bc46db5: Fix keyboard behavior of dialogs, pickers and Dropdown.
  - React: Modal, Drawer, Offcanvas and AlertDialog move focus inside when opened.
  - Escape and outside clicks only close the topmost overlay, and the Escape that cancels an IME composition closes nothing.
  - Dropdown follows the menu keyboard model: arrow keys, Home and End move between items, and Escape, Tab or choosing an item closes the menu and returns focus to the trigger. Plain text triggers now look like an outline button.

- 2028f77: Fix the types of props that take a token, such as `gap` of Stack. In a project that uses the published package they accepted anything.
