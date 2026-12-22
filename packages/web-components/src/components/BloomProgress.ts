import { LilyElement, h, type BuildResult } from '../base/LilyElement';

const CLASS = 'lily-bloom-progress';
const PETAL = 'M50 50C40 38 34 24 50 3C66 24 60 38 50 50Z';
const SLOT =
  `<g class="${CLASS}__slot"><path class="${CLASS}__outline" d="${PETAL}"/>` +
  `<path class="${CLASS}__petal" d="${PETAL}"/><path class="${CLASS}__stamen" d="M50 46V32"/></g>`;

/**
 * `<lily-bloom-progress>` — progress as a lily that opens petal by petal. Each of
 * the six petals stands for a sixth of the way, and the stamens appear at the end.
 *
 * It exposes `role="progressbar"`, so screen readers can read the percentage.
 *
 * Attributes: `label` (accessible name), `value`, `min`, `max`, `size`,
 * `show-value` (`"false"` hides the percentage).
 *
 * @example
 * ```html
 * <lily-bloom-progress label="Upload" value="60"></lily-bloom-progress>
 * ```
 */
export class LilyBloomProgress extends LilyElement {
  private root: HTMLElement | null = null;

  static get observedAttributes(): string[] {
    return ['value', 'min', 'max', 'label', 'size', 'show-value'];
  }

  override attributeChangedCallback(
    name?: string,
    oldValue?: string | null,
    newValue?: string | null,
  ): void {
    // Changed in place, so the petals move.
    if (this.root && (name === 'value' || name === 'min' || name === 'max')) this.sync();
    else super.attributeChangedCallback(name, oldValue, newValue);
  }

  private sync(): void {
    const { root } = this;
    if (!root) return;
    const min = this.numAttr('min', 0);
    const max = this.numAttr('max', 100);
    const now = Math.min(max, Math.max(min, this.numAttr('value', 0)));
    const ratio = max > min ? (now - min) / (max - min) : 0;
    root.setAttribute('aria-valuenow', String(now));
    root.setAttribute('aria-valuemin', String(min));
    root.setAttribute('aria-valuemax', String(max));
    if (ratio === 1) root.setAttribute('data-complete', 'true');
    else root.removeAttribute('data-complete');
    root.style.setProperty('--lily-bloom-progress-value', ratio.toFixed(4));
    const text = root.querySelector(`.${CLASS}__value`);
    if (text) text.textContent = `${Math.floor(ratio * 100)}%`;
  }

  protected build(): BuildResult {
    const size = this.attr('size', 'md');
    const root = h('div', {
      class: [CLASS, size !== 'md' && `${CLASS}--${size}`],
      attrs: { role: 'progressbar', 'aria-label': this.attr('label') },
      html: `<svg class="${CLASS}__flower" viewBox="0 0 100 100" aria-hidden="true">${SLOT.repeat(6)}</svg>`,
    });
    if (this.attr('show-value') !== 'false') root.append(h('span', { class: `${CLASS}__value` }));
    this.root = root;
    this.sync();
    return { root };
  }
}
