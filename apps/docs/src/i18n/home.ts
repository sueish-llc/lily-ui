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
    title: string;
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
    title: ['花が咲く', 'UI 部品集'],
    lede: 'Lily UI は React、Vue、Web Components で使えます。下に並んだ百合も部品のひとつです。指やカーソルでなぞると咲きます。',
    start: '始め方を見る',
    components: '部品を見る',
    stopBreeze: '風を止める',
    startBreeze: '風を吹かせる',
    open: '花を咲かせる',
    close: 'つぼみに戻す',
  },
  fan: {
    title: 'めくれる|カード',
    body: 'いちばん上のカードを横に払うと、次のカードが出ます。カードの中のボタンやスイッチも押せます。',
    label: '部品を載せたカード',
    previous: '前のカード',
    next: '次のカード',
    like: { title: 'いいね', text: '押すと花がひらき、数字が回ります。', button: 'いいね' },
    rate: { title: '評価', text: '星の数は、矢印キーでも選べます。', label: '評価', star: '{max}点中{n}点' },
    notify: { title: '通知', text: '受け取る方法を選んでください。', mail: 'メール', push: 'プッシュ通知' },
    water: {
      title: '水やり',
      text: '水をやるたびに花びらがひらきます。',
      button: '水をやる',
      reset: 'つぼみに戻す',
      label: '花のひらき具合',
    },
  },
  table: {
    title: '投げられる|カード',
    body: 'カードはつかんで投げられます。「カードを切る」を押すと、6枚の中から1枚選ばれます。どの部品を見るか迷ったら押してみてください。',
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
    title: '花びらを|散らす演出',
    body: '注文や保存が終わったときに使います。枚数はスライダーで変えられます。',
    slider: '花びらの枚数',
    unit: '枚',
    button: '花びらを散らす',
    done: '花びらを{count}枚散らしました。',
  },
  why: {
    title: 'AI エージェントと|使う',
    body: [
      'ボタンやフォームが並ぶだけの画面なら、AI エージェントが自分で書けます。花がひらく動きや投げられるカードを一から書かせるのは大変なので、Lily UI はそちらに力を入れています。エージェントには、できあがった部品を呼び出してもらいます。',
      '標準の配色は、明るいほうも暗いほうも、通常の状態で文字のコントラストが WCAG の AAA を満たします。',
    ],
    cover: '花びらを払うと、下からコードが出てきます。「花びらを散らす」ボタンで使っているものです。',
    coverHint: '花びらを散らすコード',
    reveal: '花びらを吹き飛ばす',
    hide: '花びらで隠す',
    copy: 'コピー',
    copied: 'コピーしました',
    parts: [
      { title: 'props の名前', text: '大きさは size、状態の色は status で指定します。どの部品でも同じ名前です。' },
      { title: '型', text: '値の候補は TypeScript の型で決めてあり、ない値を書くと型チェックでエラーになります。' },
      { title: 'パッケージ', text: 'React、Vue、Web Components に、ほぼ同じ部品があります。クラス名は共通です。' },
    ],
  },
  start: {
    title: '始め方',
    body: '使う環境を選んでください。',
    pending: '0.2.0 の手順です。0.2.0 はまだ公開の準備中で、いま npm にある 0.1.0 にはこのページの花の部品が入っていません。',
    framework: '使う環境',
    self: '自分で入れる',
    selfText: '2つのパッケージを入れて、CSS を1回読み込みます。',
    agent: 'エージェントに任せる',
    agentText: '次の文をコピーして、エージェントに渡してください。',
    copyCode: 'コードをコピー',
    copyPrompt: '依頼文をコピー',
    copied: 'コピーしました',
    guide: '手順を最初から読む',
  },
  checks: {
    title: 'アクセシビリティの検査',
    body: 'WCAG 2.1 の AAA を目標にしています。まだ検査できていないところもあります。',
    done: '自動で検査していること',
    doneItems: [
      'ほぼすべての部品を React、Vue、Web Components で表示して、見た目と Tab キーで移動する順番が同じかを比べています。見た目は、暗い配色とスマートフォンの幅でも比べます。',
      'ダイアログ、メニュー、カレンダー、候補から選ぶ入力欄（Combobox）は、React、Vue、Web Components のそれぞれでキーボードから操作して確かめています。',
      '部品の表示例を、kikori という検査ツールで WCAG 2.2 の AAA まで調べています。調べているのは明るい配色だけです。例外にした違反は、理由と一緒に公開しています。',
    ],
    open: 'まだ確かめていないこと',
    openItems: [
      'ブラウザは Chromium でしか検査していません。Safari と Firefox はまだです。',
      '読み上げソフトでは、まだ試していません。',
    ],
    link: '検査について詳しく読む',
  },
  all: { title: 'すべての部品', body: '{count} 個の部品があります。', link: '部品の一覧を見る', storybook: 'Storybook で試す' },
};

const en: HomeCopy = {
  hero: {
    title: ['UI components', 'that bloom'],
    lede: 'Lily UI works with React, Vue and Web Components. The lilies below are a component too: run a finger or the pointer through them and they open.',
    start: 'Get started',
    components: 'See the components',
    stopBreeze: 'Stop the breeze',
    startBreeze: 'Start the breeze',
    open: 'Open the flowers',
    close: 'Close the flowers',
  },
  fan: {
    title: 'Cards you can swipe',
    body: 'Swipe the top card sideways and the next one comes up. The buttons and switches on the cards work too.',
    label: 'Cards with components',
    previous: 'Previous card',
    next: 'Next card',
    like: { title: 'Like', text: 'Press it: the flower opens and the number rolls.', button: 'Like' },
    rate: { title: 'Rating', text: 'The arrow keys choose the stars too.', label: 'Rating', star: '{n} out of {max}' },
    notify: { title: 'Notifications', text: 'Choose how to receive them.', mail: 'Email', push: 'Push' },
    water: {
      title: 'Watering',
      text: 'Petals open each time you water it.',
      button: 'Water it',
      reset: 'Start again',
      label: 'How far the flower is open',
    },
  },
  table: {
    title: 'Cards you can throw',
    body: 'You can pick up a card and throw it. If you are not sure which component to look at, “Shuffle” chooses one of the six.',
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
    title: 'Scattering petals',
    body: 'Use it when an order or a save has finished. The slider sets how many petals fall.',
    slider: 'Number of petals',
    unit: 'petals',
    button: 'Scatter the petals',
    done: 'Scattered {count} petals.',
  },
  why: {
    title: 'Using it with an AI agent',
    body: [
      'An AI agent can write a screen of buttons and forms on its own. Opening flowers and cards you can throw are a lot to write from scratch, so that is where Lily UI puts its effort. The agent calls the finished component.',
      'In the default colors, light and dark, text in its normal state meets the WCAG AAA contrast level.',
    ],
    cover: 'Sweep the petals away to see the code behind the “Scatter the petals” button.',
    coverHint: 'The code that scatters petals',
    reveal: 'Blow the petals away',
    hide: 'Cover with petals',
    copy: 'Copy',
    copied: 'Copied',
    parts: [
      { title: 'Prop names', text: 'Size is size and the status color is status, in every component.' },
      { title: 'Types', text: 'The allowed values are TypeScript types, so a value that does not exist fails the type check.' },
      { title: 'Packages', text: 'React, Vue and Web Components have almost the same components, with the same class names.' },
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
    title: 'Accessibility checks',
    body: 'The target is WCAG 2.1 AAA. Some things have not been checked yet.',
    done: 'Checked automatically',
    doneItems: [
      'Nearly every component is shown with all three packages, and the look and the Tab order are compared. The look is also compared in light and dark themes and at a phone width.',
      'Dialogs, menus, calendars and the combobox are operated from the keyboard in React, Vue and Web Components.',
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
