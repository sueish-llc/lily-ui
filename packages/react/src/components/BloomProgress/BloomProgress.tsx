import { forwardRef, type CSSProperties, type HTMLAttributes } from 'react';
import { cx } from '../../utils/cx';

const CLASS = 'lily-bloom-progress';
const PETAL = 'M50 50C40 38 34 24 50 3C66 24 60 38 50 50Z';
const SIX = [0, 1, 2, 3, 4, 5];

export interface BloomProgressProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Current value. @default 0 */
  value?: number;
  /** @default 0 */
  min?: number;
  /** @default 100 */
  max?: number;
  /** Accessible name, such as "Upload". */
  label: string;
  /** Show the percentage under the flower. @default true */
  showValue?: boolean;
  /** @default 'md' */
  size?: 'sm' | 'md' | 'lg';
}

/**
 * BloomProgress — progress as a lily that opens petal by petal. Each of the six
 * petals stands for a sixth of the way, and the stamens appear at the end.
 *
 * It exposes `role="progressbar"`, so screen readers can read the percentage.
 *
 * @example
 * ```tsx
 * <BloomProgress label="Upload" value={60} />
 * ```
 */
export const BloomProgress = forwardRef<HTMLDivElement, BloomProgressProps>(function BloomProgress(
  { value = 0, min = 0, max = 100, label, showValue = true, size = 'md', className, style, ...rest },
  ref,
) {
  const now = Math.min(max, Math.max(min, value));
  const ratio = max > min ? (now - min) / (max - min) : 0;

  return (
    <div
      ref={ref}
      role="progressbar"
      aria-label={label}
      {...rest}
      aria-valuenow={now}
      aria-valuemin={min}
      aria-valuemax={max}
      className={cx(CLASS, size !== 'md' && `${CLASS}--${size}`, className)}
      data-complete={ratio === 1 || undefined}
      style={{ ...style, '--lily-bloom-progress-value': ratio.toFixed(4) } as CSSProperties}
    >
      <svg className={`${CLASS}__flower`} viewBox="0 0 100 100" aria-hidden="true">
        {SIX.map((i) => (
          <g key={i} className={`${CLASS}__slot`}>
            <path className={`${CLASS}__outline`} d={PETAL} />
            <path className={`${CLASS}__petal`} d={PETAL} />
            <path className={`${CLASS}__stamen`} d="M50 46V32" />
          </g>
        ))}
      </svg>
      {showValue && <span className={`${CLASS}__value`}>{`${Math.floor(ratio * 100)}%`}</span>}
    </div>
  );
});
