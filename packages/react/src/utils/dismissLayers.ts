/**
 * Shared stack of open dismissible layers (Dropdown, Popover, Modal, …).
 *
 * Every open overlay registers one layer. Keeping them in a single stack is
 * what makes nesting work: Escape reaches only the topmost layer, and a click
 * never falls through a modal layer to whatever is open underneath it.
 */

/** Why a layer is being dismissed. */
export type DismissReason = 'escape' | 'outside';

export interface DismissLayer {
  /** The layer's root element; clicks inside it never dismiss it. */
  node: () => HTMLElement | null;
  /** Whether Escape dismisses it. If not, Escape is still not passed below. */
  escape: () => boolean;
  /** Whether a click outside dismisses it. */
  outsideClick: () => boolean;
  dismiss: (reason: DismissReason) => void;
}

const layers: DismissLayer[] = [];

function onKeyDown(e: KeyboardEvent): void {
  // Escape during IME composition cancels the conversion, not the overlay.
  if (e.key !== 'Escape' || e.isComposing) return;
  const top = layers[layers.length - 1];
  if (top?.escape()) top.dismiss('escape');
}

function onPointerDown(e: PointerEvent): void {
  const target = e.target as Node;
  // Iterate over a copy: dismissing a layer may unregister it synchronously.
  for (const layer of [...layers].reverse()) {
    const node = layer.node();
    if (!node) continue;
    if (node.contains(target)) return;
    const modal = node.getAttribute('aria-modal') === 'true';
    if (layer.outsideClick()) layer.dismiss('outside');
    if (modal) return;
  }
}

/** Put a layer on top of the stack. Returns a function that removes it. */
export function pushDismissLayer(layer: DismissLayer): () => void {
  if (layers.length === 0) {
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown, true);
  }
  layers.push(layer);
  return () => {
    const index = layers.indexOf(layer);
    if (index === -1) return;
    layers.splice(index, 1);
    if (layers.length === 0) {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown, true);
    }
  };
}
