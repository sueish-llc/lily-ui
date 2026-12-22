import { LilyElement, define, h, uid, type BuildResult } from '../base/LilyElement';
import { listenDismiss, lockScroll, trapFocus } from '../base/interactions';
import { isPlainClick } from '../utils/focusTarget';
import { LilySkipLink } from './SkipLink';

const CLASS = 'lily-app-shell';
/** Matches the `lg` breakpoint in the stylesheet. */
const WIDE = '(min-width: 992px)';

/**
 * `<lily-app-shell>` — the frame of an app screen: sidebar, header and main
 * content. On wide screens the sidebar stays beside the content. On narrow
 * screens a button in the header opens it as a dialog that closes on Escape, a
 * click outside, or following a link. A skip link comes first.
 *
 * Children with `slot="sidebar"` and `slot="header"` go to those areas; the
 * rest goes into `<main>`. Use it once per page.
 *
 * Attributes: `main-id`, `sidebar-label`, `open-label`, `close-label`,
 * `skip-label`.
 *
 * @example
 * ```html
 * <lily-app-shell>
 *   <strong slot="header">Lily</strong>
 *   <lily-side-nav slot="sidebar" items='[…]'></lily-side-nav>
 *   <h1>ダッシュボード</h1>
 * </lily-app-shell>
 * ```
 */
export class LilyAppShell extends LilyElement {
  private sidebarId = uid('lily-app-shell');
  private regions: { sidebar: Node[]; header: Node[] } | null = null;
  private cleanups: Array<() => void> = [];

  static get observedAttributes(): string[] {
    return ['main-id', 'sidebar-label', 'open-label', 'close-label', 'skip-label'];
  }

  override connectedCallback(): void {
    if (!this.regions) {
      const take = (name: string) => {
        const nodes = Array.from(this.children).filter((el) => el.getAttribute('slot') === name);
        for (const node of nodes) node.remove();
        return nodes;
      };
      this.regions = { sidebar: take('sidebar'), header: take('header') };
    }
    super.connectedCallback();
  }

  disconnectedCallback(): void {
    this.runCleanups();
  }

  protected override update(): void {
    // A rebuilt sidebar starts closed.
    this.runCleanups();
    super.update();
  }

  private runCleanups(): void {
    const cleanups = this.cleanups;
    this.cleanups = [];
    for (const fn of cleanups) fn();
  }

  protected build(): BuildResult {
    const mainId = this.attr('main-id', 'main')!;
    const root = h('div', { class: CLASS, attrs: { 'data-open': 'false' } });

    define('lily-skip-link', LilySkipLink);
    const skip = document.createElement('lily-skip-link');
    skip.setAttribute('href', `#${mainId}`);
    skip.textContent = this.attr('skip-label', this.messages.skipToContent)!;

    const sidebar = h('div', { class: `${CLASS}__sidebar`, attrs: { id: this.sidebarId } });
    const close = h('button', {
      class: ['lily-close', `${CLASS}__close`],
      attrs: { type: 'button', 'aria-label': this.attr('close-label', this.messages.closeMenu) },
    });
    close.appendChild(h('span', { attrs: { 'aria-hidden': 'true' }, html: '&times;' }));
    sidebar.append(close, ...(this.regions?.sidebar ?? []));

    const header = h('header', {
      class: [`${CLASS}__header`, !this.regions?.header.length && `${CLASS}__header--empty`],
    });
    const toggle = h('button', {
      class: `${CLASS}__toggle`,
      attrs: {
        type: 'button',
        'aria-label': this.attr('open-label', this.messages.openMenu),
        'aria-expanded': 'false',
        'aria-controls': this.sidebarId,
      },
    });
    toggle.appendChild(h('span', { attrs: { 'aria-hidden': 'true' }, html: '&#9776;' }));
    header.append(toggle, ...(this.regions?.header ?? []));

    const main = h('main', { class: `${CLASS}__main`, attrs: { id: mainId } });

    // Toggled in place: a re-render would move the page content around.
    const hide = () => this.runCleanups();
    const show = () => {
      if (this.cleanups.length) return;
      root.setAttribute('data-open', 'true');
      toggle.setAttribute('aria-expanded', 'true');
      sidebar.setAttribute('role', 'dialog');
      sidebar.setAttribute('aria-modal', 'true');
      sidebar.setAttribute('aria-label', this.attr('sidebar-label', this.messages.menu)!);
      this.cleanups.push(() => {
        root.setAttribute('data-open', 'false');
        toggle.setAttribute('aria-expanded', 'false');
        for (const name of ['role', 'aria-modal', 'aria-label']) sidebar.removeAttribute(name);
      });

      // The sidebar is no longer a dialog once there is room beside the content.
      if (typeof window.matchMedia === 'function') {
        const wide = window.matchMedia(WIDE);
        const onChange = () => {
          if (wide.matches) hide();
        };
        wide.addEventListener?.('change', onChange);
        this.cleanups.push(() => wide.removeEventListener?.('change', onChange));
      }
      this.cleanups.push(lockScroll());
      this.cleanups.push(listenDismiss(sidebar, hide));
      this.cleanups.push(trapFocus(sidebar));
    };
    toggle.addEventListener('click', show);
    close.addEventListener('click', hide);
    sidebar.addEventListener('click', (event) => {
      if (isPlainClick(event) && (event.target as Element).closest('a[href]')) hide();
    });

    root.append(skip, h('div', { class: `${CLASS}__backdrop` }), sidebar, header, main);
    return { root, slot: main };
  }
}
