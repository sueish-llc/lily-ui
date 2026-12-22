<script setup lang="ts">
import { useLocale } from '../../composables/locale';
import { ref, useId, watch } from 'vue';
import { cx } from '../../utils/cx';
import { isPlainClick } from '../../utils/focusTarget';
import { useDismiss, useFocusTrap, useScrollLock } from '../../composables/interactions';
import CloseButton from '../CloseButton/CloseButton.vue';
import SkipLink from '../SkipLink/SkipLink.vue';

/**
 * AppShell — the frame of an app screen: sidebar, header and main content.
 *
 * On wide screens the sidebar stays beside the content. On narrow screens it is
 * hidden, and a button in the header opens it as a dialog that closes on
 * Escape, a click outside, or following a link. A skip link comes first.
 *
 * Use it once per page: it renders the page's `<header>` and `<main>`.
 *
 * @example
 * ```vue
 * <AppShell>
 *   <template #header><strong>Lily</strong></template>
 *   <template #sidebar><SideNav :items="items" /></template>
 *   <Heading :level="1">ダッシュボード</Heading>
 * </AppShell>
 * ```
 */
withDefaults(
  defineProps<{
    /** `id` of the `<main>` element, the target of the skip link. */
    mainId?: string;
    /** Accessible name of the sidebar while it is open as a dialog. */
    sidebarLabel?: string;
    /** Accessible label for the button that opens the sidebar. */
    openLabel?: string;
    /** Accessible label for the button that closes the sidebar. */
    closeLabel?: string;
    /** Text of the skip link. */
    skipLabel?: string;
  }>(),
  {
    mainId: 'main',
    sidebarLabel: undefined,
    openLabel: undefined,
    closeLabel: undefined,
    skipLabel: undefined,
  },
);
const { messages } = useLocale();
defineSlots<{ default?: () => unknown; header?: () => unknown; sidebar?: () => unknown }>();

const CLASS = 'lily-app-shell';
/** Matches the `lg` breakpoint in the stylesheet. */
const WIDE = '(min-width: 992px)';

const sidebarId = useId();
const sidebar = ref<HTMLElement | null>(null);
const open = ref(false);
const close = () => {
  open.value = false;
};

useDismiss(sidebar, open, close);
useFocusTrap(sidebar, open);
useScrollLock(open);

function onSidebarClick(event: MouseEvent): void {
  if (isPlainClick(event) && (event.target as Element).closest('a[href]')) close();
}

// The sidebar is no longer a dialog once there is room beside the content.
watch(open, (isOpen, _was, onCleanup) => {
  if (!isOpen || typeof window.matchMedia !== 'function') return;
  const wide = window.matchMedia(WIDE);
  const onChange = () => {
    if (wide.matches) close();
  };
  wide.addEventListener?.('change', onChange);
  onCleanup(() => wide.removeEventListener?.('change', onChange));
});
</script>

<template>
  <div :class="CLASS" :data-open="open">
    <SkipLink :href="`#${mainId}`">{{ skipLabel ?? messages.skipToContent }}</SkipLink>
    <div :class="`${CLASS}__backdrop`" />
    <div
      :id="sidebarId"
      ref="sidebar"
      :class="`${CLASS}__sidebar`"
      :role="open ? 'dialog' : undefined"
      :aria-modal="open || undefined"
      :aria-label="open ? (sidebarLabel ?? messages.menu) : undefined"
      @click="onSidebarClick"
    >
      <CloseButton :class="`${CLASS}__close`" :label="closeLabel ?? messages.closeMenu" @click="close" />
      <slot name="sidebar" />
    </div>
    <header :class="cx(`${CLASS}__header`, !$slots.header && `${CLASS}__header--empty`)">
      <button
        type="button"
        :class="`${CLASS}__toggle`"
        :aria-label="openLabel ?? messages.openMenu"
        :aria-expanded="open"
        :aria-controls="sidebarId"
        @click="open = true"
      >
        <span aria-hidden="true">&#9776;</span>
      </button>
      <slot name="header" />
    </header>
    <main :id="mainId" :class="`${CLASS}__main`"><slot /></main>
  </div>
</template>
