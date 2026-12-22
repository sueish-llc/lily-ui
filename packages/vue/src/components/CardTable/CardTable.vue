<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useSlots } from 'vue';
import { useLocale } from '../../composables/locale';
import { createCardTable, type CardTableController } from '../../utils/cardTable';
import { flattenSlot } from '../../utils/flattenSlot';

/**
 * CardTable — cards spread out on a table, to be picked up, thrown and pushed
 * into each other. "Shuffle" cuts and mixes them and leaves one on top, and
 * "Line up" puts them in rows. Each element in the default slot is one card.
 *
 * Where a card lies has no meaning: the reading order never changes, and lining
 * up shows every card without dragging. Say in text what `shuffle` picked.
 * With reduced motion the cards start in rows and change places at once.
 *
 * @example
 * ```vue
 * <CardTable label="Photos" @shuffle="(index) => (picked = photos[index])">
 *   <img v-for="photo in photos" :key="photo.src" v-bind="photo" />
 * </CardTable>
 * ```
 */
withDefaults(
  defineProps<{
    /** Accessible name of the group. */
    label?: string;
    /** Text of the button that shuffles the cards. */
    shuffleLabel?: string;
    /** Text of the button that puts the cards back in rows. */
    tidyLabel?: string;
  }>(),
  { label: undefined, shuffleLabel: undefined, tidyLabel: undefined },
);
const { messages } = useLocale();
/** `shuffle` carries the index of the card that ends up on top. */
const emit = defineEmits<{ shuffle: [index: number] }>();

const CLASS = 'lily-card-table';
const slots = useSlots();
const list = ref<HTMLUListElement | null>(null);
let table: CardTableController | null = null;

onMounted(() => {
  table = createCardTable(list.value!, (index) => emit('shuffle', index));
});
onBeforeUnmount(() => table?.destroy());
</script>

<template>
  <div :class="CLASS" role="group" :aria-label="label ?? messages.cards">
    <ul ref="list" :class="`${CLASS}__list`">
      <li v-for="(card, i) in flattenSlot(slots.default?.() ?? [])" :key="i" :class="`${CLASS}__card`">
        <component :is="card" />
      </li>
    </ul>
    <div :class="`${CLASS}__controls`">
      <button type="button" :class="`${CLASS}__button`" @click="table?.shuffle()">
        {{ shuffleLabel ?? messages.shuffleCards }}
      </button>
      <button type="button" :class="`${CLASS}__button`" @click="table?.tidy()">{{ tidyLabel ?? messages.tidyCards }}</button>
    </div>
  </div>
</template>
