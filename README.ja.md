<!-- 日本語 | [English](README.md) -->

# Lily UI

React・Vue・Web Components のどれでも同じ見た目と操作感になる、WCAG 2.1 AAA 準拠のデザインシステムです。SSR と SSG、ダークモードとカスタムテーマに対応し、日本語の組版を先に考えて作っています。

[紹介ページ](https://sueish-llc.github.io/lily-ui/) ・ [始め方](docs/getting-started.md) ・ [Storybook](https://sueish-llc.github.io/lily-ui/storybook/)

- コントラスト、キーボード操作、フォーカスの表示、ARIA 属性などには、部品の側で対応しています。検査の範囲と、使う側で必要な対応は[アクセシビリティ](docs/accessibility.md)にあります。
- React、Vue、Web Components のクラス名と見た目は同じです。ほぼすべての部品を CI で比べています。
- 色や余白は、デザイントークン（CSS カスタムプロパティ）で変えられます。
- `size` や `status` などの props の名前は、すべての部品で共通です。
- 百合が咲く背景や花びらを散らす演出など、花が動く部品もあります。

## パッケージ

| パッケージ                             | 中身                                                                                                             | 公開      |
| -------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | --------- |
| [`@lily-ui/css`](packages/css)         | デザイントークン、テーマ、ユーティリティクラス、コンポーネントスタイル。フレームワークに依存しない CSS と SCSS。 | ✅        |
| [`@lily-ui/react`](packages/react)     | React コンポーネント。マークアップ、振る舞い、ARIA、型。スタイルは `@lily-ui/css` から。                         | ✅        |
| [`@lily-ui/vue`](packages/vue)         | Vue 3 コンポーネント。React 版と一対一で対応。スタイルは `@lily-ui/css` から。                                     | ✅        |
| [`@lily-ui/web-components`](packages/web-components) | フレームワークに依存しないカスタム要素（`<lily-*>`、light DOM）。スタイルは `@lily-ui/css` から。 | ✅        |
| [`@lily-ui/storybook`](apps/storybook) | Storybook のドキュメントとプレビューサイト。                                                                     | 🚫 非公開 |
| [`@lily-ui/docs`](apps/docs)           | ブランド兼ドキュメントサイト（Astro）。GitHub Pages で公開。                                                     | 🚫 非公開 |

## 始め方

0.2.0 向けの手順です。0.2.0 を公開するまでは、次のコマンドで 0.1.0 が入ります。0.1.0 は props の名前が一部違い、花が動く部品もありません。

React の例です。Vue、Web Components、Next.js の手順は[始め方](docs/getting-started.md)にあります。

```bash
npm install @lily-ui/react @lily-ui/css @fontsource/line-seed-jp
```

```tsx
import '@fontsource/line-seed-jp/400.css';
import '@fontsource/line-seed-jp/700.css';
import '@fontsource/line-seed-jp/800.css';
import '@lily-ui/css/styles';
import { Button } from '@lily-ui/react';

export default function App() {
  return <Button>保存する</Button>;
}
```

AI エージェントに頼む場合の[依頼文の例](docs/getting-started.md#エージェントに頼む)もあります。

## 開発（モノレポ）

```bash
pnpm install
pnpm dev              # Storybook（apps/storybook）を :6006 で起動
pnpm test             # 各パッケージの単体テストと a11y テスト
pnpm build            # 公開4パッケージ（css・react・vue・web-components）をビルド
pnpm lint             # eslint と stylelint
```

pnpm（`corepack enable`）と Node 26 以上が必要です。Node 26 を対象にしているのは、ランタイムが [Temporal API](https://tc39.es/proposal-temporal/docs/) をネイティブに備えているからです。`@lily-ui/react` の日付ヘルパーは Temporal を前提にしています。利用する側で必要な準備は、[日付や時刻のコンポーネント](docs/getting-started.md#日付や時刻のコンポーネント)にあります。

## ドキュメント

ドキュメントは日英の二言語です。日本語が正で、`docs/` 直下にあります。英語の訳は [`docs/en/`](docs/en/) にあります。各ページの先頭から、もう一方の言語へ行き来できます。

- [始め方](docs/getting-started.md)
- [デザイン言語「彩（さい）」](docs/design-language.md)（すべてのトークンの土台となる世界観）
- [AI 利用ガイド](docs/ai-usage.md)
- [アーキテクチャ](docs/architecture.md)
- [テーマとダークモード](docs/theming.md)
- [文言の言語](docs/localization.md)
- [タイポグラフィと LINE Seed のセットアップ](docs/typography.md)
- [アクセシビリティ](docs/accessibility.md)
- [デザイントークン](docs/tokens.md)
- [モーション](docs/motion.md)
- [フレームワーク移植（Vue と Web Components）](docs/framework-ports.md)
- [コンポーネント一覧と今後の予定](docs/roadmap.md)
- [コントリビュート](CONTRIBUTING.md)

## ライセンス

このプロジェクト自身のコードとスタイルは MIT ライセンスです。

推奨書体の LINE Seed は、SIL Open Font License 1.1 のもとで別途配布されていて、それぞれの権利者に帰属します。このプロジェクトは書体を名前で参照するだけで、フォントファイルを同梱したり再配布したりはしていません。ファイル本体は、フォント自身のライセンスに従ってあなた自身でホストしてください。
