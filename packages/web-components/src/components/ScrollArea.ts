import { LilyElement, h, type BuildResult } from '../base/LilyElement';

/**
 * `<lily-scroll-area>` — a scroll container with a slim, themed scrollbar.
 *
 * It takes focus so it can be scrolled with the keyboard. Name it with
 * `aria-label` or `aria-labelledby` to expose it as a region.
 *
 * Attributes: `axis` (`both` | `x` | `y`), `max-height` (px or CSS length),
 * `aria-label`, `aria-labelledby`.
 */
export class LilyScrollArea extends LilyElement {
  static get observedAttributes(): string[] {
    return ['axis', 'max-height', 'aria-label', 'aria-labelledby'];
  }

  protected build(): BuildResult {
    const axis = this.attr('axis', 'y');
    const root = h('div', { class: ['lily-scroll-area', axis !== 'both' && `lily-scroll-area--${axis}`] });
    const names = ['aria-label', 'aria-labelledby'];
    this.forwardAttrs(root, names);
    if (names.some((name) => this.attr(name))) root.setAttribute('role', 'region');
    root.tabIndex = 0;
    const mh = this.attr('max-height');
    if (mh) root.style.maxHeight = /^\d+$/.test(mh) ? `${mh}px` : mh;
    return { root };
  }
}
