# Web Components

- Import `@lily-ui/css/styles` and `@lily-ui/web-components/define` once. Tags are
  `lily-<name>`, and parts are `lily-<name>-<part>`, such as `lily-card-body`.
- Props are attributes in kebab-case: `control-id`, `align-end`. Boolean attributes count as true
  when present, so remove them instead of writing `="false"`.
- Lists are JSON in an attribute: `items='[{"id":"a","label":"A","content":"…"}]'`.
- Elements render into the light DOM. Style them with the `lily-*` classes and tokens, and give the
  children you write a `slot` where the type file names one: `slot="actions"` in
  `lily-alert-dialog`, `slot="footer"` in `lily-modal`.
- Listen for `input`, `change` and `close` on the element. Toggle overlays with the `open` attribute,
  and remove it when `close` fires.
- Toasts are a function: `import { toast } from '@lily-ui/web-components'`.
- For Japanese texts, dates and numbers, put the page inside `<lily-locale-provider locale="ja">`.
  `toast()` follows it too.
- There is no theme provider. Set `data-theme="light"` or `"dark"` on `<html>`, or leave it out to follow
  the system.
- Never put user input into the `slides` attribute of `lily-carousel`: it is rendered as HTML.

```html
<lily-form-field label="メールアドレス" control-id="email" error="入力してください" required>
  <lily-input type="email" name="email" autocomplete="email"></lily-input>
</lily-form-field>

<lily-alert-dialog open title="注文を削除しますか？" status="danger">
  この操作は取り消せません。
  <lily-button slot="actions" variant="outline">キャンセル</lily-button>
  <lily-button slot="actions" status="danger">削除する</lily-button>
</lily-alert-dialog>
```
