<script setup lang="ts">
import type { SideNavItem } from './SideNav.vue';

/** Internal: the icon and text of a SideNav link or group heading. */
defineProps<{ item: SideNavItem }>();
</script>

<template>
  <span v-if="item.icon" class="lily-side-nav__icon" aria-hidden="true">
    <template v-if="typeof item.icon === 'string'">{{ item.icon }}</template>
    <component :is="item.icon" v-else />
  </span>
  {{ item.label }}
</template>
