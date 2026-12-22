import { h, type BuildResult } from '../base/LilyElement';
import { LilyTriggerElement } from '../base/TriggerElement';
import { listenDismiss } from '../base/interactions';

const CLASS = 'lily-hover-card';

/**
 * `<lily-hover-card>` — a floating card that reveals supplementary rich content
 * when the trigger is hovered or focused.
 *
 * Unlike `<lily-popover>` it is not a dialog: it opens on hover/focus with an
 * open/close delay and is purely informational. It opens by keyboard focus too,
 * and closes on blur or Escape. The trigger is the slotted child (it should be
 * focusable); the card text comes from the `content` attribute.
 *
 * Attributes: `content`, `placement` (top | bottom | left | right), `open-delay`,
 * `close-delay`, `open` (reflected).
 *
 * @example
 * ```html
 * <lily-hover-card content="Details…"><a href="#">@lily</a></lily-hover-card>
 * ```
 */
export class LilyHoverCard extends LilyTriggerElement {
  private timer: ReturnType<typeof setTimeout> | null = null;
  private dismissCleanup: (() => void) | null = null;

  static get observedAttributes(): string[] {
    return ['content', 'placement', 'open-delay', 'close-delay', 'open'];
  }

  attributeChangedCallback(
    name?: string,
    oldValue?: string | null,
    newValue?: string | null,
  ): void {
    if (name === 'open') this.syncOpen();
    else super.attributeChangedCallback(name, oldValue, newValue);
  }

  protected isOpen(): boolean {
    return this.boolAttr('open');
  }

  protected triggerAttrs(open: boolean) {
    return { 'aria-describedby': open ? this.popupId : null };
  }

  private clear(): void {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }

  private setOpen(next: boolean): void {
    this.clear();
    this.toggleAttribute('open', next);
  }

  private schedule(next: boolean, delay: number): void {
    this.clear();
    this.timer = setTimeout(() => this.setOpen(next), delay);
  }

  protected override syncOpen(): void {
    super.syncOpen();
    this.dismissCleanup?.();
    this.dismissCleanup = this.isOpen()
      ? listenDismiss(this.firstElementChild as HTMLElement, () => this.setOpen(false))
      : null;
  }

  protected override namingTarget(): HTMLElement | null {
    return this.popup;
  }

  protected build(): BuildResult {
    const root = h('span');
    root.addEventListener('mouseenter', () => this.schedule(true, this.numAttr('open-delay', 200)));
    root.addEventListener('mouseleave', () =>
      this.schedule(false, this.numAttr('close-delay', 150)),
    );
    root.addEventListener('focusin', () => this.setOpen(true));
    root.addEventListener('focusout', () => {
      if (!this.isRestoringFocus) this.setOpen(false);
    });

    const card = h('div', {
      class: [
        CLASS,
        `${CLASS}--${this.attr('placement', 'bottom')}`,
        'lily-animate',
        'lily-animate--zoom-in',
        'lily-animate--snappy',
      ],
      attrs: { role: 'tooltip' },
    });
    card.appendChild(h('div', { class: `${CLASS}__body`, text: this.attr('content') }));
    return this.withPopup(root, card);
  }

  disconnectedCallback(): void {
    this.clear();
    this.dismissCleanup?.();
    this.dismissCleanup = null;
  }
}
