import { afterEach, describe, expect, it, vi } from 'vitest';
import '../define';
import { mockLayout } from '../test/layout';

mockLayout();
afterEach(() => document.body.replaceChildren());

const mount = (html: string) => {
  document.body.innerHTML = html;
  return document.body.firstElementChild as HTMLElement;
};
const press = (key: string) =>
  document.activeElement!.dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
  );
const focused = () => document.activeElement?.textContent?.trim();

describe('lily-dropdown keyboard', () => {
  const setup = () => {
    const el = mount(
      `<lily-dropdown trigger="Menu">${['Edit', 'Copy', 'Delete']
        .map((t) => `<lily-dropdown-item>${t}</lily-dropdown-item>`)
        .join('')}</lily-dropdown>`,
    );
    const trigger = () => el.querySelector<HTMLElement>('[aria-haspopup="menu"]')!;
    trigger().focus();
    return { el, trigger };
  };

  it('opens onto an item and moves with arrows, Home and End', () => {
    setup();
    press('ArrowUp');
    expect(focused()).toBe('Delete');
    press('ArrowDown');
    expect(focused()).toBe('Edit');
    press('End');
    expect(focused()).toBe('Delete');
    press('ArrowUp');
    expect(focused()).toBe('Copy');
    press('Home');
    expect(focused()).toBe('Edit');
  });

  it.each(['Escape', 'Tab', 'click'])('closes on %s and returns focus', (how) => {
    const { el, trigger } = setup();
    trigger().click();
    expect(focused()).toBe('Edit');
    if (how === 'click') (document.activeElement as HTMLElement).click();
    else press(how);
    expect(el.hasAttribute('open')).toBe(false);
    expect(document.activeElement).toBe(trigger());
  });
});

describe('nested overlays', () => {
  const withClose = (selector: string) => {
    const el = document.querySelector(selector)!;
    const onClose = vi.fn(() => el.removeAttribute('open'));
    el.addEventListener('close', onClose);
    return { el, onClose };
  };

  it('sends Escape and clicks to the topmost dialog only', () => {
    mount(
      '<lily-modal title="edit"><button>x</button></lily-modal><lily-alert-dialog title="sure?"><button id="ok">ok</button></lily-alert-dialog>',
    );
    const modal = withClose('lily-modal');
    const alert = withClose('lily-alert-dialog');
    modal.el.setAttribute('open', '');
    alert.el.setAttribute('open', '');
    document.querySelector('#ok')!.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
    expect(modal.onClose).not.toHaveBeenCalled();
    press('Escape');
    expect(alert.onClose).toHaveBeenCalledTimes(1);
    expect(modal.onClose).not.toHaveBeenCalled();
    press('Escape');
    expect(modal.onClose).toHaveBeenCalledTimes(1);
  });

  it('closes a combobox list, not the modal around it, and never holds Escape while closed', () => {
    mount('<lily-modal><lily-combobox options=\'[{"value":"a","label":"A"}]\'></lily-combobox></lily-modal>');
    const { el, onClose } = withClose('lily-modal');
    el.setAttribute('open', '');
    const input = document.querySelector<HTMLInputElement>('[role="combobox"]')!;
    input.focus();
    expect(input.getAttribute('aria-expanded')).toBe('true');
    press('Escape');
    expect(input.getAttribute('aria-expanded')).toBe('false');
    expect(onClose).not.toHaveBeenCalled();
    press('Escape');
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
