import { LilyElement, h, type BuildResult } from '../base/LilyElement';
import { createFlowerField, type FlowerFieldController } from '../utils/flowerField';

const CLASS = 'lily-flower-field';

/**
 * `<lily-flower-field>` — a field of lilies that sways, and bends and opens under
 * the pointer. Use it once, behind a page header. The children are shown over
 * the sky.
 *
 * The drawing is decoration and hidden from assistive technology. Two buttons
 * are always there: one stops the breeze (WCAG 2.2.2), the other opens the
 * flowers without a pointer. With reduced motion it is a still picture.
 * Dispatches a `breeze-change` event whose `detail` is the new state.
 *
 * Attributes: `breeze` (`"false"` starts without wind), `stop-breeze-label`,
 * `start-breeze-label`, `open-label`, `close-label`.
 *
 * @example
 * ```html
 * <lily-flower-field><h1>Welcome</h1></lily-flower-field>
 * ```
 */
export class LilyFlowerField extends LilyElement {
  private field: FlowerFieldController | null = null;
  private canvas: HTMLCanvasElement | null = null;
  private openButton: HTMLButtonElement | null = null;
  private breezeButton: HTMLButtonElement | null = null;
  private open = false;

  static get observedAttributes(): string[] {
    return ['breeze', 'stop-breeze-label', 'start-breeze-label', 'open-label', 'close-label'];
  }

  private get breeze(): boolean {
    return this.attr('breeze', 'true') !== 'false';
  }

  override connectedCallback(): void {
    super.connectedCallback();
    // Created after insertion: the drawing needs the size and the styles.
    if (this.canvas?.parentElement) {
      this.field = createFlowerField(this.canvas, this.canvas.parentElement, {
        breeze: this.breeze,
      });
      if (this.open) this.field.setOpen(true);
    }
  }

  disconnectedCallback(): void {
    this.field?.destroy();
    this.field = null;
  }

  /** The tree is built once. Attributes only change the labels and the wind. */
  protected override update(): void {
    if (!this.canvas) super.update();
    this.sync();
  }

  private sync(): void {
    const breeze = this.breeze;
    if (this.openButton) {
      this.openButton.textContent = this.open
        ? this.attr('close-label', this.messages.closeFlowers)!
        : this.attr('open-label', this.messages.openFlowers)!;
    }
    if (this.breezeButton) {
      this.breezeButton.textContent = breeze
        ? this.attr('stop-breeze-label', this.messages.stopBreeze)!
        : this.attr('start-breeze-label', this.messages.startBreeze)!;
    }
    this.field?.setBreeze(breeze);
  }

  protected build(): BuildResult {
    const button = (modifier?: string) =>
      h('button', {
        class: [`${CLASS}__button`, modifier && `${CLASS}__button--${modifier}`],
        attrs: { type: 'button' },
      });
    this.canvas = h('canvas', { class: `${CLASS}__canvas`, attrs: { 'aria-hidden': 'true' } });
    this.openButton = button();
    this.openButton.addEventListener('click', () => {
      this.open = !this.open;
      this.field?.setOpen(this.open);
      this.sync();
    });
    this.breezeButton = button('breeze');
    this.breezeButton.addEventListener('click', () => {
      const breeze = !this.breeze;
      this.setAttribute('breeze', String(breeze));
      this.dispatchEvent(new CustomEvent('breeze-change', { bubbles: true, detail: breeze }));
    });

    const slot = h('div', { class: `${CLASS}__content` });
    const root = h('div', {
      class: CLASS,
      children: [
        this.canvas,
        slot,
        h('div', { class: `${CLASS}__controls`, children: [this.openButton, this.breezeButton] }),
      ],
    });
    return { root, slot };
  }
}
