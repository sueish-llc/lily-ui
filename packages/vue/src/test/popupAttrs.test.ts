import { afterEach, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/vue';
import { h, type Component } from 'vue';
import * as Lily from '../index';

afterEach(cleanup);

it.each<[string, Component, string]>([
  ['Tooltip', Lily.Tooltip, 'tooltip'],
  ['HoverCard', Lily.HoverCard, 'tooltip'],
  ['Popover', Lily.Popover, 'dialog'],
])('%s passes attributes to the popup', (_name, component, role) => {
  render(component, {
    props: { content: 'Hint' },
    attrs: { id: 'own', class: 'own-class', 'data-testid': 'own' },
    slots: { default: () => h('button', 'Open') },
  });
  const popup = screen.getByTestId('own');
  expect(popup).toHaveAttribute('role', role);
  expect(popup).toHaveAttribute('id', 'own');
  expect(popup).toHaveClass('own-class');
});

it('describes the trigger by the id given to the tooltip', async () => {
  render(Lily.Tooltip, {
    props: { content: 'Hint' },
    attrs: { id: 'own' },
    slots: { default: () => h('button', 'Open') },
  });
  const trigger = screen.getByRole('button', { name: 'Open' });
  await fireEvent.focusIn(trigger);
  expect(trigger).toHaveAttribute('aria-describedby', 'own');
});
