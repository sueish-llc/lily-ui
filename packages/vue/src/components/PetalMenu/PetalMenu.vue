<script lang="ts">
import type { Component } from 'vue';

export interface PetalMenuItem {
  /** Text on the petal. Keep it to one or two short words. */
  label: string;
  /** Decorative icon above the text: a glyph or a component. */
  icon?: string | Component;
  /** Makes the petal a link. */
  href?: string;
  disabled?: boolean;
}
</script>

<script setup lang="ts">
import { ref, useId, watch } from 'vue';
import { useDismiss } from '../../composables/interactions';
import { keepPetalsInView } from '../../utils/petalMenu';

/**
 * PetalMenu — a round button that opens into a flower with one action on each
 * petal. Near an edge of the window the flower moves inward as it opens.
 *
 * The button is a disclosure (`aria-expanded`) followed by a list, so Tab walks
 * through the petals. Escape, a click outside or moving focus away closes it.
 * Choosing a petal emits `select` with the item and its index.
 *
 * @example
 * ```vue
 * <PetalMenu label="Create" :items="[{ label: 'Photo', icon: '📷' }]" @select="create" />
 * ```
 */
defineProps<{
  /** Accessible name of the round button. */
  label: string;
  /** Two to six actions, clockwise from the top. */
  items: PetalMenuItem[];
}>();
const emit = defineEmits<{ select: [item: PetalMenuItem, index: number] }>();

const CLASS = 'lily-petal-menu';
const PETAL = 'M50 150C30 128 3 96 3 60C3 30 28 12 50 1C72 12 97 30 97 60C97 96 70 128 50 150Z';

const root = ref<HTMLDivElement | null>(null);
const toggle = ref<HTMLButtonElement | null>(null);
const open = ref(false);
const listId = useId();

watch(open, (next) => keepPetalsInView(root.value, next));
useDismiss(root, open, (reason) => {
  open.value = false;
  if (reason === 'escape') toggle.value?.focus();
});

function choose(item: PetalMenuItem, index: number): void {
  open.value = false;
  // Before `select`, whose handler may move focus somewhere else.
  if (!item.href) toggle.value?.focus();
  emit('select', item, index);
}

function onFocusout(event: FocusEvent): void {
  const next = event.relatedTarget as Node | null;
  if (next && !root.value?.contains(next)) open.value = false;
}
</script>

<template>
  <div
    ref="root"
    :class="CLASS"
    :data-state="open ? 'open' : 'closed'"
    :data-count="items.length"
    @focusout="onFocusout"
  >
    <div :class="`${CLASS}__flower`">
      <button
        ref="toggle"
        type="button"
        :class="`${CLASS}__toggle`"
        :aria-label="label"
        :aria-expanded="open"
        :aria-controls="listId"
        @click="open = !open"
      >
        <svg :class="`${CLASS}__plus`" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 5v14M5 12h14" />
        </svg>
      </button>
      <ul :id="listId" :class="`${CLASS}__list`" :aria-label="label">
        <li v-for="(item, index) in items" :key="index" :class="`${CLASS}__item`">
          <svg :class="`${CLASS}__petal`" viewBox="0 0 100 150" aria-hidden="true">
            <path :d="PETAL" />
          </svg>
          <component
            :is="item.href && !item.disabled ? 'a' : 'button'"
            :type="item.href && !item.disabled ? undefined : 'button'"
            :href="item.disabled ? undefined : item.href"
            :disabled="item.disabled || undefined"
            :class="`${CLASS}__action`"
            @click="choose(item, index)"
          >
            <span v-if="item.icon" :class="`${CLASS}__icon`" aria-hidden="true">
              <template v-if="typeof item.icon === 'string'">{{ item.icon }}</template>
              <component :is="item.icon" v-else />
            </span>
            {{ item.label }}
          </component>
        </li>
      </ul>
    </div>
  </div>
</template>
