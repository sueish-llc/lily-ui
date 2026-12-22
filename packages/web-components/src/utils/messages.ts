/**
 * The text that components show or give to screen readers by themselves, in
 * English and Japanese. The same file is in all three packages, and a test
 * checks that the copies match.
 *
 * Words in braces are replaced when the text is used. See `fillMessage`.
 */
const en = {
  // Shared
  close: 'Close',
  loading: 'Loading',
  remove: 'Remove',
  removeItem: 'Remove {name}',
  copy: 'Copy',
  copied: 'Copied',
  increase: 'Increase',
  decrease: 'Decrease',
  minimum: 'Minimum',
  maximum: 'Maximum',
  noMatches: 'No matches',

  // Navigation
  skipToContent: 'Skip to main content',
  backToTop: 'Back to top',
  mainNavigation: 'Main',
  toggleNavigation: 'Toggle navigation',
  menu: 'Menu',
  openMenu: 'Open menu',
  closeMenu: 'Close menu',
  toggleActions: 'Toggle actions',
  breadcrumb: 'Breadcrumb',
  pagination: 'Pagination',
  page: 'Page {page}',
  previousPage: 'Previous page',
  nextPage: 'Next page',

  // Date and time
  calendar: 'Calendar',
  chooseDate: 'Choose date',
  chooseDateTime: 'Choose date and time',
  chooseMonth: 'Choose month',
  startDate: 'Start date',
  endDate: 'End date',
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
  previousYear: 'Previous year',
  nextYear: 'Next year',
  hour: 'Hour',
  minute: 'Minute',
  meridiem: 'AM/PM',
  am: 'AM',
  pm: 'PM',
  hours: 'Hours',
  minutes: 'Minutes',
  seconds: 'Seconds',
  increaseHours: 'Increase hours',
  decreaseHours: 'Decrease hours',
  increaseMinutes: 'Increase minutes',
  decreaseMinutes: 'Decrease minutes',
  increaseSeconds: 'Increase seconds',
  decreaseSeconds: 'Decrease seconds',
  daysUnit: 'd',
  hoursUnit: 'h',
  minutesUnit: 'm',
  secondsUnit: 's',

  // Forms
  showPassword: 'Show password',
  pinDigit: 'Digit {index}',
  rating: 'Rating',
  color: 'Color',
  customColor: 'Custom',
  cascader: 'Cascader',
  dropFiles: 'Drag files here, or click to choose',
  chooseFiles: 'Choose files',
  availableItems: 'Available',
  selectedItems: 'Selected',
  addSelected: 'Add selected',
  removeSelected: 'Remove selected',
  errorSummary: 'There is a problem',

  // Feedback and status
  notifications: 'Notifications',
  dismissNotification: 'Dismiss notification',
  statusSuccess: 'success',
  statusError: 'error',
  statusWarning: 'warning',
  statusInfo: 'info',
  statusNotFound: 'not found',
  statusForbidden: 'forbidden',
  statusServerError: 'server error',
  stepCompleted: 'completed',
  stepError: 'error',
  trendUp: 'increase',
  trendDown: 'decrease',

  // Other components
  darkTheme: 'Dark theme',
  resizePanels: 'Resize panels',
  commandPalette: 'Command palette',
  searchCommands: 'Search commands…',
  noResults: 'No results',
  carousel: 'Carousel',
  previousSlide: 'Previous slide',
  nextSlide: 'Next slide',
  goToSlide: 'Go to slide {index}',
  slidePosition: '{index} of {count}',
  cards: 'Cards',
  previousCard: 'Previous card',
  nextCard: 'Next card',
  shuffleCards: 'Shuffle',
  tidyCards: 'Line up',
  revealPetals: 'Blow the petals away',
  coverPetals: 'Cover with petals',
  stopBreeze: 'Stop the breeze',
  startBreeze: 'Start the breeze',
  openFlowers: 'Open the flowers',
  closeFlowers: 'Close the flowers',
  flipCard: 'Flip the card',
  stopMarquee: 'Stop',
  startMarquee: 'Start',
  before: 'Before',
  after: 'After',
  compareBeforeAfter: 'Compare before and after',
};

/** Every text a component brings along, by name. */
export type Messages = typeof en;

const ja: Messages = {
  close: '閉じる',
  loading: '読み込み中',
  remove: '削除',
  removeItem: '{name}を削除',
  copy: 'コピー',
  copied: 'コピーしました',
  increase: '増やす',
  decrease: '減らす',
  minimum: '最小値',
  maximum: '最大値',
  noMatches: '一致する項目がありません',

  skipToContent: '本文へ移動',
  backToTop: 'ページの先頭へ戻る',
  mainNavigation: 'メイン',
  toggleNavigation: 'ナビゲーションの開閉',
  menu: 'メニュー',
  openMenu: 'メニューを開く',
  closeMenu: 'メニューを閉じる',
  toggleActions: '操作ボタンの開閉',
  breadcrumb: 'パンくずリスト',
  pagination: 'ページ送り',
  page: '{page}ページ目',
  previousPage: '前のページ',
  nextPage: '次のページ',

  calendar: 'カレンダー',
  chooseDate: '日付を選択',
  chooseDateTime: '日時を選択',
  chooseMonth: '月を選択',
  startDate: '開始日',
  endDate: '終了日',
  previousMonth: '前の月',
  nextMonth: '次の月',
  previousYear: '前の年',
  nextYear: '次の年',
  hour: '時間',
  minute: '分',
  meridiem: '午前・午後',
  am: '午前',
  pm: '午後',
  hours: '時間',
  minutes: '分',
  seconds: '秒',
  increaseHours: '時間を増やす',
  decreaseHours: '時間を減らす',
  increaseMinutes: '分を増やす',
  decreaseMinutes: '分を減らす',
  increaseSeconds: '秒を増やす',
  decreaseSeconds: '秒を減らす',
  daysUnit: '日',
  hoursUnit: '時間',
  minutesUnit: '分',
  secondsUnit: '秒',

  showPassword: 'パスワードを表示',
  pinDigit: '{index}桁目',
  rating: '評価',
  color: '色',
  customColor: 'その他の色',
  cascader: '階層から選択',
  dropFiles: 'ここにファイルをドラッグするか、クリックして選択',
  chooseFiles: 'ファイルを選択',
  availableItems: '選択できる項目',
  selectedItems: '選択済みの項目',
  addSelected: 'チェックした項目を追加',
  removeSelected: 'チェックした項目を外す',
  errorSummary: '入力内容を確認してください',

  notifications: '通知',
  dismissNotification: '通知を閉じる',
  statusSuccess: '成功',
  statusError: 'エラー',
  statusWarning: '警告',
  statusInfo: '情報',
  statusNotFound: '見つかりません',
  statusForbidden: 'アクセスできません',
  statusServerError: 'サーバーエラー',
  stepCompleted: '完了',
  stepError: 'エラー',
  trendUp: '増加',
  trendDown: '減少',

  darkTheme: 'ダークテーマ',
  resizePanels: 'パネルの大きさを変更',
  commandPalette: 'コマンドパレット',
  searchCommands: 'コマンドを検索…',
  noResults: '見つかりませんでした',
  carousel: 'スライド',
  previousSlide: '前のスライド',
  nextSlide: '次のスライド',
  goToSlide: '{index}枚目のスライドへ移動',
  slidePosition: '{count}枚中{index}枚目',
  cards: 'カード',
  previousCard: '前のカード',
  nextCard: '次のカード',
  shuffleCards: 'カードを切る',
  tidyCards: 'カードを並べる',
  revealPetals: '花びらを払う',
  coverPetals: '花びらで隠す',
  stopBreeze: '風を止める',
  startBreeze: '風を吹かせる',
  openFlowers: '花を咲かせる',
  closeFlowers: '花を閉じる',
  flipCard: 'カードを裏返す',
  stopMarquee: '止める',
  startMarquee: '動かす',
  before: 'ビフォー',
  after: 'アフター',
  compareBeforeAfter: 'ビフォーとアフターを比べる',
};

const BUILT_IN: Record<string, Messages> = { en, ja };

/** The language of a locale: `ja` for `ja-JP`. */
const languageOf = (locale: string) => locale.toLowerCase().split('-')[0]!;

/** The built-in texts for a locale. Languages without a translation get English. */
export const messagesFor = (locale = 'en'): Messages => BUILT_IN[languageOf(locale)] ?? en;

/** Puts values into a text: `fillMessage('Page {page}', { page: 2 })` is `Page 2`. */
export const fillMessage = (text: string, values: Record<string, string | number>): string =>
  text.replace(/\{(\w+)\}/g, (match, name: string) => String(values[name] ?? match));

export interface LocaleSettings {
  /** The locale for dates and numbers. Without one, the browser decides. */
  locale?: string;
  messages: Messages;
}

export const DEFAULT_LOCALE_SETTINGS: LocaleSettings = { messages: en };

/** Settings of a provider, on top of those of the provider around it. */
export function extendLocale(
  outer: LocaleSettings,
  locale: string | undefined,
  messages: Partial<Messages> | undefined,
): LocaleSettings {
  const inner = localeFor(outer, locale);
  return { locale: inner.locale, messages: { ...inner.messages, ...messages } };
}

/** Settings for one component, whose own `locale` prop comes first. */
export function localeFor<T extends Intl.LocalesArgument>(
  settings: LocaleSettings,
  own: T | undefined,
): { locale: T | string | undefined; messages: Messages } {
  if (own === undefined) return { ...settings, locale: settings.locale };
  const tag = String(Array.isArray(own) ? own[0] : own);
  const sameLanguage = languageOf(tag) === languageOf(settings.locale ?? 'en');
  return { locale: own, messages: sameLanguage ? settings.messages : messagesFor(tag) };
}
