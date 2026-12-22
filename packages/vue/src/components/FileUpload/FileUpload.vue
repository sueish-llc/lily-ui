<script lang="ts">
/** Human-readable byte size. */
export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  return `${(bytes / 1024 ** i).toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}
</script>

<script setup lang="ts">
import { fillMessage } from '../../utils/messages';
import { useLocale } from '../../composables/locale';
import { computed, ref, useId } from 'vue';
import { cx } from '../../utils/cx';
import { useField, useFieldControl, useNamingAttrs } from '../../composables/field';

/**
 * FileUpload — a drag-and-drop dropzone with a selected-file list. The dropzone
 * is a real button (keyboard operable) for a hidden file input. Bind the file
 * list with `v-model`.
 *
 * @example
 * ```vue
 * <FileUpload v-model="files" multiple accept="image/*" />
 * ```
 */

defineOptions({ inheritAttrs: false });
const { naming, others } = useNamingAttrs();
const props = withDefaults(
  defineProps<{
    accept?: string;
    multiple?: boolean;
    disabled?: boolean;
    label?: string;
    hint?: string;
    removeLabel?: (name: string) => string;
    inputLabel?: string;
    id?: string;
    name?: string;
  }>(),
  {
    multiple: false,
    disabled: false,
    label: undefined,
    removeLabel: undefined,
    inputLabel: undefined,
  },
);
const { messages } = useLocale();

const model = defineModel<File[]>({ default: () => [] });
const dragging = ref(false);
const inputEl = ref<HTMLInputElement>();
const reactId = useId();
const textId = `${reactId}-text`;
const hintId = computed(() => (props.hint ? `${props.id ?? reactId}-hint` : undefined));
const field = useField();
const fieldAttrs = useFieldControl(() => ({}));
const isNamed = computed(() => naming.value['aria-label'] || naming.value['aria-labelledby']);

function accept_(incoming: File[]): void {
  model.value = props.multiple ? [...model.value, ...incoming] : incoming.slice(0, 1);
}
function onDrop(e: DragEvent): void {
  e.preventDefault();
  dragging.value = false;
  if (props.disabled) return;
  accept_(Array.from(e.dataTransfer?.files ?? []));
}
function onInput(e: Event): void {
  accept_(Array.from((e.target as HTMLInputElement).files ?? []));
}
function removeAt(i: number): void {
  model.value = model.value.filter((_, idx) => idx !== i);
}
</script>

<template>
  <div class="lily-file-upload" :role="isNamed ? 'group' : undefined" v-bind="{ ...naming, ...others }">
    <button
      :id="fieldAttrs.id"
      type="button"
      :class="cx(
        'lily-file-upload__dropzone',
        dragging && 'lily-file-upload__dropzone--dragging',
        field?.invalid && 'lily-file-upload__dropzone--invalid',
      )"
      :aria-labelledby="field ? cx(field.labelId, textId, hintId) : undefined"
      :disabled="disabled"
      :aria-describedby="fieldAttrs['aria-describedby']"
      @click="inputEl?.click()"
      @dragover.prevent="!disabled && (dragging = true)"
      @dragleave="dragging = false"
      @drop="onDrop"
    >
      <span :id="textId">{{ label ?? messages.dropFiles }}</span>
      <span v-if="hint" :id="hintId" class="lily-file-upload__hint">{{ hint }}</span>
    </button>
    <input
      :id="id"
      ref="inputEl"
      class="lily-file-upload__input"
      type="file"
      :name="name"
      :accept="accept"
      :multiple="multiple"
      :disabled="disabled"
      :required="fieldAttrs.required && model.length === 0"
      :tabindex="-1"
      :aria-label="inputLabel ?? messages.chooseFiles"
      @change="onInput"
    />
    <ul v-if="model.length > 0" class="lily-file-upload__list">
      <li v-for="(file, i) in model" :key="`${file.name}-${i}`" class="lily-file-upload__item">
        <span>{{ file.name }}</span>
        <span class="lily-file-upload__size">{{ formatBytes(file.size) }}</span>
        <button type="button" class="lily-chip__remove" :aria-label="removeLabel?.(file.name) ?? fillMessage(messages.removeItem, { name: file.name })" @click="removeAt(i)">
          <span aria-hidden="true">×</span>
        </button>
      </li>
    </ul>
  </div>
</template>
