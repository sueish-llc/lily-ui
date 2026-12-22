<!-- 日本語（正） | [English](en/getting-started.md) -->

# 始め方

新しいプロジェクトに Lily UI を入れて、ボタンを1つ表示するまでの手順です。

0.2.0 以降が対象です。0.2.0 を公開するまでは、このページのコマンドで 0.1.0 が入ります。0.1.0 は props の名前が一部違い、花が動く部品もありません。入ったバージョンは `npm ls @lily-ui/css` で確認できます。

`@lily-ui/css` と、`@lily-ui/react` などのパッケージは、同じバージョンにそろえてください。

| フレームワーク | パッケージ | 対応バージョン |
| --- | --- | --- |
| [React](#react) | `@lily-ui/react` `@lily-ui/css` | React 18 以降 |
| [Vue](#vue) | `@lily-ui/vue` `@lily-ui/css` | Vue 3.5 以降 |
| [Web Components](#web-components) | `@lily-ui/web-components` `@lily-ui/css` | 指定なし |

コマンドは npm の例です。pnpm や yarn を使うときは読み替えてください。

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

`app/page.tsx` でコンポーネントを使います。パッケージのファイルに `'use client'` が入っているので、サーバーコンポーネントからそのまま import できます。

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

## フォント

Lily UI は LINE Seed JP を使う前提でデザインしていますが、Lily UI のパッケージにフォントのファイルは含まれていません。次のパッケージも入れてください。入れないと、端末にあるフォントで表示されます。

```bash
npm install @fontsource/line-seed-jp
```

アプリで最初に読み込まれるファイルに、次の3行を書きます。Next.js では `app/layout.tsx` に書きます。

```ts
import '@fontsource/line-seed-jp/400.css';
import '@fontsource/line-seed-jp/700.css';
import '@fontsource/line-seed-jp/800.css';
```

ファイルを自分で置く方法は[タイポグラフィ](typography.md)にあります。

## 日付や時刻のコンポーネント

DatePicker や TimePicker は Temporal API を使います。未対応のブラウザがまだあるため、ポリフィルを入れてください。

```bash
npm install temporal-polyfill
```

次の2行を、アプリで最初に読み込まれるファイルの先頭に書きます。Vite のひな形では、React は `src/main.tsx`、Vue と Web Components は `src/main.ts` です。

```ts
import 'temporal-polyfill/global';
import 'temporal-polyfill/types/global';
```

2行目は TypeScript の型定義を読み込みます。JavaScript のプロジェクトでは要りません。

Next.js では、同じ2行を2か所に書きます。サーバー用が `app/layout.tsx`、ブラウザ用が `instrumentation-client.ts` です。`instrumentation-client.ts` は、`app` フォルダと同じ階層に作ります。DatePicker は今日の日付を取得するので、ビルドで `Date.now()` に関するエラーが出たら、コンポーネントを `<Suspense>` で囲んでください。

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

## テーマ

既定では、OS の設定に合わせてライトテーマとダークテーマが切り替わります。ライトテーマに固定するには `<html data-theme="light">` と書きます。切り替えボタンを付ける方法は、[テーマとダークモード](theming.md)にあります。

## エージェントに頼む

AI エージェントには、次の文を渡してください。React 以外の場合は、フレームワークの名前とパッケージ名（`@lily-ui/react`）を書き換えてください。

```text
このプロジェクト（React）に Lily UI を導入してください。

1. https://raw.githubusercontent.com/sueish-llc/lily-ui/main/docs/getting-started.md を読み、React の手順で @lily-ui/react と @lily-ui/css の 0.2.0 以降を入れる。0.2.0 がまだ npm になければ、入れずに知らせる。
2. いまの画面のボタンを1つ、Lily UI の Button に置き換える。
3. ビルドが通ることと、ボタンをキーボードで押せることを確かめ、変更したファイルを報告する。
```

Lily UI の使い方をまとめたスキルもあります。次のコマンドで、お使いのエージェントに追加できます。内容は 0.2.0 向けです。詳しくは [AI 利用ガイド](ai-usage.md)にあります。

```bash
npx skills add sueish-llc/lily-ui
```

## 次に読むもの

- [コンポーネント一覧](https://sueish-llc.github.io/lily-ui/components/)（デモとコード）
- [デザイントークン](tokens.md)（色や余白の変え方）
- [アクセシビリティ](accessibility.md)（利用する側で必要な対応）
