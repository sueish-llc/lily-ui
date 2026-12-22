import { LilyElement, h, FORM_CONTROL_ATTRS, type BuildResult } from '../base/LilyElement';
import { attachBloomSlider, type BloomSliderHandle } from '../utils/bloomSlider';

const CLASS = 'lily-bloom-slider';
const PETAL = 'M0 0C-14 -14 -16 -36 0 -56C16 -36 14 -14 0 0Z';
const FLOWER =
  `<path class="${CLASS}__stem" d="M60 130C58 110 60 92 60 68"/>` +
  `<path class="${CLASS}__leaf" d="M59 116C66 98 80 92 92 92C88 106 76 116 59 116Z"/>` +
  `<g transform="translate(60 70)"><g class="${CLASS}__head">` +
  `<path class="${CLASS}__stamen" d="M0 -10V-58m-3 0h6"/>`.repeat(3) +
  `<path class="${CLASS}__petal" d="${PETAL}"/>`.repeat(5) +
  `</g></g>`;

/**
 * `<lily-bloom-slider>` — a slider with a lily growing from its thumb. The stem
 * bends as the thumb moves, and the flower opens as the value rises.
 *
 * It renders a native `<input type="range">`, whose `input` and `change` events
 * bubble out of the host. Name it with a `<lily-form-field>` or `aria-label`,
 * and show the value in text when the exact number matters.
 *
 * Attributes: `value`, `min`, `max`, `step`, `name`, `disabled`, `aria-label` and
 * the other native input attributes.
 *
 * @example
 * ```html
 * <lily-form-field label="Volume">
 *   <lily-bloom-slider min="0" max="100" value="40"></lily-bloom-slider>
 * </lily-form-field>
 * ```
 */
export class LilyBloomSlider extends LilyElement {
  private input: HTMLInputElement | null = null;
  private slider: BloomSliderHandle | null = null;

  static get observedAttributes(): string[] {
    return [...FORM_CONTROL_ATTRS];
  }

  /** The current value, as on a native input. */
  get value(): string {
    return this.input?.value ?? this.attr('value', '')!;
  }

  set value(next: string) {
    if (!this.input) {
      this.setAttribute('value', next);
      return;
    }
    this.input.value = next;
    this.slider?.sync();
  }

  override attributeChangedCallback(
    name?: string,
    oldValue?: string | null,
    newValue?: string | null,
  ): void {
    // Changed in place, so the stem bends and focus stays.
    if (name === 'value' && this.input && newValue != null) this.value = newValue;
    else super.attributeChangedCallback(name, oldValue, newValue);
  }

  protected override update(): void {
    this.slider?.destroy();
    super.update();
    // Attached once in the page: only then the input knows its form.
    this.slider = attachBloomSlider(this.firstElementChild as HTMLElement, this.input!);
  }

  disconnectedCallback(): void {
    this.slider?.destroy();
    this.slider = null;
  }

  protected override namingTarget(root: HTMLElement): HTMLElement | null {
    return root.querySelector<HTMLElement>('.lily-bloom-slider__input');
  }

  protected build(): BuildResult {
    const current = this.input?.value;
    const input = h('input', { class: `${CLASS}__input`, attrs: { type: 'range' } });
    this.forwardAttrs(input, FORM_CONTROL_ATTRS);
    // A rebuild keeps what the person chose.
    if (current !== undefined) input.value = current;
    this.input = input;
    const root = h('div', {
      class: CLASS,
      html: `<svg class="${CLASS}__flower" viewBox="30 0 60 130" aria-hidden="true">${FLOWER}</svg>`,
    });
    root.append(input);
    return { root };
  }
}
