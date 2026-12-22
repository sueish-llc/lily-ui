'use client';

import {
  forwardRef,
  useEffect,
  useRef,
  type KeyboardEvent,
  type ButtonHTMLAttributes,
  type ReactNode,
  type HTMLAttributes,
} from 'react';
import { cx } from '../../utils/cx';
import { mergeRefs } from '../../utils/mergeRefs';
import { useControllableState, useDismiss } from '../../hooks';

export interface DropdownProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * The trigger button's label. A plain text label gets the outline button look;
   * other content is left unstyled (style it via `triggerProps.className`).
   * Don't pass a `Button`: the trigger is already a `<button>`.
   */
  trigger: ReactNode;
  /** Menu items (use `Dropdown.Item` / `Dropdown.Divider`). */
  children: ReactNode;
  /** Align the menu to the end (right) edge. @default false */
  alignEnd?: boolean;
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state (uncontrolled). @default false */
  defaultOpen?: boolean;
  /** Called when open state changes. */
  onOpenChange?: (open: boolean) => void;
  /** Props for the trigger button. */
  triggerProps?: ButtonHTMLAttributes<HTMLButtonElement>;
}

const CLASS = 'lily-dropdown';
const TRIGGER_CLASS = 'lily-button lily-button--outline lily-button--md';
const ITEM_SELECTOR = '[role="menuitem"]:not(:disabled):not([aria-disabled="true"])';

const getItems = (menu: HTMLElement | null) =>
  Array.from(menu?.querySelectorAll<HTMLElement>(ITEM_SELECTOR) ?? []);

const focusEdge = (menu: HTMLElement | null, edge: 'first' | 'last') =>
  getItems(menu)
    .at(edge === 'first' ? 0 : -1)
    ?.focus();

const DropdownRoot = forwardRef<HTMLDivElement, DropdownProps>(function Dropdown(
  {
    trigger,
    children,
    alignEnd = false,
    open,
    defaultOpen = false,
    onOpenChange,
    triggerProps,
    className,
    ...rest
  },
  ref,
) {
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);
  // Which item to focus once the menu is shown. Only set by user interaction, so
  // `defaultOpen` / controlled `open` never steal focus.
  const pendingFocus = useRef<'first' | 'last' | null>(null);
  const [isOpen, setOpen] = useControllableState<boolean>({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });

  useDismiss(rootRef, isOpen, (reason) => {
    if (reason === 'escape') closeToTrigger();
    else setOpen(false);
  });

  const openAt = (edge: 'first' | 'last') => {
    if (isOpen) {
      focusEdge(menuRef.current, edge);
      return;
    }
    pendingFocus.current = edge;
    setOpen(true);
  };

  function closeToTrigger() {
    setOpen(false);
    triggerRef.current?.focus();
  }

  useEffect(() => {
    if (isOpen && pendingFocus.current) focusEdge(menuRef.current, pendingFocus.current);
    pendingFocus.current = null;
  }, [isOpen]);

  const onTriggerKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    triggerProps?.onKeyDown?.(e);
    if (e.defaultPrevented) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      openAt(e.key === 'ArrowDown' ? 'first' : 'last');
    }
  };

  const onMenuKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
    const list = getItems(menuRef.current);
    const current = list.indexOf(document.activeElement as HTMLElement);
    switch (e.key) {
      case 'ArrowDown':
        list[(current + 1) % list.length]?.focus();
        break;
      case 'ArrowUp':
        list.at(current <= 0 ? -1 : current - 1)?.focus();
        break;
      case 'Home':
        focusEdge(menuRef.current, 'first');
        break;
      case 'End':
        focusEdge(menuRef.current, 'last');
        break;
      case 'Tab':
        // Menus are not part of the page tab sequence.
        closeToTrigger();
        break;
      default:
        return;
    }
    e.preventDefault();
  };

  const isTextTrigger = typeof trigger === 'string' || typeof trigger === 'number';

  return (
    <div ref={mergeRefs(ref, rootRef)} className={cx(CLASS, className)} {...rest}>
      <button
        type="button"
        data-status={isTextTrigger && !triggerProps?.className ? 'neutral' : undefined}
        {...triggerProps}
        ref={triggerRef}
        className={triggerProps?.className ?? (isTextTrigger ? TRIGGER_CLASS : undefined)}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={(e) => {
          triggerProps?.onClick?.(e);
          if (e.defaultPrevented) return;
          if (isOpen) setOpen(false);
          else openAt('first');
        }}
        onKeyDown={onTriggerKeyDown}
      >
        {trigger}
      </button>
      <ul
        ref={menuRef}
        className={cx(
          `${CLASS}__menu`,
          alignEnd && `${CLASS}__menu--end`,
          'lily-animate',
          'lily-animate--fade-in',
          'lily-animate--snappy',
        )}
        role="menu"
        hidden={!isOpen}
        onKeyDown={onMenuKeyDown}
        onClick={(e) => {
          if ((e.target as Element).closest(ITEM_SELECTOR)) closeToTrigger();
        }}
      >
        {children}
      </ul>
    </div>
  );
});

export interface DropdownItemProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
}

/** Same as `Dropdown.Item`. Server Components must import it by this name. */
export const DropdownItem = forwardRef<HTMLButtonElement, DropdownItemProps>(function DropdownItem(
  { className, children, ...rest },
  ref,
) {
  return (
    <li role="none">
      <button
        ref={ref}
        type="button"
        role="menuitem"
        tabIndex={-1}
        className={cx(`${CLASS}__item`, className)}
        {...rest}
      >
        {children}
      </button>
    </li>
  );
});

/** Same as `Dropdown.Divider`. Server Components must import it by this name. */
export const DropdownDivider = forwardRef<HTMLHRElement, HTMLAttributes<HTMLHRElement>>(
  function DropdownDivider({ className, ...rest }, ref) {
    return (
      <li role="none">
        <hr ref={ref} className={cx(`${CLASS}__divider`, className)} {...rest} />
      </li>
    );
  },
);

DropdownItem.displayName = 'Dropdown.Item';
DropdownDivider.displayName = 'Dropdown.Divider';

/**
 * Dropdown — a toggleable menu anchored to a trigger button (a self-contained
 * trigger + popup). For a standalone menu without a trigger — e.g. inside a
 * context menu or a custom popup — use the `Menu` primitive instead.
 *
 * The trigger exposes `aria-haspopup="menu"` and `aria-expanded`; the menu uses
 * `role="menu"` with `role="menuitem"` children. Closes on Escape, an outside
 * click, or choosing an item.
 *
 * Keyboard: Enter, Space or Down opens the menu on the first item and Up on the
 * last; Up/Down move between items (wrapping), Home/End jump to the ends, and
 * Escape or Tab closes the menu and returns focus to the trigger.
 *
 * @example
 * ```tsx
 * <Dropdown trigger="Options">
 *   <Dropdown.Item onClick={…}>Edit</Dropdown.Item>
 *   <Dropdown.Divider />
 *   <Dropdown.Item onClick={…}>Delete</Dropdown.Item>
 * </Dropdown>
 * ```
 */
export const Dropdown = Object.assign(DropdownRoot, {
  Item: DropdownItem,
  Divider: DropdownDivider,
});
