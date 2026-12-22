---
'@lily-ui/css': minor
'@lily-ui/react': minor
'@lily-ui/vue': minor
'@lily-ui/web-components': minor
---

Connect FormField to every form control, and fix Combobox values.

- FormField passes its label, help, error and required state to the date and time pickers, Checkbox, Switch, Radio, FileUpload, Rating, PinInput and the other form controls that ignored it. In a required field these controls now take part in native form validation.
- FormField accepts `controlId` (`control-id`), and its label follows an `id` set on the control.
- Combobox submits the selected value instead of its label, lists every option until the text is edited, and no longer keeps text that matches no option.
