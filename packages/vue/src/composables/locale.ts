import {
  computed,
  inject,
  provide,
  toValue,
  type ComputedRef,
  type InjectionKey,
  type MaybeRefOrGetter,
} from 'vue';
import {
  DEFAULT_LOCALE_SETTINGS,
  extendLocale,
  localeFor,
  type LocaleSettings,
  type Messages,
} from '../utils/messages';

const LOCALE_KEY: InjectionKey<ComputedRef<LocaleSettings>> = Symbol('lily-locale');
const DEFAULT = computed(() => DEFAULT_LOCALE_SETTINGS);

export interface ProvideLocaleOptions {
  /** Language of the texts and format of dates and numbers, such as `ja`. */
  locale?: string;
  /** Texts to use instead of the built-in ones. */
  messages?: Partial<Messages>;
}

/** Set the language for descendants. Used by `LocaleProvider`. */
export function provideLocale(options: MaybeRefOrGetter<ProvideLocaleOptions>): void {
  const outer = inject(LOCALE_KEY, DEFAULT);
  provide(
    LOCALE_KEY,
    computed(() => {
      const { locale, messages } = toValue(options);
      return extendLocale(outer.value, locale, messages);
    }),
  );
}

/**
 * The current locale and texts. For a component with a `locale` prop of its
 * own, pass that prop. Works without a `LocaleProvider`, in English.
 */
export function useLocale<T extends Intl.LocalesArgument = undefined>(own?: () => T) {
  const settings = inject(LOCALE_KEY, DEFAULT);
  const current = computed(() => localeFor(settings.value, own?.()));
  return {
    locale: computed(() => current.value.locale),
    messages: computed(() => current.value.messages),
  };
}
