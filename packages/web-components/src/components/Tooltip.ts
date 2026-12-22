import { h, type BuildResult } from '../base/LilyElement';
import { LilyTriggerElement } from '../base/TriggerElement';

const CLASS = 'lily-tooltip';

/**
 * `<lily-tooltip>` — a small label shown on hover/focus, associated via
 * `aria-describedby` (WAI-ARIA tooltip pattern).
 *
 * The trigger is the slotted child (it should be a focusable element for
 * keyboard accessibility); the tooltip text comes from the `content` attribute.
 *
 * Attributes: `content`.
 *
 * @example
 * ```html
 * <lily-tooltip content="Delete"><button aria-label="Delete">🗑</button></lily-tooltip>
 * ```
 */
export class LilyTooltip extends LilyTriggerElement {
  private open = false;

  static get observedAttributes(): string[] {
    return ['content'];
  }

  protected isOpen(): boolean {
    return this.open;
  }

  protected triggerAttrs(open: boolean) {
    return { 'aria-describedby': open ? this.popupId : null };
  }

  private setOpen(next: boolean): void {
    this.open = next;
    this.syncOpen();
  }

  protected override namingTarget(): HTMLElement | null {
    return this.popup;
  }

  protected build(): BuildResult {
    const root = h('span');
    root.addEventListener('mouseenter', () => this.setOpen(true));
    root.addEventListener('mouseleave', () => this.setOpen(false));
    root.addEventListener('focusin', () => this.setOpen(true));
    root.addEventListener('focusout', () => this.setOpen(false));

    const tip = h('span', {
      class: [CLASS, 'lily-animate', 'lily-animate--fade-in', 'lily-animate--snappy'],
      attrs: { role: 'tooltip' },
      text: this.attr('content'),
    });
    return this.withPopup(root, tip);
  }
}
