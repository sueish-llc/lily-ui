'use client';

import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  useState,
  type AriaAttributes,
  type HTMLAttributes,
  type KeyboardEvent,
} from 'react';
import { cx } from '../../utils/cx';
import { splitNaming } from '../../utils/splitNaming';
import { useControllableState, useDismiss } from '../../hooks';
import { useFieldControl } from '../FormField';
import { useLocale } from '../../providers/LocaleProvider';

export interface ComboboxOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface ComboboxProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'onChange' | 'defaultValue'
> {
  /** Selectable options. */
  options: ComboboxOption[];
  /** Controlled selected value (`null` = none). */
  value?: string | null;
  /** Initial value when uncontrolled. @default null */
  defaultValue?: string | null;
  /** Called with the newly selected value (`null` when cleared). */
  onChange?: (value: string | null) => void;
  /** Field placeholder. */
  placeholder?: string;
  /** Disable the control. @default false */
  disabled?: boolean;
  /** Text shown when no options match. @default 'No matches' in the current language */
  emptyText?: string;
  /** Control size. @default 'md' */
  size?: 'sm' | 'md' | 'lg';
  /** Custom filter predicate. @default case-insensitive label `includes`. */
  filter?: (option: ComboboxOption, query: string) => boolean;
  id?: string;
  /** Submits the selected `value` (not its label) with the form. */
  name?: string;
}

const defaultFilter = (o: ComboboxOption, q: string) =>
  o.label.toLowerCase().includes(q.toLowerCase());

/**
 * Combobox — a text field with a filtered listbox popup (WAI-ARIA combobox).
 * Type to filter; Down/Up move the active option, Enter selects, Escape closes.
 * On blur, text that names an option selects it, empty text clears the value, and
 * anything else goes back to the selected option.
 *
 * @example
 * ```tsx
 * <Combobox aria-label="国" options={countries} onChange={setCountry} />
 * ```
 */
export const Combobox = forwardRef<HTMLInputElement, ComboboxProps>(function Combobox(
  {
    options,
    value: valueProp,
    defaultValue = null,
    onChange,
    placeholder,
    disabled = false,
    emptyText,
    size = 'md',
    filter = defaultFilter,
    id,
    name,
    className,
    ...rest
  },
  ref,
) {
  const { messages } = useLocale();
  const reactId = useId();
  const [naming, others] = splitNaming(rest);
  const fieldProps = useFieldControl<{
    id?: string;
    'aria-label'?: string;
    'aria-describedby'?: string;
    'aria-invalid'?: AriaAttributes['aria-invalid'];
    required?: boolean;
  }>({
    id,
    'aria-label': naming['aria-label'],
    'aria-describedby': naming['aria-describedby'],
  });
  const inputId = fieldProps.id ?? `${reactId}-input`;
  const listboxId = `${reactId}-listbox`;
  const [value, setValue] = useControllableState<string | null>({
    value: valueProp,
    defaultValue,
    onChange,
  });
  const selected = options.find((o) => o.value === value) ?? null;
  const selectedLabel = selected?.label ?? '';
  const [query, setQuery] = useState(selectedLabel);
  // Whether the text was edited since the last selection. Until then the list
  // shows every option instead of only the selected one.
  const [edited, setEdited] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);

  useDismiss(rootRef, open, () => setOpen(false));

  // Follow selections made from outside, and labels that load later.
  useEffect(() => {
    setQuery(selectedLabel);
    setEdited(false);
  }, [value, selectedLabel]);

  const matches = edited ? options.filter((o) => filter(o, query)) : options;

  const openList = () => {
    if (open) return;
    setActive(
      edited
        ? 0
        : Math.max(
            0,
            options.findIndex((o) => o.value === value),
          ),
    );
    setOpen(true);
  };

  const choose = (opt: ComboboxOption) => {
    if (opt.disabled) return;
    setValue(opt.value);
    setQuery(opt.label);
    setEdited(false);
    setOpen(false);
  };

  const commitText = () => {
    setOpen(false);
    if (!edited) return;
    const text = query.trim().toLowerCase();
    const match = options.find((o) => !o.disabled && o.label.toLowerCase() === text);
    if (match) {
      choose(match);
      return;
    }
    if (text === '' && value !== null) setValue(null);
    setQuery(text === '' ? '' : selectedLabel);
    setEdited(false);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!open) openList();
      else setActive((a) => Math.min(matches.length - 1, a + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (e.key === 'Enter' && open && (matches[active] || edited)) {
      // Unmatched text is not a value, so it must not submit the form.
      e.preventDefault();
      if (matches[active]) choose(matches[active]!);
    }
  };

  return (
    <div {...others} ref={rootRef} className={cx('lily-combobox', className)}>
      <input
        ref={ref}
        id={inputId}
        className={cx('lily-input', size !== 'md' && `lily-input--${size}`)}
        role="combobox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-autocomplete="list"
        aria-activedescendant={open && matches[active] ? `${listboxId}-${active}` : undefined}
        aria-label={fieldProps['aria-label']}
        aria-labelledby={naming['aria-labelledby']}
        aria-describedby={fieldProps['aria-describedby']}
        aria-invalid={fieldProps['aria-invalid']}
        required={fieldProps.required}
        autoComplete="off"
        placeholder={placeholder}
        disabled={disabled}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setEdited(true);
          setOpen(true);
          setActive(0);
        }}
        onFocus={openList}
        onBlur={commitText}
        onKeyDown={onKeyDown}
      />
      {name && <input type="hidden" name={name} value={value ?? ''} disabled={disabled} />}
      <ul className="lily-combobox__listbox" id={listboxId} role="listbox" hidden={!open}>
        {matches.length === 0 ? (
          <li className="lily-combobox__empty" role="presentation">
            {emptyText ?? messages.noMatches}
          </li>
        ) : (
          matches.map((opt, i) => (
            <li
              key={opt.value}
              id={`${listboxId}-${i}`}
              className={cx(
                'lily-combobox__option',
                i === active && 'lily-combobox__option--active',
              )}
              role="option"
              aria-selected={opt.value === value}
              aria-disabled={opt.disabled || undefined}
              onPointerDown={(e) => {
                e.preventDefault();
                choose(opt);
              }}
              onPointerEnter={() => setActive(i)}
            >
              {opt.label}
            </li>
          ))
        )}
      </ul>
    </div>
  );
});
