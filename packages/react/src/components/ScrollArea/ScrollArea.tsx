import { forwardRef, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../utils/cx';

export interface ScrollAreaProps extends HTMLAttributes<HTMLDivElement> {
  /** Scroll axis. @default 'y' */
  axis?: 'both' | 'x' | 'y';
  /** Max block size before scrolling (px or any CSS length). */
  maxHeight?: number | string;
  children?: ReactNode;
}

/**
 * ScrollArea — a scroll container with a slim, themed scrollbar that is
 * consistent across browsers.
 *
 * It takes focus so it can be scrolled with the keyboard. Name it with
 * `aria-label` or `aria-labelledby` to expose it as a region.
 *
 * @example
 * ```tsx
 * <ScrollArea maxHeight={240} aria-label="利用規約">…long content…</ScrollArea>
 * ```
 */
export const ScrollArea = forwardRef<HTMLDivElement, ScrollAreaProps>(function ScrollArea(
  { axis = 'y', maxHeight, className, style, children, ...rest },
  ref,
) {
  const mh = typeof maxHeight === 'number' ? `${maxHeight}px` : maxHeight;
  const named = rest['aria-label'] || rest['aria-labelledby'];
  return (
    // Scrollable content must be reachable without a pointer (WCAG 2.1.1).
    <div
      ref={ref}
      role={named ? 'region' : undefined}
      tabIndex={0}
      className={cx('lily-scroll-area', axis !== 'both' && `lily-scroll-area--${axis}`, className)}
      style={{ maxHeight: mh, ...style } as CSSProperties}
      {...rest}
    >
      {children}
    </div>
  );
});
