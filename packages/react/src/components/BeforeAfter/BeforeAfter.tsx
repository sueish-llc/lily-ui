'use client';

import { forwardRef, useEffect, useRef, type HTMLAttributes, type ReactNode } from 'react';
import { attachBeforeAfter, type BeforeAfterController } from '../../utils/beforeAfter';
import { cx } from '../../utils/cx';
import { useLocale } from '../../providers/LocaleProvider';
import { mergeRefs } from '../../utils/mergeRefs';
import { splitNaming } from '../../utils/splitNaming';
import { useControllableState } from '../../hooks';

const CLASS = 'lily-before-after';

export interface BeforeAfterProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  /** What was there before, usually an image with its own `alt`. */
  before: ReactNode;
  /** What is there now, in the same size. */
  after: ReactNode;
  /** Text on the picture from before. @default 'Before' in the current language */
  beforeLabel?: string;
  /** Text on the picture from after. @default 'After' in the current language */
  afterLabel?: string;
  /** How much of the first picture is shown, in percent (controlled). */
  value?: number;
  /** Initial value when uncontrolled. @default 50 */
  defaultValue?: number;
  /** Called while the edge is moved. */
  onChange?: (value: number) => void;
}

/**
 * BeforeAfter — two pictures in the same place, with an edge to drag between
 * them. For renovations, makeup, retouching or old and new screens.
 *
 * It holds a native `<input type="range">`, so arrow keys, Page Up, Home and End
 * move the edge. `aria-label` names it. The difference itself should also be told
 * in text or in the `alt` of the images.
 *
 * @example
 * ```tsx
 * <BeforeAfter
 *   aria-label="Compare the kitchen"
 *   before={<img src="old.jpg" alt="Dark kitchen with a wall" />}
 *   after={<img src="new.jpg" alt="Bright kitchen, open to the living room" />}
 * />
 * ```
 */
export const BeforeAfter = forwardRef<HTMLDivElement, BeforeAfterProps>(function BeforeAfter(
  {
    before,
    after,
    beforeLabel: beforeLabelProp,
    afterLabel: afterLabelProp,
    value: valueProp,
    defaultValue = 50,
    onChange,
    className,
    ...props
  },
  ref,
) {
  const { messages } = useLocale();
  const beforeLabel = beforeLabelProp ?? messages.before;
  const afterLabel = afterLabelProp ?? messages.after;
  const [naming, rest] = splitNaming(props);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const controller = useRef<BeforeAfterController | null>(null);
  const [value, setValue] = useControllableState({
    value: valueProp,
    defaultValue,
    onChange,
  });

  useEffect(() => {
    controller.current = attachBeforeAfter(rootRef.current!, inputRef.current!);
    return () => controller.current?.destroy();
  }, []);
  useEffect(() => controller.current?.sync(), [value]);

  return (
    <div ref={mergeRefs(rootRef, ref)} className={cx(CLASS, className)} {...rest}>
      <div className={`${CLASS}__before`}>
        {before}
        <span className={`${CLASS}__label`}>{beforeLabel}</span>
      </div>
      <div className={`${CLASS}__after`}>
        {after}
        <span className={`${CLASS}__label`}>{afterLabel}</span>
      </div>
      <span className={`${CLASS}__line`} aria-hidden="true" />
      <input
        ref={inputRef}
        type="range"
        className={`${CLASS}__input`}
        min={0}
        max={100}
        value={value}
        {...naming}
        aria-label={
          naming['aria-label'] ??
          (naming['aria-labelledby'] ? undefined : messages.compareBeforeAfter)
        }
        aria-valuetext={`${beforeLabel} ${value}%`}
        onChange={(event) => setValue(Number(event.target.value))}
      />
      <span className={`${CLASS}__handle`} aria-hidden="true">
        <svg className={`${CLASS}__icon`} viewBox="0 0 24 24">
          <path d="M9 7l-5 5 5 5M15 7l5 5-5 5" />
        </svg>
      </span>
    </div>
  );
});
