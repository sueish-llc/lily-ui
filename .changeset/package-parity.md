---
'@lily-ui/css': minor
'@lily-ui/react': minor
'@lily-ui/vue': minor
'@lily-ui/web-components': minor
---

Make React, Vue and Web Components look and behave the same.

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
