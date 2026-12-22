---
'@lily-ui/web-components': patch
'@lily-ui/vue': patch
'@lily-ui/react': patch
---

Pass `aria-label`, `aria-labelledby` and `aria-describedby` to the element with the role.

- Web Components: most elements ignored them, so an icon-only `<lily-button aria-label="Search">` had no name. All elements now take the three attributes.
- Vue: DatePicker, DateTimePicker, MonthPicker, Tabs, Image and CodeBlock put them on a wrapper without a role. They now go to the input, button, tab list, image or code. The same goes for `aria-labelledby` and `aria-describedby` on Combobox, TagInput, ColorPicker, TreeSelect and BeforeAfter.
- Vue and Web Components: TimePicker, PinInput, RangeDual, DateRangePicker, DurationInput, Transfer and FileUpload become a group when they have a name. In React this was missing in DurationInput only.
- Web Components: MonthPicker and FormField keep the name given to the control itself.
