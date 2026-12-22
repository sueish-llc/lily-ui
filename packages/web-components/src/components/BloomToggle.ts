import { LilyElement, h, type BuildResult } from '../base/LilyElement';

const CLASS = 'lily-bloom-toggle';
const PETAL = 'M50 50C40 38 34 24 50 3C66 24 60 38 50 50Z';
const FLOWER =
  `<path class="${CLASS}__petal" d="${PETAL}"/>`.repeat(6) +
  `<line class="${CLASS}__stamen" x1="50" y1="46" x2="50" y2="34"/>`.repeat(6) +
  `<circle class="${CLASS}__pollen" cx="50" cy="50" r="3"/>`.repeat(6);

/**
 * `<lily-bloom-toggle>` — a like or favorite button whose bud opens into a lily.
 * Dispatches a `change` event whose `detail` is the new state.
 *
 * Give it a name that stays the same in both states ("Favorite", not "Add" /
 * "Remove"): text content or `label`.
 *
 * Attributes: `pressed`, `label`, `size`, `disabled`.
 *
 * @example
 * ```html
 * <lily-bloom-toggle label="Favorite"></lily-bloom-toggle>
 * <lily-bloom-toggle pressed>Favorite</lily-bloom-toggle>
 * ```
 */
export class LilyBloomToggle extends LilyElement {
  private button: HTMLButtonElement | null = null;
  private hasText = false;

  static get observedAttributes(): string[] {
    return ['pressed', 'label', 'size', 'disabled'];
  }

  override connectedCallback(): void {
    if (!this.button) this.hasText = !!this.textContent?.trim();
    super.connectedCallback();
  }

  override attributeChangedCallback(
    name?: string,
    oldValue?: string | null,
    newValue?: string | null,
  ): void {
    // Updated in place, so the petals move and focus stays.
    if (name === 'pressed' && this.button) this.sync();
    else super.attributeChangedCallback(name, oldValue, newValue);
  }

  private sync(): void {
    const pressed = this.boolAttr('pressed');
    this.button?.setAttribute('aria-pressed', String(pressed));
    if (!pressed) this.button?.removeAttribute('data-burst');
  }

  protected build(): BuildResult {
    const size = this.attr('size', 'md');
    const root = h('button', {
      class: [CLASS, size !== 'md' && `${CLASS}--${size}`, this.hasText && `${CLASS}--text`],
      attrs: { type: 'button', 'aria-label': this.attr('label'), disabled: this.boolAttr('disabled') },
      html: `<svg class="${CLASS}__flower" viewBox="0 0 100 100" aria-hidden="true">${FLOWER}</svg>`,
    });
    this.button = root;
    this.sync();
    root.addEventListener('click', () => {
      const pressed = !this.boolAttr('pressed');
      // Pollen flies only after a press, not when the page opens with it on.
      if (pressed) root.setAttribute('data-burst', 'true');
      this.toggleAttribute('pressed', pressed);
      this.dispatchEvent(new CustomEvent('change', { bubbles: true, detail: pressed }));
    });
    return { root };
  }
}
