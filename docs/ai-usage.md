<!-- 日本語（正） | [English](en/ai-usage.md) -->

# AI 利用ガイド

AI エージェントに Lily UI で画面を作らせる方法と、Lily UI 自体の開発を手伝わせるときに
読ませる文書をまとめています。

## Lily UI で画面を作る

エージェント向けの説明書（[Agent Skills](https://agentskills.io) 形式のスキル）を用意しています。
部品の選び方、導入の手順、間違えやすい使い方、アクセシビリティの確認方法、アニメーションの使いどころが
書いてあります。React、Vue、Web Components に対応しています。

プロジェクトのフォルダで、次のコマンドを実行してください。

```bash
npx skills add sueish-llc/lily-ui
```

スキルは、Claude Code、Codex、Cursor など、使っているエージェントに合った場所に保存されます。
あとは「Lily UI で予約画面を作って」のように頼んでください。

スキルは `@lily-ui/css` にも同梱されています。このパッケージを導入済みなら、上のコマンドを
使わなくても、次のように頼めば読ませられます。内容は、導入したバージョンの部品に合っています。

```text
node_modules/@lily-ui/css/dist/skills/lily-ui/SKILL.md を読んでから、Lily UI で予約画面を作ってください。
```

スキルの中身は [`skills/lily-ui`](../skills/lily-ui/SKILL.md) で読めます。

## Lily UI を開発する

このリポジトリで作業するエージェントは、ルートの [`AGENTS.md`](../AGENTS.md) を読みます。
部品の API の決まり、クラス名の付け方、トークンの早見表、テストの手順、日本語の書き方を載せています。

部品を足したり props を変えたりしたら、スキルも直してください。

- `pnpm gen:skill` を実行して、部品の一覧（`references/components.md`）を作り直してください。
- 一覧が古いままだったり、実在しない部品・タグ・トークンがスキルに書かれていたりすると、`pnpm lint` が失敗します。
- `examples` のコードも `pnpm typecheck` の対象です。
- 部品の選び方の表と、間違えやすい使い方の説明は自動では更新されません。関係する箇所を読んで、手で直してください。
