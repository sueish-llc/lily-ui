<script lang="ts">
export interface ErrorSummaryItem {
  /** What is wrong. Use the same text as the message next to the field. */
  message: string;
  /** `id` of the field to fix. Without it, the message is plain text. */
  targetId?: string;
}
</script>

<script setup lang="ts">
import { useLocale } from '../../composables/locale';
import { computed, ref, useId, watch } from 'vue';
import { focusField, isPlainClick } from '../../utils/focusTarget';

/**
 * ErrorSummary — lists every error in a form, each linking to its field.
 *
 * Place it above the form and render it after a failed submit. It takes focus
 * when errors first appear. To bring focus back after another failed submit,
 * call the exposed `focus()`.
 *
 * @example
 * ```vue
 * <ErrorSummary title="入力内容を確認してください" :errors="errors" />
 * ```
 */
const props = withDefaults(
  defineProps<{
    /** Errors in the order the fields appear. Nothing renders when empty. */
    errors: ErrorSummaryItem[];
    /** Heading text. */
    title?: string;
    /** Heading level that fits the page outline. */
    headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
    /** Move focus here when errors appear, so they are announced. */
    focusOnShow?: boolean;
  }>(),
  { title: undefined, headingLevel: 2, focusOnShow: true },
);
const { messages } = useLocale();

const CLASS = 'lily-error-summary';
const titleId = `${useId()}-title`;
const root = ref<HTMLElement | null>(null);
const shown = computed(() => props.errors.length > 0);

// The root exists only while there are errors, so this runs each time it appears.
watch(root, (el) => {
  if (el && props.focusOnShow) el.focus();
});

function onLinkClick(event: MouseEvent, targetId: string): void {
  if (isPlainClick(event) && focusField(targetId)) event.preventDefault();
}

defineExpose({ focus: () => root.value?.focus() });
</script>

<template>
  <div
    v-if="shown"
    ref="root"
    role="group"
    :aria-labelledby="titleId"
    tabindex="-1"
    :class="CLASS"
  >
    <component :is="`h${headingLevel}`" :id="titleId" :class="`${CLASS}__title`">
      <slot name="title">{{ title ?? messages.errorSummary }}</slot>
    </component>
    <ul :class="`${CLASS}__list`">
      <li v-for="(error, index) in errors" :key="index">
        <a
          v-if="error.targetId"
          :class="`${CLASS}__link`"
          :href="`#${error.targetId}`"
          @click="onLinkClick($event, error.targetId)"
          >{{ error.message }}</a
        >
        <template v-else>{{ error.message }}</template>
      </li>
    </ul>
  </div>
</template>
