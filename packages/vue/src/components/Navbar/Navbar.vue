<script setup lang="ts">
import { useLocale } from '../../composables/locale';
import { ref, computed, useId } from 'vue';
import { cx } from '../../utils/cx';
import { isPlainClick } from '../../utils/focusTarget';

const CLASS = 'lily-navbar';

/**
 * Navbar — responsive top navigation. Collapses to a toggle on small screens.
 *
 * Renders a `<nav>` landmark; the toggle exposes `aria-expanded` +
 * `aria-controls` for the collapsible region. Following a link closes it and
 * moves focus to the toggle. Brand can be supplied via the `brand` prop (string)
 * or via the `#brand` slot.
 *
 * @example
 * ```vue
 * <Navbar brand="Lily">
 *   <a href="/docs">Docs</a>
 *   <a href="/about">About</a>
 * </Navbar>
 * ```
 */
withDefaults(
  defineProps<{
    /** Brand/logo text or link text (use the `#brand` slot for rich content). */
    brand?: string;
    /** href for the brand. */
    brandHref?: string;
    /** Accessible label for the nav landmark. */
    label?: string;
    /** Label for the mobile toggle button. */
    toggleLabel?: string;
  }>(),
  {
    brandHref: '#',
    label: undefined,
    toggleLabel: undefined,
  },
);
const { messages } = useLocale();

/** Internal open state for the collapsible region. */
const open = ref(false);
const toggleEl = ref<HTMLButtonElement | null>(null);

/** The page may stay the same after a link (an anchor, a client-side router). */
function onCollapseClick(event: MouseEvent): void {
  if (!open.value || !isPlainClick(event)) return;
  if (!(event.target as Element).closest('a[href]')) return;
  // The link is about to be hidden, which would drop focus.
  toggleEl.value?.focus();
  open.value = false;
}

/** Stable id linking the toggle to the collapsible region. */
const collapseId = useId();

const collapseClass = computed(() =>
  cx(`${CLASS}__collapse`, open.value && `${CLASS}__collapse--open`),
);
</script>

<template>
  <nav :aria-label="label ?? messages.mainNavigation" :class="cx(CLASS)">
    <a v-if="brand || $slots.brand" :class="`${CLASS}__brand`" :href="brandHref">
      <slot name="brand">{{ brand }}</slot>
    </a>
    <button
      ref="toggleEl"
      type="button"
      :class="`${CLASS}__toggle`"
      :aria-expanded="open"
      :aria-controls="collapseId"
      :aria-label="toggleLabel ?? messages.toggleNavigation"
      @click="open = !open"
    >
      <span aria-hidden="true">&#9776;</span>
    </button>
    <div :id="collapseId" :class="collapseClass" @click="onCollapseClick">
      <slot />
    </div>
  </nav>
</template>
