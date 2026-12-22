import { LilyElement, h, uid, type BuildResult } from '../base/LilyElement';
import { listenDismiss } from '../base/interactions';
import { focusNavToggle, watchNavMenu, type NavMenuParts } from '../utils/navMenu';

const CLASS = 'lily-navbar';

/**
 * `<lily-navbar>` — responsive top navigation. Collapses to a toggle on small
 * screens. The default children become the collapsible nav content. Following a
 * link in it or pressing Escape closes it and moves focus to the toggle. It also
 * closes on a press outside, and when Tab moves focus out of the navbar.
 *
 * Attributes: `brand`, `brand-href`, `label`, `toggle-label`, `open` (reflected).
 * Dispatches `open-change` (detail = boolean) when the user opens or closes it.
 *
 * @example
 * ```html
 * <lily-navbar brand="Lily" brand-href="/">
 *   <a href="/docs">Docs</a>
 *   <a href="/about">About</a>
 * </lily-navbar>
 * ```
 */
export class LilyNavbar extends LilyElement {
  static get observedAttributes(): string[] {
    return ['brand', 'brand-href', 'label', 'toggle-label', 'open'];
  }

  private parts: NavMenuParts | null = null;
  private cleanup: (() => void) | null = null;

  /** Stable id linking the toggle button to the collapsible region. */
  private readonly _collapseId: string = uid('lily-navbar');

  attributeChangedCallback(
    name?: string,
    oldValue?: string | null,
    newValue?: string | null,
  ): void {
    // Rendering again would move the links while one is being followed.
    if (name === 'open') this.syncOpen();
    else super.attributeChangedCallback(name, oldValue, newValue);
  }

  disconnectedCallback(): void {
    this.cleanup?.();
    this.cleanup = null;
  }

  private setOpen(open: boolean): void {
    if (open === this.boolAttr('open')) return;
    this.toggleAttribute('open', open);
    this.dispatchEvent(new CustomEvent('open-change', { bubbles: true, detail: open }));
  }

  protected override update(): void {
    super.update();
    this.syncOpen();
  }

  private syncOpen(): void {
    this.cleanup?.();
    this.cleanup = null;
    const { parts } = this;
    if (!parts) return;
    const open = this.boolAttr('open');
    parts.toggle.setAttribute('aria-expanded', String(open));
    parts.menu.classList.toggle(`${CLASS}__collapse--open`, open);
    if (!open || !this.isConnected) return;
    const stopDismiss = listenDismiss(
      parts.nav,
      () => {
        focusNavToggle(parts);
        this.setOpen(false);
      },
      { outsideClick: false },
    );
    const stopWatch = watchNavMenu(parts, () => this.setOpen(false));
    this.cleanup = () => {
      stopDismiss();
      stopWatch();
    };
  }

  protected build(): BuildResult {
    const brand = this.attr('brand');
    const brandHref = this.attr('brand-href', '#')!;
    const label = this.attr('label', this.messages.mainNavigation)!;
    const toggleLabel = this.attr('toggle-label', this.messages.toggleNavigation)!;

    const nav = h('nav', {
      class: CLASS,
      attrs: { 'aria-label': label },
    });

    // Brand link (only rendered when the `brand` attribute is present).
    if (brand) {
      nav.appendChild(
        h('a', { class: `${CLASS}__brand`, attrs: { href: brandHref }, text: brand }),
      );
    }

    // Toggle button.
    const toggle = h('button', {
      class: `${CLASS}__toggle`,
      attrs: {
        type: 'button',
        'aria-controls': this._collapseId,
        'aria-label': toggleLabel,
      },
    });
    toggle.appendChild(h('span', { attrs: { 'aria-hidden': 'true' }, html: '&#9776;' }));
    nav.appendChild(toggle);

    // Collapsible region — default children go here.
    const collapse = h('div', {
      class: `${CLASS}__collapse`,
      attrs: { id: this._collapseId },
    });
    nav.appendChild(collapse);

    toggle.addEventListener('click', () => this.setOpen(!this.boolAttr('open')));
    this.parts = { nav, toggle, menu: collapse };

    return { root: nav, slot: collapse };
  }
}
