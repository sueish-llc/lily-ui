<!-- 日本語（正） | [English](en/localization.md) -->

# 文言の言語

部品には、「閉じる」「前の月」など、はじめから入っている文言があります。スクリーンリーダーだけが
読む文言も含めて、`LocaleProvider` で言語をまとめて切り替えられます。日付や数字の書き方も同じ
言語になります。

用意しているのは日本語と英語です。`LocaleProvider` を置かないと、文言は英語になり、
日付や数字の書き方はブラウザの設定に従います。

## 使い方

### React

```tsx
import { LocaleProvider } from '@lily-ui/react';

<LocaleProvider locale="ja">
  <App />
</LocaleProvider>;
```

### Vue

```vue
<LocaleProvider locale="ja">
  <App />
</LocaleProvider>
```

### Web Components

```html
<lily-locale-provider locale="ja">
  <lily-date-picker></lily-date-picker>
</lily-locale-provider>
```

`locale` を変えると、表示中の部品にもすぐ反映されます。

ページ自体の言語は変わりません。スクリーンリーダーが正しい発音で読めるように、`<html>` の `lang` 属性も
同じ言語にしてください。

## 文言を変える

ひとつの部品だけ変えるときは、`closeLabel` などの props に文言を渡します（Web Components では
`close-label` のような属性）。渡した文言は
`LocaleProvider` より優先されます。

アプリ全体で変えるときは `messages` を使います。名前の一覧は `Messages` 型にあります。

```tsx
<LocaleProvider locale="ja" messages={{ close: 'とじる', page: '{page}ページへ' }}>
```

`{page}` のような波かっこの部分には、表示するときに値が入ります。Web Components では、同じ内容を
`messages` 属性に JSON で書きます。

日本語と英語以外の言語でも、`messages` に翻訳を渡せば使えます。渡していない文言は英語のままです。

```tsx
<LocaleProvider locale="fr" messages={{ close: 'Fermer' }}>
```

## 一部だけ別の言語にする

`LocaleProvider` は入れ子にできます。内側で指定しなかったものは、外側から引き継ぎます。ただし、
内側で別の言語を指定すると、外側の `messages` は引き継ぎません。`DatePicker` の
ように `locale` を受け取る部品では、その部品だけ言語を変えることもできます。

## 部品を作るとき

部品に文言を直接書かず、3つのパッケージの `src/utils/messages.ts` に日本語と英語を足してください。
3つのファイルは同じ内容にします。違いがあるとテストが失敗します。

| パッケージ | 使い方 |
| --- | --- |
| React | `const { messages } = useLocale();` として `label ?? messages.close` |
| Vue | `const { messages } = useLocale();` として、テンプレートで `label ?? messages.close` |
| Web Components | `this.attr('label', this.messages.close)` |

値を入れる文言には `fillMessage(messages.page, { page: 2 })` を使います。
