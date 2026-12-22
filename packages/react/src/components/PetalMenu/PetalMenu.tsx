'use client';

import { forwardRef, useId, useLayoutEffect, useEffect, useRef, useState } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { mergeRefs } from '../../utils/mergeRefs';
import { keepPetalsInView } from '../../utils/petalMenu';
import { useDismiss } from '../../hooks';

const CLASS = 'lily-petal-menu';
const PETAL = 'M50 150C30 128 3 96 3 60C3 30 28 12 50 1C72 12 97 30 97 60C97 96 70 128 50 150Z';
const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export interface PetalMenuItem {
  /** Text on the petal. Keep it to one or two short words. */
  label: string;
  /** Decorative icon above the text. */
  icon?: ReactNode;
  /** Makes the petal a link. */
  href?: string;
  /** Called when the petal is chosen. */
  onSelect?: () => void;
  disabled?: boolean;
}

export interface PetalMenuProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Accessible name of the round button. */
  label: string;
  /** Two to six actions, clockwise from the top. */
  items: PetalMenuItem[];
}

/**
 * PetalMenu — a round button that opens into a flower with one action on each
 * petal. Near an edge of the window the flower moves inward as it opens.
 *
 * The button is a disclosure (`aria-expanded`) followed by a list, so Tab walks
 * through the petals. Escape, a click outside or moving focus away closes it.
 *
 * @example
 * ```tsx
 * <PetalMenu
 *   label="Create"
 *   items={[
 *     { label: 'Photo', icon: '📷', onSelect: addPhoto },
 *     { label: 'Note', icon: '📝', onSelect: addNote },
 *   ]}
 * />
 * ```
 */
export const PetalMenu = forwardRef<HTMLDivElement, PetalMenuProps>(function PetalMenu(
  { label, items, className, onBlur, ...rest },
  ref,
) {
  const rootRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const listId = useId();
  const [open, setOpen] = useState(false);

  useIsomorphicLayoutEffect(() => keepPetalsInView(rootRef.current, open), [open]);
  useDismiss(rootRef, open, (reason) => {
    setOpen(false);
    if (reason === 'escape') toggleRef.current?.focus();
  });

  const choose = (item: PetalMenuItem) => {
    setOpen(false);
    // Before `onSelect`, which may move focus somewhere else.
    if (!item.href) toggleRef.current?.focus();
    item.onSelect?.();
  };

  return (
    <div
      ref={mergeRefs(rootRef, ref)}
      {...rest}
      className={cx(CLASS, className)}
      data-state={open ? 'open' : 'closed'}
      data-count={items.length}
      onBlur={(event) => {
        onBlur?.(event);
        const next = event.relatedTarget;
        if (next && !event.currentTarget.contains(next)) setOpen(false);
      }}
    >
      <div className={`${CLASS}__flower`}>
        <button
          ref={toggleRef}
          type="button"
          className={`${CLASS}__toggle`}
          aria-label={label}
          aria-expanded={open}
          aria-controls={listId}
          onClick={() => setOpen(!open)}
        >
          <svg className={`${CLASS}__plus`} viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
        </button>
        <ul id={listId} className={`${CLASS}__list`} aria-label={label}>
          {items.map((item, index) => {
            const content = (
              <>
                {item.icon != null && (
                  <span className={`${CLASS}__icon`} aria-hidden="true">
                    {item.icon}
                  </span>
                )}
                {item.label}
              </>
            );
            return (
              <li key={index} className={`${CLASS}__item`}>
                <svg className={`${CLASS}__petal`} viewBox="0 0 100 150" aria-hidden="true">
                  <path d={PETAL} />
                </svg>
                {item.href && !item.disabled ? (
                  <a className={`${CLASS}__action`} href={item.href} onClick={() => choose(item)}>
                    {content}
                  </a>
                ) : (
                  <button
                    type="button"
                    className={`${CLASS}__action`}
                    disabled={item.disabled}
                    onClick={() => choose(item)}
                  >
                    {content}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
});
