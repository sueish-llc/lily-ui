<script lang="ts">
// no type exports needed for Dropdown
</script>

<script setup lang="ts">
import { nextTick, ref } from 'vue';
import { cx } from '../../utils/cx';
import { useDismiss } from '../../composables/interactions';

/**
 * Dropdown — a toggleable menu anchored to a trigger button.
 *
 * The trigger exposes `aria-haspopup="menu"` and `aria-expanded`; the menu uses
 * `role="menu"` with `role="menuitem"` children (use `DropdownItem` /
 * `DropdownDivider`). Closes on Escape, an outside click, or choosing an item.
 * Bind open state with `v-model:open`.
 *
 * Keyboard: Enter, Space or Down opens the menu on the first item and Up on the
 * last; Up/Down move between items (wrapping), Home/End jump to the ends, and
 * Escape or Tab closes the menu and returns focus to the trigger.
 *
 * @example
 * ```vue
 * <Dropdown trigger="Options">
 *   <DropdownItem @click="…">Edit</DropdownItem>
 *   <DropdownDivider />
 *   <DropdownItem @click="…">Delete</DropdownItem>
 * </Dropdown>
 * ```
 */
withDefaults(
  defineProps<{
    /**
     * The trigger button's label, shown with the outline button look. The
     * `#trigger` slot replaces it with unstyled content; don't put a `Button`
     * there, as the trigger is already a `<button>`.
     */
    trigger?: string;
    /** Align the menu to the end (right) edge. */
    alignEnd?: boolean;
  }>(),
  { alignEnd: false },
);

/** Open state; bind with `v-model:open`. */
const open = defineModel<boolean>('open', { default: false });

const rootRef = ref<HTMLDivElement | null>(null);
const triggerRef = ref<HTMLButtonElement | null>(null);
const menuRef = ref<HTMLUListElement | null>(null);
const CLASS = 'lily-dropdown';
const TRIGGER_CLASS = 'lily-button lily-button--outline lily-button--md';
const ITEM_SELECTOR = '[role="menuitem"]:not(:disabled):not([aria-disabled="true"])';

useDismiss(rootRef, open, (reason) => {
  if (reason === 'escape') closeToTrigger();
  else open.value = false;
});

const items = () =>
  Array.from(menuRef.value?.querySelectorAll<HTMLElement>(ITEM_SELECTOR) ?? []);

const focusEdge = (edge: 'first' | 'last') => items().at(edge === 'first' ? 0 : -1)?.focus();

async function openAt(edge: 'first' | 'last') {
  open.value = true;
  await nextTick();
  if (open.value) focusEdge(edge);
}

function closeToTrigger() {
  open.value = false;
  triggerRef.value?.focus();
}

function onTriggerClick() {
  if (open.value) open.value = false;
  else void openAt('first');
}

function onTriggerKeydown(e: KeyboardEvent) {
  if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
  e.preventDefault();
  void openAt(e.key === 'ArrowDown' ? 'first' : 'last');
}

function onMenuKeydown(e: KeyboardEvent) {
  const list = items();
  const current = list.indexOf(document.activeElement as HTMLElement);
  switch (e.key) {
    case 'ArrowDown':
      list[(current + 1) % list.length]?.focus();
      break;
    case 'ArrowUp':
      list.at(current <= 0 ? -1 : current - 1)?.focus();
      break;
    case 'Home':
      focusEdge('first');
      break;
    case 'End':
      focusEdge('last');
      break;
    case 'Tab':
      // Menus are not part of the page tab sequence.
      closeToTrigger();
      break;
    default:
      return;
  }
  e.preventDefault();
}

function onMenuClick(e: MouseEvent) {
  if ((e.target as Element).closest(ITEM_SELECTOR)) closeToTrigger();
}
</script>

<template>
  <div ref="rootRef" :class="cx(CLASS)">
    <button
      ref="triggerRef"
      type="button"
      :class="$slots.trigger ? undefined : TRIGGER_CLASS"
      :data-status="$slots.trigger ? undefined : 'neutral'"
      aria-haspopup="menu"
      :aria-expanded="open"
      @click="onTriggerClick"
      @keydown="onTriggerKeydown"
    >
      <slot name="trigger">{{ trigger }}</slot>
    </button>
    <ul
      ref="menuRef"
      :class="cx(`${CLASS}__menu`, alignEnd && `${CLASS}__menu--end`, 'lily-animate', 'lily-animate--fade-in', 'lily-animate--snappy')"
      role="menu"
      :hidden="!open"
      @keydown="onMenuKeydown"
      @click="onMenuClick"
    >
      <slot />
    </ul>
  </div>
</template>
