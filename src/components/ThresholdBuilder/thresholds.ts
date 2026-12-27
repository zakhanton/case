/** How serious an alert is: `warning` first, `critical` further away from the normal value. */
export type ThresholdLevel = 'warning' | 'critical';
export const thresholdLevels: ThresholdLevel[] = ['critical', 'warning'];

/** The side of the limit that triggers the alert. */
export type ThresholdCondition = 'below' | 'above';
export const thresholdConditions: ThresholdCondition[] = ['below', 'above'];

/** One threshold as people edit it. */
export interface Threshold {
  id: string;
  condition: ThresholdCondition;
  /** The number as typed: "93", "1,850". Empty while people haven't entered it. */
  value: string;
  level: ThresholdLevel;
}

export const levelLabel: Record<ThresholdLevel, string> = { warning: 'Warning', critical: 'Critical' };
export const conditionLabel: Record<ThresholdCondition, string> = { below: 'Below', above: 'Above' };

/** The number of a threshold, or `undefined` while it is empty or not a number. */
export function thresholdNumber(value: string): number | undefined {
  const text = value.replace(/[,\s]/g, '').replace('−', '-');
  if (!text) return undefined;
  const number = Number(text);
  return Number.isFinite(number) ? number : undefined;
}

/** Whether a number crosses a threshold. The limit itself is still fine. */
export function crosses(number: number, { condition, value }: Pick<Threshold, 'condition' | 'value'>) {
  const limit = thresholdNumber(value);
  if (limit === undefined) return false;
  return condition === 'below' ? number < limit : number > limit;
}

/** The threshold a number crosses, the most serious one first; `undefined` when the number is fine. */
export function crossedThreshold(number: number, thresholds: Threshold[]): Threshold | undefined {
  return thresholdLevels
    .map((level) => thresholds.find((t) => t.level === level && crosses(number, t)))
    .find((t) => t !== undefined);
}

/** What is wrong with each threshold, by its id. An empty object: all of them can be saved. */
export function thresholdProblems(thresholds: Threshold[], format: (value: number) => string = String): Record<string, string> {
  const problems: Record<string, string> = {};
  thresholds.forEach((t, i) => {
    const limit = thresholdNumber(t.value);
    if (limit === undefined) {
      problems[t.id] = 'Enter a number';
      return;
    }
    if (thresholds.slice(0, i).some((o) => o.level === t.level && o.condition === t.condition)) {
      problems[t.id] = `Only one ${t.level} threshold can be ${t.condition} a value`;
      return;
    }
    // Critical is always further away than warning on the same side.
    const warning = thresholds.find((o) => o.level === 'warning' && o.condition === t.condition);
    const warningLimit = warning && thresholdNumber(warning.value);
    if (t.level === 'critical' && warningLimit !== undefined) {
      if (t.condition === 'below' ? limit >= warningLimit : limit <= warningLimit) {
        problems[t.id] = `Enter a value ${t.condition} the warning, ${format(warningLimit)}`;
      }
    }
  });
  return problems;
}
