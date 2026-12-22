'use client';

import { forwardRef, useEffect, useRef, type HTMLAttributes, type ReactNode } from 'react';
import { attachBloomReveal } from '../../utils/bloomReveal';
import { cx } from '../../utils/cx';
import { mergeRefs } from '../../utils/mergeRefs';

export interface BloomRevealProps extends HTMLAttributes<HTMLDivElement> {
  /** What appears, such as a photo or a card. */
  children?: ReactNode;
}

/**
 * BloomReveal — content that appears through an opening flower when it scrolls
 * into view. Several that come into view together open one after the other.
 *
 * Assistive technology can read the content at any time, and it shows at once
 * when something in it gets focus. Use it for photos and cards further down, not
 * for the first heading of a page. With reduced motion nothing is hidden.
 *
 * @example
 * ```tsx
 * <BloomReveal><img src="garden.jpg" alt="Lilies in June" /></BloomReveal>
 * ```
 */
export const BloomReveal = forwardRef<HTMLDivElement, BloomRevealProps>(function BloomReveal(
  { className, children, ...rest },
  ref,
) {
  const rootRef = useRef<HTMLDivElement>(null);
  useEffect(() => attachBloomReveal(rootRef.current!), []);

  return (
    <div ref={mergeRefs(rootRef, ref)} className={cx('lily-bloom-reveal', className)} {...rest}>
      {children}
    </div>
  );
});
