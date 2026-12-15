// Sample formulas, variables and a widget configuration for the ExpressionEditor stories.
// Rental real estate metrics for the fictional portfolio in realEstate.tsx; names and figures are made up.
import type { ExpressionVariable } from '../../components/ExpressionEditor';

/** Portfolio variables a KPI formula can use. */
export const portfolioVariables: ExpressionVariable[] = [
  { name: 'GRI', label: 'Gross rental income', unit: '€' },
  { name: 'VACANCY_LOSS', label: 'Vacancy loss', unit: '€' },
  { name: 'BAD_DEBT', label: 'Bad debt', unit: '€' },
  { name: 'OTHER_INCOME', label: 'Other income', unit: '€' },
  { name: 'EGI', label: 'Effective gross income', unit: '€' },
  { name: 'OPEX', label: 'Operating expenses', unit: '€' },
  {
    name: 'RECOVERABLE_OPEX',
    label: 'Recoverable operating expenses',
    unit: '€',
  },
  { name: 'NOI', label: 'Net operating income', unit: '€' },
  { name: 'NOI_BUDGET', label: 'Net operating income, budget', unit: '€' },
  { name: 'CAPEX', label: 'Capital expenditure', unit: '€' },
  { name: 'MARKET_VALUE', label: 'Market value', unit: '€' },
  { name: 'LETTABLE_AREA', label: 'Lettable area', unit: 'm²' },
  { name: 'LET_AREA', label: 'Let area', unit: 'm²' },
  { name: 'ERV', label: 'Estimated rental value', unit: '€' },
  { name: 'WALT', label: 'Weighted average lease term', unit: 'years' },
];

export const sampleFormulas = {
  noi: 'EGI - (OPEX - RECOVERABLE_OPEX)',
  occupancy: 'ROUND(LET_AREA / LETTABLE_AREA * 100, 1)',
  egi: `// Effective gross income
GRI
  - VACANCY_LOSS
  - BAD_DEBT
  + OTHER_INCOME`,
  opexAlert: `// Alert when operating expenses grow more than 10% year on year
(OPEX - PREV(OPEX, 12)) / PREV(OPEX, 12) * 100 > 10`,
  withErrors: `// Net initial yield
ROUND((NOI - VACANCY) / MARKET_VALUE * 100, 2`,
};

/** A dashboard chart widget configuration, as customer success edits it. */
export const widgetConfig = `{
  "type": "chart",
  "title": "Net Operating Income",
  "chart": "column",
  "period": { "preset": "ytd", "granularity": "month" },
  "series": [
    { "metric": "NOI", "name": "Actual", "color": "chart-1" },
    { "metric": "NOI_BUDGET", "name": "Budget", "color": "chart-comparison" }
  ],
  "filters": { "useType": ["office", "retail"], "properties": "all" },
  "showLegend": true,
  "decimals": 0,
  "target": null
}`;

/** The same configuration with a missing comma after "chart". */
export const widgetConfigInvalid = widgetConfig.replace('"chart": "column",', '"chart": "column"');
