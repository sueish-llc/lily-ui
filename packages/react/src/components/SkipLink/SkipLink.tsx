'use client';

import { forwardRef, type AnchorHTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { focusElement, isPlainClick } from '../../utils/focusTarget';
import { useLocale } from '../../providers/LocaleProvider';

export interface SkipLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /** Fragment link to the element to jump to. @default '#main' */
  href?: string;
  /** Link text. @default 'Skip to main content' in the current language */
  children?: ReactNode;
}

/**
 * SkipLink — lets keyboard users jump past repeated navigation (WCAG 2.4.1).
 *
 * Render it as the first focusable element on the page. It stays off screen
 * until it receives focus, and moves both scroll position and focus to the
 * target, which doesn't need a `tabindex` of its own.
 *
 * @example
 * ```tsx
 * <SkipLink href="#main">Skip to main content</SkipLink>
 * <Navbar />
 * <main id="main">…</main>
 * ```
 */
export const SkipLink = forwardRef<HTMLAnchorElement, SkipLinkProps>(function SkipLink(
  { href = '#main', className, onClick, children, ...rest },
  ref,
) {
  const { messages } = useLocale();
  return (
    <a
      ref={ref}
      href={href}
      className={cx('lily-skip-link', className)}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented || !isPlainClick(event.nativeEvent)) return;
        const target = href.startsWith('#') ? document.getElementById(href.slice(1)) : null;
        if (!target) return;
        // Handled here so hash-based routers don't read the id as a route.
        event.preventDefault();
        focusElement(target);
        target.scrollIntoView?.();
      }}
      {...rest}
    >
      {children ?? messages.skipToContent}
    </a>
  );
});
