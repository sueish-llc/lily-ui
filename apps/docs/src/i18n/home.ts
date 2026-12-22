// Copy of the landing page. It is longer than UI strings, so it lives apart
// from ui.ts. Japanese is the source of truth.

import type { Locale } from './ui';

export interface HomeCopy {
  hero: {
    title: [string, string];
    lede: string;
    start: string;
    components: string;
    stopBreeze: string;
    startBreeze: string;
    open: string;
    close: string;
  };
  fan: {
    title: string;
    body: string;
    label: string;
    previous: string;
    next: string;
    like: { title: string; text: string; button: string };
    rate: { title: string; text: string; label: string; star: string };
    notify: { title: string; text: string; mail: string; push: string };
    water: { title: string; text: string; button: string; reset: string; label: string };
  };
  table: {
    title: string;
    body: string;
    label: string;
    shuffle: string;
    tidy: string;
    idle: string;
    picked: string;
    open: string;
    cards: { id: string; name: string; text: string; petals: number; color: string; ground: string }[];
  };
  scatter: { title: string; body: string; slider: string; unit: string; button: string; done: string };
  why: {
    /** Kept together in two lines at most. */
    title: [string, string];
    body: string[];
    cover: string;
    coverHint: string;
    reveal: string;
    hide: string;
    copy: string;
    copied: string;
    parts: { title: string; text: string }[];
  };
  start: {
    title: string;
    body: string;
    pending: string;
    framework: string;
    self: string;
    selfText: string;
    agent: string;
    agentText: string;
    copyCode: string;
    copyPrompt: string;
    copied: string;
    guide: string;
  };
  checks: {
    title: string;
    body: string;
    done: string;
    doneItems: string[];
    open: string;
    openItems: string[];
    link: string;
  };
  all: { title: string; body: string; link: string; storybook: string };
}

const ja: HomeCopy = {
  hero: {
    title: ['さわると、', 'ひらく。'],
    lede: 'Lily UI は、React、Vue、Web Components で使える UI の部品集です。まずは下の百合を、指やカーソルでなぞってみてください。',
    start: '始め方を見る',
    components: '部品を見る',
    stopBreeze: '風を止める',
    startBreeze: '風を吹かせる',
    open: '花を咲かせる',
    close: 'つぼみに戻す',
  },
  fan: {
    title: '払って、めくる。',
    body: 'いちばん上のカードを横に払うと、次のカードが出てきます。カードに載せたボタンやスイッチも、そのまま使えます。',
    label: '部品を載せたカード',
    previous: '前のカード',
    next: '次のカード',
    like: { title: 'いいね', text: '押すと花がひらき、数字が回ります。', button: 'いいね' },
    rate: { title: '評価', text: '星の数は、矢印キーでも選べます。', label: '評価', star: '{max}点中{n}点' },
    notify: { title: '通知', text: '受け取る方法を選んでください。', mail: 'メール', push: 'プッシュ通知' },
    water: {
      title: '水やり',
      text: '進むたびに、花びらが1枚ずつひらきます。',
      button: '水をやる',
      reset: 'つぼみに戻す',
      label: '花のひらき具合',
    },
  },
  table: {
    title: '投げて、まぜる。',
    body: 'カードをつかんで、投げてみてください。「カードを切る」を押すと、次に見る部品が1つ選ばれます。',
    label: '部品のカード',
    shuffle: 'カードを切る',
    tidy: '並べる',
    idle: 'まだ選ばれていません。',
    picked: '選ばれたのは {name} です。',
    open: '{name} を見る',
    cards: [
      { id: 'petal-menu', name: 'PetalMenu', text: '花びらがひらくメニュー', petals: 6, color: 'primary-400', ground: 'primary-100' },
      { id: 'date-picker', name: 'DatePicker', text: '日付を選ぶ', petals: 5, color: 'primary-200', ground: 'info-300' },
      { id: 'modal', name: 'Modal', text: '手前に重ねる画面', petals: 5, color: 'accent-500', ground: 'accent-100' },
      { id: 'table', name: 'Table', text: '表で見せる', petals: 12, color: 'neutral-0', ground: 'success-300' },
      { id: 'tabs', name: 'Tabs', text: '内容を切り替える', petals: 8, color: 'accent-300', ground: 'accent-700' },
      { id: 'expand-card', name: 'ExpandCard', text: 'その場で広がるカード', petals: 14, color: 'warning-300', ground: 'info-600' },
    ],
  },
  scatter: {
    title: '花びらを、ちらす。',
    body: '注文や保存が終わったことを知らせる演出です。枚数を決めて、ボタンを押してください。',
    slider: '花びらの枚数',
    unit: '枚',
    button: '花びらをちらす',
    done: '花びらを{count}枚ちらしました。',
  },
  why: {
    title: ['画面づくりを', 'エージェントに頼むなら'],
    body: [
      '画面の下書きなら、AI エージェントに頼めばすぐに出てきます。手間がかかるのは、キーボードで操作できるか、暗い配色でも読めるかといった、見落としやすいところの確認です。',
      'Lily UI の部品は、そうしたところを先に作り込んであります。エージェントが部品を組み合わせて画面を作れば、確認の手間が減り、中身やデザインを考える時間が増えます。',
    ],
    cover: '花びらの下に、この演出のコードがあります。払ってみてください。',
    coverHint: 'この演出のコード',
    reveal: '花びらを吹き飛ばす',
    hide: '花びらで隠す',
    copy: 'コピー',
    copied: 'コピーしました',
    parts: [
      { title: '名前がそろっている', text: '大きさは size、状態の色は status です。どの部品でも同じ名前なので、1つ覚えればほかの部品にも使えます。' },
      { title: '値の候補が決まっている', text: 'TypeScript の型があるので、存在しない値を書くとエディターや型チェックで気づけます。' },
      { title: '3つの環境で同じ部品', text: 'React、Vue、Web Components に同じ部品があります。クラス名も共通です。' },
    ],
  },
  start: {
    title: '始め方',
    body: '使う環境を選んでください。',
    pending: 'この手順は、公開準備中の 0.2.0 のものです。いま npm にある 0.1.0 には、このページの花の部品が入っていません。',
    framework: '使う環境',
    self: '自分で入れる',
    selfText: '2つのパッケージを入れて、CSS を1回読み込みます。',
    agent: 'エージェントに任せる',
    agentText: 'この文を、お使いの AI エージェントに渡してください。',
    copyCode: 'コードをコピー',
    copyPrompt: '依頼文をコピー',
    copied: 'コピーしました',
    guide: '手順を最初から読む',
  },
  checks: {
    title: '確かめたことと、まだ確かめていないこと',
    body: 'アクセシビリティは WCAG 2.1 の AAA を目標にしています。',
    done: '自動で検査していること',
    doneItems: [
      'ほぼすべての部品を3つのパッケージで表示し、見た目と、Tab キーで移動する順番が同じかを比べています。見た目は、明暗2つの配色とスマートフォンの幅でも比べています。',
      'ダイアログ、メニュー、日付の選択、入力フォームがキーボードで正しく動くかを、3つのパッケージで確かめています。',
      '部品の表示例を、検査ツールの kikori で WCAG 2.2 の AAA まで調べています。対象は明るい配色です。例外として認めた違反は、理由を付けて公開しています。',
    ],
    open: 'まだ確かめていないこと',
    openItems: [
      '検査に使っているブラウザは Chromium だけです。Safari と Firefox では確かめていません。',
      '読み上げソフトを使った実機での確認は、まだしていません。',
    ],
    link: '検査の内容を詳しく読む',
  },
  all: { title: 'すべての部品', body: '{count} 個の部品があります。', link: '部品の一覧を見る', storybook: 'Storybook で試す' },
};

const en: HomeCopy = {
  hero: {
    title: ['Touch it,', 'it blooms.'],
    lede: 'Lily UI is a set of UI components for React, Vue and Web Components. Start by running a finger or the pointer through the lilies below.',
    start: 'Get started',
    components: 'See the components',
    stopBreeze: 'Stop the breeze',
    startBreeze: 'Start the breeze',
    open: 'Open the flowers',
    close: 'Close the flowers',
  },
  fan: {
    title: 'Swipe a card away.',
    body: 'Swipe the top card sideways and the next one comes up. The buttons and switches on the cards work too.',
    label: 'Cards with components',
    previous: 'Previous card',
    next: 'Next card',
    like: { title: 'Like', text: 'Press it: the flower opens and the number rolls.', button: 'Like' },
    rate: { title: 'Rating', text: 'The arrow keys choose the stars too.', label: 'Rating', star: '{n} out of {max}' },
    notify: { title: 'Notifications', text: 'Choose how to receive them.', mail: 'Email', push: 'Push' },
    water: {
      title: 'Watering',
      text: 'One more petal opens at each step.',
      button: 'Water it',
      reset: 'Start again',
      label: 'How far the flower is open',
    },
  },
  table: {
    title: 'Throw them. Mix them.',
    body: 'Pick up a card and throw it. “Shuffle” chooses a component for you to look at next.',
    label: 'Component cards',
    shuffle: 'Shuffle',
    tidy: 'Line up',
    idle: 'Nothing chosen yet.',
    picked: '{name} came up.',
    open: 'See {name}',
    cards: ja.table.cards.map((card, i) => ({
      ...card,
      text: [
        'A menu of petals',
        'Choose a date',
        'A window in front',
        'Rows and columns',
        'Switch the content',
        'Opens where it is',
      ][i]!,
    })),
  },
  scatter: {
    title: 'Scatter the petals.',
    body: 'For a finished order or a saved form. Choose how many, then press the button.',
    slider: 'Number of petals',
    unit: 'petals',
    button: 'Scatter the petals',
    done: 'Scattered {count} petals.',
  },
  why: {
    title: ['When agents', 'build the screens'],
    body: [
      'Ask an AI agent for a screen and a draft appears at once. What takes time is checking the parts that are easy to miss: does it work with a keyboard, can you read it in dark mode?',
      'Lily UI takes care of those parts in advance. When an agent builds a screen from its components, there is less to check, and more time for the content and the design.',
    ],
    cover: 'The code for this effect is under the petals. Sweep them away.',
    coverHint: 'The code for this effect',
    reveal: 'Blow the petals away',
    hide: 'Cover with petals',
    copy: 'Copy',
    copied: 'Copied',
    parts: [
      { title: 'One set of names', text: 'Size is always size and status color is always status. Learn a name once and use it in every component.' },
      { title: 'A fixed set of values', text: 'The components are typed in TypeScript, so the editor or the type check catches a value that does not exist.' },
      { title: 'The same components in three places', text: 'React, Vue and Web Components have the same components with the same class names.' },
    ],
  },
  start: {
    title: 'Get started',
    body: 'Choose what you build with.',
    pending: 'These steps are for 0.2.0, which is not published yet. Version 0.1.0 on npm does not have the flower components on this page.',
    framework: 'What you build with',
    self: 'Set it up yourself',
    selfText: 'Install two packages and load the CSS once.',
    agent: 'Leave it to an agent',
    agentText: 'Give this text to the AI agent you use.',
    copyCode: 'Copy the code',
    copyPrompt: 'Copy the request',
    copied: 'Copied',
    guide: 'Read the full guide',
  },
  checks: {
    title: 'What we have checked, and what we have not',
    body: 'The accessibility target is WCAG 2.1 AAA.',
    done: 'Checked automatically',
    doneItems: [
      'Nearly every component is shown with all three packages, and the look and the Tab order are compared. The look is also compared in light and dark themes and at a phone width.',
      'Dialogs, menus, date pickers and forms are operated from the keyboard in all three packages.',
      'The component examples are audited with kikori up to WCAG 2.2 AAA, in the light theme. The accepted exceptions are published with their reasons.',
    ],
    open: 'Not checked yet',
    openItems: [
      'The tests only run in Chromium. Safari and Firefox have not been checked.',
      'Nothing has been checked with a screen reader on a real device yet.',
    ],
    link: 'Read more about the checks',
  },
  all: { title: 'All components', body: 'There are {count} components.', link: 'See the list', storybook: 'Try them in Storybook' },
};

export const homeCopy: Record<Locale, HomeCopy> = { ja, en };

/** `fill('{n} of {max}', { n: 1, max: 5 })` → `1 of 5` */
export const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ''));
