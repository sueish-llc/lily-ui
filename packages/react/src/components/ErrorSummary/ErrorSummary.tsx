'use client';

import { forwardRef, useEffect, useId, useRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { focusField, isPlainClick } from '../../utils/focusTarget';
import { mergeRefs } from '../../utils/mergeRefs';
import { useLocale } from '../../providers/LocaleProvider';

export interface ErrorSummaryItem {
  /** What is wrong. Use the same text as the message next to the field. */
  message: ReactNode;
  /** `id` of the field to fix. Without it, the message is plain text. */
  targetId?: string;
}

export interface ErrorSummaryProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'children'> {
  /** Errors in the order the fields appear. Nothing renders when empty. */
  errors: ErrorSummaryItem[];
  /** Heading text. @default 'There is a problem' in the current language */
  title?: ReactNode;
  /** Heading level that fits the page outline. @default 2 */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  /** Move focus here when errors appear, so they are announced. @default true */
  focusOnShow?: boolean;
}

const CLASS = 'lily-error-summary';

/**
 * ErrorSummary — lists every error in a form, each linking to its field.
 *
 * Place it above the form and render it after a failed submit. It takes focus
 * when errors first appear. To bring focus back after another failed submit,
 * call `focus()` on the ref.
 *
 * @example
 * ```tsx
 * <ErrorSummary errors={[{ targetId: 'email', message: 'Enter your email' }]} />
 * <FormField label="Email" error="Enter your email"><Input id="email" /></FormField>
 * ```
 */
export const ErrorSummary = forwardRef<HTMLDivElement, ErrorSummaryProps>(function ErrorSummary(
  {
    errors,
    title,
    headingLevel = 2,
    focusOnShow = true,
    className,
    ...rest
  },
  ref,
) {
  const { messages } = useLocale();
  const titleId = `${useId()}-title`;
  const rootRef = useRef<HTMLDivElement>(null);
  const shown = errors.length > 0;

  useEffect(() => {
    if (shown && focusOnShow) rootRef.current?.focus();
  }, [shown, focusOnShow]);

  if (!shown) return null;

  const Heading = `h${headingLevel}` as const;
  return (
    <div
      ref={mergeRefs(ref, rootRef)}
      role="group"
      aria-labelledby={titleId}
      tabIndex={-1}
      className={cx(CLASS, className)}
      {...rest}
    >
      <Heading id={titleId} className={`${CLASS}__title`}>
        {title ?? messages.errorSummary}
      </Heading>
      <ul className={`${CLASS}__list`}>
        {errors.map(({ message, targetId }, index) => (
          <li key={index}>
            {targetId ? (
              <a
                className={`${CLASS}__link`}
                href={`#${targetId}`}
                onClick={(event) => {
                  if (isPlainClick(event.nativeEvent) && focusField(targetId)) {
                    event.preventDefault();
                  }
                }}
              >
                {message}
              </a>
            ) : (
              message
            )}
          </li>
        ))}
      </ul>
    </div>
  );
});
