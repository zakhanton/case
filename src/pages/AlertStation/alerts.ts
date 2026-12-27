// Data and logic of the Alert Station: the alerts people set up, the values they watch and what is triggered.
// A stand-in for the portal's data: figures are made up but always the same, and everything shown on the pages is
// worked out from them, so a changed threshold changes the counts, the charts and the Inbox.
import { formatDollar } from '../../components/Chart';
import type { FilterOption } from '../../components/FilterBadge';
import type { IconName } from '../../components/Icon';
import type { MultiSelectOption } from '../../components/MultiSelect';
import {
  crossedThreshold,
  crosses,
  levelLabel,
  thresholdNumber,
  thresholdProblems,
  type Threshold,
  type ThresholdLevel,
} from '../../components/ThresholdBuilder';
import { assetsOf, objectOptions, portfolioAssets } from '../../docs/examples/dashboard';
import { assetMetrics } from '../../docs/examples/dashboardData';
import { entries, usagePlaces, valueTypes, type Entry } from '../../docs/examples/formulasVariables';
import { exampleYesterday } from '../../docs/examples/realEstate';

// ---------------------------------------------------------------------------------------------------------------
// Formulas and variables an alert can watch

/** Only numbers can cross a limit. */
export const alertEntries: Entry[] = entries.filter((e) => e.valueType !== 'date' && e.valueType !== 'text');
export const entryOf = (reference: string) => alertEntries.find((e) => e.id === reference);

export const kindIcon: Record<Entry['kind'], IconName> = { formula: 'database-1', variable: 'database' };

/** The unit of an entry's values, before or after the number, for the threshold inputs. */
export function unitsOf(entry?: Entry) {
  const unit = valueTypes.find((t) => t.value === entry?.valueType)?.unit;
  return entry?.valueType === 'currency' ? { unitBefore: unit } : { unitAfter: unit };
}

const plain = (value: number, digits: number) =>
  value.toLocaleString('en-US', { maximumFractionDigits: digits }).replace('-', '−');

/** A limit or an axis label, as short as it can be: "90%", "$18K", "1.2". */
export function formatLimit(entry: Entry | undefined, value: number) {
  const size = Math.abs(value);
  if (entry?.valueType === 'percentage') return `${plain(value, 2)}%`;
  if (entry?.valueType === 'currency')
    return `${value < 0 ? '−' : ''}${size >= 10000 ? formatDollar(size) : `$${plain(size, size < 10 ? 2 : 0)}`}`;
  if (entry?.valueType === 'sqft') return `${plain(value, 0)} sq ft`;
  return plain(value, size < 10 ? 2 : 0);
}

/** A value the way KPI cards show it: "88.9%", "6.0%", "$1,726", "1.18". */
export const formatValue = (entry: Entry | undefined, value: number) =>
  entry?.valueType === 'percentage'
    ? `${value.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 }).replace('-', '−')}%`
    : formatLimit(entry, value);

/** A threshold in words, as badges and lines name it: "Below 90%". */
export const thresholdText = (entry: Entry | undefined, t: Pick<Threshold, 'condition' | 'value'>) => {
  const limit = thresholdNumber(t.value);
  const side = t.condition === 'below' ? 'Below' : 'Above';
  return limit === undefined ? side : `${side} ${formatLimit(entry, limit)}`;
};

/** The same inside a sentence: "below 90%". */
export const thresholdPhrase = (entry: Entry | undefined, t: Pick<Threshold, 'condition' | 'value'>) => {
  const text = thresholdText(entry, t);
  return text[0].toLowerCase() + text.slice(1);
};

/** With its level: "Critical below 90%". */
export const levelText = (entry: Entry | undefined, t: Pick<Threshold, 'condition' | 'value' | 'level'>) =>
  `${levelLabel[t.level]} ${thresholdPhrase(entry, t)}`;

/** Typical value of an asset, how far assets are apart, and whether several assets add up or average. */
interface Shape {
  base: number;
  spread: number;
  total?: boolean;
}
const shapes: Record<string, Shape> = {
  'operational.avg_rent_per_unit': { base: 1726, spread: 380 },
  'operational.break_even_occupancy': { base: 74, spread: 7 },
  'valuation.cap_rate': { base: 6.1, spread: 0.7 },
  'loan.dscr': { base: 1.52, spread: 0.36 },
  'loan.debt_yield': { base: 10.1, spread: 1.7 },
  'operational.economic_occupancy': { base: 93, spread: 4 },
  'operational.egi': { base: 298e3, spread: 90e3, total: true },
  'operational.expense_ratio': { base: 43.5, spread: 7 },
  'loan.ltv': { base: 59, spread: 8 },
  'loan.net_cash_flow': { base: 70e3, spread: 32e3, total: true },
  'operational.noi': { base: 169e3, spread: 60e3, total: true },
  'operational.noi_growth': { base: 3.4, spread: 6 },
  'operational.noi_margin': { base: 56.5, spread: 7 },
  'operational.noi_per_unit': { base: 956, spread: 210 },
  'operational.opex_per_unit': { base: 726, spread: 130 },
  'operational.rent_per_sq_ft': { base: 1.99, spread: 0.35 },
  'rentroll.bad_debt': { base: 11e3, spread: 8e3, total: true },
  'rentroll.concessions': { base: 9e3, spread: 6e3, total: true },
  'leasing.days_on_market': { base: 27, spread: 17 },
  'loan.debt_service': { base: 98e3, spread: 30e3, total: true },
  'rentroll.gross_potential_rent': { base: 306e3, spread: 90e3, total: true },
  'loan.interest_rate': { base: 5.3, spread: 0.9 },
  'loan.balance': { base: 19.7e6, spread: 7e6, total: true },
  'leasing.lowest_asking_rent': { base: 1290, spread: 260 },
  'valuation.market_value': { base: 33.4e6, spread: 11e6, total: true },
  'rentroll.occupied_units': { base: 167, spread: 60, total: true },
  'operational.opex': { base: 129e3, spread: 40e3, total: true },
  'operational.other_income': { base: 12e3, spread: 6e3, total: true },
  'operational.real_estate_taxes': { base: 410e3, spread: 150e3, total: true },
  'rentroll.rentable_area': { base: 153e3, spread: 50e3, total: true },
  'rentroll.total_units': { base: 177, spread: 60, total: true },
  'rentroll.vacancy_loss': { base: 16e3, spread: 9e3, total: true },
};

/** A number from -1 to 1 that is always the same for a text. */
const vary = (text: string) => {
  const seed = [...text].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7);
  return ((seed % 201) - 100) / 100;
};

export const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Assets where something happened this year: the value was around `from`, then moved to `last` from month `turn` on. */
const stories: Record<string, { from: number; turn: number; last?: number }> = {
  'oakwood/operational.current_physical_occupancy': { from: 95.4, turn: 7 },
  'harbor/operational.current_physical_occupancy': { from: 94.8, turn: 6 },
  'southfield/operational.current_physical_occupancy': { from: 95.1, turn: 8 },
  'westbrook/operational.current_physical_occupancy': { from: 95.8, turn: 5 },
  'kingsway/operational.current_physical_occupancy': { from: 94.9, turn: 9 },
  'harbor/loan.dscr': { from: 1.41, turn: 7, last: 1.14 },
  'southfield/loan.dscr': { from: 1.44, turn: 8, last: 1.27 },
  'riverside/loan.dscr': { from: 1.49, turn: 6, last: 1.56 },
  'kingsway/loan.ltv': { from: 63.6, turn: 7, last: 71.2 },
  'canal/loan.ltv': { from: 61.8, turn: 8, last: 66.4 },
  'riverside/operational.noi_growth': { from: 4.6, turn: 6, last: 1.1 },
  'westbrook/operational.noi_growth': { from: 3.8, turn: 7, last: -4.2 },
  'southfield/operational.noi_growth': { from: 3.1, turn: 8, last: -3.4 },
  'market/operational.expense_ratio': { from: 44.9, turn: 7, last: 51.3 },
  'station/operational.expense_ratio': { from: 43.2, turn: 9, last: 44.6 },
  'elm/operational.expense_ratio': { from: 44.1, turn: 8, last: 47.6 },
  'oakwood/leasing.days_on_market': { from: 27, turn: 7, last: 44 },
  'westbrook/leasing.days_on_market': { from: 29, turn: 8, last: 41 },
  'station/leasing.days_on_market': { from: 24, turn: 4, last: 26 },
  'brookside/rentroll.bad_debt': { from: 8900, turn: 9, last: 18400 },
};

/** Formulas and variables that get worse as they rise. The others get worse as they fall. */
const worseAbove = new Set([
  'operational.break_even_occupancy',
  'operational.expense_ratio',
  'loan.ltv',
  'operational.opex_per_unit',
  'rentroll.bad_debt',
  'rentroll.concessions',
  'leasing.days_on_market',
  'loan.debt_service',
  'loan.interest_rate',
  'loan.balance',
  'operational.opex',
  'operational.real_estate_taxes',
  'rentroll.vacancy_loss',
]);
/** The side a new threshold starts on: where the value gets worse. */
export const worseSide = (reference: string) => (worseAbove.has(reference) ? 'above' : 'below');

/** Months of history: 2025 and 2026. */
const HISTORY = 24;
/** Index of the month a day is in; days before the history count as its start. */
const monthIndex = (day: Date) => Math.min(HISTORY - 1, (day.getFullYear() - 2025) * 12 + day.getMonth());
/** Last day of a month of the history; December 2026 ends yesterday. */
const monthEnd = (index: number) => (index === HISTORY - 1 ? exampleYesterday : new Date(2025, index + 1, 0));

const known = new Map<string, number[]>();
/** The value of one asset at the end of every month. They never change, so each is worked out once. */
function assetSeries(reference: string, asset: string): number[] {
  const key = `${asset}/${reference}`;
  if (!known.has(key)) known.set(key, monthsOf(reference, asset));
  return known.get(key)!;
}

function monthsOf(reference: string, asset: string): number[] {
  const { base, spread } = shapes[reference] ?? { base: 95, spread: 3 };
  const story = stories[`${asset}/${reference}`];
  const last =
    reference === 'operational.current_physical_occupancy'
      ? assetMetrics(asset).occupancy
      : (story?.last ?? base + spread * vary(asset + reference));
  const slope = 0.4 * spread * vary(`${asset}${reference}slope`);
  return Array.from({ length: HISTORY }, (_, index) => {
    // Months of 2026 count from 0, the ones of 2025 are below it.
    const i = index - 12;
    if (i === 11) return last;
    const noise = spread * 0.08 * vary(asset + reference + months[index % 12] + (i < 0 ? '2025' : ''));
    // 2025 goes the same way back, so no value drifts away.
    if (!story) return last - (slope * (11 - Math.abs(i))) / 11 + noise;
    const moved = Math.max(0, i - story.turn) / (11 - story.turn);
    return story.from + (last - story.from) * moved + noise;
  });
}

/** An object at the end of every month. A fund or segment averages its assets, or adds them up for money and units. */
function seriesOf(reference: string, objects: string[]): number[] {
  const all = assetsOf(objects).map((asset) => assetSeries(reference, asset));
  if (!all.length) return [];
  return all[0].map((_, i) => {
    const sum = all.reduce((n, s) => n + s[i], 0);
    return shapes[reference]?.total ? sum : sum / all.length;
  });
}

/** The value of a series on a day: between the ends of the months around it. */
function valueOn(series: number[], day: Date) {
  const index = monthIndex(day);
  if (index < 1) return series[0];
  if (day >= exampleYesterday) return series[HISTORY - 1];
  const from = series[index - 1];
  return from + ((series[index] - from) * day.getDate()) / monthEnd(index).getDate();
}

/** The last days of the 11 months before a day, then the day itself. */
export const lastYear = (day: Date): Date[] =>
  Array.from({ length: 12 }, (_, i) => (i === 11 ? day : new Date(day.getFullYear(), day.getMonth() - 10 + i, 0)));

/** The value of the objects on each of those days, for a trend: the last one is the value on the day itself. */
export function yearOf(reference: string, objects: string[], day = exampleYesterday): number[] {
  const series = seriesOf(reference, objects);
  return series.length ? lastYear(day).map((d) => valueOn(series, d)) : [];
}

/** The same as rows of a 12-month chart. */
export const chartRows = (reference: string, objects: string[], day = exampleYesterday) => {
  const days = lastYear(day);
  return yearOf(reference, objects, day).map((value, i) => ({ month: months[days[i].getMonth()], value }));
};

// ---------------------------------------------------------------------------------------------------------------
// Dashboards where an alert can be reviewed

const dashboardPlaces = ['portfolio', 'object', 'financial', 'compare'] as const;
export type DashboardPlace = (typeof dashboardPlaces)[number];

export interface ReviewDashboardOption {
  /** `portfolio/Summary`. */
  id: string;
  place: DashboardPlace;
  name: string;
  /** With its type, where the type isn't shown as a heading: "Portfolio · Summary". */
  fullName: string;
  icon: IconName;
}
export interface DashboardGroup {
  label: string;
  options: ReviewDashboardOption[];
}

const placeName: Record<DashboardPlace, string> = {
  portfolio: 'Portfolio',
  object: 'Object',
  financial: 'Financial',
  compare: 'Compare',
};
const dashboardOption = (place: DashboardPlace, name: string): ReviewDashboardOption => ({
  id: `${place}/${name}`,
  place,
  name,
  fullName: `${placeName[place]} · ${name}`,
  icon: usagePlaces[place].icon,
});
/** A dashboard by its id. */
export const dashboardOf = (id: string) => {
  const [place, name] = id.split('/');
  return dashboardOption(place as DashboardPlace, name);
};

/** The dashboards that show a formula or variable, by type: the ones its alerts can be reviewed in. */
export const dashboardsWith = (reference: string): DashboardGroup[] => {
  const usage = entryOf(reference)?.usage ?? {};
  return dashboardPlaces
    .map((place) => ({
      label: usagePlaces[place].label,
      options: (usage[place] ?? []).map((name) => dashboardOption(place, name)),
    }))
    .filter((g) => g.options.length > 0);
};

// ---------------------------------------------------------------------------------------------------------------
// People

export const colleagues: MultiSelectOption[] = [
  { value: 'jordan', label: 'Jordan Davis', description: 'Portfolio manager (you)', person: true },
  { value: 'maria', label: 'Maria Lopez', description: 'Asset manager', person: true },
  { value: 'david', label: 'David Chen', description: 'Leasing manager', person: true },
  { value: 'sarah', label: 'Sarah Johnson', description: 'Property manager', person: true },
  { value: 'omar', label: 'Omar Haddad', description: 'Financial analyst', person: true },
  { value: 'lena', label: 'Lena Fischer', description: 'Asset manager', person: true },
  { value: 'tom', label: 'Tom Becker', description: 'Controller', person: true },
];

/** People at the clients. They get alerts in a summary email on a schedule, only about objects of their own fund; they have no Inbox. */
export const clientContacts: MultiSelectOption[] = [
  { value: 'evelyn', label: 'Evelyn Hart', description: 'evelyn.hart@example.com', person: true, group: 'Sunbelt Growth Fund' },
  { value: 'marcus', label: 'Marcus Webb', description: 'marcus.webb@example.com', person: true, group: 'Sunbelt Growth Fund' },
  { value: 'priya', label: 'Priya Nair', description: 'priya.nair@example.com', person: true, group: 'Urban Premium Fund II' },
  { value: 'grace', label: 'Grace Kim', description: 'grace.kim@example.com', person: true, group: 'Affordable Housing Fund' },
  { value: 'daniel', label: 'Daniel Ortiz', description: 'daniel.ortiz@example.com', person: true, group: 'Affordable Housing Fund' },
];

export type Repeat = 'once' | 'daily' | 'weekly';
export const repeats: { value: Repeat; label: string }[] = [
  { value: 'once', label: 'Once, when the value crosses a threshold' },
  { value: 'daily', label: 'Every day until the value is back to normal' },
  { value: 'weekly', label: 'Every Monday until the value is back to normal' },
];

// ---------------------------------------------------------------------------------------------------------------
// Alerts

/** An alert as people set it up. */
export interface AlertSettings {
  name: string;
  /** Reference of the formula or variable; empty in a new alert. */
  reference: string;
  /** Ids of assets, funds and segments. Each is checked on its own. */
  objects: string[];
  thresholds: Threshold[];
  /** Ids of the dashboards people can review it in. */
  dashboards: string[];
  /** Who gets it in the Inbox. */
  people: string[];
  /** Client contacts who get it in their summary email. */
  clients: string[];
  repeat: Repeat;
}

export interface AlertRule extends AlertSettings {
  id: string;
  /** A paused alert keeps its settings, checks nothing and notifies nobody. */
  active: boolean;
}

export const alertFields: (keyof AlertSettings)[] = ['name', 'reference', 'objects', 'thresholds', 'dashboards', 'people', 'clients', 'repeat'];
/** What people can change with Save, without the alert's id and whether it is on. */
export const settingsOf = (r: AlertRule) => Object.fromEntries(alertFields.map((f) => [f, r[f]])) as unknown as AlertSettings;

export const allAssets = portfolioAssets.map((a) => a.id);

const below = (value: string, level: ThresholdLevel): Threshold => ({ id: level, condition: 'below', value, level });
const above = (value: string, level: ThresholdLevel): Threshold => ({ id: level, condition: 'above', value, level });

export const sampleAlerts: AlertRule[] = [
  {
    id: 'bad-debt',
    name: 'Bad debt',
    reference: 'rentroll.bad_debt',
    objects: allAssets,
    thresholds: [above('18,000', 'warning')],
    dashboards: ['financial/Income Statement'],
    people: ['jordan', 'omar'],
    clients: [],
    repeat: 'once',
    active: true,
  },
  {
    id: 'dscr',
    name: 'DSCR covenant',
    reference: 'loan.dscr',
    objects: allAssets,
    thresholds: [below('1.3', 'warning'), below('1.2', 'critical')],
    dashboards: ['financial/Financial Covenant'],
    people: ['jordan', 'omar', 'tom'],
    clients: ['evelyn', 'priya'],
    repeat: 'daily',
    active: true,
  },
  {
    id: 'debt-yield',
    name: 'Low debt yield',
    reference: 'loan.debt_yield',
    objects: ['fund-sunbelt', 'fund-premium', 'fund-affordable'],
    thresholds: [below('9', 'warning')],
    dashboards: ['financial/Financial Covenant'],
    people: ['tom'],
    clients: [],
    repeat: 'weekly',
    active: false,
  },
  {
    id: 'expense-ratio',
    name: 'High expense ratio',
    reference: 'operational.expense_ratio',
    objects: allAssets,
    thresholds: [above('47', 'warning'), above('50', 'critical')],
    dashboards: ['portfolio/Detailed', 'object/Op Budget'],
    people: ['jordan', 'maria'],
    clients: [],
    repeat: 'weekly',
    active: true,
  },
  {
    id: 'ltv',
    name: 'Loan to value limit',
    reference: 'loan.ltv',
    objects: allAssets,
    thresholds: [above('65', 'warning'), above('70', 'critical')],
    dashboards: ['financial/Financial Covenant'],
    people: ['jordan', 'tom'],
    clients: ['priya'],
    repeat: 'once',
    active: true,
  },
  {
    id: 'noi-growth',
    name: 'NOI decline',
    reference: 'operational.noi_growth',
    objects: ['fund-sunbelt', 'fund-premium', 'fund-affordable', 'segment-texas'],
    thresholds: [below('2', 'warning'), below('0', 'critical')],
    dashboards: ['portfolio/Proxy Variance', 'compare/Summary'],
    people: ['jordan', 'sarah'],
    clients: ['evelyn'],
    repeat: 'once',
    active: true,
  },
  {
    id: 'occupancy',
    name: 'Low occupancy',
    reference: 'operational.current_physical_occupancy',
    objects: allAssets,
    thresholds: [below('93', 'warning'), below('90', 'critical')],
    dashboards: ['portfolio/Summary', 'object/Detailed', 'compare/Summary'],
    people: ['jordan', 'david', 'maria'],
    clients: ['evelyn'],
    repeat: 'daily',
    active: true,
  },
  {
    id: 'days-on-market',
    name: 'Slow leasing',
    reference: 'leasing.days_on_market',
    objects: allAssets,
    thresholds: [above('38', 'warning')],
    dashboards: ['object/Detailed'],
    people: ['jordan', 'david'],
    clients: [],
    repeat: 'weekly',
    active: true,
  },
  {
    id: 'rent',
    name: 'Rent out of range',
    reference: 'operational.avg_rent_per_unit',
    objects: ['riverside', 'harbor', 'kingsway', 'canal'],
    thresholds: [below('1,250', 'warning'), { ...above('2,400', 'warning'), id: 'high' }],
    dashboards: ['portfolio/Summary', 'object/Detailed'],
    people: ['maria'],
    clients: [],
    repeat: 'once',
    active: true,
  },
];

export const byName = (a: AlertRule, b: AlertRule) => a.name.localeCompare(b.name);

/** A new alert: every asset, one empty threshold, the person who creates it gets it. */
export const emptyAlert = (): AlertSettings => ({
  name: '',
  reference: '',
  objects: allAssets,
  thresholds: [{ id: 'first', condition: 'below', value: '', level: 'warning' }],
  dashboards: [],
  people: ['jordan'],
  clients: [],
  repeat: 'once',
});

/** The client contacts of an alert who hear about one object: the ones whose fund holds all of it. */
function clientsFor(alert: Pick<AlertSettings, 'clients'>, object: string) {
  return clientContacts.filter((c) => {
    const fund = objectOptions.find((o) => o.kind === 'fund' && o.label === c.group);
    const held = fund ? assetsOf([fund.id]) : [];
    return alert.clients.includes(c.value) && assetsOf([object]).every((a) => held.includes(a));
  });
}

/** Every object must reach someone: a colleague hears about all of them, a client only about the ones in their fund. */
function recipientProblem(alert: AlertSettings) {
  if (alert.people.length) return undefined;
  if (!alert.clients.length) return 'Select at least one person or client contact';
  const unheard = alert.objects.filter((id) => !clientsFor(alert, id).length).length;
  if (!unheard) return undefined;
  return `Select at least one person: ${counted(unheard, 'object')} ${unheard === 1 ? 'is' : 'are'} not in the funds of these clients`;
}

/** What keeps an alert from being saved, by field. */
export function alertProblems(alert: AlertSettings) {
  const entry = entryOf(alert.reference);
  const thresholds = thresholdProblems(alert.thresholds, (v) => formatLimit(entry, v));
  return {
    reference: entry ? undefined : 'Select a formula or variable',
    name: alert.name.trim() ? undefined : 'Enter a name',
    objects: alert.objects.length ? undefined : 'Select at least one object',
    thresholds,
    people: recipientProblem(alert),
  };
}
export const hasProblems = (p: ReturnType<typeof alertProblems>) =>
  !!(p.reference || p.name || p.objects || p.people || Object.keys(p.thresholds).length);

// ---------------------------------------------------------------------------------------------------------------
// Triggered alerts

export interface TriggeredAlert {
  /** `alert id/object id`: one object of one alert, whatever the day. */
  id: string;
  /**
   * This time past this threshold: the object, the level and the first day. Notifications and reviews are about one
   * crossing, so a review of an earlier one never hides what is past a threshold now.
   */
  crossing: string;
  alert: AlertRule;
  entry: Entry;
  object: FilterOption;
  value: number;
  threshold: Threshold;
  level: ThresholdLevel;
  /** The day the value is from. */
  day: Date;
  /** First day past this threshold, without a break since: when people were notified. */
  since: Date;
}

/** The first day of the current run past a threshold. */
function sinceOf(series: number[], threshold: Threshold, day: Date) {
  const start = new Date(2025, 0, 1);
  const first = new Date(day);
  while (first > start) {
    const before = new Date(first.getFullYear(), first.getMonth(), first.getDate() - 1);
    if (!crosses(valueOn(series, before), threshold)) break;
    first.setTime(before.getTime());
  }
  return first;
}

/** The level an object reaches on a day, if any: for the counts in the setup. */
export const levelOf = (alert: AlertSettings, object: string, day = exampleYesterday) =>
  crossedThreshold(valueOn(seriesOf(alert.reference, [object]), day), alert.thresholds)?.level;

/** The client contacts who may know about a triggered alert. */
export const clientsOf = ({ alert, object }: Pick<TriggeredAlert, 'alert' | 'object'>) => clientsFor(alert, object.id);

/** Everything past a threshold on a day: critical first, then the latest first. Paused alerts trigger nothing. */
export function triggeredAlerts(rules: AlertRule[], day = exampleYesterday): TriggeredAlert[] {
  return rules
    .filter((r) => r.active && entryOf(r.reference))
    .flatMap((alert) =>
      alert.objects.flatMap((id): TriggeredAlert[] => {
        const object = objectOptions.find((o) => o.id === id);
        const series = seriesOf(alert.reference, [id]);
        const value = valueOn(series, day);
        const threshold = crossedThreshold(value, alert.thresholds);
        if (!object || !threshold) return [];
        const since = sinceOf(series, threshold, day);
        return [
          {
            id: `${alert.id}/${id}`,
            crossing: `${alert.id}/${id}/${threshold.level}/${textDate(since)}`,
            alert,
            entry: entryOf(alert.reference)!,
            object,
            value,
            threshold,
            level: threshold.level,
            day,
            since,
          },
        ];
      }),
    )
    .sort((a, b) => bySeverity(a, b) || b.since.getTime() - a.since.getTime());
}
export const bySeverity = (a: { level: ThresholdLevel }, b: { level: ThresholdLevel }) =>
  (a.level === 'critical' ? 0 : 1) - (b.level === 'critical' ? 0 : 1);

/** Whether an object is part of the selected ones: itself, or every asset of a fund or segment. */
export const inScope = (selected: string[]) => {
  const assets = new Set(assetsOf(selected));
  return (t: TriggeredAlert) => assetsOf([t.object.id]).every((a) => assets.has(a));
};

/** How many alerts of each level were triggered at the end of every month of 2026, the month of `upTo` on that day. */
export const triggeredByMonth = (rules: AlertRule[], objects: string[], upTo = exampleYesterday) =>
  months.map((month, i) => {
    const end = new Date(2026, i + 1, 0);
    const found = triggeredAlerts(rules, end < upTo ? end : upTo).filter(inScope(objects));
    return {
      month,
      warning: found.filter((t) => t.level === 'warning').length,
      critical: found.filter((t) => t.level === 'critical').length,
    };
  });

/** "3 alerts", "1 alert". */
export const counted = (count: number, noun: string) => `${count} ${noun}${count === 1 ? '' : 's'}`;

const two = (n: number) => String(n).padStart(2, '0');
/** A date in text: 12/14/2026. */
export const textDate = (d: Date) => `${two(d.getMonth() + 1)}/${two(d.getDate())}/${d.getFullYear()}`;
/** A date in a table cell: Dec 14, 2026. */
export const cellDate = (d: Date) => `${months[d.getMonth()]} ${two(d.getDate())}, ${d.getFullYear()}`;
