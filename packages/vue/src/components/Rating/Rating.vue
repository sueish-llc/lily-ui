<script setup lang="ts">
import { useLocale } from '../../composables/locale';
import { computed, useId } from 'vue';
import { cx } from '../../utils/cx';
import { useFieldGroup } from '../../composables/field';

const STAR = '★';

/**
 * Rating — a star rating. Interactive by default (native radios → arrow keys);
 * `read-only` renders a labeled, non-interactive display. Bind with `v-model`.
 *
 * @example
 * ```vue
 * <Rating v-model="score" label="評価" />
 * <Rating :model-value="4" read-only />
 * ```
 */
const props = withDefaults(
  defineProps<{
    max?: number;
    name?: string;
    size?: 'sm' | 'md' | 'lg';
    readOnly?: boolean;
    disabled?: boolean;
    label?: string;
    starLabel?: (n: number, max: number) => string;
  }>(),
  {
    max: 5,
    size: 'md',
    readOnly: false,
    disabled: false,
    starLabel: (n: number, m: number) => `${n} / ${m}`,
  },
);
const { messages } = useLocale();

const { groupAttrs, invalid, required } = useFieldGroup(false);
const model = defineModel<number>({ default: 0 });
const autoName = useId();
const name = computed(() => props.name ?? autoName);
const classes = computed(() => cx('lily-rating', props.size !== 'md' && `lily-rating--${props.size}`));
const stars = computed(() => Array.from({ length: props.max }, (_, i) => i + 1));
</script>

<template>
  <span v-if="readOnly" :class="classes" role="img" :aria-label="starLabel(model, max)">
    <span
      v-for="n in stars"
      :key="n"
      :class="cx('lily-rating__star', n <= model && 'lily-rating__star--on')"
      aria-hidden="true"
      >{{ STAR }}</span
    >
  </span>
  <div
    v-else
    v-bind="groupAttrs"
    :class="classes"
    role="radiogroup"
    :aria-label="label ?? messages.rating"
    :aria-labelledby="label ? undefined : groupAttrs['aria-labelledby']"
    :aria-invalid="invalid"
    :aria-required="required"
  >
    <label v-for="n in stars" :key="n" class="lily-rating__label">
      <input
        type="radio"
        class="lily-visually-hidden"
        :name="name"
        :value="n"
        :checked="model === n"
        :disabled="disabled"
        :required="required"
        :aria-label="starLabel(n, max)"
        @change="model = n"
      />
      <span :class="cx('lily-rating__star', n <= model && 'lily-rating__star--on')" aria-hidden="true">{{ STAR }}</span>
    </label>
  </div>
</template>
