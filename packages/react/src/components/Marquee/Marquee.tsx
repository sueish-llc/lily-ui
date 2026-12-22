'use client';

import { Children, forwardRef, useEffect, useRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { useLocale } from '../../providers/LocaleProvider';
import { createMarquee, type MarqueeController } from '../../utils/marquee';
import { useControllableState } from '../../hooks';

const CLASS = 'lily-marquee';

export interface MarqueeProps extends HTMLAttributes<HTMLDivElement> {
  /** Speed in px per second. A negative speed runs to the right. @default 40 */
  speed?: number;
  /** Whether the band stands still (controlled). */
  paused?: boolean;
  /** Initial state when uncontrolled. @default false */
  defaultPaused?: boolean;
  /** Called when the band is stopped or started with the button. */
  onPausedChange?: (paused: boolean) => void;
  /** Text of the button that stops the band. @default 'Stop' in the current language */
  pauseLabel?: string;
  /** Text of the button that starts the band. @default 'Start' in the current language */
  playLabel?: string;
  /** Each child is one item. */
  children?: ReactNode;
}

/**
 * Marquee — an endless band of logos, photos or short reviews. Drag it or throw
 * it, and it finds back to its own pace. Name it with `aria-label`.
 *
 * It waits while the mouse or the keyboard focus is on it, and a button stops it
 * (WCAG 2.2.2). Every item is in the page once, so nothing is read twice. With
 * reduced motion the items stand in rows.
 *
 * @example
 * ```tsx
 * <Marquee aria-label="Customers">
 *   {logos.map((logo) => <img key={logo.src} {...logo} />)}
 * </Marquee>
 * ```
 */
export const Marquee = forwardRef<HTMLDivElement, MarqueeProps>(function Marquee(
  {
    speed = 40,
    paused: pausedProp,
    defaultPaused = false,
    onPausedChange,
    pauseLabel,
    playLabel,
    className,
    children,
    ...rest
  },
  ref,
) {
  const { messages } = useLocale();
  const listRef = useRef<HTMLUListElement>(null);
  const band = useRef<MarqueeController | null>(null);
  const [paused, setPaused] = useControllableState({
    value: pausedProp,
    defaultValue: defaultPaused,
    onChange: onPausedChange,
  });

  const initial = useRef({ paused, speed });
  initial.current = { paused, speed };
  useEffect(() => {
    const created = createMarquee(listRef.current!, initial.current);
    band.current = created;
    return () => created.destroy();
  }, []);
  useEffect(() => band.current?.setPaused(paused), [paused]);
  useEffect(() => band.current?.setSpeed(speed), [speed]);

  return (
    <div ref={ref} className={cx(CLASS, className)} role="group" {...rest}>
      <ul ref={listRef} className={`${CLASS}__list`}>
        {Children.toArray(children).map((item, index) => (
          <li key={index} className={`${CLASS}__item`}>
            {item}
          </li>
        ))}
      </ul>
      <button type="button" className={`${CLASS}__button`} onClick={() => setPaused(!paused)}>
        {paused ? (playLabel ?? messages.startMarquee) : (pauseLabel ?? messages.stopMarquee)}
      </button>
    </div>
  );
});
