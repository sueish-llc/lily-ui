import { useState, type ReactElement, type ReactNode } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Modal } from '../components/Modal';
import { AlertDialog } from '../components/AlertDialog';
import { Drawer } from '../components/Drawer';
import { Offcanvas } from '../components/Offcanvas';
import { DatePicker } from '../components/DatePicker';
import { Combobox } from '../components/Combobox';
import { CommandPalette } from '../components/CommandPalette';
import { mockLayout } from '../test/layout';

mockLayout();

type DialogProps = { open: boolean; onClose: () => void; children: ReactNode };

function Harness({ dialog }: { dialog: (props: DialogProps) => ReactElement }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)}>open</button>
      <button>behind</button>
      {dialog({ open, onClose: () => setOpen(false), children: <button>inside</button> })}
    </>
  );
}

describe.each<[string, 'dialog' | 'alertdialog', (p: DialogProps) => ReactElement]>([
  ['Modal', 'dialog', (p) => <Modal title="t" {...p} />],
  ['Drawer', 'dialog', (p) => <Drawer title="t" {...p} />],
  ['Offcanvas', 'dialog', (p) => <Offcanvas title="t" {...p} />],
  ['AlertDialog', 'alertdialog', (p) => <AlertDialog title="t" {...p} />],
])('%s keyboard behavior', (_name, role, dialog) => {
  it('moves focus in when opened, keeps Tab inside, and restores focus on Escape', async () => {
    const user = userEvent.setup();
    render(<Harness dialog={dialog} />);
    const opener = screen.getByRole('button', { name: 'open' });
    await user.click(opener);

    const el = await screen.findByRole(role);
    expect(el).toContainElement(document.activeElement as HTMLElement);
    for (let i = 0; i < 4; i++) {
      await user.tab();
      expect(el).toContainElement(document.activeElement as HTMLElement);
    }
    await user.tab({ shift: true });
    expect(el).toContainElement(document.activeElement as HTMLElement);

    await user.keyboard('{Escape}');
    expect(opener).toHaveFocus();
  });
});

it('focuses the dialog itself when it has nothing focusable', async () => {
  render(
    <Modal open onClose={() => {}}>
      text only
    </Modal>,
  );
  await waitFor(() => expect(screen.getByRole('dialog')).toHaveFocus());
});

describe('nested overlays', () => {
  function Nested({ onModalClose, onAlertClose }: Record<'onModalClose' | 'onAlertClose', () => void>) {
    const [modal, setModal] = useState(true);
    const [alert, setAlert] = useState(false);
    return (
      <>
        <Modal
          open={modal}
          onClose={() => {
            onModalClose();
            setModal(false);
          }}
          title="edit"
        >
          <button onClick={() => setAlert(true)}>delete</button>
        </Modal>
        <AlertDialog
          open={alert}
          onClose={() => {
            onAlertClose();
            setAlert(false);
          }}
          title="sure?"
        >
          <button>confirm</button>
        </AlertDialog>
      </>
    );
  }

  it('dismisses only the topmost dialog on Escape, then the one below', async () => {
    const user = userEvent.setup();
    const onModalClose = vi.fn();
    const onAlertClose = vi.fn();
    render(<Nested onModalClose={onModalClose} onAlertClose={onAlertClose} />);
    await user.click(await screen.findByRole('button', { name: 'delete' }));

    await user.keyboard('{Escape}');
    expect(onAlertClose).toHaveBeenCalledTimes(1);
    expect(onModalClose).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'delete' })).toHaveFocus();

    await user.keyboard('{Escape}');
    expect(onModalClose).toHaveBeenCalledTimes(1);
  });

  it('keeps the dialog below open when the top one is clicked', async () => {
    const user = userEvent.setup();
    const onModalClose = vi.fn();
    render(<Nested onModalClose={onModalClose} onAlertClose={() => {}} />);
    await user.click(await screen.findByRole('button', { name: 'delete' }));
    await user.click(screen.getByRole('button', { name: 'confirm' }));
    await user.click(screen.getByRole('alertdialog').parentElement!);
    expect(onModalClose).not.toHaveBeenCalled();
  });

  it('closes a DatePicker popup, not the Modal around it', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <Modal open onClose={onClose} title="t">
        <DatePicker />
      </Modal>,
    );
    const toggle = await screen.findByRole('button', { name: 'Choose date' });
    await user.click(toggle);
    await user.keyboard('{Escape}');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(toggle).toHaveFocus();
    expect(onClose).not.toHaveBeenCalled();
    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('closes a Combobox list, not the Modal around it, even when focused on open', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <Modal open onClose={onClose}>
        <Combobox aria-label="c" options={[{ value: 'a', label: 'A' }]} />
      </Modal>,
    );
    const input = await screen.findByRole('combobox');
    await waitFor(() => expect(input).toHaveAttribute('aria-expanded', 'true'));
    await user.keyboard('{Escape}');
    expect(input).toHaveAttribute('aria-expanded', 'false');
    expect(onClose).not.toHaveBeenCalled();
  });

  it('closes a CommandPalette, not the Modal beneath it', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const onOpenChange = vi.fn();
    const ui = (open: boolean) => (
      <>
        <Modal open onClose={onClose} title="t">
          x
        </Modal>
        <CommandPalette open={open} onOpenChange={onOpenChange} items={[]} onSelect={() => {}} />
      </>
    );
    const { rerender } = render(ui(false));
    rerender(ui(true));
    await user.keyboard('{Escape}');
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(onClose).not.toHaveBeenCalled();
  });

  it('ignores the Escape that cancels an IME composition', () => {
    const onClose = vi.fn();
    render(
      <Modal open onClose={onClose} title="t">
        x
      </Modal>,
    );
    fireEvent.keyDown(document.body, { key: 'Escape', isComposing: true });
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.keyDown(document.body, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
