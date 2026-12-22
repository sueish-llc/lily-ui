const FOCUSABLE = [
  'a[href]',
  'button:not(:disabled)',
  'input:not(:disabled):not([type="hidden"])',
  'select:not(:disabled)',
  'textarea:not(:disabled)',
  '[tabindex]',
].join(',');

/** Whether a click should be left to the browser (new tab, download, …). */
export function isPlainClick(event: MouseEvent): boolean {
  return (
    event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey
  );
}

/**
 * Focus an element that may not be focusable by itself (`<main>`, a heading).
 * The temporary `tabindex` is removed on blur, so later clicks inside a large
 * container don't move focus to the container.
 */
export function focusElement(el: HTMLElement): void {
  if (!el.matches(FOCUSABLE)) {
    el.setAttribute('tabindex', '-1');
    el.addEventListener('blur', () => el.removeAttribute('tabindex'), { once: true });
  }
  el.focus();
}

/**
 * Focus the form control with this id. When the id belongs to a wrapper (a
 * radio group, a custom element host), focus the first control inside it.
 * Returns `false` when nothing has the id.
 */
export function focusField(id: string): boolean {
  const el = document.getElementById(id);
  if (!el) return false;
  const control = el.matches(FOCUSABLE) ? el : (el.querySelector<HTMLElement>(FOCUSABLE) ?? el);
  focusElement(control);
  // Focusing scrolls to the control only; bring its label into view as well.
  const label = (control as HTMLInputElement).labels?.[0];
  label?.scrollIntoView?.({ block: 'nearest' });
  return true;
}
