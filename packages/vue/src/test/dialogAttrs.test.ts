import { afterEach, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/vue';
import type { Component } from 'vue';
import * as Lily from '../index';

afterEach(cleanup);

it.each<[string, Component, Record<string, unknown>]>([
  ['Modal', Lily.Modal, {}],
  ['Drawer', Lily.Drawer, {}],
  ['permanent Drawer', Lily.Drawer, { variant: 'permanent' }],
  ['Offcanvas', Lily.Offcanvas, {}],
  ['AlertDialog', Lily.AlertDialog, { title: 'Title' }],
  ['CommandPalette', Lily.CommandPalette, { items: [] }],
])('%s passes attributes to the dialog', (_name, component, props) => {
  render(component, {
    props: { open: true, ...props },
    attrs: { 'aria-label': 'Settings', 'data-testid': 'own', class: 'own-class' },
  });
  const dialog = screen.getByTestId('own');
  expect(dialog).toHaveClass('own-class');
  expect(dialog).toHaveAttribute('aria-label', 'Settings');
  if (props.variant !== 'permanent') expect(dialog).toHaveAttribute('aria-modal', 'true');
});
