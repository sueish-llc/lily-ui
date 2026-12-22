import { LilyElement, h, type BuildResult } from '../base/LilyElement';
import { attachBloomReveal } from '../utils/bloomReveal';

/**
 * `<lily-bloom-reveal>` — content that appears through an opening flower when it
 * scrolls into view. Several that come into view together open one after the
 * other.
 *
 * Assistive technology can read the content at any time, and it shows at once
 * when something in it gets focus. Use it for photos and cards further down, not
 * for the first heading of a page. With reduced motion nothing is hidden.
 *
 * @example
 * ```html
 * <lily-bloom-reveal><img src="garden.jpg" alt="Lilies in June" /></lily-bloom-reveal>
 * ```
 */
export class LilyBloomReveal extends LilyElement {
  private detach: (() => void) | null = null;

  override connectedCallback(): void {
    super.connectedCallback();
    this.detach = attachBloomReveal(this.firstElementChild as HTMLElement);
  }

  disconnectedCallback(): void {
    this.detach?.();
    this.detach = null;
  }

  /** It has no texts, and building it again would lose the state of the flower. */
  override localeChanged(): void {}

  protected build(): BuildResult {
    return { root: h('div', { class: 'lily-bloom-reveal' }) };
  }
}
