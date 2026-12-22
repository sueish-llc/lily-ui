'use client';

import { Children, forwardRef, useEffect, useRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { createCardTable, type CardTableController } from '../../utils/cardTable';
import { useLocale } from '../../providers/LocaleProvider';

const CLASS = 'lily-card-table';

export interface CardTableProps extends HTMLAttributes<HTMLDivElement> {
  /** Accessible name of the group. @default 'Cards' in the current language */
  label?: string;
  /** Text of the button that shuffles the cards. @default 'Shuffle' in the current language */
  shuffleLabel?: string;
  /** Text of the button that puts the cards back in rows. @default 'Line up' in the current language */
  tidyLabel?: string;
  /** Called on a shuffle with the index of the card that ends up on top. */
  onShuffle?: (index: number) => void;
  /** Each child is one card. */
  children?: ReactNode;
}

/**
 * CardTable — cards spread out on a table, to be picked up, thrown and pushed
 * into each other. "Shuffle" cuts and mixes them and leaves one on top, and
 * "Line up" puts them in rows.
 *
 * Where a card lies has no meaning: the reading order never changes, and lining
 * up shows every card without dragging. Say in text what `onShuffle` picked.
 * With reduced motion the cards start in rows and change places at once.
 *
 * @example
 * ```tsx
 * <CardTable label="Photos" onShuffle={(index) => setPicked(photos[index])}>
 *   {photos.map((photo) => <img key={photo.src} {...photo} />)}
 * </CardTable>
 * ```
 */
export const CardTable = forwardRef<HTMLDivElement, CardTableProps>(function CardTable(
  {
    label,
    shuffleLabel,
    tidyLabel,
    onShuffle,
    className,
    children,
    ...rest
  },
  ref,
) {
  const { messages } = useLocale();
  const listRef = useRef<HTMLUListElement>(null);
  const table = useRef<CardTableController | null>(null);
  const latest = useRef(onShuffle);
  useEffect(() => {
    latest.current = onShuffle;
  });

  useEffect(() => {
    table.current = createCardTable(listRef.current!, (index) => latest.current?.(index));
    return () => table.current?.destroy();
  }, []);

  return (
    <div ref={ref} className={cx(CLASS, className)} role="group" aria-label={label ?? messages.cards} {...rest}>
      <ul ref={listRef} className={`${CLASS}__list`}>
        {Children.toArray(children).map((card, index) => (
          <li key={index} className={`${CLASS}__card`}>
            {card}
          </li>
        ))}
      </ul>
      <div className={`${CLASS}__controls`}>
        <button type="button" className={`${CLASS}__button`} onClick={() => table.current?.shuffle()}>
          {shuffleLabel ?? messages.shuffleCards}
        </button>
        <button type="button" className={`${CLASS}__button`} onClick={() => table.current?.tidy()}>
          {tidyLabel ?? messages.tidyCards}
        </button>
      </div>
    </div>
  );
});
