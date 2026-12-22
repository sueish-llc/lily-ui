'use client';

import { forwardRef, useId, useState, type ReactNode, type HTMLAttributes } from 'react';
import { cx } from '../../utils/cx';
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
 * `aria-controls` for the collapsible region.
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

  return (
    <nav ref={ref} aria-label={label ?? messages.mainNavigation} className={cx(CLASS, className)} {...rest}>
      {brand && (
        <a className={`${CLASS}__brand`} href={brandHref}>
          {brand}
        </a>
      )}
      <button
        type="button"
        className={`${CLASS}__toggle`}
        aria-expanded={open}
        aria-controls={id}
        aria-label={toggleLabel ?? messages.toggleNavigation}
        onClick={() => setOpen(!open)}
      >
        <span aria-hidden="true">&#9776;</span>
      </button>
      <div id={id} className={cx(`${CLASS}__collapse`, open && `${CLASS}__collapse--open`)}>
        {children}
      </div>
    </nav>
  );
});
