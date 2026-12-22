import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/vue';
import { h, nextTick } from 'vue';
import Dropdown from './Dropdown.vue';
import DropdownItem from './DropdownItem.vue';

const setup = () => {
  render(Dropdown, {
    props: { trigger: 'Menu' },
    slots: { default: () => ['Edit', 'Copy', 'Delete'].map((t) => h(DropdownItem, () => t)) },
  });
  const press = (key: string) => fireEvent.keyDown(document.activeElement!, { key });
  const trigger = screen.getByRole('button', { name: 'Menu' });
  trigger.focus();
  return { press, trigger };
};
const focused = () => document.activeElement?.textContent?.trim();

describe('Dropdown keyboard', () => {
  it('opens onto an item and moves with arrows, Home and End', async () => {
    const { press } = setup();
    await press('ArrowUp');
    await nextTick();
    expect(focused()).toBe('Delete');
    await press('ArrowDown');
    expect(focused()).toBe('Edit');
    await press('End');
    expect(focused()).toBe('Delete');
    await press('ArrowUp');
    expect(focused()).toBe('Copy');
    await press('Home');
    expect(focused()).toBe('Edit');
  });

  it.each(['Escape', 'Tab', 'click'])('closes on %s and returns focus', async (how) => {
    const { press, trigger } = setup();
    await fireEvent.click(trigger);
    await nextTick();
    expect(focused()).toBe('Edit');
    await (how === 'click' ? fireEvent.click(document.activeElement!) : press(how));
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(trigger);
  });
});
