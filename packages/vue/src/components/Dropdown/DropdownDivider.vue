<script lang="ts">
// no type exports needed for DropdownDivider
</script>

<script setup lang="ts">
import { useNamingAttrs } from '../../composables/field';
import { cx } from '../../utils/cx';

/**
 * DropdownDivider — a visual separator between menu items. Use inside a
 * {@link Dropdown}.
 */

defineOptions({ inheritAttrs: false });
const { naming, others } = useNamingAttrs();
const CLASS = 'lily-dropdown';
</script>

<template>
  <li role="none" v-bind="others">
    <hr :class="cx(`${CLASS}__divider`)" v-bind="naming" />
  </li>
</template>
