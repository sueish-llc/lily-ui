'use client';

import { useEffect, useRef, type RefObject } from 'react';
import { pushDismissLayer, type DismissReason } from '../utils/dismissLayers';

/**
 * Call `onDismiss` when the user presses Escape or clicks/taps outside `ref`,
 * while `active`. Used by overlays (Dropdown, Popover, Modal, Offcanvas…).
 *
 * Open overlays form a stack: Escape dismisses only the topmost one, and clicks
 * do not reach overlays beneath an open modal. `onDismiss` receives the reason,
 * so a popup can return focus to its trigger on Escape but not on a click.
 */
export function useDismiss(
  ref: RefObject<HTMLElement | null>,
  active: boolean,
  onDismiss: (reason: DismissReason) => void,
  options: { escape?: boolean; outsideClick?: boolean } = {},
) {
  // Read the latest callback/options from a ref. Re-registering whenever an
  // inline `onDismiss` changes would move the layer to the top of the stack.
  const latest = useRef({ onDismiss, options });
  useEffect(() => {
    latest.current = { onDismiss, options };
  });

  useEffect(() => {
    if (!active) return;
    return pushDismissLayer({
      node: () => ref.current,
      escape: () => latest.current.options.escape ?? true,
      outsideClick: () => latest.current.options.outsideClick ?? true,
      dismiss: (reason) => latest.current.onDismiss(reason),
    });
  }, [ref, active]);
}
