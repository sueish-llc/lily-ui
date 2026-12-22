<!-- 日本語（正） | [English](en/getting-started.md) -->

# 始め方

新しく作ったプロジェクトに Lily UI を入れて、ボタンを1つ表示するまでの手順です。

対象は 0.2.0 以降です。0.1.0 は props の名前が一部違い、花の動きの部品も入っていません。入ったバージョンは `npm ls @lily-ui/css` で確かめられます。0.2.0 がまだ npm にないうちは 0.1.0 が入るので、公開をお待ちください。`@lily-ui/css` と、React などのパッケージは、同じバージョンにそろえてください。

| 環境 | 入れるもの | 必要なバージョン |
| --- | --- | --- |
| [React](#react) | `@lily-ui/react` `@lily-ui/css` | React 18 以降 |
| [Vue](#vue) | `@lily-ui/vue` `@lily-ui/css` | Vue 3.5 以降 |
| [Web Components](#web-components) | `@lily-ui/web-components` `@lily-ui/css` | 指定なし |

コマンドは npm で書いています。pnpm や yarn でも、同じパッケージを入れれば使えます。

## React

### Vite

```bash
npm install @lily-ui/react @lily-ui/css
```

`src/App.tsx` を次のように書き換えます。

```tsx
import '@lily-ui/css/styles';
import { Button } from '@lily-ui/react';

export default function App() {
  return <Button>保存する</Button>;
}
```

Vite のひな形にある `src/index.css` は、文字や配置のスタイルが Lily UI と重なります。`src/main.tsx` から `import './index.css'` を消してください。

### Next.js（App Router）

インストールするパッケージは同じです。CSS は `app/layout.tsx` で読み込みます。

```tsx
import '@lily-ui/css/styles';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
```

`app/page.tsx` で部品を使います。部品のファイルに `'use client'` が入っているので、サーバーコンポーネントからそのまま読み込めます。

```tsx
import { Button } from '@lily-ui/react';

export default function Page() {
  return <Button>保存する</Button>;
}
```

`onClick` などの関数を渡すファイルには、先頭に `'use client'` が必要です。

## Vue

```bash
npm install @lily-ui/vue @lily-ui/css
```

`src/App.vue` を次のように書き換えます。

```vue
<script setup lang="ts">
import '@lily-ui/css/styles';
import { Button } from '@lily-ui/vue';
</script>

<template>
  <Button>保存する</Button>
</template>
```

Vite のひな形を使っているときは、`src/main.ts` から `import './style.css'` を消してください。

## Web Components

```bash
npm install @lily-ui/web-components @lily-ui/css
```

Vite などのバンドラーを使うプロジェクトで、最初に読み込まれるファイル（Vite のひな形では `src/main.ts`）の先頭に、次の2行を書きます。

```ts
import '@lily-ui/css/styles';
import '@lily-ui/web-components/define';
```

ひな形の `import './style.css'` は消してください。これで、HTML に `<lily-*>` の要素を書けるようになります。

```html
<lily-button>保存する</lily-button>
```

## 日付や時刻の部品を使うとき

DatePicker や TimePicker などの部品は、JavaScript の Temporal API を使います。まだ対応していないブラウザがあるので、ポリフィルを入れてください。日付や時刻の部品を使わないなら、必要ありません。

```bash
npm install temporal-polyfill
```

次の1行を、アプリで最初に読み込まれるファイルの先頭に書きます。Vite のひな形では、React は `src/main.tsx`、Vue と Web Components は `src/main.ts` です。

```ts
import 'temporal-polyfill/global';
```

Next.js では、同じ1行を2か所に書きます。サーバー用が `app/layout.tsx`、ブラウザ用が `instrumentation-client.ts` です。`instrumentation-client.ts` は、`app` フォルダと同じ階層に作ります。DatePicker は今日の日付を読むので、ビルドで `Date.now()` に関するエラーが出たら、部品を `<Suspense>` で囲んでください。

```tsx
import { Suspense } from 'react';
import { DatePicker, FormField } from '@lily-ui/react';

export default function Page() {
  return (
    <Suspense>
      <FormField label="日付">
        <DatePicker />
      </FormField>
    </Suspense>
  );
}
```

## 配色

何も設定しなければ、利用者の OS の設定に合わせて明るい配色と暗い配色が切り替わります。明るい配色だけにするときは、`<html data-theme="light">` と書きます。切り替えのボタンを付ける方法は、[テーマとダークモード](theming.md)にあります。

## エージェントに任せる

AI エージェントに導入を頼むときは、次の文を渡してください。React 以外で使うときは、環境の名前とパッケージ名（`@lily-ui/react`）を書き換えてください。

```text
このプロジェクト（React）に Lily UI を導入してください。

1. https://raw.githubusercontent.com/sueish-llc/lily-ui/main/docs/getting-started.md を読み、React の手順で @lily-ui/react と @lily-ui/css の 0.2.0 以降を入れる。0.2.0 がまだ npm になければ、入れずに知らせる。
2. いまの画面のボタンを1つ、Lily UI の Button に置き換える。
3. ビルドが通ることと、ボタンをキーボードで押せることを確かめ、変更したファイルを報告する。
```

## 次に読むもの

- [部品の一覧](https://sueish-llc.github.io/lily-ui/components/)。動く見本と、環境ごとのコードがあります。
- [デザイントークン](tokens.md)。色や余白を変えるときに使います。
- [アクセシビリティ](accessibility.md)。部品が受け持つことと、使う側で行うことをまとめています。
