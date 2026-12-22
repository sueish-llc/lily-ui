'use client';

import { forwardRef, useEffect, useRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { useLocale } from '../../providers/LocaleProvider';
import { attachFlipCard, type FlipCardController } from '../../utils/flipCard';
import { mergeRefs } from '../../utils/mergeRefs';
import { useControllableState } from '../../hooks';

const CLASS = 'lily-flip-card';

export interface FlipCardProps extends HTMLAttributes<HTMLDivElement> {
  /** What is on the back. */
  back?: ReactNode;
  /** Whether the back is shown (controlled). */
  flipped?: boolean;
  /** Initial side when uncontrolled. @default false */
  defaultFlipped?: boolean;
  /** Called when the card is turned over. */
  onFlippedChange?: (flipped: boolean) => void;
  /** Accessible name of the button that turns the card. @default 'Flip the card' in the current language */
  flipLabel?: string;
  /** What is on the front. */
  children?: ReactNode;
}

/**
 * FlipCard — a card with a front and a back. Swipe it sideways, click it, or use
 * the button. It also works as a card in {@link CardTable} and {@link CardFan},
 * where a click turns it and a drag moves it.
 *
 * Only the side that is shown can be focused and read. Both sides are as tall as
 * the taller one. With reduced motion the other side appears at once. The sides
 * take their colors from `--lily-flip-card-front` and `--lily-flip-card-back`.
 *
 * @example
 * ```tsx
 * <FlipCard back={<Card.Body>Lilium auratum</Card.Body>}>
 *   <Card.Body>Yamayuri</Card.Body>
 * </FlipCard>
 * ```
 */
export const FlipCard = forwardRef<HTMLDivElement, FlipCardProps>(function FlipCard(
  {
    back,
    flipped: flippedProp,
    defaultFlipped = false,
    onFlippedChange,
    flipLabel,
    className,
    children,
    ...rest
  },
  ref,
) {
  const { messages } = useLocale();
  const rootRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const controller = useRef<FlipCardController | null>(null);
  const [flipped, setFlipped] = useControllableState({
    value: flippedProp,
    defaultValue: defaultFlipped,
    onChange: onFlippedChange,
  });
  const flip = () => setFlipped(!flipped);
  const flipRef = useRef(flip);
  flipRef.current = flip;

  useEffect(() => {
    const created = attachFlipCard(rootRef.current!, cardRef.current!, () => flipRef.current());
    controller.current = created;
    return () => created.destroy();
  }, []);

  // `inert` is set here because React 18 and 19 disagree on its prop type.
  useEffect(() => {
    const [front, reverse] = Array.from(cardRef.current!.children);
    front!.toggleAttribute('inert', flipped);
    reverse!.toggleAttribute('inert', !flipped);
    controller.current?.show(flipped);
  }, [flipped]);

  return (
    <div
      ref={mergeRefs(rootRef, ref)}
      className={cx(CLASS, className)}
      data-flipped={flipped || undefined}
      {...rest}
    >
      <div ref={cardRef} className={`${CLASS}__card`}>
        <div className={`${CLASS}__face`}>{children}</div>
        <div className={`${CLASS}__face ${CLASS}__face--back`}>{back}</div>
      </div>
      <button
        type="button"
        className={`${CLASS}__button`}
        aria-label={flipLabel ?? messages.flipCard}
        aria-pressed={flipped}
        onClick={flip}
      >
        <svg className={`${CLASS}__icon`} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M20 12a8 8 0 0 1-14 5M4 12a8 8 0 0 1 14-5M18 3v4h-4M6 21v-4h4" />
        </svg>
      </button>
    </div>
  );
});
