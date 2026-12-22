'use client';

import { forwardRef, useState } from 'react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { useControllableState } from '../../hooks';

const CLASS = 'lily-bloom-toggle';
const PETAL = 'M50 50C40 38 34 24 50 3C66 24 60 38 50 50Z';
const SIX = [0, 1, 2, 3, 4, 5];

export interface BloomToggleProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Whether the flower is open (controlled). */
  pressed?: boolean;
  /** Initial state when uncontrolled. @default false */
  defaultPressed?: boolean;
  /** Called with the new state. */
  onPressedChange?: (pressed: boolean) => void;
  /** Accessible name when there is no visible text. */
  label?: string;
  /** Control size. @default 'md' */
  size?: 'sm' | 'md' | 'lg';
  /** Visible text beside the flower. Keep it the same in both states. */
  children?: ReactNode;
}

/**
 * BloomToggle — a like or favorite button whose bud opens into a lily.
 *
 * It is a native button with `aria-pressed`, so give it a name that stays the
 * same in both states ("Favorite", not "Add" / "Remove"). Pass visible text or
 * `label`.
 *
 * @example
 * ```tsx
 * <BloomToggle label="Favorite" onPressedChange={save} />
 * <BloomToggle defaultPressed>Favorite</BloomToggle>
 * ```
 */
export const BloomToggle = forwardRef<HTMLButtonElement, BloomToggleProps>(function BloomToggle(
  {
    pressed: pressedProp,
    defaultPressed = false,
    onPressedChange,
    label,
    size = 'md',
    className,
    children,
    onClick,
    ...rest
  },
  ref,
) {
  const [pressed, setPressed] = useControllableState({
    value: pressedProp,
    defaultValue: defaultPressed,
    onChange: onPressedChange,
  });
  // Pollen flies only after a press, not when the page opens with it on.
  const [burst, setBurst] = useState(false);

  return (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      {...rest}
      className={cx(
        CLASS,
        size !== 'md' && `${CLASS}--${size}`,
        children != null && `${CLASS}--text`,
        className,
      )}
      aria-pressed={pressed}
      data-burst={(burst && pressed) || undefined}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        setBurst(!pressed);
        setPressed(!pressed);
      }}
    >
      <svg className={`${CLASS}__flower`} viewBox="0 0 100 100" aria-hidden="true">
        {SIX.map((i) => (
          <path key={`petal-${i}`} className={`${CLASS}__petal`} d={PETAL} />
        ))}
        {SIX.map((i) => (
          <line key={`stamen-${i}`} className={`${CLASS}__stamen`} x1="50" y1="46" x2="50" y2="34" />
        ))}
        {SIX.map((i) => (
          <circle key={`pollen-${i}`} className={`${CLASS}__pollen`} cx="50" cy="50" r="3" />
        ))}
      </svg>
      {children}
    </button>
  );
});
