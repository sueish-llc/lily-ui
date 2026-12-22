'use client';

import { forwardRef, useEffect, useRef, useState } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { createFlowerField, type FlowerFieldController } from '../../utils/flowerField';
import { mergeRefs } from '../../utils/mergeRefs';
import { useControllableState } from '../../hooks';
import { useLocale } from '../../providers/LocaleProvider';

const CLASS = 'lily-flower-field';

export interface FlowerFieldProps extends HTMLAttributes<HTMLDivElement> {
  /** Whether the breeze blows (controlled). */
  breeze?: boolean;
  /** Initial breeze when uncontrolled. @default true */
  defaultBreeze?: boolean;
  /** Called when the breeze is started or stopped. */
  onBreezeChange?: (breeze: boolean) => void;
  /** Text of the button that stops the breeze. @default 'Stop the breeze' in the current language */
  stopBreezeLabel?: string;
  /** Text of the button that starts the breeze. @default 'Start the breeze' in the current language */
  startBreezeLabel?: string;
  /** Text of the button that opens every flower. @default 'Open the flowers' in the current language */
  openLabel?: string;
  /** Text of the button that closes every flower. @default 'Close the flowers' in the current language */
  closeLabel?: string;
  /** Content shown over the sky, such as a page heading. */
  children?: ReactNode;
}

/**
 * FlowerField — a field of lilies that sways, and bends and opens under the
 * pointer. Use it once, behind a page header.
 *
 * The drawing is decoration and hidden from assistive technology. Two buttons
 * are always there: one stops the breeze (WCAG 2.2.2), the other opens the
 * flowers without a pointer. With reduced motion it is a still picture.
 *
 * @example
 * ```tsx
 * <FlowerField>
 *   <Heading level={1}>Welcome</Heading>
 * </FlowerField>
 * ```
 */
export const FlowerField = forwardRef<HTMLDivElement, FlowerFieldProps>(function FlowerField(
  {
    breeze: breezeProp,
    defaultBreeze = true,
    onBreezeChange,
    stopBreezeLabel,
    startBreezeLabel,
    openLabel,
    closeLabel,
    className,
    children,
    ...rest
  },
  ref,
) {
  const { messages } = useLocale();
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const field = useRef<FlowerFieldController | null>(null);
  const [open, setOpen] = useState(false);
  const [breeze, setBreeze] = useControllableState({
    value: breezeProp,
    defaultValue: defaultBreeze,
    onChange: onBreezeChange,
  });

  const breezeRef = useRef(breeze);
  breezeRef.current = breeze;
  useEffect(() => {
    if (!canvasRef.current || !rootRef.current) return;
    const created = createFlowerField(canvasRef.current, rootRef.current, {
      breeze: breezeRef.current,
    });
    field.current = created;
    return () => created.destroy();
  }, []);

  useEffect(() => field.current?.setBreeze(breeze), [breeze]);

  return (
    <div ref={mergeRefs(rootRef, ref)} className={cx(CLASS, className)} {...rest}>
      <canvas ref={canvasRef} className={`${CLASS}__canvas`} aria-hidden="true" />
      <div className={`${CLASS}__content`}>{children}</div>
      <div className={`${CLASS}__controls`}>
        <button
          type="button"
          className={`${CLASS}__button`}
          onClick={() => {
            field.current?.setOpen(!open);
            setOpen(!open);
          }}
        >
          {open ? (closeLabel ?? messages.closeFlowers) : (openLabel ?? messages.openFlowers)}
        </button>
        <button
          type="button"
          className={`${CLASS}__button ${CLASS}__button--breeze`}
          onClick={() => setBreeze(!breeze)}
        >
          {breeze ? (stopBreezeLabel ?? messages.stopBreeze) : (startBreezeLabel ?? messages.startBreeze)}
        </button>
      </div>
    </div>
  );
});
