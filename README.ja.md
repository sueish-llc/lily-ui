<!-- 日本語 | [English](README.md) -->

# Lily UI

React、Vue、Web Components で使える UI の部品集です。触ると百合が咲く背景、投げてまぜられるカード、花びらを散らす演出から、日付の選択や表など、普段の画面で使う部品まで入っています。

[紹介ページで触ってみる](https://sueish-llc.github.io/lily-ui/) ・ [始め方](docs/getting-started.md) ・ [Storybook](https://sueish-llc.github.io/lily-ui/storybook/)

- 同じ部品が3つのパッケージにあり、クラス名と見た目をそろえています。違いが出ていないかは、実際のブラウザでほぼすべての部品を比べて検査しています。
- アクセシビリティは WCAG 2.1 の AAA を目標にしています。検査に使っているのは Chromium だけで、Safari、Firefox、読み上げソフトではまだ確かめていません。詳しくは[アクセシビリティ](docs/accessibility.md)にあります。
- 明るい配色と暗い配色があり、色や余白は CSS カスタムプロパティで変えられます。
- props の名前と値の候補をそろえているので、AI エージェントにも書かせやすくなっています。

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

0.2.0 以降の手順です。0.2.0 がまだ npm にないうちは 0.1.0 が入るので、公開をお待ちください。React の例を載せます。Vue、Web Components、Next.js での入れ方は[始め方](docs/getting-started.md)にあります。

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

AI エージェントに任せるときは、[渡す文の例](docs/getting-started.md#エージェントに任せる)を使ってください。

## 開発（モノレポ）

```bash
pnpm install
pnpm dev              # Storybook（apps/storybook）を :6006 で起動
pnpm test             # 各パッケージの単体テストと a11y テスト
pnpm build            # 公開4パッケージ（css・react・vue・web-components）をビルド
pnpm lint             # eslint と stylelint
```

pnpm（`corepack enable`）と Node 26 以上が必要です。Node 26 を対象にしているのは、ランタイムが [Temporal API](https://tc39.es/proposal-temporal/docs/) をネイティブに備えているからです。`@lily-ui/react` の日付ヘルパーは Temporal を前提にしています。部品を使う側で必要になる準備は、[日付や時刻の部品を使うとき](docs/getting-started.md#日付や時刻の部品を使うとき)にあります。

## ドキュメント

ドキュメントは日英の二言語です。日本語が正で、`docs/` 直下にあります。英語の訳は [`docs/en/`](docs/en/) にあります。各ページの先頭から、もう一方の言語へ行き来できます。

- [始め方](docs/getting-started.md)
- [デザイン言語「彩（さい）」](docs/design-language.md)（すべてのトークンの土台となる世界観）
- [AI 利用ガイド](docs/ai-usage.md)
- [アーキテクチャ](docs/architecture.md)
- [テーマとダークモード](docs/theming.md)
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
