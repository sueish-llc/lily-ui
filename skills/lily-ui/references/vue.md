# Vue

The components, props and class names match React. The differences:

- `v-model` holds the value: `<Input v-model="name" />`, `<Tabs v-model="tab" :items="items" />`.
  Dialogs (`Modal`, `AlertDialog`, `Drawer`, `Offcanvas`) take `:open` and `@close`, not
  `v-model:open`.
- Texts such as `label`, `help`, `error` and `title` are string props. Rich content goes into a slot
  of the same name.
- Parts are separate exports: `CardBody`, `DropdownItem`, not `Card.Body`.
- Callbacks are events: `onChange` is `@change` or `update:modelValue`, `onClose` is `@close`.
- `<LocaleProvider locale="ja">` works as in React and goes around `ToastProvider`.
- `ToastProvider` and `useToast()` work as in React. `useToast` needs the provider above it.
- For server rendering, put the output of `themeScript()` in `<head>`.

A form with an error summary and a confirmation: [../examples/BookingForm.vue](../examples/BookingForm.vue)
