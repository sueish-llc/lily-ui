'use client';

import { Children, forwardRef, useEffect, useRef, useState } from 'react';
import type { HTMLAttributes, KeyboardEvent, ReactNode } from 'react';
import { cx } from '../../utils/cx';
import {
  attachCardDrag,
  resetCardDrag,
  usesArrowKeys,
  type CardMove,
} from '../../utils/cardDrag';
import { useControllableState } from '../../hooks';
import { useLocale } from '../../providers/LocaleProvider';

const CLASS = 'lily-card-fan';

export interface CardFanProps extends HTMLAttributes<HTMLDivElement> {
  /** Index of the front card (controlled). */
  index?: number;
  /** Initial front card when uncontrolled. @default 0 */
  defaultIndex?: number;
  /** Called when another card comes to the front. */
  onIndexChange?: (index: number) => void;
  /** Accessible name of the group. @default 'Cards' in the current language */
  label?: string;
  /** Accessible name of the button that goes back. @default 'Previous card' in the current language */
  previousLabel?: string;
  /** Accessible name of the button that goes on. @default 'Next card' in the current language */
  nextLabel?: string;
  /** Each child is one card. */
  children?: ReactNode;
}

/**
 * CardFan — cards stacked like a folding fan. Swipe the front card away, or use
 * the buttons or the left and right arrow keys. After the last card the first
 * one returns.
 *
 * Only the front card can be focused and read. The count between the buttons
 * announces each change.
 *
 * @example
 * ```tsx
 * <CardFan label="Plans">
 *   <Card.Body>Light</Card.Body>
 *   <Card.Body>Standard</Card.Body>
 * </CardFan>
 * ```
 */
export const CardFan = forwardRef<HTMLDivElement, CardFanProps>(function CardFan(
  {
    index: indexProp,
    defaultIndex = 0,
    onIndexChange,
    label,
    previousLabel,
    nextLabel,
    className,
    children,
    onKeyDown,
    ...rest
  },
  ref,
) {
  const { messages } = useLocale();
  const cards = Children.toArray(children);
  const count = cards.length;
  const stackRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const [moves, setMoves] = useState<Record<number, CardMove>>({});
  const [index, setIndex] = useControllableState({
    value: indexProp,
    defaultValue: defaultIndex,
    onChange: onIndexChange,
  });
  const front = count ? Math.max(0, Math.min(count - 1, index)) : 0;

  const go = (move: CardMove) => {
    if (count < 2) return;
    // The front card is about to leave, and focus must not leave with it.
    if (stackRef.current?.contains(document.activeElement)) nextRef.current?.focus();
    const target = move === 'back' ? (front - 1 + count) % count : (front + 1) % count;
    setMoves((current) => ({ ...current, [move === 'back' ? target : front]: move }));
    setIndex(target);
  };
  const goRef = useRef(go);
  goRef.current = go;

  useEffect(
    () => (stackRef.current ? attachCardDrag(stackRef.current, (m) => goRef.current(m)) : undefined),
    [],
  );

  // `inert` is set here because React 18 and 19 disagree on its prop type.
  useEffect(() => {
    Array.from(stackRef.current?.children ?? []).forEach((card, i) =>
      card.toggleAttribute('inert', i !== front),
    );
  }, [front, count]);

  const press = (move: CardMove) => {
    if (stackRef.current) resetCardDrag(stackRef.current);
    go(move);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || usesArrowKeys(event.target)) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    press(event.key === 'ArrowRight' ? 'left' : 'back');
  };

  return (
    // Arrow keys pressed on the buttons or inside the front card bubble up here.
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <div
      ref={ref}
      className={cx(CLASS, className)}
      role="group"
      aria-roledescription="carousel"
      aria-label={label ?? messages.cards}
      {...rest}
      onKeyDown={handleKeyDown}
    >
      <div ref={stackRef} className={`${CLASS}__stack`}>
        {cards.map((card, i) => (
          <div
            key={i}
            className={`${CLASS}__card`}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} / ${count}`}
            aria-hidden={i !== front || undefined}
            data-position={Math.min(4, (i - front + count) % count)}
            data-move={moves[i]}
            onAnimationEnd={(event) => {
              if (event.target !== event.currentTarget) return;
              event.currentTarget.style.removeProperty('--lily-card-fan-x');
              event.currentTarget.style.removeProperty('--lily-card-fan-turn');
              setMoves(({ [i]: _done, ...others }) => others);
            }}
          >
            {card}
          </div>
        ))}
      </div>
      {count > 1 && (
        <div className={`${CLASS}__controls`}>
          <button
            type="button"
            className={`${CLASS}__button`}
            aria-label={previousLabel ?? messages.previousCard}
            onClick={() => press('back')}
          >
            <svg className={`${CLASS}__icon`} viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </button>
          <p className={`${CLASS}__status`} aria-live="polite">
            {`${front + 1} / ${count}`}
          </p>
          <button
            ref={nextRef}
            type="button"
            className={`${CLASS}__button`}
            aria-label={nextLabel ?? messages.nextCard}
            onClick={() => press('left')}
          >
            <svg className={`${CLASS}__icon`} viewBox="0 0 24 24" aria-hidden="true">
              <path d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
});
