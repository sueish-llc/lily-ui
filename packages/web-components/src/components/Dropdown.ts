import { LilyElement, h, type BuildResult } from '../base/LilyElement';
import { listenDismiss } from '../base/interactions';

const CLASS = 'lily-dropdown';
const ITEM_SELECTOR = '[role="menuitem"]:not(:disabled):not([aria-disabled="true"])';

/**
 * `<lily-dropdown>` — a toggleable menu anchored to a trigger button.
 *
 * The trigger exposes `aria-haspopup="menu"` and `aria-expanded`; the menu uses
 * `role="menu"` with `role="menuitem"` children (light-DOM
 * `<lily-dropdown-item>` / `<lily-dropdown-divider>`). Closes on Escape, an
 * outside click, or choosing an item.
 *
 * Keyboard: Enter, Space or Down opens the menu on the first item and Up on the
 * last; Up/Down move between items (wrapping), Home/End jump to the ends, and
 * Escape or Tab closes the menu and returns focus to the trigger.
 *
 * Attributes: `trigger`, `align-end`, `open` (reflected).
 *
 * @example
 * ```html
 * <lily-dropdown trigger="Options">
 *   <lily-dropdown-item>Edit</lily-dropdown-item>
 *   <lily-dropdown-divider></lily-dropdown-divider>
 *   <lily-dropdown-item>Delete</lily-dropdown-item>
 * </lily-dropdown>
 * ```
 */
export class LilyDropdown extends LilyElement {
  private dismissCleanup: (() => void) | null = null;

  static get observedAttributes(): string[] {
    return ['trigger', 'align-end', 'open'];
  }

  private setOpen(next: boolean): void {
    if (next) this.setAttribute('open', '');
    else this.removeAttribute('open');
  }

  // Toggling `open` rebuilds the markup, so elements are looked up when needed
  // instead of being held in fields.
  private items(): HTMLElement[] {
    return Array.from(this.querySelectorAll<HTMLElement>(ITEM_SELECTOR));
  }

  private focusEdge(edge: 'first' | 'last'): void {
    this.items().at(edge === 'first' ? 0 : -1)?.focus();
  }

  private openAt(edge: 'first' | 'last'): void {
    this.setOpen(true);
    this.focusEdge(edge);
  }

  private closeToTrigger(): void {
    this.setOpen(false);
    this.querySelector<HTMLElement>('[aria-haspopup="menu"]')?.focus();
  }

  private onMenuKeyDown(e: KeyboardEvent): void {
    const list = this.items();
    const current = list.indexOf(document.activeElement as HTMLElement);
    switch (e.key) {
      case 'ArrowDown':
        list[(current + 1) % list.length]?.focus();
        break;
      case 'ArrowUp':
        list.at(current <= 0 ? -1 : current - 1)?.focus();
        break;
      case 'Home':
        this.focusEdge('first');
        break;
      case 'End':
        this.focusEdge('last');
        break;
      case 'Tab':
        // Menus are not part of the page tab sequence.
        this.closeToTrigger();
        break;
      default:
        return;
    }
    e.preventDefault();
  }

  protected build(): BuildResult {
    const isOpen = this.boolAttr('open');
    const alignEnd = this.boolAttr('align-end');

    const root = h('div', { class: CLASS });

    const trigger = h('button', {
      class: 'lily-button lily-button--outline lily-button--md',
      attrs: {
        type: 'button',
        'data-status': 'neutral',
        'aria-haspopup': 'menu',
        'aria-expanded': isOpen ? 'true' : 'false',
      },
      text: this.attr('trigger'),
    });
    trigger.addEventListener('click', () => {
      if (this.boolAttr('open')) this.closeToTrigger();
      else this.openAt('first');
    });
    trigger.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      e.preventDefault();
      this.openAt(e.key === 'ArrowDown' ? 'first' : 'last');
    });
    root.appendChild(trigger);

    const menu = h('ul', {
      class: [`${CLASS}__menu`, alignEnd && `${CLASS}__menu--end`, 'lily-animate', 'lily-animate--fade-in', 'lily-animate--snappy'],
      attrs: { role: 'menu', hidden: isOpen ? null : '' },
    });
    menu.addEventListener('keydown', (e) => this.onMenuKeyDown(e));
    menu.addEventListener('click', (e) => {
      if ((e.target as Element).closest(ITEM_SELECTOR)) this.closeToTrigger();
    });
    root.appendChild(menu);

    // Manage the dismiss listener in step with the open state.
    this.dismissCleanup?.();
    this.dismissCleanup = null;
    if (isOpen) {
      this.dismissCleanup = listenDismiss(root, (reason) => {
        if (reason === 'escape') this.closeToTrigger();
        else this.setOpen(false);
      });
    }

    // Authored children (the menu items) are slotted into the menu.
    return { root, slot: menu };
  }

  disconnectedCallback(): void {
    this.dismissCleanup?.();
    this.dismissCleanup = null;
  }
}

/**
 * `<lily-dropdown-item>` — a single actionable menu item (`role="menuitem"`).
 * Use inside a `<lily-dropdown>`. Click events bubble out of the host.
 */
export class LilyDropdownItem extends LilyElement {
  static get observedAttributes(): string[] {
    return ['disabled'];
  }

  protected override namingTarget(root: HTMLElement): HTMLElement | null {
    return root.querySelector('button');
  }

  protected build(): BuildResult {
    const root = h('li', { attrs: { role: 'none' } });
    const button = h('button', {
      class: `${CLASS}__item`,
      attrs: {
        type: 'button',
        role: 'menuitem',
        tabindex: '-1',
        disabled: this.boolAttr('disabled') ? '' : null,
      },
    });
    root.appendChild(button);
    return { root, slot: button };
  }
}

/**
 * `<lily-dropdown-divider>` — a visual separator between menu items. Use inside
 * a `<lily-dropdown>`.
 */
export class LilyDropdownDivider extends LilyElement {
  static get observedAttributes(): string[] {
    return [];
  }

  protected override namingTarget(root: HTMLElement): HTMLElement | null {
    return root.querySelector('hr');
  }

  protected build(): BuildResult {
    const root = h('li', { attrs: { role: 'none' } });
    root.appendChild(h('hr', { class: `${CLASS}__divider` }));
    return { root, slot: null };
  }
}
