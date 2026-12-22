'use client';

import { forwardRef, useEffect, useId, useRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { mergeRefs } from '../../utils/mergeRefs';
import { focusNavToggle, watchNavMenu } from '../../utils/navMenu';
import { useControllableState, useDismiss } from '../../hooks';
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
  /** Controlled open state of the menu on small screens. */
  open?: boolean;
  /** Initial open state (uncontrolled). @default false */
  defaultOpen?: boolean;
  /** Called when the user opens or closes the menu. */
  onOpenChange?: (open: boolean) => void;
}

const CLASS = 'lily-navbar';

/**
 * Navbar — responsive top navigation. Collapses to a toggle on small screens.
 *
 * Renders a `<nav>` landmark; the toggle exposes `aria-expanded` +
 * `aria-controls` for the collapsible region. Following a link or pressing
 * Escape closes it and moves focus to the toggle. It also closes on a press
 * outside, and when Tab moves focus out of the navbar.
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
    open,
    defaultOpen = false,
    onOpenChange,
    className,
    ...rest
  },
  ref,
) {
  const { messages } = useLocale();
  const id = useId();
  const navRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const collapseRef = useRef<HTMLDivElement>(null);
  const [isOpen, setOpen] = useControllableState<boolean>({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });

  useDismiss(
    navRef,
    isOpen,
    () => {
      focusNavToggle({ nav: navRef.current!, toggle: toggleRef.current! });
      setOpen(false);
    },
    { outsideClick: false },
  );

  useEffect(() => {
    if (!isOpen) return;
    return watchNavMenu(
      { nav: navRef.current!, toggle: toggleRef.current!, menu: collapseRef.current! },
      () => setOpen(false),
    );
  }, [isOpen, setOpen]);

  return (
    <nav
      ref={mergeRefs(ref, navRef)}
      aria-label={label ?? messages.mainNavigation}
      className={cx(CLASS, className)}
      {...rest}
    >
      {brand && (
        <a className={`${CLASS}__brand`} href={brandHref}>
          {brand}
        </a>
      )}
      <button
        ref={toggleRef}
        type="button"
        className={`${CLASS}__toggle`}
        aria-expanded={isOpen}
        aria-controls={id}
        aria-label={toggleLabel ?? messages.toggleNavigation}
        onClick={() => setOpen(!isOpen)}
      >
        <span aria-hidden="true">&#9776;</span>
      </button>
      <div ref={collapseRef} id={id} className={cx(`${CLASS}__collapse`, isOpen && `${CLASS}__collapse--open`)}>
        {children}
      </div>
    </nav>
  );
});
