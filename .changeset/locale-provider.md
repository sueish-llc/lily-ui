---
'@lily-ui/css': minor
'@lily-ui/react': minor
'@lily-ui/vue': minor
'@lily-ui/web-components': minor
---

Add `LocaleProvider` (`<lily-locale-provider>` in Web Components). It sets the language of the texts that components bring along, such as "Close" or "Previous month", including those only screen readers get, and the format of dates and numbers. Texts are included in English and Japanese, and can be replaced with `messages`. A text passed to a component, like `closeLabel`, still comes first.

**Breaking:** without a provider the texts are in English. A few were in Japanese before: the texts of FileUpload, the month buttons of Calendar and the placeholder of CommandPalette. Wrap the app in `<LocaleProvider locale="ja">` to get Japanese in every component.

A component's own `locale` now also sets the language of its texts, not only of its dates.

Fixes: the text field of `TagInput` gets the name passed as `aria-label`, and `<lily-back-top>` keeps its arrow after an attribute changes.
