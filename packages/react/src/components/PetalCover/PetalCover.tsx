'use client';

import { forwardRef, useEffect, useRef, useState, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { createPetalCover, type PetalCoverController } from '../../utils/petalCover';
import { useLocale } from '../../providers/LocaleProvider';

const CLASS = 'lily-petal-cover';

export interface PetalCoverProps extends HTMLAttributes<HTMLDivElement> {
  /** Text of the button that blows the petals away. @default 'Blow the petals away' in the current language */
  revealLabel?: string;
  /** Text of the button that covers the content again. @default 'Cover with petals' in the current language */
  coverLabel?: string;
  /** Called when the content is uncovered. */
  onReveal?: () => void;
  /** What lies under the petals. */
  children: ReactNode;
}

/**
 * PetalCover — content under a layer of lily petals. Sweep them away with a
 * finger or the pointer, or press the button to let the wind take them.
 *
 * Covered content can't be focused or read by assistive technology, so say
 * nearby what is hidden. After the button is pressed, focus moves to the
 * content. With reduced motion the petals disappear at once.
 *
 * @example
 * ```tsx
 * <PetalCover onReveal={useCoupon}>
 *   <Heading level={2}>10% off</Heading>
 * </PetalCover>
 * ```
 */
export const PetalCover = forwardRef<HTMLDivElement, PetalCoverProps>(function PetalCover(
  {
    revealLabel,
    coverLabel,
    onReveal,
    className,
    children,
    ...rest
  },
  ref,
) {
  const { messages } = useLocale();
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const cover = useRef<PetalCoverController | null>(null);
  const moveFocus = useRef(false);
  const [state, setState] = useState<'covered' | 'touched' | 'revealed'>('covered');
  const latest = useRef(onReveal);
  useEffect(() => {
    latest.current = onReveal;
  });

  useEffect(() => {
    cover.current = createPetalCover(canvasRef.current!, stageRef.current!, {
      onTouch: () => setState('touched'),
      onReveal: () => {
        setState('revealed');
        latest.current?.();
      },
    });
    return () => cover.current?.destroy();
  }, []);

  // `inert` is set here because React 18 and 19 disagree on its prop type.
  useEffect(() => {
    contentRef.current?.toggleAttribute('inert', state !== 'revealed');
    if (state === 'revealed' && moveFocus.current) contentRef.current?.focus();
    moveFocus.current = false;
  }, [state]);

  const press = () => {
    if (state === 'revealed') {
      setState('covered');
      cover.current?.cover();
    } else {
      moveFocus.current = true;
      cover.current?.blow();
    }
  };

  return (
    <div ref={ref} {...rest} className={cx(CLASS, className)} data-state={state}>
      <div ref={stageRef} className={`${CLASS}__stage`}>
        <div ref={contentRef} className={`${CLASS}__content`} tabIndex={-1}>
          {children}
        </div>
        <canvas ref={canvasRef} className={`${CLASS}__petals`} aria-hidden="true" />
      </div>
      <button type="button" className={`${CLASS}__button`} onClick={press}>
        {state === 'revealed' ? (coverLabel ?? messages.coverPetals) : (revealLabel ?? messages.revealPetals)}
      </button>
    </div>
  );
});
