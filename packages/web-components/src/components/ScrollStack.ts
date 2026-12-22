import { LilyElement, h, type BuildResult } from '../base/LilyElement';
import { attachScrollStack } from '../utils/scrollStack';

const CLASS = 'lily-scroll-stack';

/**
 * `<lily-scroll-stack>` — cards that pile up at the top of the window while the
 * page scrolls. For features, steps or a price list on a landing page. Each child
 * element is one card.
 *
 * It is an ordinary list to assistive technology, and a card that gets keyboard
 * focus comes out of the pile. The cards are laid out below each other when one
 * is too tall for the window or motion is reduced. An ancestor with
 * `overflow: hidden` stops the effect. Below a fixed header, raise
 * `--lily-scroll-stack-top`.
 *
 * @example
 * ```html
 * <lily-scroll-stack>
 *   <section>Choose</section>
 *   <section>Order</section>
 * </lily-scroll-stack>
 * ```
 */
export class LilyScrollStack extends LilyElement {
  private contents: Element[] | null = null;
  private list: HTMLElement | null = null;
  private detach: (() => void) | null = null;

  override connectedCallback(): void {
    this.contents ??= Array.from(this.children);
    super.connectedCallback();
    this.detach = attachScrollStack(this.list!);
  }

  disconnectedCallback(): void {
    this.detach?.();
    this.detach = null;
  }

  /** The list is built once. */
  protected override update(): void {
    if (!this.list) this.replaceChildren(this.build().root);
    this.applyNaming(this.list!);
  }

  protected build(): BuildResult {
    this.list = h('ul', {
      class: CLASS,
      children: (this.contents ?? []).map((card) =>
        h('li', { class: `${CLASS}__card`, children: [card] }),
      ),
    });
    return { root: this.list };
  }
}
