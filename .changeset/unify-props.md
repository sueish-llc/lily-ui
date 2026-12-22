---
'@lily-ui/css': minor
'@lily-ui/react': minor
'@lily-ui/vue': minor
'@lily-ui/web-components': minor
---

Use the same prop names for the same thing in every component. This breaks existing code that uses the old names:

| Component | Before | After | Packages |
| --- | --- | --- | --- |
| Drawer | `anchor="left"`, `anchor="right"` | `placement="start"`, `placement="end"` | all |
| Drawer | `anchor="top"`, `anchor="bottom"` | `placement="top"`, `placement="bottom"` | all |
| Drawer | type `DrawerAnchor` | type `DrawerPlacement` | all |
| Drawer | class `lily-drawer--left`, `lily-drawer--right` | class `lily-drawer--start`, `lily-drawer--end` | CSS |
| Drawer | `ariaLabel` | `aria-label` | React |
| Chip | `small` | `size="sm"` | all |
| Splitter | `size`, `defaultSize` | `value`, `defaultValue` | React |
| Splitter | `size` | `value` | Web Components |
| DateTimePicker, DurationInput | `status="danger"` | `invalid` | all |
| Calendar, Cascader, ColorPicker, Combobox, CommandPalette, Menu, SegmentedControl, TagInput, Tree | `label` | `aria-label` | Vue, Web Components |
| NumberInput, TreeSelect | `label` | `aria-label` | Web Components |
| Select, TimeZoneSelect | native `size` (number of rows) | `size` is now the control size | React, Vue |
| Tooltip, Popover, HoverCard | `class` and other attributes on the wrapper | on the popup | Vue |

Also new:

- Select, DatePicker, DateRangePicker, TimePicker, TimeZoneSelect and TagInput take `size` (`sm`, `md` or `lg`), and Chip also comes in `lg`.
- The text of DateTimePicker follows its `size`, like in the other inputs.
- Modal, Offcanvas and the in-flow Drawer without a title can be named with `aria-label` in Web Components.
- DurationInput marks its fields as invalid for screen readers.
