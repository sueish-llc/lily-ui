'use client';

import { forwardRef, useEffect, useRef, type InputHTMLAttributes } from 'react';
import { cx } from '../../utils/cx';
import { mergeRefs } from '../../utils/mergeRefs';
import { attachBloomSlider, type BloomSliderHandle } from '../../utils/bloomSlider';
import { useFieldControl } from '../FormField';

export type BloomSliderProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>;

const CLASS = 'lily-bloom-slider';
const PETAL = 'M0 0C-14 -14 -16 -36 0 -56C16 -36 14 -14 0 0Z';

/**
 * BloomSlider — a slider with a lily growing from its thumb. The stem bends as
 * the thumb moves, and the flower opens as the value rises.
 *
 * It is a native `<input type="range">`, so arrow keys, Home, End and forms
 * work as usual. Name it with a {@link FormField} or `aria-label`, and show the
 * value in text when the exact number matters.
 *
 * @example
 * ```tsx
 * <FormField label="Volume"><BloomSlider min={0} max={100} defaultValue={40} /></FormField>
 * ```
 */
export const BloomSlider = forwardRef<HTMLInputElement, BloomSliderProps>(function BloomSlider(
  { className, ...rest },
  ref,
) {
  const fieldProps = useFieldControl(rest);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const slider = useRef<BloomSliderHandle | null>(null);

  useEffect(() => {
    slider.current = attachBloomSlider(rootRef.current!, inputRef.current!);
    return () => slider.current?.destroy();
  }, []);
  // `value`, `min` or `max` may have changed.
  useEffect(() => slider.current?.sync());

  return (
    <div ref={rootRef} className={cx(CLASS, className)}>
      <svg className={`${CLASS}__flower`} viewBox="30 0 60 130" aria-hidden="true">
        <path className={`${CLASS}__stem`} d="M60 130C58 110 60 92 60 68" />
        <path className={`${CLASS}__leaf`} d="M59 116C66 98 80 92 92 92C88 106 76 116 59 116Z" />
        <g transform="translate(60 70)">
          <g className={`${CLASS}__head`}>
            {[0, 1, 2].map((i) => (
              <path key={`stamen-${i}`} className={`${CLASS}__stamen`} d="M0 -10V-58m-3 0h6" />
            ))}
            {[0, 1, 2, 3, 4].map((i) => (
              <path key={`petal-${i}`} className={`${CLASS}__petal`} d={PETAL} />
            ))}
          </g>
        </g>
      </svg>
      <input
        ref={mergeRefs(inputRef, ref)}
        {...fieldProps}
        type="range"
        className={`${CLASS}__input`}
      />
    </div>
  );
});
