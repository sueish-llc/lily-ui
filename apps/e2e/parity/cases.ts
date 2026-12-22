import type { Page } from '@playwright/test';
import { el, text, type ViewNode } from './view';

export interface ParityCase {
  /** The component's folder name, with what the case is about after a slash. */
  name: string;
  /** Each node is shown on its own line. */
  view: ViewNode[];
  /** Brings the page into the state to compare, such as an open menu. */
  act?: (page: Page) => Promise<void>;
}

const noop = () => {};
/** Leaves the prop out instead of passing `false`, as an attribute is on or absent. */
const flag = (on: boolean) => on || undefined;
const STATUSES = ['primary', 'danger', 'success', 'warning', 'info', 'neutral'];
const SIZES = ['sm', 'md', 'lg'];
const p = (text: string) => el('p', {}, text);
const button = (text: string, props = {}) => el('Button', props, text);

const date = (iso: string) => Temporal.PlainDate.from(iso);
const dateTime = (iso: string) => Temporal.PlainDateTime.from(iso);

const PICTURE = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="20"><rect width="40" height="20" fill="red"/></svg>')}`;

const OPTIONS = [
  { value: 'jp', label: '日本' },
  { value: 'us', label: 'アメリカ' },
  { value: 'fr', label: 'フランス', disabled: true },
];
const TREE = [
  {
    id: 'flowers',
    label: '花',
    children: [
      { id: 'lily', label: 'ユリ' },
      { id: 'rose', label: 'バラ' },
    ],
  },
  { id: 'trees', label: '木' },
];
const PATHS = [
  {
    value: 'jp',
    label: '日本',
    children: [
      { value: 'tokyo', label: '東京' },
      { value: 'osaka', label: '大阪', disabled: true },
    ],
  },
  { value: 'fr', label: 'フランス' },
];
const NAV = [
  { label: 'ホーム', href: '#home', current: true, icon: '⌂' },
  {
    label: '設定',
    items: [
      { label: 'アカウント', href: '#account' },
      { label: '通知', href: '#notice' },
    ],
  },
];

const inField = (name: string, props: ViewNode['props'] = {}, ...children: ViewNode[]) =>
  el('FormField', { label: '項目', error: '確認してください' }, el(name, props, ...children));

export const cases: ParityCase[] = [
  // --- Actions ---------------------------------------------------------------
  {
    name: 'Button',
    view: [
      ...['solid', 'outline', 'ghost', 'link'].map((variant) =>
        el(
          'Stack',
          { direction: 'horizontal', gap: '2' },
          ...STATUSES.filter((status) => status !== 'info').map((status) =>
            button('保存', { variant, status }),
          ),
        ),
      ),
      ...SIZES.map((size) => button('保存', { size })),
      button('保存', { disabled: true }),
      button('保存', { loading: true }),
      button('保存', { block: true }),
      button('開く', { as: 'a', href: '#open' }),
    ],
  },
  {
    name: 'Button/icons',
    view: [
      button('保存', {
        react: { startIcon: text('★'), endIcon: text('→') },
        vue: { start: text('★'), end: text('→') },
        'web-components': {
          children: [
            el('span', { 'aria-hidden': 'true' }, '★'),
            '保存',
            el('span', { 'aria-hidden': 'true' }, '→'),
          ],
        },
      }),
    ],
  },
  {
    name: 'Button/named',
    view: [
      button('★', { 'aria-label': 'お気に入り' }),
      el('CloseButton', { 'aria-label': 'お知らせを閉じる' }),
      el('DatePicker', { 'aria-label': '来店日' }),
      el('MonthPicker', { 'aria-label': '対象の月' }),
      el('TimePicker', { 'aria-label': '来店時刻' }),
    ],
  },
  {
    name: 'ButtonGroup',
    view: ['horizontal', 'vertical'].map((orientation) =>
      el(
        'ButtonGroup',
        { orientation, label: '配置' },
        ...['左', '中央', '右'].map((text) => button(text, { variant: 'outline' })),
      ),
    ),
  },
  { name: 'CloseButton', view: [el('CloseButton', { label: '閉じる' })] },
  {
    name: 'CopyButton',
    view: [
      el('CopyButton', { value: 'abc' }),
      el('CopyButton', { value: 'abc', label: 'コピー', size: 'sm' }),
    ],
  },
  {
    name: 'FloatButton',
    view: [
      ...['bottom-right', 'bottom-left', 'top-right', 'top-left'].map((position, index) =>
        el(
          'FloatButton',
          {
            position,
            status: STATUSES[index],
            size: SIZES[index % 3],
            shape: index % 2 ? 'square' : 'circle',
            'aria-label': '追加',
          },
          '+',
        ),
      ),
    ],
  },
  {
    name: 'FloatButton/group',
    view: [
      el(
        'FloatButtonGroup',
        {
          react: { trigger: '+', triggerProps: { 'aria-label': '操作' } },
          vue: { triggerLabel: '操作', trigger: text('+') },
          'web-components': { triggerLabel: '操作' },
        },
        el('FloatButton', { 'aria-label': '写真' }, '写'),
        el('FloatButton', { 'aria-label': 'メモ' }, 'メ'),
      ),
    ],
    act: (page) => page.getByRole('button', { name: '操作' }).click(),
  },
  {
    name: 'Toolbar',
    view: ['horizontal', 'vertical'].map((orientation) =>
      el(
        'Toolbar',
        { orientation, 'aria-label': '書式' },
        button('太字', { variant: 'ghost' }),
        button('斜体', { variant: 'ghost' }),
      ),
    ),
  },

  // --- Layout and text -------------------------------------------------------
  {
    name: 'Container',
    view: ['sm', 'fluid'].map((width) => el('Container', { width }, p('本文'))),
  },
  {
    name: 'Grid',
    view: [
      el(
        'Row',
        {},
        el('Col', { span: 4 }, button('4', { block: true })),
        el('Col', { span: 8 }, button('8', { block: true })),
      ),
      el(
        'Row',
        { gutter: '4' },
        el('Col', { span: 12, md: 6 }, button('左', { block: true })),
        el('Col', { span: 12, md: 6 }, button('右', { block: true })),
        el('Col', { span: 6, offset: 3 }, button('中央', { block: true })),
      ),
      el('Row', {}, el('Col', {}, p('等幅')), el('Col', { span: 'auto' }, p('内容の幅'))),
    ],
  },
  {
    name: 'Stack',
    view: ['vertical', 'horizontal'].map((direction) =>
      el('Stack', { direction, gap: '6' }, button('一'), button('二'), button('三')),
    ),
  },
  {
    name: 'Ratio',
    view: [
      el('div', { className: 'lily-bg-subtle' }, el('Ratio', { ratio: '21x9' }, button('全体'))),
    ],
  },
  {
    name: 'Divider',
    view: [
      el('Divider'),
      el('Divider', { strong: true }),
      ...['start', 'center', 'end'].map((align) => el('Divider', { align }, 'または')),
      el(
        'Stack',
        { direction: 'horizontal', gap: '2' },
        button('左'),
        el('Divider', { orientation: 'vertical' }),
        button('右'),
      ),
    ],
  },
  {
    name: 'ScrollArea',
    view: [
      el(
        'ScrollArea',
        { maxHeight: 100, 'aria-label': '一覧' },
        ...Array.from({ length: 8 }, (_, index) => p(`項目${index}`)),
      ),
    ],
  },
  {
    name: 'Splitter',
    view: ['horizontal', 'vertical'].map((orientation) =>
      el(
        'Splitter',
        {
          orientation,
          handleLabel: '幅を変える',
          defaultValue: 30,
          vue: { start: p('左'), end: p('右') },
          react: { start: p('左'), end: p('右') },
          'web-components': { start: p('左'), end: p('右') },
        },
      ),
    ),
  },
  { name: 'Affix', view: [el('Affix', { offset: 8 }, button('固定'))] },
  {
    name: 'AppShell',
    view: [
      el(
        'AppShell',
        { header: el('strong', {}, 'Lily'), sidebar: el('SideNav', { items: NAV, label: 'メイン' }) },
        el('h1', {}, 'ダッシュボード'),
      ),
    ],
  },
  {
    name: 'Footer',
    view: [
      el('Footer', {}, p('© Lily'), el('a', { href: '#terms' }, '利用規約')),
      el('Footer', { bordered: false }, p('© Lily')),
    ],
  },
  {
    name: 'Typography',
    view: [
      ...[1, 2, 3, 4, 5, 6].map((level) => el('Heading', { level }, `見出し${level}`)),
      el('Heading', { level: 2, display: true }, '大きな見出し'),
      el('Heading', { level: 2, gradient: true }, '彩りの見出し'),
      ...['body', 'lead', 'small', 'label', 'caption', 'overline'].map((variant) =>
        el('Text', { variant }, '本文です'),
      ),
      ...['muted', 'subtle', 'primary', 'accent', ...STATUSES.slice(1, 5)].map((tone) =>
        el('Text', { tone }, '本文です'),
      ),
      el('Text', { truncate: true }, '長い文章です。'.repeat(40)),
    ],
  },
  {
    name: 'Link',
    view: [
      ...STATUSES.slice(0, 5).map((status) => el('Link', { href: '#doc', status }, '文書')),
      el('Link', { href: '#doc', quiet: true }, '文書'),
      el('Link', { href: 'https://example.com', external: true }, '外部サイト'),
    ],
  },
  {
    name: 'Mark',
    view: STATUSES.slice(0, 5).map((status) => el('p', {}, 'これは', el('Mark', { status }, '重要'), 'です')),
  },
  {
    name: 'Kbd',
    view: [
      el('p', {}, el('Kbd', {}, 'Ctrl'), ' + ', el('Kbd', {}, 'K')),
      el('p', {}, '変数', el('Code', {}, 'const x'), 'です'),
      el('Code', { block: true }, 'const x = 1;'),
    ],
  },
  {
    name: 'CodeBlock',
    view: [
      el('CodeBlock', { code: 'const x = 1;\nconst y = 2;', language: 'ts', showLineNumbers: true }),
      el('CodeBlock', { code: 'const x = 1;', copyable: false }),
    ],
  },
  {
    name: 'Icon',
    view: [
      ...['sm', 'md', 'lg', 'xl'].map((size) => el('Icon', { size, label: '星' }, '★')),
      ...['primary', 'accent', 'muted', 'danger', 'success', 'warning', 'info'].map((tone) =>
        el('Icon', { tone }, '★'),
      ),
    ],
  },
  { name: 'VisuallyHidden', view: [el('p', {}, '件数', el('VisuallyHidden', {}, '（未読）'))] },
  { name: 'SkipLink', view: [el('SkipLink', { href: '#main' }, '本文へ移動')] },
  {
    name: 'Watermark',
    view: [
      el('Watermark', { text: '社外秘 & <極秘>' }, p('一段落目'), p('二段落目'), p('三段落目')),
    ],
  },
  {
    name: 'Watermark/image',
    view: [el('Watermark', { image: PICTURE, opacity: 0.5 }, p('一段落目'), p('二段落目'))],
  },
  {
    name: 'ThemeOverride',
    view: [
      el(
        'ThemeOverride',
        { colors: { primary: '#115e59', 'on-primary': '#ffffff' } },
        button('保存'),
      ),
    ],
  },

  // --- Data display and media ------------------------------------------------
  {
    name: 'Badge',
    view: STATUSES.map((status, index) =>
      el('Badge', { status, subtle: flag(index % 2 === 1), pill: flag(index > 2) }, '新着'),
    ),
  },
  {
    name: 'Chip',
    view: [
      ...STATUSES.map((status) => el('Chip', { status }, 'React')),
      ...SIZES.map((size) => el('Chip', { size }, '花')),
      el('Chip', { clickable: true, selected: true }, '選択中'),
      el('Chip', { clickable: true }, '選べる'),
      el(
        'Chip',
        {
          removeLabel: '外す',
          react: { onRemove: noop },
          vue: { removable: true },
          'web-components': { removable: true },
        },
        '外せる',
      ),
    ],
  },
  {
    name: 'Avatar',
    view: [
      ...SIZES.map((size) => el('Avatar', { name: 'Ada Lovelace', size })),
      el('Avatar', { name: 'Ada Lovelace', square: true, status: 'success', statusLabel: '在席' }),
      el('Avatar', { name: '残り3人' }, '+3'),
      el(
        'AvatarGroup',
        {},
        ...['Ada L', 'Grace H', 'Joan C'].map((name) => el('Avatar', { name })),
      ),
    ],
  },
  {
    name: 'Card',
    view: [false, true].map((elevated) =>
      el(
        'Card',
        elevated ? { elevated } : {},
        el('CardHeader', {}, '見出し'),
        el('CardBody', {}, el('CardTitle', {}, '題名'), p('本文')),
        el('CardFooter', {}, button('保存')),
      ),
    ),
  },
  {
    name: 'ListGroup',
    view: [
      el(
        'ListGroup',
        {},
        el('ListGroupItem', { active: true }, '選択中'),
        el('ListGroupItem', { action: true }, '選べる'),
        el('ListGroupItem', { disabled: true }, '無効'),
      ),
    ],
  },
  {
    name: 'Table',
    view: [
      { striped: true, hover: true, caption: '一覧' },
      { bordered: true, size: 'sm', responsive: true },
    ].map((props) =>
      el(
        'Table',
        props,
        el('thead', {}, el('tr', {}, el('th', { scope: 'col' }, '名前'), el('th', { scope: 'col' }, '値'))),
        el(
          'tbody',
          {},
          ...['一', '二', '三'].map((text) => el('tr', {}, el('td', {}, text), el('td', {}, '10'))),
        ),
      ),
    ),
  },
  {
    name: 'Descriptions',
    view: [
      { columns: 2, bordered: true },
      { layout: 'vertical' },
      { layout: 'vertical', columns: 2, bordered: true },
    ].map((props) =>
      el(
        'Descriptions',
        props,
        el('DescriptionsItem', { term: '名前' }, 'Lily'),
        el('DescriptionsItem', { term: '版' }, '1.0'),
        el('DescriptionsItem', { term: '状態' }, '公開中'),
      ),
    ),
  },
  {
    name: 'Stat',
    view: ['up', 'down', 'neutral'].map((trend) =>
      el('Stat', { label: '売上', value: '1,200', delta: '12%', trend, help: '前月比' }),
    ),
  },
  {
    name: 'Timeline',
    view: [
      el('Timeline', {
        items: STATUSES.map((status) => ({ title: '更新', time: '10:00', description: '説明', status })),
      }),
    ],
  },
  {
    name: 'Tree',
    view: [
      el('Tree', { nodes: TREE, defaultExpanded: ['flowers'], defaultSelected: 'lily', 'aria-label': '分類', 'web-components': { defaultExpanded: undefined, 'default-expanded': 'flowers' } }),
    ],
  },
  {
    name: 'Image',
    view: [
      el('Image', {
        src: '/pixel.svg',
        alt: '青い四角',
        ratio: [16, 9],
        rounded: true,
        'web-components': { ratio: '16/9' },
      }),
    ],
    act: (page) => page.waitForFunction(() => document.querySelector('img')?.complete).then(() => {}),
  },
  {
    name: 'Image/fallback',
    view: [el('Image', { src: '/missing.png', alt: '写真', fallback: '読み込めません' })],
    act: (page) => page.getByText('読み込めません').waitFor(),
  },
  {
    name: 'Carousel',
    view: [
      el('Carousel', { label: '写真', slides: ['一枚目', '二枚目', '三枚目'] }),
    ],
  },
  { name: 'Countdown', view: [el('Countdown', { to: '2026-06-17T12:30:15', live: false })] },
  {
    name: 'RelativeTime',
    view: [
      el('RelativeTime', { value: '2026-06-14', base: '2026-06-15', locale: 'ja' }),
      el('RelativeTime', { value: '2026-06-15T12:00', locale: 'ja' }),
    ],
  },

  // --- Forms -----------------------------------------------------------------
  {
    name: 'FormField',
    view: [
      el('FormField', { label: '名前', help: '本名で', required: true }, el('Input')),
      el('FormField', { label: '名前', error: '入力してください' }, el('Input')),
      el('FormField', { label: '名前', hideLabel: true }, el('Input')),
    ],
  },
  {
    name: 'Input',
    view: [
      ...SIZES.map((size) => el('Input', { size, 'aria-label': '名前', placeholder: '例' })),
      el('Input', { 'aria-label': '名前', disabled: true, defaultValue: '無効' }),
      el('Input', { 'aria-label': 'メールアドレス', type: 'email', placeholder: 'lily@example.com' }),
    ],
  },
  {
    name: 'Textarea',
    view: [
      el('Textarea', { 'aria-label': '本文', placeholder: '例' }),
      el('Textarea', { 'aria-label': '本文', disabled: true }),
      inField('Textarea'),
    ],
  },
  {
    name: 'Select',
    view: [
      ...SIZES.map((size) => el('Select', { 'aria-label': '国', size }, el('option', {}, '日本'))),
      el('Select', { 'aria-label': '国' }, ...OPTIONS.map((o) => el('option', { value: o.value }, o.label))),
      el('Select', { 'aria-label': '国', disabled: true }, el('option', {}, '日本')),
      inField('Select', {}, el('option', {}, '日本')),
    ],
  },
  ...['Checkbox', 'Switch'].map((name) => ({
    name,
    view: [
      el(name, { label: '同意する' }),
      el(name, { label: '同意する', defaultChecked: true }),
      el(name, { label: '同意する', disabled: true }),
      inField(name, { label: '同意する' }),
    ],
  })),
  {
    name: 'Radio',
    view: [
      el('Radio', {
        label: '無料',
        name: 'plan',
        value: 'free',
        react: { defaultChecked: true },
        vue: { modelValue: 'free' },
        'web-components': { checked: true },
      }),
      el('Radio', { label: '有料', name: 'plan', value: 'pro' }),
      el('Radio', { label: '停止中', name: 'plan', value: 'old', disabled: true }),
    ],
  },
  {
    name: 'Range',
    view: [
      el('Range', { 'aria-label': '音量', defaultValue: '30' }),
      el('Range', { 'aria-label': '音量', disabled: true }),
      inField('Range'),
    ],
  },
  {
    name: 'RangeDual',
    view: [
      el('RangeDual', { defaultValue: [20, 70], 'web-components': { defaultValue: '20,70' } }),
      el('RangeDual', { disabled: true }),
    ],
  },
  {
    name: 'InputGroup',
    view: [
      el('InputGroup', {}, el('InputGroupAddon', {}, '@'), el('Input', { 'aria-label': 'ID' })),
      el(
        'InputGroup',
        {},
        el('Input', { 'aria-label': '金額' }),
        el('InputGroupAddon', {}, '円'),
        button('送信'),
      ),
    ],
  },
  {
    name: 'FloatingLabel',
    view: [
      el('FloatingLabel', { label: '名前' }, el('Input')),
      el('FloatingLabel', { label: '名前' }, el('Input', { defaultValue: 'リリー' })),
      el('FloatingLabel', { label: '本文' }, el('Textarea')),
      el('FloatingLabel', { label: '国' }, el('Select', {}, el('option', {}, '日本'))),
    ],
  },
  {
    name: 'Fieldset',
    view: [
      el('Fieldset', { legend: '住所', description: '届け先' }, el('Input', { 'aria-label': '県' }), el('Input', { 'aria-label': '市' })),
      el('Fieldset', { legend: '住所', disabled: true }, el('Input', { 'aria-label': '市' })),
    ],
  },
  {
    name: 'PasswordInput',
    view: [
      el('PasswordInput', { 'aria-label': '合言葉', toggleLabel: '表示' }),
      el('PasswordInput', { 'aria-label': '合言葉', disabled: true }),
      inField('PasswordInput'),
    ],
  },
  {
    name: 'PasswordInput/shown',
    view: [el('PasswordInput', { 'aria-label': '合言葉', toggleLabel: '表示' })],
    act: (page) => page.getByRole('button', { name: '表示' }).click(),
  },
  {
    name: 'NumberInput',
    view: [
      ...SIZES.map((size) =>
        el('NumberInput', {
          size,
          defaultValue: 3,
          'aria-label': '数',
        }),
      ),
      el('NumberInput', { defaultValue: 0, min: 0, disabled: true }),
      inField('NumberInput'),
    ],
  },
  {
    name: 'PinInput',
    view: [
      el('PinInput', { length: 4, defaultValue: '12', label: '確認番号' }),
      el('PinInput', { length: 4, defaultValue: '12', label: '確認番号', mask: true, size: 'lg' }),
      el('PinInput', { length: 4, label: '確認番号', disabled: true }),
    ],
  },
  {
    name: 'TagInput',
    view: [
      ...SIZES.map((size) => el('TagInput', { defaultValue: ['赤'], size, 'aria-label': '色' })),
      el('TagInput', { defaultValue: ['赤', '青'], placeholder: '追加', 'aria-label': '色' }),
      el('TagInput', { defaultValue: ['赤'], disabled: true, 'aria-label': '色' }),
    ],
  },
  {
    name: 'FileUpload',
    view: [
      el('FileUpload', { label: 'ファイルを選ぶ', hint: '10MBまで' }),
      el('FileUpload', { label: 'ファイルを選ぶ', disabled: true }),
    ],
  },
  {
    name: 'FileUpload/chosen',
    view: [el('FileUpload', { label: 'ファイルを選ぶ', multiple: true })],
    act: (page) =>
      page
        .locator('input[type=file]')
        .setInputFiles([{ name: 'a.txt', mimeType: 'text/plain', buffer: Buffer.from('abc') }]),
  },
  {
    name: 'Rating',
    view: [
      ...SIZES.map((size) => el('Rating', { size, defaultValue: 3, label: '評価', name: `r-${size}` })),
      el('Rating', { readOnly: true, defaultValue: 4, label: '評価' }),
      el('Rating', { disabled: true, defaultValue: 2, label: '評価', name: 'r-off' }),
    ],
  },
  {
    name: 'SegmentedControl',
    view: [
      ...SIZES.map((size) =>
        el('SegmentedControl', {
          options: OPTIONS,
          size,
          name: `s-${size}`,
          defaultValue: 'jp',
          'aria-label': '国',
        }),
      ),
      el('SegmentedControl', { options: OPTIONS, block: true, name: 's-block', 'aria-label': '国' }),
    ],
  },
  {
    name: 'Combobox',
    view: [
      ...SIZES.map((size) =>
        el('Combobox', { options: OPTIONS, size, placeholder: '選ぶ', 'aria-label': '国' }),
      ),
      el('Combobox', { options: OPTIONS, disabled: true, defaultValue: 'jp', 'aria-label': '国' }),
      inField('Combobox', { options: OPTIONS }),
    ],
  },
  {
    name: 'Combobox/open',
    view: [el('Combobox', { options: OPTIONS, defaultValue: 'jp', 'aria-label': '国' })],
    act: async (page) => {
      await page.getByRole('combobox').focus();
      await page.keyboard.press('ArrowDown');
      await page.getByRole('option', { name: '日本' }).waitFor();
    },
  },
  {
    name: 'Cascader',
    view: [
      el('Cascader', { options: PATHS, defaultValue: ['jp', 'tokyo'], 'aria-label': '場所', 'web-components': { defaultValue: 'jp,tokyo' } }),
    ],
  },
  {
    name: 'Transfer',
    view: [
      el('Transfer', {
        items: OPTIONS,
        defaultValue: ['us'],
        titles: ['候補', '選択済み'],
        'web-components': {
          defaultValue: 'us',
          titles: undefined, sourceTitle: '候補', targetTitle: '選択済み' },
      }),
    ],
  },
  {
    name: 'TreeSelect',
    view: [
      ...SIZES.map((size) => treeSelect({ size, placeholder: '選ぶ' })),
      treeSelect({ defaultValue: 'lily' }),
      treeSelect({ disabled: true }),
    ],
  },
  {
    name: 'TreeSelect/open',
    view: [treeSelect({ defaultValue: 'trees' })],
    act: (page) => page.getByRole('button', { name: '分類' }).click(),
  },
  {
    name: 'ColorPicker',
    view: [
      el('ColorPicker', { defaultValue: '#ff0000', 'aria-label': '色' }),
      el('ColorPicker', {
        swatches: ['#ff0000', '#00ff00'],
        custom: false,
        'aria-label': '色',
        'web-components': { swatches: '#ff0000,#00ff00' },
      }),
    ],
  },
  {
    name: 'BloomSlider',
    view: [
      ...['0', '40', '100'].map((value) =>
        el('BloomSlider', { 'aria-label': '音量', defaultValue: value, vue: { defaultValue: Number(value) } }),
      ),
      el('BloomSlider', { 'aria-label': '音量', disabled: true }),
    ],
  },

  // --- Date and time ---------------------------------------------------------
  {
    name: 'Calendar',
    view: [
      el('Calendar', { defaultValue: date('2026-06-10'), min: '2026-06-03', locale: 'ja', 'aria-label': '日付' }),
    ],
  },
  {
    name: 'DatePicker',
    view: [
      el('DatePicker', { defaultValue: date('2026-06-10'), locale: 'ja' }),
      ...SIZES.map((size) => el('DatePicker', { size, placeholder: 'YYYY-MM-DD' })),
      el('DatePicker', { disabled: true }),
      el('DatePicker', { invalid: true }),
      inField('DatePicker'),
    ],
  },
  {
    name: 'DatePicker/open',
    view: [el('DatePicker', { defaultValue: date('2026-06-10'), locale: 'ja', toggleLabel: '開く' })],
    act: (page) => page.getByRole('button', { name: '開く' }).click(),
  },
  {
    name: 'DateRangePicker',
    view: [
      el('DateRangePicker', {
        locale: 'ja',
        react: { defaultValue: [date('2026-06-10'), date('2026-06-12')] },
        vue: { modelValue: [date('2026-06-10'), date('2026-06-12')] },
        'web-components': { start: '2026-06-10', end: '2026-06-12' },
      }),
      el('DateRangePicker', { disabled: true }),
    ],
  },
  {
    name: 'DateTimePicker',
    view: [
      ...SIZES.map((size) =>
        el('DateTimePicker', { size, defaultValue: dateTime('2026-06-10T09:30'), locale: 'ja' }),
      ),
      el('DateTimePicker', { disabled: true }),
      el('DateTimePicker', { invalid: true }),
    ],
  },
  {
    name: 'DateTimePicker/open',
    view: [
      el('DateTimePicker', {
        defaultValue: dateTime('2026-06-10T09:30'),
        locale: 'ja',
        toggleLabel: '開く',
      }),
    ],
    act: (page) => page.getByRole('button', { name: '開く' }).click(),
  },
  {
    name: 'MonthPicker',
    view: [
      ...SIZES.map((size) =>
        el('MonthPicker', { size, defaultValue: Temporal.PlainYearMonth.from('2026-06'), locale: 'ja' }),
      ),
      el('MonthPicker', { disabled: true }),
    ],
  },
  {
    name: 'MonthPicker/open',
    view: [
      el('MonthPicker', {
        defaultValue: Temporal.PlainYearMonth.from('2026-06'),
        locale: 'ja',
        toggleLabel: '開く',
      }),
    ],
    act: (page) => page.getByRole('button', { name: /開く/ }).click(),
  },
  {
    name: 'TimePicker',
    view: [
      ...SIZES.map((size) => el('TimePicker', { size })),
      el('TimePicker', { defaultValue: Temporal.PlainTime.from('09:30'), 'web-components': { defaultValue: '09:30' } }),
      el('TimePicker', { defaultValue: Temporal.PlainTime.from('21:30'), hour12: true, 'web-components': { defaultValue: '21:30' } }),
      el('TimePicker', { disabled: true }),
      inField('TimePicker'),
    ],
  },
  {
    name: 'TimeZoneSelect',
    view: [
      el('TimeZoneSelect', { defaultValue: 'Asia/Tokyo', 'aria-label': '時間帯' }),
      ...SIZES.map((size) => el('TimeZoneSelect', { defaultValue: 'Asia/Tokyo', size, 'aria-label': '時間帯' })),
      el('TimeZoneSelect', { disabled: true, 'aria-label': '時間帯' }),
    ],
  },
  {
    name: 'DurationInput',
    view: [
      ...SIZES.map((size) =>
        el('DurationInput', { size, withSeconds: true, defaultValue: Temporal.Duration.from('PT1H30M') }),
      ),
      el('DurationInput', { disabled: true }),
      el('DurationInput', { invalid: true }),
    ],
  },

  // --- Navigation ------------------------------------------------------------
  {
    name: 'Breadcrumb',
    view: [
      el('Breadcrumb', { items: [{ label: 'ホーム', href: '#home' }, { label: '本', href: '#book' }, { label: '詳細' }] }),
    ],
  },
  {
    name: 'Pagination',
    view: [
      el('Pagination', { count: 20, page: 10, onChange: noop }),
      el('Pagination', { count: 3, page: 1, showArrows: false, onChange: noop }),
    ],
  },
  {
    name: 'Navbar',
    view: [
      el('Navbar', { brand: 'Lily', brandHref: '#top', toggleLabel: '開閉' }, el('a', { href: '#docs' }, '文書'), el('a', { href: '#about' }, '概要')),
    ],
  },
  {
    name: 'Navbar/open',
    view: [
      el(
        'Navbar',
        { brand: 'Lily', toggleLabel: '開閉', open: true },
        el('a', { href: '#docs' }, '文書'),
        el('a', { href: '#about' }, '概要'),
      ),
    ],
  },
  { name: 'SideNav', view: [el('SideNav', { items: NAV, label: 'メイン' })] },
  {
    name: 'Tabs',
    view: ['tabs', 'pills'].map((variant) =>
      el('Tabs', {
        variant,
        label: '設定',
        items: [
          { id: `${variant}-a`, label: '一般', content: '一般の設定' },
          { id: `${variant}-b`, label: '通知', content: '通知の設定' },
          { id: `${variant}-c`, label: '停止中', content: '', disabled: true },
        ],
      }),
    ),
  },
  {
    name: 'Stepper',
    view: ['horizontal', 'vertical'].map((orientation) =>
      el('Stepper', {
        orientation,
        active: 1,
        steps: [{ label: '入力', description: '氏名' }, { label: '確認' }, { label: '失敗', status: 'error' }, { label: '完了' }],
      }),
    ),
  },
  {
    name: 'Menu',
    view: [
      el('Menu', {
        items: [{ label: '複製', value: 'copy', icon: '★', shortcut: '⌘D' }, { divider: true }, { label: '削除', disabled: true }],
        'aria-label': '操作',
      }),
    ],
  },
  {
    name: 'BackTop',
    view: [el('BackTop', { visibilityHeight: 0, label: '上へ' }), ...Array.from({ length: 60 }, () => p('行'))],
    act: async (page) => {
      await page.mouse.wheel(0, 300);
      await page.getByRole('button', { name: '上へ' }).waitFor();
      await page.waitForFunction(() => window.scrollY === 300);
    },
  },

  // --- Disclosure and feedback -----------------------------------------------
  {
    name: 'Accordion',
    view: [accordion({})],
  },
  {
    name: 'Accordion/open',
    view: [accordion({})],
    act: (page) => page.getByRole('button', { name: '送料' }).click(),
  },
  {
    name: 'Collapse',
    view: [el('Collapse', { open: true }, p('開いた内容')), el('Collapse', { open: false, 'web-components': { open: undefined } }, p('閉じた内容'))],
  },
  {
    name: 'Alert',
    view: [
      ...STATUSES.slice(0, 5).map((status) => el('Alert', { status, title: 'お知らせ', icon: 'i', vue: { icon: text('i') } }, '保存しました')),
      el(
        'Alert',
        {
          closeLabel: '閉じる',
          react: { onClose: noop },
          vue: { dismissible: true },
          'web-components': { dismissible: true },
        },
        '閉じられます',
      ),
    ],
  },
  ...['top-end', 'bottom-end', 'bottom-center'].map((placement) => ({
    name: placement === 'bottom-end' ? 'Toast' : `Toast/${placement}`,
    view: [
      el('Toasts', {
        placement,
        toasts: STATUSES.slice(0, 5).map((status) => ({ message: '保存しました', status })),
      }),
    ],
  })),
  {
    name: 'Progress',
    view: [
      el('Progress', { value: 40, label: '進み具合' }),
      el('Progress', { value: 70, label: '進み具合', striped: true, showLabel: true }),
    ],
  },
  { name: 'BloomProgress', view: SIZES.map((size, index) => el('BloomProgress', { size, value: index * 50, label: '進み具合' })) },
  {
    name: 'Meter',
    view: STATUSES.slice(0, 5).map((status) =>
      el('Meter', { value: 60, label: '使用量', status, showValue: true }),
    ),
  },
  {
    name: 'Spinner',
    view: ['border', 'grow'].flatMap((variant) => SIZES.map((size) => el('Spinner', { variant, size }))),
  },
  {
    name: 'Skeleton',
    view: [
      el('Skeleton', { lines: 3 }),
      el('Skeleton', { variant: 'circle', width: 40, height: 40 }),
      el('Skeleton', { variant: 'rect', height: 80, animated: false }),
    ],
  },
  {
    name: 'EmptyState',
    view: [
      el('EmptyState', { title: 'まだありません', description: '追加しましょう', icon: '□', vue: { icon: text('□') } }),
      el(
        'EmptyState',
        { title: 'まだありません', react: { actions: button('追加') }, vue: { actions: button('追加') }, 'web-components': { children: [button('追加')] } },
      ),
    ],
  },
  {
    name: 'Result',
    view: ['success', 'error', 'info', 'warning', '404', '403', '500'].map((status) =>
      el('Result', { status, title: '結果', description: '説明' }, button('戻る')),
    ),
  },
  {
    name: 'ErrorSummary',
    view: [
      el('ErrorSummary', { title: '確認してください', errors: [{ message: '名前を入力', targetId: 'name' }, { message: '通信エラー' }] }),
    ],
  },

  // --- Overlays --------------------------------------------------------------
  ...['Modal', 'AlertDialog', 'Offcanvas', 'Drawer'].map((name) => ({
    name,
    view: [el(name, { open: true, title: '確認', onClose: noop }, p('本文です'))],
  })),
  {
    name: 'Modal/footer',
    view: [
      el(
        'Modal',
        { open: true, title: '確認', onClose: noop, footer: button('保存') },
        p('本文です'),
      ),
    ],
  },
  {
    name: 'Modal/form',
    view: [
      el(
        'Modal',
        { open: true, title: '連絡先', onClose: noop, footer: button('保存') },
        el('Input', { 'aria-label': '名前' }),
        el('Input', { 'aria-label': '電話番号' }),
      ),
    ],
  },
  ...['sm', 'lg'].map((size) => ({
    name: `Modal/${size}`,
    view: [el('Modal', { open: true, title: '確認', size, onClose: noop }, p('本文です'))],
  })),
  {
    name: 'AlertDialog/danger',
    view: [
      el('AlertDialog', { open: true, title: '削除', status: 'danger', onClose: noop, actions: button('削除') }, '元に戻せません'),
    ],
  },
  ...['start', 'top', 'bottom'].map((placement) => ({
    name: `Offcanvas/${placement}`,
    view: [el('Offcanvas', { open: true, title: 'メニュー', placement, onClose: noop }, p('本文です'))],
  })),
  {
    name: 'Drawer/permanent',
    view: ['start', 'end'].map((placement) => el('Drawer', { variant: 'permanent', placement, title: 'メニュー' }, p('本文です'))),
  },
  {
    name: 'Dropdown',
    view: [dropdown()],
    act: (page) => page.getByRole('button', { name: '操作' }).click(),
  },
  {
    name: 'ContextMenu',
    view: [
      el(
        'ContextMenu',
        {
          react: { menu: el('ContextMenuItem', {}, '複製') },
          vue: { menu: el('ContextMenuItem', {}, '複製') },
          'web-components': {
            children: [
              el('span', { tabIndex: 0, slot: 'trigger' }, '右クリック'),
              el('ContextMenuItem', {}, '複製'),
            ],
          },
        },
        el('span', { tabIndex: 0 }, '右クリック'),
      ),
    ],
    act: (page) => page.getByText('右クリック').click({ button: 'right' }),
  },
  ...(['Tooltip', 'HoverCard', 'Popover'] as const).map((name) => ({
    name,
    view: [
      el('div', { className: 'lily-p-16' }, el(name, { content: '補足です' }, button('詳細'))),
    ],
    act: async (page: Page) => {
      const trigger = page.getByRole('button', { name: '詳細' });
      await (name === 'Popover' ? trigger.click() : trigger.hover());
      await page.getByText('補足です').waitFor();
    },
  })),
  ...['top', 'left', 'right'].map((placement) => ({
    name: `HoverCard/${placement}`,
    view: [
      el('div', { className: 'lily-p-16' }, el('HoverCard', { content: '補足です', placement, defaultOpen: true }, button('詳細'))),
    ],
  })),
  {
    name: 'CommandPalette',
    view: [
      el('CommandPalette', {
        open: true,
        onOpenChange: noop,
        onSelect: noop,
        placeholder: '検索',
        items: [
          { id: 'new', label: '新規', group: 'ファイル', shortcut: '⌘N' },
          { id: 'open', label: '開く', group: 'ファイル' },
          { id: 'help', label: 'ヘルプ', group: 'その他' },
        ],
      }),
    ],
  },

  // --- Signature motion ------------------------------------------------------
  {
    name: 'BloomToggle',
    view: [
      ...SIZES.map((size) => el('BloomToggle', { size, label: 'お気に入り' })),
      el('BloomToggle', { defaultPressed: true }, 'お気に入り'),
      el('BloomToggle', { disabled: true, label: 'お気に入り' }),
    ],
  },
  {
    name: 'CardFan',
    view: [
      el('CardFan', { label: 'プラン' }, ...['軽い', '標準', '重い'].map((text) => el('CardBody', {}, text))),
    ],
  },
  {
    name: 'CardTable',
    view: [
      el('CardTable', { label: '花' }, ...['百合', '桜', 'すみれ'].map((text) => el('div', {}, el('CardBody', {}, text)))),
    ],
  },
  ...[false, true].map((flipped) => ({
    name: flipped ? 'FlipCard/flipped' : 'FlipCard',
    view: [el('FlipCard', { back: p('裏の説明です'), defaultFlipped: flag(flipped) }, p('表'))],
  })),
  {
    name: 'FlipCard/on a table',
    view: [
      el(
        'CardTable',
        { label: '花' },
        ...['百合', '桜'].map((text) => el('FlipCard', { back: p(text) }, p('おもて'))),
      ),
    ],
  },
  {
    name: 'Marquee',
    view: [
      el('Marquee', { 'aria-label': '取扱店' }, ...['百合', '桜', 'すみれ'].map((text) => button(text))),
    ],
  },
  {
    name: 'BeforeAfter',
    view: [30, 100].map((value) =>
      el('BeforeAfter', {
        'aria-label': '庭を比べる',
        defaultValue: value,
        before: el('img', { src: PICTURE, alt: '5月' }),
        after: el('img', { src: PICTURE.replace('red', 'blue'), alt: '6月' }),
        beforeLabel: '5月',
        afterLabel: '6月',
      }),
    ),
  },
  { name: 'BloomReveal', view: [el('BloomReveal', {}, p('百合'))] },
  {
    name: 'ScrollStack',
    view: [el('ScrollStack', {}, ...['選ぶ', '届く'].map((text) => el('div', {}, el('CardBody', {}, text))))],
  },
  { name: 'PetalCover', view: [el('PetalCover', {}, el('h2', {}, '10%オフ'))] },
  {
    name: 'PetalCover/revealed',
    view: [el('PetalCover', {}, el('h2', {}, '10%オフ'))],
    act: async (page) => {
      await page.getByRole('button').click();
      await page.getByRole('heading').waitFor();
    },
  },
  { name: 'FlowerField', view: [el('FlowerField', { defaultBreeze: false }, el('h1', {}, 'ようこそ'))] },
  {
    name: 'RollingNumber',
    view: [
      el('RollingNumber', { value: 1440, locale: 'ja-JP' }),
      el('RollingNumber', { value: 1440, locale: 'ja-JP', format: { style: 'currency', currency: 'JPY' } }),
    ],
  },
  { name: 'ThemeToggle', view: SIZES.map((size) => el('ThemeToggle', { size, label: '暗い表示' })) },
  {
    name: 'PetalMenu',
    view: [
      el(
        'div',
        { className: 'lily-p-24' },
        el('PetalMenu', {
          label: '作成',
          items: [{ label: '写真', icon: '★' }, { label: 'メモ', icon: '■' }, { label: '予定', icon: '●', disabled: true }],
        }),
      ),
    ],
    act: (page) => page.getByRole('button', { name: '作成' }).click(),
  },
  {
    name: 'ExpandCard',
    view: [el('ExpandCard', { title: 'ササユリ', summary: '淡い桃色の百合' }, p('葉が笹に似ています'))],
  },
  {
    name: 'ExpandCard/open',
    view: [el('ExpandCard', { title: 'ササユリ', summary: '淡い桃色の百合' }, p('葉が笹に似ています'))],
    act: async (page) => {
      await page.getByRole('button', { name: 'ササユリ' }).click();
      await page.getByRole('dialog').waitFor();
    },
  },
];

function treeSelect(props: ViewNode['props']) {
  return el('TreeSelect', {
    nodes: TREE,
    ...props,
    'aria-label': '分類',
  });
}

function accordion(props: ViewNode['props']) {
  return el('Accordion', {
    items: [
      { id: 'a', header: '送料', content: '無料です' },
      { id: 'b', header: '返品', content: '30日以内' },
      { id: 'c', header: '停止中', content: '', disabled: true },
    ],
    ...props,
  });
}

function dropdown() {
  return el(
    'Dropdown',
    { trigger: '操作' },
    el('DropdownItem', {}, '複製'),
    el('DropdownDivider'),
    el('DropdownItem', { disabled: true }, '共有'),
    el('DropdownItem', {}, '削除'),
  );
}
