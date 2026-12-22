<!-- [日本語（正）](../localization.md) | English (translation) -->

# Language of built-in texts

Components bring some texts along, such as "Close" or "Previous month". `LocaleProvider` sets the
language of all of them, including those only screen readers get. Dates and numbers follow the same
language.

English and Japanese are included. Without a `LocaleProvider`, the texts are in English, and
dates and numbers follow the browser's settings.

## Usage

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

Components on the page follow when `locale` changes.

The language of the page itself does not change. Set the `lang` attribute of `<html>` to the same language, so that
screen readers use the right pronunciation.

## Changing texts

To change one component, pass the text as a prop, such as `closeLabel` (in Web Components, an
attribute such as `close-label`). It takes precedence over the `LocaleProvider`.

To change the whole app, use `messages`. The `Messages` type lists the names.

```tsx
<LocaleProvider locale="ja" messages={{ close: 'とじる', page: '{page}ページへ' }}>
```

Parts in braces, like `{page}`, are replaced with a value when the text is shown. In Web Components,
write the same as JSON in the `messages` attribute.

Languages other than English and Japanese work too when you pass the translations in `messages`. Texts
you don't pass stay in English.

```tsx
<LocaleProvider locale="fr" messages={{ close: 'Fermer' }}>
```

## Using it with an i18n package

Pass the language of your i18n package as `locale`. For Japanese and English, that is all.

To add another language or change texts, make a group for Lily UI in your translations and pass it as
`messages`. The examples below call it `lily`.

```json
{
  "lily": {
    "close": "Fermer",
    "page": "Page n° {page}"
  }
}
```

Lily UI puts the value into `{page}` itself, so use the function of your i18n package that returns texts
as they are.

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

Wrap the app in `app/layout.tsx`.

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

This throws an error if `@intlify/unplugin-vue-i18n` compiles your JSON translations at build time. Move the
`lily` part to a `.ts` file, and add it to the `messages` of `createI18n`.

### Web Components

An example with i18next. Set the attributes again when the language changes.

```ts
const provider = document.querySelector('lily-locale-provider')!;
provider.setAttribute('locale', i18next.language);
provider.setAttribute('messages', JSON.stringify(i18next.t('lily', { returnObjects: true })));
```

## Using another language in one place

`LocaleProvider` can be nested. What the inner one doesn't set comes from the outer one, but
when it sets another language, the outer `messages` are not used. Components that
take a `locale`, like `DatePicker`, can also have a language of their own.

## When you build a component

Don't write texts in the component. Add them in English and Japanese to `src/utils/messages.ts` in all
three packages. The three files must be the same, and a test fails when they differ.

| Package | Usage |
| --- | --- |
| React | `const { messages } = useLocale();`, then `label ?? messages.close` |
| Vue | `const { messages } = useLocale();`, then `label ?? messages.close` in the template |
| Web Components | `this.attr('label', this.messages.close)` |

For texts with a value, use `fillMessage(messages.page, { page: 2 })`.
