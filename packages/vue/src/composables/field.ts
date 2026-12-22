import {
  computed,
  inject,
  onBeforeUnmount,
  onMounted,
  provide,
  useAttrs,
  watch,
  type ComputedRef,
  type InjectionKey,
} from 'vue';

export interface FieldContext {
  /** id for the control. */
  controlId: string;
  /** id of the label, for groups named via `aria-labelledby`. */
  labelId: string;
  /** id of the help text, if present. */
  helpId?: string;
  /** id of the error text, if present. */
  errorId?: string;
  /** Whether the field is in an error state. */
  invalid: boolean;
  /** Whether the field is required. */
  required: boolean;
  /**
   * Point the label at a control that has its own id, or at nothing (`null`) for
   * groups without a labelable control. Returns a cleanup function.
   */
  registerControl: (id: string | null) => () => void;
}

const FIELD_KEY: InjectionKey<ComputedRef<FieldContext | null>> = Symbol('lily-field');

/** Provide a {@link FieldContext} to descendant controls (used by FormField). */
export function provideField(ctx: ComputedRef<FieldContext | null>): void {
  provide(FIELD_KEY, ctx);
}

/**
 * Access the enclosing FormField's wiring. Returns a ref to `null` when used
 * outside a FormField, so controls can also be used standalone.
 */
export function useField(): ComputedRef<FieldContext | null> {
  return inject(
    FIELD_KEY,
    computed(() => null),
  );
}

export interface FieldControlProps {
  id?: string;
  ['aria-describedby']?: string;
  ['aria-invalid']?: boolean | 'true' | 'false';
  required?: boolean;
}

/**
 * The attributes for the native control of a component whose root is a wrapper:
 * everything but `class`, which goes to the wrapper. Use it together with
 * `inheritAttrs: false`.
 */
export function useControlAttrs(): ComputedRef<FieldControlProps & Record<string, unknown>> {
  const attrs = useAttrs();
  return computed(() => {
    // Reading `class` also makes Vue run this again when an attribute is added.
    const { class: _class, ...rest } = attrs;
    return rest;
  });
}

/** Attributes that name and describe a component. */
export interface NamingAttrs {
  ['aria-label']?: string;
  ['aria-labelledby']?: string;
  ['aria-describedby']?: string;
}

/**
 * Split off the attributes that name and describe a component. They belong on
 * the element with the role (an input, a tablist), which is not always the root
 * that takes the other attributes. Use it together with `inheritAttrs: false`.
 */
export function useNamingAttrs(): {
  naming: ComputedRef<NamingAttrs>;
  others: ComputedRef<Record<string, unknown>>;
} {
  const attrs = useAttrs();
  const split = computed(() => {
    // Reading an attribute makes Vue run this again when one changes.
    const {
      'aria-label': label,
      'aria-labelledby': labelledBy,
      'aria-describedby': describedBy,
      ...others
    } = attrs;
    const naming = {
      'aria-label': label,
      'aria-labelledby': labelledBy,
      'aria-describedby': describedBy,
    } as NamingAttrs;
    return { naming, others };
  });
  return {
    naming: computed(() => split.value.naming),
    others: computed(() => split.value.others),
  };
}

/**
 * Resolve the attributes a form control should bind to be correctly associated
 * with its FormField (id + aria-describedby + aria-invalid + required). Props
 * passed directly to the control win over the inherited field values.
 */
export function useFieldControl(
  props: () => FieldControlProps,
): ComputedRef<FieldControlProps> {
  const field = useField();
  useRegisterControl(field, () => props().id);
  return computed(() => {
    const p = props();
    const f = field.value;
    if (!f) return { ...p };
    const describedBy = joinIds(p['aria-describedby'], f.helpId, f.errorId);
    return {
      ...p,
      id: p.id ?? f.controlId,
      'aria-describedby': describedBy,
      'aria-invalid': p['aria-invalid'] ?? (f.invalid || undefined),
      required: p.required ?? f.required,
    };
  });
}

/**
 * Wiring for controls made of several inputs (TimePicker, PinInput, …). The
 * wrapper becomes a group named and described by the FormField, while `invalid`
 * / `required` belong on the inputs, whose own labels stay intact.
 *
 * @param firstControl Whether the first input takes `controlId`, so clicking the
 * label focuses it. Pass `false` when the label should not activate anything
 * (e.g. radios, which it would select).
 * @param own The component's own naming attributes, which win over the field's label.
 */
export function useFieldGroup(firstControl = true, own: () => NamingAttrs = () => ({})) {
  const field = useField();
  useRegisterControl(field, () => (firstControl ? undefined : null));
  return {
    controlId: computed(() => field.value?.controlId),
    groupAttrs: computed<Record<string, string | undefined>>(() => {
      const naming = own();
      const label = naming['aria-label'];
      const labelledBy = naming['aria-labelledby'] ?? (label ? undefined : field.value?.labelId);
      const describedBy = naming['aria-describedby'];
      return {
        // A name has no effect without a role.
        ...((label || labelledBy) && { role: 'group' }),
        ...(label && { 'aria-label': label }),
        ...(labelledBy && { 'aria-labelledby': labelledBy }),
        'aria-describedby': joinIds(describedBy, field.value?.helpId, field.value?.errorId),
      };
    }),
    invalid: computed(() => field.value?.invalid || undefined),
    required: computed(() => field.value?.required || undefined),
  };
}

function useRegisterControl(
  field: ComputedRef<FieldContext | null>,
  id: () => string | null | undefined,
): void {
  let release: (() => void) | undefined;
  onMounted(() => {
    watch(
      id,
      (next) => {
        release?.();
        release = next === undefined ? undefined : field.value?.registerControl(next);
      },
      { immediate: true },
    );
  });
  onBeforeUnmount(() => release?.());
}

/** Join the present ids into an `aria-*` id list. */
function joinIds(...ids: (string | undefined)[]): string | undefined {
  return ids.filter(Boolean).join(' ') || undefined;
}
