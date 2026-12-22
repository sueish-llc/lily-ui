'use client';

import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useRef,
  type ReactNode,
  type HTMLAttributes,
} from 'react';
import { cx } from '../../utils/cx';
import { useControllableState } from '../../hooks';
import { useLocale } from '../../providers/LocaleProvider';
import { fillMessage } from '../../utils/messages';

export interface CarouselProps extends HTMLAttributes<HTMLDivElement> {
  /** Slides to display. */
  slides: ReactNode[];
  /** Controlled active slide index. */
  index?: number;
  /** Initial active index (uncontrolled). @default 0 */
  defaultIndex?: number;
  /** Called when the active slide changes. */
  onIndexChange?: (index: number) => void;
  /** Auto-advance interval in ms (0 disables). @default 0 */
  interval?: number;
  /** Show prev/next controls. @default true */
  controls?: boolean;
  /** Show slide indicators. @default true */
  indicators?: boolean;
  /** Accessible label for the carousel. @default 'Carousel' in the current language */
  label?: string;
}

const CLASS = 'lily-carousel';

/**
 * Carousel — a slideshow for cycling through items.
 *
 * Uses `aria-roledescription="carousel"`, labeled slides, and pauses
 * auto-advance on hover/focus. Respect users' reduced-motion preference by
 * leaving `interval` at 0 unless motion is wanted.
 *
 * @example
 * ```tsx
 * <Carousel slides={[<img … />, <img … />]} interval={5000} />
 * ```
 */
export const Carousel = forwardRef<HTMLDivElement, CarouselProps>(function Carousel(
  {
    slides,
    index,
    defaultIndex = 0,
    onIndexChange,
    interval = 0,
    controls = true,
    indicators = true,
    label,
    className,
    ...rest
  },
  ref,
) {
  const { messages } = useLocale();
  const id = useId();
  const count = slides.length;
  const [active, setActive] = useControllableState<number>({
    value: index,
    defaultValue: defaultIndex,
    onChange: onIndexChange,
  });
  const paused = useRef(false);

  const go = useCallback((next: number) => setActive((next + count) % count), [count, setActive]);

  // Auto-advance, referencing the latest active index without resetting the
  // timer on every slide change.
  const activeRef = useRef(active);
  activeRef.current = active;
  useEffect(() => {
    if (interval <= 0 || count <= 1) return;
    const t = setInterval(() => {
      if (!paused.current) go(activeRef.current + 1);
    }, interval);
    return () => clearInterval(t);
  }, [interval, count, go]);

  return (
    <div
      ref={ref}
      className={cx(CLASS, className)}
      role="group"
      aria-roledescription="carousel"
      aria-label={label ?? messages.carousel}
      {...rest}
      onMouseEnter={(e) => {
        paused.current = true;
        rest.onMouseEnter?.(e);
      }}
      onMouseLeave={(e) => {
        paused.current = false;
        rest.onMouseLeave?.(e);
      }}
      onFocusCapture={(e) => {
        paused.current = true;
        rest.onFocusCapture?.(e);
      }}
      onBlurCapture={(e) => {
        paused.current = false;
        rest.onBlurCapture?.(e);
      }}
    >
      <div className={`${CLASS}__viewport`} style={{ transform: `translateX(-${active * 100}%)` }}>
        {slides.map((slide, i) => (
          <div
            key={i}
            className={`${CLASS}__slide`}
            role="group"
            aria-roledescription="slide"
            aria-label={fillMessage(messages.slidePosition, { index: i + 1, count })}
            id={`${id}-slide-${i}`}
            aria-hidden={i !== active}
          >
            {slide}
          </div>
        ))}
      </div>

      {controls && count > 1 && (
        <>
          <button
            type="button"
            className={`${CLASS}__control ${CLASS}__control--prev`}
            aria-label={messages.previousSlide}
            onClick={() => go(active - 1)}
          >
            <span aria-hidden="true">&lsaquo;</span>
          </button>
          <button
            type="button"
            className={`${CLASS}__control ${CLASS}__control--next`}
            aria-label={messages.nextSlide}
            onClick={() => go(active + 1)}
          >
            <span aria-hidden="true">&rsaquo;</span>
          </button>
        </>
      )}

      {indicators && count > 1 && (
        <ul className={`${CLASS}__indicators`}>
          {slides.map((_, i) => (
            <li key={i}>
              <button
                type="button"
                className={`${CLASS}__indicator`}
                aria-label={fillMessage(messages.goToSlide, { index: i + 1 })}
                aria-current={i === active || undefined}
                onClick={() => setActive(i)}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
});
