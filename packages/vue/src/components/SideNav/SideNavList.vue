<script setup lang="ts">
import type { SideNavItem } from './SideNav.vue';
import SideNavLabel from './SideNavLabel.vue';

/** Internal: one level of a SideNav. Renders itself for groups. */
defineOptions({ name: 'SideNavList' });
defineProps<{ items: SideNavItem[]; baseId: string }>();
defineSlots<{
  link?: (props: { item: SideNavItem; linkProps: Record<string, unknown> }) => unknown;
}>();

const CLASS = 'lily-side-nav';
const linkProps = (item: SideNavItem) => ({
  href: item.href,
  class: `${CLASS}__link`,
  'aria-current': item.current ? ('page' as const) : undefined,
});
</script>

<template>
  <ul :class="`${CLASS}__list`">
    <template v-for="(item, index) in items" :key="index">
      <li v-if="item.items" :class="`${CLASS}__group`">
        <span :id="`${baseId}-${index}`" :class="`${CLASS}__heading`">
          <SideNavLabel :item="item" />
        </span>
        <SideNavList
          :items="item.items"
          :base-id="`${baseId}-${index}`"
          :aria-labelledby="`${baseId}-${index}`"
        >
          <template v-if="$slots.link" #link="slotProps">
            <slot name="link" v-bind="slotProps" />
          </template>
        </SideNavList>
      </li>
      <li v-else>
        <slot name="link" :item="item" :link-props="linkProps(item)">
          <a v-bind="linkProps(item)"><SideNavLabel :item="item" /></a>
        </slot>
      </li>
    </template>
  </ul>
</template>
