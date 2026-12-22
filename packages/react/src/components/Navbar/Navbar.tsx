'use client';

import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { cx } from '../../utils/cx';
import { isPlainClick } from '../../utils/focusTarget';
import { useLocale } from '../../providers/LocaleProvider';

export interface NavbarProps extends HTMLAttributes<HTMLElement> {
  /** Brand/logo content (links to home). */
  brand?: ReactNode;
  /** href for the brand. @default '#' */
  brandHref?: string;
  /** Nav content shown in the collapsible area. */
  children: ReactNode;
  /** Accessible label for the nav landmark. @default 'Main' in the current language */
  label?: string;
  /** Label for the mobile toggle button. @default 'Toggle navigation' in the current language */
  toggleLabel?: string;
}

const CLASS = 'lily-navbar';

/**
 * Navbar — responsive top navigation. Collapses to a toggle on small screens.
 *
 * Renders a `<nav>` landmark; the toggle exposes `aria-expanded` +
 * `aria-controls` for the collapsible region. Following a link closes
 * it and moves focus to the toggle.
 *
 * @example
 * ```tsx
 * <Navbar brand="Lily">
 *   <a href="/docs">Docs</a>
 *   <a href="/about">About</a>
 * </Navbar>
 * ```
 */
export const Navbar = forwardRef<HTMLElement, NavbarProps>(function Navbar(
  {
    brand,
    brandHref = '#',
    children,
    label,
    toggleLabel,
    className,
    ...rest
  },
  ref,
) {
  const { messages } = useLocale();
  const id = useId();
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const collapseRef = useRef<HTMLDivElement>(null);

  // The page may stay the same after a link (an anchor, a client-side router).
  useEffect(() => {
    const collapse = collapseRef.current;
    if (!open || !collapse) return;
    const onClick = (event: MouseEvent) => {
      if (!isPlainClick(event) || !(event.target as Element).closest('a[href]')) return;
      // The link is about to be hidden, which would drop focus.
      toggleRef.current?.focus();
      setOpen(false);
    };
    collapse.addEventListener('click', onClick);
    return () => collapse.removeEventListener('click', onClick);
  }, [open]);

  return (
    <nav ref={ref} aria-label={label ?? messages.mainNavigation} className={cx(CLASS, className)} {...rest}>
      {brand && (
        <a className={`${CLASS}__brand`} href={brandHref}>
          {brand}
        </a>
      )}
      <button
        ref={toggleRef}
        type="button"
        className={`${CLASS}__toggle`}
        aria-expanded={open}
        aria-controls={id}
        aria-label={toggleLabel ?? messages.toggleNavigation}
        onClick={() => setOpen(!open)}
      >
        <span aria-hidden="true">&#9776;</span>
      </button>
      <div ref={collapseRef} id={id} className={cx(`${CLASS}__collapse`, open && `${CLASS}__collapse--open`)}>
        {children}
      </div>
    </nav>
  );
});
