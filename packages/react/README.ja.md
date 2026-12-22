<!-- 日本語 | [English](README.md) -->

# @lily-ui/react

Lily UI の React コンポーネントライブラリです。SSR と SSG に対応し、アクセシビリティは WCAG 2.1 の AAA を目標にしています。マークアップ、振る舞い、ARIA 属性の設定、型を提供します。見た目のスタイルは [`@lily-ui/css`](../css) が受け持ちます。

## インストール

0.2.0 以降の手順です。Next.js での入れ方、フォントの読み込み方、日付のコンポーネントに必要な準備は[利用方法](https://github.com/sueish-llc/lily-ui/blob/main/docs/getting-started.md)にあります。

```bash
npm install @lily-ui/react @lily-ui/css
```

```tsx
import '@lily-ui/css/styles';
import { Button } from '@lily-ui/react';

export default function App() {
  return <Button>保存する</Button>;
}
```

配色は OS の設定に合わせて切り替わります。アプリの中で切り替えるときは `ThemeProvider` を使います。ダークモードで画面のちらつきを防ぐには、ページの `<head>` に `<ThemeScript />` を置いてください。詳しくは[テーマのドキュメント](../../docs/theming.md)にあります。

## 型安全なトークン

```ts
import { cssVar } from '@lily-ui/react/tokens';

const style = { color: cssVar('color-primary') }; // "var(--lily-color-primary)"
```

## 開発

```bash
pnpm --filter @lily-ui/react test        # 単体テストと a11y
pnpm --filter @lily-ui/react build       # ESM + CJS + d.ts
```
