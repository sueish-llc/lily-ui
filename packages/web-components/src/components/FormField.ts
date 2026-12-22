import { LilyElement, h, uid, type BuildResult } from '../base/LilyElement';

/** Controls made of several inputs. They become a group named by the label. */
const GROUPS = [
  '.lily-time-picker',
  '.lily-duration-input',
  '.lily-pin-input',
  '.lily-range-dual',
  '.lily-date-range-picker',
  '.lily-cascader',
  '.lily-color-picker__swatches',
  '.lily-transfer',
  '[role="radiogroup"]',
].join(', ');

/** Groups without a first input the label could focus (it would select a radio). */
const UNLABELABLE_GROUPS =
  '.lily-cascader, .lily-color-picker__swatches, .lily-transfer, [role="radiogroup"]';

/** Controls whose trigger is a button. */
const BUTTONS =
  '.lily-month-picker__trigger, .lily-tree-select__trigger, .lily-file-upload__dropzone';

const INPUTS = 'input:not([type="hidden"]), select, textarea';

interface FieldWiring {
  label: HTMLLabelElement;
  controlId: string;
  /** Whether `controlId` was set by the author and wins over existing ids. */
  explicitId: boolean;
  describedBy: string[];
  invalid: boolean;
  required: boolean;
}

/**
 * `<lily-form-field>` — wires a label, help text, and error message to a form
 * control.
 *
 * After building, the base class slots the host's authored children into the
 * field body. The first form control found among those slotted children gets
 * `id`, `aria-describedby`, `aria-invalid`, and `required` attributes set on it
 * so it is correctly associated with the field. Controls made of several inputs
 * (`<lily-time-picker>`, `<lily-rating>`, …) become a group named by the label.
 *
 * Wrap one control per field; use `<lily-fieldset>` for a set of checkboxes or
 * radios.
 *
 * Attributes: `label`, `help`, `error`, `required`, `control-id` (id for the
 * control, e.g. to link to it from an error summary), `hide-label`.
 *
 * @example
 * ```html
 * <lily-form-field label="Email" help="We never share it." required>
 *   <lily-input type="email"></lily-input>
 * </lily-form-field>
 * ```
 */
export class LilyFormField extends LilyElement {
  /** Attributes set on the control, with the values to put back. */
  private wired: { el: Element; name: string; value: string; previous: string | null }[] = [];
  private observer: MutationObserver | null = null;

  static get observedAttributes(): string[] {
    return ['label', 'help', 'error', 'required', 'control-id', 'hide-label'];
  }

  disconnectedCallback(): void {
    this.observer?.disconnect();
    this.observer = null;
  }

  protected build(): BuildResult {
    const label = this.attr('label', '')!;
    const help = this.attr('help');
    const error = this.attr('error');
    const required = this.boolAttr('required');
    const hideLabel = this.boolAttr('hide-label');

    const base = uid('lily-field');
    const controlIdAttr = this.attr('control-id');
    const controlId = controlIdAttr ?? `${base}-control`;
    const helpId = help ? `${base}-help` : undefined;
    const errorId = error ? `${base}-error` : undefined;

    const root = h('div', { class: 'lily-field' });

    // Label
    const labelEl = h('label', {
      class: this.cx('lily-label', hideLabel && 'lily-visually-hidden'),
      attrs: { id: `${base}-label`, for: controlId },
    });
    labelEl.textContent = label;
    if (required) {
      labelEl.appendChild(
        h('span', { class: 'lily-label__required', attrs: { 'aria-hidden': 'true' }, text: '*' }),
      );
    }
    root.appendChild(labelEl);

    // Body slot — authored children go here
    const body = h('div');
    body.style.display = 'contents'; // Only holds the control; React has no such element.
    root.appendChild(body);

    // Help text
    if (help && helpId) {
      root.appendChild(h('div', { class: 'lily-help', attrs: { id: helpId }, text: help }));
    }

    // Error text
    if (error && errorId) {
      root.appendChild(h('div', { class: 'lily-error', attrs: { id: errorId }, text: error }));
    }

    // The base class moves the children into `body` after this, and each control
    // rebuilds its own DOM whenever its state changes. Wire whatever is there now.
    const wiring: FieldWiring = {
      label: labelEl,
      controlId,
      explicitId: controlIdAttr !== undefined,
      describedBy: [helpId, errorId].filter((id) => id !== undefined),
      invalid: Boolean(error),
      required,
    };
    this.observer?.disconnect();
    this.observer = new MutationObserver(() => this.wire(body, wiring));
    this.observer.observe(body, { childList: true, subtree: true });
    Promise.resolve().then(() => this.wire(body, wiring));

    return { root, slot: body };
  }

  /** Set an attribute on the control, remembering how to undo it. */
  private wireAttr(el: Element, name: string, value: string | undefined): void {
    if (!value) return;
    this.wired.push({ el, name, value, previous: el.getAttribute(name) });
    el.setAttribute(name, value);
  }

  private wireRequired(el: Element): void {
    if (el.hasAttribute('required')) return;
    this.wired.push({ el, name: 'required', value: '', previous: null });
    el.setAttribute('required', '');
  }

  private wire(body: HTMLElement, field: FieldWiring): void {
    for (const { el, name, value, previous } of this.wired.reverse()) {
      // Leave attributes alone that the control has changed since.
      if (el.getAttribute(name) !== value) continue;
      if (previous === null) el.removeAttribute(name);
      else el.setAttribute(name, previous);
    }
    this.wired = [];

    const control = body.querySelector<HTMLElement>(`${GROUPS}, ${BUTTONS}, ${INPUTS}`);
    if (!control) return;

    if (control.matches(GROUPS)) this.wireGroup(control, field);
    else if (control.matches(BUTTONS)) this.wireButton(control, field);
    else this.wireInput(control, field);
  }

  private wireGroup(group: HTMLElement, field: FieldWiring): void {
    const isRadioGroup = group.getAttribute('role') === 'radiogroup';
    if (!isRadioGroup) this.wireAttr(group, 'role', 'group');
    // A label set on the control itself wins over the field's.
    const host = group.parentElement?.closest('lily-rating, lily-segmented-control, lily-cascader, lily-color-picker');
    if (!host?.matches('[label]') && !this.isNamed(group)) this.wireAttr(group, 'aria-labelledby', field.label.id);
    this.describe(group, field);

    if (isRadioGroup) {
      if (field.invalid) this.wireAttr(group, 'aria-invalid', 'true');
      if (field.required) this.wireAttr(group, 'aria-required', 'true');
    }

    const inputs = group.querySelectorAll<HTMLElement>(INPUTS);
    if (group.matches(UNLABELABLE_GROUPS)) field.label.removeAttribute('for');
    else if (inputs[0]) this.linkLabel(inputs[0], field);

    if (group.matches('.lily-cascader, .lily-transfer')) return;
    for (const input of inputs) {
      if (field.invalid && !isRadioGroup) this.wireAttr(input, 'aria-invalid', 'true');
      if (field.required && !input.matches('[type="range"]') && !input.closest('.lily-segmented')) {
        this.wireRequired(input);
      }
    }
    if (field.invalid) {
      for (const picker of group.querySelectorAll('.lily-datepicker')) {
        picker.classList.add('lily-datepicker--invalid');
      }
    }
  }

  /** Whether the author named the control itself, which wins over the field. */
  private isNamed(control: HTMLElement): boolean {
    const host = control.parentElement?.closest('[data-lily-host]');
    return host !== this && Boolean(host?.matches('[aria-label], [aria-labelledby]'));
  }

  private wireButton(button: HTMLElement, field: FieldWiring): void {
    this.linkLabel(button, field);
    this.describe(button, field);

    // Name the button by the field label followed by its value or own text.
    let text: Element = button;
    if (!button.hasAttribute('aria-label')) {
      text = button.querySelector('span') ?? button;
      if (!text.id) text.id = `${field.label.id}-text`;
    }
    const hint = button.querySelector('.lily-file-upload__hint');
    const parts = [field.label.id, text.id, hint?.id].filter(Boolean);
    // A name on a file upload is for the group around the button.
    const isNamed = !button.matches('.lily-file-upload__dropzone') && this.isNamed(button);
    if (!isNamed) this.wireAttr(button, 'aria-labelledby', parts.join(' '));

    const monthPicker = button.closest('.lily-month-picker');
    monthPicker?.classList.toggle('lily-month-picker--invalid', field.invalid);
    if (!monthPicker) button.classList.toggle(`${button.classList[0]}--invalid`, field.invalid);

    // Dropped files never reach the native input, so check the list instead.
    const upload = button.closest('.lily-file-upload');
    upload
      ?.querySelector('input')
      ?.toggleAttribute('required', field.required && !upload.querySelector('.lily-file-upload__item'));
  }

  private wireInput(input: HTMLElement, field: FieldWiring): void {
    // Radios keep their own ids and names.
    const isRadio = input.matches('[type="radio"]');
    if (isRadio) field.label.removeAttribute('for');
    else this.linkLabel(input, field);
    this.describe(input, field);
    if (field.invalid && !isRadio) this.wireAttr(input, 'aria-invalid', 'true');

    const picker = input.closest('.lily-datepicker, .lily-date-time-picker');
    if (picker && field.invalid) picker.classList.add(`${picker.classList[0]}--invalid`);

    if (!field.required) return;
    // `required` has no effect on read-only inputs, and a tag draft may be empty.
    if (input.matches('[readonly], .lily-tag-input__field')) this.wireAttr(input, 'aria-required', 'true');
    else if (!input.matches('[type="range"]')) this.wireRequired(input);
  }

  /** Point the label at the control, giving the control an id where needed. */
  private linkLabel(control: HTMLElement, field: FieldWiring): void {
    const previous = control.id;
    // A Lily element repeats its `id` on the inner control. The label would find
    // the host first, which can't be labeled, so the control gets another id.
    let host = control.parentElement;
    while (host && host !== this && host.id !== previous) host = host.parentElement;
    const isRepeated = host !== null && host !== this;
    if (field.explicitId || isRepeated || !previous) {
      control.id = field.controlId;
      if (previous) {
        for (const label of this.querySelectorAll('label')) {
          if (label.htmlFor === previous) label.htmlFor = field.controlId;
        }
      }
    }
    field.label.htmlFor = control.id;
  }

  private describe(el: HTMLElement, field: FieldWiring): void {
    const ids = [el.getAttribute('aria-describedby'), ...field.describedBy];
    this.wireAttr(el, 'aria-describedby', ids.filter(Boolean).join(' '));
  }
}
