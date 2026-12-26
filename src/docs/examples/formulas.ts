// Sample formulas, variables and a widget configuration for the ExpressionEditor stories.
// Rental real estate metrics for the fictional portfolio in realEstate.tsx; names and figures are made up.
// Expressions use references (namespace.key, lowercase); names are only shown in suggestions.
import type { ExpressionVariable } from '../../components/ExpressionEditor';

/** Portfolio variables a KPI formula can use. */
export const portfolioVariables: ExpressionVariable[] = [
  { reference: 'rentroll.gri', name: 'Gross rental income', unit: '$' },
  { reference: 'rentroll.vacancy_loss', name: 'Vacancy loss', unit: '$' },
  { reference: 'rentroll.bad_debt', name: 'Bad debt', unit: '$' },
  { reference: 'rentroll.noi', name: 'Net operating income', unit: '$' },
  { reference: 'rentroll.lettable_area', name: 'Lettable area', unit: 'm²' },
  { reference: 'rentroll.let_area', name: 'Let area', unit: 'm²' },
  { reference: 'rentroll.erv', name: 'Estimated rental value', unit: '$' },
  { reference: 'rentroll.walt', name: 'Weighted average lease term', unit: 'years' },
  { reference: 'operational.other_income', name: 'Other income', unit: '$' },
  { reference: 'operational.egi', name: 'Effective gross income', unit: '$', formula: true },
  { reference: 'operational.opex', name: 'Operating expenses', unit: '$' },
  { reference: 'operational.recoverable_opex', name: 'Recoverable operating expenses', unit: '$' },
  { reference: 'operational.current_physical_occupancy', name: 'Current physical occupancy', unit: '%', formula: true },
  { reference: 'operational.avg_rent_per_unit', name: 'Average rent per unit', unit: '$', formula: true },
  { reference: 'budget.noi', name: 'Net operating income, budget', unit: '$' },
  { reference: 'valuation.market_value', name: 'Market value', unit: '$' },
];

export const sampleFormulas = {
  noi: 'operational.egi - (operational.opex - operational.recoverable_opex)',
  occupancy: 'ROUND(rentroll.let_area / rentroll.lettable_area * 100, 1)',
  egi: `// Effective gross income
rentroll.gri
  - rentroll.vacancy_loss
  - rentroll.bad_debt
  + operational.other_income`,
  opexAlert: `// Alert when operating expenses grow more than 10% year on year
(operational.opex - PREV(operational.opex, 12)) / PREV(operational.opex, 12) * 100 > 10`,
  withErrors: `// Net initial yield
ROUND((rentroll.noi - rentroll.vacancy) / valuation.market_value * 100, 2`,
  perArea: 'rentroll.noi / rentroll.lettable_area',
};

/** A dashboard chart widget configuration, as customer success edits it. */
export const widgetConfig = `{
  "type": "chart",
  "title": "Net Operating Income",
  "chart": "column",
  "period": { "preset": "ytd", "granularity": "month" },
  "series": [
    { "metric": "rentroll.noi", "name": "Actual", "color": "chart-1" },
    { "metric": "budget.noi", "name": "Budget", "color": "chart-comparison" }
  ],
  "filters": { "useType": ["office", "retail"], "properties": "all" },
  "showLegend": true,
  "decimals": 0,
  "target": null
}`;

/** The same configuration with a missing comma after "chart". */
export const widgetConfigInvalid = widgetConfig.replace('"chart": "column",', '"chart": "column"');
