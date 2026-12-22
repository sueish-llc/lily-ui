import { LilyElement, uid, type BuildResult } from './LilyElement';
import { FOCUSABLE } from './interactions';

/**
 * Base class for a popup next to the trigger it wraps (Tooltip, Popover,
 * HoverCard). Opening and closing only changes attributes: building the elements
 * again would move the trigger, which takes focus away from it.
 */
export abstract class LilyTriggerElement extends LilyElement {
  protected readonly popupId = uid();
  protected popup: HTMLElement | null = null;

  protected abstract isOpen(): boolean;

  /** ARIA for the trigger. It has to be on the element that takes focus. */
  protected abstract triggerAttrs(open: boolean): Record<string, string | null>;

  /** The result of `build()`: the trigger goes in `root`, before `popup`. */
  protected withPopup(root: HTMLElement, popup: HTMLElement): BuildResult {
    root.style.position = 'relative';
    root.style.display = 'inline-flex';
    popup.id = this.popupId;
    this.popup = popup;
    return { root };
  }

  protected override update(): void {
    super.update();
    this.firstElementChild!.append(this.popup!);
    this.syncOpen();
  }

  /** Show or hide the popup, after `isOpen()` has changed. */
  protected syncOpen(): void {
    if (!this.popup) return;
    const open = this.isOpen();
    this.popup.hidden = !open;
    const root = this.firstElementChild!;
    const trigger =
      [...root.querySelectorAll(FOCUSABLE)].find((el) => !this.popup!.contains(el)) ??
      (root.firstElementChild === this.popup ? null : root.firstElementChild);
    for (const [name, value] of Object.entries(this.triggerAttrs(open))) {
      if (value === null) trigger?.removeAttribute(name);
      else trigger?.setAttribute(name, value);
    }
  }
}
