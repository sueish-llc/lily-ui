import { cx, type ClassValue } from '../utils/cx';
import { localeFor, type Messages } from '../utils/messages';
import { localeSettingsOf } from './locale';

/**
 * Result of a custom element's {@link LilyElement.build} step.
 *
 * - `root` is the element that carries the Lily class name(s) and is inserted
 *   into the host.
 * - `slot` (optional) is the descendant that should receive the host's original
 *   light-DOM children. Defaults to `root` when omitted.
 */
export interface BuildResult {
  root: HTMLElement;
  slot?: HTMLElement | null;
}

/**
 * Base class for all Lily custom elements.
 *
 * **Light-DOM strategy.** Lily styles come from the global `@lily-ui/css` layer,
 * which targets plain class names and the `data-theme` / `data-density`
 * attributes on ancestors. Shadow DOM would wall those off, so Lily elements
 * render in the *light* DOM instead:
 *
 * - The host (`<lily-button>`) is set to `display: contents`, so it is
 *   transparent to layout — only its rendered child carries the box.
 * - {@link build} returns a real semantic element (e.g. a `<button>`) with the
 *   correct `lily-*` classes; the host's authored children are moved into the
 *   designated `slot`.
 * - The result is markup identical to the React/Vue output, fully styled by the
 *   shared CSS, with native semantics and event bubbling preserved.
 */
export abstract class LilyElement extends HTMLElement {
  /** What {@link applyNaming} set last, to take it back when the host drops it. */
  private naming = new Map<string, { target: HTMLElement; value: string }>();
  /** The host's original authored child nodes (captured once, then re-homed). */
  private _slotted: Node[] | null = null;
  /** True while {@link update} puts focus back, i.e. the user didn't move it. */
  protected isRestoringFocus = false;

  connectedCallback(): void {
    if (this._slotted === null) {
      this._slotted = Array.from(this.childNodes);
    }
    this.markHost();
    this.update();
  }

  /**
   * Make the host transparent to layout; the rendered root owns the box. The
   * attribute lets the CSS reach through the host, for components that style
   * their children by position (ButtonGroup, InputGroup, …).
   */
  protected markHost(): void {
    this.style.display = 'contents';
    this.setAttribute('data-lily-host', '');
  }

  attributeChangedCallback(
    _name?: string,
    _oldValue?: string | null,
    _newValue?: string | null,
  ): void {
    // Ignore changes that fire before the first connect/capture.
    if (this._slotted !== null) this.update();
  }

  /**
   * Build the inner DOM for the current attribute state. Implementations create
   * elements and set classes/ARIA but should *not* insert the slotted children
   * themselves — the base class re-homes them into `slot` (or `root`).
   */
  protected abstract build(): BuildResult;

  /**
   * Re-render: rebuild the tree and move the authored children into it. Focus
   * inside the element stays where it was, so keyboard users keep their place.
   */
  protected update(): void {
    const focused = (this.getRootNode() as Document | ShadowRoot).activeElement;
    const path = focused && pathTo(focused, this);
    const { root, slot } = this.build();
    const target = slot ?? root;
    if (this._slotted) {
      for (const node of this._slotted) target.appendChild(node);
    }
    this.replaceChildren(root);
    this.applyNaming(root);
    if (path) {
      this.isRestoringFocus = true;
      restoreFocus(focused as HTMLElement, path, this);
      this.isRestoringFocus = false;
    }
  }

  /** Set for controls made of several inputs, which are a group once named. */
  protected readonly isGroup: boolean = false;

  /**
   * The element that takes a naming attribute of the host: the one with the
   * role. Override it where that is not the root. `null` means that `build()`
   * handles the attribute.
   */
  protected namingTarget(root: HTMLElement, _name: NamingAttr): HTMLElement | null {
    return root;
  }

  /**
   * Pass on the attributes that name and describe the component. The host has no
   * role, so they have no effect there. Call it from an `update()` that doesn't
   * run the one of the base class.
   */
  protected applyNaming(root: HTMLElement): void {
    // A name has no effect without a role.
    const isNamed = this.hasAttribute('aria-label') || this.hasAttribute('aria-labelledby');
    if (this.isGroup && isNamed) root.setAttribute('role', 'group');
    for (const name of NAMING_ATTRS) {
      const target = this.namingTarget(root, name);
      const value = this.getAttribute(name);
      const last = this.naming.get(name);
      if (target && value !== null) {
        target.setAttribute(name, value);
        this.naming.set(name, { target, value });
      } else if (last) {
        if (last.target === target && target.getAttribute(name) === last.value) {
          target.removeAttribute(name);
        }
        this.naming.delete(name);
      }
    }
  }

  /** Whether the host was written with content, other than whitespace. */
  protected get hasContent(): boolean {
    return (this._slotted ?? []).some(
      (node) => node instanceof Element || (node instanceof Text && node.data.trim() !== ''),
    );
  }

  /** The text the host was written with. */
  protected get contentText(): string {
    return (this._slotted ?? []).map((node) => node.textContent).join('');
  }

  /** Force a re-render from subclasses (e.g. after internal state changes). */
  protected rerender(): void {
    if (this._slotted !== null) this.update();
  }

  /** Called when the language set around the element changes. */
  localeChanged(): void {
    this.rerender();
  }

  /** Texts in the current language, see `<lily-locale-provider>`. */
  protected get messages(): Messages {
    return this.localeSettings.messages;
  }

  /** The `locale` attribute, or the locale set around the element. */
  protected get locale(): string | undefined {
    return this.localeSettings.locale;
  }

  private get localeSettings() {
    return localeFor(localeSettingsOf(this), this.attr('locale') || undefined);
  }

  // --- typed attribute helpers ---------------------------------------------

  /** Read a string attribute, or `fallback` when absent. */
  protected attr(name: string, fallback?: string): string | undefined {
    const v = this.getAttribute(name);
    return v === null ? fallback : v;
  }

  /** Read a boolean attribute by presence (`<el flag>` → `true`). */
  protected boolAttr(name: string): boolean {
    return this.hasAttribute(name);
  }

  /** Read a numeric attribute, or `fallback` when absent/invalid. */
  protected numAttr(name: string, fallback: number): number {
    const v = this.getAttribute(name);
    if (v === null) return fallback;
    const n = Number(v);
    return Number.isNaN(n) ? fallback : n;
  }

  /** Build a class string (re-exported {@link cx} for convenience). */
  protected cx(...args: ClassValue[]): string {
    return cx(...args);
  }

  /**
   * Copy the named attributes that are present on the host onto `target`. Used
   * by form controls to forward native attributes (`name`, `required`,
   * `placeholder`, `aria-*`, …) to the inner element they render.
   */
  protected forwardAttrs(target: HTMLElement, names: readonly string[]): void {
    for (const name of names) {
      const v = this.getAttribute(name);
      if (v !== null) target.setAttribute(name, v);
    }
  }
}

/** Attributes that name and describe a component. Every element takes them. */
export const NAMING_ATTRS = ['aria-label', 'aria-labelledby', 'aria-describedby'] as const;
export type NamingAttr = (typeof NAMING_ATTRS)[number];

/**
 * Common native attributes a Lily form control forwards from its host to the
 * inner control element.
 */
export const FORM_CONTROL_ATTRS = [
  'id',
  'name',
  'value',
  'placeholder',
  'required',
  'disabled',
  'readonly',
  'min',
  'max',
  'step',
  'minlength',
  'maxlength',
  'pattern',
  'autocomplete',
  'inputmode',
  'aria-label',
  'aria-describedby',
  'aria-invalid',
] as const;

/** Create an element with classes, attributes, and (optionally) children/text. */
export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  options: {
    class?: ClassValue | ClassValue[];
    attrs?: Record<string, string | number | boolean | null | undefined>;
    text?: string;
    html?: string;
    children?: Node[];
  } = {},
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  if (options.class !== undefined) {
    const cls = Array.isArray(options.class) ? cx(...options.class) : cx(options.class);
    if (cls) el.className = cls;
  }
  if (options.attrs) {
    for (const [k, v] of Object.entries(options.attrs)) {
      if (v === null || v === undefined || v === false) continue;
      el.setAttribute(k, v === true ? '' : String(v));
    }
  }
  if (options.text !== undefined) el.textContent = options.text;
  if (options.html !== undefined) el.innerHTML = options.html;
  if (options.children) el.append(...options.children);
  return el;
}

/** Child indexes leading from `host` to `el`, or `null` when it isn't inside. */
function pathTo(el: Element, host: Element): number[] | null {
  if (el === host || !host.contains(el)) return null;
  const path: number[] = [];
  for (let node = el; node !== host; node = node.parentElement!) {
    path.unshift(Array.prototype.indexOf.call(node.parentElement!.children, node));
  }
  return path;
}

/** Focus `el` again, or the element that took its place at `path`. */
function restoreFocus(el: HTMLElement, path: number[], host: Element): void {
  const target = host.contains(el)
    ? el
    : path.reduce<Element | undefined>((node, index) => node?.children[index], host);
  if (target?.tagName === el.tagName) (target as HTMLElement).focus({ preventScroll: true });
}

let _uidCounter = 0;

/** Generate a process-unique id with an optional prefix (default `lily`). */
export function uid(prefix = 'lily'): string {
  return `${prefix}-${(_uidCounter++).toString(36)}`;
}

/**
 * Register a custom element once (no-op if the tag is already defined). Lily
 * elements also observe the naming attributes, so no component has to list them.
 */
export function define(name: string, ctor: CustomElementConstructor): void {
  if (typeof customElements !== 'undefined' && !customElements.get(name)) {
    if (ctor.prototype instanceof LilyElement) {
      const { observedAttributes = [] } = ctor as { observedAttributes?: string[] };
      Object.defineProperty(ctor, 'observedAttributes', {
        configurable: true,
        value: [...new Set([...observedAttributes, ...NAMING_ATTRS])],
      });
    }
    customElements.define(name, ctor);
  }
}
