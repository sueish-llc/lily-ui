'use client';

import { Children, forwardRef, useEffect, useRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { mergeRefs } from '../../utils/mergeRefs';
import { attachScrollStack } from '../../utils/scrollStack';

const CLASS = 'lily-scroll-stack';

export interface ScrollStackProps extends HTMLAttributes<HTMLUListElement> {
  /** Each child is one card. */
  children?: ReactNode;
}

/**
 * ScrollStack — cards that pile up at the top of the window while the page
 * scrolls. For features, steps or a price list on a landing page.
 *
 * It is an ordinary list to assistive technology, and a card that gets keyboard
 * focus comes out of the pile. The cards are laid out below each other when one
 * is too tall for the window or motion is reduced. An ancestor with
 * `overflow: hidden` stops the effect. Below a fixed header, raise
 * `--lily-scroll-stack-top`.
 *
 * @example
 * ```tsx
 * <ScrollStack>
 *   <Card.Body>Choose</Card.Body>
 *   <Card.Body>Order</Card.Body>
 * </ScrollStack>
 * ```
 */
export const ScrollStack = forwardRef<HTMLUListElement, ScrollStackProps>(function ScrollStack(
  { className, children, ...rest },
  ref,
) {
  const listRef = useRef<HTMLUListElement>(null);
  useEffect(() => attachScrollStack(listRef.current!), []);

  return (
    <ul ref={mergeRefs(listRef, ref)} className={cx(CLASS, className)} {...rest}>
      {Children.toArray(children).map((card, index) => (
        <li key={index} className={`${CLASS}__card`}>
          {card}
        </li>
      ))}
    </ul>
  );
});
