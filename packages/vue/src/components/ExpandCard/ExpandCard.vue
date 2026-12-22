<script setup lang="ts">
import { useLocale } from '../../composables/locale';
import { nextTick, ref, useId } from 'vue';
import { useDismiss, useFocusTrap, useScrollLock } from '../../composables/interactions';
import { expandMorph } from '../../utils/expandMorph';
import CloseButton from '../CloseButton/CloseButton.vue';

/**
 * ExpandCard — a card that grows from its place into a dialog with the details,
 * and shrinks back when closed.
 *
 * The whole card is clickable, but the title holds the only button. The dialog
 * traps focus and closes with Escape, the close button or a click outside;
 * focus returns to the card. With reduced motion it opens at once.
 *
 * Slots: `default` (details, shown only in the dialog), `media` (rendered in
 * the card and in the dialog), `title` and `summary`.
 *
 * @example
 * ```vue
 * <ExpandCard title="Sasayuri" summary="A pale pink lily">
 *   <template #media><img src="…" alt="" /></template>
 *   Its leaves look like bamboo grass.
 * </ExpandCard>
 * ```
 */
defineOptions({ inheritAttrs: false });
withDefaults(
  defineProps<{
    /** Heading of the card, and the accessible name of the dialog. */
    title?: string;
    /** Short text on the card, repeated at the top of the dialog. */
    summary?: string;
    /** Heading level of the card title. */
    headingLevel?: 2 | 3 | 4 | 5 | 6;
    /** Accessible name of the close button. */
    closeLabel?: string;
  }>(),
  { title: undefined, summary: undefined, headingLevel: 3, closeLabel: undefined },
);
const { messages } = useLocale();

const CLASS = 'lily-expand-card';
const titleId = useId();
const card = ref<HTMLElement | null>(null);
const dialog = ref<HTMLDivElement | null>(null);
const open = ref(false);

function show(): void {
  expandMorph(
    card.value,
    () => dialog.value,
    () => {
      open.value = true;
      return nextTick();
    },
  );
}

function hide(): void {
  expandMorph(
    dialog.value,
    () => card.value,
    () => {
      open.value = false;
      return nextTick();
    },
  );
}

useDismiss(dialog, open, hide);
useScrollLock(open);
useFocusTrap(dialog, open);
</script>

<template>
  <article ref="card" v-bind="$attrs" :class="CLASS" :data-state="open ? 'open' : 'closed'">
    <div v-if="$slots.media" :class="`${CLASS}__media`"><slot name="media" /></div>
    <div :class="`${CLASS}__content`">
      <component :is="`h${headingLevel}`" :class="`${CLASS}__title`">
        <button
          type="button"
          :class="`${CLASS}__trigger`"
          aria-haspopup="dialog"
          :aria-expanded="open"
          @click="show"
        >
          <slot name="title">{{ title }}</slot>
        </button>
      </component>
      <p v-if="summary || $slots.summary" :class="`${CLASS}__summary`">
        <slot name="summary">{{ summary }}</slot>
      </p>
    </div>
  </article>
  <Teleport v-if="open" to="body">
    <div class="lily-backdrop">
      <div
        ref="dialog"
        role="dialog"
        aria-modal="true"
        :aria-labelledby="titleId"
        :class="`${CLASS}__dialog`"
      >
        <div :class="`${CLASS}__close`"><CloseButton :label="closeLabel ?? messages.close" @click="hide" /></div>
        <div v-if="$slots.media" :class="`${CLASS}__media`"><slot name="media" /></div>
        <div :class="`${CLASS}__content`">
          <h2 :id="titleId" :class="`${CLASS}__title`"><slot name="title">{{ title }}</slot></h2>
          <p v-if="summary || $slots.summary" :class="`${CLASS}__summary`">
            <slot name="summary">{{ summary }}</slot>
          </p>
          <div :class="`${CLASS}__details`"><slot /></div>
        </div>
      </div>
    </div>
  </Teleport>
</template>
