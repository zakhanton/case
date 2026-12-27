import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { specDescription } from '../../docs/spec';
import { templateFrame } from '../../docs/templateFrame';
import { deviceFrame } from '../../docs/deviceFrame';
import { PortalNavigation } from '../../docs/examples/navigation';
import {
  BudgetAnalysisAlert,
  BudgetsTable,
  UnitsTable,
  budgetsActions,
  budgetsHeader,
  budgetsHeaderEmpty,
  budgetsHeaderLoading,
  budgetsHeaderNoResults,
  budgetsSearch,
  filterButton,
  unitsHeader,
  unitsSearch,
  unitsSelectionActions,
} from '../../docs/examples/lists';
import { Alert } from '../../components/Alert';
import { Button } from '../../components/Button';
import { FloatingFooter } from '../../components/Footer';
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '../../components/Empty';
import { Icon } from '../../components/Icon';
import { Input } from '../../components/Input';
import { ListPage, ListPageSkeleton } from './ListPage';
import spec from './ListPage.spec.md?raw';

/** The units list with its selection: select units and the floating footer appears. */
function UnitsPage() {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  return (
    <ListPage
      navigation={<PortalNavigation defaultSettings />}
      header={unitsHeader}
      search={unitsSearch}
      filters={filterButton}
      footer={
        <FloatingFooter
          count={selected.size}
          countLabel={`${selected.size} ${selected.size === 1 ? 'unit' : 'units'} selected`}
          actions={unitsSelectionActions}
          onClose={() => setSelected(new Set())}
        />
      }
    >
      <UnitsTable selected={selected} onSelectedChange={setSelected} />
    </ListPage>
  );
}

const meta = {
  title: 'Templates/ListPage',
  component: ListPage,
  decorators: [templateFrame],
  parameters: {
    layout: 'fullscreen',
    docs: { description: { component: specDescription(spec) } },
  },
  args: { navigation: null },
  render: () => <UnitsPage />,
} satisfies Meta<typeof ListPage>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Simple table (Settings > Mapping > Units): dense `m` rows of text, a checkbox column, units grouped by asset
 * in tree rows (counter badge with the asset's unit count), sortable columns, status badges, pagination under the
 * table. Select units: the floating footer appears.
 */
export const SimpleTable: Story = {};

/**
 * Complex table (Operational budgets): `xl` rows with the asset photo (empty frame where an asset has none), the
 * asset name and "Legal entity · PMC" in the pinned first column, a version picker, status with the assignee,
 * thread counts and a row menu. Header badges and toolbar actions for the whole list. Above the toolbar, the
 * analysis alert: its buttons open popups of the budgets to finalize and the failed imports.
 */
export const ComplexTable: Story = {
  render: () => (
    <ListPage
      navigation={<PortalNavigation defaultCollapsed />}
      header={budgetsHeader}
      alert={<BudgetAnalysisAlert />}
      search={budgetsSearch}
      filters={filterButton}
      actions={budgetsActions}
    >
      <BudgetsTable />
    </ListPage>
  ),
};

/**
 * Analysis alert with the Finalize Imports popup open: one `double` item per budget with the asset photo, name,
 * "Legal entity · PMC" and, at the right, when the analysis finished.
 */
export const AnalysisAlert: Story = {
  render: () => (
    <ListPage
      navigation={<PortalNavigation defaultCollapsed />}
      header={budgetsHeader}
      alert={<BudgetAnalysisAlert open="finalize" />}
      search={budgetsSearch}
      filters={filterButton}
      actions={budgetsActions}
    >
      <BudgetsTable />
    </ListPage>
  ),
};

/**
 * Loading: the page header, alert and toolbar are there with skeletons for the header badges, the table area shows a `ListPageSkeleton` shaped like the
 * budgets table.
 */
export const Loading: Story = {
  render: () => (
    <ListPage
      navigation={<PortalNavigation defaultCollapsed />}
      header={budgetsHeaderLoading}
      alert={<BudgetAnalysisAlert />}
      search={budgetsSearch}
      filters={filterButton}
      actions={budgetsActions}
      loading
      skeleton={<ListPageSkeleton size="xl" columns={7} rows={8} media pinned />}
    />
  ),
};

/** No search results: an `Empty` in place of the table; the toolbar stays so the search can be changed. */
export const NoResults: Story = {
  render: () => (
    <ListPage
      navigation={<PortalNavigation defaultSettings />}
      header={unitsHeader}
      search={<Input leadingIcon="search" defaultValue="Bayside" aria-label="Search by asset" />}
      filters={filterButton}
      empty={
        <Empty outline role="status">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Icon name="search" size={24} />
            </EmptyMedia>
            <EmptyTitle>No Units Found</EmptyTitle>
            <EmptyDescription>No asset matches "Bayside". Check the spelling or clear the search.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button>Clear Search</Button>
          </EmptyContent>
        </Empty>
      }
    />
  ),
};

/** Budgets, no search results: the count badge shows none of all budgets. */
export const BudgetsNoResults: Story = {
  render: () => (
    <ListPage
      navigation={<PortalNavigation defaultCollapsed />}
      header={budgetsHeaderNoResults}
      search={<Input leadingIcon="search" defaultValue="Bayside" aria-label="Search budgets" />}
      filters={filterButton}
      actions={budgetsActions}
      empty={
        <Empty outline role="status">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Icon name="search" size={24} />
            </EmptyMedia>
            <EmptyTitle>No Budgets Found</EmptyTitle>
            <EmptyDescription>No asset, entity or PMC matches "Bayside". Check the spelling or clear the search.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button>Clear Search</Button>
          </EmptyContent>
        </Empty>
      }
    />
  ),
};

/** No budgets for this stage and year yet: the next step is to import the first files. */
export const NoBudgetsYet: Story = {
  render: () => (
    <ListPage
      navigation={<PortalNavigation defaultCollapsed />}
      header={budgetsHeaderEmpty}
      search={budgetsSearch}
      filters={filterButton}
      actions={budgetsActions}
      empty={
        <Empty outline>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Icon name="wallet-alt" size={24} />
            </EmptyMedia>
            <EmptyTitle>No Budgets Yet</EmptyTitle>
            <EmptyDescription>Import the budget files of your assets to start the internal budgets for 2027.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="primary" leadingIcon="upload">
              Import Budgets
            </Button>
          </EmptyContent>
        </Empty>
      }
    />
  ),
};

/** The budgets could not be loaded: a `danger` alert where the table would be, with a way to try again. */
export const LoadFailed: Story = {
  render: () => (
    <ListPage
      navigation={<PortalNavigation defaultCollapsed />}
      header={budgetsHeaderEmpty}
      search={budgetsSearch}
      filters={filterButton}
      actions={budgetsActions}
      empty={
        <Alert
          variant="danger"
          title="Budgets could not be loaded"
          description="Check your connection and try again."
          actions={
            <Button size="s" variant="outline">
              Try Again
            </Button>
          }
        />
      }
    />
  ),
};

/**
 * Phone (384px), units list: menu button in place of the logo, the search across the whole toolbar with the filter
 * under it, and the table scrolling sideways. Select units: the floating footer fits the screen.
 */
export const Mobile: Story = {
  decorators: [deviceFrame('phone')],
};

/**
 * Phone (384px), budgets list: the header title stacks under its list name, badges and More move to a second line,
 * the alert buttons and the toolbar wrap, and an alert popup opens under its button, no wider than the button row. The pinned first
 * column starts at no more than half the table's width; drag its edge (the grip in the header) to make it wider or
 * narrower.
 */
export const MobileComplexTable: Story = {
  decorators: [deviceFrame('phone')],
  render: () => (
    <ListPage
      navigation={<PortalNavigation />}
      header={budgetsHeader}
      alert={<BudgetAnalysisAlert />}
      search={budgetsSearch}
      filters={filterButton}
      actions={budgetsActions}
    >
      <BudgetsTable />
    </ListPage>
  ),
};
