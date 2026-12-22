import { h, type BuildResult } from '../base/LilyElement';
import { LilyTriggerElement } from '../base/TriggerElement';
import { listenDismiss } from '../base/interactions';

const CLASS = 'lily-popover';

/**
 * `<lily-popover>` — a click-triggered overlay with optional title and rich
 * content.
 *
 * Uses `role="dialog"` (non-modal) and closes on Escape/outside click. The
 * trigger is the slotted child, which gets `aria-expanded`, `aria-haspopup` and
 * a click toggle.
 *
 * Attributes: `title`, `content`, `open` (reflected).
 *
 * @example
 * ```html
 * <lily-popover title="Info" content="Details…"><button>More</button></lily-popover>
 * ```
 */
export class LilyPopover extends LilyTriggerElement {
  private dismissCleanup: (() => void) | null = null;

  static get observedAttributes(): string[] {
    return ['title', 'content', 'open'];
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
    return { 'aria-expanded': String(open), 'aria-haspopup': 'dialog' };
  }

  private setOpen(next: boolean): void {
    this.toggleAttribute('open', next);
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
    const title = this.attr('title');

    const dialog = h('div', {
      class: [CLASS, 'lily-animate', 'lily-animate--zoom-in', 'lily-animate--snappy'],
      attrs: { role: 'dialog', 'aria-label': title ?? null },
    });
    if (title) {
      dialog.appendChild(h('div', { class: `${CLASS}__header`, text: title }));
    }
    dialog.appendChild(h('div', { class: `${CLASS}__body`, text: this.attr('content') }));

    const root = h('span');
    root.addEventListener('click', (event) => {
      if (!dialog.contains(event.target as Node)) this.setOpen(!this.isOpen());
    });
    return this.withPopup(root, dialog);
  }

  disconnectedCallback(): void {
    this.dismissCleanup?.();
    this.dismissCleanup = null;
  }
}
