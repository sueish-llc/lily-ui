'use client';

import { forwardRef, useId, useRef, useState, type HTMLAttributes, type ReactNode } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { cx } from '../../utils/cx';
import { mergeRefs } from '../../utils/mergeRefs';
import { expandMorph } from '../../utils/expandMorph';
import { useDismiss, useFocusTrap, useScrollLock } from '../../hooks';
import { CloseButton } from '../CloseButton';
import { useLocale } from '../../providers/LocaleProvider';

const CLASS = 'lily-expand-card';

export interface ExpandCardProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** Heading of the card, and the accessible name of the dialog. */
  title: ReactNode;
  /** Short text on the card, repeated at the top of the dialog. */
  summary?: ReactNode;
  /** Picture above the title. It is rendered in the card and in the dialog. */
  media?: ReactNode;
  /** Details, shown only in the dialog. */
  children: ReactNode;
  /** Heading level of the card title. @default 3 */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** Accessible name of the close button. @default 'Close' in the current language */
  closeLabel?: string;
}

/**
 * ExpandCard — a card that grows from its place into a dialog with the details,
 * and shrinks back when closed.
 *
 * The whole card is clickable, but the title holds the only button. The dialog
 * traps focus and closes with Escape, the close button or a click outside;
 * focus returns to the card. With reduced motion it opens at once.
 *
 * @example
 * ```tsx
 * <ExpandCard title="Sasayuri" summary="A pale pink lily" media={<img src="…" alt="" />}>
 *   Its leaves look like bamboo grass.
 * </ExpandCard>
 * ```
 */
export const ExpandCard = forwardRef<HTMLElement, ExpandCardProps>(function ExpandCard(
  {
    title,
    summary,
    media,
    children,
    headingLevel = 3,
    closeLabel,
    className,
    ...rest
  },
  ref,
) {
  const { messages } = useLocale();
  const cardRef = useRef<HTMLElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const [open, setOpen] = useState(false);
  const Title = `h${headingLevel}` as 'h3';

  const show = () =>
    expandMorph(
      cardRef.current,
      () => dialogRef.current,
      () => flushSync(() => setOpen(true)),
    );
  const hide = () =>
    expandMorph(
      dialogRef.current,
      () => cardRef.current,
      () => flushSync(() => setOpen(false)),
    );

  useDismiss(dialogRef, open, hide);
  useScrollLock(open);
  useFocusTrap(dialogRef, open);

  return (
    <>
      <article
        ref={mergeRefs(cardRef, ref)}
        {...rest}
        className={cx(CLASS, className)}
        data-state={open ? 'open' : 'closed'}
      >
        {media && <div className={`${CLASS}__media`}>{media}</div>}
        <div className={`${CLASS}__content`}>
          <Title className={`${CLASS}__title`}>
            <button
              type="button"
              className={`${CLASS}__trigger`}
              aria-haspopup="dialog"
              aria-expanded={open}
              onClick={show}
            >
              {title}
            </button>
          </Title>
          {summary && <p className={`${CLASS}__summary`}>{summary}</p>}
        </div>
      </article>
      {open &&
        createPortal(
          <div className="lily-backdrop">
            <div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              className={`${CLASS}__dialog`}
            >
              <div className={`${CLASS}__close`}>
                <CloseButton label={closeLabel ?? messages.close} onClick={hide} />
              </div>
              {media && <div className={`${CLASS}__media`}>{media}</div>}
              <div className={`${CLASS}__content`}>
                <h2 id={titleId} className={`${CLASS}__title`}>
                  {title}
                </h2>
                {summary && <p className={`${CLASS}__summary`}>{summary}</p>}
                <div className={`${CLASS}__details`}>{children}</div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
});
