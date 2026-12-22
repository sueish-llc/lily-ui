<script setup lang="ts">
import { useLocale } from '../../composables/locale';
import { ref, computed, useId, watchEffect } from 'vue';
import { cx } from '../../utils/cx';
import { focusNavToggle, watchNavMenu } from '../../utils/navMenu';
import { useDismiss } from '../../composables/interactions';

const CLASS = 'lily-navbar';

/**
 * Navbar — responsive top navigation. Collapses to a toggle on small screens.
 *
 * Renders a `<nav>` landmark; the toggle exposes `aria-expanded` +
 * `aria-controls` for the collapsible region. Following a link or pressing
 * Escape closes it and moves focus to the toggle. It also closes on a press
 * outside, and when Tab moves focus out of the navbar. Bind open state with
 * `v-model:open`. Brand can be supplied via the `brand` prop (string) or via the
 * `#brand` slot.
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

/** Open state of the menu on small screens; bind with `v-model:open`. */
const open = defineModel<boolean>('open', { default: false });
const navEl = ref<HTMLElement | null>(null);
const collapseEl = ref<HTMLDivElement | null>(null);
const toggleEl = ref<HTMLButtonElement | null>(null);

useDismiss(
  navEl,
  open,
  () => {
    focusNavToggle({ nav: navEl.value!, toggle: toggleEl.value! });
    open.value = false;
  },
  { outsideClick: false },
);

watchEffect(
  (onCleanup) => {
    const [nav, toggle, menu] = [navEl.value, toggleEl.value, collapseEl.value];
    if (!open.value || !nav || !toggle || !menu) return;
    onCleanup(watchNavMenu({ nav, toggle, menu }, () => (open.value = false)));
  },
  { flush: 'post' },
);

/** Stable id linking the toggle to the collapsible region. */
const collapseId = useId();

const collapseClass = computed(() =>
  cx(`${CLASS}__collapse`, open.value && `${CLASS}__collapse--open`),
);
</script>

<template>
  <nav ref="navEl" :aria-label="label ?? messages.mainNavigation" :class="cx(CLASS)">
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
    <div :id="collapseId" ref="collapseEl" :class="collapseClass">
      <slot />
    </div>
  </nav>
</template>
