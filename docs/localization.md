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

## i18n パッケージと使う

アプリで使っている i18n パッケージの言語を、`locale` に渡します。日本語と英語だけなら、これで
足ります。

ほかの言語を足すときや文言を変えるときは、アプリの翻訳データに Lily UI 用のまとまりを作り、
`messages` に渡してください。下の例では `lily` という名前にしています。

```json
{
  "lily": {
    "close": "Fermer",
    "page": "Page n° {page}"
  }
}
```

`{page}` には Lily UI が値を入れます。i18n パッケージには、文言を加工せずに返す関数があるので、
それを使います。

### react-i18next

```tsx
import { useTranslation } from 'react-i18next';
import { LocaleProvider, type Messages } from '@lily-ui/react';

const { t, i18n } = useTranslation();

<LocaleProvider
  locale={i18n.language}
  messages={t('lily', { returnObjects: true }) as Partial<Messages>}
>
```

### next-intl

`app/layout.tsx` で、アプリ全体を `LocaleProvider` で包みます。

```tsx
import { getLocale, getTranslations } from 'next-intl/server';
import { LocaleProvider } from '@lily-ui/react';

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  const t = await getTranslations();
  return (
    <html lang={locale}>
      <body>
        <LocaleProvider locale={locale} messages={t.raw('lily')}>
          {children}
        </LocaleProvider>
      </body>
    </html>
  );
}
```

### vue-i18n

```vue
<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import { LocaleProvider } from '@lily-ui/vue';

const { locale, tm } = useI18n();
</script>

<template>
  <LocaleProvider :locale="locale" :messages="tm('lily')">
    <slot />
  </LocaleProvider>
</template>
```

`@intlify/unplugin-vue-i18n` で JSON の翻訳をビルド時に変換していると、この方法はエラーになります。
`lily` の部分だけを `.ts` ファイルに分け、`createI18n` の `messages` に加えてください。

### Web Components

i18next の例です。言語を切り替えたときは、2つの属性をもう一度設定してください。

```ts
const provider = document.querySelector('lily-locale-provider')!;
provider.setAttribute('locale', i18next.language);
provider.setAttribute('messages', JSON.stringify(i18next.t('lily', { returnObjects: true })));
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
