'use client';

import { forwardRef } from 'react';
import type { ButtonHTMLAttributes } from 'react';
import { flushSync } from 'react-dom';
import { cx } from '../../utils/cx';
import { bloomTransition } from '../../utils/bloomTransition';
import { useTheme } from '../../providers/ThemeProvider';
import { useLocale } from '../../providers/LocaleProvider';

const CLASS = 'lily-theme-toggle';
const RAYS = [0, 60, 120, 180, 240, 300];

export interface ThemeToggleProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Accessible name. The button is pressed while this is true. @default 'Dark theme' in the current language */
  label?: string;
  /** Control size. @default 'md' */
  size?: 'sm' | 'md' | 'lg';
}

/**
 * ThemeToggle — a button that switches between the light and the dark theme.
 * The new theme opens from the button in the shape of a flower.
 *
 * Needs a `ThemeProvider`. Browsers without View Transitions, reduced motion and
 * the lighter motion tiers switch at once.
 *
 * @example
 * ```tsx
 * <ThemeProvider>
 *   <ThemeToggle label="Dark theme" />
 * </ThemeProvider>
 * ```
 */
export const ThemeToggle = forwardRef<HTMLButtonElement, ThemeToggleProps>(function ThemeToggle(
  { label, size = 'md', className, onClick, ...rest },
  ref,
) {
  const { messages } = useLocale();
  const { resolvedTheme, toggle } = useTheme();

  return (
    <button
      ref={ref}
      type="button"
      aria-label={label ?? messages.darkTheme}
      {...rest}
      className={cx(CLASS, size !== 'md' && `${CLASS}--${size}`, className)}
      aria-pressed={resolvedTheme === 'dark'}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        // The transition compares the page before and after, so React has to
        // finish the update inside it.
        bloomTransition(() => flushSync(toggle), event.currentTarget);
      }}
    >
      <svg className={`${CLASS}__icon`} viewBox="0 0 24 24" aria-hidden="true">
        <g className={`${CLASS}__sun`}>
          <circle cx="12" cy="12" r="3.4" />
          {RAYS.map((angle) => (
            <path
              key={angle}
              d="M12 7.6C9 5.6 9.4 2.4 12 0.2C14.6 2.4 15 5.6 12 7.6Z"
              transform={`rotate(${angle} 12 12)`}
            />
          ))}
        </g>
        <path className={`${CLASS}__moon`} d="M20.5 14.5A9 9 0 1 1 9.5 3.5A7.2 7.2 0 0 0 20.5 14.5Z" />
      </svg>
    </button>
  );
});
