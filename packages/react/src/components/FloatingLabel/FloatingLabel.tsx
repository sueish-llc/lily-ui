import {
  forwardRef,
  useId,
  type ReactElement,
  type ReactNode,
  cloneElement,
  type HTMLAttributes,
} from 'react';
import { cx } from '../../utils/cx';

export interface FloatingLabelProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** The floating label text. */
  label: ReactNode;
  /**
   * A single control element (Input/Select/Textarea). It receives an `id` and,
   * for inputs, a `placeholder` (required for the CSS float trigger).
   */
  children: ReactElement<{ id?: string; placeholder?: string }>;
}

const CLASS = 'lily-floating';

/**
 * FloatingLabel — a label that floats above the control when it has focus or a
 * value. Wrap a single Input/Select/Textarea.
 *
 * The label is a real `<label htmlFor>`, so it remains fully accessible.
 *
 * @example
 * ```tsx
 * <FloatingLabel label="Email"><Input type="email" /></FloatingLabel>
 * ```
 */
export const FloatingLabel = forwardRef<HTMLDivElement, FloatingLabelProps>(function FloatingLabel(
  { label, children, className, ...rest },
  ref,
) {
  const id = useId();
  const controlId = children.props.id ?? id;
  // Inputs need a placeholder so `:not(:placeholder-shown)` can drive the float.
  const control = cloneElement(children, {
    id: controlId,
    placeholder: children.props.placeholder ?? ' ',
  });

  return (
    <div ref={ref} className={cx(CLASS, className)} {...rest}>
      {control}
      <label htmlFor={controlId}>{label}</label>
    </div>
  );
});
