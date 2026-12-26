// Sample formulas and variables of the portal (Settings > Formulas & Variables) for the EditorPage template stories.
// US residential metrics of a fictional portfolio; names, figures and places are made up. Formulas are built from the
// variables and from each other, so every expression here checks.
import { checkFormula, type ExpressionVariable } from '../../components/ExpressionEditor';
import type { IconName } from '../../components/Icon';

/** What a value is, so widgets know how to show it. */
export type ValueType = 'currency' | 'number' | 'percentage' | 'date' | 'sqft' | 'text';
export const valueTypes: { value: ValueType; label: string; unit?: string }[] = [
  { value: 'currency', label: 'Currency', unit: '$' },
  { value: 'number', label: 'Number' },
  { value: 'percentage', label: 'Percentage', unit: '%' },
  { value: 'date', label: 'Date' },
  { value: 'sqft', label: 'Sq ft', unit: 'sq ft' },
  { value: 'text', label: 'Text' },
];

/** How a variable's values over several periods become one. */
export const periodAggregations = {
  sum: { label: 'Sum', description: 'Adds up the values of all periods' },
  sumAnnualized: { label: 'Sum annualized', description: 'Adds up the values of all periods and scales them to 12 months' },
  first: { label: 'First', description: 'The value of the first period' },
  last: { label: 'Last', description: 'The value of the last period' },
  avg: { label: 'Avg', description: 'The average of all periods' },
  avgTimeWeighted: { label: 'Avg time weighted', description: 'The average of all periods, weighted by their length' },
  min: { label: 'Min', description: 'The lowest value of all periods' },
  max: { label: 'Max', description: 'The highest value of all periods' },
} as const;

/** How a variable's values for several legal entities become one. */
export const entityAggregations = {
  sum: { label: 'Sum', description: 'Adds up the values of all legal entities' },
  avg: { label: 'Avg', description: 'The average of all legal entities' },
  // For dates (and text), which can't be added up or averaged.
  sole: { label: 'Sole', description: 'Never combined: works only for assets with one legal entity' },
} as const;

/** Property management products the variables are read from. */
export type SourceProduct = 'Yardi' | 'AppFolio' | 'RealPage' | 'Entrata' | 'MRI Software' | 'ResMan';

/** Where a formula or a variable can be used, in the order of the menu. Icons as in the menu. */
export const usagePlaces = {
  formulas: { label: 'Formulas', icon: 'database-1' },
  portfolio: { label: 'Portfolio Dashboards', icon: 'bag' },
  object: { label: 'Object Dashboards', icon: '3d-box' },
  financial: { label: 'Financial Dashboards', icon: 'money' },
  compare: { label: 'Compare Dashboards', icon: 'chart' },
  pdf: { label: 'PDF Templates', icon: 'file-dock' },
  excel: { label: 'Excel Templates', icon: 'table' },
} as const satisfies Record<string, { label: string; icon: IconName }>;
export type UsagePlace = keyof typeof usagePlaces;
/** Names of the dashboards and templates that use it. Use in formulas comes from their expressions. */
export type Usage = Partial<Record<Exclude<UsagePlace, 'formulas'>, string[]>>;

interface EntryBase {
  id: string;
  name: string;
  /** `namespace.key`, lowercase: how expressions use it. */
  reference: string;
  description: string;
  valueType: ValueType;
  tags: string[];
  /** In the sRE Library. */
  library: boolean;
  usage: Usage;
}

export interface Formula extends EntryBase {
  kind: 'formula';
  expression: string;
  /** Its value for the current period, shown while the saved expression is unchanged. */
  result?: string;
}

/** Predefined: comes with the product and can't be changed. */
export interface Variable extends EntryBase {
  kind: 'variable';
  periodAggregation: keyof typeof periodAggregations;
  entityAggregation: keyof typeof entityAggregations;
  /** Products it is read from: the report there, and how many assets use that product. */
  sources: { product: SourceProduct; report: string; assets: number }[];
}

export type Entry = Formula | Variable;

/** Tags people can give a formula (Settings > Tags). */
export const allTags = ['Debt', 'Expenses', 'Income', 'Leasing', 'Lender reporting', 'Occupancy', 'Valuation'];

const rentRoll: Variable['sources'] = [
  { product: 'Yardi', report: 'Rent roll', assets: 5 },
  { product: 'AppFolio', report: 'Rent roll', assets: 3 },
  { product: 'RealPage', report: 'Lease details', assets: 2 },
  { product: 'Entrata', report: 'Rent roll', assets: 2 },
  { product: 'MRI Software', report: 'Lease ledger', assets: 1 },
  { product: 'ResMan', report: 'Rent roll', assets: 1 },
];
const ledger: Variable['sources'] = [
  { product: 'Yardi', report: 'Income statement', assets: 5 },
  { product: 'AppFolio', report: 'Income statement, 12 months', assets: 3 },
  { product: 'RealPage', report: 'General ledger', assets: 2 },
  { product: 'Entrata', report: 'Income statement', assets: 2 },
  { product: 'MRI Software', report: 'General ledger', assets: 1 },
  { product: 'ResMan', report: 'General ledger', assets: 1 },
];
const loans: Variable['sources'] = [
  { product: 'MRI Software', report: 'Loan schedule', assets: 9 },
  { product: 'Yardi', report: 'Debt management', assets: 5 },
];

const formula = (f: Omit<Formula, 'kind' | 'id'>): Formula => ({ ...f, kind: 'formula', id: f.reference });
const variable = (v: Omit<Variable, 'kind' | 'id'>): Variable => ({ ...v, kind: 'variable', id: v.reference });

const formulas: Formula[] = [
  formula({
    name: 'Average rent per unit',
    reference: 'operational.avg_rent_per_unit',
    description: 'Gross potential rent divided by all units, occupied or not.',
    valueType: 'currency',
    tags: ['Income', 'Leasing'],
    library: true,
    expression: 'ROUND(rentroll.gross_potential_rent / rentroll.total_units, 0)',
    result: '$1,726',
    usage: { portfolio: ['Summary'], object: ['Summary', 'Detailed'], compare: ['Op Budget'], excel: ['Rent Roll Summary'] },
  }),
  formula({
    name: 'Break-even occupancy',
    reference: 'operational.break_even_occupancy',
    description: 'Share of the gross potential rent needed to pay operating expenses and debt service.',
    valueType: 'percentage',
    tags: ['Occupancy', 'Debt'],
    library: false,
    expression: 'ROUND((operational.opex + loan.debt_service) / rentroll.gross_potential_rent * 100, 1)',
    result: '74.3%',
    usage: { financial: ['Financial Covenant'], pdf: ['Lender Compliance Package'] },
  }),
  formula({
    name: 'Cap rate',
    reference: 'valuation.cap_rate',
    description: 'Net operating income of a year as a share of the market value.',
    valueType: 'percentage',
    tags: ['Valuation'],
    library: true,
    expression: 'ROUND(operational.noi * 12 / valuation.market_value * 100, 2)',
    result: '6.08%',
    usage: { portfolio: ['Summary', 'Detailed'], compare: ['Summary'], pdf: ['Quarterly Investor Report'] },
  }),
  formula({
    name: 'Current physical occupancy',
    reference: 'operational.current_physical_occupancy',
    description: 'Occupied units as a share of all units on the selected date.',
    valueType: 'percentage',
    tags: ['Occupancy', 'Leasing'],
    library: true,
    expression: 'ROUND(rentroll.occupied_units / rentroll.total_units * 100, 1)',
    result: '94.6%',
    usage: {
      portfolio: ['Summary', 'Detailed'],
      object: ['Summary', 'Detailed'],
      compare: ['Summary'],
      pdf: ['Monthly Owner Report', 'Quarterly Investor Report'],
      excel: ['Rent Roll Summary'],
    },
  }),
  formula({
    name: 'Debt service coverage ratio',
    reference: 'loan.dscr',
    description: 'How many times net operating income covers debt service.',
    valueType: 'number',
    tags: ['Debt', 'Lender reporting'],
    library: true,
    expression: 'ROUND(operational.noi / loan.debt_service, 2)',
    result: '1.72',
    usage: { financial: ['Financial Covenant'], pdf: ['Lender Compliance Package'], excel: ['T12 Operating Statement'] },
  }),
  formula({
    name: 'Debt yield',
    reference: 'loan.debt_yield',
    description: 'Net operating income of a year as a share of the loan balance.',
    valueType: 'percentage',
    tags: ['Debt', 'Lender reporting'],
    library: false,
    expression: 'ROUND(operational.noi * 12 / loan.balance * 100, 1)',
    result: '10.3%',
    usage: { financial: ['Financial Covenant'], pdf: ['Lender Compliance Package'] },
  }),
  formula({
    name: 'Economic occupancy',
    reference: 'operational.economic_occupancy',
    description: 'Income collected as a share of the gross potential rent.',
    valueType: 'percentage',
    tags: ['Occupancy', 'Income'],
    library: true,
    expression: 'ROUND(operational.egi / rentroll.gross_potential_rent * 100, 1)',
    result: '97.4%',
    usage: { portfolio: ['Detailed'], object: ['Detailed'], excel: ['Rent Roll Summary'] },
  }),
  formula({
    name: 'Effective gross income',
    reference: 'operational.egi',
    description: 'Income actually collected: gross potential rent less vacancy, concessions and bad debt, plus other income.',
    valueType: 'currency',
    tags: ['Income'],
    library: true,
    expression: `rentroll.gross_potential_rent
  - rentroll.vacancy_loss
  - rentroll.concessions
  - rentroll.bad_debt
  + operational.other_income`,
    result: '$4.17M',
    usage: {
      portfolio: ['Op Budget', 'Summary', 'Detailed'],
      object: ['Op Budget', 'Detailed'],
      financial: ['Income Statement'],
      compare: ['Op Budget'],
      pdf: ['Monthly Owner Report'],
      excel: ['Budget Variance Workbook', 'T12 Operating Statement'],
    },
  }),
  formula({
    name: 'Expense ratio',
    reference: 'operational.expense_ratio',
    description: 'Operating expenses as a share of effective gross income.',
    valueType: 'percentage',
    tags: ['Expenses'],
    library: true,
    expression: 'ROUND(operational.opex / operational.egi * 100, 1)',
    result: '43.2%',
    usage: { portfolio: ['Detailed'], object: ['Op Budget'], compare: ['Summary'] },
  }),
  formula({
    name: 'Loan to value',
    reference: 'loan.ltv',
    description: 'Loan balance as a share of the market value.',
    valueType: 'percentage',
    tags: ['Debt', 'Valuation'],
    library: true,
    expression: 'ROUND(loan.balance / valuation.market_value * 100, 1)',
    result: '59.0%',
    usage: { financial: ['Financial Covenant'], pdf: ['Lender Compliance Package', 'Quarterly Investor Report'] },
  }),
  formula({
    name: 'Net cash flow',
    reference: 'loan.net_cash_flow',
    description: 'Net operating income left after debt service.',
    valueType: 'currency',
    tags: ['Debt', 'Income'],
    library: true,
    expression: 'operational.noi - loan.debt_service',
    result: '$990K',
    usage: { financial: ['FCF (Detailed)'], pdf: ['Quarterly Investor Report'] },
  }),
  formula({
    name: 'Net operating income',
    reference: 'operational.noi',
    description: 'Effective gross income less operating expenses, before debt service and capital expenses.',
    valueType: 'currency',
    tags: ['Income', 'Lender reporting'],
    library: true,
    expression: 'operational.egi - operational.opex',
    result: '$2.37M',
    usage: {
      portfolio: ['Op Budget', 'Summary', 'Detailed', 'Proxy Variance'],
      object: ['Op Budget', 'Summary', 'Detailed'],
      financial: ['Income Statement', 'FCF (Detailed)'],
      compare: ['Op Budget', 'Summary'],
      pdf: ['Monthly Owner Report', 'Quarterly Investor Report'],
      excel: ['Budget Variance Workbook', 'T12 Operating Statement'],
    },
  }),
  formula({
    name: 'NOI growth',
    reference: 'operational.noi_growth',
    description: 'Change of net operating income against the same month of the previous year.',
    valueType: 'percentage',
    tags: ['Income'],
    library: false,
    expression: 'ROUND((operational.noi - PREV(operational.noi, 12)) / PREV(operational.noi, 12) * 100, 1)',
    result: '4.4%',
    usage: { portfolio: ['Proxy Variance'], compare: ['Summary'] },
  }),
  formula({
    name: 'NOI margin',
    reference: 'operational.noi_margin',
    description: 'Net operating income as a share of effective gross income.',
    valueType: 'percentage',
    tags: ['Income'],
    library: true,
    expression: 'ROUND(operational.noi / operational.egi * 100, 1)',
    result: '56.8%',
    usage: { portfolio: ['Summary'], financial: ['Income Statement'], pdf: ['Monthly Owner Report'] },
  }),
  formula({
    name: 'NOI per unit',
    reference: 'operational.noi_per_unit',
    description: 'Net operating income divided by all units.',
    valueType: 'currency',
    tags: ['Income'],
    library: false,
    expression: 'ROUND(operational.noi / rentroll.total_units, 0)',
    result: '$956',
    usage: { compare: ['Summary'] },
  }),
  formula({
    name: 'Operating expenses per unit',
    reference: 'operational.opex_per_unit',
    description: 'Operating expenses divided by all units.',
    valueType: 'currency',
    tags: ['Expenses'],
    library: false,
    expression: 'ROUND(operational.opex / rentroll.total_units, 0)',
    result: '$726',
    usage: {},
  }),
  formula({
    name: 'Rent per square foot',
    reference: 'operational.rent_per_sq_ft',
    description: 'Gross potential rent divided by the rentable area.',
    valueType: 'currency',
    tags: ['Income', 'Leasing'],
    library: true,
    expression: 'ROUND(rentroll.gross_potential_rent / rentroll.rentable_area, 2)',
    result: '$1.99',
    usage: { object: ['Detailed'], compare: ['Op Budget'], excel: ['Rent Roll Summary'] },
  }),
];

const variables: Variable[] = [
  variable({
    name: 'Acquisition date',
    reference: 'asset.acquisition_date',
    description: 'Date the asset was bought.',
    valueType: 'date',
    tags: ['Valuation'],
    library: true,
    periodAggregation: 'first',
    entityAggregation: 'sole',
    sources: [{ product: 'MRI Software', report: 'Asset register', assets: 14 }],
    usage: { object: ['Summary'], pdf: ['Quarterly Investor Report'] },
  }),
  variable({
    name: 'Bad debt',
    reference: 'rentroll.bad_debt',
    description: 'Rent written off as uncollectable.',
    valueType: 'currency',
    tags: ['Income'],
    library: true,
    periodAggregation: 'sum',
    entityAggregation: 'sum',
    sources: ledger,
    usage: { financial: ['Income Statement'], excel: ['T12 Operating Statement'] },
  }),
  variable({
    name: 'Concessions',
    reference: 'rentroll.concessions',
    description: 'Discounts given to residents, such as a free month.',
    valueType: 'currency',
    tags: ['Income', 'Leasing'],
    library: true,
    periodAggregation: 'sum',
    entityAggregation: 'sum',
    sources: rentRoll,
    usage: { financial: ['Income Statement'], excel: ['T12 Operating Statement'] },
  }),
  variable({
    name: 'Days on market',
    reference: 'leasing.days_on_market',
    description: 'Days from the listing of a unit to its signed lease.',
    valueType: 'number',
    tags: ['Leasing'],
    library: true,
    periodAggregation: 'avg',
    entityAggregation: 'avg',
    sources: rentRoll.slice(0, 4),
    usage: { object: ['Detailed'], pdf: ['Monthly Owner Report'] },
  }),
  variable({
    name: 'Debt service',
    reference: 'loan.debt_service',
    description: 'Interest and principal paid on the loans.',
    valueType: 'currency',
    tags: ['Debt', 'Lender reporting'],
    library: true,
    periodAggregation: 'sum',
    entityAggregation: 'sum',
    sources: loans,
    usage: { financial: ['FCF (Detailed)', 'Financial Covenant'], pdf: ['Lender Compliance Package'] },
  }),
  variable({
    name: 'Gross potential rent',
    reference: 'rentroll.gross_potential_rent',
    description: 'Rent if every unit were leased at its market or contract rent.',
    valueType: 'currency',
    tags: ['Income', 'Leasing'],
    library: true,
    periodAggregation: 'sum',
    entityAggregation: 'sum',
    sources: rentRoll,
    usage: {
      portfolio: ['Op Budget', 'Detailed'],
      object: ['Op Budget', 'Detailed'],
      financial: ['Income Statement'],
      compare: ['Op Budget'],
      excel: ['Rent Roll Summary', 'T12 Operating Statement'],
    },
  }),
  variable({
    name: 'Interest rate',
    reference: 'loan.interest_rate',
    description: 'Current rate of the loan, fixed or floating.',
    valueType: 'percentage',
    tags: ['Debt'],
    library: true,
    periodAggregation: 'avgTimeWeighted',
    entityAggregation: 'avg',
    sources: loans,
    usage: { financial: ['Financial Covenant'] },
  }),
  variable({
    name: 'Last lease end date',
    reference: 'rentroll.last_lease_end_date',
    description: 'End date of the lease that runs longest.',
    valueType: 'date',
    tags: ['Leasing'],
    library: true,
    periodAggregation: 'max',
    entityAggregation: 'sole',
    sources: rentRoll,
    usage: { object: ['Detailed'] },
  }),
  variable({
    name: 'Loan balance',
    reference: 'loan.balance',
    description: 'Principal still owed on the loans.',
    valueType: 'currency',
    tags: ['Debt', 'Lender reporting'],
    library: true,
    periodAggregation: 'last',
    entityAggregation: 'sum',
    sources: loans,
    usage: { financial: ['Financial Covenant'], pdf: ['Quarterly Investor Report'] },
  }),
  variable({
    name: 'Lowest asking rent',
    reference: 'leasing.lowest_asking_rent',
    description: 'Lowest rent a vacant unit was listed at.',
    valueType: 'currency',
    tags: ['Leasing'],
    library: true,
    periodAggregation: 'min',
    entityAggregation: 'avg',
    sources: rentRoll.slice(0, 3),
    usage: { object: ['Detailed'] },
  }),
  variable({
    name: 'Market value',
    reference: 'valuation.market_value',
    description: 'Value from the latest appraisal.',
    valueType: 'currency',
    tags: ['Valuation'],
    library: true,
    periodAggregation: 'last',
    entityAggregation: 'sum',
    sources: [{ product: 'MRI Software', report: 'Appraisals', assets: 14 }],
    usage: { portfolio: ['Summary'], pdf: ['Quarterly Investor Report'] },
  }),
  variable({
    name: 'Occupied units',
    reference: 'rentroll.occupied_units',
    description: 'Units with a resident on the selected date.',
    valueType: 'number',
    tags: ['Occupancy'],
    library: true,
    periodAggregation: 'last',
    entityAggregation: 'sum',
    sources: rentRoll,
    usage: { portfolio: ['Detailed'], object: ['Detailed'], excel: ['Rent Roll Summary'] },
  }),
  variable({
    name: 'Operating expenses',
    reference: 'operational.opex',
    description: 'Cost of running the assets: payroll, repairs, utilities, insurance, taxes and management fees.',
    valueType: 'currency',
    tags: ['Expenses'],
    library: true,
    periodAggregation: 'sum',
    entityAggregation: 'sum',
    sources: ledger,
    usage: {
      portfolio: ['Op Budget', 'Detailed'],
      object: ['Op Budget'],
      financial: ['Income Statement'],
      compare: ['Op Budget'],
      excel: ['Budget Variance Workbook', 'T12 Operating Statement'],
    },
  }),
  variable({
    name: 'Other income',
    reference: 'operational.other_income',
    description: 'Income besides rent: parking, storage, laundry, fees.',
    valueType: 'currency',
    tags: ['Income'],
    library: true,
    periodAggregation: 'sum',
    entityAggregation: 'sum',
    sources: ledger,
    usage: { financial: ['Income Statement'] },
  }),
  variable({
    name: 'Property manager',
    reference: 'asset.property_manager',
    description: 'Company that manages the asset.',
    valueType: 'text',
    tags: [],
    library: true,
    periodAggregation: 'last',
    entityAggregation: 'sole',
    sources: ledger,
    usage: { object: ['Summary'], pdf: ['Monthly Owner Report'] },
  }),
  variable({
    name: 'Real estate taxes',
    reference: 'operational.real_estate_taxes',
    description: 'Property taxes, shown for a full year.',
    valueType: 'currency',
    tags: ['Expenses'],
    library: true,
    periodAggregation: 'sumAnnualized',
    entityAggregation: 'sum',
    sources: ledger,
    usage: { financial: ['Income Statement'], excel: ['Budget Variance Workbook'] },
  }),
  variable({
    name: 'Rentable area',
    reference: 'rentroll.rentable_area',
    description: 'Area of all units that can be leased.',
    valueType: 'sqft',
    tags: ['Leasing'],
    library: true,
    periodAggregation: 'last',
    entityAggregation: 'sum',
    sources: rentRoll,
    usage: { object: ['Summary'], excel: ['Rent Roll Summary'] },
  }),
  variable({
    name: 'Total units',
    reference: 'rentroll.total_units',
    description: 'All units of the assets, occupied or not.',
    valueType: 'number',
    tags: ['Occupancy'],
    library: true,
    periodAggregation: 'last',
    entityAggregation: 'sum',
    sources: rentRoll,
    usage: { portfolio: ['Summary'], object: ['Summary'], excel: ['Rent Roll Summary'] },
  }),
  variable({
    name: 'Vacancy loss',
    reference: 'rentroll.vacancy_loss',
    description: 'Rent missed on vacant units.',
    valueType: 'currency',
    tags: ['Income', 'Occupancy'],
    library: true,
    periodAggregation: 'sum',
    entityAggregation: 'sum',
    sources: rentRoll,
    usage: { portfolio: ['Detailed'], financial: ['Income Statement'], excel: ['T12 Operating Statement'] },
  }),
];

export const byName = (a: Entry, b: Entry) => a.name.localeCompare(b.name);

/** Every formula and variable, in list order: by name, both kinds together. */
export const entries: Entry[] = [...formulas, ...variables].sort(byName);

/** Finds a reference in an expression as a whole word: `operational.noi`, not `operational.noi_margin`. */
const referenceIn = (reference: string) => new RegExp(`(?<![\\w.])${reference.replace('.', '\\.')}(?![\\w.])`, 'g');

/** Formulas whose expression uses the entry. */
export const formulasUsing = (entry: Entry, all: Entry[]) =>
  all.filter((e): e is Formula => e.kind === 'formula' && e.id !== entry.id && referenceIn(entry.reference).test(e.expression));

/** Where an entry is used: a group per place that uses it, in the order of the menu. Formulas come with their id. */
export const usageOf = (entry: Entry, all: Entry[]): { place: UsagePlace; items: { name: string; id?: string }[] }[] =>
  (Object.keys(usagePlaces) as UsagePlace[])
    .map((place) => ({
      place,
      items:
        place === 'formulas'
          ? formulasUsing(entry, all).map(({ name, id }) => ({ name, id }))
          : (entry.usage[place] ?? []).map((name) => ({ name })),
    }))
    .filter((g) => g.items.length > 0);

/** An expression after one of its references was renamed. */
export const renameReference = (expression: string, from: string, to: string) => expression.replace(referenceIn(from), to);

/** Everything an expression can use: all formulas and variables but the formula itself. */
export const expressionVariables = (all: Entry[], except?: string): ExpressionVariable[] =>
  all
    .filter((e) => e.id !== except)
    .map((e) => ({
      reference: e.reference,
      name: e.name,
      unit: valueTypes.find((t) => t.value === e.valueType)?.unit,
      formula: e.kind === 'formula',
    }));

/** The settings of a formula people edit, saved together. (The sRE Library switch applies right away.) */
export type FormulaDraft = Pick<Formula, 'name' | 'reference' | 'description' | 'valueType' | 'tags' | 'expression'>;

export const emptyDraft: FormulaDraft = {
  name: '',
  reference: '',
  description: '',
  valueType: 'currency',
  tags: [],
  expression: '',
};

/** What keeps a formula from being saved, by field. */
export function draftProblems(draft: FormulaDraft, all: Entry[], id?: string) {
  const taken = all.find((e) => e.id !== id && e.reference === draft.reference);
  return {
    name: draft.name.trim() ? undefined : 'Enter a name',
    reference: !draft.reference
      ? 'Enter a reference'
      : !/^[a-z_][a-z0-9_]*\.[a-z_][a-z0-9_]*$/.test(draft.reference)
        ? 'Use a namespace, a dot and a key, all lowercase: operational.noi'
        : taken
          ? `Already used by ${taken.name}`
          : undefined,
    expression: !draft.expression.trim() || checkFormula(draft.expression, expressionVariables(all, id)).length > 0,
  };
}
