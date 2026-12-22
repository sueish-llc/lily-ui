import { LilyElement, h, type BuildResult } from '../base/LilyElement';
import { createPetalCover, type PetalCoverController } from '../utils/petalCover';

const CLASS = 'lily-petal-cover';

/**
 * `<lily-petal-cover>` — content under a layer of lily petals. Sweep them away
 * with a finger or the pointer, or press the button to let the wind take them.
 *
 * Covered content can't be focused or read by assistive technology, so say
 * nearby what is hidden. After the button is pressed, focus moves to the
 * content. With reduced motion the petals disappear at once. Dispatches `reveal`
 * when the content is uncovered.
 *
 * Attributes: `reveal-label`, `cover-label`.
 *
 * @example
 * ```html
 * <lily-petal-cover><h2>10% off</h2></lily-petal-cover>
 * ```
 */
export class LilyPetalCover extends LilyElement {
  private root: HTMLElement | null = null;
  private stage: HTMLElement | null = null;
  private canvas: HTMLCanvasElement | null = null;
  private content: HTMLElement | null = null;
  private button: HTMLButtonElement | null = null;
  private cover: PetalCoverController | null = null;
  private state: 'covered' | 'touched' | 'revealed' = 'covered';

  static get observedAttributes(): string[] {
    return ['reveal-label', 'cover-label'];
  }

  override connectedCallback(): void {
    // After a move in the page the petals lie on the content again.
    this.state = 'covered';
    super.connectedCallback();
    this.cover = createPetalCover(this.canvas!, this.stage!, {
      onTouch: () => {
        this.state = 'touched';
        this.sync();
      },
      onReveal: () => {
        this.state = 'revealed';
        this.sync();
        this.dispatchEvent(new CustomEvent('reveal', { bubbles: true }));
      },
    });
  }

  disconnectedCallback(): void {
    this.cover?.destroy();
    this.cover = null;
  }

  /** The tree is built once. Attributes only change the labels. */
  protected override update(): void {
    if (!this.root) super.update();
    this.sync();
  }

  private sync(): void {
    const revealed = this.state === 'revealed';
    this.root?.setAttribute('data-state', this.state);
    this.content?.toggleAttribute('inert', !revealed);
    if (this.button) {
      this.button.textContent = revealed
        ? this.attr('cover-label', this.messages.coverPetals)!
        : this.attr('reveal-label', this.messages.revealPetals)!;
    }
  }

  protected build(): BuildResult {
    this.content = h('div', { class: `${CLASS}__content`, attrs: { tabindex: '-1' } });
    this.canvas = h('canvas', { class: `${CLASS}__petals`, attrs: { 'aria-hidden': 'true' } });
    this.stage = h('div', { class: `${CLASS}__stage`, children: [this.content, this.canvas] });
    this.button = h('button', { class: `${CLASS}__button`, attrs: { type: 'button' } });
    this.button.addEventListener('click', () => {
      if (this.state === 'revealed') {
        this.state = 'covered';
        this.sync();
        this.cover?.cover();
      } else {
        this.cover?.blow();
        this.content?.focus();
      }
    });
    this.root = h('div', { class: CLASS, children: [this.stage, this.button] });
    return { root: this.root, slot: this.content };
  }
}
