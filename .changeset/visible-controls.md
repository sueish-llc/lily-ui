---
'@lily-ui/css': minor
'@lily-ui/react': minor
'@lily-ui/vue': minor
'@lily-ui/web-components': minor
---

Make controls easier to see and use.

- New `--lily-color-border-control` token (3:1 or more in both themes) outlines inputs, pickers, FileUpload, the off state of Switch, the selected SegmentedControl option and empty Rating stars. Cards, dividers and other decorative borders are unchanged.
- The focus ring is darker in the light theme and has a surface-colored edge, so it stays visible on photos and colored fills.
- DatePicker, DateTimePicker, DateRangePicker, DurationInput, NumberInput, PinInput, Fieldset, Transfer, Cascader and Stepper no longer overflow at 320px.
- Targets are at least 44px at the default density: `--lily-control-h-sm` and `-md` are now 44px and `-lg` is 52px (were 32, 40 and 48). `sm` keeps its smaller text and padding. Menu items, tree rows, calendar days, color swatches, rating stars, checkbox labels, breadcrumb links and Carousel indicators follow. `data-density="compact"` keeps its smaller sizes.
- Avatar and Stepper markers keep their size; they no longer follow `--lily-control-h-*`.
- The FloatButtonGroup trigger is a proper circle, and its closed items can no longer be reached with Tab.
- Stepper descriptions sit under their label instead of running into it.
- Selected Tree and Cascader rows, FileUpload hints and Image fallback text now reach 7:1 in the dark theme.
