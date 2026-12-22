import { LilyElement, h, type BuildResult } from '../base/LilyElement';
import { rollingNumber, type RollingPart } from '../utils/rollingNumber';

const CLASS = 'lily-rolling-number';
const REEL = Array.from({ length: 10 }, (_, digit) => `<span>${digit}</span>`).join('');

function createPart(part: RollingPart): HTMLElement {
  return part.type === 'digit'
    ? h('span', { class: `${CLASS}__digit`, html: `<span class="${CLASS}__reel">${REEL}</span>` })
    : h('span', { class: `${CLASS}__symbol` });
}

/**
 * `<lily-rolling-number>` — a number whose digits roll to the new value when the
 * `value` attribute changes.
 *
 * Screen readers get the formatted number as one piece of text. Changes are not
 * announced by default: put it in a live region (`aria-live="polite"`) when the
 * change is a result of what the user did.
 *
 * Attributes: `value`, `locale`, `format` (`Intl.NumberFormat` options as JSON).
 *
 * @example
 * ```html
 * <lily-rolling-number value="1440" locale="ja-JP"
 *   format='{"style":"currency","currency":"JPY"}'></lily-rolling-number>
 * ```
 */
export class LilyRollingNumber extends LilyElement {
  private text: HTMLElement | null = null;
  private view: HTMLElement | null = null;
  private places = new Map<string, HTMLElement>();

  static get observedAttributes(): string[] {
    return ['value', 'locale', 'format'];
  }

  private format(): Intl.NumberFormatOptions {
    try {
      return JSON.parse(this.attr('format', '{}')!) as Intl.NumberFormatOptions;
    } catch {
      return {};
    }
  }

  /** Keep the element of each place, so a digit rolls instead of being replaced. */
  private sync(): void {
    if (!this.text || !this.view) return;
    const { text, parts } = rollingNumber(
      this.numAttr('value', 0),
      this.attr('locale'),
      this.format(),
    );
    this.text.textContent = text;

    const places = new Map<string, HTMLElement>();
    parts.forEach((part, i) => {
      const el = this.places.get(part.key) ?? createPart(part);
      places.set(part.key, el);
      if (part.type === 'digit') el.setAttribute('data-digit', part.value);
      else el.textContent = part.value;
      // Moving an element restarts its animation, so move only what changed.
      const current = this.view!.children[i] ?? null;
      if (current !== el) this.view!.insertBefore(el, current);
    });
    for (const [key, el] of this.places) if (!places.has(key)) el.remove();
    this.places = places;
  }

  protected override update(): void {
    if (this.view) this.sync();
    else super.update();
  }

  protected build(): BuildResult {
    this.text = h('span', { class: 'lily-visually-hidden' });
    this.view = h('span', { class: `${CLASS}__view`, attrs: { 'aria-hidden': 'true' } });
    this.sync();
    return { root: h('span', { class: CLASS, children: [this.text, this.view] }), slot: null };
  }
}
