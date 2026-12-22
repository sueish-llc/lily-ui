'use client';

import { forwardRef, useEffect, useRef, useState, type InputHTMLAttributes } from 'react';
import { cx } from '../../utils/cx';
import { mergeRefs } from '../../utils/mergeRefs';
import { useFieldControl } from '../FormField';
import { useLocale } from '../../providers/LocaleProvider';

export interface PasswordInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'type'> {
  /** Control size. @default 'md' */
  size?: 'sm' | 'md' | 'lg';
  /** Accessible label for the show/hide toggle. @default 'Show password' in the current language */
  toggleLabel?: string;
}

const CLASS = 'lily-password-input';

/**
 * PasswordInput — a password field whose text can be shown while typing.
 *
 * Works with password managers and pasting (WCAG 3.3.8). Set
 * `autoComplete="new-password"` on sign-up forms. The text is hidden again on
 * submit so browsers don't store it as ordinary form history. The ref points
 * to the `<input>`; `className` goes to the wrapper.
 *
 * @example
 * ```tsx
 * <FormField label="Password"><PasswordInput name="password" /></FormField>
 * ```
 */
export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  function PasswordInput(
    {
      size = 'md',
      toggleLabel,
      autoComplete = 'current-password',
      className,
      disabled,
      ...rest
    },
    ref,
  ) {
  const { messages } = useLocale();
    const [visible, setVisible] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);
    const fieldProps = useFieldControl(rest);

    useEffect(() => {
      const form = inputRef.current?.form;
      if (!visible || !form) return;
      const hide = () => setVisible(false);
      form.addEventListener('submit', hide);
      return () => form.removeEventListener('submit', hide);
    }, [visible]);

    return (
      <div className={cx(CLASS, size !== 'md' && `${CLASS}--${size}`, className)}>
        <input
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          {...fieldProps}
          ref={mergeRefs(ref, inputRef)}
          type={visible ? 'text' : 'password'}
          className={cx('lily-input', size !== 'md' && `lily-input--${size}`)}
          autoComplete={autoComplete}
          disabled={disabled}
        />
        <button
          type="button"
          className={`${CLASS}__toggle`}
          aria-label={toggleLabel ?? messages.showPassword}
          aria-pressed={visible}
          disabled={disabled}
          onClick={() => setVisible((v) => !v)}
        >
          <svg className={`${CLASS}__icon`} viewBox="0 0 24 24" aria-hidden="true">
            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
            <circle cx="12" cy="12" r="3" />
            {visible && <path d="M4 4l16 16" />}
          </svg>
        </button>
      </div>
    );
  },
);
