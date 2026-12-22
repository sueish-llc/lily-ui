// Copy of the landing page that `ui.ts` does not have. Kept apart from it
// because only that page uses it.

import type { Locale } from './ui';

export interface HomeCopy {
  booking: { title: string; remind: string; submit: string };
  form: {
    /** Why the three forms have different colors. */
    colors: string;
    email: string;
    news: string;
    save: string;
  };
  a11y: {
    title: string;
    lead: string;
    /** What the components take care of, with the WCAG criterion. */
    items: { title: string; text: string; criterion: string }[];
    checks: string[];
    link: string;
  };
  news: { title: string; body: string; link: string };
  field: { stopBreeze: string; startBreeze: string; open: string; close: string };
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
  scatter: {
    title: string;
    reduced: string;
    body: string;
    slider: string;
    unit: string;
    button: string;
    done: string;
  };
  start: {
    title: string;
    body: string;
    framework: string;
    self: string;
    selfText: string;
    agent: string;
    agentText: string;
    copyCode: string;
    copyPrompt: string;
    copied: string;
    skill: string;
    guide: string;
  };
}

const ja: HomeCopy = {
  booking: { title: '予約日を選ぶ', remind: '前日にメールで知らせる', submit: 'この日で予約する' },
  form: {
    colors:
      '下の3つは、同じフォームをそれぞれのパッケージで動かしたものです。見分けやすいよう、テーマの色だけを変えています。',
    email: 'メールアドレス',
    news: 'お知らせを受け取る',
    save: '保存する',
  },
  a11y: {
    title: '部品に組み込んだアクセシビリティ',
    lead: '以下の項目には部品の側で対応しているので、画面ごとに作り込む必要はありません。',
    items: [
      {
        title: 'コントラスト',
        text: '標準テーマでは、ライトでもダークでも、本文の文字と背景のコントラスト比が 7:1 以上です。ボタンは、ホバー中や押している間も 7:1 を下回りません。',
        criterion: '1.4.6',
      },
      {
        title: 'キーボード操作',
        text: 'メニュー、ダイアログ、カレンダーも、マウスを使わずに操作できます。',
        criterion: '2.1.3',
      },
      {
        title: 'フォーカスの表示',
        text: 'いま操作している場所を枠で示します。写真や色の付いた面の上でも見分けられます。',
        criterion: '2.4.7',
      },
      {
        title: '押しやすい大きさ',
        text: 'ボタンや入力欄は、標準の表示密度で 44px 以上あります。',
        criterion: '2.5.5',
      },
      {
        title: '色だけに頼らない表示',
        text: 'エラーや成功は、色のほかに文字やアイコンでも伝えます。',
        criterion: '1.4.1',
      },
      {
        title: '入力エラー',
        text: 'エラー文と入力欄を結び付けて、スクリーンリーダーにも伝わるようにします。',
        criterion: '3.3.1',
      },
      {
        title: '役割と状態',
        text: 'ボタンやダイアログといった役割と、開閉や読み込み中などの状態は、部品が支援技術に伝えます。',
        criterion: '4.1.2',
      },
      {
        title: '動きを減らす設定',
        text: 'OS の設定に合わせてアニメーションを抑えます。',
        criterion: '2.3.3',
      },
    ],
    checks: [
      'React 版の部品の表示例は、変更のたびにライトテーマで WCAG 2.2 の AAA まで自動検査しています。Vue 版と Web Components 版は、ほぼすべての部品で、見た目と Tab キーの移動順が React 版と同じかを調べています。',
      'キーボードやフォームの操作と、画面の見た目は、Chromium、Firefox、WebKit で検査しています。スワイプやスクロールなどのタッチ操作は、iPhone のシミュレーターの Safari と、Android のエミュレーターの Chrome で確かめています。WCAG の検査は Chromium で行っています。スマートフォンの実機での動作、Mac の Safari での動作、スクリーンリーダーの読み上げは、まだ確かめていません。',
      'ページ全体を AAA にするには、見出しの構成や画像の代替テキストなど、使う側で決める部分の対応も必要です。',
    ],
    link: '対応の内容と検査の範囲',
  },
  news: {
    title: '0.2.0 の新しい部品',
    body: '0.2.0 では、花が動く部品のほか、裏返せるカード、写真の前後比較、サイドバー付きの画面レイアウトなどを追加しました。ここでは、そのうちのいくつかを試せます。百合の背景は、触ると花が咲きます。OS で動きを減らす設定にしているときは、静止画になります。',
    link: '0.2.0 の変更点（英語）',
  },
  field: {
    stopBreeze: '風を止める',
    startBreeze: '風を吹かせる',
    open: '花を咲かせる',
    close: 'つぼみに戻す',
  },
  fan: {
    title: 'めくれるカード',
    body: '手前のカードを横に払うと、次のカードが出ます。矢印ボタンでもめくれます。',
    label: '部品を載せたカード',
    previous: '前のカード',
    next: '次のカード',
    like: { title: 'いいね', text: '押すと花がひらき、数字が回ります。', button: 'いいね' },
    rate: { title: '評価', text: '矢印キーでも選べます。', label: '評価', star: '{max}点中{n}点' },
    notify: {
      title: '通知',
      text: '受け取る方法を選んでください。',
      mail: 'メール',
      push: 'プッシュ通知',
    },
    water: {
      title: '水やり',
      text: '水をやるたびに花びらがひらきます。',
      button: '水をやる',
      reset: 'つぼみに戻す',
      label: '花のひらき具合',
    },
  },
  scatter: {
    title: '花びらを散らす演出',
    body: '注文や保存が終わったときに使います。',
    slider: '花びらの枚数',
    unit: '枚',
    button: '花びらを散らす',
    done: '花びらを{count}枚散らしました。',
    reduced: '動きを減らす設定のため、花びらは表示していません。',
  },
  start: {
    title: '利用方法',
    body: 'フレームワークを選んでください。',
    framework: 'フレームワーク',
    self: '手動でインストールする',
    selfText: 'パッケージとフォントを入れて、CSS を読み込みます。',
    agent: 'エージェントに頼む',
    agentText: 'お使いの AI エージェントに、次の文を渡してください。',
    copyCode: 'コードをコピー',
    copyPrompt: '依頼文をコピー',
    copied: 'コピーしました',
    skill:
      'Lily UI の使い方をまとめたスキルもあります。次のコマンドで、お使いのエージェントに追加できます。',
    guide: 'Next.js や日付の部品を使う場合と、文言を日本語にする場合の手順',
  },
};

const en: HomeCopy = {
  booking: { title: 'Choose a day', remind: 'Email me the day before', submit: 'Book this day' },
  form: {
    colors:
      'Below is the same form in each of the three. Only the theme colors differ, to tell them apart.',
    email: 'Email',
    news: 'Send me news',
    save: 'Save',
  },
  a11y: {
    title: 'Accessibility built into the components',
    lead: 'The components already do the following, so there is no need to build it for each screen.',
    items: [
      {
        title: 'Contrast',
        text: 'In the standard theme, light and dark, body text has a contrast of at least 7:1 with its background. Buttons keep it while hovered and pressed.',
        criterion: '1.4.6',
      },
      {
        title: 'Keyboard',
        text: 'Menus, dialogs and calendars work without a mouse too.',
        criterion: '2.1.3',
      },
      {
        title: 'Visible focus',
        text: 'A ring shows where you are, also on photos and colored surfaces.',
        criterion: '2.4.7',
      },
      {
        title: 'Target size',
        text: 'Buttons and fields are at least 44px at the standard density.',
        criterion: '2.5.5',
      },
      {
        title: 'Not by color alone',
        text: 'Errors and success come with text or an icon.',
        criterion: '1.4.1',
      },
      {
        title: 'Input errors',
        text: 'The error text is tied to its field, so a screen reader gets it too.',
        criterion: '3.3.1',
      },
      {
        title: 'Roles and states',
        text: 'The components tell assistive technology their role, such as button or dialog, and states such as open or loading.',
        criterion: '4.1.2',
      },
      {
        title: 'Reduced motion',
        text: 'Animations are toned down to follow the OS setting.',
        criterion: '2.3.3',
      },
    ],
    checks: [
      'Every change runs an automatic audit of the React examples in the light theme, up to WCAG 2.2 AAA. The Vue and Web Components versions of nearly every component are compared with React for the look and the Tab order.',
      'Keyboard and form use and the look are tested in Chromium, Firefox and WebKit. Touch, such as swiping and scrolling, is tested in Safari on the iPhone Simulator and in Chrome on the Android Emulator. The WCAG audit runs in Chromium. Real phones, Safari on a Mac and screen readers have not been checked yet.',
      'For a whole page to meet AAA, you also need to take care of what you decide yourself, such as headings and text alternatives.',
    ],
    link: 'What is covered and how it is checked',
  },
  news: {
    title: 'What’s new in 0.2.0',
    body: '0.2.0 adds components with flower motion, and also cards that flip, before and after photos, a page layout with a sidebar and more. Here are some of them to try. The lilies in this background open when you touch them. With reduced motion set in the OS, it is a still picture.',
    link: 'All changes in 0.2.0',
  },
  field: {
    stopBreeze: 'Stop the breeze',
    startBreeze: 'Start the breeze',
    open: 'Open the flowers',
    close: 'Close the flowers',
  },
  fan: {
    title: 'Cards to swipe',
    body: 'Swipe the top card sideways and the next one comes up. The arrow buttons work too.',
    label: 'Cards with components',
    previous: 'Previous card',
    next: 'Next card',
    like: {
      title: 'Like',
      text: 'Press it: the flower opens and the number rolls.',
      button: 'Like',
    },
    rate: {
      title: 'Rating',
      text: 'The arrow keys work too.',
      label: 'Rating',
      star: '{n} out of {max}',
    },
    notify: {
      title: 'Notifications',
      text: 'Choose how to receive them.',
      mail: 'Email',
      push: 'Push',
    },
    water: {
      title: 'Watering',
      text: 'Petals open each time you water it.',
      button: 'Water it',
      reset: 'Start again',
      label: 'How far the flower is open',
    },
  },
  scatter: {
    title: 'Scattering petals',
    body: 'For when an order or a save is complete.',
    slider: 'Number of petals',
    unit: 'petals',
    button: 'Scatter the petals',
    done: 'Scattered {count} petals.',
    reduced: 'Reduced motion is on, so no petals are shown.',
  },
  start: {
    title: 'Get started',
    body: 'Choose a framework.',
    framework: 'Framework',
    self: 'Install it by hand',
    selfText: 'Install the packages and the typeface, then load the CSS.',
    agent: 'Ask an agent',
    agentText: 'Give this text to the AI agent you use.',
    copyCode: 'Copy the code',
    copyPrompt: 'Copy the request',
    copied: 'Copied',
    skill:
      'There is also a skill that explains how to use Lily UI. This command adds it to your agent.',
    guide: 'Steps for Next.js, date components and Japanese texts',
  },
};

export const homeCopy: Record<Locale, HomeCopy> = { ja, en };

/** `fill('{n} of {max}', { n: 1, max: 5 })` → `1 of 5` */
export const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ''));
