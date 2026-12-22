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
import { useDismiss, useFocusTrap, useScrollLock } from '../../hooks';
import { CloseButton } from '../CloseButton';
import { SkipLink } from '../SkipLink';
import { useLocale } from '../../providers/LocaleProvider';

export interface AppShellProps extends HTMLAttributes<HTMLDivElement> {
  /** Sidebar content, typically a SideNav. */
  sidebar: ReactNode;
  /** Header content (brand, search, account menu). */
  header?: ReactNode;
  /** Page content, rendered inside `<main>`. */
  children?: ReactNode;
  /** `id` of the `<main>` element, the target of the skip link. @default 'main' */
  mainId?: string;
  /** Accessible name of the sidebar while it is open as a dialog. @default 'Menu' in the current language */
  sidebarLabel?: string;
  /** Accessible label for the button that opens the sidebar. @default 'Open menu' in the current language */
  openLabel?: string;
  /** Accessible label for the button that closes the sidebar. @default 'Close menu' in the current language */
  closeLabel?: string;
  /** Text of the skip link. @default 'Skip to main content' in the current language */
  skipLabel?: string;
}

const CLASS = 'lily-app-shell';
/** Matches the `lg` breakpoint in the stylesheet. */
const WIDE = '(min-width: 992px)';

/**
 * AppShell — the frame of an app screen: sidebar, header and main content.
 *
 * On wide screens the sidebar stays beside the content. On narrow screens it is
 * hidden, and a button in the header opens it as a dialog that closes on
 * Escape, a click outside, or following a link. A skip link comes first.
 *
 * Use it once per page: it renders the page's `<header>` and `<main>`.
 *
 * @example
 * ```tsx
 * <AppShell header={<strong>Lily</strong>} sidebar={<SideNav items={items} />}>
 *   <Heading level={1}>Dashboard</Heading>
 * </AppShell>
 * ```
 */
export const AppShell = forwardRef<HTMLDivElement, AppShellProps>(function AppShell(
  {
    sidebar,
    header,
    children,
    mainId = 'main',
    sidebarLabel,
    openLabel,
    closeLabel,
    skipLabel,
    className,
    ...rest
  },
  ref,
) {
  const { messages } = useLocale();
  const sidebarId = useId();
  const sidebarRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  useDismiss(sidebarRef, open, () => setOpen(false));
  useFocusTrap(sidebarRef, open);
  useScrollLock(open);

  useEffect(() => {
    const node = sidebarRef.current;
    if (!open || !node) return;
    const onClick = (event: MouseEvent) => {
      if (isPlainClick(event) && (event.target as Element).closest('a[href]')) setOpen(false);
    };
    node.addEventListener('click', onClick);

    // The sidebar is no longer a dialog once there is room beside the content.
    const wide = typeof window.matchMedia === 'function' ? window.matchMedia(WIDE) : null;
    const onChange = () => {
      if (wide?.matches) setOpen(false);
    };
    wide?.addEventListener?.('change', onChange);
    return () => {
      node.removeEventListener('click', onClick);
      wide?.removeEventListener?.('change', onChange);
    };
  }, [open]);

  return (
    <div ref={ref} className={cx(CLASS, className)} data-open={open} {...rest}>
      <SkipLink href={`#${mainId}`}>{skipLabel ?? messages.skipToContent}</SkipLink>
      <div className={`${CLASS}__backdrop`} />
      <div
        ref={sidebarRef}
        id={sidebarId}
        className={`${CLASS}__sidebar`}
        role={open ? 'dialog' : undefined}
        aria-modal={open || undefined}
        aria-label={open ? (sidebarLabel ?? messages.menu) : undefined}
      >
        <CloseButton
          className={`${CLASS}__close`}
          label={closeLabel ?? messages.closeMenu}
          onClick={() => setOpen(false)}
        />
        {sidebar}
      </div>
      <header className={cx(`${CLASS}__header`, !header && `${CLASS}__header--empty`)}>
        <button
          type="button"
          className={`${CLASS}__toggle`}
          aria-label={openLabel ?? messages.openMenu}
          aria-expanded={open}
          aria-controls={sidebarId}
          onClick={() => setOpen(true)}
        >
          <span aria-hidden="true">&#9776;</span>
        </button>
        {header}
      </header>
      <main id={mainId} className={`${CLASS}__main`}>
        {children}
      </main>
    </div>
  );
});
