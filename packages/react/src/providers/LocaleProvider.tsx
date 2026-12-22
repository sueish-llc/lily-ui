'use client';

import { createContext, useContext, useMemo, type ReactNode } from 'react';
import {
  DEFAULT_LOCALE_SETTINGS,
  extendLocale,
  localeFor,
  type LocaleSettings,
  type Messages,
} from '../utils/messages';

const LocaleContext = createContext<LocaleSettings>(DEFAULT_LOCALE_SETTINGS);

export interface LocaleProviderProps {
  children?: ReactNode;
  /**
   * Language of the texts that components bring along, and the format of dates
   * and numbers, such as `ja` or `en-US`. Texts are there in English and
   * Japanese, other languages get English. @default the provider around it
   */
  locale?: string;
  /** Texts to use instead of the built-in ones. */
  messages?: Partial<Messages>;
}

/**
 * LocaleProvider — sets the language of the texts that components bring along,
 * such as "Close" or "Previous month", including those only screen readers get.
 * A text passed to a component, like `closeLabel`, still comes first.
 *
 * It does not change the page itself, so set `<html lang>` to the same language.
 *
 * @example
 * ```tsx
 * <LocaleProvider locale="ja" messages={{ close: 'とじる' }}>
 *   <App />
 * </LocaleProvider>
 * ```
 */
export function LocaleProvider({ children, locale, messages }: LocaleProviderProps) {
  const outer = useContext(LocaleContext);
  const settings = useMemo(
    () => extendLocale(outer, locale, messages),
    [outer, locale, messages],
  );
  return <LocaleContext.Provider value={settings}>{children}</LocaleContext.Provider>;
}

/**
 * The current locale and texts. For a component with a `locale` prop of its
 * own, pass that prop. Works without a {@link LocaleProvider}, in English.
 */
export function useLocale<T extends Intl.LocalesArgument = undefined>(own?: T) {
  return localeFor(useContext(LocaleContext), own);
}
