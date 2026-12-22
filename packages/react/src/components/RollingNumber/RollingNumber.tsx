'use client';

import { forwardRef } from 'react';
import type { HTMLAttributes } from 'react';
import { cx } from '../../utils/cx';
import { rollingNumber } from '../../utils/rollingNumber';
import { useLocale } from '../../providers/LocaleProvider';

const CLASS = 'lily-rolling-number';
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

export interface RollingNumberProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** The number to show. */
  value: number;
  /**
   * Locale for `Intl.NumberFormat`. Set it when rendering on a server, so the
   * server and the browser agree.
   */
  locale?: string;
  /** `Intl.NumberFormat` options, e.g. `{ style: 'currency', currency: 'JPY' }`. */
  format?: Intl.NumberFormatOptions;
}

/**
 * RollingNumber — a number whose digits roll to the new value when it changes.
 *
 * Screen readers get the formatted number as one piece of text. Changes are not
 * announced by default: put it in a live region (`aria-live="polite"`) when the
 * change is a result of what the user did.
 *
 * @example
 * ```tsx
 * <RollingNumber value={total} locale="ja-JP" format={{ style: 'currency', currency: 'JPY' }} />
 * ```
 */
export const RollingNumber = forwardRef<HTMLSpanElement, RollingNumberProps>(function RollingNumber(
  { value, locale: ownLocale, format, className, ...rest },
  ref,
) {
  const { locale } = useLocale(ownLocale);
  const { text, parts } = rollingNumber(value, locale, format);

  return (
    <span ref={ref} className={cx(CLASS, className)} {...rest}>
      <span className="lily-visually-hidden">{text}</span>
      <span className={`${CLASS}__view`} aria-hidden="true">
        {parts.map((part) =>
          part.type === 'digit' ? (
            <span key={part.key} className={`${CLASS}__digit`} data-digit={part.value}>
              <span className={`${CLASS}__reel`}>
                {DIGITS.map((digit) => (
                  <span key={digit}>{digit}</span>
                ))}
              </span>
            </span>
          ) : (
            <span key={part.key} className={`${CLASS}__symbol`}>
              {part.value}
            </span>
          ),
        )}
      </span>
    </span>
  );
});
