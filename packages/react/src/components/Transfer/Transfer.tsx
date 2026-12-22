'use client';

import { forwardRef, useState, type HTMLAttributes } from 'react';
import { cx } from '../../utils/cx';
import { splitNaming } from '../../utils/splitNaming';
import { useFieldGroup } from '../FormField';
import { useControllableState } from '../../hooks';
import { Button } from '../Button';
import { useLocale } from '../../providers/LocaleProvider';

export interface TransferItem {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface TransferProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'onChange' | 'defaultValue'
> {
  /** All available items. */
  items: TransferItem[];
  /** Controlled values currently in the target list. */
  value?: string[];
  /** Initial target values when uncontrolled. @default [] */
  defaultValue?: string[];
  /** Called with the updated target values. */
  onChange?: (target: string[]) => void;
  /** `[source, target]` list titles. @default ['Available', 'Selected'] in the current language */
  titles?: [string, string];
  /** Label for the move-to-target button. @default 'Add selected' in the current language */
  toTargetLabel?: string;
  /** Label for the move-to-source button. @default 'Remove selected' in the current language */
  toSourceLabel?: string;
}

/**
 * Transfer — move items between a source and a target list. Each row is a
 * labeled checkbox; the controls move the checked rows across.
 *
 * @example
 * ```tsx
 * <Transfer items={all} defaultValue={['a']} titles={['候補', '選択済み']} />
 * ```
 */
export const Transfer = forwardRef<HTMLDivElement, TransferProps>(function Transfer(
  {
    items,
    value: valueProp,
    defaultValue = [],
    onChange,
    titles,
    toTargetLabel,
    toSourceLabel,
    className,
    ...rest
  },
  ref,
) {
  const { messages } = useLocale();
  const [target, setTarget] = useControllableState<string[]>({
    value: valueProp,
    defaultValue,
    onChange,
  });
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const [naming, others] = splitNaming(rest);
  const { groupProps } = useFieldGroup(false, naming);
  const targetSet = new Set(target);

  const sourceItems = items.filter((it) => !targetSet.has(it.value));
  const targetItems = items.filter((it) => targetSet.has(it.value));

  const toggle = (v: string) => {
    const next = new Set(checked);
    if (next.has(v)) next.delete(v);
    else next.add(v);
    setChecked(next);
  };

  const moveToTarget = () => {
    const moving = sourceItems
      .filter((it) => checked.has(it.value) && !it.disabled)
      .map((it) => it.value);
    setTarget([...target, ...moving]);
    setChecked(new Set([...checked].filter((v) => !moving.includes(v))));
  };
  const moveToSource = () => {
    const moving = targetItems
      .filter((it) => checked.has(it.value) && !it.disabled)
      .map((it) => it.value);
    setTarget(target.filter((v) => !moving.includes(v)));
    setChecked(new Set([...checked].filter((v) => !moving.includes(v))));
  };

  const renderList = (title: string, list: TransferItem[]) => (
    <div className="lily-transfer__list">
      <div className="lily-transfer__header">{title}</div>
      <ul className="lily-transfer__items">
        {list.map((it) => (
          <li key={it.value}>
            <label className="lily-transfer__item">
              <input
                type="checkbox"
                checked={checked.has(it.value)}
                disabled={it.disabled}
                onChange={() => toggle(it.value)}
              />
              <span>{it.label}</span>
            </label>
          </li>
        ))}
      </ul>
    </div>
  );

  const hasSourceChecked = sourceItems.some((it) => checked.has(it.value));
  const hasTargetChecked = targetItems.some((it) => checked.has(it.value));

  return (
    <div ref={ref} className={cx('lily-transfer', className)} {...groupProps} {...others}>
      {renderList(titles?.[0] ?? messages.availableItems, sourceItems)}
      <div className="lily-transfer__actions">
        <Button
          size="sm"
          variant="outline"
          aria-label={toTargetLabel ?? messages.addSelected}
          disabled={!hasSourceChecked}
          onClick={moveToTarget}
        >
          <span aria-hidden="true">›</span>
        </Button>
        <Button
          size="sm"
          variant="outline"
          aria-label={toSourceLabel ?? messages.removeSelected}
          disabled={!hasTargetChecked}
          onClick={moveToSource}
        >
          <span aria-hidden="true">‹</span>
        </Button>
      </div>
      {renderList(titles?.[1] ?? messages.selectedItems, targetItems)}
    </div>
  );
});
