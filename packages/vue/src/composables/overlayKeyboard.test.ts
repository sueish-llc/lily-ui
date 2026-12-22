import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/vue';
import { defineComponent, h, ref, type Component } from 'vue';
import Modal from '../components/Modal/Modal.vue';
import AlertDialog from '../components/AlertDialog/AlertDialog.vue';
import Drawer from '../components/Drawer/Drawer.vue';
import Offcanvas from '../components/Offcanvas/Offcanvas.vue';
import DatePicker from '../components/DatePicker/DatePicker.vue';
import { mockLayout } from '../test/layout';

mockLayout();
afterEach(cleanup);

const escape = () => fireEvent.keyDown(document.activeElement!, { key: 'Escape' });

describe.each<[string, Component]>([
  ['Modal', Modal],
  ['Drawer', Drawer],
  ['Offcanvas', Offcanvas],
  ['AlertDialog', AlertDialog],
])('%s', (_name, dialog) => {
  it('moves focus in when opened and restores it on Escape', async () => {
    render(
      defineComponent(() => {
        const open = ref(false);
        return () => [
          h('button', { onClick: () => (open.value = true) }, 'open'),
          h(dialog, { open: open.value, title: 't', onClose: () => (open.value = false) }, () =>
            h('button', 'inside'),
          ),
        ];
      }),
    );
    const opener = screen.getByRole('button', { name: 'open' });
    opener.focus();
    await fireEvent.click(opener);
    await waitFor(() =>
      expect(document.querySelector('[aria-modal="true"]')?.contains(document.activeElement)).toBe(true),
    );
    await escape();
    expect(document.activeElement).toBe(opener);
  });
});

describe('nested overlays', () => {
  it('sends Escape and clicks to the topmost dialog only', async () => {
    const onModal = vi.fn();
    const alert = ref(false);
    const onAlert = vi.fn(() => (alert.value = false));
    render(
      defineComponent(() => () => [
        h(Modal, { open: true, title: 'edit', onClose: onModal }, () => 'x'),
        h(AlertDialog, { open: alert.value, title: 'sure?', onClose: onAlert }, () =>
          h('button', 'confirm'),
        ),
      ]),
    );
    alert.value = true;
    const confirm = await screen.findByRole('button', { name: 'confirm' });
    await fireEvent(confirm, new MouseEvent('pointerdown', { bubbles: true }));
    expect(onModal).not.toHaveBeenCalled();
    await escape();
    expect(onAlert).toHaveBeenCalledTimes(1);
    expect(onModal).not.toHaveBeenCalled();
    await escape();
    expect(onModal).toHaveBeenCalledTimes(1);
  });

  it('closes a DatePicker popup, not the Modal around it', async () => {
    const onClose = vi.fn();
    render(Modal, { props: { open: true, title: 't', onClose }, slots: { default: () => h(DatePicker) } });
    const toggle = await waitFor(() => document.querySelector<HTMLElement>('.lily-datepicker__toggle')!);
    await fireEvent.click(toggle);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    await escape();
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(toggle);
    expect(onClose).not.toHaveBeenCalled();
  });
});
