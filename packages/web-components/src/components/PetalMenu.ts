import { LilyElement, h, uid, type BuildResult } from '../base/LilyElement';
import { listenDismiss } from '../base/interactions';
import { keepPetalsInView } from '../utils/petalMenu';

export interface PetalMenuItem {
  /** Text on the petal. Keep it to one or two short words. */
  label: string;
  /** Decorative glyph above the text. */
  icon?: string;
  /** Makes the petal a link. */
  href?: string;
  disabled?: boolean;
}

const CLASS = 'lily-petal-menu';
const PETAL = 'M50 150C30 128 3 96 3 60C3 30 28 12 50 1C72 12 97 30 97 60C97 96 70 128 50 150Z';

/**
 * `<lily-petal-menu>` — a round button that opens into a flower with one action
 * on each petal. Near an edge of the window the flower moves inward as it opens.
 *
 * The button is a disclosure (`aria-expanded`) followed by a list, so Tab walks
 * through the petals. Escape, a click outside or moving focus away closes it.
 * Choosing a petal dispatches `select` with `{ item, index }` as its `detail`.
 *
 * Attributes: `label`, `items` (JSON array of two to six
 * `{ label, icon, href, disabled }`, clockwise from the top).
 *
 * @example
 * ```html
 * <lily-petal-menu label="作成" items='[{"label":"写真","icon":"📷"},{"label":"メモ","icon":"📝"}]'></lily-petal-menu>
 * ```
 */
export class LilyPetalMenu extends LilyElement {
  private listId = uid('lily-petal-menu');
  private root: HTMLElement | null = null;
  private toggle: HTMLButtonElement | null = null;
  private stopDismiss: (() => void) | null = null;

  static get observedAttributes(): string[] {
    return ['label', 'items'];
  }

  disconnectedCallback(): void {
    this.setOpen(false);
  }

  private parseItems(): PetalMenuItem[] {
    try {
      const parsed: unknown = JSON.parse(this.attr('items', '[]')!);
      return Array.isArray(parsed) ? (parsed as PetalMenuItem[]) : [];
    } catch {
      return [];
    }
  }

  private setOpen(open: boolean): void {
    const { root, toggle } = this;
    if (!root || !toggle) return;
    this.stopDismiss?.();
    this.stopDismiss = null;
    root.setAttribute('data-state', open ? 'open' : 'closed');
    toggle.setAttribute('aria-expanded', String(open));
    keepPetalsInView(root, open);
    if (!open) return;
    this.stopDismiss = listenDismiss(root, (reason) => {
      this.setOpen(false);
      if (reason === 'escape') toggle.focus();
    });
  }

  protected build(): BuildResult {
    // A rebuild starts closed, so let go of the old tree first.
    this.setOpen(false);
    const label = this.attr('label', '');
    const items = this.parseItems();

    const toggle = h('button', {
      class: `${CLASS}__toggle`,
      attrs: {
        type: 'button',
        'aria-label': label,
        'aria-expanded': 'false',
        'aria-controls': this.listId,
      },
      html: `<svg class="${CLASS}__plus" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>`,
    });
    toggle.addEventListener('click', () =>
      this.setOpen(toggle.getAttribute('aria-expanded') !== 'true'),
    );

    const list = h('ul', { class: `${CLASS}__list`, attrs: { id: this.listId, 'aria-label': label } });
    items.forEach((item, index) => {
      const isLink = !!item.href && !item.disabled;
      const action = isLink
        ? h('a', { class: `${CLASS}__action`, attrs: { href: item.href } })
        : h('button', { class: `${CLASS}__action`, attrs: { type: 'button', disabled: item.disabled } });
      if (item.icon) {
        const attrs = { 'aria-hidden': 'true' };
        action.append(h('span', { class: `${CLASS}__icon`, attrs, text: item.icon }));
      }
      action.append(item.label);
      action.addEventListener('click', () => {
        this.setOpen(false);
        // Before `select`, whose handler may move focus somewhere else.
        if (!isLink) toggle.focus();
        this.dispatchEvent(new CustomEvent('select', { bubbles: true, detail: { item, index } }));
      });
      const li = h('li', {
        class: `${CLASS}__item`,
        html: `<svg class="${CLASS}__petal" viewBox="0 0 100 150" aria-hidden="true"><path d="${PETAL}"/></svg>`,
      });
      li.append(action);
      list.append(li);
    });

    const root = h('div', {
      class: CLASS,
      attrs: { 'data-state': 'closed', 'data-count': items.length },
      children: [h('div', { class: `${CLASS}__flower`, children: [toggle, list] })],
    });
    root.addEventListener('focusout', (event) => {
      const next = event.relatedTarget as Node | null;
      if (next && !root.contains(next)) this.setOpen(false);
    });
    this.root = root;
    this.toggle = toggle;
    return { root };
  }
}
