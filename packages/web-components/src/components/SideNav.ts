import { LilyElement, h, uid, type BuildResult } from '../base/LilyElement';

export interface SideNavItem {
  /** Visible label. */
  label: string;
  /** Link target. Omit it for a group. */
  href?: string;
  /** Marks the page the user is on. */
  current?: boolean;
  /** Decorative glyph before the label. */
  icon?: string;
  /** Links in this group. The label becomes the group heading. */
  items?: SideNavItem[];
}

const CLASS = 'lily-side-nav';

/**
 * `<lily-side-nav>` — a vertical list of page links, optionally in groups. The
 * current page gets `aria-current="page"` and a bar at the start edge, so the
 * state doesn't depend on color alone.
 *
 * Attributes: `items` (JSON array of `{ label, href, current, icon, items }`),
 * `label`.
 *
 * @example
 * ```html
 * <lily-side-nav label="メイン" items='[{"label":"ホーム","href":"/","current":true}]'></lily-side-nav>
 * ```
 */
export class LilySideNav extends LilyElement {
  private baseId = uid('lily-side-nav');

  static get observedAttributes(): string[] {
    return ['items', 'label'];
  }

  private parseItems(): SideNavItem[] {
    try {
      const parsed: unknown = JSON.parse(this.attr('items', '[]')!);
      return Array.isArray(parsed) ? (parsed as SideNavItem[]) : [];
    } catch {
      return [];
    }
  }

  private buildList(items: SideNavItem[], baseId: string): HTMLUListElement {
    const list = h('ul', { class: `${CLASS}__list` });
    items.forEach((item, index) => {
      const id = `${baseId}-${index}`;
      const content: Node[] = [document.createTextNode(item.label)];
      if (item.icon) {
        const attrs = { 'aria-hidden': 'true' };
        content.unshift(h('span', { class: `${CLASS}__icon`, attrs, text: item.icon }));
      }

      if (item.items) {
        const nested = this.buildList(item.items, id);
        nested.setAttribute('aria-labelledby', id);
        const heading = h('span', { class: `${CLASS}__heading`, attrs: { id }, children: content });
        list.appendChild(h('li', { class: `${CLASS}__group`, children: [heading, nested] }));
        return;
      }
      const link = h('a', {
        class: `${CLASS}__link`,
        attrs: { href: item.href, 'aria-current': item.current ? 'page' : null },
        children: content,
      });
      list.appendChild(h('li', { children: [link] }));
    });
    return list;
  }

  protected build(): BuildResult {
    const root = h('nav', { class: CLASS, attrs: { 'aria-label': this.attr('label', this.messages.mainNavigation) } });
    root.appendChild(this.buildList(this.parseItems(), this.baseId));
    return { root };
  }
}
