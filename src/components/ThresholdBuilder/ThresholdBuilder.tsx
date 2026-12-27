import { useId, useRef } from 'react';
import clsx from 'clsx';
import { Button, IconButton } from '../Button';
import { Input, SelectInput } from '../Input';
import {
  conditionLabel,
  levelLabel,
  thresholdConditions,
  thresholdLevels,
  type Threshold,
  type ThresholdCondition,
  type ThresholdLevel,
} from './thresholds';

export interface ThresholdBuilderProps {
  /** The thresholds, one row each. */
  value: Threshold[];
  /** Called on every change, with the whole list. */
  onChange: (value: Threshold[]) => void;
  /** Unit before the values: "$". */
  unitBefore?: string;
  /** Unit after the values: "%", "sq ft". */
  unitAfter?: string;
  /** What is wrong with a row, by threshold id (`thresholdProblems`). Shown under the row's value. */
  problems?: Record<string, string>;
  disabled?: boolean;
  className?: string;
}

const conditionOptions = thresholdConditions.map((value) => ({ value, label: conditionLabel[value] }));
// Warning comes first: people start with the milder one.
const levelOptions = [...thresholdLevels].reverse().map((value) => ({ value, label: levelLabel[value] }));

/** Every condition with every level: each pair makes sense once. */
const pairs = thresholdConditions.flatMap((condition) =>
  levelOptions.map(({ value: level }) => ({ condition, level })),
);

let created = 0;
/** A new, empty threshold. */
export const newThreshold = (condition: ThresholdCondition = 'below', level: ThresholdLevel = 'warning'): Threshold => ({
  id: `threshold-${++created}`,
  condition,
  level,
  value: '',
});

/**
 * The limits that trigger an alert, one row each: a condition, a value with its unit and a level. Rows line up in
 * columns; where the builder is narrower than `sm` a row takes two lines.
 */
export function ThresholdBuilder({
  value,
  onChange,
  unitBefore,
  unitAfter,
  problems = {},
  disabled = false,
  className,
}: ThresholdBuilderProps) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const update = (at: string, change: Partial<Threshold>) =>
    onChange(value.map((t) => (t.id === at ? { ...t, ...change } : t)));

  const free = pairs.filter((p) => !value.some((t) => t.condition === p.condition && t.level === p.level));
  const add = () => {
    // The other level on the side people already use, before the other side.
    const next = free.find((p) => p.condition === value[value.length - 1]?.condition) ?? free[0];
    const threshold = newThreshold(next.condition, next.level);
    onChange([...value, threshold]);
    requestAnimationFrame(() => document.getElementById(`${id}-${threshold.id}`)?.focus());
  };
  const remove = (at: string) => {
    onChange(value.filter((t) => t.id !== at));
    // After the update: with all pairs in use the button was still disabled.
    requestAnimationFrame(() => root.current?.querySelector<HTMLElement>('[data-slot="threshold-add"] button')?.focus());
  };

  return (
    <div ref={root} data-slot="threshold-builder" className={clsx('@container flex min-w-0 flex-col gap-l', className)}>
      {value.map((t, i) => {
        const row = `Threshold ${i + 1}`;
        // In columns the labels show once, over the first row; the other rows keep them for screen readers.
        const field = clsx('cq-sm:flex-1', i > 0 && 'cq-sm:[&>label]:sr-only');
        return (
          <div
            key={t.id}
            role="group"
            aria-label={row}
            className={clsx(
              'grid grid-cols-2 items-start gap-l cq-sm:flex',
              // Stacked rows have a divider between them.
              i > 0 && 'border-t border-line pt-l cq-sm:border-t-0 cq-sm:pt-0',
            )}
          >
            <SelectInput
              label="Condition"
              options={conditionOptions}
              value={t.condition}
              onChange={(condition) => update(t.id, { condition: condition as ThresholdCondition })}
              disabled={disabled}
              className={field}
            />
            <Input
              id={`${id}-${t.id}`}
              label="Value"
              inputMode="decimal"
              autoComplete="off"
              placeholder="0"
              unitBefore={unitBefore}
              unitAfter={unitAfter}
              value={t.value}
              error={problems[t.id]}
              onChange={(e) => update(t.id, { value: e.target.value })}
              disabled={disabled}
              className={field}
            />
            <SelectInput
              label="Level"
              options={levelOptions}
              value={t.level}
              onChange={(level) => update(t.id, { level: level as ThresholdLevel })}
              disabled={disabled}
              className={field}
            />
            {/* Beside the inputs: `pt-5` is the label over them (one Body S line and its gap). */}
            <div className={clsx('flex justify-end pt-5', i > 0 && 'cq-sm:pt-0')}>
              <IconButton
                icon="trash"
                label={`Remove ${row}`}
                variant="ghost"
                disabled={disabled || value.length === 1}
                onClick={() => remove(t.id)}
              />
            </div>
          </div>
        );
      })}
      <div data-slot="threshold-add">
        <Button size="s" leadingIcon="add-round" disabled={disabled || free.length === 0} onClick={add}>
          Add Threshold
        </Button>
      </div>
    </div>
  );
}
