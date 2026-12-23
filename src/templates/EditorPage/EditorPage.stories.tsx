import type { Meta, StoryObj } from '@storybook/react-vite';
import { specDescription } from '../../docs/spec';
import { templateFrame } from '../../docs/templateFrame';
import { deviceFrame } from '../../docs/deviceFrame';
import { FormulasPage } from '../../docs/examples/formulasPage';
import { EditorPage } from './EditorPage';
import spec from './EditorPage.spec.md?raw';

const meta = {
  title: 'Templates/EditorPage',
  component: EditorPage,
  decorators: [templateFrame],
  parameters: { layout: 'fullscreen', docs: { description: { component: specDescription(spec) } } },
  args: { navigation: null, listTitle: 'Formulas & Variables', recordId: '', title: '' },
  render: () => <FormulasPage />,
} satisfies Meta<typeof EditorPage>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * A formula open (Settings > Formulas & Variables): on the left the Formulas and Variables tabs with their list,
 * under the search and the Filter button; on the right the settings of the open one, its expression, and where it is
 * used. Another tab changes only the list, so people can look up a variable while they write an expression. Edit
 * anything: the floating footer counts the changes, with Save Changes and Discard Changes. The sRE Library switch
 * applies right away.
 */
export const Default: Story = {};

/**
 * A variable open. Variables are predefined: their settings are plain text, with the period and legal entity
 * aggregation and what each one does. Instead of an expression they show their sources, the products the data comes
 * from.
 */
export const Variable: Story = {
  render: () => <FormulasPage defaultOpen="rentroll.gross_potential_rent" />,
};

/**
 * Unsaved changes: the floating footer over the editor, and an "Unsaved" badge on the formula in the list, so people
 * can look at another one and come back.
 */
export const UnsavedChanges: Story = {
  render: () => (
    <FormulasPage
      defaultOpen="operational.break_even_occupancy"
      defaultChanges={{
        tags: ['Occupancy', 'Debt', 'Lender reporting'],
        expression: 'ROUND((operational.opex + loan.debt_service) / (rentroll.gross_potential_rent + operational.other_income) * 100, 1)',
      }}
    />
  ),
};

/**
 * Changes that can't be saved: a reference without a namespace, an unknown variable in the expression. Each problem
 * shows where it is, and Save Changes is off until both are fixed.
 */
export const WithErrors: Story = {
  render: () => (
    <FormulasPage
      defaultOpen="valuation.cap_rate"
      defaultChanges={{ reference: 'cap_rate', expression: 'ROUND(operational.noi * 12 / valuation.price * 100, 2)' }}
    />
  ),
};

/** New Formula: the same editor, empty, without Used In. Save Formula turns on once it has a name, a reference and a valid expression. */
export const NewFormula: Story = {
  render: () => <FormulasPage defaultOpen="new" />,
};

/**
 * The search looks in both tabs at once: the results are grouped, the open tab's group first. Pick the other tab to
 * bring its group to the top.
 */
export const Search: Story = {
  render: () => <FormulasPage defaultQuery="debt" />,
};

/** The search finds nothing in either tab: an `Empty` in the list. The open formula stays. */
export const NoResults: Story = {
  render: () => <FormulasPage defaultQuery="absorption" />,
};

/** Loading: the page header and the toolbar are there, the list and the editor show skeletons shaped like them. */
export const Loading: Story = {
  render: () => <FormulasPage loading />,
};

/** Phone (384px): the list takes the page, with its tabs, under the search and the Filter button. Open an item to see it in place of the list. */
export const Mobile: Story = {
  decorators: [deviceFrame('phone')],
};

/** Phone, a formula open: its name in the page header with a back button to the list, one field to a line. */
export const MobileFormula: Story = {
  decorators: [deviceFrame('phone')],
  render: () => <FormulasPage defaultRecord />,
};

/** Phone, a variable open. */
export const MobileVariable: Story = {
  decorators: [deviceFrame('phone')],
  render: () => <FormulasPage defaultRecord defaultOpen="rentroll.gross_potential_rent" />,
};

/** Tablet in portrait (768px): one thing at a time, as on a phone, with two fields to a line. */
export const Tablet: Story = {
  decorators: [deviceFrame('tablet')],
  render: () => <FormulasPage defaultRecord />,
};
