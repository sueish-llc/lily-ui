'use client';

import {
  forwardRef,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useState,
  type AriaAttributes,
  type ReactNode,
  type HTMLAttributes,
} from 'react';
import { cx } from '../../utils/cx';

interface FieldContextValue {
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

export const FieldContext = createContext<FieldContextValue | null>(null);

/**
 * Access the enclosing {@link FormField}'s wiring (id, aria-describedby parts,
 * invalid/required). Returns `null` when used outside a FormField, so controls
 * can also be used standalone.
 */
export function useField(): FieldContextValue | null {
  return useContext(FieldContext);
}

/**
 * Resolve the props a form control should spread to be correctly associated
 * with its {@link FormField} (id + aria-describedby + aria-invalid + required).
 * Props passed directly to the control win over the inherited field values.
 */
export function useFieldControl<
  P extends {
    id?: string;
    'aria-describedby'?: string;
    'aria-invalid'?: AriaAttributes['aria-invalid'];
    required?: boolean;
  },
>(props: P): P {
  const field = useField();
  const registerControl = field?.registerControl;
  const ownId = props.id;
  useEffect(() => (ownId ? registerControl?.(ownId) : undefined), [ownId, registerControl]);
  if (!field) return props;

  const describedBy = joinIds(props['aria-describedby'], field.helpId, field.errorId);

  return {
    ...props,
    id: props.id ?? field.controlId,
    'aria-describedby': describedBy,
    'aria-invalid': props['aria-invalid'] ?? (field.invalid || undefined),
    required: props.required ?? field.required,
  };
}

/**
 * Wiring for controls made of several inputs (TimePicker, PinInput, …). The
 * wrapper becomes a group named and described by the {@link FormField}, while
 * `invalid` / `required` belong on the inputs, whose own labels stay intact.
 *
 * @param firstControl Whether the first input takes `controlId`, so clicking the
 * label focuses it. Pass `false` when the label should not activate anything
 * (e.g. radios, which it would select).
 * @param own The component's own naming attributes, which win over the field's label.
 */
export function useFieldGroup(
  firstControl = true,
  own: Pick<AriaAttributes, 'aria-label' | 'aria-labelledby' | 'aria-describedby'> = {},
) {
  const field = useField();
  const registerControl = field?.registerControl;
  useEffect(
    () => (firstControl ? undefined : registerControl?.(null)),
    [firstControl, registerControl],
  );
  const label = own['aria-label'];
  const labelledBy = own['aria-labelledby'] ?? (label ? undefined : field?.labelId);
  return {
    controlId: field?.controlId,
    groupProps: {
      // A name has no effect without a role.
      ...((label || labelledBy) && { role: 'group' }),
      ...(label && { 'aria-label': label }),
      ...(labelledBy && { 'aria-labelledby': labelledBy }),
      'aria-describedby': joinIds(own['aria-describedby'], field?.helpId, field?.errorId),
    },
    invalid: field?.invalid || undefined,
    required: field?.required || undefined,
  };
}

/** Join the present ids into an `aria-*` id list. */
function joinIds(...ids: (string | undefined)[]): string | undefined {
  return ids.filter(Boolean).join(' ') || undefined;
}

export interface FormFieldProps extends HTMLAttributes<HTMLDivElement> {
  /** Field label text. */
  label: ReactNode;
  /** Optional help/hint text below the control. */
  help?: ReactNode;
  /** Error message; when present, the field is marked invalid. */
  error?: ReactNode;
  /** Mark the field as required (adds an indicator + `required` on control). */
  required?: boolean;
  /**
   * id for the control, e.g. to link to it from an error summary. Generated when
   * omitted. An `id` set directly on the control works too.
   */
  controlId?: string;
  /** Visually hide the label (still available to screen readers). */
  hideLabel?: boolean;
  /** The control (Input, Select, …). */
  children: ReactNode;
}

const CLASS = 'lily-field';

/**
 * FormField — wires a label, help text, and error message to a form control.
 *
 * Provides ids via context so the child control gets `id`, `aria-describedby`,
 * `aria-invalid`, and `required` automatically. Controls made of several inputs
 * (TimePicker, Rating, …) become a group named by the label. Works with any Lily
 * form control or a native element that reads {@link useFieldControl}.
 *
 * Wrap one control per field; use `Fieldset` for a set of checkboxes or radios.
 *
 * @example
 * ```tsx
 * <FormField label="Email" help="We never share it." error={err} required>
 *   <Input type="email" />
 * </FormField>
 * ```
 */
export const FormField = forwardRef<HTMLDivElement, FormFieldProps>(function FormField(
  {
    label,
    help,
    error,
    required = false,
    controlId: controlIdProp,
    hideLabel = false,
    className,
    children,
    ...rest
  },
  ref,
) {
  const base = useId();
  const controlId = controlIdProp ?? `${base}-control`;
  const labelId = `${base}-label`;
  const helpId = help ? `${base}-help` : undefined;
  const errorId = error ? `${base}-error` : undefined;
  const invalid = Boolean(error);

  // `undefined`: the control uses `controlId`. Otherwise see `registerControl`.
  const [ownId, setOwnId] = useState<string | null>();
  const registerControl = useCallback((id: string | null) => {
    setOwnId((prev) => (prev === undefined ? id : prev));
    return () => setOwnId((prev) => (prev === id ? undefined : prev));
  }, []);
  const htmlFor = ownId === undefined ? controlId : (ownId ?? undefined);

  const context = useMemo(
    () => ({ controlId, labelId, helpId, errorId, invalid, required, registerControl }),
    [controlId, labelId, helpId, errorId, invalid, required, registerControl],
  );

  return (
    <FieldContext.Provider value={context}>
      <div ref={ref} className={cx(CLASS, className)} {...rest}>
        <label
          id={labelId}
          className={cx('lily-label', hideLabel && 'lily-visually-hidden')}
          htmlFor={htmlFor}
        >
          {label}
          {required && (
            <span className="lily-label__required" aria-hidden="true">
              *
            </span>
          )}
        </label>
        {children}
        {help && (
          <div className="lily-help" id={helpId}>
            {help}
          </div>
        )}
        {error && (
          <div className="lily-error" id={errorId}>
            {error}
          </div>
        )}
      </div>
    </FieldContext.Provider>
  );
});
