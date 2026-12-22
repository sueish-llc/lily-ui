// The snippets of "Get started" on the landing page. docs/getting-started.md has
// the full steps; keep the two in step.

import type { Locale } from '../i18n/ui';

export type Runtime = 'react' | 'vue' | 'wc';

export const RUNTIMES: { value: Runtime; label: string }[] = [
  { value: 'react', label: 'React' },
  { value: 'vue', label: 'Vue' },
  { value: 'wc', label: 'Web Components' },
];

const PACKAGE: Record<Runtime, string> = {
  react: '@lily-ui/react',
  vue: '@lily-ui/vue',
  wc: '@lily-ui/web-components',
};

export const installCommand = (runtime: Runtime) => `npm install ${PACKAGE[runtime]} @lily-ui/css @fontsource/line-seed-jp`;

// The typeface Lily UI is designed for; the CSS package does not ship it.
const FONT = `import '@fontsource/line-seed-jp/400.css';
import '@fontsource/line-seed-jp/700.css';
import '@fontsource/line-seed-jp/800.css';`;

export function usageCode(runtime: Runtime, locale: Locale): string {
  const text = locale === 'ja' ? '保存する' : 'Save';
  if (runtime === 'react') {
    return `${FONT}
import '@lily-ui/css/styles';
import { Button } from '@lily-ui/react';

export default function App() {
  return <Button>${text}</Button>;
}`;
  }
  if (runtime === 'vue') {
    return `<script setup lang="ts">
${FONT}
import '@lily-ui/css/styles';
import { Button } from '@lily-ui/vue';
</script>

<template>
  <Button>${text}</Button>
</template>`;
  }
  return `// src/main.ts
${FONT}
import '@lily-ui/css/styles';
import '@lily-ui/web-components/define';

<!-- index.html -->
<lily-button>${text}</lily-button>`;
}

const RAW = 'https://raw.githubusercontent.com/sueish-llc/lily-ui/main';

export function agentPrompt(runtime: Runtime, locale: Locale): string {
  const name = RUNTIMES.find(({ value }) => value === runtime)!.label;
  return locale === 'ja'
    ? `このプロジェクト（${name}）に Lily UI を導入してください。

1. ${RAW}/docs/getting-started.md を読み、${name} の手順で ${PACKAGE[runtime]} と @lily-ui/css の 0.2.0 以降を入れ、フォントも読み込む。0.2.0 がまだ npm になければ、入れずに知らせる。
2. いまの画面のボタンを1つ、Lily UI の Button に置き換える。
3. ビルドが通ることと、ボタンをキーボードで押せることを確かめ、変更したファイルを報告する。`
    : `Add Lily UI to this project (${name}).

1. Read ${RAW}/docs/en/getting-started.md and follow the ${name} steps to install ${PACKAGE[runtime]} and @lily-ui/css, version 0.2.0 or later, and load the typeface. If 0.2.0 is not on npm yet, stop and tell me.
2. Replace one button on an existing screen with the Lily UI Button.
3. Check that the build passes and that the button works with the keyboard, then tell me which files you changed.`;
}
