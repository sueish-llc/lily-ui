<script lang="ts">
import type { Component } from 'vue';

export interface SideNavItem {
  /** Visible label. */
  label: string;
  /** Link target. Omit it for a group. */
  href?: string;
  /** Marks the page the user is on. */
  current?: boolean;
  /** Decorative icon before the label: a glyph or a component. */
  icon?: string | Component;
  /** Links in this group. The label becomes the group heading. */
  items?: SideNavItem[];
}
</script>

<script setup lang="ts">
import { useLocale } from '../../composables/locale';
import { useId } from 'vue';
import SideNavList from './SideNavList.vue';

/**
 * SideNav — a vertical list of page links, optionally in groups.
 *
 * Mark the current page with `current`. It gets `aria-current="page"` and a bar
 * at the start edge, so the state doesn't depend on color alone. Use the
 * `#link` slot to render links with a router's component.
 *
 * @example
 * ```vue
 * <SideNav :items="items">
 *   <template #link="{ item, linkProps }">
 *     <RouterLink v-bind="linkProps" :to="item.href ?? ''">{{ item.label }}</RouterLink>
 *   </template>
 * </SideNav>
 * ```
 */
withDefaults(
  defineProps<{
    /** Links, or groups of links, in display order. */
    items: SideNavItem[];
    /** Accessible label for the nav landmark. */
    label?: string;
  }>(),
  { label: undefined },
);
const { messages } = useLocale();
defineSlots<{
  link?: (props: { item: SideNavItem; linkProps: Record<string, unknown> }) => unknown;
}>();

const baseId = useId();
</script>

<template>
  <nav :aria-label="label ?? messages.mainNavigation" class="lily-side-nav">
    <SideNavList :items="items" :base-id="baseId">
      <template v-if="$slots.link" #link="slotProps"><slot name="link" v-bind="slotProps" /></template>
    </SideNavList>
  </nav>
</template>
