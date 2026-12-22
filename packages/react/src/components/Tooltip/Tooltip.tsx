'use client';

import {
  cloneElement,
  useId,
  useState,
  type ReactElement,
  type ReactNode,
} from 'react';
import { cx } from '../../utils/cx';

export interface TooltipProps {
  /** The tooltip text. */
  content: ReactNode;
  /**
   * The trigger element. It receives `aria-describedby`; it must be a focusable
   * element for keyboard accessibility.
   */
  children: ReactElement<{ 'aria-describedby'?: string }>;
}

const CLASS = 'lily-tooltip';

/**
 * Tooltip — a small label shown on hover/focus, associated via
 * `aria-describedby` (WAI-ARIA tooltip pattern).
 *
 * @example
 * ```tsx
 * <Tooltip content="Delete"><button aria-label="Delete">🗑</button></Tooltip>
 * ```
 */
export function Tooltip({ content, children }: TooltipProps) {
  const id = useId();
  const [open, setOpen] = useState(false);

  return (
    <span
      style={{ position: 'relative', display: 'inline-flex' }}
      // On the wrapper, so the pointer can move onto the tooltip (WCAG 1.4.13).
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      {cloneElement(children, { 'aria-describedby': open ? id : undefined })}
      <span
        role="tooltip"
        id={id}
        className={cx(CLASS, 'lily-animate', 'lily-animate--fade-in', 'lily-animate--snappy')}
        hidden={!open}
      >
        {content}
      </span>
    </span>
  );
}
