'use client';

import { forwardRef, type ReactNode, type HTMLAttributes } from 'react';
import { cx } from '../../utils/cx';
import { splitNaming } from '../../utils/splitNaming';
import { FieldContext, useFieldGroup } from '../FormField/FormField';
import { useControllableState } from '../../hooks';
import { DatePicker, type Weekday } from '../DatePicker';
import type { PlainDateInput } from '../../utils/datetime';
import { useLocale } from '../../providers/LocaleProvider';

/** A `[start, end]` date range (either side may be `null`). */
export type DateRange = [Temporal.PlainDate | null, Temporal.PlainDate | null];

export interface DateRangePickerProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'onChange' | 'defaultValue'
> {
  /** Controlled `[start, end]` range. */
  value?: DateRange;
  /** Initial range when uncontrolled. @default [null, null] */
  defaultValue?: DateRange;
  /** Called with the updated range. */
  onChange?: (range: DateRange) => void;
  /** Earliest selectable date. */
  min?: PlainDateInput;
  /** Latest selectable date. */
  max?: PlainDateInput;
  /** BCP-47 locale for month/weekday names. */
  locale?: Intl.LocalesArgument;
  /** Which weekday the grid starts on. @default 1 (Monday) */
  weekStartsOn?: Weekday;
  /** Disable both fields. @default false */
  disabled?: boolean;
  /** Control size. @default 'md' */
  size?: 'sm' | 'md' | 'lg';
  /** Accessible label for the start field. @default 'Start date' in the current language */
  startLabel?: string;
  /** Accessible label for the end field. @default 'End date' in the current language */
  endLabel?: string;
  /** Separator between the two fields. @default '–' */
  separator?: ReactNode;
}

/**
 * DateRangePicker — pick a start and end date with two coordinated
 * {@link DatePicker}s. The start field caps the end's minimum and vice-versa,
 * so the range can never invert.
 *
 * @example
 * ```tsx
 * <DateRangePicker onChange={([from, to]) => …} />
 * ```
 */
export const DateRangePicker = forwardRef<HTMLDivElement, DateRangePickerProps>(
  function DateRangePicker(
    {
      value: valueProp,
      defaultValue = [null, null],
      onChange,
      min,
      max,
      locale: ownLocale,
      weekStartsOn = 1,
      disabled = false,
      size = 'md',
      startLabel,
      endLabel,
      separator = '–',
      className,
      ...rest
    },
    ref,
  ) {
  const { locale, messages } = useLocale(ownLocale);
    const [range, setRange] = useControllableState<DateRange>({
      value: valueProp,
      defaultValue,
      onChange,
    });
    const [naming, others] = splitNaming(rest);
    const { groupProps, controlId, invalid, required } = useFieldGroup(true, naming);
    const [start, end] = range;

    return (
      <div
        ref={ref}
        className={cx('lily-date-range-picker', className)}
        {...groupProps}
        {...others}
      >
        {/* The field labels the group; the two pickers must not claim its ids. */}
        <FieldContext.Provider value={null}>
          <DatePicker
            id={controlId}
            invalid={invalid}
            required={required}
            value={start}
            max={end ?? max}
            min={min}
            locale={locale}
            weekStartsOn={weekStartsOn}
            disabled={disabled}
            size={size}
            inputProps={{ 'aria-label': startLabel ?? messages.startDate }}
            onChange={(d) => setRange([d, end])}
          />
          <span className="lily-date-range-picker__sep" aria-hidden="true">
            {separator}
          </span>
          <DatePicker
            invalid={invalid}
            required={required}
            value={end}
            min={start ?? min}
            max={max}
            locale={locale}
            weekStartsOn={weekStartsOn}
            disabled={disabled}
            size={size}
            inputProps={{ 'aria-label': endLabel ?? messages.endDate }}
            onChange={(d) => setRange([start, d])}
          />
        </FieldContext.Provider>
      </div>
    );
  },
);
