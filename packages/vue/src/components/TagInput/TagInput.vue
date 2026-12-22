<script setup lang="ts">
import { useLocale } from '../../composables/locale';
import { fillMessage } from '../../utils/messages';
import { ref } from 'vue';
import { cx } from '../../utils/cx';
import { useFieldControl, useNamingAttrs } from '../../composables/field';
import Chip from '../Chip/Chip.vue';

/**
 * TagInput — collect multiple tokens. Type and press Enter (or a delimiter) to
 * add; Backspace on an empty field removes the last tag. Bind with `v-model`.
 *
 * @example
 * ```vue
 * <TagInput v-model="emails" aria-label="宛先" placeholder="メールを入力" />
 * ```
 */

defineOptions({ inheritAttrs: false });
const { naming, others } = useNamingAttrs();
const props = withDefaults(
  defineProps<{
    placeholder?: string;
    delimiters?: string[];
    unique?: boolean;
    disabled?: boolean;
    /** Control size. */
    size?: 'sm' | 'md' | 'lg';
    ariaLabel?: string;
    removeLabel?: (tag: string) => string;
    id?: string;
  }>(),
  { unique: true, disabled: false, size: 'md', delimiters: () => [','], removeLabel: undefined },
);
const { messages } = useLocale();

const fieldAttrs = useFieldControl(() => ({
  id: props.id,
  'aria-describedby': naming.value['aria-describedby'],
}));

const model = defineModel<string[]>({ default: () => [] });
const draft = ref('');
const inputEl = ref<HTMLInputElement>();

function addTag(raw: string): void {
  const t = raw.trim();
  if (!t) return;
  if (props.unique && model.value.includes(t)) {
    draft.value = '';
    return;
  }
  model.value = [...model.value, t];
  draft.value = '';
}
function removeAt(i: number): void {
  model.value = model.value.filter((_, idx) => idx !== i);
}
function onKeydown(e: KeyboardEvent): void {
  if (e.key === 'Enter' || props.delimiters.includes(e.key)) {
    e.preventDefault();
    addTag(draft.value);
  } else if (e.key === 'Backspace' && draft.value === '' && model.value.length > 0) {
    removeAt(model.value.length - 1);
  }
}
</script>

<template>
  <div
    :class="cx('lily-tag-input', size !== 'md' && `lily-tag-input--${size}`, disabled && 'lily-tag-input--disabled')"
    role="group"
    :aria-label="ariaLabel"
    :aria-labelledby="naming['aria-labelledby']"
    v-bind="others"
    @click="inputEl?.focus()"
  >
    <Chip
      v-for="(tag, i) in model"
      :key="`${tag}-${i}`"
      :removable="!disabled"
      :remove-label="removeLabel?.(tag) ?? fillMessage(messages.removeItem, { name: tag })"
      @remove="removeAt(i)"
      >
{{ tag }}
</Chip
    >
    <input
      :id="fieldAttrs.id"
      ref="inputEl"
      class="lily-tag-input__field"
      :aria-label="ariaLabel"
      :aria-labelledby="naming['aria-labelledby']"
      :aria-describedby="fieldAttrs['aria-describedby']"
      :aria-invalid="fieldAttrs['aria-invalid']"
      :aria-required="fieldAttrs.required || undefined"
      :value="draft"
      :placeholder="placeholder"
      :disabled="disabled"
      @input="draft = ($event.target as HTMLInputElement).value"
      @keydown="onKeydown"
      @blur="addTag(draft)"
    />
  </div>
</template>
