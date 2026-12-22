import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Dropdown } from './Dropdown';

describe('Dropdown', () => {
  it('opens and closes on trigger', async () => {
    render(
      <Dropdown trigger="Menu">
        <Dropdown.Item>Edit</Dropdown.Item>
        <Dropdown.Divider />
        <Dropdown.Item>Delete</Dropdown.Item>
      </Dropdown>,
    );
    const trigger = screen.getByRole('button', { name: 'Menu' });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('menuitem', { name: 'Edit' })).toBeVisible();
  });

  const setup = () => {
    const onEdit = vi.fn();
    render(
      <Dropdown trigger="Menu">
        <Dropdown.Item onClick={onEdit}>Edit</Dropdown.Item>
        <Dropdown.Item disabled>Move</Dropdown.Item>
        <Dropdown.Divider />
        <Dropdown.Item>Delete</Dropdown.Item>
      </Dropdown>,
    );
    const item = (name: string) => screen.getByRole('menuitem', { name });
    return { onEdit, item, trigger: screen.getByRole('button', { name: 'Menu' }) };
  };

  it('moves between items with arrows, Home and End, skipping disabled ones', async () => {
    const user = userEvent.setup();
    const { item } = setup();
    await user.tab();
    await user.keyboard('{Enter}');
    expect(item('Edit')).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(item('Delete')).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(item('Edit')).toHaveFocus();
    await user.keyboard('{ArrowUp}');
    expect(item('Delete')).toHaveFocus();
    await user.keyboard('{Home}');
    expect(item('Edit')).toHaveFocus();
    await user.keyboard('{End}');
    expect(item('Delete')).toHaveFocus();
  });

  it('opens on the first item with Down and the last with Up', async () => {
    const user = userEvent.setup();
    const { item } = setup();
    await user.tab();
    await user.keyboard('{ArrowUp}');
    expect(item('Delete')).toHaveFocus();
    await user.keyboard('{Escape}{ArrowDown}');
    expect(item('Edit')).toHaveFocus();
  });

  it.each(['{Escape}', '{Tab}', '{Enter}'])('closes on %s and returns focus', async (key) => {
    const user = userEvent.setup();
    const { trigger, onEdit } = setup();
    await user.click(trigger);
    await user.keyboard(key);
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger).toHaveFocus();
    expect(onEdit).toHaveBeenCalledTimes(key === '{Enter}' ? 1 : 0);
  });

  it('does not take focus when opened without user interaction', () => {
    render(
      <Dropdown trigger="Menu" defaultOpen>
        <Dropdown.Item>Edit</Dropdown.Item>
      </Dropdown>,
    );
    expect(document.body).toHaveFocus();
  });

  it('styles a text trigger only, and lets triggerProps override it', () => {
    const { rerender } = render(<Dropdown trigger="Menu">{null}</Dropdown>);
    const trigger = screen.getByRole('button');
    expect(trigger).toHaveClass('lily-button', 'lily-button--outline');
    rerender(
      <Dropdown trigger="Menu" triggerProps={{ className: 'mine' }}>
        {null}
      </Dropdown>,
    );
    expect(trigger).toHaveAttribute('class', 'mine');
    rerender(<Dropdown trigger={<span>Menu</span>}>{null}</Dropdown>);
    expect(trigger).not.toHaveAttribute('class');
  });
});
