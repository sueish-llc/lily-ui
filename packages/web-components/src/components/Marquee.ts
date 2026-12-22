import { LilyElement, h, type BuildResult } from '../base/LilyElement';
import { createMarquee, type MarqueeController } from '../utils/marquee';

const CLASS = 'lily-marquee';

/**
 * `<lily-marquee>` — an endless band of logos, photos or short reviews. Drag it
 * or throw it, and it finds back to its own pace. Each child element is one item.
 * Name it with `aria-label`.
 *
 * It waits while the mouse or the keyboard focus is on it, and a button stops it
 * (WCAG 2.2.2). Every item is in the page once, so nothing is read twice. With
 * reduced motion the items stand in rows. Dispatches `paused-change`, whose
 * `detail` says whether the button stopped the band.
 *
 * Attributes: `speed` (px per second, negative runs to the right), `paused`,
 * `pause-label`, `play-label`, `aria-label`.
 *
 * @example
 * ```html
 * <lily-marquee aria-label="Customers">
 *   <img src="a.svg" alt="Company A" />
 *   <img src="b.svg" alt="Company B" />
 * </lily-marquee>
 * ```
 */
export class LilyMarquee extends LilyElement {
  private contents: Element[] | null = null;
  private root: HTMLElement | null = null;
  private list: HTMLElement | null = null;
  private button: HTMLButtonElement | null = null;
  private band: MarqueeController | null = null;

  static get observedAttributes(): string[] {
    return ['speed', 'paused', 'pause-label', 'play-label', 'aria-label'];
  }

  override connectedCallback(): void {
    this.contents ??= Array.from(this.children);
    super.connectedCallback();
    this.band = createMarquee(this.list!, {
      paused: this.boolAttr('paused'),
      speed: this.numAttr('speed', 40),
    });
  }

  disconnectedCallback(): void {
    this.band?.destroy();
    this.band = null;
  }

  /** The tree is built once, so the band keeps its place. */
  protected override update(): void {
    if (!this.root) this.replaceChildren(this.build().root);
    const paused = this.boolAttr('paused');
    const name = this.attr('aria-label');
    if (name === undefined) this.root!.removeAttribute('aria-label');
    else this.root!.setAttribute('aria-label', name);
    this.button!.textContent = paused
      ? this.attr('play-label', this.messages.startMarquee)!
      : this.attr('pause-label', this.messages.stopMarquee)!;
    this.band?.setPaused(paused);
    this.band?.setSpeed(this.numAttr('speed', 40));
  }

  protected build(): BuildResult {
    this.list = h('ul', {
      class: `${CLASS}__list`,
      children: (this.contents ?? []).map((item) =>
        h('li', { class: `${CLASS}__item`, children: [item] }),
      ),
    });
    this.button = h('button', { class: `${CLASS}__button`, attrs: { type: 'button' } });
    this.button.addEventListener('click', () => {
      const paused = !this.boolAttr('paused');
      this.toggleAttribute('paused', paused);
      this.dispatchEvent(new CustomEvent('paused-change', { bubbles: true, detail: paused }));
    });
    this.root = h('div', {
      class: CLASS,
      attrs: { role: 'group' },
      children: [this.list, this.button],
    });
    return { root: this.root };
  }
}
