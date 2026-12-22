import type { AriaAttributes } from 'react';

type Naming = Pick<AriaAttributes, 'aria-label' | 'aria-labelledby' | 'aria-describedby'>;

/**
 * Split off the ARIA attributes that name and describe a component. They belong
 * on the element with the role (an input, a tablist), which is not always the
 * root element that takes the other attributes.
 */
export function splitNaming<P extends Naming>(props: P): [Naming, Omit<P, keyof Naming>] {
  const {
    'aria-label': label,
    'aria-labelledby': labelledBy,
    'aria-describedby': describedBy,
    ...others
  } = props;
  return [
    { 'aria-label': label, 'aria-labelledby': labelledBy, 'aria-describedby': describedBy },
    others,
  ];
}
